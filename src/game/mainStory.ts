// ───────────────────────────────────────────────────────────
// MAIN STORY: which part of a Chapter plays this morning, and when the
// Chapter closes (ADR-120). Pure.
//
//   - one Chapter at a time, in order. It starts in its tier and moves
//     on with followers: each part waits for a share of the way to the
//     next tier, or for `longestWait` days. The last waits for the tier
//   - a part may bring a post, a message and a card, all on one morning
//   - a card waits up to `quietDays` for a day without a planned card
//   - nothing expires; it also plays in Danger Heat
//   - it closes right after its last card (commands.ts shows the
//     closing card), so a fast player skips nothing
//
// Progress is in `story.chapters`, choices in the flags `story:ch<n>:…`.
// ───────────────────────────────────────────────────────────

import { FOLLOWER_TIERS, type TierName } from '../config/gameConfig';
import { MAIN_STORY as RULES } from '../config/mainStoryConfig';
import { BIO, CHAPTERS, findChapter, type Chapter, type ChapterBeat } from '../data/story/chapters';
import { term } from '../text/terms';
import { hasFlag } from './events';
import { addToFeed, queueEvent } from './helpers';
import { sendMessage } from './inbox';
import { bandMeets, getFollowers, getTier } from './selectors';
import { castText } from './social';
import type { ChapterProgress, GameState } from './types';

const tierIndex = (name: TierName) => FOLLOWER_TIERS.findIndex((t) => t.name === name);
const atLeast = (state: GameState, tier: TierName) => tierIndex(getTier(state.player)) >= tierIndex(tier);
const target = (c: Chapter) => FOLLOWER_TIERS[tierIndex(c.until)].minFollowers;

export const chapterProgress = (state: GameState, id: number): ChapterProgress | undefined => state.story.chapters?.[id];
const save = (state: GameState, id: number, p: ChapterProgress): GameState => ({ ...state, story: { ...state.story, chapters: { ...state.story.chapters, [id]: p } } });

/** The Chapter going on now, or the next one to start. */
const current = (state: GameState): Chapter | undefined => CHAPTERS.find((c) => chapterProgress(state, c.id)?.end === undefined);

/** How far from the Chapter's start to the next tier, 0 to 1. */
function share(state: GameState, c: Chapter, p: ChapterProgress): number {
  if (atLeast(state, c.until)) return 1;
  return Math.max(0, Math.min(0.99, (getFollowers(state.player) - p.from) / Math.max(1, target(c) - p.from)));
}

/** The version of a part that fits this player. */
export function beatFor(state: GameState, c: Chapter, part: number): ChapterBeat | undefined {
  return c.parts[part]?.versions.find((v) => (!v.if || hasFlag(state, v.if)) && (!v.rough || bandMeets(state.player.reputationBand, ['Controversial', 'Infamous'])));
}

/** Plays a Chapter's next part without looking at the rules. */
function playBeat(state: GameState, c: Chapter, p: ChapterProgress): GameState {
  const beat = beatFor(state, c, p.part);
  if (!beat) return state;
  const day = state.player.day;
  let next = state;
  const newest = [...next.flaunt.feed].reverse().find((x) => x.author === 'player' && x.kind !== 'headline');
  if (beat.comment && newest) {
    const comment = { ...beat.comment, text: castText(next, beat.comment.text) };
    next = { ...next, flaunt: { ...next.flaunt, feed: next.flaunt.feed.map((x) => (x.id === newest.id ? { ...x, comments: [comment, ...x.comments] } : x)) } };
  }
  if (beat.posts) {
    next = addToFeed(next, beat.posts.filter((post) => !next.flaunt.feed.some((x) => x.id === post.id)).map((post) => ({
      ...post, kind: 'photo' as const, day, slot: 'Morning' as const, reach: 'mega' as const, caption: castText(next, post.caption),
      commentCount: Math.round(post.likes / 70), comments: post.comments.map((x) => ({ ...x, text: castText(next, x.text) })),
    })));
  }
  if (beat.message) next = sendMessage(next, beat.message.from, 'story', [castText(next, beat.message.text)], beat.id);
  if (beat.card) next = queueEvent(next, beat.card.id);
  const { due: _due, ...rest } = p;
  return save(next, c.id, { ...rest, part: p.part + 1, day });
}

