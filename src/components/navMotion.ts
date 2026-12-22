// ─────────────────────────────────────────────────────────────
// NAVIGATION MOTION (v0.9): how long a leaving thing stays on screen.
//
// CSS plays the animations (styles/motion-nav.css); JavaScript only
// needs to know how long to keep a closing window, popover or tab
// mounted before removing it. The numbers are the tokens of the same
// name (tokens.css --motion-*, assets/ui/motion.json transitions_v09).
//
// The Background motion setting decides (html[data-motion]):
//   full    → the token's own time
//   reduced → a short 120 ms fade, never longer than the token
//   off     → 0: removed at once, so nothing waits for an animation
//             that never plays
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import MOTION from '../assets/ui/motion.json';

const T = MOTION.transitions_v09;

/** The token times (ms), named as in tokens.css. */
export const NAV_MS = {
  sheet: T.sheet_ms,
  sheetClose: T.sheet_close_ms,
  popoverClose: T.popover_close_ms,
  screen: T.screen_ms,
  tab: T.tab_ms,
} as const;

/** Reduced motion: every navigation change is a fade this long (MOTION_OPTIONS promises ~120 ms). */
export const REDUCED_FADE_MS = 120;

export type MotionLevel = 'full' | 'reduced' | 'off';

export function motionLevel(): MotionLevel {
  if (typeof document === 'undefined') return 'off';
  const m = document.documentElement.dataset.motion;
  // The device asking for less motion turns interface motion off (e2-motion.css).
  if (m === 'off' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'off';
  return m === 'reduced' ? 'reduced' : 'full';
}

/** How long to keep something leaving, for a token time `full` (ms). */
export function navMs(full: number): number {
  const level = motionLevel();
  if (level === 'off') return 0;
  return level === 'reduced' ? Math.min(full, REDUCED_FADE_MS) : full;
}

/**
 * Keeps a value on screen for its exit animation after it goes away.
 *   const pop = usePresence(open, NAV_MS.popoverClose);
 *   {pop.value && <div data-leaving={pop.leaving || undefined}>…}
 * While `leaving` is true the old value is still returned; with motion Off it goes at once.
 */
export function usePresence<T>(value: T | null | undefined | false, exitMs: number): { value: T | null; leaving: boolean } {
  const live = value ? value : null;
  const [kept, setKept] = useState<T | null>(live);
  const last = useRef<T | null>(live);
  if (live) last.current = live;
  useEffect(() => {
    if (live) { setKept(live); return; }
    if (kept === null) return;
    const ms = navMs(exitMs);
    if (ms <= 0) { setKept(null); return; }
    const t = window.setTimeout(() => setKept(null), ms);
    return () => window.clearTimeout(t);
  }, [live]); // eslint-disable-line react-hooks/exhaustive-deps
  if (live) return { value: live, leaving: false };
  if (kept === null || navMs(exitMs) <= 0) return { value: null, leaving: false };
  return { value: last.current, leaving: true };
}
