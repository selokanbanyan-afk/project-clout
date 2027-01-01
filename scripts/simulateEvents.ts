// ─────────────────────────────────────────────────────────────
// EVENT SIMULATION (Milestone 4): plays whole years through the
// real day commands, headless, with Math.random seeded, and checks
// follower fluctuation against the approved targets:
//   losing days     strong 5–12% · typical 10–20% · reckless 20–35%
//   largest setback strong ≤15% · typical ≤20% · reckless ≤30% (year 1)
//   recovery        ≤7 days (strong) · ≤14 days (typical)
//   tier days       strong within ±15% of SD 3.5
// Policies:
//   strong   Manual 3★, dressed for the trend, careful in trouble, takes opportunities
//   typical  Automatic, on trend half the days, random choices
//   reckless Manual 2★, Spicy, always picks the most dramatic choice
// Assumption: money is kept at $300 or more (no debt), as the economy pass is a later milestone.
// "no outcomes" runs the strong player with every event card skipped,
// to show how much the events themselves move things.
// Run: npm run simulate:events   (add -- --days 365 --seeds 3)
// ─────────────────────────────────────────────────────────────

import { CHANCE_BASE, DAYS_PER_YEAR } from '../src/config/gameConfig';
import { findEvent, type EventChoice } from '../src/data/events';
import {
  chooseEventOption,
  continueAfterCelebration,
  continueAfterEvent,
  continueAfterResult,
  finishMiniGame,
  goToSleep,
  moderateAutomatically,
  startAction,
  startNextDay,
} from '../src/game/commands';
import { seededRng } from '../src/game/rng';
import { choiceAvailable, getDailyFixedCosts, getFollowers, getHeat, getTier, getWeeklyCosts, slotsAllow } from '../src/game/selectors';
import { createInitialState, getState, updateState } from '../src/game/store';
import type { ComposerOptions } from '../src/game/types';

type Policy = 'strong' | 'typical' | 'reckless' | 'none';

const TARGETS = {
  losing: { strong: [0.05, 0.12], typical: [0.1, 0.2], reckless: [0.2, 0.35] },
  setback: { strong: 0.15, typical: 0.2, reckless: 0.3 },
  recovery: { strong: 7, typical: 14 },
  tiers: { Micro: 5, Rising: 30, Influencer: 115, Celebrity: 360 },
} as const;
const OUTFIT_FOR: Record<string, string> = { Y2K: 'baby-tee', cottagecore: 'sundress', minimalist: 'white-tee', grunge: 'beanie', sporty: 'hoodie' };
const EQUIPMENT_BY_TIER: Record<string, number> = { Nobody: 0, Micro: 2, Rising: 4, Influencer: 5, Celebrity: 6, Icon: 7 };

const arg = (name: string, fallback: number) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? Number(process.argv[i + 1]) : fallback;
};
const DAYS = arg('days', 365);
const SEEDS = arg('seeds', 3);

/** How a policy scores a choice: + is preferred. Sizes and Heat only; nobody reads the outcome text. */
function score(policy: Policy, c: EventChoice, trouble: boolean): number {
  const fans = c.size?.fans ?? 0;
  const haters = c.size?.haters ?? 0;
  const heat = c.change.heat ?? 0;
  const money = (c.change.money ?? 0) / 50 + (c.pay ?? 0) * 2;
  if (policy === 'strong') return trouble ? fans - 1.5 * haters - heat / 4 - (c.rolled ? 1 : 0) + money * 0.3 : fans - 0.5 * haters - heat / 10 + money * 0.3;
  if (policy === 'reckless') return fans + haters + heat / 4 + (c.rolled ? 1 : 0);
  return 0;
}

function pickChoice(policy: Policy, eventId: string, rnd: () => number): number | null {
  if (policy === 'none') return null;
  const event = findEvent(eventId)!;
  const options = event.choices.map((c, i) => ({ c, i })).filter(({ c }) => choiceAvailable(getState().player, c) && slotsAllow(getState(), c));
  if (policy === 'typical') return options[Math.floor(rnd() * options.length)].i;
  const trouble = event.mood === 'trouble' || Boolean(event.trouble);
  return options.reduce((best, o) => (score(policy, o.c, trouble) > score(policy, best.c, trouble) ? o : best)).i;
}

let eventsSeen = 0;
let dayEvents: string[] = [];
let meltdowns = 0;
function settle(policy: Policy, rnd: () => number) {
  for (let i = 0; i < 40; i++) {
    const f = getState().flow;
    if (f.phase === 'result') continueAfterResult();
    else if (f.phase === 'celebration' || f.phase === 'milestone' || f.phase === 'chapter') continueAfterCelebration();
    else if (f.phase === 'event') {
      if (f.chosen === null) {
        eventsSeen++;
        if (process.env.DEBUG) dayEvents.push(f.eventId);
        if (f.eventId.startsWith('meltdown-')) meltdowns++;
        const pick = pickChoice(policy, f.eventId, rnd);
        // "none" skips the card; a forced card (one choice) still plays.
        const ev = findEvent(f.eventId)!;
        if (pick === null && ev.choices.length > 1 && !ev.sticky) continueAfterEvent();
        else chooseEventOption(pick ?? 0);
      } else continueAfterEvent();
    } else return;
  }
}

