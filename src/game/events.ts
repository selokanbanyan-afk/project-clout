// ─────────────────────────────────────────────────────────────
// EVENT ENGINE (Milestone 4; SD 3.4, 3.7, 3.9, 9.4–9.11).
//
//   Check points: after each action, after each event choice,
//   the end-of-day check and the Morning check.
//   Priority: scheduled → stat → chance; one event per check point,
//   three a day (commands.ts shows them).
//
//   Sizes      ▲ / ▲▲ / ▲▲▲ → a share of the audience (sizeToCount)
//   Rolled     "?" → good, bad or unique version (rollOutcome)
//   Stat       Heat 25 / 50 / 75 / 100 lines with re-arm, hater wave,
//              outnumbered, money, Beloved, Infamous + Danger (statCheck)
//   Reputation the hater share, followed slowly; band events (reputationNight)
//   Chance     mood by Heat band, trouble type by sub-totals, action
//              tags, cooldowns and cast spacing (chanceCheck)
//
// All tuning lives in config/eventsConfig.ts.
// ─────────────────────────────────────────────────────────────

import { petPerk } from './pets';
import {
  CHANCE_BASE,
  CHANCE_EVENT_EVERY_DAYS,
  CHANCE_HEAT_BONUS,
  FOLLOWER_TIERS,
  MAX_EVENTS_PER_DAY,
  REPUTATION_BANDS,
  TROUBLE_TYPES,
  type DaySlot,
  type ReputationBand,
  type TroubleType,
} from '../config/gameConfig';
import {
  CAST_SPACING_DAYS,
  LUCKY,
  CHANCE_COOLDOWN_DAYS,
  DAILY_TROUBLE,
  FIRST_HATER_WAVE,
  HATER_TILT,
  HEAT_25_CHANCE,
  HEAT_REARM,
  CONTENT_EVENT_CHANCE,
  CONTENT_EVENT_COOLDOWN_DAYS,
  JOB_EVENT_CHANCE,
  JOB_EVENT_COOLDOWN_DAYS,
  MELTDOWN_CAP_DAYS,
  OUTCOME_SIZES,
  GAIN_CAP,
  OUTNUMBERED_REARM,
  REPUTATION_LINES,
  REPUTATION_MARGIN,
  REPUTATION_SMOOTHING,
  RICH_DAYS_OF_INCOME,
  ROLL_WEIGHTS,
  STATE_EVENT_COOLDOWN,
  TAG_FADE,
  TAG_WEIGHT,
  TROUBLE_SHARE,
  TUTORIAL_DAYS,
  TYPICAL_DAILY_INCOME,
} from '../config/eventsConfig';
import type { StatChange } from '../data/actions';
import type { LocationId } from '../data/locations';
import { CHANCE_EVENTS, CONTENT_EVENT_POOL, EVENTS, JOB_EVENT_POOL, SCHEDULE, findEvent, type EventChoice, type GameEvent, type Outcome } from '../data/events';
import { applyChange, queueEvent } from './helpers';
import { BANDWAGON_EVENTS, COLLAB_SOUR } from '../data/contentEvents';
import { FIRST_DAYS, GAMING_COLLAB_SOUR } from '../config/contentConfig';
import { CALLBACKS } from '../data/callbacks';
import { datesOn, pickDated } from './calendarDays';
import type { Rng } from './rng';
import { NIGHT_INDEX, bandMeets, calendar, payFor, getFollowers, getHeat, getHeatBand, getTier, mainTrouble } from './selectors';
import type { EventResult, GameState, PlayerStats } from './types';

// ── Sizes (O-M2) ──────────────────────────────────────────────

/** How far up the follower scale the audience is: 0 at 1K, 1 at 10M (log scale). */
function spreadPosition(followers: number): number {
  const { spreadFrom, spreadTo } = OUTCOME_SIZES;
  if (followers <= spreadFrom) return 0;
  return Math.min(1, Math.log10(followers / spreadFrom) / Math.log10(spreadTo / spreadFrom));
}

