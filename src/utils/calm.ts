// ─────────────────────────────────────────────────────────────
// CALM MOMENTS (ADR-115): work that can wait a moment (pictures of posts,
// painting the town ahead) waits until no screen is opening, and then for
// a moment when the browser has nothing else to do. A menu opening then
// has the phone to itself and doesn't stutter.
// ─────────────────────────────────────────────────────────────

let until = 0;

/** A screen starts opening or closing: keep quiet for a while (ms). */
export function keepQuiet(ms: number): void { until = Math.max(until, performance.now() + ms); }

const pause = (ms: number) => new Promise<void>((ok) => { setTimeout(ok, ms); });
/** The browser's next free moment (Safari can't say, so there it is simply a little later). */
const idle = () => new Promise<void>((ok) => {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => ok(), { timeout: 250 });
  else setTimeout(ok, 40);
});

/** Done when nothing is opening and the browser is free. */
export async function calm(): Promise<void> {
  for (let wait = until - performance.now(); wait > 0; wait = until - performance.now()) await pause(wait);
  await idle();
}
