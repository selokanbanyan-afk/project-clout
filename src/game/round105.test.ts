// ADR-105: likes and followers, dresses, places to open, what a Manager tells, more trends, replies to haters, short codes, themes for sale.
import { beforeEach, describe, expect, it } from 'vitest';
import { themeOwned } from '../app/themeShop';
import { LIKES_FOLLOW_CAP } from '../config/contentConfig';
import { CONTENT } from '../data/actions';
import { putOn, tidyOutfit } from '../data/clothing';
import { BEST_MOVE } from '../data/comments';
import { LOCATIONS } from '../data/locations';
import { OUTINGS } from '../data/outings';
import { NICHE_TRENDS } from '../data/trends';
import type { StaffMember } from '../data/team';
import { openPlaces, autoOptions } from './autoPost';
import { finishMiniGame, goToSleep, likesTick, notePlaces, resetGame, startAction } from './commands';
import { climbLikes, likesMoving, tickLikes } from './likes';
import { trendCompat } from './performance';
import { placeLock, placeOpen } from './places';
import { DEFAULT_OPTIONS } from './commands';
import { packSave, tidyCode, unpackSave } from './shortCode';
import { addBond } from './social';
import { getState, updateState } from './store';
import { estimatesSeen, trendsSeen } from './staff';
import { equip, wearOutfit } from './style';
import { activeTrends } from './trendsNow';
import type { GameState } from './types';

const manager = (tier: 1 | 2 | 3 | 4, skill = 40): StaffMember => ({ id: 'm', name: 'M', role: 'Manager', tier, skill, startSkill: 40, potential: 90, hiredDay: 1, note: '' });
const withTeam = (s: GameState, ...team: StaffMember[]): GameState => ({ ...s, owned: { ...s.owned, team } });
const day = (n: number) => updateState((s) => ({ ...s, eventQueue: [], flow: { phase: 'idle' }, player: { ...s.player, day: n } }));
beforeEach(() => { resetGame('new'); day(12); });

describe('likes bring followers', () => {
  const posted = () => {
    updateState((s) => ({ ...s, player: { ...s.player, fans: 3000, haters: 50 } }));
    startAction('photo', 'manual', DEFAULT_OPTIONS); finishMiniGame(3);
    return getState();
  };
  const mine = (s: GameState) => s.flaunt.feed.filter((p) => p.actionId === 'photo').at(-1)!;
  it('a new tier reached by likes still gets its cutscene, and it waits for the next result', () => {
    const near = (fans: number) => updateState((s) => ({ ...s, pendingCelebration: null, progress: { ...s.progress, peak: fans }, player: { ...s.player, fans, haters: 0 },
      flaunt: { ...s.flaunt, feed: s.flaunt.feed.map((p) => (p.actionId === 'photo' ? { ...p, likes: 10, likesFinal: 3000, likesFrom: 10, likesStop: undefined, likeFans: 0, earned: { ...p.earned!, fans: 900 } } : p)) } }));
    posted(); near(998);
    updateState((s) => ({ ...s, flow: { phase: 'idle' } }));
    for (let i = 0; i < 60; i++) likesTick();
    expect(getState().player.fans).toBeGreaterThan(999);
    expect(getState().pendingCelebration).toBe('Micro');
    // Asleep before they arrive: the night brings them, and the cutscene is not lost.
    near(998);
    updateState((s) => ({ ...s, flow: { phase: 'idle' }, day: { ...s.day, moderation: 'skipped' } }));
    goToSleep();
    expect(getState().player.fans).toBeGreaterThan(999);
    expect(getState().pendingCelebration).toBe('Micro');
  });
  it('ends the same whether the player waits or not, and never passes the cap', () => {
    const s = posted();
    let slow = s;
    for (let i = 0; i < 400 && likesMoving(slow); i++) slow = tickLikes(slow, Math.random);
    const a = climbLikes(slow, true), b = climbLikes(s, true);
    expect(a.player.fans).toBe(b.player.fans);
    const p = mine(a);
    expect(p.likes).toBe(p.likesFinal);
    expect(p.likeFans ?? 0).toBeLessThanOrEqual(Math.ceil(LIKES_FOLLOW_CAP * (p.earned!.fans + p.earned!.haters)));
  });
  it('a step raises the post\'s own likes, the number every screen reads', () => {
    const s = posted(), before = mine(s).likes;
    expect(mine(tickLikes(s, () => 0.5)).likes).toBeGreaterThan(before);
  });
});

describe('dresses', () => {
  it('take off the top and the bottom, keep the outerwear, and give way to a top again', () => {
    const worn = putOn({ Tops: 'white-tee', Bottoms: 'jeans', Outerwear: 'x', Shoes: 'canvas-shoes' }, 'Dresses', 'sundress');
    expect(worn).toEqual({ Dresses: 'sundress', Outerwear: 'x', Shoes: 'canvas-shoes' });
    expect(putOn(worn, 'Bottoms', 'jeans')).toEqual({ Bottoms: 'jeans', Outerwear: 'x', Shoes: 'canvas-shoes' });
    expect(tidyOutfit({ Dresses: 'sundress', Tops: 'white-tee' })).toEqual({ Dresses: 'sundress' });
  });
  it('in the game too, saved outfits included', () => {
    updateState((s) => ({ ...s, wardrobe: { ...s.wardrobe, owned: [...s.wardrobe.owned, 'sundress'], outfits: [{ Dresses: 'sundress', Tops: 'white-tee' }, null, null] } }));
    equip('Dresses', 'sundress');
    expect(getState().wardrobe.equipped.Tops).toBeUndefined();
    equip('Tops', 'white-tee');
    expect(getState().wardrobe.equipped.Dresses).toBeUndefined();
    wearOutfit(0);
    expect(getState().wardrobe.equipped).toEqual({ Dresses: 'sundress' });
  });
});

