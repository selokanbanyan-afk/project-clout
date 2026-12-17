// ─────────────────────────────────────────────────────────────
// SCENE MAP (M12-2): how the game's places and things are drawn by
// the Neon Editorial scene engine (public/scene/ct-scene.js).
//
// - Locations: the game's shooting locations and hangout spots → the
//   engine's 32 places (ids from the package's backdrops.json).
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

/** The engine's place for each Map store (M12-3: stores show their scene). */
export const STORE_SCENE = {
  furniture: 'furniture-store',
  clothing: 'boutique',
  equipment: 'electronics-store',
  realestate: 'real-estate-office',
  van: 'mystery-van',
} as const;

/** The engine's 8 homes, by home tier (1–8). */
export const HOME_SCENE = ['bedroom-corner', 'rented-room', 'small-apartment', 'city-apartment', 'loft', 'townhouse', 'mansion', 'penthouse'];

/**
 * Niche items and signature pieces the engine draws: [slot kind, piece id]. Exact matches only.
 * They sit in their own niche or signature slot and are drawn in the first free engine slot of
 * that kind. Furniture names its own piece (data/furniture.ts \`fits\`, \`piece\`).
 */
export const FURNITURE_PIECE: Record<string, [string, string]> = {
  'gaming-chair': ['chair', 'gaming'],
  'clothes-rail': ['big', 'rack'],
  'second-monitor': ['setup', 'dual'],
  'mic-stand': ['gear', 'mic'],
};

/** The game's pets drawn by the engine (others are on the missing-assets list). */
export const PET_SCENE: Record<string, string> = { cat: 'cat', dog: 'dog', bunny: 'bunny' };

/** At night a cat is drawn asleep. */
export const PET_NIGHT: Record<string, string> = { cat: 'nap' };

/** Where the character comes in and walks in the scene (engine units, 440 × 216 since preview 7; feet on y 198–211). */
export const WALK_AREA = { minX: 36, maxX: 404, minY: 198, maxY: 211, standY: 204 };
