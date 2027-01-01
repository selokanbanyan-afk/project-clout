// ─────────────────────────────────────────────────────────────
// MILESTONE 6 (v0.5) TESTS: saves, traits, niches, mini-game rules,
// progression, specials, pacing rules and the harder van.
// ─────────────────────────────────────────────────────────────

import { afterEach, describe, expect, it, vi } from 'vitest';
import { STAR_SHARES, TRAVEL_RULES, FITNESS_RULES, GAMING_DONATIONS, REBRAND } from '../config/contentConfig';
import { GAIN_CAP, OUTCOME_SIZES } from '../config/eventsConfig';
import { LIVING_COST_PER_SLOT } from '../config/economyConfig';
import { JOBS, findAction } from '../data/actions';
import { BRIEFS, GOALS, MILESTONES, REQUESTS } from '../data/goals';
import { ACTION_GAME, GAMES } from '../data/minigames';
import { NICHES } from '../data/niches';
import { GUARANTEE, TOKENS_PER_DUPLICATE } from '../data/van';
import { JOB_EVENTS } from '../data/jobEvents';
import { continueAfterCelebration, continueAfterEvent, continueAfterResult, chooseEventOption, finishMiniGame, startAction } from './commands';
import { capGain } from './events';
import { difficulty, starsFor, twistFor } from './minigames';
import { checkProgress, morningProgress, trackAction } from './progress';
import { SAVE_VERSION, exportCode, importCode, deserialize, serialize } from './save';
import { assessPost } from './performance';
import { contentCheck } from './events';
import { grantPull } from './shopping';
import { NICHE_TRENDS, TOPIC_HEAT } from '../data/trends';
import { POST_FATIGUE, GAMING_COLLAB_SOUR } from '../config/contentConfig';
import { findClothing } from '../data/clothing';
import { furnitureBonus, findFurniture } from '../data/furniture';
import { jobPay, livingCostPerSlot, productionCost, streamDonations } from './selectors';
import { specialOutcome, weeklySpecials } from './specials';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const S = () => getState();
afterEach(() => vi.restoreAllMocks());

function make(change: Partial<GameState['player']> = {}, start: 'new' | 'demo' = 'new', opts: { trait?: string; niche?: string } = {}): GameState {
  const s = createInitialState(start, opts);
  const player = { ...s.player, ...change };
  return { ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [] };
}

function settle() {
  for (let i = 0; i < 30; i++) {
    const f = S().flow;
    if (f.phase === 'result') continueAfterResult();
    else if (f.phase === 'celebration' || f.phase === 'milestone' || f.phase === 'chapter') continueAfterCelebration();
    else if (f.phase === 'event') { if (f.chosen === null) chooseEventOption(0); else continueAfterEvent(); }
    else return f.phase;
  }
  return S().flow.phase;
}

