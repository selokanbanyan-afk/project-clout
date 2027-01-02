// Shows a stat change as one row in the icon language:
//   🙂 +35   🙁 +4   $ −5   🔥 ▲▲ Outrage
// Heat shows as arrows, never an exact number (the number lives in
// Flaunt → Stats). Extra items (e.g. the slot's living cost) are
// added as money.
// `hero`: the large version for outcomes (result, event, tally): big
// values, money coloured as a gain or a loss, and "No change" as a
// chip instead of a line of grey text. Put it in a `.hero-panel`.
// v0.9: the hero numbers count up from zero when they appear (after
// `countDelay` ms; Full motion only; Reduced and Off show them at once).

import { useEffect, useState, type ReactNode } from 'react';
import MOTION from '../assets/ui/motion.json';
import { countAt } from '../shell/useChangeFeedback';
import type { StatChange } from '../data/actions';
import { heatArrows } from '../game/selectors';
import { formatChange, formatMoneyChange } from '../utils/format';
import { Stat } from './Bits';
import { Icon } from './Icon';
import './GoalPop.css';
import './ChangeList.css';
import { tx } from '../text/language';
import { term } from '../text/terms';

type ChangeListProps = {
  change: StatChange;
  /** Extra money items, e.g. ['Living cost', -5]. */
  extra?: [string, number][];
  /** The large outcome version. */
  hero?: boolean;
  /** The money stat's tooltip, e.g. "Net money (living cost −$7)". */
  moneyLabel?: string;
  /** Hero: wait this long before counting up (e.g. until a result's stars have popped). */
  countDelay?: number;
};

/** A hero number counting up from 0 to `value` once, `delay` ms after it first shows (Full motion only). */
export function useCountUp(value: number, delay: number, on = true): number {
  const full = on && typeof document !== 'undefined' && !['off', 'reduced'].includes(document.documentElement.getAttribute('data-motion') ?? '');
  const [shown, setShown] = useState(full ? 0 : value);
  useEffect(() => {
    if (!full) { setShown(value); return; }
    let raf = 0;
    let t0 = 0;
    const ms = MOTION.change_feedback.big.count_ms;
    const step = (t: number) => {
      if (!t0) t0 = t;
      const v = countAt(0, value, t - t0, ms);
      setShown(v);
      if (v !== value) raf = requestAnimationFrame(step);
    };
    const timer = window.setTimeout(() => { raf = requestAnimationFrame(step); }, delay);
    return () => { window.clearTimeout(timer); cancelAnimationFrame(raf); };
    // Counted once per card; a later change of the value jumps there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return shown;
}

function CountStat({ icon, value, label, tone, delay }: { icon: 'fan' | 'hater'; value: number; label: string; tone?: 'good' | 'bad'; delay: number }) {
  const shown = useCountUp(value, delay);
  return <Stat icon={icon} value={formatChange(shown)} label={label} tone={tone} size="big" />;
}

export function ChangeList({ change, extra = [], hero = false, moneyLabel = tx('Money', 'Uang'), countDelay = 120 }: ChangeListProps) {
  const size = hero ? 'big' : 'normal';
  const items = [
    change.money && hero ? <MoneyStat key="m" amount={change.money} label={moneyLabel} countDelay={countDelay} /> : null,
    change.fans ? (hero ? <CountStat key="f" icon="fan" value={change.fans} label="Fans" tone={change.fans > 0 ? 'good' : undefined} delay={countDelay} />
      : <Stat key="f" icon="fan" value={formatChange(change.fans)} label="Fans" tone={change.fans > 0 ? 'good' : undefined} size={size} />) : null,
    change.haters ? (hero ? <CountStat key="h" icon="hater" value={change.haters} label="Haters" tone={change.haters > 0 ? 'bad' : undefined} delay={countDelay} />
      : <Stat key="h" icon="hater" value={formatChange(change.haters)} label="Haters" tone={change.haters > 0 ? 'bad' : undefined} size={size} />) : null,
    change.money && !hero ? <Stat key="m" icon="money" value={formatMoneyChange(change.money)} label={moneyLabel} /> : null,
    change.heat ? <Stat key="x" icon="heat" value={`${heatArrows(change.heat)}${change.heat > 0 && change.trouble ? ` ${term(change.trouble)}` : ''}`} label="Heat" tone={change.heat > 0 ? 'bad' : 'good'} size={size} /> : null,
    ...extra.map(([label, amount]) => <Stat key={label} icon="money" value={formatMoneyChange(amount)} label={label} tone="muted" />),
  ].filter(Boolean);

  if (items.length === 0) return hero ? <div className="change-row change-row--hero"><span className="change-none">{tx('No change', 'Tidak ada perubahan')}</span></div> : <p className="muted small">{tx('No change.', 'Tidak ada perubahan.')}</p>;
  return <div className={`change-row ${hero ? 'change-row--hero' : ''}`}>{items}</div>;
}

/** A money change, large, in the gain or loss colour (not the fan and hater colours). */
export function MoneyStat({ amount, label, countDelay }: { amount: number; label: string; /** Count up from $0 after this many ms (v0.9). */ countDelay?: number }) {
  const shown = useCountUp(amount, countDelay ?? 0, countDelay !== undefined);
  return (
    <span className={`money-stat ${amount > 0 ? 'money-stat--gain' : amount < 0 ? 'money-stat--loss' : ''}`}>
      <Stat icon="money" value={formatMoneyChange(countDelay === undefined ? amount : shown)} label={label} size="big" />
    </span>
  );
}

/**
 * A reward line ("Goal: Ride a trend · +$30, +10 tokens") as a chip:
 * the name, then the amounts in the number font. Lines without " · "
 * (a creator's thanks) show whole.
 */
export function RewardChip({ line }: { line: string }) {
  const isGoal = line.startsWith(`${tx('Goal', 'Target')}:`) || line.startsWith('Quest:');
  const cut = line.lastIndexOf(' · ');
  const name: ReactNode = cut > 0 ? line.slice(0, cut) : line;
  const amount = cut > 0 ? line.slice(cut + 3) : '';
  return (
    <span className={`reward-chip ${isGoal ? 'reward-chip--goal' : ''} ${amount ? '' : 'reward-chip--text'}`} title={line}>
      {isGoal && <span className="goal-card__check"><Icon name="check" size={16} /></span>}
      <span className="reward-chip__name">{name}</span>
      {amount && <b className="reward-chip__num">{amount}</b>}
    </span>
  );
}
