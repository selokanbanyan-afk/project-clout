// ─────────────────────────────────────────────────────────────
// PET NUMBERS (ADR-122). Personalities are in data/pets.ts, the cards
// in data/petEvents.ts, the rules in game/pets.ts.
// Nothing here punishes waiting: friendship never goes down by itself.
// PLACEHOLDER numbers. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

/** Friendship points for each level: New, Friendly, Close, Best friends. */
export const PET_LEVELS = [0, 8, 25, 60];

/** Time with the pet: one slot, once a day. `heat` cools Burnout. */
export const PET_PLAY = { bond: 3, loved: 2, hated: -2, heat: -6 };

/** A photo starring the pet, at home. */
export const PET_POST = {
  bond: 2,
  /** More new people, by friendship level. */
  reach: [1.05, 1.1, 1.15, 1.2],
  /** And by how rare the pet is. */
  rare: { common: 0, rare: 0.02, epic: 0.04, legendary: 0.06 },
  /** Another one within this many days reaches fewer people instead. */
  restDays: 3,
  tired: 0.9,
  /** With an account of its own (the last friendship card). */
  account: 0.05,
};

/** Followers of a pet's own account: this share of yours for each friendship point, up to `max`. Only shown. */
export const PET_ACCOUNT = { perPoint: 0.004, max: 0.6 };

/** How much likelier the personality makes its one thing, by friendship level. Only chances, never amounts. */
export const PET_PERK = [1.1, 1.2, 1.3, 1.4];

/** Cards about the pet: after time with it, or a post from home. */
export const PET_EVENTS = { chance: 0.35, gapDays: 4, againDays: 40 };

export const PET_NAME_MAX = 12;
