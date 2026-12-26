// ─────────────────────────────────────────────────────────────
// GOING OUT, SASHA'S NEXT MOVE AND SERIES (v0.9, ADR-089): the numbers.
// Words and places: data/outings.ts, data/rivalMoves.ts, data/series.ts.
// PLACEHOLDERS. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

export const OUTING = {
  /** Places to pick from in each slot. */
  places: 3,
  /** The same meeting comes back after this many days at the earliest (sooner only when nothing else is left). */
  againDays: 12,
  /** What a choice does to the bond. */
  bond: { up: 3, down: -2 },
  /** They love it when you do this (data/hangoutMoments.ts): a little more. */
  loveBond: 1,
  /** `followers`: an event size (1 = a small ▲). `cash`: dollars. `calm`: Burnout Heat. */
  gives: { followers: 1, cash: 25, calm: -4 },
};

export const RIVAL_MOVE = {
  /** The first tease comes on this day at the earliest. */
  fromDay: 6,
  /** Days of the week (0 to 6) a tease comes in the Morning; the plan is for the next day. */
  weekdays: [1, 4],
  /** The slot the rival goes there: the Evening; earlier when you got there first the last time. */
  slot: 2,
  earlySlot: 1,
  /** Your post at the place before theirs reaches this much further. */
  beatReach: 1.2,
  /** What it does to the bond. Ignored: only from the second time in a row. */
  bond: { beat: -2, ignored: -1 },
  /** After you joined in, their post mentions you: an event size of fans. */
  joinFans: 1,
};

export const SERIES = {
  /** How much further each part reaches: part 1, 2 and 3. */
  reach: [1, 1.2, 1.5],
  /** The audience stays this many days; then each day takes a little off, never below `least`. */
  freshDays: 3,
  coolPerDay: 0.08,
  least: 1.05,
  /** Days before a new series after one has ended. */
  restDays: 2,
};
