// ───────────────────────────────────────────────────────────
// MAIN STORY: how the Chapters are spaced (ADR-120).
// The Chapters themselves are in data/story/chapters/, the rules in game/mainStory.ts.
// SAFE TO EXPERIMENT: every number.
// ───────────────────────────────────────────────────────────

export const MAIN_STORY = {
  /** At least this many days between two parts of a Chapter. */
  gap: 1,
  /** A part that waits for more followers plays after this many days anyway, so a slow player's story goes on. Never the last part: that one waits for the tier. */
  longestWait: 5,
  /** A card waits this many days for a day without another planned card, then plays anyway. */
  quietDays: 2,
} as const;