/** A small ▲ as a share of the audience: about one day of organic growth at this size (log-interpolated). */
export function smallShare(followers: number): number {
  const pts = OUTCOME_SIZES.smallShareAt;
  if (followers <= pts[0].followers) return pts[0].share;
  for (let i = 1; i < pts.length; i++) {
    if (followers <= pts[i].followers) {
      const t = Math.log10(followers / pts[i - 1].followers) / Math.log10(pts[i].followers / pts[i - 1].followers);
      return pts[i - 1].share * (pts[i].share / pts[i - 1].share) ** t;
    }
  }
  return pts[pts.length - 1].share;
}

/** A size (1–3, negative for a loss) as a count: a share of `base`, widened a little for big audiences, with a minimum. */
export function sizeToCount(size: number, base: number, followers: number): number {
  if (!size) return 0;
  const unit = Math.min(3, Math.abs(Math.round(size))) as 1 | 2 | 3;
  const spread = 1 + (OUTCOME_SIZES.spreadAtIcon[unit] - 1) * spreadPosition(followers);
  const share = smallShare(followers) * OUTCOME_SIZES.multiple[unit] * spread;
  const strength = OUTCOME_SIZES.strength;
  const count = Math.max(Math.max(1, Math.round(OUTCOME_SIZES.minimum[unit] * strength)), Math.round(base * share * strength));
  return Math.sign(size) * count;
}

/**
 * The gain cap (Milestone 6): new fans and haters together never add
 * more than a third of the gap to the next tier (at least 60). Losses
 * are never capped. Scales fans and haters down together.
 */
export function capGain(player: PlayerStats, fans: number, haters: number): { fans: number; haters: number } {
  const now = getFollowers(player);
  const next = FOLLOWER_TIERS.find((t) => t.minFollowers > now)?.minFollowers ?? now * GAIN_CAP.pastIconMultiple;
  const cap = Math.max(GAIN_CAP.floor, (next - now) * GAIN_CAP.gapShare);
  const up = Math.max(0, fans) + Math.max(0, haters);
  if (up <= cap) return { fans, haters };
  const k = cap / up;
  return { fans: fans > 0 ? Math.round(fans * k) : fans, haters: haters > 0 ? Math.round(haters * k) : haters };
}

/** The full stat change an outcome makes for this player: fixed amounts, sizes and shares together. */
export function outcomeChange(player: PlayerStats, outcome: Outcome & { change?: StatChange }, rng: Rng = Math.random): StatChange {
  const followers = getFollowers(player);
  const c: StatChange = { ...(outcome.change ?? {}) };
  if (outcome.moneyRange) {
    const [lo, hi] = outcome.moneyRange;
    c.money = (c.money ?? 0) + Math.round((lo + rng() * (hi - lo)) / 10) * 10;
  }
  if (outcome.pay) c.money = (c.money ?? 0) + payFor(player, outcome.pay);
  if (outcome.size?.fans) c.fans = (c.fans ?? 0) + sizeToCount(outcome.size.fans, Math.max(player.fans, 1), followers);
  if (outcome.size?.haters) c.haters = (c.haters ?? 0) + sizeToCount(outcome.size.haters, Math.max(followers, 1), followers);
  if (outcome.share?.fans) c.fans = (c.fans ?? 0) + Math.round(player.fans * outcome.share.fans);
  if (outcome.share?.followers) {
    c.fans = (c.fans ?? 0) + Math.round(player.fans * outcome.share.followers);
    c.haters = (c.haters ?? 0) + Math.round(player.haters * outcome.share.followers);
  }
  if (outcome.share?.haters) c.haters = (c.haters ?? 0) + Math.round(player.haters * outcome.share.haters);
  if (outcome.share?.money && player.money > 0) c.money = (c.money ?? 0) + Math.round(player.money * outcome.share.money);
  // The gain cap (Milestone 6), then: a loss never takes more than there is.
  const capped = capGain(player, c.fans ?? 0, c.haters ?? 0);
  if (c.fans) c.fans = capped.fans;
  if (c.haters) c.haters = capped.haters;
  if (c.fans && c.fans < 0) c.fans = Math.max(c.fans, -player.fans);
  if (c.haters && c.haters < 0) c.haters = Math.max(c.haters, -player.haters);
  return c;
}

// ── Rolled "?" (O-M3: good, bad or unique) ────────────────────

