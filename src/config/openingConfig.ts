// ─────────────────────────────────────────────────────────────
// THE GAME OPENS STEP BY STEP (v0.9, ADR-106): when each part opens.
//
//   DAYS   the first parts: one theme a day, whatever the player does
//   KEYS   the later ones: `target` is what opens it (data/features.ts says
//          what is counted), `byDay` opens it anyway, so nobody gets stuck.
//          At most ONE of these opens a day, always in the morning, in the
//          order of data/features.ts.
//
// PLACEHOLDERS. SAFE TO EXPERIMENT. Keep DAYS in step with Brian's tutorial
// (data/story/tutorial.ts), which shows each of them on its day.
// ─────────────────────────────────────────────────────────────

/** Brian's tutorial runs on these days; Chapter 1's card comes the morning after. */
export const TUTORIAL_LAST_DAY = 5;

export const OPENING_DAYS = {
  goals: 2,
  look: 2,
  map: 3,
  people: 4,
  hangouts: 5,
  trend: 6,
} as const;

export const OPENING_KEYS = {
  /** Posts made. */
  equipment: { target: 8, byDay: 8 },
  /** Hangouts done. */
  out: { target: 1, byDay: 9 },
  /** Shifts worked. */
  timing: { target: 4, byDay: 10 },
  /** Followers. */
  requests: { target: 150, byDay: 11 },
  /** Equipment upgrades bought. */
  furniture: { target: 1, byDay: 12 },
  /** Dollars in hand. */
  realestate: { target: 300, byDay: 13 },
  /** Posts made. */
  series: { target: 16, byDay: 14 },
  /** Nights moderated by hand. */
  overnight: { target: 5, byDay: 15 },
  /** Followers. */
  offers: { target: 500, byDay: 16 },
  /** Goals reached. */
  van: { target: 8, byDay: 17 },
  /** Followers. */
  team: { target: 1_000, byDay: 21 },
} as const;
