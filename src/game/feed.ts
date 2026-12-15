// ─────────────────────────────────────────────────────────────
// THE FEED (Milestone 3; SD 2.7–2.9). Who posts, when, and how their
// numbers come from game state. Feed items are made only at the
// Morning and after-action hooks (SD 2.2, ADR-003).
//
//   Rival           every 1–2 days, at Morning; may copy the trend
//                   the player just rode (SD 2.8)
//   Other creators  3–5 a day: one at Morning, one after each action
//                   until the day's quota is used, taking turns
//   Likes           performance.rollSidePost on the creator's own
//                   stored followers: the same curve as the player's
//   Followers       stored per creator; each Morning they move towards
//                   their usual multiple of the player's; the rival's
//                   multiple eases after Influencer so she can be passed
// Amounts: config/flauntConfig.ts.
// ─────────────────────────────────────────────────────────────

import {
  CREATOR_FOLLOWER_EASING,
  CREATOR_POSTS_PER_DAY,
  LIKE_BACK,
  RIVAL_COPIES_TREND,
  RIVAL_CURVE,
  RIVAL_POST_CHANCE,
} from '../config/flauntConfig';
import { DAY_SLOTS, RAPPORT_LEVELS } from '../config/gameConfig';
import { CREATORS, type Creator } from '../data/creators';
import type { FeedPost } from '../data/feed';
import { addToFeed, makeComments, newId, queueEvent } from './helpers';
import { rollSidePost } from './performance';
import type { Rng } from './rng';
import { getFollowers } from './selectors';
import type { GameState } from './types';
import { findNiche } from '../data/niches';

/** Sasha, the Fashion rival (kept for Fashion-only callers). */
export const RIVAL = CREATORS.find((c) => c.isRival)!;
const OTHERS = CREATORS.filter((c) => !c.isRival);

/** The rival of the player's niche (Milestone 6: every niche has its own, SD 4.4). */
export function rivalFor(state: GameState): Creator {
  const id = findNiche(state.player.niche).rivalId;
  return CREATORS.find((c) => c.id === id && c.isRival) ?? RIVAL;
}

/** The multiple of the player's followers a creator drifts towards (SD 2.8, 2.9). */
export function creatorTargetRatio(creator: Creator, playerFollowers: number): number {
  if (!creator.isRival) return creator.followerFactor;
  const c = RIVAL_CURVE;
  if (playerFollowers <= c.from) return c.ratio;
  const t = Math.log(playerFollowers / c.from) / Math.log(c.to / c.from);
  return Math.max(c.floorRatio, c.ratio + (c.endRatio - c.ratio) * t);
}

export function creatorFollowers(state: GameState, creatorId: string): number {
  return state.flaunt.creators[creatorId]?.followers ?? 0;
}

/** Each Morning: every creator's followers move part of the way to their target. */
export function easeCreators(state: GameState): GameState {
  const playerFollowers = Math.max(50, getFollowers(state.player));
  const creators = { ...state.flaunt.creators };
  for (const c of CREATORS) {
    const current = creators[c.id] ?? { followers: playerFollowers * c.followerFactor, lastPostDay: 0, captionIndex: 0 };
    const target = playerFollowers * creatorTargetRatio(c, playerFollowers);
    const easing = c.isRival ? CREATOR_FOLLOWER_EASING.rival : CREATOR_FOLLOWER_EASING.others;
    creators[c.id] = { ...current, followers: Math.round(current.followers + (target - current.followers) * easing) };
  }
  return { ...state, flaunt: { ...state.flaunt, creators } };
}

