// ─────────────────────────────────────────────────────────────
// STARTING TRAITS (Milestone 6, v0.5). Chosen when a creator is
// made; the day-6 test creator gets a random one. Each trait is a
// small permanent nudge that suits a play style. No trait should be
// strictly best (SD 4.7: "no pairing should be strictly best").
//
// The first four come from the two-shot build; the last four are
// new (Dec 15). SAFE TO EXPERIMENT: the numbers are placeholders.
// ─────────────────────────────────────────────────────────────

export type TraitId = 'wholesome' | 'edgy' | 'hustler' | 'charming' | 'thrifty' | 'night-owl' | 'steady-hands' | 'thick-skin';

export type TraitDef = {
  id: TraitId;
  name: string;
  /** One line shown when choosing. */
  note: string;
  /** Starting hater share for a new creator (reputation score), if different from the default. */
  startHaterShare?: number;
};

export const TRAITS: TraitDef[] = [
  { id: 'wholesome', name: 'Wholesome', note: 'Heat cools 1 extra point a night', startHaterShare: 0.14 },
  { id: 'edgy', name: 'Edgy', note: 'Spicy posts reach 10% more people', startHaterShare: 0.26 },
  { id: 'hustler', name: 'Hustler', note: 'Jobs pay 10% more' },
  { id: 'charming', name: 'Charming', note: 'Creators warm to you 50% faster' },
  { id: 'thrifty', name: 'Thrifty', note: 'Living costs 10% less' },
  { id: 'night-owl', name: 'Night owl', note: 'Night actions pay and grow 15% more' },
  { id: 'steady-hands', name: 'Steady hands', note: 'Mini-games are a step easier' },
  { id: 'thick-skin', name: 'Thick skin', note: 'Outrage Heat rises 15% slower' },
];

/** What each trait changes. Read through `traitValue` so a missing trait means "no change". */
export const TRAIT_EFFECTS = {
  /** Extra Heat cooling each night. */
  nightCooling: { wholesome: 1 } as Partial<Record<TraitId, number>>,
  /** Reach multiplier on Spicy posts. */
  spicyReach: { edgy: 1.1 } as Partial<Record<TraitId, number>>,
  /** Job pay multiplier. */
  jobPay: { hustler: 1.1 } as Partial<Record<TraitId, number>>,
  /** Bond gain multiplier (M11: was rapport). */
  bond: { charming: 1.5 } as Partial<Record<TraitId, number>>,
  /** Living cost multiplier. */
  livingCost: { thrifty: 0.9 } as Partial<Record<TraitId, number>>,
  /** Reward multiplier for actions that start in the Night slot. */
  nightReward: { 'night-owl': 1.15 } as Partial<Record<TraitId, number>>,
  /** Taken off mini-game difficulty (0–1). */
  easierGames: { 'steady-hands': 0.15 } as Partial<Record<TraitId, number>>,
  /** Multiplier on Outrage Heat rises. */
  outrageHeat: { 'thick-skin': 0.85 } as Partial<Record<TraitId, number>>,
};

export function findTrait(id: string): TraitDef | undefined {
  return TRAITS.find((t) => t.id === id);
}

/** A trait's value for one effect, or `fallback` when this trait doesn't have it. */
export function traitValue(effect: keyof typeof TRAIT_EFFECTS, trait: string | undefined, fallback: number): number {
  return (TRAIT_EFFECTS[effect] as Record<string, number>)[trait ?? ''] ?? fallback;
}

/** A random trait (the day-6 test creator, or "Surprise me"). */
export function randomTrait(rng: () => number = Math.random): TraitId {
  return TRAITS[Math.floor(rng() * TRAITS.length)].id;
}
