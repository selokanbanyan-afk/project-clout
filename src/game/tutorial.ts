// ─────────────────────────────────────────────────────────────
// BRIAN'S TUTORIAL (M13): a small state machine over days 1 to 5 (ADR-106).
//
// The steps and Brian's lines are data (data/story/tutorial.ts). This file
// only decides which step is in progress. A step ends on a SIGNAL:
//
//   from the game (found by watchTutorial, which compares the state before
//   and after every change):
//     post · job · action · slot · hangout · result · card · moderated ·
//     tally · day · follow2 · giftWorn · inviteReply
//   from the interface (tutorialSignal in commands.ts):
//     open:<panel> · close:<panel> · open:composer · create · reply ·
//     run:<step> (a run of lines was read) · open:hangouts · chapter
//
// It never changes the rules of play and never draws from the game's random
// stream. What it gives the game: the D1-8 story card, the scripted first
// comments, the day-2 gift, Brian's invite (day 4), and the copies of Brian's
// runs in his Inbox thread. With Brian's tips off the story still plays (the
// card, the invite, the chapter card); only the pop-ups, pointers and the dark go.
// ─────────────────────────────────────────────────────────────

import { findAction } from '../data/actions';
import type { FeedPost } from '../data/feed';
import { TUTORIAL_LAST_DAY } from '../config/openingConfig';
import { FIRST_POST_COMMENTS, TUTORIAL_GIFT, TUTORIAL_INVITE, TUTORIAL_STEPS, findTutorialStep, type TutorialStepId } from '../data/story/tutorial';
import { NIGHT_INDEX } from './selectors';
import { ME, bestFriendPerson, castText } from './social';
import type { GameState, InboxMessage } from './types';

/** The story card after the first job (D1-8). */
export const STORY_CARD_ID = 'yacht-receipt';

export function tutorialActive(state: GameState): boolean {
  return state.tutorial.step !== 'done';
}

/** The step the interface should show now: in progress and on today (a step waiting for tomorrow is not shown). */
export function currentStep(state: GameState) {
  const step = findTutorialStep(state.tutorial.step);
  if (!step) return undefined;
  const day = stepDay(step.id);
  return day === state.player.day || (step.id === 'd5.chapter' && state.player.day >= day) ? step : undefined;
}

/** The day a step shows on. Chapter 1's card comes on the morning after Brian's last day. */
function stepDay(id: TutorialStepId): number {
  return id === 'd5.chapter' ? TUTORIAL_LAST_DAY + 1 : findTutorialStep(id)!.day;
}

/** Is Brian saying something, or about to (a run of lines not read yet, or the chapter card)? Other things wait their turn. */
export function brianTalking(state: GameState): boolean {
  const step = currentStep(state);
  if (step?.id === 'd5.chapter') return true;
  if (!tutorialActive(state) || !state.tutorial.tips) return false;
  const filed = (ref: string) => (state.social.inbox ?? []).some((m) => m.kind === 'tutorial' && m.ref === ref);
  const { after } = state.tutorial;
  return Boolean((after && !filed(`${after}:after`)) || (step?.lines.length && !filed(step.id)));
}

// ── Moving between steps ──

const ORDER = TUTORIAL_STEPS.map((s) => s.id);

function nextId(state: GameState, id: TutorialStepId): TutorialStepId | 'done' {
  switch (id) {
    case 'd4.invite': return hangoutDay(state);
    case 'd5.hangout': case 'd5.notBooked': return 'd5.letGo';
    case 'd5.chapter': return 'done';
    default: return ORDER[ORDER.indexOf(id) + 1] ?? 'done';
  }
}

/** Day 5 starts with the hangout if Brian's park walk was booked, else the not-booked tip. */
function hangoutDay(state: GameState): TutorialStepId {
  const bf = bestFriendPerson(state).id;
  return (state.social.booked ?? []).some((b) => b.who === bf && b.day === TUTORIAL_LAST_DAY) ? 'd5.hangout' : 'd5.notBooked';
}

/** The first step of a day, when the player arrives there with earlier steps undone (they are dropped quietly). */
function firstOfDay(state: GameState, day: number): TutorialStepId {
  if (day <= 1) return 'd1.wake';
  if (day === 2) return 'd2.goals';
  if (day === 3) return 'd3.map';
  if (day === 4) return 'd4.follow';
  if (day === 5) return hangoutDay(state);
  return 'd5.chapter';
}

