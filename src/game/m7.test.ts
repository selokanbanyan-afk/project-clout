// Tests for Milestone 7: Studio, Home, Equipment, Map and Stores. Run: npm test

import { describe, expect, it } from 'vitest';
import { HOME_BONUS, homeBonusCap } from '../config/economyConfig';
import { BANDWAGON, EQUIPMENT_WEIGHTS, GRADE_FACTOR, TRENDY_RAIL, TREND_DAY_DECAY, TREND_DISCOVERY_BONUS, TREND_WEIGHTS, VAN_GRADE_FACTOR } from '../config/contentConfig';
import { CLOTHING, findClothing, inStock, trendyRail } from '../data/clothing';
import { OFFERS } from '../data/creators';
import { EQUIPMENT_LINES, EQUIPMENT_QUALITY } from '../data/equipment';
import { findFurniture } from '../data/furniture';
import { findHome } from '../data/homes';
import { VAN_SPECIALS } from '../data/van';
import { findStudioSet } from '../data/studioSets';
import { TRENDS } from '../data/trends';
import { DEFAULT_OPTIONS } from './commands';
import { moveHomeState, placeItem, putUpStudioSetState } from './home';
import { assessPost, homeFactor, specialBonus, trendCompat } from './performance';
import { contentCheck } from './events';
import { SAVE_VERSION, deserialize } from './save';
import { brandPieceMult, calendar, contractFee, householdValue, offerPay } from './selectors';
import { buyStudioSetState, buyVanSpecialState, isMegaSale, storePrice } from './shopping';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

function at(fans: number, change: (s: GameState) => GameState = (s) => s): GameState {
  const s = createInitialState('new');
  const player = { ...s.player, day: 11, fans, haters: Math.round(fans / 4), money: 1_000 };
  return change({ ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], flaunt: { ...s.flaunt, feed: [] } });
}

describe('M7 stage 1: home tier sets the furniture ceiling', () => {
  it('the ceiling rises with the home tier, from 15% to 70%', () => {
    expect(HOME_BONUS.capByHomeTier).toHaveLength(8);
    expect(homeBonusCap(1)).toBe(0.15);
    expect(homeBonusCap(8)).toBe(0.7);
    for (let t = 2; t <= 8; t++) expect(homeBonusCap(t)).toBeGreaterThan(homeBonusCap(t - 1));
  });

  it('a full Townhouse room is worth more than the old 40% cap', () => {
    const placed = { wallC: 'vanity-mirror', cornerL: 'atelier-wall', shelf: 'mannequin', cornerR: 'mannequin', floorR: 'bookcase', wallL: 'bookcase', floorL: 'bookcase', wallR: 'bookcase' };
    const s = at(50_000, (x) => ({ ...x, player: { ...x.player, niche: 'Fashion' }, owned: { ...x.owned, homeId: 'townhouse', placed } }));
    const f = homeFactor(s, 'short-video');
    expect(f).toBeGreaterThan(1.4);
    expect(f).toBeLessThanOrEqual(1 + homeBonusCap(findHome('townhouse').tier) + 1e-9);
  });

  it('signature steps 3 and 4 need the City apartment and the Townhouse; moving down stores them', () => {
    // Step 4 can't be placed in the City apartment…
    updateState(() => at(50_000, (x) => ({ ...x, owned: { ...x.owned, homeId: 'city-apartment', placed: {}, storage: ['atelier-wall', 'walk-in-wardrobe'] } })));
    placeItem('sig1', 'atelier-wall');
    expect(getState().owned.placed.sig1).toBeUndefined();
    // …but step 3 can.
    placeItem('sig1', 'walk-in-wardrobe');
    expect(getState().owned.placed.sig1).toBe('walk-in-wardrobe');
    // Moving down to a small apartment sends step 3 to storage; it is kept, not sold.
    const rich = { ...getState(), player: { ...getState().player, money: 100_000 } };
    const moved = moveHomeState(rich, 'small-apartment');
    expect(moved.owned.placed.sig1).toBeUndefined();
    expect(moved.owned.storage).toContain('walk-in-wardrobe');
  });
});

