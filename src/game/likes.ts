// ─────────────────────────────────────────────────────────────
// LIKES THAT KEEP COMING (v0.9, ADR-105). After a post, its likes climb
// a few at a time while the player does other things, and some of the
// people who liked it follow.
//
//   nextStop   how far the likes may climb before the next slot
//   tickLikes  one small step for each of today's posts (the interface
//              calls it every half second or so: app/LikesTicker.tsx)
//   climbLikes what a slot does: whatever the steps had not reached yet
//              is added at once, and the next stop moves on
//
// Everything reads the post's own `likes`, so the phone in the Studio,
// Flaunt and the day's tally can never show different numbers. What a
// post brings in the end is the same whether the player waits or not.
// Pure: no React, no timers.
// ─────────────────────────────────────────────────────────────

import { LIKE_CLIMB, LIKES_FIRST_FOLLOWER, LIKES_FOLLOW_CAP, LIKES_PER_FOLLOWER } from '../config/contentConfig';
import type { FeedPost } from '../data/feed';
import { getTier } from './selectors';
import type { GameState } from './types';

const climbing = (state: GameState, p: FeedPost) => p.author === 'player' && p.day === state.player.day && p.likesFinal !== undefined && p.likes < p.likesFinal;

/** Where a post's likes stop until the next slot: part of the way from where they were to the end. */
const stopAfter = (likes: number, final: number) => Math.min(final, Math.round(likes + (final - likes) * LIKE_CLIMB.share));
export const nextStop = (p: FeedPost): number => p.likesStop ?? stopAfter(p.likes, p.likesFinal ?? p.likes);

/** Followers these likes bring in all: one for every so many since it was posted, up to a share of what the post brought by itself. */
export function followersFrom(state: GameState, p: FeedPost, likes: number): number {
  const most = Math.ceil(LIKES_FOLLOW_CAP * ((p.earned?.fans ?? 0) + (p.earned?.haters ?? 0)));
  const from = p.likesFrom ?? likes, come = likes - from;
  // ADR-106: the first one comes early, so every post that did anything is seen to bring somebody.
  const first = come > 0 && come >= ((p.likesFinal ?? likes) - from) * LIKES_FIRST_FOLLOWER ? 1 : 0;
  return Math.max(0, Math.min(most, Math.max(first, Math.floor(come / LIKES_PER_FOLLOWER[getTier(state.player)]))));
}

/** Sets the likes of some posts, and lets in the followers that come with them (never fewer than before). */
function withLikes(state: GameState, to: (p: FeedPost) => FeedPost): GameState {
  let fans = 0;
  const feed = state.flaunt.feed.map((p) => {
    if (!climbing(state, p)) return p;
    const next = { ...to(p), likesFrom: p.likesFrom ?? p.likes };
    const due = Math.max(p.likeFans ?? 0, followersFrom(state, next, next.likes));
    fans += due - (p.likeFans ?? 0);
    return due ? { ...next, likeFans: due } : next;
  });
  return { ...state, flaunt: { ...state.flaunt, feed }, player: fans ? { ...state.player, fans: state.player.fans + fans } : state.player };
}

/** Likes times `k`, with every mark it is measured by: it goes on climbing from there, and the jump itself brings no followers. */
export function boostLikes(p: FeedPost, k: number): FeedPost {
  const by = (n: number | undefined) => n && Math.round(n * k);
  const likes = Math.round(p.likes * k);
  return { ...p, likes, likesFinal: by(p.likesFinal), likesStop: by(p.likesStop), likesFrom: p.likesFrom === undefined ? undefined : p.likesFrom + likes - p.likes };
}

/** Is any of today's posts still on its way to its next stop? */
export const likesMoving = (state: GameState): boolean => state.flaunt.feed.some((p) => climbing(state, p) && p.likes < nextStop(p));

/** One small step for each of today's posts. The same game if nothing moves. */
export function tickLikes(state: GameState, rng: () => number): GameState {
  if (!likesMoving(state)) return state;
  return withLikes(state, (p) => {
    const stop = nextStop(p), left = stop - p.likes;
    if (left <= 0) return p;
    const step = Math.max(1, Math.round((left * LIKE_CLIMB.stepShare + stop / LIKE_CLIMB.steps) * (0.5 + rng())));
    return { ...p, likesStop: stop, likes: Math.min(stop, p.likes + step) };
  });
}

/** A slot has passed: today's posts reach their stop and get a new one. `all`: the day is over, so everything arrives. */
export function climbLikes(state: GameState, all = false): GameState {
  return withLikes(state, (p) => {
    const final = p.likesFinal ?? p.likes;
    const likes = all ? final : Math.max(p.likes, nextStop(p));
    return { ...p, likes, likesStop: all ? final : stopAfter(likes, final) };
  });
}
