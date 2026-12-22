// ─────────────────────────────────────────────────────────────
// SHOPPING COMMANDS: the four stores reached from the Map
// (SD chapter 6). Purchases go where they belong (SD 6.2):
//   clothing → the wardrobe (wear it in Style)
//   furniture → Home's storage (place it from Home)
//   equipment → the filming spot
//   box pulls → the collection log
// Prices are placeholders; buying never uses a time slot (OPEN).
// ─────────────────────────────────────────────────────────────

import { findClothing, fitsBody } from '../data/clothing';
import { equipmentTier, type EquipmentLineId } from '../data/equipment';
import { findFurniture } from '../data/furniture';
import { VAN_OPEN_SLOTS, VAN_SPECIALS, findBoxTier } from '../data/van';
import { MEGA_SALE } from '../config/economyConfig';
import { findHome } from '../data/homes';
import { STUDIO_SET_MIN_HOME_TIER, findStudioSet } from '../data/studioSets';
import { calendar } from './selectors';
import { updateState } from './store';
import { firstSkin, poolAccessory, poolItem, vanThing } from '../data/vanItems';
import { VAN_SWAP_COST, rollPet, rollVanBox, type VanFind } from './vanRules.js';
import { bumpStat } from './progress';
import { seededRng, type Rng } from './rng';
import type { GameState, OwnedPet, Van } from './types';

/** Milestone 7: is today Mega Sale Day (Winter 7)? */
export function isMegaSale(state: GameState): boolean {
  const c = calendar(state.player.day);
  return c.season === MEGA_SALE.season && c.dayOfSeason === MEGA_SALE.dayOfSeason;
}

/** What a store item costs today: Mega Sale takes 30% off clothing, furniture and equipment (incl. Studio sets). */
export function storePrice(state: GameState, store: StoreKind, price: number): number {
  return isMegaSale(state) && (MEGA_SALE.stores as readonly string[]).includes(store) ? Math.round(price * (1 - MEGA_SALE.discount)) : price;
}

export type StoreKind = 'clothing' | 'furniture' | 'equipment' | 'van';

function pay(state: GameState, price: number): GameState | null {
  if (state.player.money < price) return null;
  return { ...state, player: { ...state.player, money: state.player.money - price } };
}

function withToast(state: GameState, toast: string): GameState {
  return { ...state, toast };
}

export function buyClothing(id: string): void {
  updateState((state) => {
    const item = findClothing(id);
    if (!item || state.wardrobe.owned.includes(id)) return state;
    if (!fitsBody(item, state.look.body)) return withToast(state, `${item.name} isn't made for your body.`);
    const paid = pay(state, storePrice(state, 'clothing', item.price));
    if (!paid) return withToast(state, 'Not enough money.');
    return withToast(bumpStat({ ...paid, wardrobe: { ...paid.wardrobe, owned: [...paid.wardrobe.owned, id] } }, 'clothes'), `${item.name} is in your wardrobe. Click your character to wear it.`);
  });
}

export function buyFurniture(id: string): void {
  updateState((state) => {
    const item = findFurniture(id);
    if (!item) return state;
    const paid = pay(state, storePrice(state, 'furniture', item.price));
    if (!paid) return withToast(state, 'Not enough money.');
    return withToast({ ...paid, owned: { ...paid.owned, storage: [...paid.owned.storage, id] } }, `${item.name} is in storage. Click a slot in the Studio to place it.`);
  });
}

export function buyEquipment(line: EquipmentLineId): void {
  updateState((state) => {
    const current = state.owned.equipment[line];
    const next = equipmentTier(line, current + 1);
    if (!next) return state;
    const paid = pay(state, storePrice(state, 'equipment', next.price));
    if (!paid) return withToast(state, 'Not enough money.');
    return withToast(bumpStat({ ...paid, owned: { ...paid.owned, equipment: { ...paid.owned.equipment, [line]: current + 1 } } }, 'gear'), 'New gear is at the filming spot.');
  });
}

