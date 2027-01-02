// ─────────────────────────────────────────────────────────────
// SOCIAL (M11, S1): bonds, follows, roles and stances.
//
// Three layers, kept apart (brief, decision 1):
//   - the audience: fans and haters, anonymous counts (unchanged);
//   - the network: who follows whom, public. Mutual is read from
//     the follow list, never stored (decision 2);
//   - relationships: a private bond with each person, with a
//     stance and a short shared history.
// Named follows never change the follower count.
// ─────────────────────────────────────────────────────────────

import { withPetName } from './pets';
import { BFF_BOND_FLOOR, BOND_HISTORY, BOND_LEVELS, BOND_RANGE, BOND_SET, type BondLevel } from '../config/socialConfig';
import { bestFriendIdFor, findPerson, rivalIdFor, type Person } from '../data/people';
import { PLAYER_PRONOUNS } from '../data/character';
import { traitValue } from '../data/traits';
import { YACHT_NAME } from '../data/story/tutorial';
import { tx } from '../text/language';
import type { Bond, GameState, Stance } from './types';

/** The player's id in the follow list. */
export const ME = 'me';

export function bondOf(state: GameState, id: string): Bond {
  return state.social.bonds[id] ?? { score: 0, history: [] };
}

export function bondScore(state: GameState, id: string): number {
  return bondOf(state, id).score;
}

export function bondLevel(score: number): BondLevel {
  return (BOND_LEVELS.find((l) => score >= l.min) ?? BOND_LEVELS[BOND_LEVELS.length - 1]).name;
}

const clamp = (n: number) => Math.max(BOND_RANGE.min, Math.min(BOND_RANGE.max, n));

/**
 * Change a bond. Gains are sped up by the Charming trait (×1.5); losses are not.
 * `why` is a line of shared history ("You collabbed"); leave it out for small things like a like.
 */
export function addBond(state: GameState, id: string, delta: number, why?: string): GameState {
  if (!delta) return state;
  const b = bondOf(state, id);
  const gain = delta > 0 ? delta * traitValue('bond', state.player.trait, 1) : delta;
  // M11 S4: the Best Friend's bond never falls below Friend.
  const floor = roleOf(state, id) === 'bestFriend' ? BFF_BOND_FLOOR : BOND_RANGE.min;
  const score = Math.max(floor, clamp(b.score + gain));
  const history = why ? [{ day: state.player.day, text: why, delta: Math.round((score - b.score) * 10) / 10 }, ...b.history].slice(0, BOND_HISTORY) : b.history;
  return { ...state, social: { ...state.social, bonds: { ...state.social.bonds, [id]: { ...b, score, history, lastContact: state.player.day } } } };
}

/** A line of shared history without a change of bond (ADR-119). */
export function remember(state: GameState, id: string, text: string): GameState {
  return setBondScore(state, id, bondScore(state, id), text);
}

export const minBond = (level: BondLevel): number => BOND_LEVELS.find((l) => l.name === level)!.min;

/** Who a story or a card is about: their id. Undefined for the twins, or when there is no partner. */
export function storyPerson(state: GameState, who: string | undefined): string | undefined {
  if (who === 'rival') return rivalPerson(state).id;
  if (who === 'bestFriend') return bestFriendPerson(state).id;
  if (who === 'partner') return state.social.romance?.partner;
  return who && findPerson(who)?.id;
}

/**
 * How things stand with someone from now on (only Character Stories call this). The rival's is a flag, `rival:<stance>`,
 * which outranks the feud's; it also moves the bond to where that stance begins.
 */
export function setStance(state: GameState, id: string, stance: Stance): GameState {
  if (roleOf(state, id) !== 'rival') {
    const b = bondOf(state, id);
    return { ...state, social: { ...state.social, bonds: { ...state.social.bonds, [id]: { ...b, stance } } } };
  }
  // What was still to come of the old feud is off.
  const next = { ...state, booked: state.booked.filter((b) => !b.id.startsWith('sasha-')), flags: [...state.flags.filter((f) => !f.startsWith('rival:')), `rival:${stance}`] };
  return stance === 'nemesis' ? setBondScore(next, id, Math.min(bondScore(next, id), BOND_SET.nemesis)) : bondAtLeast(next, id, BOND_SET.ally);
}

/** Raise a bond to at least `min` (a collab makes a Friend; siding with the rival makes an ally). */
export function bondAtLeast(state: GameState, id: string, min: number, why?: string): GameState {
  const now = bondScore(state, id);
  return now >= min ? state : setBondScore(state, id, min, why);
}

function setBondScore(state: GameState, id: string, score: number, why?: string): GameState {
  const b = bondOf(state, id);
  const history = why ? [{ day: state.player.day, text: why, delta: Math.round((score - b.score) * 10) / 10 }, ...b.history].slice(0, BOND_HISTORY) : b.history;
  return { ...state, social: { ...state.social, bonds: { ...state.social.bonds, [id]: { ...b, score: clamp(score), history, lastContact: state.player.day } } } };
}

/** How many people the player's bond reaches `min` with (goals count Acquainted and Friends). */
export function bondsAtLeast(state: GameState, min: number): number {
  return Object.values(state.social.bonds).filter((b) => b.score >= min).length;
}

// ── Follows (stored once; follows you, you follow and mutual are read from it) ──

export function follows(state: GameState, from: string, to: string): boolean {
  return state.social.follows.some(([a, b]) => a === from && b === to);
}

export function isMutual(state: GameState, id: string): boolean {
  return follows(state, ME, id) && follows(state, id, ME);
}

