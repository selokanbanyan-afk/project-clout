// ─────────────────────────────────────────────────────────────
// STARTING TRAITS (Milestone 6, v0.5). Chosen when a creator is
// made; the day-6 test creator gets a random one. Each trait is a
// small permanent nudge that suits a play style. No trait should be
// strictly best (SD 4.7: "no pairing should be strictly best").
//
// The first four come from the two-shot build; the last four are
// new (Dec 15). SAFE TO EXPERIMENT: the numbers are placeholders.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';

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
  { id: 'wholesome', name: tx('Wholesome', 'Wholesome'), note: tx('Heat drops 1 extra point every night, and you start with fewer haters', 'Heat turun 1 poin ekstra setiap malam, dan haters awalmu lebih sedikit'), startHaterShare: 0.14 },
  { id: 'edgy', name: tx('Edgy', 'Nyeleneh'), note: tx('Spicy posts reach 10% more people, but you start with more haters', 'Post Spicy menjangkau 10% lebih banyak orang, tapi haters awalmu lebih banyak'), startHaterShare: 0.26 },
  { id: 'hustler', name: tx('Hustler', 'Pekerja keras'), note: tx('Jobs pay 10% more', 'Meningkatkan bayaran kerja sebesar 10%') },
  { id: 'charming', name: tx('Charming', 'Supel'), note: tx('You get closer to other people 50% faster', 'Kedekatan dengan orang lain naik 50% lebih cepat') },
  { id: 'thrifty', name: tx('Thrifty', 'Hemat'), note: tx('Living costs are 10% lower', 'Menurunkan biaya hidup sebesar 10%') },
  { id: 'night-owl', name: tx('Night owl', 'Anak malam'), note: tx('What you do at night earns 15% more money and followers', 'Kegiatan di slot Malam menghasilkan 15% lebih banyak uang dan followers') },
  { id: 'steady-hands', name: tx('Steady hands', 'Tangan stabil'), note: tx('Mini-games are a little easier', 'Mini-game sedikit lebih mudah') },
  { id: 'thick-skin', name: tx('Thick skin', 'Muka tebal'), note: tx('Heat from Outrage rises 15% slower', 'Heat Outrage naik 15% lebih lambat') },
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