describe('M7 stage 2: equipment and Studio sets', () => {
  it('top-tier upkeep is cut: a full tier-8 kit runs $2,970 a day, tier 7 $627', () => {
    const sum = (i: number) => EQUIPMENT_LINES.reduce((s, l) => s + l.tiers[i].upkeep, 0);
    expect(sum(7)).toBe(2_970);
    expect(sum(6)).toBe(627);
    expect(EQUIPMENT_QUALITY.slice(6)).toEqual([2.05, 2.5]);
  });

  it('every niche post has its own equipment weights', () => {
    for (const id of ['outfit-transition', 'game-clip', 'prank-video', 'taste-test', 'workout-challenge']) {
      const w = EQUIPMENT_WEIGHTS[id];
      expect(w).toBeDefined();
      expect(w.camera + w.lighting + w.audio + w.editing).toBeCloseTo(1);
    }
  });

  it('a set lets a home shoot match a street trend, only from the City apartment, with no reach', () => {
    const trend = TRENDS.find((t) => t.kind === 'style' && t.locations.includes('street') && !t.locations.includes('home'))!;
    const base = (homeId: string) =>
      at(50_000, (x) => ({ ...x, player: { ...x.player, niche: trend.niche, money: 5_000 }, trend: { tag: trend.tag, dayOfTrend: 1 }, owned: { ...x.owned, homeId } }));
    const opts = { ...DEFAULT_OPTIONS, location: 'home' as const };
    // Small apartment: bought but can't go up.
    let s = buyStudioSetState(base('small-apartment'), 'graffiti-wall');
    expect(s.owned.sets).toContain('graffiti-wall');
    expect(s.owned.setUp).toBeNull();
    expect(trendCompat(s, 'photo', opts).location).toBe(false);
    // City apartment: it goes up on purchase and counts as the street.
    s = buyStudioSetState(base('city-apartment'), 'graffiti-wall');
    expect(s.owned.setUp).toBe('graffiti-wall');
    expect(trendCompat(s, 'photo', opts).location).toBe(true);
    // Only at home: shooting in the park doesn't use it.
    expect(trendCompat(s, 'photo', { ...opts, location: 'park' }).location).toBe(trend.locations.includes('park'));
    // Taxed like furniture.
    expect(householdValue(s)).toBe(findHome('city-apartment').price + findStudioSet('graffiti-wall')!.price);
    // Moving down takes it down; it stays owned.
    const moved = moveHomeState({ ...s, player: { ...s.player, money: 100_000 } }, 'rented-room');
    expect(moved.owned.setUp).toBeNull();
    expect(moved.owned.sets).toContain('graffiti-wall');
    expect(putUpStudioSetState(moved, 'graffiti-wall').owned.setUp).toBeNull();
  });
});

describe('M7 stage 3: clothing', () => {
  it('grade factors are raised (Option A within D-06 as narrowed), and never outweigh a fresh trend ride', () => {
    expect(GRADE_FACTOR).toEqual({ Basic: 1, Trendy: 1.05, Premium: 1.08, Designer: 1.12, Couture: 1.18 });
    const lowestTrend = 1 + TREND_DISCOVERY_BONUS * TREND_WEIGHTS.main * TREND_DAY_DECAY[3];
    expect(GRADE_FACTOR.Couture).toBeLessThan(lowestTrend);
    expect(VAN_GRADE_FACTOR.Legendary).toBeLessThanOrEqual(lowestTrend);
  });

  it('the Trendy rail holds 8 pieces, the same all week, different next week; brand pieces always in stock', () => {
    const w1 = trendyRail(1);
    expect(w1).toHaveLength(TRENDY_RAIL.size);
    expect(trendyRail(7)).toEqual(w1);
    expect(trendyRail(8)).not.toEqual(w1);
    const cap = findClothing('sunny-soda-cap')!;
    for (let d = 1; d < 60; d += 7) expect(inStock(cap, d)).toBe(true);
    const offRail = CLOTHING.find((c) => c.grade === 'Trendy' && !c.brandId && !c.notForSale && !w1.includes(c.id))!;
    expect(inStock(offRail, 1)).toBe(false);
  });

  it('wearing the brand piece adds 5% to that brand only', () => {
    const gift = OFFERS.find((o) => o.id === 'sunny-gift')!;
    const plain = at(20_000);
    const worn = { ...plain, wardrobe: { ...plain.wardrobe, owned: [...plain.wardrobe.owned, 'sunny-soda-cap'], equipped: { ...plain.wardrobe.equipped, Headwear: 'sunny-soda-cap' } } };
    if (gift.pay) expect(offerPay(worn, gift)).toBe(Math.round(offerPay(plain, gift) * 1.05));
    expect(brandPieceMult(worn, 'sunny-soda')).toBeCloseTo(1.05);
    expect(brandPieceMult(worn, 'threadbare')).toBe(1);
    const contract = OFFERS.find((o) => o.id === 'threadbare-contract')!;
    const base = at(200_000, (x) => ({ ...x, flaunt: { ...x.flaunt, offers: { [contract.id]: { status: 'active', pieceDay: 3 } } } }));
    const today = { ...base, flaunt: { ...base.flaunt, offers: { [contract.id]: { status: 'active' as const, pieceDay: base.player.day } } } };
    expect(contractFee(today, contract)).toBe(Math.round(contractFee(base, contract) * 1.05));
  });
});