export function rollOutcome(choice: EventChoice, rng: Rng): { variant: EventResult['variant']; outcome: Outcome } {
  if (!choice.rolled) return { variant: 'good', outcome: choice };
  const { good, bad, unique } = ROLL_WEIGHTS;
  const total = good + bad + (choice.rolled.unique ? unique : 0);
  const r = rng() * total;
  if (r < good) return { variant: 'good', outcome: choice };
  if (r < good + bad || !choice.rolled.unique) return { variant: 'bad', outcome: choice.rolled.bad };
  return { variant: 'unique', outcome: choice.rolled.unique };
}

// ── Memory ────────────────────────────────────────────────────

function seasonKey(day: number): string {
  const c = calendar(day);
  return `${c.year}-${c.season}`;
}

/** Remember that an event was shown today (repeat rules and cast spacing, SD 9.9). */
export function markShown(state: GameState, id: string): GameState {
  const event = findEvent(id);
  const day = state.player.day;
  const m = state.memory;
  return {
    ...state,
    memory: {
      ...m,
      seen: { ...m.seen, [id]: day },
      seenSeason: { ...m.seenSeason, [id]: seasonKey(day) },
      castSeen: event ? { ...m.castSeen, [castKey(event)]: day } : m.castSeen,
    },
  };
}

/** Cast spacing compares the main character only ("@sasha.slays (rival)" → "@sasha.slays"). */
function castKey(event: GameEvent): string {
  return event.cast.replace(/\s*\(.*\)\s*$/, '').toLowerCase();
}

/** Today's action tags are remembered at full weight (SD 9.8). */
export function rememberTags(state: GameState, tags: string[]): GameState {
  if (!tags.length) return state;
  const weights = { ...state.memory.tagWeights };
  for (const t of tags) weights[t] = 1;
  return { ...state, memory: { ...state.memory, tagWeights: weights } };
}

/** Each night every tag fades; faint ones are forgotten. */
export function fadeTags(state: GameState): GameState {
  const weights: Record<string, number> = {};
  for (const [t, w] of Object.entries(state.memory.tagWeights)) {
    const faded = w * (1 - TAG_FADE);
    if (faded >= 0.05) weights[t] = faded;
  }
  return { ...state, memory: { ...state.memory, tagWeights: weights } };
}

function fired(state: GameState, line: string): boolean {
  return state.memory.fired.includes(line);
}
function setFired(state: GameState, line: string, on: boolean): GameState {
  const has = fired(state, line);
  if (on === has) return state;
  const list = on ? [...state.memory.fired, line] : state.memory.fired.filter((l) => l !== line);
  return { ...state, memory: { ...state.memory, fired: list } };
}

function daysSince(state: GameState, id: string): number {
  const last = state.memory.seen[id];
  return last === undefined ? Infinity : state.player.day - last;
}

function isQueued(state: GameState, id: string): boolean {
  return state.eventQueue.some((q) => q.id === id);
}

// ── Booked follow-ups (SD 9.5, 9.11) ──────────────────────────

/** Book a follow-up: it plays at stat priority after the first action on or after its day. */
export function book(state: GameState, id: string, days = 0): GameState {
  return { ...state, booked: [...state.booked, { id, day: state.player.day + days }] };
}

export function queueDueBooked(state: GameState): GameState {
  let next = state;
  const due = next.booked.filter((b) => b.day <= next.player.day);
  if (!due.length) return next;
  for (const b of due) next = queueEvent(next, b.id);
  return { ...next, booked: next.booked.filter((b) => b.day > next.player.day) };
}

/** Does the player have this flag? Flags starting "story:" are kept with the story (game/tutorial.ts moves them there). */
export function hasFlag(state: GameState, flag: string): boolean {
  return state.flags.includes(flag) || (flag.startsWith('story:') && state.story.flags.includes(flag.slice('story:'.length)));
}

/**
 * Past choices come back (ADR-078): each flag in data/callbacks.ts books its card once, that many days ahead.
 * Run after every event choice, and each morning for choices made before the callback existed.
 */
export function bookCallbacks(state: GameState): GameState {
  let next = state;
  for (const c of CALLBACKS) {
    if (!hasFlag(next, c.flag) || next.memory.seen[c.event] !== undefined || isQueued(next, c.event) || next.booked.some((b) => b.id === c.event)) continue;
    next = book(next, c.event, c.days);
  }
  return next;
}

// ── Stat-triggered events (SD 9.7) ────────────────────────────

