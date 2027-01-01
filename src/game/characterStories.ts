// ───────────────────────────────────────────────────────────
// CHARACTER STORIES: which part plays this morning (ADR-119). Pure.
//
//   - a story starts when its needs are met, and moves on part by part,
//     at least `gap` days apart; each part can ask for a closer bond or
//     a higher tier. Until then it waits: it never expires or restarts
//   - at most `atOnce` going at once (Brian's and the twins' are extra)
//   - one card and two messages a day; a card never lands on a day that
//     already has a planned one
//   - in Danger Heat or after a Meltdown, everything waits
//   - if the bond falls to Disliked the story breaks off with one
//     message, and goes on once it has been mended
//
// Progress is in `social.stories`. An ending sets `char:<story>:<ending>`.
// ───────────────────────────────────────────────────────────

import { CHARACTER_STORIES as RULES } from '../config/characterStoryConfig';
import { FOLLOWER_TIERS, type TierName } from '../config/gameConfig';
import { CHARACTER_STORIES_LIST, type CharacterStory, type StoryNeeds, type StoryPart } from '../data/characters';
import { BFF_STORY } from '../data/inboxLines';
import { findPerson } from '../data/people';
import { tx } from '../text/language';
import { term } from '../text/terms';
import { datesOn } from './calendarDays';
import { hasFlag } from './events';
import { creatorPost } from './feed';
import { queueEvent } from './helpers';
import { sendMessage } from './inbox';
import { seededRng } from './rng';
import { getHeatBand, getTier } from './selectors';
import { addBond, bestFriendPerson, bondScore, castText, knowsYou, minBond, remember, rivalPerson, setStance, stanceOf, storyPerson } from './social';
import type { GameState, StoryProgress } from './types';

const progressOf = (state: GameState, id: string): StoryProgress | undefined => state.social.stories?.[id];
const save = (state: GameState, id: string, p: StoryProgress | undefined): GameState => {
  const stories = { ...state.social.stories };
  if (p) stories[id] = p; else delete stories[id];
  return { ...state, social: { ...state.social, stories } };
};

/** What is still missing for a part, in the player's words, or null when nothing is. */
export function missing(state: GameState, story: CharacterStory, needs: StoryNeeds | undefined): string | null {
  if (!needs) return null;
  const who = storyPerson(state, story.who);
  if (needs.after && !(needs.after === 'stall' ? (state.social.bff?.beat ?? 0) >= BFF_STORY.length : progressOf(state, needs.after)?.end)) return tx('Not yet', 'Belum');
  if (needs.stance) {
    const stance = who ? stanceOf(state, who) : null;
    if (needs.stance === 'open' ? stance !== null && stance !== 'feud' : stance !== needs.stance) return tx('Not yet', 'Belum');
  }
  if (needs.tier && tierIndex(getTier(state.player)) < tierIndex(needs.tier)) return tx(`Goes on when you reach ${needs.tier}`, `Berlanjut saat kamu mencapai ${term(needs.tier)}`);
  if (needs.bond && who && bondScore(state, who) < minBond(needs.bond)) return tx(`Goes on when you're closer: ${needs.bond}`, `Berlanjut saat kalian lebih dekat: ${term(needs.bond)}`);
  return null;
}
const tierIndex = (name: TierName) => FOLLOWER_TIERS.findIndex((t) => t.name === name);

/** Nobody writes to a stranger: the rival, Brian, the partner and mutual follows only. The twins don't write at all. */
function inTouch(state: GameState, story: CharacterStory): boolean {
  if (story.who === 'twins') return true;
  const who = storyPerson(state, story.who);
  // "Meet my friends" makes no sense when the partner is Brian himself.
  if (story.who === 'partner' && who === bestFriendPerson(state).id) return false;
  return Boolean(who) && (who === rivalPerson(state).id || knowsYou(state, who!));
}

/** The next part, in the version that fits what the player chose before. */
export function nextPart(state: GameState, story: CharacterStory, p = progressOf(state, story.id)): StoryPart | undefined {
  return story.parts[p?.part ?? 0]?.find((v) => !v.if || hasFlag(state, v.if));
}

