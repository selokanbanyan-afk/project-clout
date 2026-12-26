// Tests for the economy and progression (Milestone 5). Run: npm test

import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONTRACTS, HOME_RESALE_SHARE, STAFF_WAGE, TAX_RATE_BY_HOME_TIER } from '../config/economyConfig';
import { JOBS, findAction } from '../data/actions';
import { OFFERS } from '../data/creators';
import { EQUIPMENT_LINES } from '../data/equipment';
import { findEvent } from '../data/events';
import { LISTINGS, findHome } from '../data/homes';
import { applyEventChoice, morningOf, settleContracts, startAction } from './commands';
import { moveCost, moveHomeState } from './home';
import { homeFactor } from './performance';
import { seededRng } from './rng';
import {
  adRevenue,
  contractFee,
  contractSlots,
  getDailyFixedCosts,
  getHouseholdTax,
  getWeeklyCosts,
  jobPay,
  livingCostPerSlot,
  meetsRequirements,
  offerPay,
  slotsLeft,
} from './selectors';
import { editorQuality, growStaff, hiringFee, managerPay, moderatorNight, staffWage } from './staff';
import { candidatesFor, hireStaff, openStaffTier } from './team';
import { buyEquipment } from './shopping';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

/** A creator with a given audience, on a quiet day, nothing queued. */
function at(fans: number, haters = Math.round(fans / 4), change: (s: GameState) => GameState = (s) => s): GameState {
  const s = createInitialState('new');
  const player = { ...s.player, day: 11, fans, haters, money: 1_000 };
  return change({ ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], flaunt: { ...s.flaunt, feed: [] } });
}
const job = (id: string) => JOBS.find((j) => j.id === id)!;
const offer = (id: string) => OFFERS.find((o) => o.id === id)!;

afterEach(() => vi.restoreAllMocks());

describe('expenses scale steeply (E-6, household tax)', () => {
  it('living costs per slot rise with the creator tier', () => {
    const costs = [40, 2_000, 20_000, 200_000, 2_000_000, 20_000_000].map((f) => livingCostPerSlot(at(f, 0)));
    for (let i = 1; i < costs.length; i++) expect(costs[i]).toBeGreaterThan(costs[i - 1]);
    expect(costs[0]).toBe(5);
  });

  it('household tax = (home price + all furniture) × the home rate; more furniture, bigger bills', () => {
    const first = at(500);
    expect(getHouseholdTax(first)).toBe(0); // the bedroom corner has no tax
    const flat = { ...first, owned: { ...first.owned, homeId: 'small-apartment' } };
    const base = getHouseholdTax(flat);
    expect(base).toBe(Math.round(1_200 * TAX_RATE_BY_HOME_TIER[2]));
    const furnished = { ...flat, owned: { ...flat.owned, storage: ['bookcase', 'armchair', 'shoe-wall'] } };
    expect(getHouseholdTax(furnished)).toBeGreaterThan(base);
    // Steep: a penthouse full of furniture costs thousands a night.
    const pent = { ...furnished, owned: { ...furnished.owned, homeId: 'penthouse' } };
    expect(getHouseholdTax(pent)).toBeGreaterThan(5_000);
  });

  it('equipment prices vary per line and per tier; buying charges that line', () => {
    const tier3 = EQUIPMENT_LINES.map((l) => l.tiers[2].price);
    expect(new Set(tier3).size).toBe(4);
    for (const l of EQUIPMENT_LINES) for (let i = 1; i < 8; i++) expect(l.tiers[i].price).toBeGreaterThan(l.tiers[i - 1].price);
    updateState(() => at(500, 100, (s) => ({ ...s, player: { ...s.player, money: 1_000 } })));
    buyEquipment('lighting');
    expect(getState().player.money).toBe(1_000 - EQUIPMENT_LINES[1].tiers[1].price);
    expect(getDailyFixedCosts(getState())).toBe(findHome('bakery-room').dailyCost + EQUIPMENT_LINES[1].tiers[1].upkeep + 0);
  });
});

