// ───────────────────────────────────────────────────────────
// MAIN STORY: how the Chapters are spaced (ADR-120, ADR-121).
// The Chapters themselves are in data/story/chapters/ (each part has its own gap and quest), the rules in game/mainStory.ts.
// SAFE TO EXPERIMENT: every number.
// ───────────────────────────────────────────────────────────

export const MAIN_STORY = {
  /** A card waits this many days for a day without another planned card, then plays anyway. */
  quietDays: 2,
  /** A side quest's card comes at least this many days after the Chapter's last card. (The next part keeps its own day.) */
  sideGap: 2,
  /** Side quests going on at the same time, at most. */
  sidesOpen: 2,
} as const;
