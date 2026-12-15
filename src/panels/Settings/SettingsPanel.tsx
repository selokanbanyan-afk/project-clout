// ─────────────────────────────────────────────────────────────
// SETTINGS: opened from Profile. Saves and new game (Milestone 6);
// sound and language are placeholders. Below them, PROTOTYPE TOOLS: shortcuts
// to moments that are slow to reach by playing (events, tier-ups,
// Summer 1 for pets, debt, Heat bands). Not game features.
// ─────────────────────────────────────────────────────────────

import type { PanelProps } from '../../app/panelTypes';
import { Chip } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Placeholder } from '../../components/Placeholder';
import { REPUTATION_BANDS } from '../../config/gameConfig';
import { EVENTS } from '../../data/events';
import { addMoney, jumpToDay, setHeat, setReputation, triggerEvent, triggerNextTier } from '../../game/tools';
import { useGameState } from '../../app/useGameState';
import { SavesSection } from './SavesSection';

export function SettingsPanel({ onOpen }: PanelProps) {
  const state = useGameState();
  const close = () => onOpen(null);

  return (
    <>
      <div>
        <Button variant="secondary" onClick={() => onOpen({ id: 'profile' })}>
          <span className="row" style={{ gap: 'var(--space-1)' }}>
            <Icon name="back" size={16} /> Profile
          </span>
        </Button>
      </div>
      <SavesSection close={close} />
      <Placeholder label="Settings: sound, language, accessibility (later)" height={60} />

      <div className="stack" style={{ gap: 'var(--space-3)' }}>
        <h3 className="section-title">
          Prototype tools <Chip tone="warn">Wireframe only</Chip>
        </h3>

        <div className="stack" style={{ gap: 'var(--space-1)' }}>
          <span className="small muted">Show an event card now</span>
          <select className="text-input" defaultValue="" onChange={(e) => { if (e.target.value) { triggerEvent(e.target.value); close(); } }}>
            <option value="" disabled>Pick an event…</option>
            {EVENTS.map((ev) => <option key={ev.id} value={ev.id}>{ev.title} ({ev.category})</option>)}
          </select>
        </div>

        <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={() => { triggerNextTier(); close(); }}>Reach the next tier</Button>
          <Button variant="secondary" onClick={() => { jumpToDay(29); close(); }}>Jump to Summer 1 (pets)</Button>
          <Button variant="secondary" onClick={() => jumpToDay(state.player.day + 7 - ((state.player.day - 1) % 7) - 1)}>Jump to payday</Button>
          <Button variant="secondary" onClick={() => addMoney(1000)}>+ $1,000</Button>
          <Button variant="secondary" onClick={() => addMoney(-(state.player.money + 50))}>Go into debt</Button>
        </div>

        <div className="stack" style={{ gap: 'var(--space-1)' }}>
          <span className="small muted">Heat</span>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {[['Calm', 10], ['Buzzing', 35], ['Hot', 60], ['Danger', 85]].map(([label, value]) => (
              <Button key={label} variant="secondary" onClick={() => setHeat(value as number)}>{label}</Button>
            ))}
          </div>
        </div>

        <div className="stack" style={{ gap: 'var(--space-1)' }}>
          <span className="small muted">Reputation band (now {state.player.reputationBand})</span>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {REPUTATION_BANDS.map((b) => (
              <Button key={b} variant="secondary" onClick={() => setReputation(b)}>{b}</Button>
            ))}
          </div>
        </div>

      </div>
    </>
  );
}
