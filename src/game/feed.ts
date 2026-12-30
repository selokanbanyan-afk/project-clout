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

import { fill } from '../text/language';
import { POST_LINES } from '../data/savedLines';
import { captioned, lean } from './personality';
import { captionFor } from '../data/captions';
import { isVideoKind, videoCaption } from '../data/videoClips';
import { creatorSpot, creatorTone } from '../data/postScenes';
import { findPerson } from '../data/people';
import {
  CREATOR_FOLLOWER_EASING,
  CREATOR_POSTS_PER_DAY,
  LIKE_BACK,
  RIVAL_COPIES_TREND,
  RIVAL_CURVE,
  RIVAL_MIN_FOLLOWERS,
  RIVAL_POST_CHANCE,
} from '../config/flauntConfig';
import { DAY_SLOTS } from '../config/gameConfig';
import { FOLLOWED_SHARE, LIKE_BACK_BOND } from '../config/socialConfig';
import { bondScore, isMutual, roleOf } from './social';
import { bestFriendIdFor, rivalIdFor } from '../data/people';
import { CREATORS, type Creator } from '../data/creators';
import type { FeedPost } from '../data/feed';
import { addToFeed, makeComments, newId, queueEvent } from './helpers';
import { rollSidePost } from './performance';
import type { Rng } from './rng';
import { getFollowers } from './selectors';
import type { GameState } from './types';

/** Sasha (kept for callers that need a default rival). */
export const RIVAL = CREATORS.find((c) => c.id === 'sasha')!;
/** The creators who post in the daily rotation (M11: the six v0.6 had; others join through following in S2). */
const OTHERS = CREATORS.filter((c) => c.inRotation);

/** The player's rival: Sasha for every player (lead, Dec 17; was by body, S-D5). */
export function rivalFor(state: GameState): Creator {
  return CREATORS.find((c) => c.id === rivalIdFor(state.look.body)) ?? RIVAL;
}

/** Whether a creator is part of this game: the other body's rival and Best Friend are not. */
export function isActive(state: GameState, c: Creator): boolean {
  if (c.isRival) return c.id === rivalIdFor(state.look.body);
  if (c.isBestFriend) return c.id === bestFriendIdFor(state.look.body);
  return true;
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
    const current = creators[c.id] ?? { followers: c.fixedFollowers ?? playerFollowers * c.followerFactor, lastPostDay: 0, captionIndex: 0 };
    if (c.fixedFollowers !== undefined) { creators[c.id] = current; continue; }
    const target = Math.max(c.isRival ? RIVAL_MIN_FOLLOWERS : 0, playerFollowers * creatorTargetRatio(c, playerFollowers));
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
  // v0.8: the post is shot at a place from the creator's niche, and its caption follows that place in the
  // creator's own tone (data/postScenes.ts). Posts that bring their own words (the rival's copy, events) keep them.
  const id = newId('f');
  const at = creatorSpot(creator.isRival ? state.player.niche : creator.niche, id); // the rival works the player's niche
  // A video's caption follows what it shows (its clip: data/videoClips.ts).
  const tone = creatorTone(findPerson(creator.id)?.account.repScore ?? 0.2);
  // Every other picture has the creator's own words instead (data/people.ts: lines that fit any place), so
  // creators don't all sound like the player.
  const own = creator.isRival ? creator.nicheCaptions?.[state.player.niche] ?? creator.captions : creator.captions;
  const placeCaption = !isVideoKind(creator.postKind) && record.captionIndex % 2 === 0 && own.length
    ? own[(record.captionIndex / 2) % own.length]
    : captioned(creator.id, isVideoKind(creator.postKind)
    ? videoCaption({ kind: creator.postKind, niche: creator.isRival ? state.player.niche : creator.niche, at, seed: id, slot }, tone)
    : captionFor(at, tone, id, slot));
  const post: FeedPost = {
    id,
    shot: { at },
    author: creator.id,
    kind: creator.postKind,
    day: state.player.day,
    slot,
    caption: placeCaption,
    likes: rolled.likes,
    likesFinal: rolled.likes,
    views: rolled.views,
    reach: rolled.reach,
    commentCount: rolled.commentCount,
    // M11 S4: a post that brings its own comments draws no random ones (the Best Friend's posts keep other rolls untouched).
    comments: extra.comments ?? makeComments('neutral', rolled.commentCount > 0 ? 2 : 0, { kind: extra.kind ?? creator.postKind, at, trendTag: extra.trendTag, ad: extra.tags?.includes('ad') }),
    ...extra,
  };
  const met = state.social.known ?? [];
  const next0 = addToFeed(state, [post]);
  const next = met.includes(creator.id) ? next0 : { ...next0, social: { ...next0.social, known: [...met, creator.id] } };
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
  const next = creatorPost(state, rivalFor(state).id, rng, copies ? { trendTag: cue!, caption: fill(POST_LINES.rivalCopy, { trend: cue! }) } : {});
  return { ...next, flaunt: { ...next.flaunt, rivalCue: null } };
}

