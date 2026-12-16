// ─────────────────────────────────────────────────────────────
// SPECIAL ACTIONS (SD 1.7): opened by events, use slots, always a
// mini-game (Manual only). Locked ones stay visible, greyed, with
// what opens them on hover.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { NICHES } from '../../data/niches';
import { DEFAULT_OPTIONS } from '../../game/commands';
import { rivalFor } from '../../game/feed';
import type { GameState } from '../../game/types';
import { ActionButtons } from '../../components/ActionButtons';
import { LockOverlay, Stat } from '../../components/Bits';
import { SPECIALS } from '../../data/actions';
import { startAction } from '../../game/commands';
import { askConfirm } from '../../components/ConfirmDialog';
import { slotsLeft } from '../../game/selectors';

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
  const slotsOf = (n: number) => (n === 4 ? 'Day' : n);

  return (
    <>
      {open.map((s) => (
        <div key={s.id} className="reward">
          <span className="row" style={{ justifyContent: 'space-between' }}>
            <strong>{s.name}</strong>
            <Stat icon="slot" value={slotsOf(s.slots)} label="Slots" tone="muted" />
          </span>
          {s.id === 'duel' && state.weekly.duel && <span className="small muted">This week: beat {state.weekly.duel.target} against {rivalFor(state).handle}.</span>}
          {nicheOptions(state, s.id).length > 0 && (
            <label className="small">
              {s.id === 'expansion' ? 'Secondary niche ' : 'Rebrand to '}
              <select className="text-input" value={choice[s.id] ?? ''} onChange={(e) => setChoice({ ...choice, [s.id]: e.target.value })}>
                <option value="" disabled>Choose…</option>
                {nicheOptions(state, s.id).map((n) => <option key={n} value={n}>{n}{n === state.player.niche2 ? ' (swap: costs less)' : ''}</option>)}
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
              const to = NICHES.find((n) => n.id === choice[s.id])?.name ?? choice[s.id];
              askConfirm({
                title: `Rebrand to ${to}?`,
                body: <>You leave {state.player.niche} behind. The rebrand plays now and uses {slotsOf(s.slots)} slot{s.slots === 1 ? '' : 's'}.</>,
                confirm: `Rebrand to ${to}`,
                keep: `Keep ${state.player.niche}`,
                onConfirm: go,
              });
            }}
            onAuto={() => undefined}
          />
        </div>
      ))}
      {open.length === 0 && <p className="small muted">None open. Events open these.</p>}

      <ul className="special-list">
        {locked.map((s) => (
          <li key={s.id} className="special-row lockable">
            <span>{s.name}</span>
            <Stat icon="slot" value={slotsOf(s.slots)} label="Slots" tone="muted" />
            <LockOverlay compact why={s.openedBy} />
          </li>
        ))}
      </ul>
    </>
  );
}
