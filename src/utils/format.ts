/** 1234 → "1,234". */
export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

/** Large numbers shortened: 1234 → "1.2K", 3_400_000 → "3.4M" (SD 2.3). */
export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`;
  if (abs >= 10_000) return `${(value / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}K`;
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