function act(policy: Policy, actionId: string, options: ComposerOptions) {
  const manual = policy === 'strong' || policy === 'none' || policy === 'reckless';
  if (actionId === 'photo' && manual) {
    startAction(actionId, 'manual', options);
    finishMiniGame(policy === 'reckless' ? 0.3 + Math.random() * 0.4 : 0.45 + Math.random() * 0.5);
  } else startAction(actionId, 'auto', options);
}

type Run = { fanLosing: number; growth: Record<string, number[]>; followers: number[]; losing: number; tiers: Record<string, number>; events: number; meltdowns: number; bands: Record<string, number>; heatDays: number };

function career(policy: Policy, seed: number): Run {
  const rnd = seededRng(seed);
  Math.random = seededRng(seed + 99);
  eventsSeen = 0;
  meltdowns = 0;
  updateState(() => {
    const s = createInitialState('new');
    return { ...s, eventQueue: [] };
  });
  const followers: number[] = [getFollowers(getState().player)];
  const growth: Record<string, number[]> = {};
  const tiers: Record<string, number> = {};
  const bands: Record<string, number> = {};
  let losing = 0;
  let fanLosing = 0;
  let heatDays = 0;
  for (let d = 0; d < DAYS; d++) {
    settle(policy, rnd);
    // Equipment by tier and the trend outfit, as the M1 simulation assumes.
    updateState((s) => {
      const eq = EQUIPMENT_BY_TIER[getTier(s.player)];
      const onTrend = policy !== 'typical' || s.player.day % 2 === 0;
      const piece = onTrend ? OUTFIT_FOR[s.trend.tag] ?? 'white-tee' : 'striped-tee';
      const owned = s.wardrobe.owned.includes(piece) ? s.wardrobe.owned : [...s.wardrobe.owned, piece];
      // The economy isn't balanced yet (equipment upkeep at these tiers outruns early income), so the
      // simulation keeps the player out of debt: only content, events and reputation move followers.
      const player = { ...s.player, money: Math.max(s.player.money, 300) };
      return { ...s, player, owned: { ...s.owned, equipment: { camera: eq, lighting: eq, audio: eq, editing: eq } }, wardrobe: { ...s.wardrobe, owned, equipped: { ...s.wardrobe.equipped, Tops: piece } }, flaunt: { ...s.flaunt, feed: s.flaunt.feed.slice(-40) } };
    });
    const tone = policy === 'reckless' ? 'spicy' : 'neutral';
    // Two posts a day, as in the M1 simulation (SD 3.5's pacing assumes it), and a store shift
    // until Rising; after that the third slot rests (a creator that size isn't working the till).
    const early = ['Nobody', 'Micro'].includes(getTier(getState().player));
    const plan = early ? ['photo', 'photo', 'convenience-store'] : ['photo', 'photo'];
    for (const id of plan) {
      if (getState().flow.phase !== 'idle') break;
      act(policy, id, { tone: id === 'photo' && plan.indexOf(id) === 1 && policy === 'strong' ? 'spicy' : tone, pose: 'Stand', location: 'home', music: false });
      settle(policy, rnd);
    }
    // Keep tonight's bills covered (see the assumption above).
    updateState((s) => ({ ...s, player: { ...s.player, money: Math.max(s.player.money, getDailyFixedCosts(s) + getWeeklyCosts(s) + 300) } }));
    if (getState().flow.phase === 'idle') goToSleep();
    if (getState().flow.phase === 'moderation') moderateAutomatically();
    settle(policy, rnd);
    const s = getState();
    if (s.flow.phase === 'tally') {
      const t = s.flow.tally;
      if (t.fansChange + t.hatersChange < 0) losing++;
      if (t.fansChange < 0) fanLosing++;
      if (process.env.DEBUG && policy === process.env.DEBUG) console.log(t.day, t.fansChange, t.hatersChange, t.followersEnd, s.player.fans, getHeat(s.player), dayEvents.join(","));
    }
    dayEvents = [];
    const f = getFollowers(s.player);
    const prev = followers[followers.length - 1];
    (growth[getTier(s.player)] ??= []).push(prev > 0 ? (f - prev) / prev : 0);
    followers.push(f);
    if (getHeat(s.player) >= 50) heatDays++;
    bands[s.player.reputationBand] = (bands[s.player.reputationBand] ?? 0) + 1;
    const tier = getTier(s.player);
    if (tiers[tier] === undefined) tiers[tier] = s.player.day;
    if (s.flow.phase === 'tally') startNextDay();
  }
  return { fanLosing, growth, followers, losing, tiers, events: eventsSeen, meltdowns, bands, heatDays };
}