/**
 * Someone who may write to the player unprompted (requests, invites, a word at a milestone):
 * the Best Friend, the partner, or a mutual follow (lead, Dec 17: no messages from strangers).
 * Replies to something the player did (a collab ask, a hangout, a follow-back request) don't need it.
 */
export function knowsYou(state: GameState, id: string): boolean {
  return id === bestFriendIdFor(state.look.body) || state.social.romance?.partner === id || isMutual(state, id);
}

/** Who says the milestone line: its named creator if they know the player, the rival as written, else the Best Friend. */
export function milestoneSpeaker(state: GameState, who: string): string {
  if (who === 'rival') return rivalIdFor(state.look.body);
  return knowsYou(state, who) ? who : bestFriendIdFor(state.look.body);
}

export function setFollow(state: GameState, from: string, to: string, on: boolean): GameState {
  const has = follows(state, from, to);
  if (has === on) return state;
  const list = on ? [...state.social.follows, [from, to] as [string, string]] : state.social.follows.filter(([a, b]) => !(a === from && b === to));
  return { ...state, social: { ...state.social, follows: list } };
}

/** v0.9 (ADR-086): a favour waiting to be used today, and who did it (game/favours.ts). */
export function liveFavour(state: GameState, kind: 'raid' | 'pass' | 'pep') {
  const f = state.social.favours?.live?.[kind];
  return f && f.until >= state.player.day ? f : undefined;
}

// ── Roles and stances ──

/** The player's rival: Sasha for every player (lead, Dec 17). */
export function rivalPerson(state: GameState): Person {
  return findPerson(rivalIdFor(state.look.body))!;
}

/** The player's Best Friend (Beth or Brian by the player's body, S-D5). */
export function bestFriendPerson(state: GameState): Person {
  return findPerson(bestFriendIdFor(state.look.body))!;
}

/** The person's role with the player, if any. */
export function roleOf(state: GameState, id: string): 'rival' | 'bestFriend' | null {
  if (id === rivalPerson(state).id) return 'rival';
  if (id === bestFriendPerson(state).id) return 'bestFriend';
  return null;
}

/**
 * A stance with the person. The rival's comes from the feud's flags (the events set them as before);
 * otherwise the stored one, if any. A frenemy is the rival with a Friend bond; a nemesis, with an Enemy bond.
 */
export function stanceOf(state: GameState, id: string): Stance | null {
  if (roleOf(state, id) === 'rival') {
    const score = bondScore(state, id);
    // The feud's flags keep the internal name "sasha" for either rival (saves and events use them).
    // ADR-119: what a Character Story settled comes first.
    const settled = (['ally', 'frenemy', 'nemesis'] as const).find((s) => state.flags.includes(`rival:${s}`));
    if (settled) return settled;
    if (state.flags.includes('ally:sasha')) return state.flags.includes('feud:sasha') ? 'frenemy' : 'ally';
    if (state.flags.includes('feud:sasha')) return bondLevel(score) === 'Enemy' ? 'nemesis' : 'feud';
    return null;
  }
  return bondOf(state, id).stance ?? null;
}

/**
 * Fill the rival's tokens in event and post text (M11, S-D5): {rival}, {rival.handle},
 * {rival.she} / {rival.She}, {rival.his} / {rival.His}, {rival.him}, {rival.hers}.
 * Event data writes these instead of "Sasha", so the same cards work for Simon.
 */
/** `partner`: whose name {partner} stands for, when it isn't the one of today. */
export function castText(state: GameState, text: string, partner = state.social.romance?.partner): string {
  // ADR-122: the name of the pet that lives with the player.
  text = withPetName(state, text);
  // M13: {yacht}, the name the internet gave the player, the same for everybody.
  if (text.includes('{yacht}')) text = text.replace(/\{yacht\}/g, YACHT_NAME);
  // The player's pronouns come from their body (lead, Dec 17): {player.she}, {player.her}, {player.hers}, capitalised too.
  if (text.includes('{player.')) {
    const p = PLAYER_PRONOUNS[state.look.body] ?? PLAYER_PRONOUNS.neutral;
    const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
    const pw: Record<string, string> = { 'player.handle': state.player.handle, 'player.she': p.she, 'player.She': cap(p.she), 'player.her': p.her, 'player.Her': cap(p.her), 'player.hers': p.hers, 'player.Hers': cap(p.hers) };
    text = text.replace(/\{(player\.[A-Za-z]+)\}/g, (all, key: string) => pw[key] ?? all);
  }
  // ADR-119: the partner, in their own story.
  if (text.includes('{partner')) {
    const p = findPerson(partner ?? '');
    const he = p?.look.body === 'male';
    const pw: Record<string, string> = { partner: p?.name ?? tx('your partner', 'pasanganmu'), 'partner.she': he ? 'he' : 'she', 'partner.She': he ? 'He' : 'She', 'partner.his': he ? 'his' : 'her', 'partner.His': he ? 'His' : 'Her', 'partner.him': he ? 'him' : 'her' };
    text = text.replace(/\{(partner(?:\.[A-Za-z]+)?)\}/g, (all, key: string) => pw[key] ?? all);
  }
  if (!text.includes('{rival')) return text;
  const r = rivalPerson(state);
  const male = r.look.body === 'male';
  const words: Record<string, string> = {
    rival: r.name,
    'rival.handle': r.account.handle,
    'rival.she': male ? 'he' : 'she',
    'rival.She': male ? 'He' : 'She',
    'rival.his': male ? 'his' : 'her',
    'rival.His': male ? 'His' : 'Her',
    'rival.him': male ? 'him' : 'her',
    'rival.hers': male ? 'his' : 'hers',
  };
  return text.replace(/\{(rival(?:\.[A-Za-z]+)?)\}/g, (all, key: string) => words[key] ?? all);
}