const HEAT_LINES = [
  { line: 25, id: 'getting-noticed', chance: HEAT_25_CHANCE },
  { line: 50, id: 'friends-warning', chance: 1 },
  { line: 75, id: 'internet-circling', chance: 1 },
] as const;

const BANDS_CONTROVERSIAL_UP: ReputationBand[] = ['Controversial', 'Infamous'];

function tierIndex(name: string): number {
  return FOLLOWER_TIERS.findIndex((t) => t.name === name);
}

export const MELTDOWNS = EVENTS.filter((e) => e.id.startsWith('meltdown-'));

/**
 * Stat checks, run after every action and every event choice.
 * Each line fires once when crossed and re-arms only after the stat
 * falls back well below it (SD 3.7), so a Heat that wobbles around
 * a line doesn't fire the same card again and again.
 */
export function statCheck(state: GameState, rng: Rng): GameState {
  let next = state;
  const p = next.player;
  const heat = getHeat(p);

  for (const h of HEAT_LINES) {
    const key = `heat:${h.line}`;
    if (heat >= h.line && !fired(next, key)) {
      next = setFired(next, key, true);
      if (rng() < h.chance) next = queueEvent(next, h.id);
    } else if (heat < h.line - HEAT_REARM && fired(next, key)) {
      next = setFired(next, key, false);
    }
  }

  // Meltdown at 100 (SD 3.9): one card from the main trouble type's family.
  if (heat >= 100 && !next.eventQueue.some((q) => q.id.startsWith('meltdown-'))) {
    const family = MELTDOWNS.filter((m) => m.trouble === (mainTrouble(p) ?? 'Outrage'));
    const pool = family.length ? family : MELTDOWNS;
    const pick = pool[Math.floor(rng() * pool.length)];
    next = queueEvent(next, pick.id);
  }

  if (p.haters >= FIRST_HATER_WAVE && next.memory.seen['first-hater-wave'] === undefined && !isQueued(next, 'first-hater-wave')) next = queueEvent(next, 'first-hater-wave');

  if (p.haters > p.fans && p.haters >= FIRST_HATER_WAVE && !fired(next, 'outnumbered')) next = setFired(queueEvent(next, 'outnumbered'), 'outnumbered', true);
  else if (fired(next, 'outnumbered') && p.fans > p.haters * (1 + OUTNUMBERED_REARM)) next = setFired(next, 'outnumbered', false);

  const tier = getTier(p);
  const band = p.reputationBand;
  if (bandMeets(band, BANDS_CONTROVERSIAL_UP) && p.money >= RICH_DAYS_OF_INCOME * TYPICAL_DAILY_INCOME[tier] && daysSince(next, 'rich-and-tempted') >= STATE_EVENT_COOLDOWN) next = queueEvent(next, 'rich-and-tempted');
  if (band === 'Beloved' && heat < 25 && tierIndex(tier) >= tierIndex('Rising') && daysSince(next, 'wholesome-call') >= STATE_EVENT_COOLDOWN) next = queueEvent(next, 'wholesome-call');
  if (bandMeets(band, ['Infamous']) && heat >= 75 && daysSince(next, 'hide-haters') >= STATE_EVENT_COOLDOWN) next = queueEvent(next, 'hide-haters');

  return next;
}

/** After a Meltdown choice: Heat may not pass 99 for a week (SD 3.9). */
export function startMeltdownCap(player: PlayerStats): PlayerStats {
  return { ...player, meltdownCapUntil: player.day + MELTDOWN_CAP_DAYS };
}

// ── Reputation (SD 3.4; O-M1, O-M11) ─────────────────────────

export function bandForScore(score: number): ReputationBand {
  return (REPUTATION_LINES.find((l) => score < l.below) ?? REPUTATION_LINES[REPUTATION_LINES.length - 1]).band;
}

/**
 * The band after tonight's score: it moves only once the score is past
 * the line by the margin, so a share sitting on a line doesn't flicker.
 */
export function nextBand(current: ReputationBand, score: number): ReputationBand {
  const target = bandForScore(score);
  if (target === current) return current;
  const ci = REPUTATION_BANDS.indexOf(current);
  const ti = REPUTATION_BANDS.indexOf(target);
  if (ti > ci) {
    const line = REPUTATION_LINES[ci].below; // the current band's upper line
    return score >= line + REPUTATION_MARGIN ? bandForScore(score - REPUTATION_MARGIN) : current;
  }
  const line = REPUTATION_LINES[ci - 1].below; // the current band's lower line
  return score < line - REPUTATION_MARGIN ? bandForScore(score + REPUTATION_MARGIN) : current;
}

