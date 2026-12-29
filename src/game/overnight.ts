// ─────────────────────────────────────────────────────────────
// LEAVE IT COOKING (v0.9, ADR-090): at bedtime the player may leave one
// of today's posts running. In the morning it went cold, warm or boiled
// over: a share of the fans it earned that day comes or goes. A small
// bet, not extra growth (config/overnightConfig.ts).
// ─────────────────────────────────────────────────────────────

import { FIRST_DAYS, VIEWS_PER_LIKE } from '../config/contentConfig';
import { OVERNIGHT, OVERNIGHT_CHOICES, OVERNIGHT_LIKES } from '../config/overnightConfig';
import { CAPTION_TONES, type ToneId } from '../data/actions';
import type { FeedPost } from '../data/feed';
import { OVERNIGHT_LINES, type OvernightResult } from '../data/overnight';
import { formatCompact } from '../utils/format';
import { capGain } from './events';
import { pickLine } from './inbox';
import { rollFor } from './network';
import { updateState } from './store';
import { partOpen } from './features';
import type { GameState } from './types';

const POSTS = new Set<FeedPost['kind']>(['photo', 'video', 'stream', 'collab', 'sponsored']);

/** Today's posts that can be left running, the biggest first. None in the calm first days (ADR-076). */
export function overnightPosts(state: GameState): FeedPost[] {
  if (state.player.day < FIRST_DAYS.newsFrom || !partOpen(state, 'overnight')) return [];
  return state.flaunt.feed
    .filter((p) => p.author === 'player' && p.day === state.player.day && POSTS.has(p.kind) && (p.earned?.fans ?? 0) > 0)
    .sort((a, b) => (b.earned?.fans ?? 0) - (a.earned?.fans ?? 0))
    .slice(0, OVERNIGHT_CHOICES);
}

/** The post left running tonight, if any. */
export function cookingPost(state: GameState): string | undefined {
  const c = state.flaunt.cooking;
  return c?.day === state.player.day ? c.post : undefined;
}

/** Leave a post running tonight; the same one again takes it off. */
export function leaveCooking(post: string): void {
  updateState((state) => {
    if (state.flow.phase !== 'tally' || !overnightPosts(state).some((p) => p.id === post)) return state;
    const cooking = cookingPost(state) === post ? undefined : { post, day: state.player.day };
    return { ...state, flaunt: { ...state.flaunt, cooking } };
  });
}

/** The post's vibe (posts from before vibes count as neutral). */
export const vibeOf = (post: FeedPost): ToneId => CAPTION_TONES.find((t) => t.id === post.tone)?.id ?? 'neutral';

/** How it went: decided by the day, so loading the same evening again gives the same morning. */
export function overnightResult(day: number, tone: ToneId): OvernightResult {
  const roll = rollFor(day, 'overnight', 41);
  const odds = OVERNIGHT[tone];
  return roll < odds.cold[0] ? 'cold' : roll < odds.cold[0] + odds.warm[0] ? 'warm' : 'boiled';
}

/** Early in the morning (`state` is already on the new day): last night's post comes off the heat. */
export function serveOvernight(state: GameState): GameState {
  const c = state.flaunt.cooking;
  if (!c) return state;
  const post = state.flaunt.feed.find((p) => p.id === c.post);
  const next = { ...state, flaunt: { ...state.flaunt, cooking: undefined } };
  if (!post || c.day !== state.player.day - 1) return next;
  const tone = vibeOf(post);
  const result = overnightResult(c.day, tone);
  const [, fanShare, haterShare] = OVERNIGHT[tone][result];
  const earned = post.earned?.fans ?? 0;
  const gain = capGain(state.player, Math.round(earned * fanShare), Math.round(earned * haterShare));
  const base = post.likesFinal ?? post.likes;
  const likes = Math.round(base * fanShare * OVERNIGHT_LIKES);
  const line = pickLine(OVERNIGHT_LINES[result][tone], `${c.day}:${tone}`).replace('{n}', formatCompact(Math.max(2, Math.abs(likes))));
  const feed = state.flaunt.feed.map((p) => (p.id === post.id ? { ...p, likes: Math.max(0, base + likes), likesFinal: Math.max(0, base + likes), views: p.views ? Math.max(0, p.views + likes * VIEWS_PER_LIKE) : p.views } : p));
  return {
    ...next,
    player: { ...state.player, fans: Math.max(0, state.player.fans + gain.fans), haters: state.player.haters + gain.haters },
    flaunt: { ...next.flaunt, feed, cooked: { post: post.id, day: state.player.day, result, fans: gain.fans, line } },
  };
}
