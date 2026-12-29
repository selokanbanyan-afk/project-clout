// ─────────────────────────────────────────────────────────────
// HOME COMMANDS (SD chapter 7): placing furniture on the room's
// fixed anchors, and moving home through the Map's Real-Estate Office
// (Milestone 5, decided Dec 14). Moving pays the new home's price and
// sells the current one back for half; furniture that doesn't fit
// the new room goes to storage.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { firstSkin } from '../data/vanItems';
import { HOME_BONUS, HOME_RESALE_SHARE } from '../config/economyConfig';
import { findFurniture, type FurnitureItem } from '../data/furniture';
import { HOMES, canCustomise, findHome, slotCats, type HomeDef, type HomeLook, type HomeLookKey, type HomeSlot } from '../data/homes';
import { STUDIO_SET_MIN_HOME_TIER } from '../data/studioSets';
import { updateState } from './store';
import type { GameState, Owned } from './types';

/** The lowest home tier a piece fits in: signature steps 3 and 4 need a bigger home (Milestone 7, M7-04). */
export function minHomeTier(item: FurnitureItem): number {
  return item.kind === 'signature' ? HOME_BONUS.signatureMinHomeTier[(item.step ?? 1) - 1] ?? 1 : 1;
}

/**
 * Does a piece fit this slot of this home? v0.8 (preview 12, SD 7.3): the slot
 * takes its own category (a sofa slot also takes the two raised beds) and only
 * the pieces the engine allows there: large pieces need a large slot, and
 * signature steps 3 and 4 need the City apartment and the Townhouse.
 */
export function fitsSlot(item: FurnitureItem | undefined, slot: HomeSlot | undefined, home: HomeDef): boolean {
  if (!item || !slot || item.kind !== slot.kind || !item.fits || !item.piece) return false;
  if (!slotCats(slot).includes(item.fits) || !(slot.fits ?? []).includes(item.piece)) return false;
  if (item.size === 'large' && slot.size === 'small') return false;
  return home.tier >= minHomeTier(item);
}

/** Why a piece can't go in a slot ('' = it can): for the Home screen's greyed rows. */
export function whyNot(item: FurnitureItem | undefined, slot: HomeSlot, home: HomeDef): string {
  if (!item || item.kind !== slot.kind || !item.fits || !slotCats(slot).includes(item.fits)) return tx('Wrong slot', 'Slotnya tidak cocok');
  if (item.size === 'large' && slot.size === 'small') return tx('Needs a large slot', 'Butuh slot besar');
  if (home.tier < minHomeTier(item)) return tx(`Needs a tier ${minHomeTier(item)} home`, `Butuh rumah tier ${minHomeTier(item)}`);
  if (!(slot.fits ?? []).includes(item.piece ?? '')) return tx('Too big for this slot', 'Terlalu besar untuk slot ini');
  return '';
}

/**
 * Put pieces into a home's slots: each keeps its slot if the home has one
 * that fits, else takes the first free slot that fits; the rest go to storage.
 * Pieces on top of another (a setup on a desk) need that one placed.
 */
export function fitPieces(pieces: [string, string][], home: HomeDef): { placed: Owned['placed']; left: string[] } {
  const placed: Owned['placed'] = {};
  const left: string[] = [];
  const wants = pieces.filter(([, id]) => id);
  const free = (slot: HomeSlot) => !placed[slot.id];
  const fits = (slot: HomeSlot, id: string) => free(slot) && fitsSlot(findFurniture(id), slot, home);
  const rest: string[] = [];
  for (const [key, id] of wants) {
    const same = home.slots.find((sl) => sl.id === key);
    if (same && fits(same, id)) placed[same.id] = id;
    else rest.push(id);
  }
  for (const id of rest) {
    const slot = home.slots.find((sl) => fits(sl, id));
    if (slot) placed[slot.id] = id;
    else left.push(id);
  }
  for (const sl of home.slots) {
    if (sl.on && placed[sl.id] && !placed[sl.on]) { left.push(placed[sl.id]!); delete placed[sl.id]; }
  }
  return { placed, left };
}

/** Put the room's furniture into a new home: what has no matching slot goes to storage. */
export function refitRoom(owned: Owned, home: HomeDef): Owned {
  const fitted = fitPieces(Object.entries(owned.placed).filter((e): e is [string, string] => Boolean(e[1])), home);
  const placed = fitted.placed;
  const storage = [...owned.storage, ...fitted.left];
  // Milestone 7: a smaller home has no room for a Studio set; it comes down and stays owned.
  const setUp = home.tier >= STUDIO_SET_MIN_HOME_TIER ? owned.setUp ?? null : null;
  return { ...owned, homeId: home.id, placed, storage, setUp };
}

/** Put a Studio set up behind the filming spot, or take it down (null). Needs the City apartment or bigger. */
export function putUpStudioSetState(state: GameState, setId: string | null): GameState {
  if (setId === null) return { ...state, owned: { ...state.owned, setUp: null } };
  if (!(state.owned.sets ?? []).includes(setId)) return state;
  if (findHome(state.owned.homeId).tier < STUDIO_SET_MIN_HOME_TIER) return { ...state, toast: tx(`No room for a set here. You need the ${HOMES[STUDIO_SET_MIN_HOME_TIER - 1]?.name} or bigger.`, `Tidak ada ruang untuk set di sini. Butuh ${HOMES[STUDIO_SET_MIN_HOME_TIER - 1]?.name} atau yang lebih besar.`) };
  return { ...state, owned: { ...state.owned, setUp: setId } };
}