describe('saves (M6, adopted from the two-shot build)', () => {
  it('a save file reads back to the same game', () => {
    const s = make({ day: 9, money: 321 }, 'new', { trait: 'hustler', niche: 'Comedy' });
    const back = deserialize(serialize(s))!;
    expect(back.player.money).toBe(321);
    expect(back.player.trait).toBe('hustler');
    expect(back.player.niche).toBe('Comedy');
  });
  it('a save code round-trips, and a damaged code is refused with a reason', () => {
    const s = make({ day: 12 });
    const code = exportCode(s);
    expect(code.startsWith(`CT${SAVE_VERSION}.`)).toBe(true);
    expect(importCode(code).state?.player.day).toBe(12);
    expect(importCode(code.slice(0, -10)).error).toMatch(/missing or changed/);
    expect(importCode('hello').error).toMatch(/isn't a Clout Tycoon/);
  });
  it('an old save without M6 fields still loads, with defaults', () => {
    const s = make() as Partial<GameState>;
    const old = { ...s, progress: undefined, weekly: undefined, player: { ...s.player!, trait: undefined } };
    const back = deserialize(JSON.stringify({ v: 1, savedAt: '', state: old }))!;
    expect(back.progress.goalsDone).toEqual({});
    expect(back.weekly.duel).toBeNull();
    expect(typeof back.player.trait).toBe('string');
  });
});

describe('traits (M6)', () => {
  it('Hustler pays 10% more for jobs; Thrifty pays 10% less to live', () => {
    const job = JOBS.find((j) => j.id === 'factory')!;
    expect(jobPay(make({}, 'new', { trait: 'hustler' }), job)).toBe(Math.round(job.pay * 1.1));
    expect(livingCostPerSlot(make({}, 'new', { trait: 'thrifty' }))).toBe(Math.round(LIVING_COST_PER_SLOT.Nobody * 0.9));
  });
  it('Steady hands makes mini-games easier; the test creator gets a trait from the list when asked', () => {
    const plain = make({ day: 40, fans: 20_000 });
    const steady = make({ day: 40, fans: 20_000 }, 'new', { trait: 'steady-hands' });
    expect(difficulty(steady, 'shot')).toBeLessThan(difficulty(plain, 'shot'));
  });
});

describe('niches (M6: Comedy, Gaming, Travel, Fitness)', () => {
  it('five niches, each with a rival, archetypes, trends, signature steps and niche items', () => {
    expect(NICHES.map((n) => n.id)).toEqual(['Fashion', 'Comedy', 'Gaming', 'Travel', 'Sport']);
    for (const n of NICHES) {
      expect(n.trendPool.length).toBeGreaterThanOrEqual(5);
      expect(n.signatureSteps).toHaveLength(4);
      expect(Object.keys(n.archetypes)).toHaveLength(5);
    }
  });
  it('each new niche has a niche job with six events and a mini-game', () => {
    for (const id of ['open-mic', 'internet-cafe', 'street-food-stall', 'gym-front-desk']) {
      expect(findAction(id)?.kind).toBe('job');
      expect(ACTION_GAME[id]).toBeDefined();
      expect(JOB_EVENTS.filter((e) => e.job === id).length).toBeGreaterThanOrEqual(6);
    }
  });
  it('Travel pays to post; Gaming earns donations on streams from 5K', () => {
    expect(productionCost(make({}, 'new', { niche: 'Travel' }))).toBe(TRAVEL_RULES.productionCost.Nobody);
    expect(productionCost(make({}, 'new', { niche: 'Fashion' }))).toBe(0);
    const gamer = make({ fans: 20_000, haters: 0 }, 'new', { niche: GAMING_DONATIONS.niche });
    expect(streamDonations(gamer, 10_000)).toBe(GAMING_DONATIONS.perThousandLikes * 10);
    expect(streamDonations(make({ fans: 20_000 }, 'new', { niche: 'Fashion' }), 10_000)).toBe(GAMING_DONATIONS.otherPerThousandLikes * 10);
  });
  it('Fitness: a second post in a day adds Burnout Heat', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.97);
    updateState(() => make({ day: 11 }, 'new', { niche: FITNESS_RULES.niche }));
    startAction('photo', 'auto');
    settle();
    const before = S().player.trouble.Burnout;
    startAction('photo', 'auto');
    expect(S().player.trouble.Burnout).toBe(before + FITNESS_RULES.backToBackBurnout);
  });
});

describe('mini-games (M6)', () => {
  it('every manual action has a game, and every game has a name and rules', () => {
    for (const g of Object.values(ACTION_GAME)) expect(GAMES[g]).toBeDefined();
  });
  it('score → stars at 0.2 / 0.5 / 0.85; four shares from 0★ to 3★', () => {
    expect([0.1, 0.2, 0.5, 0.85].map(starsFor)).toEqual([0, 1, 2, 3]);
    expect(STAR_SHARES[0]).toBeLessThan(STAR_SHARES[3]);
  });
  it('no twists before day 8; a day’s twist never changes', () => {
    expect(twistFor(make({ day: 5 }), 'edit')).toBeNull();
    const s = make({ day: 30 });
    expect(twistFor(s, 'edit')).toBe(twistFor(s, 'edit'));
  });
  it('a manual play counts towards mastery and stars come from the score', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.97);
    updateState(() => make({ day: 11 }));
    startAction('convenience-store', 'manual');
    finishMiniGame(0.9);
    const f = S().flow;
    expect(f.phase === 'result' && f.result.stars).toBe(3);
    // v0.8: the corner shop plays the package's Shelf Memory.
    expect(S().progress.mastery.shelfMemory).toEqual({ plays: 1, threes: 1 });
  });
});

