// ─────────────────────────────────────────────────────────────
// STYLE COMMANDS (SD 6.5): wearing what the player owns, and the
// character's look. Buying clothes is separate (shopping.ts).
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { findClothing, fitsBody, wearKey } from '../data/clothing';
import { updateState } from './store';
import { normalizeLook } from '../data/character';
import type { Look } from './types';

/**
 * Wear an owned piece where it goes, or take that place off (null). `key` is data/clothing.ts wearKey:
 * a category, or "Accessories:<part>" (several accessories at once, one per part; M12-4).
 */
export function equip(key: string, itemId: string | null): void {
  updateState((state) => {
    const item = itemId ? findClothing(itemId) : undefined;
    if (itemId && (!state.wardrobe.owned.includes(itemId) || !item || wearKey(item) !== key || !fitsBody(item, state.look.body))) return state;
    const equipped = { ...state.wardrobe.equipped };
    if (itemId) equipped[key] = itemId;
    else delete equipped[key];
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
    look: normalizeLook({ ...state.look, ...change, body: state.look.body, build: state.look.build, skin: state.look.skin, face: { ...state.look.face, ...(change.face ?? {}) }, hair: { ...state.look.hair, ...(change.hair ?? {}) } }),
  }));
}

export function saveOutfit(index: number): void {
  updateState((state) => {
    const outfits = [...state.wardrobe.outfits];
    outfits[index] = { ...state.wardrobe.equipped };
    return { ...state, wardrobe: { ...state.wardrobe, outfits }, toast: tx(`Saved as outfit ${index + 1}.`, `Disimpan sebagai outfit ${index + 1}.`) };
  });
}

export function wearOutfit(index: number): void {
  updateState((state) => {
    const outfit = state.wardrobe.outfits[index];
    return outfit ? { ...state, wardrobe: { ...state.wardrobe, equipped: { ...outfit } } } : state;
  });
}
