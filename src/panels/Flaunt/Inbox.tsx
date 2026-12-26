// ─────────────────────────────────────────────────────────────
// CONVERSATION (M11 S3), opened from Flaunt's Inbox. One thread per
// person (the list is in FlauntApp); it shows their messages, the reply the player picked
// and their answer. The player answers by picking one of two or
// three replies (there is no text field: package boards 25–27).
// Replying uses no time.
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { useEffect, useRef, type ReactNode } from 'react';
import { useGameState } from '../../app/useGameState';
import { PersonPic } from '../../character/PersonPic';
import { NO_REPLY_NEEDED, REPLIES } from '../../data/inboxLines';
import { readThread, replyToMessage, repliesFor, threads } from '../../game/inbox';
import type { InboxMessage } from '../../game/types';
import { term } from '../../text/terms';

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
        const marker = `${tx('Day', 'Hari')} ${m.day} · ${term(m.slot)}`;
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
    <div className="replies" role="group" aria-label={tx('Reply', 'Balas')}>
      <p className="replies__label">{tx('Pick a reply', 'Pilih balasan')}</p>
      {choices.map((r) => (
        <button key={r.id} type="button" className="reply" data-tut="inbox.reply" onClick={() => replyToMessage(newest.id, r.id)}>{r.label}</button>
      ))}
    </div>
  );
}