/** Each Morning, after the day's planned cards are known and before the Character Stories. */
export function morningChapter(state: GameState): GameState {
  if (state.tutorial.step !== 'done') return state;
  const c = current(state);
  const day = state.player.day;
  if (!c || day < c.fromDay || !atLeast(state, c.tier)) return state;
  let p = chapterProgress(state, c.id);
  if (!p) {
    if (atLeast(state, c.skipFrom)) return save(state, c.id, { part: 0, day, from: 0, end: day, skipped: true });
    p = { part: 0, day, from: getFollowers(state.player) };
  } else if (day - p.day < RULES.gap) return state;
  const part = c.parts[p.part];
  if (!part) return state;
  const waited = day - p.day;
  if (share(state, c, p) < part.at && (part.at >= 1 || waited < RULES.longestWait)) return state;
  const beat = beatFor(state, c, p.part);
  // Somewhere else to be today: wait for a quieter day, but not for long.
  if (beat?.card && state.eventQueue.length > 0 && day - (p.due ?? day) < RULES.quietDays) return p.due === undefined ? save(state, c.id, { ...p, due: day }) : state;
  return playBeat(state, c, p);
}

/** The Chapter whose closing card is next: every part has played, and its last card has been answered. */
export function chapterReady(state: GameState): number | undefined {
  const c = current(state), p = c && chapterProgress(state, c.id);
  if (!c || !p || p.part < c.parts.length) return undefined;
  const last = c.parts[c.parts.length - 1].versions.map((v) => v.card?.id);
  return state.eventQueue.some((q) => last.includes(q.id)) ? undefined : c.id;
}

export function closeChapter(state: GameState, id: number): GameState {
  const p = chapterProgress(state, id);
  return p ? save(state, id, { ...p, end: state.player.day }) : state;
}

/** The closing card's words: one choice the player made, then the last line. */
export function closingWords(state: GameState, c: Chapter): string {
  const memory = c.close.memory.find((m) => hasFlag(state, m.if))?.text;
  const line = c.close.line.replace('{followers}', getFollowers(state.player).toLocaleString('en-US'));
  return [memory, line].filter(Boolean).map((t) => castText(state, t!)).join(' ');
}

/** For Goals: the Chapter going on, and how far it is. */
export function chapterGoal(state: GameState) {
  const c = current(state), p = c && chapterProgress(state, c.id);
  if (!c || !p) return undefined;
  const value = getFollowers(state.player), to = target(c);
  return { title: castText(state, c.title), text: c.goal.text, why: castText(state, value >= to ? c.goal.soon : c.goal.why), value: Math.min(value, to), target: to };
}

/** The line under the player's name on Flaunt, once Chapter 2 has settled it. */
export function playerBio(state: GameState): string | undefined {
  const key = (Object.keys(BIO) as (keyof typeof BIO)[]).find((k) => hasFlag(state, k));
  return key && BIO[key].replace('{name}', state.player.handle.replace(/^@/, '')).replace('{niche}', term(state.player.niche).toLowerCase());
}

/** Developer tools: the next part now, whatever it needs; then the closing card. A finished Chapter starts again. */
export function forceChapter(state: GameState, id: number): GameState {
  const c = findChapter(id);
  if (!c) return state;
  const old = chapterProgress(state, id);
  const again = !old || old.end !== undefined;
  // Starting again: its own choices and posts go too.
  const from: GameState = !again ? state : {
    ...state,
    flags: state.flags.filter((f) => !f.startsWith(`story:ch${id}:`)),
    story: { ...state.story, flags: state.story.flags.filter((f) => !f.startsWith(`ch${id}:`)) },
    flaunt: { ...state.flaunt, feed: state.flaunt.feed.filter((x) => !x.id.startsWith(`ch${id}-`)) },
  };
  const p: ChapterProgress = again ? { part: 0, day: state.player.day, from: getFollowers(state.player) } : old;
  if (p.part >= c.parts.length) return { ...from, flow: { phase: 'chapter', id } };
  const beat = beatFor(from, c, p.part);
  const next = playBeat(from, c, p);
  const toast = `Chapter ${id}: part ${p.part + 1} of ${c.parts.length}${beat?.card ? '' : ', in the Inbox and on Flaunt'}`;
  return beat?.card ? { ...next, toast, eventQueue: next.eventQueue.filter((q) => q.id !== beat.card!.id), flow: { phase: 'event', eventId: beat.card.id, chosen: null } } : { ...next, toast };
}
