// ─────────────────────────────────────────────────────────────
// CASH BREAKDOWN (M9, R3): today's money, line by line, opened from
// the Cash well's popover. Read-only (shell/cashLedger.ts).
// ─────────────────────────────────────────────────────────────

import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { cashLedger, dueTonight, nextWeeklyCost } from '../../shell/cashLedger';
import { royalties } from '../../game/selectors';
import { formatMoney, formatMoneyChange } from '../../utils/format';
import { tx } from '../../text/language';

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
            <td>{tx('Still due tonight', 'Sisa biaya malam ini')}{due.weekly ? tx(' (with the weekly costs)', ' (dengan biaya mingguan)') : ''}</td>
            <td className={due.total ? 'is-loss' : ''}>{formatMoneyChange(-due.total)}</td>
          </tr>
          {!state.day.settledCosts && royalties(state) > 0 && (
            <tr>
              <td>{tx('Royalties tonight', 'Royalti malam ini')}</td>
              <td className="is-gain">{formatMoneyChange(royalties(state))}</td>
            </tr>
          )}
          {weekly && !due.weekly && (
            <tr>
              <td>{tx('Weekly costs', 'Biaya mingguan')} ({tx('day', 'hari')} {weekly.day})</td>
              <td className="is-loss">{formatMoneyChange(-weekly.amount)}</td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="small muted">{tx('Living costs are paid slot by slot. Sleep early and you still pay for the whole day.', 'Biaya hidup dibayar per slot. Tidur lebih awal pun tetap bayar satu hari penuh.')}</p>
    </>
  );
}
