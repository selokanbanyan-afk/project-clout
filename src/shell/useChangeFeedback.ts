// ─────────────────────────────────────────────────────────────
// CHANGE FEEDBACK (M9, R2; values from src/assets/ui/motion.json).
//
// When a resource changes, its well:
//   - counts to the new value (0.4 s; 0.9 s for a big change),
//   - shows a signed chip beside it (2.5 s; 4 s for a big change),
//   - rings once in the gain or loss colour (0.3 s).
// A BIG change is a tier change, or a gain of 100% or more of the
// value before it (the value at least doubles).
// Changes inside the same second add into one chip (at most one chip
// per well per second); the count-up restarts from the shown value.
// Reduced and Off: the number jumps, no ring; the chip still shows
// (theme-e.css removes its movement).
// Hold: while a day-flow card (a result, an event, the tally) is up,
// the chip stays (`held`), and when the card closes it plays again
// in full, so the player sees the change once they look up. v0.9:
// the number also waits under the card and counts (with the ring)
// once it closes.
// v0.9: a game that is REPLACED (a new game, a loaded save, the
// demo behind the title) is not a change: the number just jumps,
// with no chip. So does anything while a front screen is up.
//
// Interface only: nothing here touches the game state.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import MOTION from '../assets/ui/motion.json';
import { useFront } from '../app/front';
import { useUiSettings } from '../app/uiSettings';
import { getState, subscribe } from '../game/store';
import type { GameState } from '../game/types';

export type Chip = { key: number; delta: number; big: boolean; held?: boolean };

const FB = MOTION.change_feedback;
const BATCH_MS = 1000 / FB.batching.max_chips_per_well_per_s;

export function isBigChange(before: number, after: number, tierChanged: boolean): boolean {
  if (tierChanged) return true;
  const gain = after - before;
  return gain > 0 && before > 0 && gain >= before;
}

/**
 * The number shown `elapsed` ms into a count from `from` to `to` that lasts `duration` ms (ease-out).
 * Clamped: a frame time a little before the start (requestAnimationFrame's time is the frame's,
 * which can be earlier than the moment the count began) shows `from`, never a step the wrong way.
 */
export function countAt(from: number, to: number, elapsed: number, duration: number): number {
  const k = duration <= 0 ? 1 : Math.min(1, Math.max(0, elapsed / duration));
  if (k >= 1) return to;
  const eased = 1 - Math.pow(1 - k, 3);
  return Math.round(from + (to - from) * eased);
}

/**
 * The whole game was replaced (a new game, a loaded save, Restart): every part of it is new at once.
 * Ordinary play never replaces the look, the owned things, Flaunt, the player and the goals in one step.
 */
export function isReplacement(before: GameState, after: GameState): boolean {
  return before !== after && before.player !== after.player && before.look !== after.look && before.owned !== after.owned && before.flaunt !== after.flaunt && before.progress !== after.progress;
}

// Counts replacements, so the wells can tell a new game from a change in this one.
let replaced = 0;
let seen: GameState = getState();
subscribe(() => {
  const next = getState();
  if (isReplacement(seen, next)) replaced++;
  seen = next;
});

export function useChangeFeedback(value: number, tierOf?: (v: number) => string, hold = false) {
  const { motion } = useUiSettings();
  const front = useFront();
  const [shown, setShown] = useState(value);
  const [chip, setChip] = useState<Chip | null>(null);
  const [ring, setRing] = useState<'gain' | 'loss' | null>(null);
  const prev = useRef(value);
  const shownRef = useRef(value);
  const batch = useRef<{ start: number; from: number; delta: number; key: number } | null>(null);
  const timers = useRef<number[]>([]);
  const holdRef = useRef(hold);
  holdRef.current = hold;
  /** A held chip is on screen: further changes add into it until it is released. */
  const heldOpen = useRef(false);
  const raf = useRef<number | null>(null);
  /** The value waiting under a card: it counts (and rings) when the card closes. */
  const pending = useRef<{ value: number; big: boolean; delta: number } | null>(null);
  const chipRef = useRef(chip);
  chipRef.current = chip;
  const game = useRef(replaced);
  const frontRef = useRef(front);
  frontRef.current = front;

  useEffect(() => () => { timers.current.forEach(clearTimeout); if (raf.current) cancelAnimationFrame(raf.current); }, []);

  const timingFor = (big: boolean) => (motion === 'full' ? (big ? FB.big : FB.normal) : FB[motion]);

  /** Ring once and count from what is on screen now to `target`. */
  const play = (target: number, delta: number, big: boolean) => {
    const timing = timingFor(big);
    if (timing.ring_ms > 0) {
      setRing(delta >= 0 ? 'gain' : 'loss');
      timers.current.push(window.setTimeout(() => setRing(null), timing.ring_ms));
    }
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    if (timing.count_ms <= 0) {
      shownRef.current = target;
      setShown(target);
      return;
    }
    const from = shownRef.current;
    const t0 = performance.now();
    const step = (t: number) => {
      const v = countAt(from, target, t - t0, timing.count_ms);
      shownRef.current = v;
      setShown(v);
      raf.current = v === target && t - t0 >= timing.count_ms ? null : requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const before = prev.current;
    if (value === before) return;
    prev.current = value;

    // A new game (or the demo behind the title): show the number as it is, no chip, no count.
    if (game.current !== replaced || frontRef.current !== null) {
      game.current = replaced;
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = null;
      batch.current = null;
      heldOpen.current = false;
      pending.current = null;
      shownRef.current = value;
      setShown(value);
      setChip(null);
      setRing(null);
      return;
    }
    const now = performance.now();

    // Batch: a change inside the open second joins the current chip.
    let b = batch.current;
    if (b && (now - b.start < BATCH_MS || (holdRef.current && heldOpen.current))) b = { ...b, delta: b.delta + (value - before) };
    else b = { start: now, from: before, delta: value - before, key: (b?.key ?? 0) + 1 };
    batch.current = b;

    const big = isBigChange(b.from, value, tierOf ? tierOf(b.from) !== tierOf(value) : false);
    const timing = timingFor(big);

    heldOpen.current = holdRef.current;
    setChip({ key: b.key, delta: b.delta, big, held: holdRef.current });
    if (holdRef.current) {
      // Under a card: the number waits; it counts when the card closes (with the chip again).
      pending.current = { value, big, delta: b.delta };
      return;
    }
    timers.current.push(window.setTimeout(() => setChip((c) => (c && c.key === b!.key && !c.held ? null : c)), big && motion === 'full' ? FB.big.chip_ms : timing.chip_ms));
    play(value, b.delta, big);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, motion, tierOf]);

  // After every render: this well has seen the game as it is now (a replacement that left this number alone is done with).
  useEffect(() => { game.current = replaced; });

  // The card closed: play the held chip again, count to the new number, then let the chip go.
  useEffect(() => {
    if (hold) return;
    heldOpen.current = false;
    const held = chipRef.current;
    if (held?.held) {
      const { key, big } = held;
      setChip({ ...held, held: false });
      const ms = big && motion === 'full' ? FB.big.chip_ms : timingFor(big).chip_ms;
      timers.current.push(window.setTimeout(() => setChip((c) => (c && c.key === key && !c.held ? null : c)), ms));
    }
    const waiting = pending.current;
    pending.current = null;
    if (waiting) play(waiting.value, waiting.delta, waiting.big);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hold]);

  return { shown, chip, ring };
}
