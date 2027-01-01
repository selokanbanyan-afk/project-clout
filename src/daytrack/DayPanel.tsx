// ─────────────────────────────────────────────────────────────
// SIDE COLUMN (v0.6, ADR-027): the Today card and, under it, the
// notification cards. It sits to the right of the Studio on wide
// screens; styles/e2.css and e2-build.css arrange it for each size.
//
// Today card: the boards' list stepper (four slots, one primary).
// The primary changes when the answer to "what now?" does:
//   a slot is free      → Next action (opens the Action list)
//   the night slot      → Moderate comments · Auto-moderate · Skip tonight
//   every slot used     → Sleep
// tx('Sleep early', 'Tidur lebih awal') is a text link until the day is done. Skipping moderation
// before the night stays in Action → Moderation.
//
// The notification cards come from TodayNotes.tsx. On phones they are not
// here but behind the Today button in the Studio (ADR-115).
//
// Presentation only: every button calls the command the day track called.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../app/useGameState';
import { Button } from '../components/Button';
import { askConfirm } from '../components/ConfirmDialog';
import { FavourWindow } from '../components/FavourCard';
import { Icon, type IconName } from '../components/Icon';
import { DAY_SLOTS } from '../config/gameConfig';
import { actionName } from '../data/actions';
import { jobTitle } from '../data/jobGrades';
import { commentsToModerate, goToSleep, moderateAutomatically, moderateManually, skipTonightsModeration } from '../game/commands';
import { coverFriend } from '../game/favours';
import '../components/SlotChips.css';
import { SLOT_MOODS } from '../data/slots';
import { slotsMatter } from '../game/slots';
import { NIGHT_INDEX, getTier, slotsLeft } from '../game/selectors';
import type { GameState } from '../game/types';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { tx } from '../text/language';
import { term } from '../text/terms';

type Status = 'done' | 'now' | '';

const SLOT_ICON: IconName[] = ['morning', 'afternoon', 'evening', 'night'];

function slotView(state: GameState, index: number): { note: string; status: Status } {
  const slot = DAY_SLOTS[index];
  const entry = state.day.log.find((e) => e.slots.includes(slot));
  if (entry) return { note: jobTitle(entry.actionId, getTier(state.player), actionName(entry.actionId)), status: 'done' };
  const taken = state.day.takenBy?.[slot];
  if (taken) return { note: taken, status: 'done' };
  const current = index === state.day.slotIndex;
  const past = index < state.day.slotIndex;
  if (index === NIGHT_INDEX) {
    if (state.day.moderation === 'done') return { note: tx('Moderated', 'Dimoderasi'), status: 'done' };
    if (current) return { note: '', status: 'now' };
    if (past) return { note: tx('Unused', 'Terlewat'), status: 'done' };
    return { note: state.day.moderation === 'scheduled' ? tx('Moderation', 'Moderasi') : state.day.moderation === 'staff' ? tx('Moderator', 'Moderator') : state.day.moderation === 'friend' ? coverFriend(state).name : tx('Free', 'Bebas'), status: '' };
  }
  if (current) return { note: '', status: 'now' };
  return past ? { note: tx('Unused', 'Terlewat'), status: 'done' } : { note: tx('Free', 'Bebas'), status: '' };
}

/** Ending the day with slots left can't be undone, so it asks first. */
function sleepEarly(left: number) {
  askConfirm({
    title: tx('End the day now?', 'Akhiri hari sekarang?'),
    body: tx(`You still have ${left} free slot${left > 1 ? 's' : ''}. Tonight's living costs stay the same.`, `Masih ada ${left} slot kosong. Biaya hidup malam ini tetap sama.`),
    confirm: tx('Sleep', 'Tidur'), keep: tx('Keep playing', 'Lanjut main'), onConfirm: goToSleep,
  });
}

/**
 * v0.9: the slots used since the last card closed ring once, and the primary button pulses once,
 * when the player is back in the Studio (not under the result card). A new day starts quiet.
 */
