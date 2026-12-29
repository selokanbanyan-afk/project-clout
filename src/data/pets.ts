// ─────────────────────────────────────────────────────────────
// PETS (SD 7.5). Pets unlock on Summer 1; extras beyond a home's pet
// slots wait at Pet daycare. Food is a weekly cost (placeholder amounts).
// Where shop pets are bought is OPEN (SD 11.4). SAFE TO EXPERIMENT.
//
// v0.8 (M13-2, preview 12): the 21 pets the rig draws (CTRig.renderPet),
// in its four rarity tiers. The species and tiers are generated from the
// rig (data/homeSlots.ts ENGINE_PETS); the numbers below are PLACEHOLDERS.
// The older five keep their ids; the old "exotic" became the axolotl
// (save v12).
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { itemName } from '../text/items';
import { term } from '../text/terms';
import { ENGINE_PETS } from './homeSlots';

export type PetTier = 'common' | 'rare' | 'epic' | 'legendary';

export type PetDef = {
  id: string;
  name: string;
  character: string;
  tier: PetTier;
  weeklyFood: number;
  /** From which home tier the pet can live there. */
  fromHome: number;
};

/** By rarity: from which home tier, and the weekly food. PLACEHOLDERS. */
export const PET_TIER_RULES: Record<PetTier, { fromHome: number; weeklyFood: number; label: string }> = {
  common: { fromHome: 2, weeklyFood: 6, label: term('Common') },
  rare: { fromHome: 3, weeklyFood: 12, label: term('Rare') },
  epic: { fromHome: 5, weeklyFood: 25, label: term('Epic') },
  legendary: { fromHome: 7, weeklyFood: 40, label: term('Legendary') },
};

/** One line each (SD 7.5's characters for the older five; the rest are PLACEHOLDERS). */
const CHARACTER: Record<string, string> = {
  hamster: tx('Small and quiet. Shows up in photos you take at home', 'Kecil dan tenang. Ikut muncul saat kamu berfoto di rumah'),
  bunny: tx('Likes to chew cables. Shows up in photos you take at home', 'Suka menggigit kabel. Ikut muncul saat kamu berfoto di rumah'),
  cat: tx('Does whatever it wants. Shows up in photos you take at home', 'Bertindak sesuka hati. Ikut muncul saat kamu berfoto di rumah'),
  dog: tx('Always wants to go outside. Shows up in photos you take at home', 'Selalu ingin jalan-jalan. Ikut muncul saat kamu berfoto di rumah'),
  parrot: tx('Repeats what you say. Shows up in photos you take at home', 'Suka menirukan ucapanmu. Ikut muncul saat kamu berfoto di rumah'),
  axolotl: tx('An unusual water animal. Shows up in photos you take at home', 'Hewan air yang unik. Ikut muncul saat kamu berfoto di rumah'),
};

/**
 * v0.8 (shops package, Dec 19): four pets the Yin and Yang Van brings, drawn by character/neon/ct-shop-art.js
 * (loaded after the rig). Names and rarities are the art's own.
 */
export const VAN_PETS: [string, string, string][] = [['minipig', 'Mini pig', 'epic'], ['pixeldragon', 'Pixel dragon', 'legendary'], ['robotdog', 'Robot dog', 'legendary'], ['aliencat', 'Alien cat', 'legendary']];

export const PETS: PetDef[] = [...ENGINE_PETS, ...VAN_PETS].map(([id, name, tier]) => {
  const t = (tier in PET_TIER_RULES ? tier : 'common') as PetTier;
  return { id, name: itemName(name), tier: t, character: CHARACTER[id] ?? tx(`${PET_TIER_RULES[t].label} pet`, `Peliharaan ${PET_TIER_RULES[t].label.toLowerCase()}`), weeklyFood: PET_TIER_RULES[t].weeklyFood, fromHome: PET_TIER_RULES[t].fromHome };
});

export function findPet(id: string): PetDef | undefined {
  return PETS.find((p) => p.id === id);
}

/** The pets that may live in a home of this tier. */
export function petsFor(tier: number): PetDef[] {
  return PETS.filter((p) => p.fromHome <= tier);
}