/** Buy a Studio set (Milestone 7). It can be bought in any home; it goes up only from the City apartment. */
export function buyStudioSetState(state: GameState, id: string): GameState {
  const set = findStudioSet(id);
  if (!set || (state.owned.sets ?? []).includes(id)) return state;
  const paid = pay(state, storePrice(state, 'equipment', set.price));
  if (!paid) return withToast(state, 'Not enough money.');
  const sets = [...(paid.owned.sets ?? []), id];
  const roomy = findHome(paid.owned.homeId).tier >= STUDIO_SET_MIN_HOME_TIER;
  const owned = { ...paid.owned, sets, setUp: roomy && !paid.owned.setUp ? id : paid.owned.setUp ?? null };
  return withToast({ ...paid, owned }, roomy ? `${set.name} bought. Put it up or swap it at the Equipment store.` : `${set.name} bought. It goes up once you live somewhere with room for a set.`);
}

export function buyStudioSet(id: string): void {
  updateState((state) => buyStudioSetState(state, id));
}

/** Whether the twins are selling right now (only at night, VAN_OPEN_SLOTS). */
export const vanOpen = (state: GameState): boolean => VAN_OPEN_SLOTS.includes(state.day.slotIndex);
const SHUT = 'The van is shut until tonight.';

export function buyBox(tierId: string): void {
  updateState((state) => {
    if (!vanOpen(state)) return withToast(state, SHUT);
    const tier = findBoxTier(tierId);
    const paid = pay(state, tier.price);
    if (!paid) return withToast(state, 'Not enough money.');
    const boxes = { ...paid.van.boxes, [tierId]: (paid.van.boxes[tierId] ?? 0) + 1 };
    return withToast({ ...paid, van: { ...paid.van, boxes } }, `A ${tier.name} box. Open it here, or film it as Unboxing content.`);
  });
}

/** Van Specials (Milestone 7): a real item. Clothing goes to the wardrobe (once), furniture to storage. */
export function buyVanSpecialState(state: GameState, id: string): GameState {
  const special = VAN_SPECIALS.find((s) => s.id === id);
  if (!special) return state;
  if (!vanOpen(state)) return withToast(state, SHUT);
  if (special.gives === 'clothing' && state.wardrobe.owned.includes(id)) return withToast(state, `You already own the ${special.name.toLowerCase()}.`);
  const paid = pay(state, special.price);
  if (!paid) return withToast(state, 'Not enough money.');
  if (special.gives === 'clothing') return withToast({ ...paid, wardrobe: { ...paid.wardrobe, owned: [...paid.wardrobe.owned, id] } }, `${special.name} is in your wardrobe. Yang purrs. Yin says nothing.`);
  return withToast({ ...paid, owned: { ...paid.owned, storage: [...paid.owned.storage, id] } }, `${special.name} is in storage. Yang purrs. Yin says nothing.`);
}

export function buyVanSpecial(id: string): void {
  updateState((state) => buyVanSpecialState(state, id));
}

/**
 * A new pull becomes a real item (v0.5): clothing to the wardrobe,
 * furniture to Home's storage. Pets stay in the collection for now;
 * duplicates are tokens (already paid in rollPull).
 */
export function grantPull(state: GameState, pull: NonNullable<Van['lastPull']>): GameState {
  if (pull.duplicate) return state;
  const thing = vanThing(pull.name);
  if (thing?.kind === 'clothing' && !state.wardrobe.owned.includes(thing.id)) return { ...state, wardrobe: { ...state.wardrobe, owned: [...state.wardrobe.owned, thing.id] } };
  if (thing?.kind === 'furniture') return { ...state, owned: { ...state.owned, storage: [...state.owned.storage, thing.id] } };
  return state;
}

// ── v0.8 (shops package, ADR-064): the Van's new rules (game/vanRules.js, data/vanPool.js) ──
// Seven boxes with their own odds; four groups (exclusive furniture 30%, exclusive clothes 30%, pet
// accessories 25%, pets 15%); Epic-or-better within 30 and Legendary within 120, counted per box; shiny
// pets 1 in 50 (Legendary 1 in 100); a pet you have unlocks a skin you haven't found; other repeats pay
// tokens. The browser's random numbers, as before.

