// ─────────────────────────────────────────────────────────────
// NETWORK (M11 S2): following in Flaunt.
//
// Following is a public fact between two accounts; it costs no
// slot and needs no confirmation (brief decisions 2 and 7). It never
// changes the follower count: named follows are a lens on a few
// people, not part of the audience.
//
// Every Morning, the people the player follows think about following
// back, by size, reputation and bond (S-D7); a few creators follow
// the player without being asked; follow-back requests get answered.
// Those rolls use their own seeded numbers (by day and person), so
// they never shift the rest of the game's random rolls.
// ─────────────────────────────────────────────────────────────

import { HISTORY_LINES } from '../data/savedLines';
import { tx } from '../text/language';
import { FIRST_DAYS } from '../config/contentConfig';
import { REPUTATION_BANDS, type ReputationBand } from '../config/gameConfig';
import { BAND_SHIFT, FOLLOW_BACK, FOLLOW_REQUEST, MOMENTS_KEPT, SPONTANEOUS_FOLLOW } from '../config/socialConfig';
import { BFF_UNFOLLOWED, RIVAL_UNFOLLOWED, UNFOLLOW } from '../data/inboxLines';
import { sendMessage } from './inbox';
import { CREATORS, findCreator, type Creator } from '../data/creators';
import { DAY_SLOTS } from '../config/gameConfig';
import { creatorFollowers, isActive } from './feed';
import { partOpen } from './features';
import { newId } from './helpers';
import { lean, voice } from './personality';
import { seededRng } from './rng';
import { getFollowers } from './selectors';
import { addBond, bondScore, follows, knowsYou, ME, roleOf, setFollow, stanceOf } from './social';
import { updateState } from './store';
import type { GameState, NetworkMoment } from './types';