/** Start a step: remember it was reached and do what it does on arrival. */
function enter(state: GameState, id: TutorialStepId | 'done'): GameState {
  if (id === 'done') return { ...state, tutorial: { ...state.tutorial, step: 'done', after: undefined } };
  const def = findTutorialStep(id)!;
  const seen = state.tutorial.seen.includes(id) ? state.tutorial.seen : [...state.tutorial.seen, id];
  let next: GameState = { ...state, tutorial: { ...state.tutorial, step: id, seen } };
  // A step for a later day waits for that morning (its arrival runs then).
  if (stepDay(def.id) > state.player.day) return { ...next, tutorial: { ...next.tutorial, seen: state.tutorial.seen } };
  return arrive(next, id);
}

function arrive(state: GameState, id: TutorialStepId): GameState {
  let next = state;
  switch (id) {
    case 'd1.wake':
      // Tips off: D1-1 arrives as a message instead of a pop-up (skip table).
      if (!state.tutorial.tips) return enter(fileRun(next, 'd1.wake'), nextId(next, id));
      break;
    case 'd1.bar':
      if (!state.tutorial.tips) return enter(next, nextId(next, id));
      break;
    case 'd1.free':
      // Skipped when the job took the Evening too (no slot left before Night).
      if (state.day.slotIndex >= NIGHT_INDEX) return enter(next, 'd1.night');
      break;
    case 'd2.gift': next = giveGift(next); break;
    case 'd4.follow': next = { ...next, tutorial: { ...next.tutorial, follows: followCount(next) } }; break;
    case 'd5.letGo':
      if (!state.tutorial.tips) return enter(next, nextId(next, id));
      break;
  }
  return next;
}

/** Finish the current step: its closing lines wait to be shown, then the next step starts. */
function complete(state: GameState): GameState {
  const id = state.tutorial.step as TutorialStepId;
  const def = findTutorialStep(id)!;
  const after = def.after?.length && state.tutorial.tips ? id : state.tutorial.after;
  return enter({ ...state, tutorial: { ...state.tutorial, after } }, nextId(state, id));
}

/** Apply one signal. Unknown or early signals do nothing; the step waits. */
export function tutorialSignal(state: GameState, signal: string): GameState {
  if (!tutorialActive(state)) return state;
  let next = state;

  // A run of lines was read: copy it to Brian's thread (decision 9). "run:<step>" or "run:<step>:after".
  if (signal.startsWith('run:')) {
    const [, id, part] = signal.split(':');
    next = fileRun(next, id as TutorialStepId, part === 'after');
    if (part === 'after' && next.tutorial.after === id) next = { ...next, tutorial: { ...next.tutorial, after: undefined } };
    if (part !== 'after' && next.tutorial.step === id && findTutorialStep(id)?.done === 'run') next = complete(next);
    return next;
  }
  // The tour of the top bar ends with its last Next, or when the player gets on with the game anyway (tips turned off half-way).
  if (next.tutorial.step === 'd1.bar' && (signal === 'bar' || signal === 'open:action' || signal === 'action' || signal === 'post' || signal === 'job')) {
    next = complete(next);
    if (signal === 'bar') return next;
  }
  // A new morning: finish a step that ends with the day, drop what was left of earlier days, start today's.
  if (signal === 'day') {
    const def = findTutorialStep(next.tutorial.step);
    if (def?.done === 'day' || def?.done === 'moderated') next = complete(next);
    const now = findTutorialStep(next.tutorial.step);
    const day = next.player.day;
    if (!now) return next;
    if (stepDay(now.id) < day && now.id !== 'd5.chapter') return enter(next, firstOfDay(next, day));
    // A step that was waiting for this morning arrives now.
    if (stepDay(now.id) <= day && !next.tutorial.seen.includes(now.id)) return enter(next, now.id);
    return next;
  }

  const def = currentStep(next);
  if (!def) return next;
  // Auto-post (the row's right side) skips the composer and the mini-game: straight to the result's lines.
  if (signal === 'post' && (def.id === 'd1.action' || def.id === 'd1.firstPost' || def.id === 'd1.composer')) return enter(next, 'd1.minigame');
  const matches = signal === def.done
    || (def.id === 'd4.free' && signal === 'invited')
    // Opening Hangouts, or any first action of day 5, moves on to "I'll stop hovering".
    || (def.id === 'd5.notBooked' && signal === 'action');
  return matches ? complete(next) : next;
}