describe('income follows followers from 5K (decided Dec 14)', () => {
  it('fame jobs pay their base below 5K and more after; everyday jobs never change', () => {
    expect(jobPay(at(3_000), job('paid-photoshoot'))).toBe(220);
    expect(jobPay(at(80_000, 20_000), job('paid-photoshoot'))).toBeGreaterThan(220 * 2.5);
    expect(jobPay(at(800_000, 200_000), job('lookbook-shoot'))).toBeGreaterThan(jobPay(at(80_000, 20_000), job('lookbook-shoot')));
    expect(jobPay(at(3_000), job('factory'))).toBe(75);
    // v0.9 (ADR-082): everyday jobs grow with the tier, but creator work still pays more.
    expect(jobPay(at(800_000, 200_000), job('factory'))).toBeGreaterThan(75);
    expect(jobPay(at(800_000, 200_000), job('factory'))).toBeLessThan(jobPay(at(800_000, 200_000), job('lookbook-shoot')));
  });

  it('ad revenue only from 5K followers, and only from views (video posts)', () => {
    expect(adRevenue(at(3_000, 0), 50_000)).toBe(0);
    expect(adRevenue(at(8_000, 2_000), undefined)).toBe(0);
    expect(adRevenue(at(8_000, 2_000), 40_000)).toBe(80);
    expect(findAction('photo')!.kind === 'content' && (findAction('photo')!.def as { views?: boolean }).views).toBeFalsy();
  });

  it('a short video pays ad revenue through the day; a photo does not', () => {
    updateState(() => at(40_000, 10_000));
    startAction('photo', 'auto');
    const r1 = getState().flow;
    expect(r1.phase === 'result' ? r1.result.change.money ?? 0 : -1).toBe(0);
    updateState((s) => ({ ...s, flow: { phase: 'idle' } }));
    startAction('short-video', 'auto');
    const r2 = getState().flow;
    expect(r2.phase === 'result' ? r2.result.change.money ?? 0 : 0).toBeGreaterThan(0);
  });

  it('paid shout-outs scale with followers; a Manager lifts brand pay', () => {
    const shout = offer('edgewave-shoutout');
    expect(offerPay(at(9_000, 1_000), shout)).toBe(120);
    expect(offerPay(at(80_000, 20_000), shout)).toBe(1_200);
    const withManager = at(80_000, 20_000, (s) => ({ ...s, owned: { ...s.owned, team: [{ id: 'm', name: 'M', role: 'Manager', tier: 3, skill: 60, startSkill: 55, potential: 80, hiredDay: 1, note: '' }] } }));
    expect(managerPay(withManager)).toBeCloseTo(1.3);
    expect(offerPay(withManager, shout)).toBe(Math.round(1_200 * 1.3));
  });
});

describe('brand contracts: passive pay with goals (decided Dec 14)', () => {
  const sign = (s: GameState, id: string): GameState => ({ ...s, flaunt: { ...s.flaunt, offers: { ...s.flaunt.offers, [id]: { status: 'applied' } } } });

  it('an accepted contract runs from the Morning and pays every night', () => {
    let s = sign(at(150_000, 30_000), 'threadbare-contract');
    s = morningOf(s, 12);
    expect(s.flaunt.offers['threadbare-contract'].status).toBe('active');
    const fee = contractFee(s, offer('threadbare-contract'));
    expect(fee).toBe(Math.round(180_000 * 0.002));
    const before = s.player.money;
    s = settleContracts(s);
    expect(s.player.money).toBe(before + fee);
  });

  it('the goal met on the last night pays a bonus; missed costs fans and pauses the brand', () => {
    let s = morningOf(sign(at(150_000, 30_000), 'sunny-contract'), 12);
    const entry = s.flaunt.offers['sunny-contract'];
    const fee = contractFee(s, offer('sunny-contract'));
    const last = { ...s, player: { ...s.player, day: entry.dueDay! } };
    const met = settleContracts({ ...last, flaunt: { ...last.flaunt, offers: { ...last.flaunt.offers, 'sunny-contract': { ...entry, progress: 2 } } } });
    expect(met.flaunt.offers['sunny-contract'].status).toBe('done');
    expect(met.player.money).toBe(last.player.money + fee * (1 + CONTRACTS.completionBonusDays));
    const missed = settleContracts(last);
    expect(missed.flaunt.offers['sunny-contract'].status).toBe('missed');
    expect(missed.player.fans).toBeLessThan(last.player.fans);
    expect(missed.flaunt.brandPausedUntil['sunny-soda']).toBeGreaterThan(entry.dueDay!);
  });

  it('one contract at a time; a Manager adds a slot', () => {
    let s = sign(sign(at(150_000, 30_000), 'threadbare-contract'), 'sunny-contract');
    expect(contractSlots(s)).toBe(1);
    s = morningOf(s, 12);
    const statuses = ['threadbare-contract', 'sunny-contract'].map((id) => s.flaunt.offers[id].status).sort();
    expect(statuses).toEqual(['active', 'declined']);
    const m = at(150_000, 30_000, (x) => ({ ...x, owned: { ...x.owned, team: [{ id: 'm', name: 'M', role: 'Manager', tier: 3, skill: 55, startSkill: 55, potential: 80, hiredDay: 1, note: '' }] } }));
    expect(contractSlots(m)).toBe(2);
  });
});

