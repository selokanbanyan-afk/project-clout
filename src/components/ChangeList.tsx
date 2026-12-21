// Shows a stat change as one row in the icon language:
//   🙂 +35   🙁 +4   $ −5   🔥 ▲▲ Outrage
// Heat shows as arrows, never an exact number (the number lives in
// Flaunt → Stats). Extra items (e.g. the slot's living cost) are
// added as money.
// `hero`: the large version for outcomes (result, event, tally): big
// values, money coloured as a gain or a loss, and "No change" as a
// chip instead of a line of grey text. Put it in a `.hero-panel`.

import type { ReactNode } from 'react';
import type { StatChange } from '../data/actions';
import { heatArrows } from '../game/selectors';
import { formatChange, formatMoneyChange } from '../utils/format';
import { Stat } from './Bits';
import './ChangeList.css';

type ChangeListProps = {
  change: StatChange;
  /** Extra money items, e.g. ['Living cost', -5]. */
  extra?: [string, number][];
  /** The large outcome version. */
  hero?: boolean;
  /** The money stat's tooltip, e.g. "Net money (living cost −$7)". */
  moneyLabel?: string;
};

export function ChangeList({ change, extra = [], hero = false, moneyLabel = 'Money' }: ChangeListProps) {
  const size = hero ? 'big' : 'normal';
  const items = [
    change.money && hero ? <MoneyStat key="m" amount={change.money} label={moneyLabel} /> : null,
    change.fans ? <Stat key="f" icon="fan" value={formatChange(change.fans)} label="Fans" tone={change.fans > 0 ? 'good' : undefined} size={size} /> : null,
    change.haters ? <Stat key="h" icon="hater" value={formatChange(change.haters)} label="Haters" tone={change.haters > 0 ? 'bad' : undefined} size={size} /> : null,
    change.money && !hero ? <Stat key="m" icon="money" value={formatMoneyChange(change.money)} label={moneyLabel} /> : null,
    change.heat ? <Stat key="x" icon="heat" value={`${heatArrows(change.heat)}${change.heat > 0 && change.trouble ? ` ${change.trouble}` : ''}`} label="Heat" tone={change.heat > 0 ? 'bad' : 'good'} size={size} /> : null,
    ...extra.map(([label, amount]) => <Stat key={label} icon="money" value={formatMoneyChange(amount)} label={label} tone="muted" />),
  ].filter(Boolean);

  if (items.length === 0) return hero ? <div className="change-row change-row--hero"><span className="change-none">No change</span></div> : <p className="muted small">No change.</p>;
  return <div className={`change-row ${hero ? 'change-row--hero' : ''}`}>{items}</div>;
}

/** A money change, large, in the gain or loss colour (not the fan and hater colours). */
export function MoneyStat({ amount, label }: { amount: number; label: string }) {
  return (
    <span className={`money-stat ${amount > 0 ? 'money-stat--gain' : amount < 0 ? 'money-stat--loss' : ''}`}>
      <Stat icon="money" value={formatMoneyChange(amount)} label={label} size="big" />
    </span>
  );
}

/**
 * A reward line ("Goal: Ride a trend · +$30, +10 tokens") as a chip:
 * the name, then the amounts in the number font. Lines without " · "
 * (a creator's thanks) show whole.
 */
export function RewardChip({ line }: { line: string }) {
  const cut = line.lastIndexOf(' · ');
  const name: ReactNode = cut > 0 ? line.slice(0, cut) : line;
  const amount = cut > 0 ? line.slice(cut + 3) : '';
  return (
    <span className="reward-chip" title={line}>
      <span className="reward-chip__name">{name}</span>
      {amount && <b className="reward-chip__num">{amount}</b>}
    </span>
  );
}
