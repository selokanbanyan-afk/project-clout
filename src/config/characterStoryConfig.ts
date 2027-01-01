// ───────────────────────────────────────────────────────────
// CHARACTER STORIES: when they start and how they are spaced (ADR-119).
// The stories themselves are in data/characters/, the rules in game/characterStories.ts.
// SAFE TO EXPERIMENT: every number.
// ───────────────────────────────────────────────────────────

export const CHARACTER_STORIES = {
  /** No story starts before this day: the first twenty days are planned already. */
  fromDay: 21,
  /** At least this many days between two parts of one story (a story can ask for more: its own `gap`). */
  gap: 6,
  /** Days from the last part to the ending (their post, and the line in your shared history). */
  endGap: 2,
  /** Stories going at once. Brian's and the twins' don't count; a paused or waiting story doesn't either. */
  atOnce: 2,
  /** Days between the starts of two stories that count: a player with many friends has them for about three years. */
  startGap: 26,
  /** A day brings at most this many story cards, and this many story messages. */
  cardsPerDay: 1,
  messagesPerDay: 2,
  /** At this bond or lower, a story breaks off; it can be mended from `mendAt` up. */
  fallOutAt: -5,
  mendAt: 0,
} as const;
