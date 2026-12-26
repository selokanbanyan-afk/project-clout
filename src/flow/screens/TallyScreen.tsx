// ─────────────────────────────────────────────────────────────
// DAILY TALLY (SD 9.5): the end-of-day summary. Likes today, the
// audience, money in and out (weekly costs on day 7), Heat from the
// start of the day to now, reputation and archetype, and what tomorrow
// already holds. Then sleep.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../../app/useGameState';
import { PersonPic } from '../../character/PersonPic';
import { Icon } from '../../components/Icon';
import { tomorrowHooks } from '../../game/tomorrow';
import { Stat } from '../../components/Bits';
import { Button } from '../../components/Button';
import { HeatMeter } from '../../components/HeatMeter';
import { heatBandFor } from '../../game/selectors';
import { startNextDay } from '../../game/commands';
import type { DayTally } from '../../game/types';
import { formatChange, formatCompact, formatMoney, formatNumber } from '../../utils/format';
import { Overnight } from './Overnight';
import { FlowFrame } from '../FlowFrame';
import './EventCard.css';
import { MoneyStat } from '../../components/ChangeList';

/** Money with its sign: "−$40" or "$40". */
const signed = (n: number) => (n < 0 ? `−${formatMoney(-n)}` : formatMoney(n));

export function TallyScreen({ tally }: { tally: DayTally }) {
  // What the day really did to your money. Anything no line below explains (shops, a post's making, a fine) is "Other".
  // (A save made on this screen before v0.9's fix has no start, goal or event money: then only the lines count.)
  const { goalMoney = 0, eventMoney = 0, royalties = 0 } = tally;
  const lines = tally.income + royalties + goalMoney + eventMoney - tally.livingCosts - tally.fixedCosts - tally.weeklyCosts - tally.tax;
  const net = tally.moneyStart === undefined ? lines : tally.moneyEnd - tally.moneyStart;
  const other = net - lines;
  const rows: [string, string][][] = [
    [
      ['Earned', formatMoney(tally.income)],
      ...(royalties ? [['Royalties from old posts', formatMoney(royalties)] as [string, string]] : []),
      ...(goalMoney ? [['Goals and gifts', formatMoney(goalMoney)] as [string, string]] : []),
      ...(eventMoney ? [['Events', signed(eventMoney)] as [string, string]] : []),
      ...(other ? [[other < 0 ? 'Shopping and other' : 'Other', signed(other)] as [string, string]] : []),
      ['Living costs', `−${formatMoney(tally.livingCosts)}`],
      ['Home and gear', `−${formatMoney(tally.fixedCosts)}`],
      ...(tally.tax ? [['Household tax', `−${formatMoney(tally.tax)}`] as [string, string]] : []),
      ...(tally.weeklyCosts ? [['Weekly bills', `−${formatMoney(tally.weeklyCosts)}`] as [string, string]] : []),
    ],
  ];
  // v0.9 (ADR-080): what tomorrow already holds (game/tomorrow.ts).
  const hooks = tomorrowHooks(useGameState());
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
      {hooks.length > 0 && (
        <section className="tomorrow" aria-label="Tomorrow">
          <strong className="tomorrow__cap">Tomorrow</strong>
          <ul>
            {hooks.map((h) => (
              <li key={h.id} className={h.own ? 'is-own' : ''}>
                <span className="tomorrow__pic">{h.person ? <PersonPic id={h.person} /> : <Icon name={h.icon ?? 'calendar'} size={32} />}</span>
                <b>{h.title}</b>
                <span>{h.sub}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Overnight />
      <div className="tally-go">
        <Button variant="primary" onClick={startNextDay}>Sleep · Start Day {tally.day + 1}</Button>
      </div>
    </FlowFrame>
  );
}