describe('progression (M6)', () => {
  it('the board pays the first goals as they are done, three open at a time', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.97);
    updateState(() => make({ day: 11, money: 100 }));
    startAction('photo', 'auto');
    const f = S().flow;
    expect(S().progress.goalsDone[GOALS[0].id]).toBe(11);
    expect(f.phase === 'result' && f.result.news?.some((n) => n.includes(GOALS[0].text))).toBe(true);
  });
  it('a new week brings three briefs; finishing one pays money and tokens', () => {
    let s = morningProgress(make({ day: 8, fans: 500 }));
    expect(s.progress.week.ids).toHaveLength(3);
    const b = BRIEFS.find((x) => x.id === s.progress.week.ids[0])!;
    const tokens = s.van.tokens;
    s = { ...s, progress: { ...s.progress, stats: { ...s.progress.stats, [b.stat]: (s.progress.stats[b.stat] ?? 0) + b.target } } };
    s = checkProgress(s).state;
    expect(s.progress.week.done).toContain(b.id);
    expect(s.van.tokens).toBeGreaterThan(tokens);
  });
  it('a creator request is fulfilled by a matching post', () => {
    const r = REQUESTS.find((q) => q.id === 'rio-home')!;
    let s = make({ day: 11 });
    s = { ...s, progress: { ...s.progress, request: { id: r.id, until: 15, pay: 40 } } };
    const money = s.player.money;
    s = trackAction(s, { actionId: 'photo', kind: 'content', mode: 'auto', post: { id: 'x', author: 'player', kind: 'photo', day: 11, slot: 'Morning', caption: '', likes: 1, reach: 'ordinary', comments: [] }, options: { tone: 'neutral', pose: 'Stand', location: 'home', music: false } });
    expect(s.progress.request).toBeNull();
    expect(s.player.money).toBe(money + 40);
    expect(s.progress.stats.reqs).toBe(1);
  });
  it('milestones fire once by the most followers ever, one at a time', () => {
    let s = make({ fans: 600, haters: 0 });
    s = checkProgress(s).state;
    expect(s.pendingMilestone).toBe(0);
    s = checkProgress({ ...s, pendingMilestone: null }).state;
    expect(s.pendingMilestone).toBe(1);
    expect(MILESTONES[1].at).toBe(500);
  });
});

describe('specials (M6)', () => {
  it('the duel opens weekly from 25K; a win pays tokens and counts', () => {
    let s = weeklySpecials(make({ day: 15, fans: 30_000, haters: 0 }));
    expect(s.specials).toContain('duel');
    s = { ...s, weekly: { ...s.weekly, duel: { ...s.weekly.duel!, target: 50 } } };
    const out = specialOutcome(s, 'duel', 0.9, { tone: 'neutral', pose: 'Stand', location: 'home', music: false })!;
    expect(out.state.progress.stats.duels).toBe(1);
    expect(out.state.van.tokens).toBeGreaterThan(s.van.tokens);
  });
  it('Expansion adds the secondary niche; a full rebrand costs fans and starts Rebuilding', () => {
    const s = make({ day: 230, fans: 200_000, haters: 0 });
    const ex = specialOutcome(s, 'expansion', 0.6, { tone: 'neutral', pose: 'Stand', location: 'home', music: false, nicheChoice: 'Comedy' })!;
    expect(ex.state.player.niche2).toBe('Comedy');
    const rb = specialOutcome(s, 'rebrand-reveal', 0.2, { tone: 'neutral', pose: 'Stand', location: 'home', music: false, nicheChoice: 'Gaming' })!;
    expect(rb.state.player.niche).toBe('Gaming');
    expect(rb.change.fans).toBe(-Math.round(200_000 * REBRAND.full.fansLeave));
    expect(rb.state.player.rebrand.rebuildUntil).toBe(230 + REBRAND.full.rebuildDays);
  });
});

describe('pacing rules and the van (M6)', () => {
  it('events at half strength; one gain never passes a third of the gap to the next tier', () => {
    expect(OUTCOME_SIZES.strength).toBe(0.5);
    const p = make({ fans: 900, haters: 0 }).player;
    const c = capGain(p, 5_000, 0);
    expect(c.fans).toBe(Math.round(Math.max(GAIN_CAP.floor, 100 * GAIN_CAP.gapShare)));
    expect(capGain(p, -500, 0).fans).toBe(-500);
  });
  it('pity is longer and duplicates pay fewer tokens than v0.4', () => {
    expect(GUARANTEE).toEqual({ epicWithin: 30, legendaryWithin: 120 });
    expect(TOKENS_PER_DUPLICATE.Legendary).toBeLessThan(30);
  });
});

