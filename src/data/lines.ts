// ─────────────────────────────────────────────────────────────
// LINES THAT FIT THE MOMENT (ADR-105): a caption, a take or another
// short line is either plain text (it fits anywhere, any time) or
//
//   { text, when, at, not }
//     when   the times of day it fits: ['Evening', 'Night']
//     at     the only places it fits
//     not    places it doesn't fit
//
// `fits` is the one rule that reads them. Every list of lines needs at
// least one plain line, so there is always something to say (a test
// checks: game/context.test.ts).
// ─────────────────────────────────────────────────────────────

import type { DaySlot } from '../config/gameConfig';
import type { LocationId } from './locations';

export type Line = string | { text: string; when?: DaySlot[]; at?: LocationId[]; not?: LocationId[] };
/** Where and when a line is said. A time that isn't known fits only lines without one. */
export type LineContext = { slot?: DaySlot; at?: string };

export const lineText = (line: Line): string => (typeof line === 'string' ? line : line.text);

export function fits(line: Line, { slot, at = 'home' }: LineContext): boolean {
  if (typeof line === 'string') return true;
  return (!line.when || (slot !== undefined && line.when.includes(slot)))
    && (!line.at || line.at.includes(at as LocationId))
    && !line.not?.includes(at as LocationId);
}

/** One of the lines that fit, chosen by the seed (the same seed always gives the same one). */
export function pickLine(lines: Line | Line[], seed: string, context: LineContext = {}): string {
  const all = Array.isArray(lines) ? lines : [lines];
  const open = all.filter((l) => fits(l, context));
  const list = open.length ? open : all;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return lineText(list[h % list.length]);
}
