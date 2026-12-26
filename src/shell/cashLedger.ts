// ─────────────────────────────────────────────────────────────
// CASH LEDGER (M9, R3): today's money, line by line, for the Cash
// popover and the Cash breakdown sheet. Read-only: built from the
// day state (start-of-day money, each action's earnings, contract
// pay, living costs, tonight's settled costs). Nothing is charged
// or paid here; the numbers come from the same selectors the end
// of the day uses.
// ─────────────────────────────────────────────────────────────

import { DAY_SLOTS, DAYS_PER_WEEK } from '../config/gameConfig';
import { actionName } from '../data/actions';
import { jobTitle } from '../data/jobGrades';
import { calendar, getDailyFixedCosts, getHouseholdTax, getTier, getWeeklyCosts, livingCostPerSlot } from '../game/selectors';
import type { GameState } from '../game/types';
import { tx } from '../text/language';

export type LedgerRow = { label: string; amount: number; kind: 'plain' | 'change' | 'total' };

/** Costs still to be taken tonight (0 once the day's costs are settled). */
export function dueTonight(state: GameState): { living: number; fixed: number; tax: number; weekly: number; total: number } {
  if (state.day.settledCosts) return { living: 0, fixed: 0, tax: 0, weekly: 0, total: 0 };
  const living = Math.max(0, DAY_SLOTS.length - state.day.slotsCharged) * livingCostPerSlot(state);
  const fixed = getDailyFixedCosts(state);
  const tax = getHouseholdTax(state);
  const weekly = calendar(state.player.day).weeklyCostsDue ? getWeeklyCosts(state) : 0;
  return { living, fixed, tax, weekly, total: living + fixed + tax + weekly };
}

/** The next weekly payday and its amount (null when there are no weekly costs). */
export function nextWeeklyCost(state: GameState): { day: number; amount: number } | null {
  const amount = getWeeklyCosts(state);
  if (amount <= 0) return null;
  const { dayOfWeek } = calendar(state.player.day);
  return { day: state.player.day + (DAYS_PER_WEEK - dayOfWeek), amount };
}

export function livingCostsToday(state: GameState): { paid: number; total: number } {
  return { paid: state.day.livingCosts, total: DAY_SLOTS.length * livingCostPerSlot(state) };
}

/** Start of day → each earning → costs so far → now. "Other" covers shopping, events and the rest. */
export function cashLedger(state: GameState): LedgerRow[] {
  const { day, player } = state;
  const rows: LedgerRow[] = [{ label: tx('Start of day', 'Awal hari'), amount: day.start.money, kind: 'plain' }];
  let accounted = day.start.money;
  for (const entry of day.log) {
    if (!entry.money) continue;
    rows.push({ label: `${jobTitle(entry.actionId, getTier(player), actionName(entry.actionId))}${entry.mode === 'auto' ? tx(' · auto', ' · otomatis') : ''}`, amount: entry.money, kind: 'change' });
    accounted += entry.money;
  }
  if (day.contractPay) {
    rows.push({ label: tx('Brand contracts', 'Kontrak brand'), amount: day.contractPay, kind: 'change' });
    accounted += day.contractPay;
  }
  if (day.royalties) {
    rows.push({ label: tx('Royalties from old posts', 'Royalti dari post lama'), amount: day.royalties, kind: 'change' });
    accounted += day.royalties;
  }
  rows.push({ label: tx('Living costs so far', 'Biaya hidup sejauh ini'), amount: day.livingCosts ? -day.livingCosts : 0, kind: 'change' });
  accounted -= day.livingCosts;
  if (day.settledCosts) {
    const settled = day.settledCosts.fixed + day.settledCosts.weekly + day.settledCosts.tax;
    if (settled) rows.push({ label: tx('Tonight\'s costs', 'Biaya malam ini'), amount: -settled, kind: 'change' });
    accounted -= settled;
  }
  const other = player.money - accounted;
  if (other !== 0) rows.push({ label: tx('Goals, events, shopping and other', 'Target, event, belanja, dan lainnya'), amount: other, kind: 'change' });
  rows.push({ label: tx('Now', 'Sekarang'), amount: player.money, kind: 'total' });
  return rows;
}