/** A post by a creator, with likes from their stored followers. */
export function creatorPost(state: GameState, creatorId: string, rng: Rng, extra: Partial<FeedPost> = {}): GameState {
  const creator = CREATORS.find((c) => c.id === creatorId);
  if (!creator) return state;
  const record = state.flaunt.creators[creator.id] ?? { followers: 50, lastPostDay: 0, captionIndex: 0 };
  const rolled = rollSidePost(record.followers, rng, { video: creator.postKind === 'video' });
  const slot = DAY_SLOTS[Math.min(state.day.slotIndex, DAY_SLOTS.length - 1)];
  const post: FeedPost = {
    id: newId('f'),
    author: creator.id,
    kind: creator.postKind,
    day: state.player.day,
    slot,
    caption: creator.captions[record.captionIndex % creator.captions.length],
    likes: rolled.likes,
    likesFinal: rolled.likes,
    views: rolled.views,
    reach: rolled.reach,
    commentCount: rolled.commentCount,
    comments: makeComments('neutral', rolled.commentCount > 0 ? 2 : 0),
    ...extra,
  };
  const next = addToFeed(state, [post]);
  return {
    ...next,
    flaunt: {
      ...next.flaunt,
      creators: { ...next.flaunt.creators, [creator.id]: { ...record, lastPostDay: state.player.day, captionIndex: record.captionIndex + 1 } },
    },
  };
}

/** The rival's post: copies the trend the player rode, if she takes the cue (SD 2.8). */
function rivalPost(state: GameState, rng: Rng): GameState {
  const cue = state.flaunt.rivalCue;
  const copies = cue !== null && rng() < RIVAL_COPIES_TREND;
  const next = creatorPost(state, rivalFor(state).id, rng, copies ? { trendTag: cue!, caption: `${cue} done properly` } : {});
  return { ...next, flaunt: { ...next.flaunt, rivalCue: null } };
}

/** The next other creator in turn posts, if today's quota allows. */
function nextOtherPost(state: GameState, rng: Rng): GameState {
  const quota = state.flaunt.creatorQuota;
  if (quota.day !== state.player.day || quota.left <= 0) return state;
  const creator = OTHERS[state.flaunt.nextPoolIndex % OTHERS.length];
  const next = creatorPost(state, creator.id, rng);
  return { ...next, flaunt: { ...next.flaunt, nextPoolIndex: state.flaunt.nextPoolIndex + 1, creatorQuota: { ...quota, left: quota.left - 1 } } };
}

/** Morning hook: creators' followers move, the day's quota is set, the rival may post, one creator posts. */
export function morningFeed(state: GameState, rng: Rng): GameState {
  let next = easeCreators(state);
  const [low, high] = CREATOR_POSTS_PER_DAY;
  next = { ...next, flaunt: { ...next.flaunt, creatorQuota: { day: next.player.day, left: low + Math.floor(rng() * (high - low + 1)) } } };
  const last = next.flaunt.creators[rivalFor(next).id]?.lastPostDay ?? 0;
  if (next.player.day - last >= 2 || rng() < RIVAL_POST_CHANCE) next = rivalPost(next, rng);
  next = nextOtherPost(next, rng);
  return checkRivalPassed(next);
}

/** After-action hook: the next creator in turn posts while today's quota lasts. */
export function afterActionFeed(state: GameState, rng: Rng): GameState {
  return nextOtherPost(state, rng);
}

/** Overtaking the rival is a stat event, once (SD 2.8, 9.7). Checked at Morning, after her numbers update. */
export function checkRivalPassed(state: GameState): GameState {
  if (state.flaunt.rivalPassed || getFollowers(state.player) <= creatorFollowers(state, rivalFor(state).id)) return state;
  const next = queueEvent(state, 'rival-passed');
  return { ...next, flaunt: { ...next.flaunt, rivalPassed: true } };
}

/** Mutual creators sometimes like the player's new post back, adding likes (SD 2.9). */
export function likeBacks(state: GameState, postId: string, rng: Rng): GameState {
  const mutualMin = RAPPORT_LEVELS[1].min;
  const fans = CREATORS.filter((c) => (state.flaunt.rapport[c.id] ?? 0) >= mutualMin && rng() < LIKE_BACK.chance);
  if (!fans.length) return state;
  const extra = fans.reduce((sum, c) => sum + Math.round(creatorFollowers(state, c.id) * LIKE_BACK.followerShare), 0);
  const feed = state.flaunt.feed.map((p) =>
    p.id === postId ? { ...p, likedBy: [...(p.likedBy ?? []), ...fans.map((c) => c.id)], likesFinal: (p.likesFinal ?? p.likes) + extra } : p,
  );
  return { ...state, flaunt: { ...state.flaunt, feed } };
}
