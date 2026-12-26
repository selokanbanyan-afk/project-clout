// ─────────────────────────────────────────────────────────────
// SPECIAL ACTIONS (SD 1.7): opened by events, use slots, always a
// mini-game (Manual only). Locked ones stay visible, greyed, with
// what opens them on hover.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { NICHES, nicheLabel } from '../../data/niches';
import { REBRAND } from '../../config/contentConfig';
import { formatCompact } from '../../utils/format';
import { DEFAULT_OPTIONS } from '../../game/commands';
import { rivalFor } from '../../game/feed';
import type { GameState } from '../../game/types';
import { Icon } from '../../components/Icon';
import { NICHE_ICON, SPECIAL_ICON } from './actionIcons';
import './shoot.css';
import { useFirstTime } from '../../components/FirstTime';
import { ActionButtons } from '../../components/ActionButtons';
import { LockOverlay, Stat } from '../../components/Bits';
import { SPECIALS } from '../../data/actions';
import { startAction } from '../../game/commands';
import { askConfirm } from '../../components/ConfirmDialog';
import { slotsLeft } from '../../game/selectors';
import { tx } from '../../text/language';

/** Expansion and Rebrand need a niche chosen first (Milestone 6). */
function nicheOptions(state: GameState, id: string): string[] {
  if (id === 'expansion') return NICHES.map((n) => n.id).filter((n) => n !== state.player.niche);
  if (id === 'rebrand-reveal') return NICHES.map((n) => n.id).filter((n) => n !== state.player.niche);
  return [];
}

export function SpecialTab({ onCommitted }: { onCommitted: () => void }) {
  const state = useGameState();
  const [choice, setChoice] = useState<Record<string, string>>({});
  const open = SPECIALS.filter((s) => state.specials.includes(s.id));
  useFirstTime(open.length > 0 && 'special');
  const locked = SPECIALS.filter((s) => !state.specials.includes(s.id));
  const slotsOf = (n: number) => (n === 4 ? tx('Day', 'Sehari') : n);

  return (
    <>
      {open.map((s) => (
        <div key={s.id} className="reward" data-tut="special.card">
          <span className="row" style={{ justifyContent: 'space-between' }}>
            <strong className="special-name"><Icon name={SPECIAL_ICON[s.id] ?? 'star'} size={32} />{s.name}</strong>
            <Stat icon="slot" value={slotsOf(s.slots)} label={tx('Slots', 'Slot')} tone="muted" />
          </span>
          {s.id === 'duel' && state.weekly.duel && <span className="small muted">{tx(`This week: score ${state.weekly.duel.target} or more to beat ${rivalFor(state).handle}.`, `Minggu ini: capai ${state.weekly.duel.target} atau lebih untuk mengalahkan ${rivalFor(state).handle}.`)}</span>}
          {nicheOptions(state, s.id).length > 0 && (
            <div className="pick-tiles" role="radiogroup" aria-label={s.id === 'expansion' ? tx('Second niche', 'Niche kedua') : tx('Rebrand to', 'Rebrand ke')}>
              {nicheOptions(state, s.id).map((n) => (
                <button key={n} type="button" role="radio" aria-checked={choice[s.id] === n} className={`pick-tile ${choice[s.id] === n ? 'is-on' : ''}`} onClick={() => setChoice({ ...choice, [s.id]: n })}>
                  <Icon name={NICHE_ICON[n] ?? 'star'} size={32} />{nicheLabel(n)}
                  {n === state.player.niche2 && <span className="small muted">{tx('Swap: costs less', 'Tukar: lebih murah')}</span>}
                </button>
              ))}
            </div>
          )}
          <ActionButtons
            miniGame={s.miniGame}
            manualOnly
            disabled={s.slots > slotsLeft(state) || (nicheOptions(state, s.id).length > 0 && !choice[s.id])}
            onManual={() => {
              const go = () => { onCommitted(); startAction(s.id, 'manual', { ...DEFAULT_OPTIONS, nicheChoice: choice[s.id] }); };
              // V3 (M9): a rebrand is confirmed, naming the old and the new niche.
              if (s.id !== 'rebrand-reveal') return go();
              const cost = choice[s.id] === state.player.niche2 ? REBRAND.swap : REBRAND.full;
              const to = nicheLabel(choice[s.id]);
              const from = nicheLabel(state.player.niche);
              const leaving = formatCompact(Math.round(state.player.fans * cost.fansLeave));
              askConfirm({
                title: tx(`Rebrand to ${to}?`, `Rebrand ke ${to}?`),
                body: <>{tx(`You leave ${from} behind. About`, `Kamu meninggalkan ${from}. Sekitar`)} <b>{leaving} fans</b> {tx(`will leave, and you grow more slowly for ${cost.rebuildDays} days. It takes ${s.slots === 4 ? 'the whole day' : `${s.slots} slots`}.`, `akan pergi, dan pertumbuhanmu melambat selama ${cost.rebuildDays} hari. Ini makan ${s.slots === 4 ? 'waktu seharian' : `${s.slots} slot`}.`)}</>,
                confirm: tx(`Rebrand to ${to}`, `Rebrand ke ${to}`),
                keep: tx(`Stay in ${from}`, `Tetap di ${from}`),
                onConfirm: go,
              });
            }}
            onAuto={() => undefined}
          />
        </div>
      ))}
      {open.length === 0 && <p className="small muted">{tx('Nothing here right now. Certain events unlock these.', 'Belum ada yang terbuka. Event tertentu akan membukanya.')}</p>}

      <ul className="special-list">
        {locked.map((s) => (
          <li key={s.id} className="special-row lockable">
            <span className="special-name"><Icon name={SPECIAL_ICON[s.id] ?? 'star'} size={16} />{s.name}</span>
            <Stat icon="slot" value={slotsOf(s.slots)} label={tx('Slots', 'Slot')} tone="muted" />
            <LockOverlay compact why={s.openedBy} />
          </li>
        ))}
      </ul>
    </>
  );
}