/** Largest fall from a peak, and the longest time back to that peak after a fall of 5% or more. */
function setbacks(series: number[]) {
  let peak = series[0];
  let peakDay = 0;
  let worst = 0;
  let longestRecovery = 0;
  let inFall = false;
  let fallDepth = 0;
  for (let d = 1; d < series.length; d++) {
    const f = series[d];
    if (f >= peak) {
      if (inFall && fallDepth >= 0.05) longestRecovery = Math.max(longestRecovery, d - peakDay);
      peak = f;
      peakDay = d;
      inFall = false;
      fallDepth = 0;
    } else {
      const depth = 1 - f / peak;
      inFall = true;
      fallDepth = Math.max(fallDepth, depth);
      worst = Math.max(worst, depth);
    }
  }
  return { worst, longestRecovery };
}

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
console.log(`Event simulation: ${DAYS} days, ${SEEDS} seeds each (chance roll ${CHANCE_BASE * 100}% + Heat band bonus, every 2 days)\n`);
console.log(`A year is ${DAYS_PER_YEAR} days; setbacks are measured in year 1. "fans fell" counts days the fan count fell (haters also count as followers).`);
console.log('policy    losing days        largest setback   longest recovery   fans fell  events  meltdowns  Heat≥50 days  bands (days)');
const summary: Record<string, { losing: number; worst: number; recovery: number; tiers: Record<string, number> }> = {};
for (const policy of ['strong', 'typical', 'reckless', 'none'] as Policy[]) {
  const runs = Array.from({ length: SEEDS }, (_, i) => career(policy, 2_000 + i));
  const losing = runs.reduce((s, r) => s + r.losing / DAYS, 0) / SEEDS;
  const sb = runs.map((r) => setbacks(r.followers.slice(0, DAYS_PER_YEAR + 1)));
  const fanLosing = runs.reduce((s, r) => s + r.fanLosing / DAYS, 0) / SEEDS;
  const worst = Math.max(...sb.map((x) => x.worst));
  const recovery = Math.max(...sb.map((x) => x.longestRecovery));
  const tiers: Record<string, number> = {};
  for (const t of Object.keys(TARGETS.tiers)) {
    const days = runs.map((r) => r.tiers[t]).filter((x): x is number => x !== undefined);
    tiers[t] = days.length === SEEDS ? Math.round(days.reduce((a, b) => a + b, 0) / SEEDS) : NaN;
  }
  summary[policy] = { losing, worst, recovery, tiers };
  const bands: Record<string, number> = {};
  for (const r of runs) for (const [b, n] of Object.entries(r.bands)) bands[b] = (bands[b] ?? 0) + Math.round(n / SEEDS);
  const target = policy in TARGETS.losing ? TARGETS.losing[policy as 'strong'] : null;
  const label = policy === 'none' ? 'no outcomes' : policy;
  console.log(
    `${label.padEnd(10)}${pct(losing).padStart(6)} ${target ? `(${pct(target[0])}–${pct(target[1])})` : ''}`.padEnd(29) +
      `${pct(worst).padStart(6)} ${policy in TARGETS.setback ? `(≤${pct(TARGETS.setback[policy as 'strong'])})` : ''}`.padEnd(18) +
      `${String(recovery).padStart(4)} d ${policy in TARGETS.recovery ? `(≤${TARGETS.recovery[policy as 'strong']})` : ''}`.padEnd(19) +
      `${pct(fanLosing).padStart(9)}` +
      `${Math.round(runs.reduce((s, r) => s + r.events, 0) / SEEDS)}`.padStart(8) +
      `${Math.round(runs.reduce((s, r) => s + r.meltdowns, 0) / SEEDS)}`.padStart(10) +
      `${Math.round(runs.reduce((s, r) => s + r.heatDays, 0) / SEEDS)}`.padStart(13) +
      `  ${Object.entries(bands).map(([b, n]) => `${b} ${n}`).join(', ')}`,
  );
}
console.log('\nDays to each tier (strong, SD 3.5 target ±15%)');
for (const [t, target] of Object.entries(TARGETS.tiers)) {
  const got = summary.strong.tiers[t];
  const off = Number.isNaN(got) ? NaN : got / target - 1;
  console.log(`${t.padEnd(11)} strong ${String(got).padStart(5)}  target ${String(target).padStart(4)}  ${Number.isNaN(off) ? 'not reached' : `${off >= 0 ? '+' : ''}${(off * 100).toFixed(0)}%`}   no outcomes ${String(summary.none.tiers[t]).padStart(5)}   typical ${String(summary.typical.tiers[t]).padStart(5)}`);
}

if (process.argv.includes('--growth')) {
  const runs = Array.from({ length: SEEDS }, (_, i) => career('none', 2_000 + i));
  console.log('\nOrganic daily growth by tier (no event outcomes), median share of followers:');
  for (const t of ['Nobody', 'Micro', 'Rising', 'Influencer', 'Celebrity', 'Icon']) {
    const all = runs.flatMap((r) => r.growth[t] ?? []).sort((a, b) => a - b);
    if (all.length) console.log(`${t.padEnd(11)} ${(all[Math.floor(all.length / 2)] * 100).toFixed(2)}%  (${all.length} days)`);
  }
}
