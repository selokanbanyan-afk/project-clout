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
import '../../components/ChangeList.css';

export function TallyScreen({ tally }: { tally: DayTally }) {
  const net = tally.income - tally.livingCosts - tally.fixedCosts - tally.weeklyCosts - tally.tax;
  const rows: [string, string][][] = [
    [
      ['Earned', formatMoney(tally.income)],
      ['Living costs', `−${formatMoney(tally.livingCosts)}`],
      ['Home and gear', `−${formatMoney(tally.fixedCosts)}`],
      ...(tally.tax ? [['Household tax', `−${formatMoney(tally.tax)}`] as [string, string]] : []),
      ...(tally.weeklyCosts ? [['Weekly bills', `−${formatMoney(tally.weeklyCosts)}`] as [string, string]] : []),
      ['Net today', net >= 0 ? `+${formatMoney(net)}` : `−${formatMoney(-net)}`],
      ['Balance', formatMoney(tally.moneyEnd)],
    ],
  ];
  const heatFrom = heatBandFor(tally.heatStart);
  const heatTo = heatBandFor(tally.heatEnd);

  return (
    <FlowFrame kicker={`End of Day ${tally.day}`} title="Daily tally">
      <div className="change-row" data-tut="tally.followers">
        <Stat icon="heart" value={formatCompact(tally.likesToday)} label="Likes today" size="big" />
        <Stat icon="fan" value={formatChange(tally.fansChange)} label="Fans" tone="good" size="big" />
        <Stat icon="hater" value={formatChange(tally.hatersChange)} label="Haters" tone="bad" size="big" />
        <Stat icon="followers" value={formatNumber(tally.followersEnd)} label="Followers" size="big" />
      </div>
      {rows.map((group, i) => (
        <ul key={i} className="change-list" data-tut={i === 0 ? 'tally.cash' : undefined}>
          {group.map(([label, value]) => (
            <li key={label}><span className="muted">{label}</span><strong>{value}</strong></li>
          ))}
        </ul>
      ))}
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