/** A new game's first step arrives (with tips off, D1-1 goes straight to the Inbox). */
export function beginTutorial(state: GameState): GameState {
  return tutorialActive(state) ? enter(state, state.tutorial.step as TutorialStepId) : state;
}

// ── What the tutorial gives the game ──

function followCount(state: GameState): number {
  return state.social.follows.filter(([from]) => from === ME).length;
}

function giveGift(state: GameState): GameState {
  const gift = TUTORIAL_GIFT[state.look.body] ?? TUTORIAL_GIFT.neutral;
  if (state.wardrobe.owned.includes(gift)) return state;
  return { ...state, wardrobe: { ...state.wardrobe, owned: [...state.wardrobe.owned, gift] } };
}

/** Brian's invite on day 4: from this slot on (2 = Evening). Sleeping before it still brings the invite with the tally. */
const INVITE_FROM_SLOT = 2;

let runCounter = 0;
function brianMessage(state: GameState, kind: InboxMessage['kind'], text: string, ref?: string, read = false): GameState {
  runCounter += 1;
  const message: InboxMessage = { id: `tut-${state.player.day}-${runCounter}-${Date.now().toString(36)}`, day: state.player.day, slot: 'Morning', from: bestFriendPerson(state).id, kind, text, ref, ...(read ? { read } : {}) };
  return { ...state, social: { ...state.social, inbox: [message, ...(state.social.inbox ?? [])] } };
}

/** Copy a run of Brian's lines into his Inbox thread, once (decision 9: not a check-in, no bond). */
function fileRun(state: GameState, id: TutorialStepId, after = false): GameState {
  const def = findTutorialStep(id);
  const ref = `${id}${after ? ':after' : ''}`;
  if (!def || (state.social.inbox ?? []).some((m) => m.kind === 'tutorial' && m.ref === ref)) return state;
  const lines = after ? def.after ?? [] : def.id === 'd1.wake' && state.story.coldOpen === 'skipped' && def.skippedFirst ? [def.skippedFirst, ...def.lines.slice(1)] : def.lines;
  if (!lines.length) return state;
  return brianMessage(state, 'tutorial', lines.map((l) => castText(state, l.text)).join('\n'), ref, state.tutorial.tips); // just read in the pop-up: no badge
}

/** The lines of a step as the pop-up shows them (tokens filled; D1-1's recap when the story was skipped). */
export function stepLines(state: GameState, id: TutorialStepId, after = false) {
  const def = findTutorialStep(id);
  if (!def) return [];
  const lines = after ? def.after ?? [] : def.id === 'd1.wake' && state.story.coldOpen === 'skipped' && def.skippedFirst ? [def.skippedFirst, ...def.lines.slice(1)] : def.lines;
  return lines.map((l) => ({ ...l, text: castText(state, l.text), face: l.face ?? 'smile' }));
}

/** D1-6: the first post's first comments are scripted; they replace generated ones, so nothing is rolled. */
function scriptFirstPost(state: GameState, post: FeedPost): GameState {
  const scripted = FIRST_POST_COMMENTS.map((c) => ({ ...c, text: castText(state, c.text) }));
  const comments = [...scripted, ...post.comments.slice(scripted.length)];
  const feed = state.flaunt.feed.map((p) => (p.id === post.id ? { ...p, comments } : p));
  const flow = state.flow.phase === 'result' && state.flow.result.post?.id === post.id
    ? { ...state.flow, result: { ...state.flow.result, post: { ...state.flow.result.post, comments } } }
    : state.flow;
  return { ...state, flaunt: { ...state.flaunt, feed }, flow, story: { ...state.story, firstPost: post.id } };
}

/** Brian's invite for a park walk tomorrow, at the end of day 4 (before the tally). */
function sendInvite(state: GameState): GameState {
  if ((state.social.inbox ?? []).some((m) => m.kind === 'tutorialInvite')) return state;
  return brianMessage(state, 'tutorialInvite', TUTORIAL_INVITE.text, `${TUTORIAL_INVITE.spot}@${state.player.day + 1}`);
}

