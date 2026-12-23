// ─────────────────────────────────────────────────────────────
// PROFILE: opened from the top-left profile badge.
// Profile picture, handle, tier, niche, reputation band and
// archetype, Edit profile (picture and handle; the picture is not
// the character), the costs that don't need to sit in the HUD,
// Settings, and restarting the prototype.
// ─────────────────────────────────────────────────────────────

import { DEV_TOOLS } from '../../app/devTools';
import { useState } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Avatar } from '../../components/Avatar';
import { Chip } from '../../components/Bits';
import { Button } from '../../components/Button';
import { askConfirm } from '../../components/ConfirmDialog';
import { Icon } from '../../components/Icon';
import { resetGame } from '../../game/commands';
import { findTrait } from '../../data/traits';
import { hybridTag } from '../../data/niches';
import { getArchetype, getDailyFixedCosts, getHouseholdTax, getTier, getWeeklyCosts, livingCostPerSlot, tierProgress } from '../../game/selectors';
import { formatCompact, formatMoney } from '../../utils/format';
import { ProfileEditor } from './ProfileEditor';

/** Both replace the game being played, so they ask first. */
function askReset(kind: 'demo' | 'new', done: () => void) {
  const demo = kind === 'demo';
  askConfirm({
    title: demo ? 'Restart the demo?' : 'Start a new creator?', body: 'This replaces the game you are playing.',
    confirm: demo ? 'Restart' : 'Start over', keep: 'Keep playing', onConfirm: () => { resetGame(kind); done(); },
  });
}

export function ProfilePanel({ onOpen }: PanelProps) {
  const state = useGameState();
  const { player } = state;
  const [editing, setEditing] = useState(false);

  if (editing) return <ProfileEditor onDone={() => setEditing(false)} />;

  const progress = tierProgress(player);
  const creator: [string, string][] = [
    ['Reputation', player.reputationBand],
    ['Next tier', progress.next ? `${progress.next} · ${formatCompact(progress.needed)} to go` : 'Top tier'],
  ];
  const money: [string, string][] = [
    ['Per slot used', formatMoney(livingCostPerSlot(state))],
    ['Per night', formatMoney(getDailyFixedCosts(state))],
    ['Household tax', `${formatMoney(getHouseholdTax(state))}/night`],
    ['Per week', formatMoney(getWeeklyCosts(state))],
  ];

  return (
    <>
      <div className="row" style={{ gap: 'var(--space-4)', alignItems: 'center' }}>
        <Avatar avatar={player.avatar} size={72} />
        <div className="stack" style={{ gap: 'var(--space-1)', flex: 1 }}>
          <strong style={{ fontSize: 'var(--font-size-heading)' }}>{player.handle}</strong>
          <span className="small">
            <Chip tone="dark">{getTier(player)}</Chip> <Chip>{player.niche}{player.niche2 ? ` + ${player.niche2}` : ''}</Chip> <Chip>{getArchetype(player)}{hybridTag(player.niche, player.niche2) ? ` · ${hybridTag(player.niche, player.niche2)}` : ''}</Chip> {findTrait(player.trait) && <Chip>{findTrait(player.trait)!.name}</Chip>}
          </span>
        </div>
      </div>
      <div className="row" style={{ gap: 'var(--space-2)' }}>
        <Button variant="secondary" onClick={() => setEditing(true)}>Edit profile</Button>
        <Button variant="secondary" onClick={() => onOpen({ id: 'flaunt', tab: 'stats' })}>Stats</Button>
      </div>

      <Rows title="Creator" rows={creator} />
      <Rows title="Costs" rows={money} />

      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={() => onOpen({ id: 'settings' })}>
          <span className="row" style={{ gap: 'var(--space-1)' }}>
            <Icon name="settings" size={16} /> Settings
          </span>
        </Button>
        {DEV_TOOLS && <Button variant="secondary" onClick={() => askReset('demo', () => onOpen(null))} title="Maya, Day 6">Restart demo</Button>}
        <Button variant="secondary" onClick={() => askReset('new', () => onOpen(null))} title="Day 1">New creator</Button>
      </div>
    </>
  );
}

function Rows({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="stack" style={{ gap: 'var(--space-2)' }}>
      <h3 className="section-title">{title}</h3>
      <ul className="list">
        {rows.map(([label, value]) => (
          <li key={label} className="row" style={{ justifyContent: 'space-between' }}>
            <span className="muted">{label}</span>
            <strong>{value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
