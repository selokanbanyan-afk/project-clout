// ─────────────────────────────────────────────────────────────
// WHAT IS OPEN (v0.9, ADR-106): a new game starts small and opens one part
// at a time (the parts: data/features.ts, when: config/openingConfig.ts).
//
//   partOpen     is it open
//   partLock     why not: what to do, how far it is, and "tomorrow" once done
//   nextParts    what opens next, the first one first
//   closedBy     the closed part a screen belongs to, so nothing leads into it
//   openParts    the morning: opens what is due (commands.morningOf)
//   openEverything   Guide › Open everything
//
// The save keeps `progress.opened`: the day each part opened. A save without
// it has everything open: old saves, the demo, the tests and the tools.
// ─────────────────────────────────────────────────────────────

import { OPENING_DAYS, OPENING_GAP, OPENING_KEYS, TUTORIAL_LAST_DAY } from '../config/openingConfig';
import { FIRST_DAYS } from '../config/contentConfig';
import { PARTS, findPart, type DayPartId, type KeyPartId, type PartId, type PartPlace } from '../data/features';
import { tx } from '../text/language';
import type { GameState } from './types';

/** Does this game open step by step? */
export const opensStepwise = (state: GameState): boolean => Boolean(state.progress.opened);

export const partOpen = (state: GameState, id: PartId): boolean => !state.progress.opened || state.progress.opened[id] !== undefined;

/** Brian's tutorial still has the word: nobody else writes, and nothing new turns up by itself (ADR-076). */
export const firstDays = (state: GameState): boolean =>
  state.player.day < FIRST_DAYS.newsFrom || (state.tutorial.step !== 'done' && state.player.day <= (opensStepwise(state) ? TUTORIAL_LAST_DAY : 3));

const stat = (state: GameState, key: string) => state.progress.stats[key] ?? 0;
const followers = (state: GameState) => state.player.fans + state.player.haters;

/** How far the player is with a part's key. */
const COUNT: Record<KeyPartId, (s: GameState) => number> = {
  equipment: (s) => stat(s, 'posts'),
  out: (s) => stat(s, 'hangouts'),
  timing: (s) => stat(s, 'jobs'),
  requests: followers,
  furniture: (s) => stat(s, 'gear'),
  realestate: (s) => s.player.money,
  series: (s) => stat(s, 'posts'),
  overnight: (s) => stat(s, 'mods'),
  offers: followers,
  van: (s) => Object.keys(s.progress.goalsDone).length,
  team: followers,
};

const isDayPart = (id: PartId): id is DayPartId => id in OPENING_DAYS;

export type PartLock = {
  /** "Make 8 posts", or "Opens on day 5". */
  why: string;
  /** How far it is (parts with something to do). */
  value?: number; target?: number;
  /** It is done, or its day is tomorrow. */
  soon: boolean;
};

/** Why a part is closed; null = open. */
export function partLock(state: GameState, id: PartId): PartLock | null {
  if (partOpen(state, id)) return null;
  if (isDayPart(id)) return { why: tx(`Opens on day ${OPENING_DAYS[id]}`, `Buka hari ke-${OPENING_DAYS[id]}`), soon: OPENING_DAYS[id] <= state.player.day + 1 };
  const { target } = OPENING_KEYS[id];
  const value = Math.max(0, Math.min(target, COUNT[id](state)));
  return { why: findPart(id)!.opens!.replace('{n}', target.toLocaleString('en-US')), value, target, soon: false };
}

/** One line for a lock: what to do and how far it is. */
export function lockLine(lock: PartLock): string {
  if (lock.target === undefined) return lock.why;
  if (lock.value === lock.target) return tx('Opens soon, in the morning', 'Sebentar lagi terbuka, di pagi hari');
  return lock.target > 1 ? `${lock.why} (${lock.value!.toLocaleString('en-US')}/${lock.target.toLocaleString('en-US')})` : lock.why;
}

const dueOn = (state: GameState, id: KeyPartId, day: number) => COUNT[id](state) >= OPENING_KEYS[id].target || day >= (OPENING_KEYS[id].byDay ?? Infinity);

/** The closed ones that may open on `day`, in the order they will: reached with `ahead` first, then the list's order. */
const dueKeys = (state: GameState, opened: GameState['progress']['opened'], day: number): KeyPartId[] => {
  const jumps = (id: KeyPartId) => Number(Boolean(OPENING_KEYS[id].ahead) && COUNT[id](state) >= OPENING_KEYS[id].target);
  return PARTS.map((p) => p.id).filter((id): id is KeyPartId => !isDayPart(id) && opened?.[id] === undefined && dueOn(state, id, day)).sort((a, b) => jumps(b) - jumps(a));
};

/** Is it long enough since the last opening? */
const rested = (opened: GameState['progress']['opened'], day: number) => day - Math.max(TUTORIAL_LAST_DAY, ...Object.values(opened ?? {})) >= OPENING_GAP;

