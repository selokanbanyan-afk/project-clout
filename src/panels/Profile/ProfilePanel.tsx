// ─────────────────────────────────────────────────────────────
// PROFILE: opened from the top-left profile badge.
// Profile picture, handle, tier, niche, reputation band and
// archetype, Edit profile (picture and handle; the picture is not
// the character), the costs that don't need to sit in the HUD,
// Settings, and restarting the prototype.
// ─────────────────────────────────────────────────────────────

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
import { hybridTag, nicheLabel } from '../../data/niches';
import { getArchetype, getDailyFixedCosts, getHouseholdTax, getTier, getWeeklyCosts, livingCostPerSlot, tierProgress } from '../../game/selectors';
import { formatCompact, formatMoney } from '../../utils/format';
import { ProfileEditor } from './ProfileEditor';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

/** Both replace the game being played, so they ask first. */
function askReset(kind: 'demo' | 'new', done: () => void) {
  const demo = kind === 'demo';
  askConfirm({
    title: demo ? tx('Restart the demo?', 'Ulangi demo?') : tx('Start a new creator?', 'Mulai kreator baru?'), body: tx('This replaces your current game.', 'Ini menggantikan game yang sekarang.'),
    confirm: demo ? tx('Restart', 'Ulangi') : tx('Start over', 'Mulai dari awal'), keep: tx('Keep playing', 'Lanjut main'), onConfirm: () => { resetGame(kind); done(); },
  });
}

export function ProfilePanel({ onOpen }: PanelProps) {
  const state = useGameState();
  const { player } = state;
  const [editing, setEditing] = useState(false);

  if (editing) return <ProfileEditor onDone={() => setEditing(false)} />;

  const progress = tierProgress(player);
  const creator: [string, string][] = [
    [tx('Reputation', 'Reputasi'), term(player.reputationBand)],
    [tx('Next tier', 'Tier berikutnya'), progress.next ? `${term(progress.next)} · ${tx(`${formatCompact(progress.needed)} to go`, `${formatCompact(progress.needed)} lagi`)}` : tx('Top tier', 'Tier tertinggi')],
  ];
  const money: [string, string][] = [
    [tx('Per slot used', 'Per slot'), formatMoney(livingCostPerSlot(state))],
    [tx('Per night', 'Per malam'), formatMoney(getDailyFixedCosts(state))],
    [tx('Household tax', 'Pajak rumah tangga'), `${formatMoney(getHouseholdTax(state))}${tx('/night', '/malam')}`],
    [tx('Per week', 'Per minggu'), formatMoney(getWeeklyCosts(state))],
  ];

  return (
    <>
      <div className="row" style={{ gap: 'var(--space-4)', alignItems: 'center' }}>
        <Avatar avatar={player.avatar} size={72} />
        <div className="stack" style={{ gap: 'var(--space-1)', flex: 1 }}>
          <strong style={{ fontSize: 'var(--font-size-heading)' }}>{player.handle}</strong>
          <span className="small">
            <Chip tone="dark">{term(getTier(player))}</Chip> <Chip>{nicheLabel(player.niche)}{player.niche2 ? ` + ${nicheLabel(player.niche2)}` : ''}</Chip> <Chip>{getArchetype(player)}{hybridTag(player.niche, player.niche2) ? ` · ${hybridTag(player.niche, player.niche2)}` : ''}</Chip> {findTrait(player.trait) && <Chip>{findTrait(player.trait)!.name}</Chip>}
          </span>
        </div>
      </div>
      <div className="row" style={{ gap: 'var(--space-2)' }}>
        <Button variant="secondary" onClick={() => setEditing(true)}>{tx('Edit profile', 'Ubah profil')}</Button>
        <Button variant="secondary" onClick={() => onOpen({ id: 'flaunt', tab: 'stats' })}>{tx('Stats', 'Statistik')}</Button>
      </div>

      <Rows title={tx('Creator', 'Kreator')} rows={creator} />
      <Rows title={tx('Costs', 'Biaya')} rows={money} />

      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={() => onOpen({ id: 'settings' })}>
          <span className="row" style={{ gap: 'var(--space-1)' }}>
            <Icon name="settings" size={16} /> {tx('Settings', 'Pengaturan')}
          </span>
        </Button>
        <Button variant="secondary" onClick={() => askReset('demo', () => onOpen(null))} title={tx('Maya, Day 6', 'Maya, hari 6')}>{tx('Restart demo', 'Ulangi demo')}</Button>
        <Button variant="secondary" onClick={() => askReset('new', () => onOpen(null))} title={tx('Day 1', 'Hari 1')}>{tx('New creator', 'Kreator baru')}</Button>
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
