// The Van's rules as plain functions: no React, no saved state, nothing changed in place.
// Same odds and guarantees as the approved simulation.
import { VAN_POOL } from '../data/vanPool.js';

export const RARITIES = ['Common', 'Rare', 'Epic', 'Legendary'];
/** Epic or better within 30 boxes, Legendary within 120, counted per box, only where that box can hold it. */
export const VAN_GUARANTEE = { epicWithin: 30, legendaryWithin: 120 };
/** Tokens for something you already have, times the box number (1 to 7). */
export const VAN_TOKENS = { Common: 1, Rare: 2, Epic: 6, Legendary: 18 };
/** Tokens to swap for an item of your choice in the Collection. */
export const VAN_SWAP_COST = { Common: 15, Rare: 90, Epic: 450, Legendary: 1800 };
/** One pet in this many is shiny. */
export const shinyOneIn = (rarity) => (rarity === 'Legendary' ? 100 : 50);

const pick = (list, rng) => list[Math.floor(rng() * list.length)];

/** A pet find. A pet you already have always brings a skin you don't have yet. */
export function rollPet(item, pets, rng = Math.random) {
  const mine = pets.filter((p) => p.species === item.species);
  const coats = item.skins.filter((s) => !mine.some((p) => !p.shiny && p.coat === s.id));
  const shinies = item.shinies.filter((s) => !mine.some((p) => p.shiny === s.id));
  const shiny = shinies.length > 0 && rng() < 1 / shinyOneIn(item.rarity);
  if (!shiny && !coats.length) return { pet: null, duplicate: true, newSkin: false };
  const pet = { species: item.species, coat: shiny ? item.skins[0].id : pick(coats, rng).id, accessories: [] };
  if (shiny) pet.shiny = pick(shinies, rng).id;
  return { pet, duplicate: false, newSkin: mine.length > 0 };
}

/**
 * Open one box.
 * counter: { sinceEpic, sinceLegendary } for this box. owned: { ids: string[], pets: OwnedPet[] }.
 * Returns the find, the new counter and the tokens to add. Saving them is the caller's job.
 */
export function rollVanBox(boxId, counter, owned, rng = Math.random) {
  const box = VAN_POOL.boxes.find((b) => b.id === boxId);
  if (!box) throw new Error(`Unknown van box: ${boxId}`);
  const has = (r) => box.odds[r] > 0;
  let left = rng() * 100;
  let rarity = RARITIES.find((r) => (left -= box.odds[r]) < 0) ?? RARITIES.filter(has).pop();
  if (has('Legendary') && counter.sinceLegendary + 1 >= VAN_GUARANTEE.legendaryWithin) rarity = 'Legendary';
  else if (has('Epic') && counter.sinceEpic + 1 >= VAN_GUARANTEE.epicWithin && rarity !== 'Legendary') rarity = 'Epic';

  let w = rng();
  const group = (VAN_POOL.groups.find((g) => (w -= g.chance) < 0) ?? VAN_POOL.groups[0]).id;
  const item = pick(VAN_POOL.items.filter((i) => i.group === group && i.rarity === rarity), rng);
  const got = group === 'pet' ? rollPet(item, owned.pets, rng) : { pet: null, duplicate: owned.ids.includes(item.id), newSkin: false };

  const epicUp = rarity === 'Epic' || rarity === 'Legendary';
  return {
    item, rarity, ...got,
    tokens: got.duplicate ? VAN_TOKENS[rarity] * box.index : 0,
    counter: {
      sinceEpic: !has('Epic') || epicUp ? 0 : counter.sinceEpic + 1,
      sinceLegendary: !has('Legendary') || rarity === 'Legendary' ? 0 : counter.sinceLegendary + 1,
    },
  };
}
