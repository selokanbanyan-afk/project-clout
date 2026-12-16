// ─────────────────────────────────────────────────────────────
// STYLE COMMANDS (SD 6.5): wearing what the player owns, and the
// character's look. Buying clothes is separate (shopping.ts).
// ─────────────────────────────────────────────────────────────

import { findClothing, type WardrobeSlot } from '../data/clothing';
import { updateState } from './store';
import { normalizeLook } from '../data/character';
import type { Look } from './types';

/** Wear an owned piece in its slot, or take the slot off (null). */
export function equip(slot: WardrobeSlot, itemId: string | null): void {
  updateState((state) => {
    if (itemId && (!state.wardrobe.owned.includes(itemId) || findClothing(itemId)?.slot !== slot)) return state;
    const equipped = { ...state.wardrobe.equipped };
    if (itemId) equipped[slot] = itemId;
    else delete equipped[slot];
    return { ...state, wardrobe: { ...state.wardrobe, equipped } };
  });
}

/**
 * Change the look after creation (A6, Dec 16): hair and face only (the expression is picked per post now, M10 expansion). Body and skin tone are
 * fixed once the character is made, so they are ignored here.
 */
export function setLook(change: Partial<Pick<Look, 'hair' | 'face'>>): void {
  updateState((state) => ({
    ...state,
    look: normalizeLook({ ...state.look, ...change, body: state.look.body, tone: state.look.tone, face: { ...state.look.face, ...(change.face ?? {}) }, hair: { ...state.look.hair, ...(change.hair ?? {}) } }),
  }));
}

export function saveOutfit(index: number): void {
  updateState((state) => {
    const outfits = [...state.wardrobe.outfits];
    outfits[index] = { ...state.wardrobe.equipped };
    return { ...state, wardrobe: { ...state.wardrobe, outfits }, toast: `Saved as outfit ${index + 1}.` };
  });
}

export function wearOutfit(index: number): void {
  updateState((state) => {
    const outfit = state.wardrobe.outfits[index];
    return outfit ? { ...state, wardrobe: { ...state.wardrobe, equipped: { ...outfit } } } : state;
  });
}
