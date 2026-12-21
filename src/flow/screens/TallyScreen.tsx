// ─────────────────────────────────────────────────────────────
// DAILY TALLY (SD 9.5): the end-of-day summary. Likes today, the
// audience, money in and out (weekly costs on day 7), Heat from the
// start of the day to now, reputation and archetype. Then sleep.
// ─────────────────────────────────────────────────────────────

import { Stat } from '../../components/Bits';
import { Button } from '../../components/Button';
import { HeatMeter } from '../../components/HeatMeter';
import { heatBandFor } from '../../game/selectors';
import { startNextDay } from '../../game/commands';
import type { DayTally } from '../../game/types';
import { formatChange, formatCompact, formatMoney, formatNumber } from '../../utils/format';
import { FlowFrame } from '../FlowFrame';
import './EventCard.css';
import { MoneyStat } from '../../components/ChangeList';

export function TallyScreen({ tally }: { tally: DayTally }) {
  const net = tally.income - tally.livingCosts - tally.fixedCosts - tally.weeklyCosts - tally.tax;
  const rows: [string, string][][] = [
    [
      ['Earned', formatMoney(tally.income)],
      ['Living costs', `−${formatMoney(tally.livingCosts)}`],
      ['Home and gear', `−${formatMoney(tally.fixedCosts)}`],
      ...(tally.tax ? [['Household tax', `−${formatMoney(tally.tax)}`] as [string, string]] : []),
      ...(tally.weeklyCosts ? [['Weekly bills', `−${formatMoney(tally.weeklyCosts)}`] as [string, string]] : []),
    ],
  ];
  const heatFrom = heatBandFor(tally.heatStart);
  const heatTo = heatBandFor(tally.heatEnd);

  return (
    <FlowFrame kicker={`End of Day ${tally.day}`} title="Daily tally">
      <div className="tally-top" data-tut="tally.followers">
        {([
          ['heart', formatCompact(tally.likesToday), 'Likes', undefined],
          ['fan', formatChange(tally.fansChange), 'Fans', 'good'],
          ['hater', formatChange(tally.hatersChange), 'Haters', 'bad'],
          ['followers', formatNumber(tally.followersEnd), 'Followers', undefined],
        ] as const).map(([icon, value, label, tone]) => (
          <span key={label} className="tally-top__cell">
            <Stat icon={icon} value={value} label={label} tone={tone} size="big" />
            <span className="tally-top__label">{label}</span>
          </span>
        ))}
      </div>
      <div className="stack" style={{ gap: 'var(--space-3)' }} data-tut="tally.cash">
        {rows.map((group, i) => (
          <ul key={i} className="change-list">
            {group.map(([label, value]) => (
              <li key={label}><span className="muted">{label}</span><strong>{value}</strong></li>
            ))}
          </ul>
        ))}
        {/* The day's bottom line: net large in the gain or loss colour, then the balance. */}
        <div className="hero-panel tally-net">
          <span className="tally-net__row">
            <span>Net today</span>
            <MoneyStat amount={net} label="Net today" />
          </span>
          <span className="tally-net__row">
            <span className="muted">Balance</span>
            <b className="tally-net__balance">{formatMoney(tally.moneyEnd)}</b>
          </span>
        </div>
      </div>
      <div className="tally-heat" data-tut="tally.heat">
        <span className="muted small">Heat</span>
        <strong>{heatFrom === heatTo ? heatTo : `${heatFrom} → ${heatTo}`}</strong>
        <HeatMeter heat={tally.heatEnd} width={120} />
        <span className="small muted">{tally.heatEnd < tally.heatStart ? '▼' : tally.heatEnd > tally.heatStart ? '▲' : ''}</span>
      </div>
      <p className="small">
        <strong>{tally.reputation}</strong> · {tally.archetype}{' '}
        <span className="muted" title="Which way your reputation moved tonight">
          {tally.reputationDrift === 'up' ? '↑ towards Beloved' : tally.reputationDrift === 'down' ? '↓ towards Notorious' : '→ steady'}
        </span>
      </p>
      <div>
        <Button variant="primary" onClick={startNextDay}>Sleep · Start Day {tally.day + 1}</Button>
      </div>
    </FlowFrame>
  );
}