// ── Watching the game ──

/**
 * Called by the store after every change: finds the game's signals in what changed and
 * applies them. Does nothing once the tutorial is done (old saves, the demo, the simulations).
 */
export function watchTutorial(prev: GameState, next: GameState): GameState {
  if (next === prev || !next.tutorial || next.tutorial.step === 'done') return next;
  // A different game was loaded or started: nothing to compare.
  if (!prev.tutorial || prev.tutorial.step === 'done' || next.player.day < prev.player.day) return next;
  let s = next;

  // Event flags starting "story:" are the story's own (D1-8).
  const storyFlags = s.flags.filter((f) => f.startsWith('story:'));
  if (storyFlags.length) s = { ...s, flags: s.flags.filter((f) => !f.startsWith('story:')), story: { ...s.story, flags: [...new Set([...s.story.flags, ...storyFlags.map((f) => f.slice(6))])] } };

  const signals: string[] = [];
  const dayChanged = s.player.day !== prev.player.day;

  // Actions taken (a new entry in today's log).
  if (!dayChanged && s.day.log.length > prev.day.log.length) {
    for (const entry of s.day.log.slice(prev.day.log.length)) {
      const action = findAction(entry.actionId);
      signals.push('action');
      if (action?.kind === 'content' && entry.postId) {
        const post = s.flaunt.feed.find((p) => p.id === entry.postId);
        if (post && !s.story.firstPost) s = scriptFirstPost(s, post);
        signals.push('post');
      }
      if (action?.kind === 'job') {
        signals.push('job');
        // D1-8: the story card after the first job, at this check point; once, with or without tips.
        if (s.player.day <= 3 && !(STORY_CARD_ID in s.memory.seen) && !s.eventQueue.some((q) => q.id === STORY_CARD_ID)) {
          s = { ...s, eventQueue: [{ id: STORY_CARD_ID, category: 'scheduled' }, ...s.eventQueue] };
        }
      }
      if (action?.kind === 'hangout' && (s.social.hungOut ?? {})[bestFriendPerson(s).id] === s.player.day) signals.push('hangout');
    }
  }
  if (!dayChanged && s.day.slotIndex > prev.day.slotIndex) signals.push('slot');
  // D2-6: the invite comes once the afternoon is over, while the player can still open Flaunt and answer (ADR-076).
  if (!dayChanged && s.tutorial.step === 'd4.free' && s.day.slotIndex > prev.day.slotIndex && s.day.slotIndex >= INVITE_FROM_SLOT && s.day.log.length > prev.day.log.length) {
    s = sendInvite(s);
    signals.push('invited');
  }

  // The day flow.
  if (prev.flow.phase === 'result' && s.flow.phase !== 'result') signals.push('result');
  if (s.flow.phase === 'event' && s.flow.eventId === STORY_CARD_ID && s.flow.chosen !== null && !(prev.flow.phase === 'event' && prev.flow.chosen !== null)) signals.push('card');
  if (!dayChanged && prev.day.moderation === 'scheduled' && s.day.moderation !== 'scheduled') signals.push('moderated');
  if (s.flow.phase === 'tally' && prev.flow.phase !== 'tally') {
    if (s.player.day === TUTORIAL_LAST_DAY - 1) s = sendInvite(s);
    signals.push('tally');
  }
  if (dayChanged) signals.push('day');

  // Things the player did outside actions.
  if (s.tutorial.step === 'd4.follow' && followCount(s) >= (s.tutorial.follows ?? 0) + 2) signals.push('follow2');
  if (s.tutorial.step === 'd2.gift') {
    const gift = TUTORIAL_GIFT[s.look.body] ?? TUTORIAL_GIFT.neutral;
    if (Object.values(s.wardrobe.equipped).includes(gift)) signals.push('giftWorn');
  }
  const answered = (m: InboxMessage) => m.kind === 'tutorialInvite' && m.picked;
  if ((s.social.inbox ?? []).some(answered) && !(prev.social.inbox ?? []).some(answered)) signals.push('inviteReply');

  // With tips off nothing shows the day-2 gift's step, so the gift arrives on day 2's morning.
  if (dayChanged && s.player.day === 2 && !s.tutorial.tips) s = giveGift(s);

  for (const signal of signals) s = tutorialSignal(s, signal);
  return s;
}
