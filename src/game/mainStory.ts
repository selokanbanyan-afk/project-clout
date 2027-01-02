// ───────────────────────────────────────────────────────────
// MAIN STORY: which part of a Chapter plays this morning, its quests,
// and when the Chapter closes (ADR-120, ADR-121). Pure.
//
//   - one Chapter at a time, in order. Each part waits `gap` days after
//     the one before it, and for that part's quest to be done
//   - a quest counts normal play from the morning it began. It has no
//     time limit and pays when it is done
//   - side quests come on days without another card. They open and end
//     with a card; the Chapter never waits for them, and they can still
//     be finished after it closes
//   - a part may bring a post, a comment, a message and a card, all on
//     one morning; a card waits up to `quietDays` for a day of its own
//   - nothing expires; it also plays in Danger Heat
//   - it closes right after its last card (commands.ts shows the
//     closing card)
//
// Progress is in `story.chapters`, choices in the flags `story:ch<n>:…`.
// ───────────────────────────────────────────────────────────

import { FOLLOWER_TIERS, type TierName } from '../config/gameConfig';
import { MAIN_STORY as RULES } from '../config/mainStoryConfig';
import { BIO, CHAPTERS, findChapter, type Chapter, type ChapterBeat, type Quest, type QuestTask } from '../data/story/chapters';
import { tx } from '../text/language';
import { term } from '../text/terms';
import { hasFlag } from './events';
import { addToFeed, queueEvent } from './helpers';
import { sendMessage } from './inbox';
import { giveReward } from './progress';
import { bandMeets, getFollowers, getTier } from './selectors';
import { castText } from './social';
import type { ChapterProgress, GameState, QuestProgress } from './types';

const tierIndex = (name: TierName) => FOLLOWER_TIERS.findIndex((t) => t.name === name);
const atLeast = (state: GameState, tier: TierName) => tierIndex(getTier(state.player)) >= tierIndex(tier);

/** How far a Chapter is. One from before the quests (ADR-120's first version) counts as not begun. */
export const chapterProgress = (state: GameState, id: number): ChapterProgress | undefined => { const p = state.story.chapters?.[id]; return p?.v === 2 ? p : undefined; };
const save = (state: GameState, id: number, p: ChapterProgress): GameState => ({ ...state, story: { ...state.story, chapters: { ...state.story.chapters, [id]: p } } });

/** The Chapter going on now, or the next one to start. */
const current = (state: GameState): Chapter | undefined => CHAPTERS.find((c) => chapterProgress(state, c.id)?.end === undefined);

// ── Quests ───────────────────────────────────────────────────

/** The counters a quest needs, as they are now. */
function begin(state: GameState, q: Quest): QuestProgress {
  const stats = state.progress.stats, base: Record<string, number> = {};
  for (const t of q.tasks) {
    if ('stats' in t.count) for (const k of t.count.stats) base[k] = stats[k] ?? 0;
    else if ('places' in t.count) for (const k of Object.keys(stats)) if (k.startsWith('l_')) base[k] = stats[k];
  }
  return { base };
}

function taskValue(state: GameState, t: QuestTask, q: QuestProgress): number {
  if (q.done !== undefined) return t.need;
  const stats = state.progress.stats, more = (k: string) => (stats[k] ?? 0) - (q.base[k] ?? 0);
  const v = 'followers' in t.count ? getFollowers(state.player) : 'places' in t.count ? Object.keys(stats).filter((k) => k.startsWith('l_') && more(k) > 0).length : t.count.stats.reduce((a, k) => a + more(k), 0);
  return Math.max(0, Math.min(t.need, v));
}
const finished = (state: GameState, quest: Quest, q: QuestProgress) => quest.tasks.every((t) => taskValue(state, t, q) >= t.need);

export type QuestView = { id: string; title: string; why: string; reward: Quest['reward']; tasks: (QuestTask & { value: number })[]; done: boolean };
const view = (state: GameState, id: string, quest: Quest, q: QuestProgress): QuestView =>
  ({ id, title: castText(state, quest.title), why: castText(state, quest.why), reward: quest.reward, tasks: quest.tasks.map((t) => ({ ...t, value: taskValue(state, t, q) })), done: q.done !== undefined });

/** The quest of the part that played last. */
const mainQuest = (c: Chapter, p: ChapterProgress): Quest | undefined => c.parts[p.part - 1]?.quest;

