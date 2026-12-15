// ─────────────────────────────────────────────────────────────
// HOME COMMANDS (SD chapter 7): placing furniture on the room's
// fixed anchors, and moving home through the Map's Real-Estate Office
// (Milestone 5, decided Dec 14). Moving pays the new home's price and
// sells the current one back for half; furniture that doesn't fit
// the new room goes to storage.
// ─────────────────────────────────────────────────────────────

import { HOME_BONUS, HOME_RESALE_SHARE } from '../config/economyConfig';
import { findFurniture, type FurnitureItem } from '../data/furniture';
import { HOMES, findHome, type AnchorId, type HomeDef, type HomeSlot } from '../data/homes';
import { STUDIO_SET_MIN_HOME_TIER } from '../data/studioSets';
import { updateState } from './store';
import type { GameState, Owned } from './types';

/** The lowest home tier a piece fits in: signature steps 3 and 4 need a bigger home (Milestone 7, M7-04). */
export function minHomeTier(item: FurnitureItem): number {
  return item.kind === 'signature' ? HOME_BONUS.signatureMinHomeTier[(item.step ?? 1) - 1] ?? 1 : 1;
}

/** Does a piece fit this slot of this home? */
export function fitsSlot(item: FurnitureItem | undefined, slot: HomeSlot | undefined, home: HomeDef): boolean {
  if (!item || !slot) return false;
  if (item.kind !== slot.kind || (slot.only && item.type !== slot.only) || (item.size === 'large' && slot.size === 'small')) return false;
  return home.tier >= minHomeTier(item);
}

/** Put the room's furniture into a new home: what has no matching anchor goes to storage. */
export function refitRoom(owned: Owned, home: HomeDef): Owned {
  const placed: Owned['placed'] = {};
  const storage = [...owned.storage];
  for (const [anchor, id] of Object.entries(owned.placed)) {
    if (!id) continue;
    const slot = home.slots.find((sl) => sl.anchor === anchor);
    if (fitsSlot(findFurniture(id), slot, home)) placed[anchor as AnchorId] = id;
    else storage.push(id);
  }
  // Milestone 7: a smaller home has no room for a Studio set; it comes down and stays owned.
  const setUp = home.tier >= STUDIO_SET_MIN_HOME_TIER ? owned.setUp ?? null : null;
  return { ...owned, homeId: home.id, placed, storage, setUp };
}

/** Put a Studio set up behind the filming spot, or take it down (null). Needs the City apartment or bigger. */
export function putUpStudioSetState(state: GameState, setId: string | null): GameState {
  if (setId === null) return { ...state, owned: { ...state.owned, setUp: null } };
  if (!(state.owned.sets ?? []).includes(setId)) return state;
  if (findHome(state.owned.homeId).tier < STUDIO_SET_MIN_HOME_TIER) return { ...state, toast: `No room for a set here: it needs the ${HOMES[STUDIO_SET_MIN_HOME_TIER - 1]?.name} or bigger.` };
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
  if (state.player.money < cost) return { ...state, toast: 'Not enough money for this move.' };
  const money = state.player.money - cost + Math.max(0, refund);
  return { ...state, player: { ...state.player, money }, owned: refitRoom(state.owned, target), toast: `You moved into the ${target.name}. Anything that didn't fit is in storage.` };
}

export function moveHome(homeId: string): void {
  updateState((state) => moveHomeState(state, homeId));
}

/** Place a stored item on an anchor. Whatever was there goes back to storage (Bible 7.3). */
export function placeItem(anchor: AnchorId, itemId: string): void {
  updateState((state) => {
    const home = findHome(state.owned.homeId);
    const slot = home.slots.find((s) => s.anchor === anchor);
    if (!state.owned.storage.includes(itemId)) return state;
    if (!fitsSlot(findFurniture(itemId), slot, home)) return state;
    const storage = [...state.owned.storage];
    storage.splice(storage.indexOf(itemId), 1);
    const old = state.owned.placed[anchor];
    if (old) storage.push(old);
    return { ...state, owned: { ...state.owned, placed: { ...state.owned.placed, [anchor]: itemId }, storage } };
  });
}

/** Take an item off its anchor, back into storage. */
export function removeItem(anchor: AnchorId): void {
  updateState((state) => {
    const old = state.owned.placed[anchor];
    if (!old) return state;
    const placed = { ...state.owned.placed };
    delete placed[anchor];
    return { ...state, owned: { ...state.owned, placed, storage: [...state.owned.storage, old] } };
  });
}

/**
 * PLACEHOLDER: take a pet home. Where pets are bought is OPEN
 * (SD 11.4), so this skips the shop and only shows the shape:
 * two pets at home at most; any more wait at Pet daycare.
 */
export function adoptPet(petId: string): void {
  updateState((state) => (state.owned.pets.includes(petId) ? state : { ...state, owned: { ...state.owned, pets: [...state.owned.pets, petId] } }));
}

export function rehomePet(petId: string): void {
  updateState((state) => ({ ...state, owned: { ...state.owned, pets: state.owned.pets.filter((id) => id !== petId) } }));
}
