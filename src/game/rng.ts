// A random-number source: returns a number from 0 (inclusive) to 1.
// The game uses Math.random; tests and the simulation pass a seeded
// one so every run is repeatable.

export type Rng = () => number;

/** Looks Math.random up on each call, so a seeded Math.random (tests, simulation) reaches every roll. */
export const defaultRng: Rng = () => Math.random();

/** A small seeded generator (mulberry32): the same seed always gives the same sequence. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