/**
 * Before the night's cooling (SD 3.4, 3.7): daily trouble for edgy
 * reputations, and Heat when today's new followers were mostly haters.
 */
export function nightTrouble(state: GameState): GameState {
  let player = state.player;
  const daily = DAILY_TROUBLE[player.reputationBand] ?? 0;
  if (daily) player = applyChange(player, { heat: daily, trouble: 'Outrage' });
  const newFans = Math.max(0, player.fans - state.day.start.fans);
  const newHaters = Math.max(0, player.haters - state.day.start.haters);
  if (newFans + newHaters >= HATER_TILT.minNewFollowers && newHaters / (newFans + newHaters) > HATER_TILT.share) player = applyChange(player, { heat: HATER_TILT.heat, trouble: 'Outrage' });
  return { ...state, player };
}

/** After cooling: the score follows the hater share; a band change plays Fall from grace or Redemption. */
export function reputationNight(state: GameState): { state: GameState; drift: 'up' | 'down' | 'flat'; changed: 'worse' | 'better' | null } {
  const p = state.player;
  const followers = getFollowers(p);
  const share = followers > 0 ? p.haters / followers : 0;
  const score = p.reputationScore + (share - p.reputationScore) * REPUTATION_SMOOTHING;
  const drift = Math.abs(score - p.reputationScore) < 0.002 ? 'flat' : score < p.reputationScore ? 'up' : 'down';
  const band = nextBand(p.reputationBand, score);
  let next: GameState = { ...state, player: { ...p, reputationScore: score, reputationBand: band } };
  let changed: 'worse' | 'better' | null = null;
  // Not in the calm first days (ADR-076): the band still moves, without a card.
  if (band !== p.reputationBand && p.day < FIRST_DAYS.newsFrom) return { state: next, drift, changed: null };
  if (band !== p.reputationBand) {
    changed = REPUTATION_BANDS.indexOf(band) > REPUTATION_BANDS.indexOf(p.reputationBand) ? 'worse' : 'better';
    next = queueEvent(next, changed === 'worse' ? 'fall-from-grace' : 'redemption');
  }
  return { state: next, drift, changed };
}

// ── Chance events (SD 9.8, 9.9) ───────────────────────────────

/** Do the player's past choices allow this event? Used by chance and scheduled events. */
export function flagsAllow(state: GameState, e: GameEvent): boolean {
  if (e.needsFlag && !hasFlag(state, e.needsFlag)) return false;
  if (e.notFlag && hasFlag(state, e.notFlag)) return false;
  if (e.needsVotes) {
    const votes = state.flags.filter((f) => f.startsWith('vote:')).length;
    if (votes < (e.needsVotes.atLeast ?? 0) || votes >= (e.needsVotes.below ?? Infinity)) return false;
  }
  return true;
}

const rivalSettled = (state: GameState) => state.flags.some((f) => f.startsWith('rival:'));

/** Can this chance event play now? Tier, reputation, Heat, niche, flags, repeat rule and cast spacing. */
export function eligible(state: GameState, e: GameEvent): boolean {
  const p = state.player;
  if (e.minTier && tierIndex(getTier(p)) < tierIndex(e.minTier)) return false;
  if (e.maxTier && tierIndex(getTier(p)) > tierIndex(e.maxTier)) return false;
  // An offer that takes slots needs them all free before the Night (ADR-104).
  if (e.choices.some((c) => c.costSlots && state.day.slotIndex + c.costSlots > NIGHT_INDEX)) return false;
  if (e.bands && !bandMeets(p.reputationBand, e.bands)) return false;
  if (e.heatBands && !e.heatBands.includes(getHeatBand(p))) return false;
  if (e.niche && e.niche !== p.niche) return false;
  // ADR-119: once a story has settled things with the rival, the old feud can't start.
  if (e.id === 'sasha-copy' && rivalSettled(state)) return false;
  if (!flagsAllow(state, e)) return false;
  const seenDays = daysSince(state, e.id);
  if (e.repeat === 'once' && seenDays !== Infinity) return false;
  if (e.repeat === 'season' && state.memory.seenSeason[e.id] === seasonKey(p.day)) return false;
  const cooldown = typeof e.repeat === 'number' ? e.repeat : e.job ? JOB_EVENT_COOLDOWN_DAYS : e.content ? CONTENT_EVENT_COOLDOWN_DAYS : CHANCE_COOLDOWN_DAYS;
  if (seenDays < cooldown) return false;
  const castDay = state.memory.castSeen[castKey(e)];
  if (castDay !== undefined && p.day - castDay < CAST_SPACING_DAYS) return false;
  return true;
}

