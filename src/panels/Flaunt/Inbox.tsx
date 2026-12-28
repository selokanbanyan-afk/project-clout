// ─────────────────────────────────────────────────────────────
// CONVERSATION (M11 S3), opened from Flaunt's Inbox. One thread per
// person (the list is in FlauntApp); it shows their messages, the reply the player picked
// and their answer. The player answers by picking one of two or
// three replies (there is no text field: package boards 25–27).
// Replying uses no time.
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useGameState } from '../../app/useGameState';
import { PersonPic } from '../../character/PersonPic';
import { REPLIES } from '../../data/inboxLines';
import { readThread, replyToMessage, repliesFor, threads } from '../../game/inbox';
import { inviteStatus, openQuest, questTask, requestStatus, type QuestStatus } from '../../game/quests';
import { REQUESTS } from '../../data/goals';
import { Icon } from '../../components/Icon';
import { formatMoney } from '../../utils/format';
import type { GameState, InboxMessage } from '../../game/types';
import { term } from '../../text/terms';

// ── Typing (v0.9, ADR-104): a new message doesn't just appear. Dots first, for about as long as it takes to write it;
// a tap shows it at once. The reply buttons wait until they are done.

const TYPING_MS = { least: 700, letter: 16, most: 1_700 };
let typing = false;
const typingHeard = new Set<() => void>();
function setTyping(now: boolean) { if (now === typing) return; typing = now; typingHeard.forEach((f) => f()); }
const useTyping = () => useSyncExternalStore((f) => { typingHeard.add(f); return () => typingHeard.delete(f); }, () => typing);

/** What they wrote, piece by piece: a message, and the answer to the player's reply. */
const theirs = (messages: InboxMessage[]) => messages.flatMap((m) => [{ key: `${m.id}:say`, text: m.text, read: m.read }, ...(m.answer ? [{ key: `${m.id}:answer`, text: m.answer, read: true }] : [])]);
const still = () => document.documentElement.dataset.motion === 'off';

/** One conversation (the body). Opening it marks it read. */
export function Conversation({ from }: { from: string }) {
  const state = useGameState();
  const end = useRef<HTMLDivElement>(null);
  const messages = threads(state).find((t) => t.from === from)?.messages ?? [];
  const said = theirs(messages);
  const known = useRef<Set<string> | null>(null);
  // Not shown yet: what was unread when the conversation was opened, and whatever comes while it is open.
  const [waiting, setWaiting] = useState<string[]>(() => (still() ? [] : said.filter((x) => !x.read).map((x) => x.key)));
  const keys = said.map((x) => x.key).join();
  useLayoutEffect(() => {
    const fresh = known.current ? said.filter((x) => !known.current!.has(x.key)).map((x) => x.key) : [];
    known.current = new Set(said.map((x) => x.key));
    if (fresh.length && !still()) setWaiting((w) => [...w, ...fresh]);
  }, [keys]);
  const now = waiting[0];
  useLayoutEffect(() => { setTyping(Boolean(now)); return () => setTyping(false); }, [now]);
  useEffect(() => {
    if (!now) return;
    const text = said.find((x) => x.key === now)?.text ?? '';
    const t = setTimeout(() => setWaiting((w) => w.slice(1)), Math.min(TYPING_MS.most, TYPING_MS.least + text.length * TYPING_MS.letter));
    return () => clearTimeout(t);
  }, [now]);

  useEffect(() => { readThread(from); }, [from, messages.length]);
  // The view opens at the latest message, and follows a new answer.
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [messages.length, waiting.length]);

  let lastMarker = '';
  return (
    <div className="convo" onClick={() => setWaiting([])}>
      {messages.map((m) => {
        const say = `${m.id}:say`;
        if (waiting.includes(say) && say !== now) return null;
        const marker = `${tx('Day', 'Hari')} ${m.day} · ${term(m.slot)}`;
        const day = marker !== lastMarker ? <span className="convo__day">{marker}</span> : null;
        lastMarker = marker;
        return <MessageView key={m.id} m={m} day={day} typing={now} hidden={waiting} />;
      })}
      <div ref={end} />
    </div>
  );
}

function Dots({ from }: { from: string }) {
  return <div className="msg"><PersonPic id={from} /><p className="bubble bubble--them typing" role="status" aria-label={tx('Typing', 'Sedang mengetik')}><i /><i /><i /></p></div>;
}

function MessageView({ m, day, typing: now, hidden }: { m: InboxMessage; day: ReactNode; typing?: string; hidden: string[] }) {
  const answer = `${m.id}:answer`;
  if (now === `${m.id}:say`) return <>{day}<Dots from={m.from} /></>;
  return (
    <>
      {day}
      <div className="msg"><PersonPic id={m.from} /><p className="bubble bubble--them">{m.text}</p></div>
      {m.picked && <div className="msg msg--me"><p className="bubble bubble--me">{replyLabel(m)}</p></div>}
      {m.answer && (now === answer ? <Dots from={m.from} /> : !hidden.includes(answer) && <div className="msg"><PersonPic id={m.from} /><p className="bubble bubble--them">{m.answer}</p></div>)}
      {!hidden.includes(answer) && <QuestCard m={m} />}
    </>
  );
}

