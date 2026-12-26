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
import { tx } from '../../text/language';
import { term } from '../../text/terms';

export function TallyScreen({ tally }: { tally: DayTally }) {
  const net = tally.income - tally.livingCosts - tally.fixedCosts - tally.weeklyCosts - tally.tax;
  const rows: [string, string][][] = [
    [
      [tx('Earned', 'Pendapatan'), formatMoney(tally.income)],
      [tx('Living costs', 'Biaya hidup'), `−${formatMoney(tally.livingCosts)}`],
      [tx('Home and gear', 'Rumah dan peralatan'), `−${formatMoney(tally.fixedCosts)}`],
      ...(tally.tax ? [[tx('Household tax', 'Pajak rumah'), `−${formatMoney(tally.tax)}`] as [string, string]] : []),
      ...(tally.weeklyCosts ? [[tx('Weekly bills', 'Tagihan mingguan'), `−${formatMoney(tally.weeklyCosts)}`] as [string, string]] : []),
      [tx('Today’s total', 'Total hari ini'), net >= 0 ? `+${formatMoney(net)}` : `−${formatMoney(-net)}`],
      [tx('You have', 'Saldo'), formatMoney(tally.moneyEnd)],
    ],
  ];
  const heatFrom = heatBandFor(tally.heatStart);
  const heatTo = heatBandFor(tally.heatEnd);

  return (
    <FlowFrame kicker={tx(`End of day ${tally.day}`, `Akhir hari ${tally.day}`)} title={tx('How today went', 'Rekap hari ini')}>
      <div className="change-row" data-tut="tally.followers">
        <Stat icon="heart" value={formatCompact(tally.likesToday)} label={tx('Likes today', 'Likes hari ini')} size="big" />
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
        <strong>{heatFrom === heatTo ? term(heatTo) : `${term(heatFrom)} → ${term(heatTo)}`}</strong>
        <HeatMeter heat={tally.heatEnd} width={120} />
        <span className="small muted">{tally.heatEnd < tally.heatStart ? '▼' : tally.heatEnd > tally.heatStart ? '▲' : ''}</span>
      </div>
      <p className="small">
        <strong>{term(tally.reputation)}</strong> · {tally.archetype}{' '}
        <span className="muted" title={tx('Which way your reputation moved tonight', 'Arah reputasimu malam ini')}>
          {tally.reputationDrift === 'up' ? tx(`↑ toward ${term('Beloved')}`, `↑ menuju ${term('Beloved')}`) : tally.reputationDrift === 'down' ? tx(`↓ toward ${term('Notorious')}`, `↓ menuju ${term('Notorious')}`) : tx('→ steady', '→ stabil')}
        </span>
      </p>
      <div>
        <Button variant="primary" onClick={startNextDay}>{tx(`Sleep · Day ${tally.day + 1}`, `Tidur · Hari ${tally.day + 1}`)}</Button>
      </div>
    </FlowFrame>
  );
}
