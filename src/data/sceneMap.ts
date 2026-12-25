// ─────────────────────────────────────────────────────────────
// SCENE MAP (M12-2): how the game's places and things are drawn by
// the Neon Editorial scene engine (public/scene/ct-scene.js).
//
// - Locations: the game's shooting locations and hangout spots → the
//   engine's 32 places (ids from the package's backdrops.json), plus
//   places of our own for jobs (OWN_PLACES: the factory).
// - Homes: a listing's tier → one of the engine's 8 homes (variants
//   use their tier's home until they get art of their own).
// - Furniture: a game item → the kind of slot and the piece that draws
//   it. Only exact matches are here; everything else is left blank
//   until it is drawn (lead, Dec 17; the missing-assets list,
//   claude/neon-missing-assets-and-naming.md).
// - Pets: the game's pet → the engine's pet.
//
// SAFE TO EDIT: add a line when a new piece or place arrives.
// ─────────────────────────────────────────────────────────────

import type { LocationId } from './locations';

/** The engine's place for the v0.5 shooting locations ('home' is the player's home). Places added in M12 share the engine's ids. */
const OLD_SCENE: Partial<Record<LocationId, string>> = {
  home: 'home',
  park: 'park',
  thrift: 'thrift-shop',
  street: 'city-street',
  landmark: 'landmark',
};

/** The engine's place for a game shooting location ('home' = the player's home). */
export function locationScene(id: LocationId): string {
  return OLD_SCENE[id] ?? id;
}

/**
 * Places the game draws itself for the scene engine (v0.9, world/places/): added to the engine's list when it
 * loads, so they work like its own. Not shooting locations: only jobs and events go there.
 */
export const OWN_PLACES = ['factory'];

/**
 * Where each job happens, for its card's picture (public/places/). A job with no place drawn yet would be left
 * out, and its card would show an icon instead (v0.9: every job has one; the factory is one of OWN_PLACES).
 */
export const JOB_SCENE: Record<string, string> = {
  'convenience-store': 'convenience-store', 'waiting-tables': 'restaurant', factory: 'factory', 'boutique-shift': 'boutique',
  'paid-photoshoot': 'landmark', 'lookbook-shoot': 'waterfront', 'charity-drive': 'public-park', 'festival-crew': 'city-park',
  'flyer-promo': 'city-street', 'open-mic': 'cinema', 'internet-cafe': 'electronics-store', 'street-food-stall': 'night-market',
  'gym-front-desk': 'gym', 'casino-promo': 'hotel-lobby',
};

/** The engine's place for each Map store (M12-3: stores show their scene). */
export const STORE_SCENE = {
  furniture: 'furniture-store',
  clothing: 'boutique',
  equipment: 'electronics-store',
  realestate: 'real-estate-office',
  van: 'mystery-van',
} as const;

/** The engine's 8 homes, by home tier (1–8). */
/** The engine's homes, in its order (which tier draws which one: data/homes.ts HOME_DRAWING). */
export const HOME_SCENE = ['rented-room', 'bedroom-corner', 'small-apartment', 'city-apartment', 'loft', 'townhouse', 'mansion', 'penthouse'];

/** Where the character comes in and walks in the scene (engine units, 440 × 216 since preview 7; feet on y 198–211). */
export const WALK_AREA = { minX: 36, maxX: 404, minY: 198, maxY: 211, standY: 204 };

/**
 * Preview 17 (Dec 20): the player's equipment as the engine draws it in the home. Each line's level (0–7) is a piece
 * of the engine's own list, in the same order as the Equipment store's tiers (the names match). The camera
 * always shows (in the screen's corner); the other lines start with nothing to draw (window light, phone mic,
 * a free app) and appear from tier 2.
 */
export const EQUIPMENT_PIECES: Record<'camera' | 'lighting' | 'audio' | 'editing', readonly string[]> = {
  camera: ['phone1', 'phone2', 'phone3', 'vlog', 'mirrorless', 'promirror', 'cinema', 'cinerig'],
  lighting: ['', 'desklamp', 'ringlight', 'twinled', 'softkit', 'rgbset', 'rigging', 'filmset'],
  audio: ['', 'earbud', 'clipon', 'usbmic', 'shotgun', 'wireless', 'booth', 'soundstage'],
  editing: ['', 'paidapp', 'oldlaptop', 'prolaptop', 'workstation', 'dualsuite', 'editsuite', 'renderfarm'],
};

/** The engine's equipment slots filled from the player's levels: slot id → piece (lines at tier 1 are left out). */
export function equipmentInRoom(levels: Partial<Record<keyof typeof EQUIPMENT_PIECES, number>>): Record<string, { v: string }> {
  const out: Record<string, { v: string }> = {};
  for (const [line, list] of Object.entries(EQUIPMENT_PIECES)) {
    const v = list[Math.min(list.length - 1, Math.max(0, levels[line as keyof typeof EQUIPMENT_PIECES] ?? 0))];
    if (v) out[line] = { v };
  }
  return out;
}