export function putUpStudioSet(setId: string | null): void {
  updateState((state) => putUpStudioSetState(state, setId));
}

/** What the current home sells for when moving out. */
export function resaleValue(state: GameState): number {
  return Math.round(findHome(state.owned.homeId).price * HOME_RESALE_SHARE);
}

/** The money a move needs: the new price minus what the current home sells for. */
export function moveCost(state: GameState, homeId: string): number {
  return Math.max(0, findHome(homeId).price - resaleValue(state));
}

/** Move to a listing (up or down). Pets beyond the new home's pet slots wait at daycare (they stay owned). */
export function moveHomeState(state: GameState, homeId: string): GameState {
  const target = findHome(homeId);
  if (target.id !== homeId || state.owned.homeId === homeId) return state;
  const cost = moveCost(state, homeId);
  const refund = resaleValue(state) - target.price;
  if (state.player.money < cost) return { ...state, toast: tx('Not enough money for this move.', 'Uangnya belum cukup untuk pindah.') };
  const money = state.player.money - cost + Math.max(0, refund);
  return { ...state, player: { ...state.player, money }, owned: refitRoom(state.owned, target), toast: tx(`You moved into the ${target.name}. Anything that didn't fit is in storage.`, `Kamu pindah ke ${target.name}. Barang yang tidak muat ada di gudang.`) };
}

export function moveHome(homeId: string): void {
  updateState((state) => moveHomeState(state, homeId));
}

/** Place a stored item in a slot. Whatever was there goes back to storage (Bible 7.3). */
export function placeItemState(state: GameState, slotId: string, itemId: string): GameState {
  const home = findHome(state.owned.homeId);
  const slot = home.slots.find((s) => s.id === slotId);
  if (!slot || !state.owned.storage.includes(itemId)) return state;
  if (!fitsSlot(findFurniture(itemId), slot, home)) return state;
  if (slot.on && !state.owned.placed[slot.on]) return { ...state, toast: tx(`Place a ${home.slots.find((s) => s.id === slot.on)?.label.toLowerCase() ?? slot.on} first.`, `Pasang ${home.slots.find((s) => s.id === slot.on)?.label.toLowerCase() ?? slot.on} dulu.`) };
  const storage = [...state.owned.storage];
  storage.splice(storage.indexOf(itemId), 1);
  const old = state.owned.placed[slotId];
  if (old) storage.push(old);
  return { ...state, owned: { ...state.owned, placed: { ...state.owned.placed, [slotId]: itemId }, storage } };
}

export function placeItem(slotId: string, itemId: string): void {
  updateState((state) => placeItemState(state, slotId, itemId));
}

/** Take an item out of its slot, back into storage; what sat on it comes off too. */
export function removeItemState(state: GameState, slotId: string): GameState {
  const old = state.owned.placed[slotId];
  if (!old) return state;
  const placed = { ...state.owned.placed };
  const storage = [...state.owned.storage, old];
  delete placed[slotId];
  for (const sl of findHome(state.owned.homeId).slots) {
    const top = sl.on === slotId ? placed[sl.id] : undefined;
    if (top) { storage.push(top); delete placed[sl.id]; }
  }
  return { ...state, owned: { ...state.owned, placed, storage } };
}

export function removeItem(slotId: string): void {
  updateState((state) => removeItemState(state, slotId));
}

/**
 * Take a pet home in its first skin (tests and Prototype tools; players find pets in the Yin and Yang Van,
 * v0.8). Pets beyond the home's pet slots wait at Pet daycare.
 */
export function adoptPetState(state: GameState, species: string): GameState {
  if (state.owned.pets.some((p) => p.species === species)) return state;
  const coat = firstSkin(species);
  const skins = state.owned.petSkins[species] ?? [];
  return { ...state, owned: { ...state.owned, pets: [...state.owned.pets, { species, coat, accessories: [] }], petSkins: { ...state.owned.petSkins, [species]: skins.includes(coat) ? skins : [...skins, coat] } } };
}

export function adoptPet(species: string): void {
  updateState((state) => adoptPetState(state, species));
}

/** Give a pet up (its skins stay found, for the Collection). */
export function rehomePet(species: string): void {
  updateState((state) => ({ ...state, owned: { ...state.owned, pets: state.owned.pets.filter((p) => p.species !== species) } }));
}

/**
 * v0.8 (ADR-053): change part of the current home's look (Home › Customise). A part the home's tier
 * hasn't unlocked (SD 7.3) is refused; `null` puts a part back as built. Free.
 */
export function setHomeLookState(state: GameState, change: Partial<Record<keyof HomeLook, HomeLook[keyof HomeLook] | null>>): GameState {
  const home = findHome(state.owned.homeId);
  const part = (k: keyof HomeLook): HomeLookKey => (k === 'lay' ? 'floor' : k) as HomeLookKey;
  if (Object.keys(change).some((k) => !canCustomise(home, part(k as keyof HomeLook)))) return state;
  const look: Record<string, unknown> = { ...(state.owned.homeLook?.[home.id] ?? {}) };
  for (const [k, v] of Object.entries(change)) { if (v === null || v === undefined) delete look[k]; else look[k] = v; }
  return { ...state, owned: { ...state.owned, homeLook: { ...(state.owned.homeLook ?? {}), [home.id]: look as HomeLook } } };
}

export function setHomeLook(change: Parameters<typeof setHomeLookState>[1]): void {
  updateState((state) => setHomeLookState(state, change));
}

/** The current home's look. */
export const homeLookOf = (state: GameState): HomeLook => state.owned.homeLook?.[state.owned.homeId] ?? {};
