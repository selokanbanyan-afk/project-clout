// ─────────────────────────────────────────────────────────────
// OUR OWN PLACES (v0.9): places the game draws for the scene engine
// without changing the engine (public/scene/ct-scene.js is the lead's
// package, never edited). Each is built from the engine's own tools
// and added to its list of places the moment the engine loads
// (`loadScene` in ../scene.ts), so every screen, event, post picture
// and loading screen finds it like any of the engine's places.
// The ids are listed in data/sceneMap.ts (OWN_PLACES) for the tests.
// SAFE TO EDIT: add a place here (and its id to OWN_PLACES).
// ─────────────────────────────────────────────────────────────

/* eslint-disable @typescript-eslint/no-explicit-any */
import { factoryCrowd, factoryPlace } from './factory';

type Api = { RE: any; KIT: any; LOCATIONS: { id: string }[]; CROWD?: { CAST?: Record<string, unknown>; SCENES?: Record<string, unknown> } };

/** Each of our places: its drawing and, if it has one, its crowd (staff and visitors). */
const OWN: { id: string; place: (api: Api) => any; crowd?: () => { cast: Record<string, unknown>; scene: unknown } }[] = [
  { id: 'factory', place: factoryPlace, crowd: factoryCrowd },
];

/** Adds our places to the engine (once: safe to call again). */
export function registerOwnPlaces(api: Api): void {
  for (const own of OWN) {
    if (!api.LOCATIONS.some((l) => l.id === own.id)) api.LOCATIONS.push(own.place(api));
    const crowd = own.crowd?.(), { CAST, SCENES } = api.CROWD ?? {};
    if (!crowd || !CAST || !SCENES || SCENES[own.id]) continue;
    for (const [k, v] of Object.entries(crowd.cast)) CAST[k] ??= v;
    SCENES[own.id] = crowd.scene;
  }
}

export const OWN_PLACE_IDS = OWN.map((o) => o.id);