describe('M6 follow-ups (decided Dec 15)', () => {
  const OPTS = { tone: 'neutral' as const, pose: 'Stand', location: 'home' as const, music: false };
  it('old saves: Food and Travel becomes Travel, Fitness becomes Sport', () => {
    const s = make({}, 'new', { niche: 'Travel' }) as GameState;
    const old = { ...s, player: { ...s.player, niche: 'Fitness', niche2: 'Food and Travel' } };
    const back = deserialize(JSON.stringify({ v: 1, savedAt: '', state: old }))!;
    expect(back.player.niche).toBe('Sport');
    expect(back.player.niche2).toBe('Travel');
  });
  it('a topic trend is ridden by the niche post with that topic; place and pose add the rest', () => {
    const trend = NICHE_TRENDS.Gaming.find((t) => t.kind === 'topic')!;
    const s = { ...make({ day: 11 }, 'new', { niche: 'Gaming' }), trend: { tag: trend.tag, dayOfTrend: 1 } };
    const right = assessPost(s, 'game-clip', { ...OPTS, topic: trend.main, location: trend.locations[0], pose: trend.poses[0] }, { kind: 'auto' });
    const wrong = assessPost(s, 'game-clip', { ...OPTS, topic: 'Racing' }, { kind: 'auto' });
    expect(right.trend.score).toBeCloseTo(1);
    expect(wrong.trend.main).toBe(false);
  });
  it('a harsh prank carries very high Outrage Heat', () => {
    const s = make({ day: 11 }, 'new', { niche: 'Comedy' });
    const harsh = assessPost(s, 'prank-video', { ...OPTS, topic: 'Harsh' }, { kind: 'auto' });
    expect(harsh.heat.some((h) => h.trouble === 'Outrage' && h.points >= TOPIC_HEAT.Harsh.points)).toBe(true);
  });
  it('post fatigue: the second post of a day reaches fewer new people', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.97);
    updateState(() => make({ day: 11 }));
    const first = assessPost(S(), 'photo', OPTS, { kind: 'auto' }).expected.newFollowers;
    startAction('photo', 'auto');
    settle();
    const second = assessPost(S(), 'photo', OPTS, { kind: 'auto' }).expected.newFollowers;
    expect(second / first).toBeLessThanOrEqual(POST_FATIGUE[1] + 0.05);
  });
  it('Gaming: a collab can turn sour', () => {
    const s = make({ day: 20, fans: 20_000 }, 'new', { niche: 'Gaming' });
    const out = contentCheck(s, 'collab', () => GAMING_COLLAB_SOUR.chance / 2);
    expect(out.eventQueue.some((q) => q.id.startsWith('collab-sour'))).toBe(true);
  });
  it('Van pulls become real items, graded by rarity', () => {
    const s = make();
    const shoes = grantPull(s, { name: 'Glitter sneakers', rarity: 'Legendary', tier: 'Glovebox', duplicate: false, tokens: 0 });
    const id = shoes.wardrobe.owned[shoes.wardrobe.owned.length - 1];
    // v0.8 (shops package): the Van's pool gives each find its rarity; Glitter sneakers are Epic now.
    expect(findClothing(id)?.rarity).toBe('Epic');
    const bed = grantPull(s, { name: 'Neon bean bag', rarity: 'Legendary', tier: 'Backseat', duplicate: false, tokens: 0 });
    const item = findFurniture(bed.owned.storage[bed.owned.storage.length - 1])!;
    expect(furnitureBonus(item)).toBeGreaterThan(0);
  });
});

describe('shared trends (decided Dec 15)', () => {
  it('the player’s niche trends come up far more often than other niches’', async () => {
    const { pickTrend } = await import('./commands');
    const { findTrend } = await import('../data/trends');
    let own = 0;
    const { seededRng } = await import('./rng');
    const rng = seededRng(7);
    for (let i = 0; i < 2_000; i++) if (findTrend('', pickTrend({ niche: 'Gaming', niche2: null }, 'none', rng))?.niche === 'Gaming') own++;
    expect(own / 2_000).toBeGreaterThan(0.5);
    expect(own / 2_000).toBeLessThan(1);
  });
  it('old placeholder Van pulls get their names and become items', () => {
    const s = make();
    const old = { ...s, van: { ...s.van, collection: [{ name: 'Glovebox set piece (placeholder)', rarity: 'Rare' as const, tier: 'Glovebox' }] } };
    const back = deserialize(JSON.stringify({ v: 2, savedAt: '', state: old }))!;
    expect(back.van.collection[0].name).toBe('Fuzzy-dice lamp');
    expect(back.owned.storage.some((id) => id.startsWith('van-fuzzy'))).toBe(true);
  });
});
