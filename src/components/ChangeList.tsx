// Shows a stat change as one row in the icon language:
//   🙂 +35   🙁 +4   $ −5   🔥 ▲▲ Outrage
// Heat shows as arrows, never an exact number (the number lives in
// Flaunt → Stats). Extra items (e.g. the slot's living cost) are
// added as money.

import type { StatChange } from '../data/actions';
import { heatArrows } from '../game/selectors';
import { formatChange, formatMoneyChange } from '../utils/format';
import { Stat } from './Bits';
import './ChangeList.css';
import { tx } from '../text/language';
import { term } from '../text/terms';

type ChangeListProps = {
  change: StatChange;
  /** Extra money items, e.g. ['Living cost', -5]. */
  extra?: [string, number][];
};

export function ChangeList({ change, extra = [] }: ChangeListProps) {
  const items = [
    change.fans ? <Stat key="f" icon="fan" value={formatChange(change.fans)} label={tx('Fans', 'Fans')} tone={change.fans > 0 ? 'good' : undefined} /> : null,
    change.haters ? <Stat key="h" icon="hater" value={formatChange(change.haters)} label={tx('Haters', 'Haters')} tone={change.haters > 0 ? 'bad' : undefined} /> : null,
    change.money ? <Stat key="m" icon="money" value={formatMoneyChange(change.money)} label={tx('Money', 'Uang')} /> : null,
    change.heat ? <Stat key="x" icon="heat" value={`${heatArrows(change.heat)}${change.heat > 0 && change.trouble ? ` ${term(change.trouble)}` : ''}`} label={tx('Heat', 'Heat')} tone={change.heat > 0 ? 'bad' : 'good'} /> : null,
    ...extra.map(([label, amount]) => <Stat key={label} icon="money" value={formatMoneyChange(amount)} label={label} tone="muted" />),
  ].filter(Boolean);

  if (items.length === 0) return <p className="muted small">{tx('No change.', 'Tidak ada perubahan.')}</p>;
  return <div className="change-row">{items}</div>;
}