/** Can this story move on, apart from the days it has to wait? */
const open = (state: GameState, story: CharacterStory): boolean => inTouch(state, story) && missing(state, story, nextPart(state, story)?.needs) === null;
/** Going: started, not finished, not broken off, and not waiting for a bond or a tier. */
const going = (state: GameState, story: CharacterStory): boolean => {
  const p = progressOf(state, story.id);
  return Boolean(p) && !p!.end && p!.out === undefined && open(state, story);
};

/** How many story cards and messages came today. */
function today(state: GameState) {
  const day = state.player.day;
  const parts = Object.values(state.social.stories ?? {}).filter((p) => p.day === day);
  return { cards: parts.filter((p) => p.last === 'card').length, messages: parts.filter((p) => p.last !== 'card' && p.last !== 'end').length };
}

/** A day that already has a planned card. */
const planned = (state: GameState): boolean => state.eventQueue.length > 0 || state.booked.some((b) => b.day <= state.player.day) || datesOn(state, state.player.day).length > 0;

/** Plays one part (or the ending, after the last) without looking at the rules. */
export function playPart(state: GameState, story: CharacterStory): GameState {
  const who = storyPerson(state, story.who);
  const day = state.player.day;
  const p = progressOf(state, story.id) ?? { part: 0, day, since: day, ...(who ? { who } : {}) };
  const part = nextPart(state, story, p);
  if (!part) return finish(state, story, p);
  let next = state;
  if (part.kind === 'card') next = queueEvent(next, part.id);
  else if (who) next = part.kind === 'invite'
    ? sendMessage(next, who, 'invite', [castText(next, part.text)], `${part.spot}@${day + 1}`)
    : sendMessage(next, who, 'story', [castText(next, part.text)], part.id);
  return save(next, story.id, { ...p, part: p.part + 1, day, last: part.kind });
}

function finish(state: GameState, story: CharacterStory, p: StoryProgress): GameState {
  const end = story.endings.find((e) => !e.if || hasFlag(state, e.if));
  if (!end) return state;
  const who = storyPerson(state, story.who);
  const flag = `char:${story.id}:${end.id}`;
  let next: GameState = state.flags.includes(flag) ? state : { ...state, flags: [...state.flags, flag] };
  if (who) {
    if (end.stance) next = setStance(next, who, end.stance);
    next = end.bond ? addBond(next, who, end.bond, castText(next, end.history)) : remember(next, who, castText(next, end.history));
    if (end.post) next = creatorPost(next, who, seededRng(state.player.day * 613 + 7), { caption: castText(next, end.post), comments: [] });
  }
  return save(next, story.id, { ...p, day: state.player.day, last: 'end', end: end.id });
}

/** Broken off when the bond falls to Disliked, mended when it has recovered: one message each. */
function falling(state: GameState, story: CharacterStory): GameState {
  const p = progressOf(state, story.id);
  const who = storyPerson(state, story.who);
  if (!p || p.end || !who || !story.fallOut || !story.mended) return state;
  const write = (ref: 'fallOut' | 'mended') => (inTouch(state, story) ? sendMessage(state, who, 'story', [castText(state, story[ref]!.text)], `${story.id}:${ref}`) : state);
  const score = bondScore(state, who), day = state.player.day;
  if (p.out === undefined && score <= RULES.fallOutAt) {
    return save(write('fallOut'), story.id, { ...p, out: day, day, last: 'message' });
  }
  if (p.out !== undefined && score >= RULES.mendAt) {
    const { out: _out, ...rest } = p;
    return save(write('mended'), story.id, { ...rest, day, last: 'message' });
  }
  return state;
}