/** What the player has, as the Van's rules see it: the finds (pool ids), and every pet skin found as a pet. */
export function vanOwned(state: GameState): { ids: string[]; pets: OwnedPet[] } {
  const ids = [
    ...state.van.collection.map((c) => c.id).filter((id): id is string => !!id),
    ...state.owned.petAccessories.map((a) => poolAccessory(a)?.id).filter((id): id is string => !!id),
  ];
  const pets = Object.entries(state.owned.petSkins).flatMap(([species, skins]) => skins.map((k): OwnedPet => (k.startsWith('*') ? { species, coat: firstSkin(species), shiny: k.slice(1), accessories: [] } : { species, coat: k, accessories: [] })));
  return { ids, pets };
}

/**
 * A find becomes yours (v0.8): clothes to the wardrobe, furniture to storage, pet accessories to their list,
 * a new pet home (or, for a pet you have, its new skin unlocked). Repeats bring their tokens instead.
 */
export function grantFind(state: GameState, find: VanFind, tierName: string): GameState {
  const { item, rarity } = find;
  const lastPull = { id: item.id, name: item.name, rarity, tier: tierName, duplicate: find.duplicate, tokens: find.tokens, ...(find.pet ? { pet: find.pet, newSkin: find.newSkin } : {}) };
  const known = state.van.collection.some((c) => c.id === item.id);
  const van = { ...state.van, tokens: state.van.tokens + find.tokens, lastPull, collection: known ? state.van.collection : [...state.van.collection, { id: item.id, name: item.name, rarity, tier: tierName }] };
  let next: GameState = { ...state, van };
  if (find.duplicate) return next;
  if (item.group === 'wear' && !next.wardrobe.owned.includes(item.id)) next = { ...next, wardrobe: { ...next.wardrobe, owned: [...next.wardrobe.owned, item.id] } };
  else if (item.group === 'furn') next = { ...next, owned: { ...next.owned, storage: [...next.owned.storage, item.id] } };
  else if (item.group === 'acc' && item.accessory && !next.owned.petAccessories.includes(item.accessory)) next = { ...next, owned: { ...next.owned, petAccessories: [...next.owned.petAccessories, item.accessory] } };
  else if (item.group === 'pet' && find.pet) {
    const pet = find.pet;
    const skin = pet.shiny ? `*${pet.shiny}` : pet.coat;
    const skins = next.owned.petSkins[pet.species] ?? [];
    const has = next.owned.pets.some((p) => p.species === pet.species);
    next = { ...next, owned: { ...next.owned, petSkins: { ...next.owned.petSkins, [pet.species]: skins.includes(skin) ? skins : [...skins, skin] }, pets: has ? next.owned.pets : [...next.owned.pets, pet] } };
  }
  return next;
}

/** Open one box with the new rules (the box is already paid for or taken from the unopened ones). */
export function openFindState(state: GameState, tierId: string, rng: () => number = Math.random): GameState {
  const tier = findBoxTier(tierId);
  const counter = state.van.counters[tierId] ?? { sinceEpic: 0, sinceLegendary: 0 };
  const find = rollVanBox(tierId, counter, vanOwned(state), rng);
  const next = grantFind(state, find, tier.name);
  return { ...next, van: { ...next.van, counters: { ...next.van.counters, [tierId]: find.counter } } };
}

/**
 * The random numbers for filming the box set aside (v0.8, Mystery Box): fixed by the day, the slot, the box and
 * what the Van has counted so far, so the mini-game can show the find before the action opens the box, and the
 * find it shows is the one you get. Nothing new is saved.
 */
export function filmRng(state: GameState, tierId: string): Rng {
  const counter = state.van.counters[tierId] ?? { sinceEpic: 0, sinceLegendary: 0 };
  const key = `${state.player.day}|${state.day.slotIndex}|${tierId}|${counter.sinceEpic}|${counter.sinceLegendary}|${state.van.collection.length}|${state.van.tokens}`;
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return seededRng(h >>> 0);
}

/** What filming the box set aside will find (read only: the action opens it with the same numbers). */
export function filmedFind(state: GameState): VanFind | null {
  const tierId = state.van.toFilm;
  if (!tierId) return null;
  const counter = state.van.counters[tierId] ?? { sinceEpic: 0, sinceLegendary: 0 };
  return rollVanBox(tierId, counter, vanOwned(state), filmRng(state, tierId));
}