const STATUS: Record<QuestStatus, { icon: 'trophy' | 'check' | 'close' | 'star'; label: string }> = {
  asked: { icon: 'trophy', label: tx('New request', 'Permintaan baru') },
  accepted: { icon: 'check', label: tx('Request accepted', 'Permintaan diterima') },
  declined: { icon: 'close', label: tx('Request declined', 'Permintaan ditolak') },
  done: { icon: 'star', label: tx('Quest done', 'Quest selesai') },
  missed: { icon: 'close', label: tx('Out of time', 'Waktunya habis') },
};

/** What a request or an invite asks for, what it gives and where it stands (ADR-104). */
function QuestCard({ m }: { m: InboxMessage }) {
  const state = useGameState();
  const card = questCard(state, m);
  if (!card) return null;
  const s = STATUS[card.status];
  return (
    <div className={`quest is-${card.status}`}>
      <span className="quest__top"><Icon name={s.icon} size={16} />{card.label ?? s.label}</span>
      <strong>{card.task}</strong>
      {card.line && <span className="small">{card.line}</span>}
    </div>
  );
}

function questCard(state: GameState, m: InboxMessage): { status: QuestStatus; label?: string; task: string; line?: string } | null {
  const invite = inviteStatus(state, m);
  if (invite) {
    const label = { asked: tx('Invite', 'Undangan'), accepted: tx('Hangout booked', 'Janjian jadi'), declined: tx('Invite declined', 'Undangan ditolak'), done: tx('Hangout day passed', 'Harinya sudah lewat'), missed: tx('Invite expired', 'Undangan kedaluwarsa') }[invite.status];
    return { status: invite.status, label, task: `${invite.spot} · ${tx('day', 'hari')} ${invite.day}`, line: invite.status === 'accepted' ? tx('Go to Action → Hangouts on that day. Beside the Studio you get a reminder.', 'Buka Action → Nongkrong di hari itu. Nanti ada pengingat di samping Studio.') : undefined };
  }
  const status = requestStatus(state, m);
  const request = status && REQUESTS.find((r) => r.id === m.ref);
  if (!status || !request) return null;
  const live = openQuest(state);
  const mine = live?.request.id === request.id ? live : undefined;
  const line = status === 'asked' && mine ? tx(`Pays ${formatMoney(mine.pay)}. Do it by day ${mine.until}.`, `Bayarannya ${formatMoney(mine.pay)}. Paling lambat hari ${mine.until}.`)
    : status === 'accepted' && mine ? tx(`It's in your Goals now. Do it by day ${mine.until} to get ${formatMoney(mine.pay)}.`, `Sekarang ada di Target-mu. Selesaikan sebelum hari ${mine.until} habis, dapat ${formatMoney(mine.pay)}.`) : undefined;
  return { status, task: questTask(request), line };
}

/** The label of the reply the player picked (the id itself if the data no longer has it). */
function replyLabel(m: InboxMessage): string {
  return REPLY_LABELS[m.kind]?.[m.picked ?? ''] ?? m.picked ?? '';
}
const REPLY_LABELS = Object.fromEntries(Object.entries(REPLIES).map(([k, rs]) => [k, Object.fromEntries(rs.map((r) => [r.id, r.label]))])) as Record<string, Record<string, string>>;

/** The reply choices, fixed under the conversation, for the newest message that waits for an answer. */
export function Replies({ from }: { from: string }) {
  const state = useGameState();
  const busy = useTyping();
  const open = threads(state).find((t) => t.from === from)?.messages.filter((m) => repliesFor(state, m).length) ?? [];
  const waits = open[open.length - 1];
  if (!waits || busy) return null;
  const asks = waits.kind === 'request' || waits.kind === 'invite' || waits.kind === 'tutorialInvite';
  return (
    <div className="replies" role="group" aria-label={tx('Reply', 'Balas')}>
      <p className="replies__label">{waits.kind === 'request' ? tx('Will you do it?', 'Mau kamu lakukan?') : asks ? tx('Will you go?', 'Mau ikut?') : tx('Pick a reply', 'Pilih balasan')}</p>
      {repliesFor(state, waits).map((r) => {
        const yes = r.acceptRequest || r.book;
        return (
          <button key={r.id} type="button" className={`reply ${asks ? (yes ? 'is-yes' : 'is-no') : ''}`} data-tut="inbox.reply" onClick={() => replyToMessage(waits.id, r.id)}>
            {asks && <Icon name={yes ? 'check' : 'close'} size={16} />}
            <span>{asks && <b>{yes ? tx('Accept', 'Terima') : tx('Decline', 'Tolak')}: </b>}{r.label}</span>
          </button>
        );
      })}
    </div>
  );
}
