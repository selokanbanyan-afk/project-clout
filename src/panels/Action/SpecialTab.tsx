// ─────────────────────────────────────────────────────────────
// SPECIAL ACTIONS (SD 1.7): opened by events, use slots, always a
// mini-game (Manual only). Locked ones stay visible, greyed, with
// what opens them on hover.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { NICHES, nicheLabel } from '../../data/niches';
import { DEFAULT_OPTIONS } from '../../game/commands';
import { rivalFor } from '../../game/feed';
import type { GameState } from '../../game/types';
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
  const locked = SPECIALS.filter((s) => !state.specials.includes(s.id));
  const slotsOf = (n: number) => (n === 4 ? tx('Day', 'Sehari') : n);

  return (
    <>
      {open.map((s) => (
        <div key={s.id} className="reward">
          <span className="row" style={{ justifyContent: 'space-between' }}>
            <strong>{s.name}</strong>
            <Stat icon="slot" value={slotsOf(s.slots)} label={tx('Slots', 'Slot')} tone="muted" />
          </span>
          {s.id === 'duel' && state.weekly.duel && <span className="small muted">{tx(`This week: score ${state.weekly.duel.target} or more to beat ${rivalFor(state).handle}.`, `Minggu ini: capai ${state.weekly.duel.target} atau lebih untuk mengalahkan ${rivalFor(state).handle}.`)}</span>}
          {nicheOptions(state, s.id).length > 0 && (
            <label className="small">
              {s.id === 'expansion' ? tx('Second niche ', 'Niche kedua ') : tx('Rebrand to ', 'Rebrand ke ')}
              <select className="text-input" value={choice[s.id] ?? ''} onChange={(e) => setChoice({ ...choice, [s.id]: e.target.value })}>
                <option value="" disabled>{tx('Choose…', 'Pilih…')}</option>
                {nicheOptions(state, s.id).map((n) => <option key={n} value={n}>{nicheLabel(n)}{n === state.player.niche2 ? tx(' (swap: costs less)', ' (tukar: lebih murah)') : ''}</option>)}
              </select>
            </label>
          )}
          <ActionButtons
            miniGame={s.miniGame}
            manualOnly
            disabled={s.slots > slotsLeft(state) || (nicheOptions(state, s.id).length > 0 && !choice[s.id])}
            onManual={() => {
              const go = () => { onCommitted(); startAction(s.id, 'manual', { ...DEFAULT_OPTIONS, nicheChoice: choice[s.id] }); };
              // V3 (M9): a rebrand is confirmed, naming the old and the new niche.
              if (s.id !== 'rebrand-reveal') return go();
              const to = nicheLabel(choice[s.id]);
              const from = nicheLabel(state.player.niche);
              askConfirm({
                title: tx(`Rebrand to ${to}?`, `Rebrand ke ${to}?`),
                body: <>{tx(`You leave ${from} behind, and some fans with it. It takes ${s.slots === 4 ? 'the whole day' : `${s.slots} slot${s.slots === 1 ? '' : 's'}`}.`, `Kamu meninggalkan ${from}, juga sebagian fans-nya. Ini makan ${s.slots === 4 ? 'waktu seharian' : `${s.slots} slot`}.`)}</>,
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
            <span>{s.name}</span>
            <Stat icon="slot" value={slotsOf(s.slots)} label={tx('Slots', 'Slot')} tone="muted" />
            <LockOverlay compact why={s.openedBy} />
          </li>
        ))}
      </ul>
    </>
  );
}
