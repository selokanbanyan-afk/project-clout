// ─────────────────────────────────────────────────────────────
// QUESTS (v0.9, ADR-104): a creator's request, from the Inbox to the
// reward. The message itself shows where it stands:
//
//   asked      they asked; Accept or Decline
//   accepted   it is a quest: in Goals and beside the Studio, with its last day
//   declined · done · missed   how it ended
//
// The rules (who asks, what counts, the pay) stay in game/progress.ts and
// data/goals.ts. A request done before it was answered still counts.
// ─────────────────────────────────────────────────────────────

import { findAction } from '../data/actions';
import { REPLIES } from '../data/inboxLines';
import { REQUESTS, type Request } from '../data/goals';
import { findLocation, type LocationId } from '../data/locations';
import { findSpot } from '../data/hangouts';
import { tx } from '../text/language';
import { term } from '../text/terms';
import type { GameState, InboxMessage } from './types';

export type QuestStatus = 'asked' | 'accepted' | 'declined' | 'done' | 'missed';

/** What they want, in one plain line: "Make a post at the park · Wholesome". */
export function questTask(r: Request): string {
  const n = r.need;
  if (n.job) return tx(`Work one shift: ${findAction(n.job)?.def.name ?? n.job}`, `Kerja satu shift: ${findAction(n.job)?.def.name ?? n.job}`);
  const bits = [
    n.location && tx(`at: ${findLocation(n.location as LocationId).name}`, `di: ${findLocation(n.location as LocationId).name}`),
    n.tone && tx(`vibe: ${term(n.tone)}`, `nada: ${term(n.tone)}`),
    n.style && tx(`outfit style: ${term(n.style)}`, `gaya outfit: ${term(n.style)}`),
    n.stars && tx(`${n.stars} stars in the mini-game`, `${n.stars} bintang di mini-game`),
  ].filter(Boolean);
  return [n.content ? tx(`Post: ${findAction(n.content)?.def.name}`, `Posting: ${findAction(n.content)?.def.name}`) : tx('Make any post', 'Bikin post apa saja'), ...bits].join(' · ');
}

/** The quest the player said yes to and hasn't finished. */
export function openQuest(state: GameState): { request: Request; until: number; pay: number; accepted: boolean } | undefined {
  const live = state.progress.request;
  const request = live && REQUESTS.find((r) => r.id === live.id);
  return live && request ? { request, until: live.until, pay: live.pay, accepted: state.progress.requestAccepted === live.id } : undefined;
}

/** Where a request message stands; undefined = an old message nothing is known about. */
export function requestStatus(state: GameState, m: InboxMessage): QuestStatus | undefined {
  if (m.kind !== 'request') return undefined;
  if (m.quest) return m.quest;
  if (m.picked === 'cantNow') return 'declined';
  const live = state.progress.request?.id === m.ref;
  if (!live) return undefined;
  return m.picked ? 'accepted' : 'asked';
}

/** An invite: asked, booked or turned down. */
export function inviteStatus(state: GameState, m: InboxMessage): { status: QuestStatus; day: number; spot: string } | undefined {
  if ((m.kind !== 'invite' && m.kind !== 'tutorialInvite') || !m.ref) return undefined;
  const [spot, day] = m.ref.split('@');
  const booked = Boolean(m.picked && REPLIES[m.kind].find((r) => r.id === m.picked)?.book);
  const past = Number(day) < state.player.day;
  return { status: booked ? (past ? 'done' : 'accepted') : m.picked ? 'declined' : past ? 'missed' : 'asked', day: Number(day), spot: findSpot(spot)?.name ?? spot };
}

/** The request ended: its message says how. */
export function closeQuest(state: GameState, id: string, quest: 'done' | 'missed'): GameState {
  const inbox = state.social.inbox ?? [];
  const at = inbox.findIndex((m) => m.kind === 'request' && m.ref === id && !m.quest);
  if (at < 0) return state;
  return { ...state, social: { ...state.social, inbox: inbox.map((m, i) => (i === at ? { ...m, quest } : m)) } };
}