/** Every quest that is going on or done and not told yet, in every Chapter: the story's first. */
export function questViews(state: GameState): (QuestView & { side: boolean })[] {
  return CHAPTERS.flatMap((c) => {
    const p = chapterProgress(state, c.id);
    if (!p) return [];
    const quest = mainQuest(c, p);
    return [
      ...(quest && p.quest && p.end === undefined ? [{ ...view(state, `ch${c.id}-q${p.part}`, quest, p.quest), side: false }] : []),
      ...c.sides.flatMap((s) => { const q = p.sides?.[s.id]; return q && q.end === undefined ? [{ ...view(state, s.id, s.quest, q), side: true }] : []; }),
    ];
  });
}

/** Marks and pays every quest whose tasks are done. Runs after every change (game/store.ts) and after every action. */
export function settleQuests(state: GameState): GameState {
  let next = state;
  for (const c of CHAPTERS) {
    const p = chapterProgress(next, c.id);
    if (!p) continue;
    const quest = mainQuest(c, p);
    if (quest && p.quest && p.quest.done === undefined && p.end === undefined && finished(next, quest, p.quest)) {
      next = giveReward(save(next, c.id, { ...p, quest: { ...p.quest, done: next.player.day } }), quest.reward).state;
    }
    for (const s of c.sides) {
      const now = chapterProgress(next, c.id)!, q = now.sides?.[s.id];
      if (!q || q.done !== undefined || !finished(next, s.quest, q)) continue;
      next = giveReward(save(next, c.id, { ...now, sides: { ...now.sides, [s.id]: { ...q, done: next.player.day } } }), s.quest.reward).state;
    }
  }
  return next;
}

export const questPay = (r: Quest['reward']) => [r.money && `$${r.money}`, r.tokens && `${r.tokens} ${tx('tokens', 'token')}`].filter(Boolean).join(' + ');
/** The quests done between two states. */
export const questsJustDone = (before: GameState, after: GameState): QuestView[] => {
  if (before.story.chapters === after.story.chapters) return [];
  const open = new Set(questViews(before).filter((q) => !q.done).map((q) => q.id));
  return questViews(after).filter((q) => q.done && open.has(q.id));
};
/** The same, as lines for an action's result. */
export const questNews = (before: GameState, after: GameState): string[] => questsJustDone(before, after).map((q) => `Quest: ${q.title} · +${questPay(q.reward)}`);

// ── Parts ────────────────────────────────────────────────────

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
  const comments = [beat.comment, ...(beat.echoes ?? []).filter((e) => !e.if || hasFlag(next, e.if)).map((e) => e.comment)].flatMap((x) => (x ? [{ ...x, text: castText(state, x.text) }] : []));
  if (comments.length && newest) {
    next = { ...next, flaunt: { ...next.flaunt, feed: next.flaunt.feed.map((x) => (x.id === newest.id ? { ...x, comments: [...comments, ...x.comments] } : x)) } };
  }
  if (beat.posts) {
    next = addToFeed(next, beat.posts.filter((post) => !next.flaunt.feed.some((x) => x.id === post.id)).map((post) => ({
      ...post, kind: 'photo' as const, day, slot: 'Morning' as const, reach: 'mega' as const, caption: castText(next, post.caption),
      commentCount: Math.round(post.likes / 70), comments: post.comments.map((x) => ({ ...x, text: castText(next, x.text) })),
    })));
  }
  if (beat.message) next = sendMessage(next, beat.message.from, 'story', [castText(next, beat.message.text)], beat.id);
  if (beat.card) next = queueEvent(next, beat.card.id);
  const { due: _due, quest: _quest, ...rest } = p, quest = c.parts[p.part].quest;
  return save(next, c.id, { ...rest, part: p.part + 1, day, told: day, ...(quest && { quest: begin(next, quest) }) });
}

/** A side quest's card for this morning: the end of a finished one, or the start of the next. Only on a day without another card. */
function morningSide(state: GameState): GameState {
  const day = state.player.day;
  // Past choices that come back today count as cards too (data/callbacks.ts).
  if (state.eventQueue.length > 0 || state.booked.some((b) => b.day <= day)) return state;
  for (const c of CHAPTERS) {
    const p = chapterProgress(state, c.id);
    if (!p || p.skipped || day - (p.told ?? p.day) < RULES.sideGap) continue;
    const put = (id: string, q: QuestProgress & { end?: number }, card: string) => queueEvent(save(state, c.id, { ...p, told: day, sides: { ...p.sides, [id]: q } }), card);
    const over = c.sides.find((s) => { const q = p.sides?.[s.id]; return q?.done !== undefined && q.end === undefined; });
    if (over) return put(over.id, { ...p.sides![over.id], end: day }, over.end.id);
    const open = c.sides.filter((s) => p.sides?.[s.id] && p.sides[s.id].done === undefined).length;
    // A Chapter that has closed starts no new ones.
    const fresh = p.end === undefined && open < RULES.sidesOpen ? c.sides.find((s) => !p.sides?.[s.id] && p.part >= s.after) : undefined;
    if (fresh) return put(fresh.id, begin(state, fresh.quest), fresh.start.id);
  }
  return state;
}

