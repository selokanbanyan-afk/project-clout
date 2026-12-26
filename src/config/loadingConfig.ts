// ─────────────────────────────────────────────────────────────
// LOADING SCREENS (v0.9, ADR-081): the numbers behind the two
// loaders (app/preload.ts, story/LoadingScreen.tsx).
//
//   menu – before the title, once per page: fonts, the theme's
//          background pictures, the title music. Ends on "Tap to start".
//   game – after New Game or Continue: music, scenes, story, room,
//          games. It waits until all of it is really here (ADR-091).
//
// A step's bar creeps towards its share while the step works (most
// steps can't say how far they are), then jumps to full when it is done.
// ─────────────────────────────────────────────────────────────

export type LoadStepId = 'look' | 'music' | 'scenes' | 'story' | 'room' | 'games' | 'shops';

/** weight: its part of the bar; expectMs: how long it usually takes on a phone on 4G (only paces the creep). */
export const LOAD_STEPS: Record<LoadStepId, { weight: number; expectMs: number }> = {
  look: { weight: 1, expectMs: 800 },
  music: { weight: 2, expectMs: 2500 },
  scenes: { weight: 4, expectMs: 4000 },
  story: { weight: 1, expectMs: 1200 },
  room: { weight: 2, expectMs: 1200 },
  games: { weight: 2, expectMs: 2500 },
  shops: { weight: 3, expectMs: 3500 },
};

export const LOADING = {
  /** The menu loader shows "Tap to start" after this long even if something is still loading (ms). */
  menuTimeoutMs: 8000,
  /** A track that is here but takes longer than this to unpack isn't waited for: it starts by itself (ms). */
  musicUnpackMs: 8000,
  /** About how big the scene engine is, unpacked (bytes): only moves the bar. */
  engineBytes: 6_600_000,
  /** Once shown, the game loader stays at least this long, so it never flickers (ms, from its fade-in). */
  gameMinMs: 700,
  /** A creeping step never goes past this part of its share before it is really done. */
  creepMax: 0.9,
  /** A window whose pictures aren't here yet gets a loading cover after this long, so a quick one never flickers (ms). */
  veilAfterMs: 120,
  /** With nothing left to download, a window isn't covered longer than this (ms). */
  veilMaxMs: 8000,
  /** How often the bar is redrawn (ms). */
  tickMs: 100,
} as const;

/** Downloads (utils/download.ts): how patient they are. */
export const DOWNLOAD = {
  /** No new bytes for this long: the request is dropped and asked again (ms). */
  stallMs: 10000,
  /** Waits between tries; the last one repeats until it works (ms). */
  waitMs: [300, 1000, 2500, 5000] as readonly number[],
  /** "Slow connection. Retrying again" stays up at least this long (ms). */
  retryShownMs: 3000,
  /** Files on their way at the same time. */
  atOnce: 8,
  /** How often a picture shown later (a shop's shelf) is asked for again. */
  pictureTries: 6,
} as const;