describe('places to film', () => {
  it('start with home and the park; every other one has a way in that exists', () => {
    expect(LOCATIONS.filter((l) => placeOpen(getState(), l.id)).map((l) => l.id)).toEqual(['home', 'park']);
    for (const l of LOCATIONS) if (l.opens) {
      const lock = placeLock(getState(), l.id)!;
      expect(lock.why, l.id).not.toMatch(/undefined/);
      if (l.opens.some((k) => k.how === 'meet')) expect(OUTINGS.some((o) => o.at === l.id), l.id).toBe(true);
    }
  });
  it('open by a shift, a purchase, a hangout or an insider, and stay open', () => {
    updateState((s) => ({ ...s, progress: { ...s.progress, stats: { ...s.progress.stats, 'j_convenience-store': 1, clothes: 1, h_coffee: 1 } } }));
    for (const id of ['convenience-store', 'thrift', 'cafe'] as const) expect(placeOpen(getState(), id)).toBe(true);
    expect(placeOpen(getState(), 'landmark')).toBe(false);
    updateState((s) => addBond(s, 'arjun', 40, 'test'));
    expect(placeOpen(getState(), 'landmark')).toBe(true);
    notePlaces();
    updateState((s) => addBond(s, 'arjun', -60, 'test'));
    expect(placeOpen(getState(), 'landmark')).toBe(true);
  });
  it('a post at a closed place does not start, and Auto-post never picks one', () => {
    startAction('photo', 'auto', { ...DEFAULT_OPTIONS, location: 'beach' });
    expect(getState().flow.phase).toBe('idle');
    expect(getState().toast).toBeTruthy();
    for (const c of CONTENT) {
      const open = openPlaces(getState(), c).map((l) => l.id);
      for (let d = 1; d < 20; d++) expect(open).toContain(autoOptions({ ...getState(), player: { ...getState().player, day: d } }, c, DEFAULT_OPTIONS).location ?? 'home');
    }
  });
});

describe('a Manager tells more', () => {
  it('without one: likes; each tier adds; the best knows why', () => {
    const s = getState();
    expect(estimatesSeen(s)).toEqual(['likes']);
    const seen = ([1, 2, 3, 4] as const).map((t) => estimatesSeen(withTeam(s, manager(t))).length);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(new Set(seen).size).toBe(4);
    expect(estimatesSeen(withTeam(s, manager(4)))).toContain('why');
    expect(estimatesSeen(withTeam(s, manager(1, 60)))).toContain('haters');
  });
  it('two or three trends at once; a post rides the best one, never two', () => {
    const s = { ...getState(), trend: { tag: NICHE_TRENDS.Fashion[0].tag, dayOfTrend: 1 } } as GameState;
    expect(activeTrends(s)).toHaveLength(1);
    expect(activeTrends(withTeam(s, manager(2)))).toHaveLength(2);
    expect(trendsSeen(withTeam(s, manager(3, 75)))).toBe(3);
    const top = withTeam(s, manager(4));
    expect(new Set(activeTrends(top).map((t) => t.tag)).size).toBe(3);
    expect(activeTrends(top)).toEqual(activeTrends(top));
    const third = activeTrends(top)[2];
    const match = trendCompat({ ...top, wardrobe: { ...top.wardrobe, equipped: {} } }, 'photo', { ...DEFAULT_OPTIONS, location: third.locations[0], pose: third.poses[0] });
    expect(match.score).toBeLessThanOrEqual(1);
    expect(activeTrends({ ...top, trend: { ...top.trend, tag: '' } })).toEqual([]);
  });
});

describe('the rest', () => {
  it('a reply is the best move for a hater', () => expect(BEST_MOVE.hater).toBe('Reply'));
  it('short codes: 8 letters, typed any way; the packed game comes back whole', async () => {
    expect(tidyCode(' k7m2-xq9p ')).toBe('K7M2XQ9P');
    expect(tidyCode('CT18.abcde.xyz')).toBeNull();
    expect(tidyCode('K7M2XQ0P')).toBeNull();
    const back = await unpackSave(await packSave(getState()));
    expect(back?.player.day).toBe(12);
  });
  it('themes: all open while nothing is for sale; the lock works once it is', () => {
    expect(themeOwned('aero')).toBe(true);
    const shop = { open: true, free: ['light'] };
    expect(themeOwned('light', shop)).toBe(true);
    expect(themeOwned('aero', shop, [])).toBe(false);
    expect(themeOwned('aero', shop, ['aero'])).toBe(true);
  });
  // The build merges the two and drops the translate: a window centred that way lands in the corner, but only in the published game.
  it('no style moves something with translate next to transform: none', () => {
    const sheets = import.meta.glob('../**/*.css', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    expect(Object.keys(sheets).length).toBeGreaterThan(20);
    for (const [file, css] of Object.entries(sheets)) expect(css.match(/[{;]\s*translate:(?!\s*none)[^;}]*;[^}]*?[;\s]transform:\s*none/)?.[0], file).toBeUndefined();
  });
});