describe('the Real-Estate Office (decided Dec 14)', () => {
  it('lists a variety of homes per tier, all eight tiers, with pet slots after the first home', () => {
    for (let t = 1; t <= 8; t++) expect(LISTINGS.filter((h) => h.tier === t).length).toBeGreaterThanOrEqual(t === 1 ? 1 : 3);
    expect(findHome('bakery-room').petSlots).toBe(0);
    // Dec 18: tier 2 is drawn with the attic for now, which has no pet slot (its slots will be retuned).
    expect(LISTINGS.filter((h) => h.tier >= 3).every((h) => h.petSlots >= 1)).toBe(true);
  });

  it('moving pays the new price minus half the old one; furniture that no longer fits goes to storage', () => {
    let s = at(500, 100, (x) => ({ ...x, player: { ...x.player, money: 2_000 } }));
    expect(moveCost(s, 'rented-room')).toBe(findHome('rented-room').price);
    s = moveHomeState(s, 'rented-room');
    expect(s.owned.homeId).toBe('rented-room');
    expect(s.player.money).toBe(2_000 - findHome('rented-room').price);
    s = { ...s, owned: { ...s.owned, placed: { ...s.owned.placed, wallC: 'clothes-rail' } } };
    const back = moveHomeState(s, 'bakery-room');
    expect(back.player.money).toBe(s.player.money + Math.round(findHome('rented-room').price * HOME_RESALE_SHARE));
    expect(back.owned.storage).toContain('clothes-rail');
  });

  it("can't move without the money; buying ahead with no income leads to debt", () => {
    const poor = at(500, 100, (x) => ({ ...x, player: { ...x.player, money: 100 } }));
    expect(moveHomeState(poor, 'loft').owned.homeId).toBe('bakery-room');
    const rich = at(500, 100, (x) => ({ ...x, player: { ...x.player, money: 6_000 } }));
    const ahead = moveHomeState(rich, 'loft');
    const nightly = getDailyFixedCosts(ahead) + getHouseholdTax(ahead) + livingCostPerSlot(ahead) * 4;
    expect(nightly).toBeGreaterThan(100); // more than a Nobody earns in a day
    expect(Math.floor(ahead.player.money / nightly)).toBeLessThan(20);
  });

  it('placed furniture and niche pieces lift post quality; wrong-niche pieces and perks for other content do not', () => {
    const s = at(500, 100, (x) => ({ ...x, owned: { ...x.owned, homeId: 'attic-room', placed: { floorR: 'bookcase', wallC: 'clothes-rail', shelf: 'mannequin' } } }));
    const photo = homeFactor(s, 'photo');
    const video = homeFactor(s, 'short-video');
    // v0.5: furniture grades. These three pieces cost $100–499, so Trendy: ×1.1.
    // v0.8: the bookshelf is a small piece (preview 12), so it adds 0.01, not 0.02.
    expect(video).toBeCloseTo(1 + (0.01 + 0.05 + 0.03) * 1.1);
    expect(photo).toBeCloseTo(video + 0.04); // the attic's skylight perk
    const gaming = { ...s, player: { ...s.player, niche: 'Gaming' } };
    expect(homeFactor(gaming, 'short-video')).toBeCloseTo(1 + 0.01 * 1.1);
  });
});

