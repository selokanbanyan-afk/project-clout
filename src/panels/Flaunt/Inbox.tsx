// ─────────────────────────────────────────────────────────────
// INBOX (M11 S3): Flaunt's fifth tab. One thread per person; a
// conversation shows their messages, the reply the player picked
// and their answer. The player answers by picking one of two or
// three replies (there is no text field: package boards 25–27).
// Replying uses no time.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, type ReactNode } from 'react';
import { useGameState } from '../../app/useGameState';
import { PersonPic } from '../../character/PersonPic';
import { findCreator } from '../../data/creators';
import { NO_REPLY_NEEDED, REPLIES } from '../../data/inboxLines';
import { readThread, replyToMessage, repliesFor, threads } from '../../game/inbox';
import type { InboxMessage } from '../../game/types';

/** The thread list. */
export function Inbox({ onOpenThread }: { onOpenThread: (from: string) => void }) {
  const state = useGameState();
  const list = threads(state);
  if (!list.length) {
    return (
      <div className="empty">
        <h3>No messages yet</h3>
        <p>Creators write to you here: answers to collabs, requests, and how they feel about you.</p>
      </div>
    );
  }
  return (
    <>
      <ul className="card threads" style={{ margin: 12 }}>
        {list.map((t) => {
          const c = findCreator(t.from);
          const last = t.last.answer ?? t.last.text;
          return (
            <li key={t.from}>
              <button type="button" className={`thread ${t.unread ? 'is-unread' : ''}`} onClick={() => onOpenThread(t.from)}>
                <PersonPic id={t.from} />
                <span className="thread__main">
                  <span className="handle">{c?.handle ?? t.from}</span>
                  <span className="thread__last">{last}</span>
                </span>
                <span className="thread__end">
                  <span>Day {t.last.day}</span>
                  {t.unread && <span className="unread-dot" aria-label="Unread" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="search-note" style={{ padding: '0 16px' }}>Creators write to you here. You answer by picking a reply.</p>
    </>
  );
}

/** One conversation (the body). Opening it marks it read. */
export function Conversation({ from }: { from: string }) {
  const state = useGameState();
  const end = useRef<HTMLDivElement>(null);
  const messages = threads(state).find((t) => t.from === from)?.messages ?? [];
  const newest = messages[messages.length - 1];

  useEffect(() => { readThread(from); }, [from, messages.length]);
  // The view opens at the latest message, and follows a new answer.
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [messages.length, newest?.picked]);

  let lastMarker = '';
  return (
    <div className="convo">
      {messages.map((m) => {
        const marker = `Day ${m.day} · ${m.slot}`;
        const day = marker !== lastMarker ? <span className="convo__day">{marker}</span> : null;
        lastMarker = marker;
        return (
          <MessageView key={m.id} m={m} day={day} />
        );
      })}
      {newest?.picked && <p className="msg-note">{NO_REPLY_NEEDED}</p>}
      <div ref={end} />
    </div>
  );
}

function MessageView({ m, day }: { m: InboxMessage; day: ReactNode }) {
  return (
    <>
      {day}
      <div className="msg"><PersonPic id={m.from} /><p className="bubble bubble--them">{m.text}</p></div>
      {m.picked && <div className="msg msg--me"><p className="bubble bubble--me">{replyLabel(m)}</p></div>}
      {m.answer && <div className="msg"><PersonPic id={m.from} /><p className="bubble bubble--them">{m.answer}</p></div>}
    </>
  );
}

/** The label of the reply the player picked (the id itself if the data no longer has it). */
function replyLabel(m: InboxMessage): string {
  return REPLY_LABELS[m.kind]?.[m.picked ?? ''] ?? m.picked ?? '';
}

const REPLY_LABELS = Object.fromEntries(Object.entries(REPLIES).map(([k, rs]) => [k, Object.fromEntries(rs.map((r) => [r.id, r.label]))])) as Record<string, Record<string, string>>;

/** The reply choices, fixed under the conversation (only for the newest unanswered message). */
export function Replies({ from }: { from: string }) {
  const state = useGameState();
  const newest = threads(state).find((t) => t.from === from)?.last;
  const choices = newest ? repliesFor(state, newest) : [];
  if (!newest || !choices.length) return null;
  return (
    <div className="replies" role="group" aria-label="Reply">
      <p className="replies__label">Pick a reply</p>
      {choices.map((r) => (
        <button key={r.id} type="button" className="reply" onClick={() => replyToMessage(newest.id, r.id)}>{r.label}</button>
      ))}
    </div>
  );
}