/** Open a box privately: no slot (SD 6.9). */
export function openBox(tierId: string): void {
  updateState((state) => {
    if (!state.van.boxes[tierId]) return state;
    return openFindState({ ...state, van: { ...state.van, boxes: { ...state.van.boxes, [tierId]: state.van.boxes[tierId] - 1 } } }, tierId);
  });
}

/** Buy a box and open it at once (the lead, Dec 19: the page has both, open now or keep to film). */
export function buyAndOpenBox(tierId: string): void {
  updateState((state) => {
    if (!vanOpen(state)) return withToast(state, SHUT);
    const paid = pay(state, findBoxTier(tierId).price);
    if (!paid) return withToast(state, 'Not enough money.');
    return openFindState(paid, tierId);
  });
}

/** Swap tokens for a find you haven't got (the Collection): 15, 90, 450 or 1,800 by rarity. A pet comes in a skin you haven't found. */
export function swapForFind(id: string): void {
  updateState((state) => {
    const item = poolItem(id);
    if (!item) return state;
    // The twins make swaps themselves, so they wait for the night too.
    if (!vanOpen(state)) return withToast(state, SHUT);
    const cost = VAN_SWAP_COST[item.rarity];
    if (state.van.tokens < cost) return withToast(state, 'Not enough tokens.');
    const owned = vanOwned(state);
    const got = item.group === 'pet' ? rollPet(item, owned.pets) : { pet: null, duplicate: owned.ids.includes(item.id), newSkin: false };
    if (got.duplicate) return withToast(state, 'You have every skin of that one.');
    const paid = { ...state, van: { ...state.van, tokens: state.van.tokens - cost } };
    return withToast(grantFind(paid, { item, rarity: item.rarity, ...got, tokens: 0, counter: { sinceEpic: 0, sinceLegendary: 0 } }, 'Collection'), `${item.name} is yours.`);
  });
}

/** Dress a pet in a skin you have found for it (`*id` for a shiny). */
export function wearPetSkin(species: string, skin: string): void {
  updateState((state) => {
    if (!(state.owned.petSkins[species] ?? []).includes(skin)) return state;
    const pets = state.owned.pets.map((p) => (p.species !== species ? p : skin.startsWith('*') ? { ...p, coat: firstSkin(species), shiny: skin.slice(1) } : { species: p.species, coat: skin, accessories: p.accessories }));
    return { ...state, owned: { ...state.owned, pets } };
  });
}

/** Put an accessory you own on a pet, or take it off. Two at most on one pet. */
export function togglePetAccessory(species: string, accessory: string): void {
  updateState((state) => {
    if (!state.owned.petAccessories.includes(accessory)) return state;
    const pets = state.owned.pets.map((p) => {
      if (p.species !== species) return p;
      const on = p.accessories.some((a) => a.id === accessory);
      if (on) return { ...p, accessories: p.accessories.filter((a) => a.id !== accessory) };
      if (p.accessories.length >= PET_ACCESSORIES_MAX) return p;
      return { ...p, accessories: [...p.accessories, { id: accessory, color: poolAccessory(accessory)?.color }] };
    });
    return { ...state, owned: { ...state.owned, pets } };
  });
}

/** How many accessories one pet can wear. */
export const PET_ACCESSORIES_MAX = 2;

/** Set a box aside to film as Unboxing content (one slot, in the Action tab). */
export function filmBox(tierId: string): void {
  updateState((state) => {
    if (!state.van.boxes[tierId] || state.van.toFilm) return state;
    const boxes = { ...state.van.boxes, [tierId]: state.van.boxes[tierId] - 1 };
    return withToast({ ...state, van: { ...state.van, boxes, toFilm: tierId } }, 'Ready to film: Action → Content → Unboxing.');
  });
}

export function clearLastPull(): void {
  updateState((state) => ({ ...state, van: { ...state.van, lastPull: null } }));
}

export function clearToast(): void {
  updateState((state) => (state.toast ? { ...state, toast: null } : state));
}
