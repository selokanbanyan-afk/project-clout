// ─────────────────────────────────────────────────────────────
// LOADING SCREENS (v0.9, ADR-081): the numbers behind the two
// loaders (app/preload.ts, story/LoadingScreen.tsx).
//
//   menu – before the title, once per page: fonts, the theme's
//          background pictures, the title music. Ends on "Tap to start".
//   game – after New Game or Continue: music, scenes, story, room.
//
// A step's bar creeps towards its share while the step works (most
// steps can't say how far they are), then jumps to full when it is done.
// ─────────────────────────────────────────────────────────────

export type LoadStepId = 'look' | 'music' | 'scenes' | 'story' | 'room';

/** weight: its part of the bar; expectMs: how long it usually takes on a phone on 4G (only paces the creep). */
export const LOAD_STEPS: Record<LoadStepId, { weight: number; expectMs: number }> = {
  look: { weight: 1, expectMs: 800 },
  music: { weight: 2, expectMs: 2500 },
  scenes: { weight: 4, expectMs: 4000 },
  story: { weight: 1, expectMs: 1200 },
  room: { weight: 2, expectMs: 1200 },
};

export const LOADING = {
  /** The menu loader shows "Tap to start" after this long even if something is still loading (ms). */
  menuTimeoutMs: 8000,
  /** The game loader goes on after this long whatever is left (the game shows plain stages until the engine comes; ms). */
  gameTimeoutMs: 25000,
  /** Once shown, the game loader stays at least this long, so it never flickers (ms, from its fade-in). */
  gameMinMs: 700,
  /** A creeping step never goes past this part of its share before it is really done. */
  creepMax: 0.9,
  /** How often the bar is redrawn (ms). */
  tickMs: 100,
} as const;