describe('team: staff tiers, fees, growth and benefits (decided Dec 14)', () => {
  it('candidates open by tier; better tiers start higher with more potential', () => {
    expect(candidatesFor(at(500, 100), 'Moderator')).toEqual([]);
    expect(openStaffTier(at(2_000, 0).player)).toBe(1);
    const rising = candidatesFor(at(20_000, 0), 'Editor');
    expect(rising[0].tier).toBe(2);
    expect(rising.every((c) => c.potential >= c.skill)).toBe(true);
  });

  it("a tier's starting wage equals the previous tier's top wage", () => {
    expect(STAFF_WAGE[2][0]).toBe(STAFF_WAGE[1][1]);
    expect(STAFF_WAGE[3][0]).toBe(STAFF_WAGE[2][1]);
    expect(STAFF_WAGE[4][0]).toBe(STAFF_WAGE[3][1]);
    const grown = { tier: 1 as const, role: 'Moderator' as const, skill: 50, startSkill: 25, potential: 50 };
    const fresh = { tier: 2 as const, role: 'Moderator' as const, skill: 40, startSkill: 40, potential: 65 };
    expect(staffWage(fresh)).toBe(staffWage(grown));
  });

  it('hiring charges a fee, one per role; skill grows weekly up to potential and the wage with it', () => {
    let s = at(20_000, 0, (x) => ({ ...x, player: { ...x.player, money: 5_000 } }));
    const c = candidatesFor(s, 'Moderator')[0];
    s = hireStaff(s, c);
    expect(s.player.money).toBe(5_000 - hiringFee(c));
    expect(hireStaff(s, candidatesFor(s, 'Moderator')[0]).owned.team).toHaveLength(1);
    const wage0 = getWeeklyCosts(s);
    let team = s.owned.team;
    for (let w = 0; w < 30; w++) team = growStaff(team);
    expect(team[0].skill).toBe(team[0].potential);
    expect(getWeeklyCosts({ ...s, owned: { ...s.owned, team } })).toBeGreaterThan(wage0);
  });

  it('a Moderator frees the Night and moderates by skill; an Editor lifts quality', () => {
    const mod = { id: 'x', name: 'X', role: 'Moderator' as const, tier: 2 as const, skill: 50, startSkill: 40, potential: 65, hiredDay: 1, note: '' };
    let s = at(20_000, 5_000, (x) => ({ ...x, owned: { ...x.owned, team: [mod] } }));
    s = morningOf(s, 12);
    expect(s.day.moderation).toBe('staff');
    expect(slotsLeft(s)).toBe(4);
    // TM-01: a share of haters, like Comment Duty at a score of skill/100 (5,000 haters × 1.4% = 70).
    expect(moderatorNight(s)).toEqual({ cooling: 7, converted: Math.round(s.player.haters * 0.014), misblocked: 0, mistake: false });
    const ed = at(20_000, 0, (x) => ({ ...x, owned: { ...x.owned, team: [{ ...mod, role: 'Editor' }] } }));
    expect(editorQuality(ed)).toBeCloseTo(1.125);
  });
});

describe('reputation jobs (decided Dec 14)', () => {
  it('charity needs Beloved only, no follower tier; shady promos need Controversial or worse', () => {
    const p = at(50, 0).player;
    expect(meetsRequirements({ ...p, reputationBand: 'Beloved' }, job('charity-drive').requires)).toBe(true);
    expect(meetsRequirements({ ...p, reputationBand: 'Relatable' }, job('charity-drive').requires)).toBe(false);
    expect(meetsRequirements({ ...p, reputationBand: 'Controversial' }, job('flyer-promo').requires)).toBe(true);
    expect(meetsRequirements({ ...p, reputationBand: 'Notorious' }, job('flyer-promo').requires)).toBe(true);
    expect(meetsRequirements({ ...p, reputationBand: 'Infamous' }, job('casino-promo').requires)).toBe(false); // needs Rising too
  });
});

describe('event money (decided Dec 14: depends on the event)', () => {
  it('the family pays a flat $10,000; ranged offers stay inside their range', () => {
    let s = at(20_000, 0, (x) => ({ ...x, flow: { phase: 'event', eventId: 'the-family-offer', chosen: null } }));
    s = applyEventChoice(s, 0, () => 0.5);
    expect(s.player.money).toBe(1_000 + 10_000);
    expect(s.booked.some((b) => b.id === 'family-favour')).toBe(true);
    const rng = seededRng(5);
    for (let i = 0; i < 50; i++) {
      const r = applyEventChoice(at(200_000, 0, (x) => ({ ...x, flow: { phase: 'event', eventId: 'double-or-nothing', chosen: null } })), 0, rng);
      const d = r.player.money - 1_000;
      expect(d).toBeGreaterThanOrEqual(-10_000);
      expect(d).toBeLessThanOrEqual(10_000);
    }
    expect(findEvent('mystery-brand')!.choices[0].moneyRange).toEqual([100, 50_000]);
  });
});