/** Each Morning, after the day's planned cards are known. */
export function morningStories(state: GameState): GameState {
  const day = state.player.day;
  let next = state;
  // A partner's story belongs to that partner: after a breakup it can be told with the next one.
  for (const s of CHARACTER_STORIES_LIST) {
    const p = progressOf(next, s.id);
    if (s.who !== 'partner' || !p || p.end || p.who === storyPerson(next, 'partner')) continue;
    next = save(next, s.id, undefined);
    next = { ...next, flags: next.flags.filter((f) => !f.startsWith(`char:${s.id}:`)) };
  }
  if (day < RULES.fromDay || getHeatBand(next.player) === 'Danger' || (next.player.meltdownCapUntil ?? 0) >= day) return next;

  const room = (kind: 'card' | 'message') => (kind === 'card' ? today(next).cards < RULES.cardsPerDay && !planned(next) : today(next).messages < RULES.messagesPerDay);
  for (const s of CHARACTER_STORIES_LIST) if (room('message')) next = falling(next, s);

  // The ones already going, the longest wait first; then one new one.
  const started = CHARACTER_STORIES_LIST.filter((s) => going(next, s)).sort((a, b) => progressOf(next, a.id)!.day - progressOf(next, b.id)!.day);
  const counted = started.filter((s) => !s.free).sort((a, b) => progressOf(next, a.id)!.since - progressOf(next, b.id)!.since).slice(0, RULES.atOnce);
  for (const s of started) {
    if (!s.free && !counted.includes(s)) continue;
    const part = nextPart(next, s);
    if (day - progressOf(next, s.id)!.day < (part ? s.gap ?? RULES.gap : RULES.endGap)) continue;
    if (!part || room(part.kind === 'card' ? 'card' : 'message')) next = playPart(next, s);
  }
  const lastStart = Math.max(-Infinity, ...CHARACTER_STORIES_LIST.filter((s) => !s.free).map((s) => progressOf(next, s.id)?.since ?? -Infinity));
  const fresh = CHARACTER_STORIES_LIST
    .filter((s) => !progressOf(next, s.id) && missing(next, s, s.needs) === null && open(next, s) && (s.free || (counted.length < RULES.atOnce && day - lastStart >= RULES.startGap)))
    // Roles first, in the list's order; between named people, whoever is closest.
    .sort((a, b) => Number(named(a)) - Number(named(b)) || (named(a) ? bondScore(next, b.who) - bondScore(next, a.who) : 0))
    .find((s) => room(nextPart(next, s)!.kind === 'card' ? 'card' : 'message'));
  return fresh ? playPart(next, fresh) : next;
}
const named = (s: CharacterStory) => Boolean(findPerson(s.who));

/** What the relationship panel shows: each story with this person that has started. */
export function storiesWith(state: GameState, who: string): { id: string; title: string; done: number; parts: number; line: string }[] {
  return CHARACTER_STORIES_LIST.flatMap((s) => {
    const p = progressOf(state, s.id);
    if (!p || (p.who ?? '') !== who) return [];
    const end = p.end && s.endings.find((e) => e.id === p.end);
    const line = end ? castText(state, end.history, p.who)
      : p.out !== undefined ? tx('You fell out. Get on better terms to go on.', 'Kalian bertengkar. Perbaiki hubungan kalian supaya bisa berlanjut.')
      : missing(state, s, nextPart(state, s)?.needs)
      ?? (inTouch(state, s) ? tx('Goes on in a few days', 'Berlanjut beberapa hari lagi') : tx('Goes on when you follow each other', 'Berlanjut saat kalian saling follow'));
    return [{ id: s.id, title: castText(state, s.title, p.who), done: p.part, parts: s.parts.length, line }];
  });
}

/** Developer tools: the next part now, whatever it needs. A finished story starts again. */
export function forceStory(state: GameState, story: CharacterStory): GameState {
  const from = progressOf(state, story.id)?.end ? save(state, story.id, undefined) : state;
  const part = nextPart(from, story);
  const next = playPart(from, story);
  return part?.kind === 'card' ? { ...next, eventQueue: next.eventQueue.filter((q) => q.id !== part.id), flow: { phase: 'event', eventId: part.id, chosen: null } } : next;
}

