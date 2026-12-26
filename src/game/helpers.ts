// ─────────────────────────────────────────────────────────────
// HELPERS shared by the command files: small pure functions that
// take a state (or part of it) and return a new one.
// ─────────────────────────────────────────────────────────────

import { traitValue } from '../data/traits';
import { HEAT_MAX, TROUBLE_TYPES, type TroubleType } from '../config/gameConfig';
import type { StatChange, ToneId } from '../data/actions';
import { ABOUT_PLAYER, COMMENTERS, COMMENTS, SITUATIONS, situationsFor, type CommentContext, type CommentKind } from '../data/comments';
import { type FeedComment, type FeedPost } from '../data/feed';
import { EVENT_PRIORITY, findEvent } from '../data/events';
import { getHeat } from './selectors';
import type { GameState, PlayerStats, QueuedEvent } from './types';

let idCounter = 0;
export function newId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

/** Remove Heat points from the trouble types in proportion to their size (SD 3.7). */
export function coolTrouble(trouble: Record<TroubleType, number>, points: number): Record<TroubleType, number> {
  const total = TROUBLE_TYPES.reduce((s, t) => s + trouble[t], 0);
  if (total <= 0) return trouble;
  const next = { ...trouble };
  const remove = Math.min(points, total);
  for (const t of TROUBLE_TYPES) next[t] = Math.max(0, Math.round(trouble[t] - (remove * trouble[t]) / total));
  return next;
}

/** Apply a stat change. Fans and haters never go below zero; Heat stays 0–100. */
export function applyChange(player: PlayerStats, change: StatChange): PlayerStats {
  let trouble = player.trouble;
  if (change.heat && change.heat > 0) {
    const type = change.trouble ?? 'Outrage';
    // After a Meltdown, Heat can't pass 99 for a week (SD 3.9).
    const cap = player.meltdownCapUntil !== null && player.meltdownCapUntil !== undefined && player.day <= player.meltdownCapUntil ? HEAT_MAX - 1 : HEAT_MAX;
    const room = Math.max(0, cap - getHeat(player));
    // Thick skin (Milestone 6 trait): Outrage rises slower.
    const rise = type === 'Outrage' ? change.heat * traitValue('outrageHeat', player.trait, 1) : change.heat;
    trouble = { ...trouble, [type]: trouble[type] + Math.min(room, Math.round(rise)) };
  } else if (change.heat && change.heat < 0 && change.trouble) {
    // A named type cools only that sub-total (SD 2.8: liking the rival in a feud, −2 Outrage).
    trouble = { ...trouble, [change.trouble]: Math.max(0, trouble[change.trouble] + change.heat) };
  } else if (change.heat && change.heat < 0) {
    trouble = coolTrouble(trouble, -change.heat);
  }
  return {
    ...player,
    fans: Math.max(0, player.fans + (change.fans ?? 0)),
    haters: Math.max(0, player.haters + (change.haters ?? 0)),
    money: player.money + (change.money ?? 0),
    trouble,
  };
}

/** Add several changes together into one (for the result card). */
export function sumChanges(...changes: StatChange[]): StatChange {
  const out: StatChange = {};
  for (const c of changes) {
    if (c.fans) out.fans = (out.fans ?? 0) + c.fans;
    if (c.haters) out.haters = (out.haters ?? 0) + c.haters;
    if (c.money) out.money = (out.money ?? 0) + c.money;
    if (c.heat) { out.heat = (out.heat ?? 0) + c.heat; out.trouble = out.trouble ?? c.trouble; }
  }
  return out;
}

function pick<T>(list: T[], seed: number): T {
  return list[Math.abs(seed) % list.length];
}

/**
 * Comments for a new post: the tone decides the mix (SD 2.12), and what the post is (`about`: its place,
 * its kind, an ad…) decides which lines fit. Every other comment comes from the lines written for that
 * situation. One roll for the whole set, however many comments there are.
 */
export function makeComments(tone: ToneId, count = 4, about: CommentContext = {}): FeedComment[] {
  const kinds: CommentKind[] =
    tone === 'spicy' ? ['hater', 'hater', 'fan', 'bot', 'hater'] : tone === 'wholesome' ? ['fan', 'fan', 'bot', 'fan', 'hater'] : ['fan', 'hater', 'bot', 'fan', 'hater'];
  const roll = Math.floor(Math.random() * 1_000_000);
  const fitting = situationsFor(about);
  const used = new Set<string>();
  /** The first line from the roll's place in the list that isn't under this post yet. */
  const fresh = (list: string[], seed: number): string => {
    for (let n = 0; n < list.length; n++) {
      const line = pick(list, seed + n);
      if (!used.has(line)) { used.add(line); return line; }
    }
    return pick(list, seed);
  };
  return kinds.slice(0, count).map((kind, i) => {
    const seed = Math.floor(roll / (i + 1)) + i * 7;
    const special = kind === 'bot' || !fitting.length ? [] : SITUATIONS[pick(fitting, seed)][kind];
    const text = fresh(special.length && (about.milestone || (roll + i) % 2 === 0) ? special : about.player && kind !== 'bot' ? [...COMMENTS[kind], ...ABOUT_PLAYER[kind]] : COMMENTS[kind], seed);
    return { author: fresh(COMMENTERS[kind], seed + 3), text, kind };
  });
}

/** Put events in priority order: scheduled, then stat, then chance (SD 9.5). */
export function sortQueue(queue: QueuedEvent[]): QueuedEvent[] {
  return [...queue].sort((a, b) => EVENT_PRIORITY[a.category] - EVENT_PRIORITY[b.category]);
}

export function queueEvent(state: GameState, id: string): GameState {
  const event = findEvent(id);
  if (!event || state.eventQueue.some((q) => q.id === id)) return state;
  return { ...state, eventQueue: sortQueue([...state.eventQueue, { id, category: event.category }]) };
}

/** Add posts to the feed (newest go at the end; the feed shows newest first). */
export function addToFeed(state: GameState, posts: FeedPost[]): GameState {
  return { ...state, flaunt: { ...state.flaunt, feed: [...state.flaunt.feed, ...posts] } };
}

