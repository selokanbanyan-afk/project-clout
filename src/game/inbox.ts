// ─────────────────────────────────────────────────────────────
// INBOX (M11 S3): people write to the player; the player answers
// by picking one of two or three replies (no text field).
//
// A thread is every message from one person, oldest first. Only the
// newest message in a thread can be answered; a reply changes the
// bond, and may follow them again or turn a request down.
// Lines and replies are data: `data/inboxLines.ts`.
// ─────────────────────────────────────────────────────────────

import { fill } from '../text/language';
import { HISTORY_LINES } from '../data/savedLines';
import { DAY_SLOTS } from '../config/gameConfig';
import { INBOX_KEPT } from '../config/socialConfig';
import { BFF_CHECK_IN, BFF_STORY, REPLIES, TOPIC_REPLIES, type ReplyDef } from '../data/inboxLines';
import { REQUEST_RULES } from '../data/goals';
import { newId } from './helpers';
import { voice } from './personality';
import { addBond, ME, setFollow } from './social';
import { storyText } from '../data/characters';
import { chapterText } from '../data/story/chapters';
import { answerSpark, bookInvite } from './hangouts';
import { updateState } from './store';
import type { GameState, InboxMessage, MessageKind } from './types';

/** Picks one line by a fixed hash of a key (no random roll, so the game's seeded paths don't move). */
export function pickLine(lines: string[], key: string): string {
  if (!lines.length) return '';
  let h = 7;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return lines[h % lines.length];
}

/** Puts a message from someone into the Inbox. */
export function sendMessage(state: GameState, from: string, kind: MessageKind, lines: string[], ref?: string): GameState {
  const day = state.player.day;
  const slot = DAY_SLOTS[Math.min(state.day.slotIndex, DAY_SLOTS.length - 1)];
  const text = pickLine(lines, `${from}:${kind}:${day}`).replace('{name}', state.player.handle);
  const message: InboxMessage = { id: newId('msg'), day, slot, from, kind, text, ref };
  return { ...state, social: { ...state.social, inbox: [message, ...(state.social.inbox ?? [])].slice(0, INBOX_KEPT) } };
}

/** One thread per person, the newest thread first. */
export function threads(state: GameState): { from: string; messages: InboxMessage[]; unread: boolean; last: InboxMessage }[] {
  const by = new Map<string, InboxMessage[]>();
  for (const m of state.social.inbox ?? []) by.set(m.from, [m, ...(by.get(m.from) ?? [])]);
  return [...by.entries()].map(([from, messages]) => ({ from, messages, unread: messages.some((m) => !m.read), last: messages[messages.length - 1] }));
}

/** Threads with something unread (the Inbox tab's and the dock's count). */
export function unreadThreads(state: GameState): number {
  return threads(state).filter((t) => t.unread).length;
}

/** The reply choices for a message, or none once it is answered (or when it is not the newest in its thread). */
export function repliesFor(state: GameState, m: InboxMessage): ReplyDef[] {
  if (m.picked) return [];
  const newest = (state.social.inbox ?? []).find((x) => x.from === m.from);
  // A waiting request can always be answered, whatever they wrote after it (ADR-104); so can an invite and a story's message (ADR-119).
  if (newest?.id !== m.id && !['request', 'invite', 'story'].includes(m.kind)) return [];
  // A request that has gone (done, expired) needs no answer.
  if (m.kind === 'request' && state.progress.request?.id !== m.ref) return [];
  // An invite for a day that has passed needs no answer.
  if ((m.kind === 'invite' || m.kind === 'tutorialInvite') && Number(m.ref?.split('@')[1] ?? 0) < state.player.day) return [];
  return storyReplies(m) ?? TOPIC_REPLIES[topicOf(m)] ?? REPLIES[m.kind];
}

/** What a message from the Best Friend is about (ADR-112). Older saves don't say, so those are known by their words. */
/** A Character Story's message brings its own replies. */
const storyReplies = (m: InboxMessage): ReplyDef[] | undefined => (m.kind === 'story' ? (storyText(m.ref ?? '') ?? chapterText(m.ref ?? ''))?.replies : undefined);

function topicOf(m: InboxMessage): string {
  if (m.kind === 'bffCheckIn') return m.ref ?? Object.keys(BFF_CHECK_IN).find((k) => BFF_CHECK_IN[k].includes(m.text)) ?? (/\?\?/.test(m.text) ? 'tier' : '');
  if (m.kind === 'bffStory') return m.ref ?? BFF_STORY.flatMap((b) => ('topic' in b && b.text === m.text ? [b.topic] : []))[0] ?? '';
  return '';
}

/** The reply the player picked, also one from before a message had its own replies. */
export function pickedReply(m: InboxMessage): ReplyDef | undefined {
  return [...(storyReplies(m) ?? []), ...(TOPIC_REPLIES[topicOf(m)] ?? []), ...(REPLIES[m.kind] ?? [])].find((r) => r.id === m.picked);
}

/** Where someone answers in their own voice (ADR-090); the other kinds have answers that fit only them. */
const OWN_VOICE = new Set<MessageKind>(['collabYes', 'collabNo', 'hangoutNo', 'thanks']);
export function answersFor(m: InboxMessage, reply: ReplyDef): string[] {
  if (!OWN_VOICE.has(m.kind) || !reply.answers.length) return reply.answers;
  return voice(m.from, reply.bond < 0 ? 'hurt' : 'glad', reply.answers);
}

// ── Commands (no slot) ──

/** The player opened a thread: its messages are read. */
export function readThread(from: string): void {
  updateState((state) => {
    const inbox = state.social.inbox ?? [];
    if (!inbox.some((m) => m.from === from && !m.read)) return state;
    return { ...state, social: { ...state.social, inbox: inbox.map((m) => (m.from === from ? { ...m, read: true } : m)) } };
  });
}

/** Answer a message with one of its replies. */
export function replyToMessage(messageId: string, replyId: string): void {
  updateState((state) => {
    const m = (state.social.inbox ?? []).find((x) => x.id === messageId);
    const reply = m && repliesFor(state, m).find((r) => r.id === replyId);
    if (!m || !reply) return state;
    const answer = pickLine(answersFor(m, reply), `${m.id}:${reply.id}`);
    let next: GameState = { ...state, social: { ...state.social, inbox: (state.social.inbox ?? []).map((x) => (x.id === m.id ? { ...x, picked: reply.id, answer, read: true } : x)) } };
    if (reply.bond) next = addBond(next, m.from, reply.bond, fill(HISTORY_LINES.said, { reply: reply.label }));
    if (reply.flag && !next.flags.includes(reply.flag)) next = { ...next, flags: [...next.flags, reply.flag] };
    if (reply.refollow) next = setFollow(next, ME, m.from, true);
    // S4: an invite accepted is booked; a spark answered starts dating talk or stays friends.
    if (reply.book && m.ref) {
      const [spot, day] = m.ref.split('@');
      next = bookInvite(next, m.from, Number(day), spot);
    }
    if (reply.spark) next = answerSpark(next, m.from, reply.spark);
    if (reply.acceptRequest && m.ref && next.progress.request?.id === m.ref) next = { ...next, progress: { ...next.progress, requestAccepted: m.ref } };
    if (reply.declineRequest && m.ref && next.progress.request?.id === m.ref) {
      next = { ...next, progress: { ...next.progress, request: null, nextRequestDay: next.player.day + REQUEST_RULES.gapDays } };
    }
    return next;
  });
}
