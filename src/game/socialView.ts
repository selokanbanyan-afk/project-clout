// ─────────────────────────────────────────────────────────────
// SOCIAL VIEW (M11 S2): read-only answers for Flaunt's social
// screens: what a profile shows in public, and what the private
// relationship panel shows. No state changes here.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { term } from '../text/terms';
import { voice } from './personality';
import { CREATORS, findCreator, type Creator } from '../data/creators';
import { ARCHETYPES, NEXT_LEVEL, ODDS_LINES, ODDS_WORDS, RIGHT_NOW, STANCE_LINE } from '../data/socialLines';
import { creatorFollowers, isActive } from './feed';
import { collabOdds } from './flaunt';
import { followRequestState } from './network';
import { getFollowers, getHeatBand, tierFor } from './selectors';
import { bondLevel, bondOf, follows, isMutual, ME, roleOf, stanceOf } from './social';
import type { GameState } from './types';

function hash(s: string): number {
  let h = 7;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** The creators who are part of this game (the other body's rival and Best Friend are not). */
export function activeCreators(state: GameState): Creator[] {
  return CREATORS.filter((c) => isActive(state, c));
}

/**
 * Public follows between two other accounts. The model stores any pair (brief decision 3), but in v0.7
 * only the player's own edges are stored; between creators it's a fixed rule: creators in the same niche
 * follow each other. PLACEHOLDER until NPC-to-NPC links are built.
 */
export function npcFollows(a: Creator, b: Creator): boolean {
  return a.id !== b.id && a.niche === b.niche && !a.isBestFriend && !b.isBestFriend;
}

/** "Followed by @x and 2 others": people the player follows who follow this account. */
export function followedBy(state: GameState, id: string): Creator[] {
  const target = findCreator(id);
  if (!target) return [];
  return activeCreators(state).filter((c) => follows(state, ME, c.id) && npcFollows(c, target));
}

/** A creator's public profile: what Flaunt shows everyone. Following and post counts are PLACEHOLDERS from their id. */
export function profileOf(state: GameState, id: string) {
  const c = findCreator(id)!;
  const followers = creatorFollowers(state, id);
  const h = hash(id);
  return {
    creator: c,
    followers,
    following: c.isBestFriend ? 184 : 60 + (h % 640),
    posts: 30 + (h % 260) + Math.floor(state.player.day / 2),
    tier: tierFor(followers),
    niche: roleOf(state, id) === 'rival' ? state.player.niche : c.niche,
    archetype: ARCHETYPES[`${c.niche}|${c.repBand}`] ?? `${term(c.niche)} · ${term(c.repBand)}`,
    followsMe: follows(state, id, ME),
    iFollow: follows(state, ME, id),
    mutual: isMutual(state, id),
    followedBy: followedBy(state, id),
    request: followRequestState(state, id),
  };
}

/** How collab odds read in words (never percentages), with the reason when it's a no. */
export function collabWords(state: GameState, id: string): { kind: 'yes' | 'maybe' | 'no' | 'locked'; words: string; reason?: string } {
  const odds = collabOdds(state, id);
  if (!odds.allowed) {
    // Locks the player can work towards show as requirements; the rest read "won't right now".
    if (odds.lock) return { kind: 'locked', words: odds.lock };
    return { kind: 'no', words: ODDS_WORDS.no, reason: getHeatBand(state.player) === 'Danger' ? tx('your Heat', 'Heat-mu') : tx('your comments', 'komentarmu') };
  }
  if (odds.decline <= ODDS_LINES.yes) return { kind: 'yes', words: ODDS_WORDS.yes };
  if (odds.decline >= ODDS_LINES.no) return { kind: 'no', words: ODDS_WORDS.no, reason: ['Hot', 'Danger'].includes(getHeatBand(state.player)) ? tx('your Heat', 'Heat-mu') : tx('your comments', 'komentarmu') };
  return { kind: 'maybe', words: ODDS_WORDS.maybe };
}

/** The private relationship: only the panel shows this. */
export function relationshipOf(state: GameState, id: string) {
  const bond = bondOf(state, id);
  const level = bondLevel(bond.score);
  const role = roleOf(state, id);
  const stance = stanceOf(state, id);
  const band = getHeatBand(state.player);
  const pick = (lines: string[]) => lines[(hash(id) + state.player.day) % lines.length];
  const rightNow = role === 'bestFriend' ? pick(RIGHT_NOW.bestFriend)
    : stance === 'feud' || stance === 'nemesis' ? pick(RIGHT_NOW.feud)
    : stance === 'ally' || stance === 'frenemy' ? pick(RIGHT_NOW.ally)
    : band === 'Danger' ? pick(RIGHT_NOW.danger)
    : band === 'Hot' && bond.score < 15 ? pick(RIGHT_NOW.hot)
    : pick(level === 'Acquainted' ? voice(id, 'met', RIGHT_NOW.Acquainted) : level === 'Friend' ? voice(id, 'friend', RIGHT_NOW.Friend) : level === 'Close friend' ? voice(id, 'close', RIGHT_NOW['Close friend']) : RIGHT_NOW[level]);
  return {
    score: Math.round(bond.score),
    level,
    next: NEXT_LEVEL[level],
    role,
    stance,
    stanceLine: stance ? STANCE_LINE[stance] : null,
    rightNow,
    history: bond.history,
    lastContact: bond.lastContact,
    collab: role === 'bestFriend' ? null : collabWords(state, id),
    readyToCollab: state.flaunt.collab?.creatorId === id && state.flaunt.collab.untilDay >= state.player.day,
  };
}

/** People the player might want to follow: who follows them, then who their follows follow, then their niche. */
export function peopleYouMayKnow(state: GameState): { id: string; why: string }[] {
  const out: { id: string; why: string }[] = [];
  const seen = new Set<string>();
  const add = (id: string, why: string) => { if (!seen.has(id) && !follows(state, ME, id) && roleOf(state, id) !== 'rival') { seen.add(id); out.push({ id, why }); } };
  for (const c of activeCreators(state)) if (follows(state, c.id, ME)) add(c.id, tx('Follows you', 'Follow kamu'));
  for (const c of activeCreators(state)) {
    const by = followedBy(state, c.id)[0];
    if (by) add(c.id, tx(`Followed by ${by.handle}`, `Di-follow ${by.handle}`));
  }
  for (const c of activeCreators(state)) if (c.niche === state.player.niche) add(c.id, tx(`${c.niche}, like you`, `${term(c.niche)}, sama kayak kamu`));
  return out.slice(0, 8);
}

/** Creators in a niche for Discover, biggest first (the rival is left out: no public marker, but no need to suggest them). */
export function creatorsInNiche(state: GameState, niche: string): Creator[] {
  return activeCreators(state).filter((c) => c.niche === niche && !c.isBestFriend && roleOf(state, c.id) !== 'rival').sort((a, b) => creatorFollowers(state, b.id) - creatorFollowers(state, a.id));
}

/** Search: only people the player has met, followed or been followed by (Q9 of the package). */
export function searchKnown(state: GameState, q: string): Creator[] {
  const query = q.trim().toLowerCase().replace(/^@/, '');
  const known = new Set([...(state.social.known ?? []), ...state.social.follows.flat(), ...Object.keys(state.social.bonds)]);
  return activeCreators(state).filter((c) => known.has(c.id) && (!query || c.handle.toLowerCase().includes(query) || c.niche.toLowerCase().includes(query)));
}

/** The follow list: named accounts only. On the player's own list "Followers" are creators who follow them. */
export function followList(state: GameState, whose: string, filter: 'followers' | 'following' | 'mutuals'): Creator[] {
  const all = activeCreators(state);
  const theyFollow = (a: string, b: string) => {
    if (a === ME || b === ME) return follows(state, a, b);
    const ca = findCreator(a), cb = findCreator(b);
    return Boolean(ca && cb && npcFollows(ca, cb));
  };
  const me = whose;
  const followers = all.filter((c) => theyFollow(c.id, me) && c.id !== me);
  const following = all.filter((c) => theyFollow(me, c.id) && c.id !== me);
  if (filter === 'followers') return followers;
  if (filter === 'following') return following;
  return following.filter((c) => followers.includes(c));
}

/** The player's own counts: Followers is the audience; the list only holds named creators. */
export function myCounts(state: GameState) {
  return {
    followers: getFollowers(state.player),
    following: state.social.follows.filter(([a]) => a === ME).length,
    posts: Math.max(state.progress.stats.posts ?? 0, state.flaunt.feed.filter((p) => p.author === 'player').length),
  };
}
