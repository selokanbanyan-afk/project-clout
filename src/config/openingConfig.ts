// ─────────────────────────────────────────────────────────────
// THE GAME OPENS STEP BY STEP (v0.9, ADR-106): when each part opens.
//
//   DAYS   the first parts: one theme a day, whatever the player does
//   KEYS   the later ones: `target` is what opens it (data/features.ts says
//          what is counted), `byDay` opens it anyway, so nobody gets stuck
//          (none: only the target opens it).
//          They open one at a time, at least OPENING_GAP days apart, always in
//          the morning, in the order of data/features.ts. One with `ahead`
//          goes first once its target is reached.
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

type OpeningKeys = Record<'equipment' | 'out' | 'timing' | 'requests' | 'realestate' | 'furniture' | 'series' | 'overnight' | 'offers' | 'van' | 'team', { target: number; byDay?: number; ahead?: boolean }>;

/** Days from one opening to the next (2 = every second day), so there is time to try each one. `byDay` follows it. */
export const OPENING_GAP = 2;

export const OPENING_KEYS: OpeningKeys = {
  /** Posts made. */
  equipment: { target: 8, byDay: 8 },
  /** Hangouts done. */
  out: { target: 1, byDay: 10 },
  /** Shifts worked. */
  timing: { target: 4, byDay: 12 },
  /** Dollars in hand. */
  realestate: { target: 300, byDay: 14 },
  /** Followers. */
  requests: { target: 150, byDay: 16 },
  /** Equipment upgrades bought. */
  furniture: { target: 1, byDay: 18 },
  /** Posts made. */
  series: { target: 16, byDay: 20 },
  /** Nights moderated by hand. */
  overnight: { target: 5, byDay: 22 },
  /** Followers. */
  offers: { target: 500, byDay: 24 },
  /** Goals reached. */
  van: { target: 8, byDay: 26 },
  /** Followers (Rising). No latest day: the team waits for these, however long it takes (lead, Dec 30). */
  team: { target: 10_000, ahead: true },
};
