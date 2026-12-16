// ─────────────────────────────────────────────────────────────
// CHANGE FEEDBACK (M9, R2; values from src/assets/ui/motion.json).
//
// When a resource changes, its well:
//   - counts to the new value (0.4 s; 0.9 s for a big change),
//   - shows a signed chip beside it (1.5 s; 3 s for a big change),
//   - rings once in the gain or loss colour (0.3 s).
// A BIG change is a tier change, or a gain of 100% or more of the
// value before it (the value at least doubles).
// Changes inside the same second add into one chip (at most one chip
// per well per second); the count-up restarts from the shown value.
// Reduced and Off: the number jumps, no ring; the chip still shows
// (theme-e.css removes its movement).
//
// Interface only: nothing here touches the game state.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import MOTION from '../assets/ui/motion.json';
import { useUiSettings } from '../app/uiSettings';

export type Chip = { key: number; delta: number; big: boolean };

const FB = MOTION.change_feedback;
const BATCH_MS = 1000 / FB.batching.max_chips_per_well_per_s;

export function isBigChange(before: number, after: number, tierChanged: boolean): boolean {
  if (tierChanged) return true;
  const gain = after - before;
  return gain > 0 && before > 0 && gain >= before;
}

export function useChangeFeedback(value: number, tierOf?: (v: number) => string) {
  const { motion } = useUiSettings();
  const [shown, setShown] = useState(value);
  const [chip, setChip] = useState<Chip | null>(null);
  const [ring, setRing] = useState<'gain' | 'loss' | null>(null);
  const prev = useRef(value);
  const shownRef = useRef(value);
  const batch = useRef<{ start: number; from: number; delta: number; key: number } | null>(null);
  const timers = useRef<number[]>([]);
  const raf = useRef<number | null>(null);

  useEffect(() => () => { timers.current.forEach(clearTimeout); if (raf.current) cancelAnimationFrame(raf.current); }, []);

  useEffect(() => {
    const before = prev.current;
    if (value === before) return;
    prev.current = value;
    const now = performance.now();

    // Batch: a change inside the open second joins the current chip.
    let b = batch.current;
    if (b && now - b.start < BATCH_MS) b = { ...b, delta: b.delta + (value - before) };
    else b = { start: now, from: before, delta: value - before, key: (b?.key ?? 0) + 1 };
    batch.current = b;

    const big = isBigChange(b.from, value, tierOf ? tierOf(b.from) !== tierOf(value) : false);
    const timing = motion === 'full' ? (big ? FB.big : FB.normal) : FB[motion];

    setChip({ key: b.key, delta: b.delta, big });
    timers.current.push(window.setTimeout(() => setChip((c) => (c && c.key === b!.key ? null : c)), big && motion === 'full' ? FB.big.chip_ms : timing.chip_ms));
    if (timing.ring_ms > 0) {
      setRing(b.delta >= 0 ? 'gain' : 'loss');
      timers.current.push(window.setTimeout(() => setRing(null), timing.ring_ms));
    }

    // Count from what is on screen now to the new value.
    if (raf.current) cancelAnimationFrame(raf.current);
    if (timing.count_ms <= 0) {
      shownRef.current = value;
      setShown(value);
      return;
    }
    const from = shownRef.current;
    const t0 = now;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / timing.count_ms);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = k >= 1 ? value : Math.round(from + (value - from) * eased);
      shownRef.current = v;
      setShown(v);
      raf.current = k < 1 ? requestAnimationFrame(step) : null;
    };
    raf.current = requestAnimationFrame(step);
  }, [value, motion, tierOf]);

  return { shown, chip, ring };
}