/** A number from 0 to 1 that is the same for the same day and person (keeps other rolls untouched). */
export function rollFor(day: number, id: string, salt: number): number {
  let h = 2166136261;
  for (const ch of `${id}:${salt}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return seededRng((h ^ (day * 2654435761)) >>> 0)();
}

function readCurve(x: number): number {
  const pts = FOLLOW_BACK.curve;
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x0, y0] = pts[i - 1];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
}

/**
 * The chance this creator follows the player back (S-D7): by the player's size against theirs,
 * lowered by each reputation band between them, raised or lowered by bond; at most 90%.
 */
export function followBackChance(state: GameState, id: string): number {
  const c = findCreator(id);
  if (!c) return 0;
  const ratio = getFollowers(state.player) / Math.max(1, creatorFollowers(state, id));
  const bands = Math.abs(REPUTATION_BANDS.indexOf(c.repBand) - REPUTATION_BANDS.indexOf(state.player.reputationBand));
  const repMult = Math.max(FOLLOW_BACK.bandFloor, 1 - FOLLOW_BACK.bandStep * bands);
  const bond = (bondScore(state, id) / 100) * FOLLOW_BACK.bondWeight;
  return Math.max(0, Math.min(FOLLOW_BACK.cap, readCurve(ratio) * repMult * lean(id, 'follow') + bond));
}

/** Whether this person ever follows the player on their own: the rival only as an ally or frenemy. */
function canFollowPlayer(state: GameState, c: Creator): boolean {
  if (!isActive(state, c)) return false;
  if (roleOf(state, c.id) === 'rival') return ['ally', 'frenemy'].includes(stanceOf(state, c.id) ?? '');
  return true;
}

function addMoment(state: GameState, who: string, kind: NetworkMoment['kind']): GameState {
  const slot = DAY_SLOTS[Math.min(state.day.slotIndex, DAY_SLOTS.length - 1)];
  const moments = [{ id: newId('m'), day: state.player.day, slot, who, kind }, ...(state.social.moments ?? [])].slice(0, MOMENTS_KEPT);
  return { ...state, social: { ...state.social, moments } };
}

/** Remember that the player has met someone (search finds them). */
export function meet(state: GameState, ids: string[]): GameState {
  const known = state.social.known ?? [];
  const add = ids.filter((id) => !known.includes(id) && findCreator(id));
  return add.length ? { ...state, social: { ...state.social, known: [...known, ...add] } } : state;
}

// ── Commands (no slot, no confirmation) ──

/** Follow or unfollow someone. They think about following back next Morning. */
export function toggleFollow(id: string): void {
  updateState((state) => {
    const c = findCreator(id);
    if (!c || !isActive(state, c)) return state;
    const on = !follows(state, ME, id);
    let next = meet(setFollow(state, ME, id, on), [id]);
    // S3: unfollowing the rival or the Best Friend gets a (comic) message straight away.
    const role = roleOf(state, id);
    if (!on && role === 'rival') next = sendMessage(next, id, 'rivalUnfollowed', RIVAL_UNFOLLOWED);
    if (!on && role === 'bestFriend') next = sendMessage(next, id, 'bffUnfollowed', BFF_UNFOLLOWED);
    const considerOn = { ...(next.social.considerOn ?? {}) };
    if (on && !follows(next, id, ME)) considerOn[id] = Math.min(considerOn[id] ?? Infinity, next.player.day + 1);
    next = { ...next, social: { ...next.social, considerOn } };
    return next;
  });
}

/** Whether the player can ask this account for a follow back, and why not. */
export function followRequestState(state: GameState, id: string): { kind: 'none' } | { kind: 'available' } | { kind: 'sent'; day: number } | { kind: 'notNow'; retryDay: number } {
  const c = findCreator(id);
  if (!c || c.isBestFriend || roleOf(state, id) === 'rival' || follows(state, id, ME)) return { kind: 'none' };
  if (creatorFollowers(state, id) <= getFollowers(state.player)) return { kind: 'none' };
  const r = state.social.requests?.[id];
  if (r && 'sentDay' in r) return { kind: 'sent', day: r.sentDay };
  if (r && 'retryDay' in r && r.retryDay > state.player.day) return { kind: 'notNow', retryDay: r.retryDay };
  return { kind: 'available' };
}

/** Ask a bigger account to follow back. They answer in 1–3 days. */
export function requestFollowBack(id: string): void {
  updateState((state) => {
    if (followRequestState(state, id).kind !== 'available') return state;
    const [lo, hi] = FOLLOW_REQUEST.answerDays;
    const answerDay = state.player.day + lo + Math.floor(rollFor(state.player.day, id, 7) * (hi - lo + 1));
    return { ...meet(state, [id]), social: { ...state.social, requests: { ...(state.social.requests ?? {}), [id]: { sentDay: state.player.day, answerDay } } }, toast: tx('Request sent. They answer within a few days.', 'Permintaan terkirim. Jawabannya datang dalam beberapa hari.') };
  });
}

// ── Morning ──

/**
 * Each Morning (M11 S2): requests are answered; people the player follows think about following
 * back; a few creators follow on their own. Seeded by day and person, so it uses none of the game's other rolls.
 */
export function morningNetwork(state: GameState): GameState {
  let next = state;
  const day = state.player.day;
  // The first days are Brian's alone (ADR-076); anyone due earlier answers on the first morning after.
  if (day < FIRST_DAYS.newsFrom || !partOpen(state, 'people')) return state;
  const considerOn = { ...(state.social.considerOn ?? {}) };
  const requests = { ...(state.social.requests ?? {}) };

  for (const c of CREATORS) {
    if (!canFollowPlayer(next, c) || follows(next, c.id, ME)) { delete considerOn[c.id]; continue; }
    const request = requests[c.id];
    if (request && 'sentDay' in request && request.answerDay <= day) {
      if (rollFor(day, c.id, 3) < followBackChance(next, c.id) + FOLLOW_REQUEST.bonus) {
        next = addBond(setFollow(next, c.id, ME, true), c.id, FOLLOW_REQUEST.yesBond, HISTORY_LINES.askedFollow);
        next = addMoment(next, c.id, 'requestYes');
        delete requests[c.id];
      } else {
        requests[c.id] = { noDay: day, retryDay: day + FOLLOW_REQUEST.retryDays };
      }
      continue;
    }
    const due = considerOn[c.id];
    if (due !== undefined && due <= day && follows(next, ME, c.id)) {
      if (rollFor(day, c.id, 1) < followBackChance(next, c.id)) {
        next = addMoment(setFollow(next, c.id, ME, true), c.id, 'followedBack');
        delete considerOn[c.id];
      } else considerOn[c.id] = day + FOLLOW_BACK.reconsiderDays;
      continue;
    }
    if (due === undefined && !follows(next, ME, c.id)) {
      const share = SPONTANEOUS_FOLLOW.share * (c.niche === next.player.niche ? 1 : SPONTANEOUS_FOLLOW.otherNiche);
      if (rollFor(day, c.id, 2) < followBackChance(next, c.id) * share) next = meet(addMoment(setFollow(next, c.id, ME, true), c.id, 'followed'), [c.id]);
    }
  }
  return { ...next, social: { ...next.social, considerOn, requests } };
}

// ── Reputation changes (S3, S-D8) ──

/**
 * The night the player's reputation band gets worse and lands on Controversial or below: Beloved creators
 * who follow the player may unfollow (each says so in the Inbox), and Controversial creators may follow.
 * Seeded by day and person.
 */
export function bandShiftNetwork(state: GameState, before: ReputationBand): GameState {
  const after = state.player.reputationBand;
  const at = REPUTATION_BANDS.indexOf(BAND_SHIFT.from);
  if (REPUTATION_BANDS.indexOf(after) <= REPUTATION_BANDS.indexOf(before) || REPUTATION_BANDS.indexOf(after) < at) return state;
  const day = state.player.day;
  let next = state;
  for (const c of CREATORS) {
    if (!isActive(next, c) || roleOf(next, c.id)) continue;
    if (c.repBand === 'Beloved' && follows(next, c.id, ME) && rollFor(day, c.id, 11) < BAND_SHIFT.belovedUnfollow * lean(c.id, 'leave')) {
      // Only someone the player knows explains why; a stranger just goes (Dec 17).
      next = knowsYou(next, c.id) ? sendMessage(setFollow(next, c.id, ME, false), c.id, 'unfollow', voice(c.id, 'unfollow', UNFOLLOW)) : setFollow(next, c.id, ME, false);
    } else if (c.repBand === BAND_SHIFT.from && !follows(next, c.id, ME) && rollFor(day, c.id, 12) < BAND_SHIFT.controversialFollow) {
      next = meet(addMoment(setFollow(next, c.id, ME, true), c.id, 'followed'), [c.id]);
    }
  }
  return next;
}
