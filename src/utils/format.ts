/** 1234 → "1,234". */
export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

/**
 * Large numbers shortened from 100,000 (M9, R4): 1234 → "1,234",
 * 99,999 → "99,999", 124,500 → "124.5K", 3,200,000 → "3.2M".
 * The exact value is in the breakdown (popovers, Flaunt Stats).
 */
export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  const one = (n: number) => n.toFixed(1).replace(/\.0$/, '');
  if (abs >= 1_000_000) return `${sign}${one(abs / 1_000_000)}M`;
  if (abs >= 100_000) return `${sign}${one(abs / 1_000)}K`;
  return formatNumber(value);
}

/** 50 → "$50", −20 → "−$20". */
export function formatMoney(value: number): string {
  return value < 0 ? `−$${formatNumber(-value)}` : `$${formatNumber(value)}`;
}

/** 35 → "+35", −5 → "−5". */
export function formatChange(value: number): string {
  return value < 0 ? `−${formatNumber(-value)}` : `+${formatNumber(value)}`;
}

/** 35 → "+$35", −5 → "−$5". */
export function formatMoneyChange(value: number): string {
  return value < 0 ? `−$${formatNumber(-value)}` : `+$${formatNumber(value)}`;
}

/** 0.0234 → "2.3%". */
export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(value < 0.1 ? 1 : 0)}%`;
}

/** [15, 40] → "15–40". */
export function formatRange([low, high]: [number, number]): string {
  return `${formatCompact(low)}–${formatCompact(high)}`;
}
