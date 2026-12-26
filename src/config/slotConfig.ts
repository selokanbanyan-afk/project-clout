// ─────────────────────────────────────────────────────────────
// SLOT CONFIG (v0.9, ADR-087): the numbers behind slots that matter.
// Words and pictures are in data/slots.ts, the rules in game/slots.ts.
// PLACEHOLDERS, checked with a strategy simulation (ADR-087). SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

/** What each time of day is good at. An action gets the mood of the slot it starts in. */
export const SLOT_MOOD = {
  /** Morning: extra bond from a hangout. */
  bond: 2,
  /** Afternoon: job pay. */
  jobPay: 1.15,
  /** Evening: a post's new audience. */
  reach: 1.2,
  /** Night: half the posts flop, half fly. The luck of each half, in place of contentConfig LUCK. */
  night: { flop: [0.45, 0.8] as [number, number], fly: [1.25, 1.75] as [number, number], flopHaters: 0.1 },
};

/** What an action leaves for the next slot. */
export const CARRY = {
  /** The same one helps again after this many days, so no single order of the day is always best. */
  againDays: 3,
  /** Straight from a job: a "day in the life" post, or a laugh with a friend. */
  uniform: { reach: 1.15, bond: 1 },
  /** Straight from a post: someone at work recognises you. */
  buzz: { jobPay: 1.15 },
  /** Straight from a hangout: they are in your next post. */
  friend: { reach: 1.3 },
  /** After coffee: the next mini-game is easier (0–1, like the Steady hands trait). */
  coffee: { easier: 0.15 },
  /** After moderating: the next post brings this share of its usual haters. */
  notes: { haters: 0.5 },
  /** After a special action: the next post's chance of Popular. */
  high: { popular: 1.75 },
};
