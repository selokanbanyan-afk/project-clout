// ─────────────────────────────────────────────────────────────
// CASH BREAKDOWN (M9, R3): today's money, line by line, opened from
// the Cash well's popover. Read-only (shell/cashLedger.ts).
// ─────────────────────────────────────────────────────────────

import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { cashLedger, dueTonight, nextWeeklyCost } from '../../shell/cashLedger';
import { royalties } from '../../game/selectors';
import { formatMoney, formatMoneyChange } from '../../utils/format';

export function CashBreakdown(_props: PanelProps) {
  const state = useGameState();
  const rows = cashLedger(state);
  const due = dueTonight(state);
  const weekly = nextWeeklyCost(state);
  return (
    <>
      <table className="breakdown">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={r.kind === 'total' ? 'is-total' : ''}>
              <td>{r.label}</td>
              <td className={r.kind === 'change' ? (r.amount >= 0 ? 'is-gain' : 'is-loss') : ''}>{r.kind === 'change' ? formatMoneyChange(r.amount) : formatMoney(r.amount)}</td>
            </tr>
          ))}
          <tr>
            <td>Still due tonight{due.weekly ? ' (with the weekly costs)' : ''}</td>
            <td className={due.total ? 'is-loss' : ''}>{formatMoneyChange(-due.total)}</td>
          </tr>
          {!state.day.settledCosts && royalties(state) > 0 && (
            <tr>
              <td>Royalties tonight</td>
              <td className="is-gain">{formatMoneyChange(royalties(state))}</td>
            </tr>
          )}
          {weekly && !due.weekly && (
            <tr>
              <td>Weekly costs (day {weekly.day})</td>
              <td className="is-loss">{formatMoneyChange(-weekly.amount)}</td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="small muted">Living costs are taken one share per slot as the day passes. Sleeping early still pays the full day.</p>
    </>
  );
}
