// ─────────────────────────────────────────────────────────────
// HANGOUTS (M11 S4): spend time with someone. Pick a person, then a
// spot. One button with fixed effects (R1): the cost, the slots, the
// bond it adds and the Burnout it cools, shown up front. Dates appear
// once there is a spark (or with your partner). People can say no:
// the odds are words, never percentages, as in the relationship panel.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { PersonPic } from '../../character/PersonPic';
import { Chip, LockOverlay, Stat } from '../../components/Bits';
import { askConfirm } from '../../components/ConfirmDialog';
import { findCreator } from '../../data/creators';
import { HANGOUT_SPOTS } from '../../data/hangouts';
import { ROMANCE } from '../../config/socialConfig';
import { ODDS_LINES, ODDS_WORDS } from '../../data/socialLines';
import { askHangout } from '../../game/commands';
import { bookedWith, canDate, hangoutDecline, hangoutPeople, isPartner, spotState } from '../../game/hangouts';
import { getHeatBand, slotsLeft } from '../../game/selectors';
import { bondLevel, bondScore, roleOf } from '../../game/social';
import { formatMoney } from '../../utils/format';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

export function HangoutsTab({ onCommitted, initialPerson }: { onCommitted: () => void; initialPerson?: string }) {
  const state = useGameState();
  const people = hangoutPeople(state);
  const [who, setWho] = useState<string>(initialPerson && people.includes(initialPerson) ? initialPerson : people[0]);
  const [asDate, setAsDate] = useState(false);
  const dating = canDate(state, who);
  const date = asDate && dating;
  const decline = hangoutDecline(state, who);
  const odds = decline <= ODDS_LINES.yes ? 'yes' : decline >= ODDS_LINES.no ? 'no' : 'maybe';
  const oddsWords = `${ODDS_WORDS[odds]}${odds === 'no' && getHeatBand(state.player) === 'Danger' ? tx(': your Heat', ': Heat-mu') : ''}`;

  return (
    <div className="hang">
      <div className="hang-people" role="listbox" aria-label={tx('Who', 'Siapa')}>
        {people.map((id) => {
          const c = findCreator(id);
          const tag = roleOf(state, id) === 'bestFriend' ? tx('Best friend', 'Sahabat') : isPartner(state, id) ? tx('Partner', 'Pacar') : term(bondLevel(bondScore(state, id)));
          return (
            <button key={id} type="button" role="option" aria-selected={who === id} className={`hang-person ${who === id ? 'is-on' : ''}`} data-tut={bookedWith(state, id) ? 'action.hangout.booked' : undefined} onClick={() => { setWho(id); setAsDate(false); }}>
              <PersonPic id={id} />
              <span className="hang-person__name">{c?.handle ?? id}</span>
              <span className="small muted">{bookedWith(state, id) ? tx('Booked today', 'Janjian hari ini') : tag}</span>
            </button>
          );
        })}
      </div>

      <div className="hang-bar">
        {dating ? (
          <div className="seg" role="tablist" aria-label={tx('Kind', 'Jenis')}>
            <button type="button" role="tab" aria-selected={!date} className={!date ? 'is-on' : ''} onClick={() => setAsDate(false)}>{tx('Hang out', 'Nongkrong')}</button>
            <button type="button" role="tab" aria-selected={date} className={date ? 'is-on' : ''} onClick={() => setAsDate(true)}>{tx('Date 💞', 'Kencan 💞')}</button>
          </div>
        ) : <span />}
        <Chip tone={odds === 'no' ? 'warn' : 'plain'}>{oddsWords}</Chip>
      </div>

      <div className="job-grid">
        {HANGOUT_SPOTS.filter((s) => (date ? s.date : !s.dateOnly)).map((spot) => {
          const can = spotState(state, who, spot, date);
          // A long hangout can run into the Night that tonight's moderation needs: allowed, but warned.
          const usesNight = can.ok && spot.slots > slotsLeft(state);
          const go = () => { onCommitted(); askHangout(who, spot.id, date); };
          return (
            <button
              key={spot.id}
              type="button"
              className="job-card lockable"
              disabled={!can.ok}
              onClick={() => {
                if (!can.ok) return;
                if (!usesNight) { go(); return; }
                askConfirm({
                  title: tx(`${spot.name} runs into the night`, `${spot.name} sampai malam`),
                  body: <>{tx('It takes your Night slot, so you', 'Slot Malam-mu terpakai, jadi kamu')} <strong>{tx('can\'t moderate comments tonight', 'tidak bisa moderasi komentar malam ini')}</strong>.</>,
                  confirm: date ? tx('Go on the date', 'Berangkat kencan') : tx('Hang out anyway', 'Tetap berangkat'),
                  keep: tx('Not now', 'Nanti dulu'),
                  onConfirm: go,
                });
              }}
              title={can.ok ? `${date ? tx('Date', 'Kencan') : tx('Hang out', 'Nongkrong')}: ${spot.name}${usesNight ? tx(' · takes your Night: no moderation', ' · makan slot Malam: tanpa moderasi') : ''}` : can.why}
            >
              <strong>{spot.name}</strong>
              <span className="job-card__pay">{spot.cost ? formatMoney(spot.cost) : tx('Free', 'Gratis')}</span>
              <span className="job-card__meta">
                <Stat icon="slot" value={spot.slots} label={tx('Slots', 'Slot')} tone="muted" />
                <Stat icon="bond" value={`+${Math.round(spot.bond * (date ? ROMANCE.dateBond : 1))}`} label={tx('Bond', 'Kedekatan')} tone="good" />
                <Stat icon="heat" value={`▼${-spot.burnout}`} label={tx('Burnout goes down', 'Burnout turun')} tone="good" />
              </span>
              {usesNight && <Chip tone="warn">{tx('Takes tonight · no moderation', 'Sampai malam · tanpa moderasi')}</Chip>}
              {!can.ok && <LockOverlay why={can.why} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
