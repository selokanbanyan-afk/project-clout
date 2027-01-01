// ─────────────────────────────────────────────────────────────
// FLAUNT COMMANDS (SD chapter 2). Browsing, liking and applying
// to offers use no time slots (SD 2.2).
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { traitValue } from '../data/traits';
import { COLLAB, RIVAL_FAN_EVENT_CHANCE } from '../config/flauntConfig';
import { BOND_SET, LIKE_BOND } from '../config/socialConfig';
import { addBond, bondScore, isMutual, rivalPerson, roleOf, stanceOf } from './social';
import { lean, voice } from './personality';
import { COLLAB_NO, COLLAB_YES } from '../data/inboxLines';
import { sendMessage } from './inbox';
import { findCreator, findOffer } from '../data/creators';
import { applyChange, queueEvent } from './helpers';
import { getFollowers, getHeatBand, hasReachedTier } from './selectors';
import { updateState } from './store';
import type { GameState } from './types';

/** Like or unlike a post. Liking a creator builds bond, at most +1 a day, up to Acquainted (SD 2.9; M11). */
export function toggleLike(postId: string): void {
  updateState((state) => {
    const post = state.flaunt.feed.find((p) => p.id === postId);
    if (!post) return state;
    const liked = state.flaunt.liked.includes(postId);
    const feed = state.flaunt.feed.map((p) => (p.id === postId ? { ...p, likes: p.likes + (liked ? -1 : 1) } : p));
    let next = { ...state, flaunt: { ...state.flaunt, feed, liked: liked ? state.flaunt.liked.filter((id) => id !== postId) : [...state.flaunt.liked, postId] } };

    const creator = findCreator(post.author);
    if (!liked && creator && next.flaunt.likedOn[creator.id] !== state.player.day) {
      // Likes alone reach Acquainted (5) but never Friend (15); Charming warms them faster (×1.5).
      const points = bondScore(next, creator.id);
      if (points < LIKE_BOND.upTo) next = addBond(next, creator.id, Math.min(LIKE_BOND.upTo - points, LIKE_BOND.perDay * traitValue('bond', state.player.trait, 1)) / traitValue('bond', state.player.trait, 1));
      next = { ...next, flaunt: { ...next.flaunt, likedOn: { ...next.flaunt.likedOn, [creator.id]: state.player.day } } };
      // During a feud, liking the rival calms things a little (Heat −2 Outrage, once a day, SD 2.8).
      // (M11: the player's own rival, Sasha or Simon; the feud's flags keep the name "sasha".)
      const isRival = roleOf(state, creator.id) === 'rival';
      if (isRival && ['feud', 'nemesis'].includes(stanceOf(state, creator.id) ?? '')) next = { ...next, player: applyChange(next.player, { heat: -2, trouble: 'Outrage' }), toast: tx(`You liked ${rivalPerson(state).name}'s post during your feud. They're a little less angry now.`, `Kamu menyukai post ${rivalPerson(state).name}. Perseteruan kalian sedikit mereda.`) };
      // Outside a feud it can start a comic event, once (SD 2.8).
      else if (isRival && !state.flags.includes('sasha-fan') && Math.random() < RIVAL_FAN_EVENT_CHANCE) next = { ...queueEvent(next, 'sasha-fan'), flags: [...next.flags, 'sasha-fan'] };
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
    if ((state.flaunt.brandPausedUntil[offer.brandId] ?? 0) > state.player.day) return { ...state, toast: tx('That brand won\'t send you offers this season.', 'Brand itu tidak akan mengirim tawaran musim ini.') };
    return {
      ...state,
      flaunt: { ...state.flaunt, offers: { ...state.flaunt.offers, [offerId]: { status: 'applied' } } },
      toast: tx('Applied. The brand answers tomorrow morning.', 'Terkirim. Brand-nya menjawab besok pagi.'),
    };
  });
}

/** The player has seen everything in the feed (clears the dock's count). */
export function markFeedSeen(): void {
  updateState((state) => (state.flaunt.seen === state.flaunt.feed.length ? state : { ...state, flaunt: { ...state.flaunt, seen: state.flaunt.feed.length } }));
}

/** Whether a creator would collab, and how likely a refusal is (SD 2.9; decided Dec 14, amounts OPEN). */
export function collabOdds(state: GameState, creatorId: string): { allowed: boolean; decline: number; reason: string; lock?: string } {
  const creator = findCreator(creatorId);
  const points = bondScore(state, creatorId);
  if (!creator) return { allowed: false, decline: 1, reason: tx('Unknown creator', 'Kreator tidak dikenal') };
  if (!hasReachedTier(state.player, 'Rising')) return { allowed: false, decline: 1, reason: tx('Collabs unlock at Rising', 'Collab terbuka di Rising'), lock: tx('Needs Rising', 'Butuh Rising') };
  // M11 S2 (brief): ask a mutual follow or a Friend.
  const friend = points >= BOND_SET.collab;
  if (!friend && !isMutual(state, creatorId)) return { allowed: false, decline: 1, reason: tx('Mutuals or friends only', 'Khusus mutual atau teman'), lock: tx('Mutuals or friends only', 'Khusus mutual atau teman') };
  if (state.flaunt.collabAskedOn[creatorId] === state.player.day) return { allowed: false, decline: 1, reason: tx('Already asked today', 'Sudah diajak hari ini'), lock: tx('Asked today', 'Sudah diajak hari ini') };
  const done = state.flaunt.collabedOn ?? {};
  const again = Math.max((done[creatorId] ?? -Infinity) + COLLAB.againDays, Math.max(-Infinity, ...Object.values(done)) + COLLAB.everyDays);
  if (again > state.player.day) return { allowed: false, decline: 1, reason: tx(`Again on Day ${again}`, `Bisa lagi Hari ${again}`), lock: tx(`Day ${again}`, `Hari ${again}`) };
  const band = getHeatBand(state.player);
  const followers = Math.max(1, getFollowers(state.player));
  const haterShare = state.player.haters / followers;
  // S-D6: in Danger Heat everyone says no, a Close friend included; the player can still ask, and the no comes as a message.
  if (band === 'Danger') return { allowed: true, decline: 1, reason: tx('your Heat', 'Heat-mu') };
  if (haterShare >= COLLAB.impossibleHaterShare) return { allowed: false, decline: 1, reason: tx('Your comments are too hostile, so nobody will collab.', 'Komentarmu terlalu panas, jadi tidak ada yang mau collab.') };
  // M11 S4: the partner says yes (outside Danger).
  if (state.social.romance?.partner === creatorId) return { allowed: true, decline: 0, reason: '' };
  const decline = Math.min(1, (friend ? COLLAB.declineFriend : COLLAB.declineMutual) / lean(creatorId, 'collab') + COLLAB.heatAdds[band] + Math.max(0, haterShare - COLLAB.haterShareFrom) * COLLAB.haterShareWeight);
  return { allowed: true, decline, reason: '' };
}

/** Ask a creator to collab. Uses no slot. The answer arrives in the Inbox (M11 S3); a yes makes Collab ready in the Action tab (SD 2.2, 2.9). */
export function requestCollab(creatorId: string): void {
  updateState((state) => {
    const odds = collabOdds(state, creatorId);
    const creator = findCreator(creatorId);
    if (!odds.allowed || !creator) return { ...state, toast: odds.reason };
    const asked = { ...state.flaunt.collabAskedOn, [creatorId]: state.player.day };
    const band = getHeatBand(state.player);
    if (band === 'Danger' || Math.random() < odds.decline) {
      const friend = bondScore(state, creatorId) >= BOND_SET.collab;
      // Friends only decline with a good reason; the player's Heat or haters are the usual one.
      const why = band === 'Danger' ? 'danger' : band === 'Hot' ? 'hot' : state.player.haters / Math.max(1, getFollowers(state.player)) > COLLAB.haterShareFrom ? 'haters' : friend ? 'booked' : 'unsure';
      const next = sendMessage({ ...state, flaunt: { ...state.flaunt, collabAskedOn: asked } }, creatorId, 'collabNo', voice(creatorId, why === 'booked' || why === 'unsure' ? why : 'noisy', COLLAB_NO[why]));
      return { ...next, toast: tx(`${creator.handle} answered in your Inbox.`, `${creator.handle} sudah membalas di Inbox.`) };
    }
    const next = sendMessage({ ...state, flaunt: { ...state.flaunt, collabAskedOn: asked, collab: { creatorId, untilDay: state.player.day + COLLAB.validDays } } }, creatorId, 'collabYes', voice(creatorId, 'collabYes', COLLAB_YES));
    return { ...next, toast: tx(`${creator.handle} said yes! Start the collab from Action.`, `${creator.handle} setuju! Mulai collab-nya dari Action.`) };
  });
}
