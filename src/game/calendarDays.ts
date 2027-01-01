// ─────────────────────────────────────────────────────────────
// WHICH CARD A PLANNED DAY GETS (ADR-118). Pure: the same save and day
// always give the same card, so the Tomorrow strip and the morning agree.
//
//   1. the pool's cards that suit the player (tier, reputation, flags)
//   2. of those, one never seen; if all were seen, the one seen longest ago
//   3. between equals, the order is the player's own (from the handle)
// ─────────────────────────────────────────────────────────────

import { CALENDAR_DATES, STORY_GAPS, type CalendarDate } from '../config/calendarConfig';
import { DAYS_PER_YEAR, FOLLOWER_TIERS } from '../config/gameConfig';
import { CALENDAR_POOLS, storyBeat } from '../data/calendar';
import { findEvent, type GameEvent } from '../data/events';
import { flagsAllow } from './events';
import { bandMeets, calendar, getTier } from './selectors';
import type { GameState } from './types';

const tierIndex = (name: string) => FOLLOWER_TIERS.findIndex((t) => t.name === name);

/** A small, steady number from a text, to shuffle a pool differently for each player. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Does this card suit the player now? */
export function suits(state: GameState, e: GameEvent): boolean {
  const tier = tierIndex(getTier(state.player));
  if (e.minTier && tier < tierIndex(e.minTier)) return false;
  if (e.maxTier && tier > tierIndex(e.maxTier)) return false;
  if (e.bands && !bandMeets(state.player.reputationBand, e.bands)) return false;
  return flagsAllow(state, e);
}

/** Every card a date can bring, the older one (`first`) included. */
export const poolOf = (date: CalendarDate): GameEvent[] => {
  const first = date.first && findEvent(date.first);
  return first ? [first, ...(CALENDAR_POOLS[date.pool] ?? [])] : CALENDAR_POOLS[date.pool] ?? [];
};

/** The card for a date, or none if nothing suits. */
export function pickDated(state: GameState, date: CalendarDate, day: number): GameEvent | undefined {
  const seen = state.memory.seen;
  const fits = poolOf(date).filter((e) => suits(state, e));
  const today = fits.find((e) => seen[e.id] === day);
  if (today) return today;
  const first = fits.find((e) => e.id === date.first && seen[e.id] === undefined);
  if (first) return first;
  const order = (e: GameEvent) => hash(`${state.player.handle}/${date.pool}/${e.id}`);
  const fresh = fits.filter((e) => seen[e.id] === undefined).sort((a, b) => order(a) - order(b))[0];
  // A season story is told once. Any other date plays its oldest card again once the pool is used up.
  return fresh ?? (date.pool === 'season-story' ? undefined : fits.sort((a, b) => seen[a.id] - seen[b.id])[0]);
}

/** The dates of a day, for this player's niche. */
export function datesOn(state: GameState, day: number): CalendarDate[] {
  const c = calendar(day);
  return CALENDAR_DATES.filter((d) => d.season === c.season && d.day === c.dayOfSeason && c.year >= (d.fromYear ?? 1) && c.year <= (d.toYear ?? Infinity) && (!d.niche || d.niche === state.player.niche));
}

/** Days until a story's next card: its season decides (STORY_GAPS), so it never lands on another date. */
export function storyGap(id: string, day: number): number | undefined {
  const beat = storyBeat(id);
  return beat && STORY_GAPS[calendar(day).season as keyof typeof STORY_GAPS][beat - 1];
}

/** The next date the player can look forward to (not a story: those are a surprise), within a year. */
export function nextDate(state: GameState): { date: CalendarDate; inDays: number } | undefined {
  for (let n = 1; n <= DAYS_PER_YEAR; n++) {
    const date = datesOn(state, state.player.day + n).find((d) => d.pool !== 'season-story');
    if (date) return { date, inDays: n };
  }
  return undefined;
}