describe('M7 stage 4: Mega Sale, Van Specials, saves', () => {
  const winter7 = () => {
    for (let d = 1; d < 400; d++) {
      const c = calendar(d);
      if (c.season === 'Winter' && c.dayOfSeason === 7) return d;
    }
    throw new Error('no Winter 7');
  };

  it('Mega Sale takes 30% off clothing, furniture and equipment on Winter 7 only, not the Van', () => {
    const sale = at(1_000, (x) => ({ ...x, player: { ...x.player, day: winter7() } }));
    const normal = at(1_000, (x) => ({ ...x, player: { ...x.player, day: winter7() + 1 } }));
    expect(isMegaSale(sale)).toBe(true);
    expect(isMegaSale(normal)).toBe(false);
    for (const store of ['clothing', 'furniture', 'equipment'] as const) expect(storePrice(sale, store, 1_000)).toBe(700);
    expect(storePrice(sale, 'van', 1_000)).toBe(1_000);
    expect(storePrice(normal, 'equipment', 1_000)).toBe(1_000);
  });

  it('every Van Special becomes a real item', () => {
    for (const sp of VAN_SPECIALS) {
      const s = buyVanSpecialState(at(1_000, (s) => ({ ...s, day: { ...s.day, slotIndex: 3 } })), sp.id) // the van sells at night (Dec 20);
      expect(s.player.money).toBe(1_000 - sp.price);
      if (sp.gives === 'clothing') expect(s.wardrobe.owned).toContain(sp.id);
      else expect(s.owned.storage).toContain(sp.id);
    }
    // The crown and the bag count as Designer.
    expect(findClothing('used-crown')!.grade).toBe('Designer');
    expect(findClothing('cheap-designer-bag')!.grade).toBe('Designer');
  });

  it('special furniture follows its own rule', () => {
    const item = (id: string) => findFurniture(id)!;
    expect(specialBonus(item('half-mirror'), 3)).toBe(0.03);
    expect(specialBonus(item('half-mirror'), 4)).toBe(0);
    const fert = new Set(Array.from({ length: 30 }, (_, d) => specialBonus(item('follower-fertiliser'), d + 1)));
    expect(fert.size).toBeGreaterThan(2);
    let halloween = 0;
    for (let d = 1; d < 400; d++) if (calendar(d).season === 'Autumn' && calendar(d).dayOfSeason === 28) { halloween = d; break; }
    expect(specialBonus(item('haunted-ring-light'), halloween)).toBeCloseTo(0.11);
    expect(specialBonus(item('haunted-ring-light'), halloween - 10)).toBeCloseTo(0.01);
  });

  it('a version 3 save gains Studio sets', () => {
    const old = JSON.parse(JSON.stringify(at(1_000)));
    delete old.owned.sets;
    delete old.owned.setUp;
    const back = deserialize(JSON.stringify({ v: 3, savedAt: '', state: old }))!;
    expect(back.owned.sets).toEqual([]);
    expect(back.owned.setUp).toBeNull();
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(4); // v5 (M10) changed the look; Studio sets are unchanged
  });
});

describe('After M7 (Dec 15): trends slower, bandwagoning', () => {
  const fashionTrend = TRENDS.find((t) => t.niche === 'Fashion' && t.kind === 'style' && CLOTHING.some((c) => c.style.toLowerCase() === t.main && c.grade === 'Basic' && !c.notForSale))!;
  const piece = CLOTHING.find((c) => c.style.toLowerCase() === fashionTrend.main && c.grade === 'Basic' && !c.notForSale)!;
  const rider = (fans: number) =>
    at(fans, (x) => ({ ...x, player: { ...x.player, niche: 'Fashion' }, trend: { tag: fashionTrend.tag, dayOfTrend: 1 }, wardrobe: { ...x.wardrobe, owned: [...x.wardrobe.owned, piece.id], equipped: { [piece.slot]: piece.id } } }));

  it('the trend bonus is 0.85', () => {
    expect(TREND_DISCOVERY_BONUS).toBe(0.85);
  });

  it('riding a trend hard adds Outrage from Influencer, more at higher tiers; not before', () => {
    const band = (fans: number) => assessPost(rider(fans), 'photo', DEFAULT_OPTIONS, { kind: 'auto' }).heat.find((h) => h.label === 'Jumping on every trend');
    expect(band(20_000)).toBeUndefined(); // Rising
    expect(band(150_000)?.trouble).toBe('Outrage');
    expect(band(150_000)!.points).toBe(BANDWAGON.byTier.Influencer!.heat);
    expect(band(2_000_000)!.points).toBeGreaterThan(band(150_000)!.points);
  });

  it('a hard ride can draw a bandwagon accusation card', () => {
    const s = contentCheck(rider(150_000), 'photo', () => 0.01, BANDWAGON.byTier.Influencer!.accuseChance);
    expect(s.eventQueue[0]?.id.startsWith('bandwagon-')).toBe(true);
    expect(contentCheck(rider(150_000), 'photo', () => 0.99, 0.1).eventQueue).toHaveLength(0);
  });
});