function useJustDone(state: GameState): { done: Set<number>; pulse: boolean } {
  const idle = state.flow.phase === 'idle';
  const doneNow = DAY_SLOTS.map((_, i) => slotView(state, i).status === 'done');
  const seen = useRef<{ day: number; done: boolean[] }>({ day: state.player.day, done: doneNow });
  const [fresh, setFresh] = useState<Set<number>>(new Set());
  const key = doneNow.map(Number).join('');
  useEffect(() => {
    if (!idle) return;
    const before = seen.current;
    seen.current = { day: state.player.day, done: doneNow };
    if (before.day !== state.player.day) return;
    const added = new Set(doneNow.flatMap((d, i) => (d && !before.done[i] ? [i] : [])));
    if (!added.size) return;
    setFresh(added);
    const timer = window.setTimeout(() => setFresh(new Set()), 900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idle, key, state.player.day]);
  return { done: fresh, pulse: fresh.size > 0 };
}

export function DayPanel({ onNextAction, notes }: { onNextAction: () => void; /** The notification cards (TodayNotes.tsx). */ notes: ReactNode }) {
  const state = useGameState();
  const { day, player } = state;
  const left = slotsLeft(state);
  // The night slot with moderation still to do (slotsLeft does not count it as a free slot).
  const nightModeration = day.slotIndex === NIGHT_INDEX && day.moderation === 'scheduled';
  const tonight = coverFriend(state);
  const [asking, setAsking] = useState(false);
  const dayDone = left === 0 && !nightModeration;
  const current = DAY_SLOTS[day.slotIndex];
  const just = useJustDone(state);
  return (
    <>
    {asking && <FavourWindow id={tonight.id} onClose={() => setAsking(false)} />}
    <aside className="side" aria-label={tx('Today and notifications', 'Hari ini dan notifikasi')}>
      <section className={`day win ${nightModeration ? 'n2' : ''}`} aria-label={tx('Today', 'Hari ini')}>
        <div className="wb">
          <div className="dayh">
            <b>{dayDone ? tx(`Day ${player.day} done`, `Hari ${player.day} selesai`) : tx('Today', 'Hari ini')}</b>
            <span className="mu">{dayDone ? tx('All slots used', 'Semua slot terpakai') : `${tx('Day', 'Hari')} ${player.day}`}</span>
            <span className="ph">{dayDone ? tx(`Day ${player.day} done`, `Hari ${player.day} selesai`) : `${tx('Day', 'Hari')} ${player.day} · ${term(current)}`}</span>
          </div>

          <ol className="slots" aria-label={tx('Today\'s slots', 'Slot hari ini')}>
            {DAY_SLOTS.map((slot, index) => {
              const { note, status } = slotView(state, index);
              // ADR-087: a free slot shows what it is good at.
              const mood = slotsMatter(state) && status !== 'done' && !(index === NIGHT_INDEX && day.moderation === 'scheduled') ? SLOT_MOODS[slot] : undefined;
              return (
                <li key={slot} className={`slot ${status} ${just.done.has(index) ? 'just-done' : ''}`} aria-current={status === 'now' ? 'step' : undefined} title={`${term(slot)}${mood ? `: ${mood.does}${note && index === NIGHT_INDEX && day.moderation !== 'skipped' ? ` · ${note}` : ''}` : note ? `: ${note}` : ''}`}>
                  <span className="dot" />
                  <Icon name={SLOT_ICON[index]} size={16} />
                  <span className="nm">{term(slot)}</span>
                  <span className="tx">{mood ? <span className="slot__mood"><Icon name={mood.icon} size={16} />{mood.name}</span> : note}</span>
                </li>
              );
            })}
          </ol>

          <div className={`acts ${just.pulse ? 'is-pulse' : ''}`}>
            {dayDone ? (
              <Button onClick={goToSleep} sub={tx(`End day ${player.day} · see how it went`, `Akhiri hari ${player.day} · lihat rekapnya`)}>{tx('Sleep', 'Tidur')}</Button>
            ) : nightModeration ? (
              <>
                <Button tut="day.moderate" onClick={commentsToModerate(state).length ? moderateManually : moderateAutomatically} sub={tx('Night slot', 'Slot malam')}>{tx('Moderate comments', 'Moderasi komentar')}</Button>
                <span className="sec2"><Button variant="secondary" onClick={moderateAutomatically} sub={tx('Reduced rewards', 'Hasil berkurang')}>{tx('Auto-moderate', 'Moderasi otomatis')}</Button></span>
                <span className="row2"><Button variant="tertiary" onClick={skipTonightsModeration} title={tx('Frees your Night slot.', 'Slot Malam jadi bebas.')}>{tx('Skip tonight', 'Lewati malam ini')}</Button>{(tonight.favour.ready || state.tutorial.step === 'done') && <Button variant="tertiary" disabled={!tonight.favour.ready} onClick={() => setAsking(true)} title={tonight.favour.why ?? tx('Frees your Night slot.', 'Slot Malam jadi bebas.')}>{tonight.favour.ready ? tx(`Ask ${tonight.name}`, `Minta tolong ${tonight.name}`) : <><Icon name="lock" size={16} /> {tonight.name} · {tonight.favour.why}</>}</Button>}</span>
              </>
            ) : (
              <>
                <Button onClick={onNextAction} sub={tx(`${current} slot`, `Slot ${term(current).toLowerCase()}`)}>{tx('Next action', 'Aksi berikutnya')}</Button>
                <span className="row2"><Button variant="tertiary" onClick={() => sleepEarly(left)} title={tx('Ends the day now. You still pay the full day\'s living costs.', 'Mengakhiri hari sekarang. Biaya hidup sehari tetap dibayar penuh.')}>{tx('Sleep early', 'Tidur lebih awal')}</Button></span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* A phone has no room for them: there they are behind the Today button in the Studio (ADR-115). */}
      <div className="notes" aria-label={tx('Notifications', 'Notifikasi')}>{notes}</div>
    </aside>
    </>
  );
}