/** Fresh action tags make reacting events likelier (SD 9.8). A tag ending in ":" matches any tag starting with it. */
function tagBoost(state: GameState, e: GameEvent): number {
  if (!e.reactsTo?.length) return 1;
  let best = 0;
  for (const [tag, w] of Object.entries(state.memory.tagWeights)) {
    if (e.reactsTo.some((r) => (r.endsWith(':') ? tag.startsWith(r) : tag === r))) best = Math.max(best, w);
  }
  return 1 + (TAG_WEIGHT - 1) * best;
}

function weightedPick(list: GameEvent[], weight: (e: GameEvent) => number, rng: Rng): GameEvent | undefined {
  const total = list.reduce((s, e) => s + weight(e), 0);
  if (total <= 0) return undefined;
  let r = rng() * total;
  for (const e of list) {
    r -= weight(e);
    if (r <= 0) return e;
  }
  return list[list.length - 1];
}

/** Pick a chance event: mood by Heat band, trouble type by sub-totals, then weights. An empty pool is an empty check. */
export function pickChance(state: GameState, rng: Rng, from: GameEvent[] = CHANCE_EVENTS.filter((e) => e.id !== 'sasha-copy')): GameEvent | undefined {
  const pool = from.filter((e) => eligible(state, e));
  if (!pool.length) return undefined;
  const wantTrouble = rng() < TROUBLE_SHARE[getHeatBand(state.player)] / petPerk(state, 'Calm');
  let mood = pool.filter((e) => (e.mood === 'trouble') === wantTrouble);
  // A small pool (one job's cards) falls back to the other mood rather than staying empty.
  if (!mood.length && from.some((e) => e.job || e.content)) mood = pool;
  if (!mood.length) return undefined;
  if (wantTrouble) {
    const t = state.player.trouble;
    const total = TROUBLE_TYPES.reduce((s, k) => s + t[k], 0);
    let type: TroubleType;
    if (total <= 0) type = TROUBLE_TYPES[Math.floor(rng() * TROUBLE_TYPES.length)];
    else {
      let r = rng() * total;
      type = TROUBLE_TYPES.find((k) => (r -= t[k]) <= 0) ?? 'Outrage';
    }
    const ofType = mood.filter((e) => e.trouble === type);
    if (ofType.length) mood = ofType;
  }
  return weightedPick(mood, (e) => (e.weight ?? 1) * tagBoost(state, e), rng);
}

export function isTutorialDay(day: number): boolean {
  return day <= TUTORIAL_DAYS;
}

/** The chance check after an action (SD 9.4): every second day, at most once a day. */
export function chanceCheck(state: GameState, contentId: string | undefined, rng: Rng): GameState {
  let next = state;
  const p = next.player;
  const isChanceDay = p.day % CHANCE_EVENT_EVERY_DAYS === 0;
  if (!isChanceDay || isTutorialDay(p.day) || next.day.chanceFired || next.day.eventsToday >= MAX_EVENTS_PER_DAY) return next;
  // The Sasha feud starts after a Fashion photo (SD 9.11). For the prototype it's guaranteed once.
  if (contentId === 'photo' && p.niche === 'Fashion' && !next.flags.includes('sasha:started') && !rivalSettled(next)) {
    next = { ...queueEvent(next, 'sasha-copy'), flags: [...next.flags, 'sasha:started'] };
    return { ...next, day: { ...next.day, chanceFired: true } };
  }
  // The lucky ones come once for sure in the first weeks (ADR-104).
  const lucky = CHANCE_EVENTS.find((e) => LUCKY.sureFrom[e.id] <= p.day && daysSince(next, e.id) === Infinity && eligible(next, e));
  if (lucky) return queueEvent({ ...next, day: { ...next.day, chanceFired: true } }, lucky.id);
  if (rng() < CHANCE_BASE + CHANCE_HEAT_BONUS[getHeatBand(p)]) {
    const chosen = pickChance(next, rng);
    next = { ...next, day: { ...next.day, chanceFired: true } };
    if (chosen) next = queueEvent(next, chosen.id);
  }
  return next;
}

