// ─────────────────────────────────────────────────────────────
// SASHA'S NEXT MOVE (v0.9, ADR-089): about twice a week the rival teases
// a place for the next day. Post there first and the rival looks like the
// copy; join in through Going out; or leave it. The rival remembers: the
// next tease answers the last outcome, and after being beaten comes earlier.
//
//   rivalMorning   a tease, on its days (never the day before or on a story card)
//   beatsRival     would a post here, now, get there first?
//   rivalAfter     once the slot has passed: the rival's post, and what it did
// Words: data/rivalMoves.ts. Numbers: config/outingConfig.ts RIVAL_MOVE.
// ─────────────────────────────────────────────────────────────

import { fill } from '../text/language';
import { HISTORY_LINES } from '../data/savedLines';
import { term } from '../text/terms';
import { tx } from '../text/language';
import { DAY_SLOTS } from '../config/gameConfig';
import { RIVAL_MOVE } from '../config/outingConfig';
import { findLocation, type LocationId } from '../data/locations';
import { POSTED, RIVAL_NEWS, RIVAL_PLACES, TEASE, type RivalOutcome } from '../data/rivalMoves';
import { capGain, scheduledFor, sizeToCount } from './events';
import { creatorPost, rivalFor } from './feed';
import { rollFor } from './network';
import { seededRng } from './rng';
import { getFollowers } from './selectors';
import { slotsMatter } from './slots';
import { addBond, castText } from './social';
import type { GameState, RivalMove } from './types';

export type RivalPlan = NonNullable<RivalMove['plan']>;

/** The rival's plan, from the tease until it has happened. */
export function rivalPlan(state: GameState): RivalPlan | undefined {
  return state.social.rivalMove?.plan;
}

/** The rival is there in this very slot. */
export function rivalHere(state: GameState): boolean {
  const p = rivalPlan(state);
  return Boolean(p && p.day === state.player.day && p.slot === state.day.slotIndex);
}

/** "tomorrow" or "this Evening": when the rival goes. */
export function rivalWhen(state: GameState, plan: RivalPlan): string {
  return plan.day === state.player.day ? (rivalHere(state) ? 'now' : tx(`this ${DAY_SLOTS[plan.slot]}`, `${term(DAY_SLOTS[plan.slot])} ini`)) : 'tomorrow';
}

function withMove(state: GameState, change: Partial<RivalMove>): GameState {
  return { ...state, social: { ...state.social, rivalMove: { ...state.social.rivalMove, ...change } } };
}

const line = (state: GameState, list: string[], place: LocationId, salt: number) =>
  castText(state, list[Math.floor(rollFor(state.player.day, 'sasha', salt) * list.length)]
    .replace('{place}', findLocation(place).name.toLowerCase()).replace('{player}', state.player.handle));

/** The rival says where the next post will be. */
export function rivalTease(state: GameState): GameState {
  const { day } = state.player;
  const { last, lastPlace } = state.social.rivalMove ?? {};
  const places = RIVAL_PLACES.filter((p) => p !== lastPlace);
  const place = places[Math.floor(rollFor(day, 'sasha', 51) * places.length)];
  const caption = line(state, TEASE[last ?? 'first'], place, 52);
  const next = creatorPost(state, rivalFor(state).id, seededRng(day * 3_571 + 5), { caption, shot: { at: place }, trendTag: undefined, eventId: 'rival-tease' });
  return withMove(next, { teased: day, plan: { place, day: day + 1, slot: last === 'beat' ? RIVAL_MOVE.earlySlot : RIVAL_MOVE.slot, teased: day } });
}

/** Each Morning: a tease on its days, unless a story card is due today or tomorrow. */
export function rivalMorning(state: GameState): GameState {
  const { day } = state.player;
  // A plan the days jumped over (a developer tool) is simply gone.
  const current = rivalPlan(state);
  let next = current && current.day < day ? withMove(state, { plan: undefined }) : state;
  if (rivalPlan(next) || day < RIVAL_MOVE.fromDay || !slotsMatter(next)) return next;
  // A planned card on the way moves the tease a day or two later instead of dropping it (ADR-118).
  const turn = [0, 1, 2].find((n) => RIVAL_MOVE.weekdays.includes((day - 1 - n + 7) % 7));
  if (turn === undefined || (state.social.rivalMove?.teased ?? 0) >= day - turn) return next;
  const card = [day, day + 1].some((d) => scheduledFor(next, d).length > 0) || next.booked.some((b) => b.day <= day + 1);
  if (card) return next;
  next = rivalTease(next);
  return next;
}

/** A post here, now, would be there before the rival's. */
export function beatsRival(state: GameState, place: string): boolean {
  const p = rivalPlan(state);
  return Boolean(p && !p.beat && !p.joined && p.place === place && (state.player.day < p.day || state.day.slotIndex <= p.slot));
}

export function markBeat(state: GameState): GameState {
  const plan = rivalPlan(state);
  if (!plan) return state;
  const next = withMove(state, { plan: { ...plan, beat: true } });
  return { ...next, progress: { ...next.progress, news: [...next.progress.news, castText(next, tx(`At the ${findLocation(plan.place).name} before {rival}`, `Sampai di ${findLocation(plan.place).name} sebelum {rival}`))] } };
}

export function markJoined(state: GameState): GameState {
  const plan = rivalPlan(state);
  return plan ? withMove(state, { plan: { ...plan, joined: true } }) : state;
}

/** Run after every action and at the end of the day: once the plan's slot has passed, it happens. */
export function rivalAfter(state: GameState): GameState {
  const plan = rivalPlan(state);
  if (!plan || state.player.day < plan.day || state.day.slotIndex <= plan.slot) return state;
  const outcome: RivalOutcome = plan.joined ? 'join' : plan.beat ? 'beat' : 'ignored';
  const rival = rivalFor(state).id;
  const before = state.social.rivalMove?.last;
  const place = findLocation(plan.place).name;
  let next = creatorPost(state, rival, seededRng(plan.day * 3_571 + 11), {
    caption: line(state, POSTED[outcome], plan.place, 53), shot: { at: plan.place }, slot: DAY_SLOTS[plan.slot], eventId: 'rival-move',
  });
  next = withMove(next, { plan: undefined, last: outcome, lastPlace: plan.place });
  if (outcome === 'beat') next = addBond(next, rival, RIVAL_MOVE.bond.beat, fill(HISTORY_LINES.gotThere, { place }));
  if (outcome === 'ignored' && before === 'ignored') next = addBond(next, rival, RIVAL_MOVE.bond.ignored, HISTORY_LINES.ignoredMove);
  let won = 0;
  if (outcome === 'join') {
    won = capGain(next.player, sizeToCount(RIVAL_MOVE.joinFans, Math.max(1, next.player.fans), getFollowers(next.player)), 0).fans;
    next = { ...next, player: { ...next.player, fans: next.player.fans + won } };
  }
  const news = `${castText(next, RIVAL_NEWS[outcome])}${won ? ` · +${won} fans` : ''}`;
  return { ...next, progress: { ...next.progress, news: [...next.progress.news, news] } };
}
