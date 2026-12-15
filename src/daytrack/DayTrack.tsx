// ─────────────────────────────────────────────────────────────
// DAY TRACK: the day at a glance, separate from the navigation.
// Each time slot as done / current / upcoming, tonight's
// moderation, waiting events, and the buttons: Next action, and
// Sleep (primary once the slots are spent).
//
// Desktop: a card beside the Studio. Phone: a compact bar above
// the dock, so it never covers the room (Bible 4.8).
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../app/useGameState';
import { Button } from '../components/Button';
import { DAY_SLOTS } from '../config/gameConfig';
import { formatMoney } from '../utils/format';
import { actionName } from '../data/actions';
import { goToSleep, restoreTonightsModeration, skipTonightsModeration } from '../game/commands';
import { NIGHT_INDEX, slotsLeft, livingCostPerSlot } from '../game/selectors';
import type { GameState } from '../game/types';
import './DayTrack.css';

type DayTrackProps = {
  onNextAction: () => void;
};

function describeSlot(state: GameState, index: number): { text: string; status: 'done' | 'current' | 'upcoming' } {
  const slot = DAY_SLOTS[index];
  const entry = state.day.log.find((e) => e.slots.includes(slot));
  if (entry) return { text: `${actionName(entry.actionId)} · ${entry.mode === 'auto' ? 'auto' : 'manual'}`, status: 'done' };
  const status = index === state.day.slotIndex ? 'current' : index < state.day.slotIndex ? 'done' : 'upcoming';
  if (index === NIGHT_INDEX && state.day.moderation === 'scheduled') return { text: 'Moderation (scheduled)', status };
  if (index === NIGHT_INDEX && state.day.moderation === 'skipped') return { text: 'Free (moderation skipped)', status };
  if (index === NIGHT_INDEX && state.day.moderation === 'staff' && status !== 'done') return { text: 'Free (moderator on duty)', status };
  if (status === 'done') return { text: 'Unused', status };
  return { text: status === 'current' ? 'Choose next action' : '—', status };
}

export function DayTrack({ onNextAction }: DayTrackProps) {
  const state = useGameState();
  const { day, eventQueue, specials, player } = state;
  const left = slotsLeft(state);
  const beforeNight = day.slotIndex < NIGHT_INDEX;
  const dayDone = left === 0;

  return (
    <aside className="day-track" aria-label="Today">
      <div className="day-track__head">
        <h2 className="day-track__title">Today</h2>
        <span className="small muted">{left} slot{left === 1 ? '' : 's'} left</span>
        {/* Phone only: compact slot pips */}
        <span className="day-track__pips" aria-hidden="true">
          {DAY_SLOTS.map((slot, i) => (
            <span key={slot} className={`day-track__pip ${i < day.slotIndex ? 'is-used' : ''} ${i === day.slotIndex ? 'is-current' : ''}`} />
          ))}
        </span>
      </div>

      <ol className="day-track__slots">
        {DAY_SLOTS.map((slot, index) => {
          const { text, status } = describeSlot(state, index);
          return (
            <li key={slot} className={`day-track__slot is-${status}`}>
              <span className="day-track__marker">{status === 'done' ? '✓' : status === 'current' ? '▶' : ''}</span>
              <span className="muted small">{slot}</span>
              <span className="small">{text}</span>
            </li>
          );
        })}
      </ol>

      <div className="day-track__extras">
        {beforeNight && day.moderation === 'scheduled' && (
          <button type="button" className="text-button small" onClick={skipTonightsModeration} title="Frees the Night slot. Risk: an event at the end of the day that can cost money or fans.">
            Skip moderation
          </button>
        )}
        {beforeNight && day.moderation === 'skipped' && (
          <button type="button" className="text-button small" onClick={restoreTonightsModeration}>
            Restore moderation
          </button>
        )}
        <p className="small muted" title="Basic living costs: taken as the day passes, one share per slot; they rise with your follower tier. Sleeping early still pays the full day.">
          Living costs {formatMoney(day.livingCosts)} of {formatMoney(DAY_SLOTS.length * livingCostPerSlot(state))} today
        </p>
        {player.debt.since !== null && (
          <p className="day-track__notice small" title="Day 0: a warning · day 3: followers start to leave · day 5: a lifeline · day 7: things get taken">
            In debt · day {player.day - player.debt.since}
          </p>
        )}
        {eventQueue.length > 0 && <p className="day-track__notice small">{eventQueue.length} event{eventQueue.length > 1 ? 's' : ''} waiting</p>}
        {specials.length > 0 && <p className="day-track__notice small">Special action available</p>}
      </div>

      <div className="day-track__buttons">
        <Button onClick={onNextAction} disabled={dayDone} variant={dayDone ? 'secondary' : 'primary'}>
          Next action
        </Button>
        <Button onClick={goToSleep} variant={dayDone ? 'primary' : 'secondary'}>
          Sleep
        </Button>
      </div>
    </aside>
  );
}