/** A Chapter from the beginning: its own choices, posts and messages go. */
function wipe(state: GameState, id: number): GameState {
  const mine = (ref?: string) => ref?.startsWith(`ch${id}-`);
  return {
    ...state,
    flags: state.flags.filter((f) => !f.startsWith(`story:ch${id}:`)),
    eventQueue: state.eventQueue.filter((q) => !mine(q.id)),
    story: { ...state.story, flags: state.story.flags.filter((f) => !f.startsWith(`ch${id}:`)) },
    flaunt: { ...state.flaunt, feed: state.flaunt.feed.filter((x) => !mine(x.id)) },
    social: { ...state.social, inbox: state.social.inbox?.filter((m) => !mine(m.ref)) },
  };
}

/** Each Morning, after the day's planned cards are known and before the Character Stories. */
export function morningChapter(before: GameState): GameState {
  if (before.tutorial.step !== 'done') return before;
  // Followers that came overnight can finish a quest.
  const state = settleQuests(before);
  const next = morningPart(state);
  return next.eventQueue === state.eventQueue ? morningSide(next) : next;
}

function morningPart(state: GameState): GameState {
  const c = current(state);
  const day = state.player.day;
  if (!c || day < c.fromDay) return state;
  const p = chapterProgress(state, c.id);
  if (!p) {
    if (atLeast(state, c.skipFrom)) return save(state, c.id, { v: 2, part: 0, day, end: day, skipped: true });
    return playBeat(wipe(state, c.id), c, { v: 2, part: 0, day });
  }
  const part = c.parts[p.part];
  if (!part || day - p.day < part.gap || (p.quest && p.quest.done === undefined)) return state;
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
  return p ? save(state, id, { ...p, end: state.player.day, quest: undefined }) : state;
}

/** The closing card's words: what the player chose, who was there, then the last line. */
export function closingWords(state: GameState, c: Chapter): string {
  const memory = c.close.memory.map((list) => list.find((m) => hasFlag(state, m.if))?.text);
  const sides = chapterProgress(state, c.id)?.sides;
  const count = c.sides.filter((s) => !s.alone && sides?.[s.id]?.done !== undefined).length;
  const helped = c.close.helped.find((h) => count >= h.atLeast)?.text;
  const line = c.close.line.replace('{followers}', getFollowers(state.player).toLocaleString('en-US'));
  return [...memory, helped, line].filter(Boolean).map((t) => castText(state, t!)).join(' ');
}

/** For Goals and the Studio: the Chapter going on, its part, and what to say while the next part is on its way. */
export function chapterGoal(state: GameState) {
  const c = current(state), p = c && chapterProgress(state, c.id);
  if (!c || !p) return undefined;
  return { title: castText(state, c.title), aim: castText(state, [...c.aims].reverse().find((a) => p.part >= a.from)?.text ?? ''), part: p.part, parts: c.parts.length, soon: castText(state, c.soon), waiting: !p.quest || p.quest.done !== undefined };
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
  const from = again ? wipe(state, id) : state;
  const p: ChapterProgress = again ? { v: 2, part: 0, day: state.player.day } : old;
  if (p.part >= c.parts.length) return { ...from, flow: { phase: 'chapter', id } };
  return show(playBeat(from, c, p), beatFor(from, c, p.part)?.card?.id, `Chapter ${id}: part ${p.part + 1} of ${c.parts.length}`);
}

/** Developer tools: the next side quest card now (a start, then its end). */
export function forceSide(state: GameState, id: number): GameState {
  const c = findChapter(id), p = chapterProgress(state, id);
  if (!c || !p) return { ...state, toast: `Start Chapter ${id} first` };
  const day = state.player.day, s = c.sides.find((x) => p.sides?.[x.id]?.end === undefined);
  if (!s) return { ...state, toast: 'All side quests are done' };
  const q = p.sides?.[s.id];
  const now: QuestProgress & { end?: number } = q ? { ...q, done: q.done ?? day, end: day } : begin(state, s.quest);
  const card = q ? s.end.id : s.start.id;
  return show(queueEvent(save(state, id, { ...p, told: day, sides: { ...p.sides, [s.id]: now } }), card), card, `Side quest: ${s.id}, ${q ? 'end' : 'start'}`);
}

const show = (state: GameState, card: string | undefined, toast: string): GameState =>
  card ? { ...state, toast, eventQueue: state.eventQueue.filter((q) => q.id !== card), flow: { phase: 'event', eventId: card, chosen: null } } : { ...state, toast };