/** The next other creator in turn posts, if today's quota allows. */
/** M11 S2: the creators the player follows (not the rival, who posts on her own schedule, nor the Best Friend, who comes in S4). */
function followedPosters(state: GameState): Creator[] {
  return state.social.follows
    .filter(([a]) => a === 'me')
    .map(([, b]) => CREATORS.find((c) => c.id === b))
    .filter((c): c is Creator => Boolean(c) && isActive(state, c!) && roleOf(state, c!.id) === null);
}

/**
 * The next creator post while today's quota lasts. M11 S2: followed accounts fill two posts in three;
 * the rest are Suggested, from the usual rotation (without the ones already followed). With no follows,
 * every post comes from the rotation, exactly as in v0.6.
 */
function nextOtherPost(state: GameState, rng: Rng): GameState {
  const quota = state.flaunt.creatorQuota;
  if (quota.day !== state.player.day || quota.left <= 0) return state;
  const followed = followedPosters(state);
  const madeToday = quota.made ?? 0;
  const useFollowed = followed.length > 0 && madeToday % FOLLOWED_SHARE.of < FOLLOWED_SHARE.followed;
  const suggested = OTHERS.filter((c) => !followed.includes(c));
  let creator: Creator;
  let next: GameState;
  if (useFollowed || !suggested.length) {
    const i = state.social.followIndex ?? 0;
    creator = (followed.length ? followed : OTHERS)[i % (followed.length || OTHERS.length)];
    next = creatorPost(state, creator.id, rng);
    next = { ...next, social: { ...next.social, followIndex: i + 1 } };
    return { ...next, flaunt: { ...next.flaunt, creatorQuota: { ...quota, left: quota.left - 1, made: madeToday + 1 } } };
  }
  creator = suggested[state.flaunt.nextPoolIndex % suggested.length];
  next = creatorPost(state, creator.id, rng);
  return { ...next, flaunt: { ...next.flaunt, nextPoolIndex: state.flaunt.nextPoolIndex + 1, creatorQuota: { ...quota, left: quota.left - 1, made: madeToday + 1 } } };
}

/** Morning hook: creators' followers move, the day's quota is set, the rival may post, one creator posts. */
export function morningFeed(state: GameState, rng: Rng): GameState {
  let next = easeCreators(state);
  const [low, high] = CREATOR_POSTS_PER_DAY;
  next = { ...next, flaunt: { ...next.flaunt, creatorQuota: { day: next.player.day, left: low + Math.floor(rng() * (high - low + 1)) } } };
  const last = next.flaunt.creators[rivalFor(next).id]?.lastPostDay ?? 0;
  // ADR-089: on the day of an announced plan, that is the rival's post.
  const planned = next.social.rivalMove?.plan?.day === next.player.day;
  if (!planned && (next.player.day - last >= 2 || rng() < RIVAL_POST_CHANCE)) next = rivalPost(next, rng);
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

/**
 * Creators who know the player sometimes like the new post back, adding likes (SD 2.9).
 * M11 S2: mutual follows only (brief decision 2); bond adds to the chance.
 * The Best Friend likes every post (and uses no random roll, so simulations keep their paths).
 */
export function likeBacks(state: GameState, postId: string, rng: Rng): GameState {
  // M11 S2: only mutual follows like back; bond raises the chance.
  // M11 S4: the partner likes every post too, with no roll.
  const partner = state.social.romance?.partner;
  const fans = CREATORS.filter((c) => isActive(state, c) && (c.id === partner || (isMutual(state, c.id) && (c.isBestFriend || rng() < LIKE_BACK.chance * lean(c.id, 'like') + LIKE_BACK_BOND * Math.max(0, bondScore(state, c.id)) / 100))));
  if (!fans.length) return state;
  const extra = fans.reduce((sum, c) => sum + Math.round(creatorFollowers(state, c.id) * LIKE_BACK.followerShare), 0);
  const feed = state.flaunt.feed.map((p) =>
    p.id === postId ? { ...p, likedBy: [...(p.likedBy ?? []), ...fans.map((c) => c.id)], likesFinal: (p.likesFinal ?? p.likes) + extra } : p,
  );
  return { ...state, flaunt: { ...state.flaunt, feed } };
}