/**
 * The job check (Milestone 4 addition): after a shift, one of that job's
 * own cards may play. Separate from the every-two-days chance check;
 * at most one job event a day; none on tutorial days.
 */
export function jobCheck(state: GameState, jobId: string | undefined, rng: Rng): GameState {
  if (!jobId || isTutorialDay(state.player.day) || state.day.jobEventFired || state.day.eventsToday >= MAX_EVENTS_PER_DAY) return state;
  if (rng() >= JOB_EVENT_CHANCE) return state;
  const chosen = pickChance(state, rng, JOB_EVENT_POOL.filter((e) => e.job === jobId));
  const next = { ...state, day: { ...state.day, jobEventFired: true } };
  return chosen ? queueEvent(next, chosen.id) : next;
}

/** What the content check knows about the post: its time of day, format and place (ADR-105). */
export type PostFacts = { slot?: DaySlot; move?: string; at?: LocationId };

/** Does this card fit the post? One about a dance only follows a dance; something not known fits no condition. */
export function fitsPost(e: GameEvent, { slot, move, at }: PostFacts): boolean {
  return (!e.when || (slot !== undefined && e.when.includes(slot)))
    && (!e.moves || (move !== undefined && e.moves.includes(move)))
    && (!e.places || (at !== undefined && e.places.includes(at)))
    && !(at && e.notPlaces?.includes(at));
}

/**
 * The content check (Milestone 4 addition): after a post, one of that
 * content type's own cards may play (a video brings video events).
 * Same rules as the job check: at most one a day, none on tutorial days.
 */
export function contentCheck(state: GameState, contentId: string | undefined, rng: Rng, bandwagonChance = 0, post: PostFacts = {}): GameState {
  if (!contentId || isTutorialDay(state.player.day) || state.day.contentEventFired || state.day.eventsToday >= MAX_EVENTS_PER_DAY) return state;
  // Bandwagoning (Dec 15, TB-02): a hard trend ride from Influencer may draw an accusation, ahead of the usual content roll.
  if (bandwagonChance > 0 && rng() < bandwagonChance) {
    const card = pickChance(state, rng, BANDWAGON_EVENTS.filter((e) => eligible(state, e)));
    if (card) return queueEvent({ ...state, day: { ...state.day, contentEventFired: true } }, card.id);
  }
  // Gaming's weakness (decided Dec 15): a collab can turn sour, ahead of the usual content roll.
  if (contentId === 'collab' && state.player.niche === GAMING_COLLAB_SOUR.niche && rng() < GAMING_COLLAB_SOUR.chance) {
    const sour = pickChance(state, rng, COLLAB_SOUR.filter((e) => eligible(state, e)));
    if (sour) return queueEvent({ ...state, day: { ...state.day, contentEventFired: true } }, sour.id);
  }
  if (rng() >= CONTENT_EVENT_CHANCE) return state;
  const chosen = pickChance(state, rng, CONTENT_EVENT_POOL.filter((e) => e.content === contentId && fitsPost(e, post)));
  const next = { ...state, day: { ...state.day, contentEventFired: true } };
  return chosen ? queueEvent(next, chosen.id) : next;
}

// ── Scheduled (SD 9.6) ────────────────────────────────────────

/** Planned events for a day: the first spring's own (SCHEDULE), and the calendar's dates (ADR-118). None on tutorial days but the welcome. */
export function scheduledFor(state: GameState, day: number): string[] {
  const c = calendar(day);
  const own = SCHEDULE.filter(
    (s) =>
      s.season === c.season && s.day === c.dayOfSeason && c.year >= s.fromYear && (s.toYear === undefined || c.year <= s.toYear) && (!s.niche || s.niche === state.player.niche) && (!isTutorialDay(day) || s.id === 'welcome') && flagsAllow(state, findEvent(s.id)!),
  ).map((s) => s.id);
  if (isTutorialDay(day)) return own;
  return [...own, ...datesOn(state, day).flatMap((d) => pickDated(state, d, day)?.id ?? [])];
}
