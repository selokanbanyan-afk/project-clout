// ─────────────────────────────────────────────────────────────
// FLAUNT COMMANDS (SD chapter 2). Browsing, liking and applying
// to offers use no time slots (SD 2.2).
// ─────────────────────────────────────────────────────────────

import { traitValue } from '../data/traits';
import { COLLAB, RIVAL_FAN_EVENT_CHANCE } from '../config/flauntConfig';
import { RAPPORT_LEVELS } from '../config/gameConfig';
import { findCreator, findOffer } from '../data/creators';
import { applyChange, queueEvent } from './helpers';
import { getFollowers, getHeatBand, hasReachedTier } from './selectors';
import { updateState } from './store';
import type { GameState } from './types';

/** Like or unlike a post. Liking a creator builds rapport, at most +1 a day, up to Mutual (SD 2.9). */
export function toggleLike(postId: string): void {
  updateState((state) => {
    const post = state.flaunt.feed.find((p) => p.id === postId);
    if (!post) return state;
    const liked = state.flaunt.liked.includes(postId);
    const feed = state.flaunt.feed.map((p) => (p.id === postId ? { ...p, likes: p.likes + (liked ? -1 : 1) } : p));
    let next = { ...state, flaunt: { ...state.flaunt, feed, liked: liked ? state.flaunt.liked.filter((id) => id !== postId) : [...state.flaunt.liked, postId] } };

    const creator = findCreator(post.author);
    if (!liked && creator && next.flaunt.likedOn[creator.id] !== state.player.day) {
      const points = next.flaunt.rapport[creator.id] ?? 0;
      // Likes alone reach Mutual (5) but never Friend (15).
      // Charming creators warm faster (Milestone 6 trait).
      const rapport = { ...next.flaunt.rapport, [creator.id]: points < 5 ? Math.min(5, points + traitValue('rapport', state.player.trait, 1)) : points };
      next = { ...next, flaunt: { ...next.flaunt, rapport, likedOn: { ...next.flaunt.likedOn, [creator.id]: state.player.day } } };
      // During a feud, liking the rival calms things a little (Heat −2 Outrage, once a day, SD 2.8).
      if (creator.isRival && state.flags.includes('feud:sasha')) next = { ...next, player: applyChange(next.player, { heat: -2, trouble: 'Outrage' }), toast: 'Liking Sasha during the feud calmed things a little.' };
      // Outside a feud it can start a comic event, once (SD 2.8).
      else if (creator.isRival && !state.flags.includes('sasha-fan') && Math.random() < RIVAL_FAN_EVENT_CHANCE) next = { ...queueEvent(next, 'sasha-fan'), flags: [...next.flags, 'sasha-fan'] };
    }
    return next;
  });
}

/** Apply to a brand offer. The answer comes next Morning (SD 2.10). */
export function applyToOffer(offerId: string): void {
  updateState((state) => {
    const offer = findOffer(offerId);
    if (!offer || state.flaunt.offers[offerId]) return state;
    // A brand paused after a missed due day doesn't take applications (SD 2.10).
    if ((state.flaunt.brandPausedUntil[offer.brandId] ?? 0) > state.player.day) return { ...state, toast: 'That brand paused your offers for a season.' };
    return {
      ...state,
      flaunt: { ...state.flaunt, offers: { ...state.flaunt.offers, [offerId]: { status: 'applied' } } },
      toast: 'Applied. The brand answers next Morning.',
    };
  });
}

/** The player has seen everything in the feed (clears the dock's count). */
export function markFeedSeen(): void {
  updateState((state) => (state.flaunt.seen === state.flaunt.feed.length ? state : { ...state, flaunt: { ...state.flaunt, seen: state.flaunt.feed.length } }));
}

/** Whether a creator would collab, and how likely a refusal is (SD 2.9; decided Dec 14, amounts OPEN). */
export function collabOdds(state: GameState, creatorId: string): { allowed: boolean; decline: number; reason: string } {
  const creator = findCreator(creatorId);
  const points = state.flaunt.rapport[creatorId] ?? 0;
  if (!creator) return { allowed: false, decline: 1, reason: 'Unknown creator' };
  if (!hasReachedTier(state.player, 'Rising')) return { allowed: false, decline: 1, reason: 'Collabs unlock at Rising' };
  if (points < RAPPORT_LEVELS[1].min) return { allowed: false, decline: 1, reason: 'Needs Mutual rapport (like their posts)' };
  if (state.flaunt.collabAskedOn[creatorId] === state.player.day) return { allowed: false, decline: 1, reason: 'Already asked today' };
  const band = getHeatBand(state.player);
  const followers = Math.max(1, getFollowers(state.player));
  const haterShare = state.player.haters / followers;
  if (band === 'Danger') return { allowed: false, decline: 1, reason: 'Nobody collabs with you in Danger Heat' };
  if (haterShare >= COLLAB.impossibleHaterShare) return { allowed: false, decline: 1, reason: 'Your comments are a warzone: nobody will collab' };
  const friend = points >= COLLAB.friendRapport;
  const decline = Math.min(1, (friend ? COLLAB.declineFriend : COLLAB.declineMutual) + COLLAB.heatAdds[band] + Math.max(0, haterShare - COLLAB.haterShareFrom) * COLLAB.haterShareWeight);
  return { allowed: true, decline, reason: '' };
}

/** Ask a creator to collab. Uses no slot; if they say yes, Collab in the Action tab is ready with them (SD 2.2, 2.9). */
export function requestCollab(creatorId: string): void {
  updateState((state) => {
    const odds = collabOdds(state, creatorId);
    const creator = findCreator(creatorId);
    if (!odds.allowed || !creator) return { ...state, toast: odds.reason };
    const asked = { ...state.flaunt.collabAskedOn, [creatorId]: state.player.day };
    if (Math.random() < odds.decline) {
      const friend = (state.flaunt.rapport[creatorId] ?? 0) >= COLLAB.friendRapport;
      const band = getHeatBand(state.player);
      // Friends only decline with a good reason; the player's Heat or haters are the usual one.
      const why = band === 'Hot' ? 'your Heat is a lot right now' : state.player.haters / Math.max(1, getFollowers(state.player)) > COLLAB.haterShareFrom ? 'your comments scare their audience' : friend ? 'they are fully booked this week' : 'they are not sure yet';
      return { ...state, flaunt: { ...state.flaunt, collabAskedOn: asked }, toast: `${creator.handle} said no: ${why}.` };
    }
    return {
      ...state,
      flaunt: { ...state.flaunt, collabAskedOn: asked, collab: { creatorId, untilDay: state.player.day + COLLAB.validDays } },
      toast: `${creator.handle} is in! Collab is ready in the Action tab.`,
    };
  });
}