/** What the coming mornings open, the first one first. */
export function nextParts(state: GameState): PartId[] {
  const shut = PARTS.map((p) => p.id).filter((id) => !partOpen(state, id));
  const days = shut.filter(isDayPart).sort((a, b) => OPENING_DAYS[a] - OPENING_DAYS[b]);
  const keys = shut.filter((id): id is KeyPartId => !isDayPart(id));
  const tomorrow = state.player.day + 1;
  return [...days, ...(state.progress.opened ? dueKeys(state, state.progress.opened, tomorrow) : []), ...keys.filter((id) => !dueOn(state, id, tomorrow))];
}

/** What tomorrow morning opens (what is known tonight). */
export function opensTomorrow(state: GameState): PartId | undefined {
  const id = nextParts(state)[0];
  if (!id) return undefined;
  return (isDayPart(id) ? OPENING_DAYS[id] <= state.player.day + 1 : dueOn(state, id, state.player.day + 1) && rested(state.progress.opened, state.player.day + 1)) ? id : undefined;
}

/** The parts that opened this morning. */
export const openedToday = (state: GameState): PartId[] => (state.player.day < 2 ? [] : PARTS.map((p) => p.id).filter((id) => state.progress.opened?.[id] === state.player.day));

/** The morning (`state` is already on the new day; `from` = the day before): what is due opens; after the tutorial's own, one part at a time with days between. */
export function openParts(state: GameState, from = state.player.day - 1): GameState {
  if (!state.progress.opened) return state;
  const opened = { ...state.progress.opened };
  for (let day = Math.max(1, from + 1); day <= state.player.day; day++) {
    const today = (Object.keys(OPENING_DAYS) as DayPartId[]).filter((id) => opened[id] === undefined && OPENING_DAYS[id] <= day);
    for (const id of today) opened[id] = day;
    if (today.length || !rested(opened, day)) continue;
    const next = dueKeys(state, opened, day)[0];
    if (next) opened[next] = day;
  }
  return { ...state, progress: { ...state.progress, opened } };
}

/** Everything opens now (Guide; the developer tools). Parts already open keep their day. */
export function openEverything(state: GameState): GameState {
  if (!state.progress.opened) return state;
  // Day 1, so nothing is announced as new.
  return { ...state, progress: { ...state.progress, opened: { ...Object.fromEntries(PARTS.map((p) => [p.id, 1])), ...state.progress.opened } } };
}

// ── What belongs to what ──

const STORE_PART: Record<NonNullable<PartPlace['store']>, PartId> = { clothing: 'map', equipment: 'equipment', furniture: 'furniture', realestate: 'realestate', van: 'van' };
const TAB_PART: Record<string, PartId> = { 'action:hangouts': 'hangouts', 'action:out': 'out', 'flaunt:discover': 'people', 'flaunt:offers': 'offers' };

/** The part a screen belongs to, if it is one that opens. */
export function partOfPlace(place: { id: string; tab?: string; store?: string }): PartId | undefined {
  if (place.id === 'map') return place.store ? STORE_PART[place.store as keyof typeof STORE_PART] : 'map';
  if (place.id === 'goals' || place.id === 'team') return place.id;
  return place.tab ? TAB_PART[`${place.id}:${place.tab}`] : undefined;
}

/** The closed part in the way of a screen; undefined = go ahead. The Map comes before its shops. */
export function closedBy(state: GameState, place: { id: string; tab?: string; store?: string }): PartId | undefined {
  if (!state.progress.opened) return undefined;
  if (place.id === 'map' && !partOpen(state, 'map')) return 'map';
  const part = partOfPlace(place);
  if (part && !partOpen(state, part)) return part;
  return undefined;
}

/** The Inbox opens with the other creators; with Brian's tips off his words are only there, so it is open from the start. */
export const inboxOpen = (state: GameState): boolean => partOpen(state, 'people') || !state.tutorial.tips;

/** Goals whose part isn't told by where they send you. */
const GOAL_PART: Record<string, PartId> = { 'g-trend': 'trend', 'g-trends20': 'trend', 'g-series': 'series', 'g-requests': 'requests', 'g-requests10': 'requests', 'g-briefs': 'requests', 'g-friends': 'hangouts' };

/** The closed part a goal waits for. */
export function goalClosedBy(state: GameState, goal: { id: string; goesTo?: { id: string; tab?: string; store?: string } }): PartId | undefined {
  const part = GOAL_PART[goal.id];
  if (part && !partOpen(state, part)) return part;
  return goal.goesTo && closedBy(state, goal.goesTo);
}

/** Has a special action ever been open? Its tab shows from then on. */
export const specialsKnown = (state: GameState): boolean => !state.progress.opened || state.specials.length > 0 || stat(state, 'specials') > 0;

/** The day of the first trend: a game that opens step by step has it later (it has to stay the same for the whole game). */
export const trendFrom = (state: GameState): number => (opensStepwise(state) ? OPENING_DAYS.trend : FIRST_DAYS.trendFrom);
