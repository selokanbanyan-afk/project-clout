// ─────────────────────────────────────────────────────────────
// SCENE HOST (M12-2, ADR-039): runs the Neon Editorial scene engine
// (public/scene/ct-scene.js, built by scripts/scene/install_scene.py
// from the package, never edited) for the game's screens.
//
// The engine is a single renderer with one current place: a home
// (a room file plus furniture pieces) or a location (a built set plus
// background people). Every SceneView asks for its place here; the
// newest one on screen draws and the others wait (a stack), so the
// Studio, the composer's own preview and a hangout scene never fight.
//
// - The engine draws 440 × 216 (preview 7; was 384) into two layers: the back (everything
//   behind the character) and the front (what the character walks
//   behind). Characters go between them.
// - It steps 10 times a second (lamps, water, screens, plants); people
//   in locations move about 20 times a second.
// - The script (about 1.9 MB, mostly the home rooms) loads after the
//   first screen; until then a SceneView shows its plain stage.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { CT } from '../character/characterAssets';

/* The engine's own objects: kept loose on purpose (they belong to the package). */
/* eslint-disable @typescript-eslint/no-explicit-any */
export type SceneApi = {
  RE: any;
  PIECES: any;
  LOCATIONS: { id: string; name: string; x: number; times: [string, number][]; [k: string]: unknown }[];
  makeLocation: (def: unknown, night: number) => any;
  CROWD: any;
  ROOMS: Record<string, string>;
  version: string;
};

export const SCENE_W = 440;
export const SCENE_H = 216;

let loading: Promise<SceneApi> | null = null;

/** Loads the engine once (a classic script; it reads globalThis.CTRig, which the game has already loaded). */
export function loadScene(): Promise<SceneApi> {
  if (loading) return loading;
  // The rig must be on globalThis before the engine runs.
  (globalThis as any).CTRig ??= CT;
  loading = new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = `${import.meta.env.BASE_URL}scene/ct-scene.js`;
    tag.async = true;
    tag.onload = () => {
      const api = (globalThis as any).CTScene as SceneApi | undefined;
      if (!api) { reject(new Error('Scene engine did not start')); return; }
      api.RE.ramps((api as any).RAMPS);
      resolve(api);
    };
    tag.onerror = () => reject(new Error('Scene engine failed to load'));
    document.head.appendChild(tag);
  });
  return loading;
}

/** What a SceneView shows. `light` is the engine's time index: 0 = the place's first light (day), 1 = its second (night). */
export type PlaceSpec =
  | { kind: 'home'; home: number; light: 0 | 1; furniture: Record<string, { v: string; m?: number; n?: number }> }
  | { kind: 'location'; id: string; light: 0 | 1; crowd: boolean };

export const placeKey = (p: PlaceSpec) => JSON.stringify(p);

// ── The stack of views on screen: the top one draws. ──

type Owner = { id: number; enter: () => void };
const stack: Owner[] = [];
let nextId = 1;

export function claim(enter: () => void): Owner {
  const o = { id: nextId++, enter };
  stack.push(o);
  return o;
}
export function release(o: Owner): void {
  const i = stack.indexOf(o);
  if (i < 0) return;
  const wasTop = i === stack.length - 1;
  stack.splice(i, 1);
  // The view underneath takes the engine back.
  if (wasTop && stack.length) stack[stack.length - 1].enter();
}
export const isTop = (o: Owner) => stack[stack.length - 1] === o;

// ── Building a place ──

export type Live = { room: any; live: any[]; mode: number; crowdId?: string; homeIndex?: number };
const roomCache = new Map<string, any>();
const locationCache = new Map<string, any>();
const pieceCache = new Map<string, any>();

/** The furniture slots of an engine home (for the Home screen and the mapping). */
export type EngineSlot = { id: string; cat: string; label: string; on?: string };

export function homeSlots(api: SceneApi, home: number): EngineSlot[] {
  return api.PIECES.HOMES[home][3];
}

/**
 * Makes the engine's current place. Homes load their room file (async, kept); locations are built once per
 * light (kept, six at most). `dropped` names furniture slots that just changed, so they drop in.
 */
export async function enterPlace(api: SceneApi, spec: PlaceSpec, previous: Live | null, dropped: Set<string>): Promise<Live> {
  const { RE, PIECES, CROWD } = api;
  if (spec.kind === 'location') {
    const index = api.LOCATIONS.findIndex((l) => l.id === spec.id);
    const def = api.LOCATIONS[Math.max(0, index)];
    const key = `${def.id}|${spec.light}`;
    let set = locationCache.get(key);
    if (set) RE.use(set.room);
    else {
      set = api.makeLocation(def, spec.light);
      if (locationCache.size > 5) locationCache.delete(locationCache.keys().next().value!);
      locationCache.set(key, set);
    }
    if (spec.crowd) { if (CROWD.id !== def.id) CROWD.open(def.id); else CROWD.relight?.(); } else CROWD.close?.();
    RE.set(set.live);
    RE.folk([]);
    return { room: set.room, live: set.live, mode: set.room.mode, crowdId: spec.crowd ? def.id : undefined };
  }
  CROWD.close?.();
  RE.folk([]);
  const key = `${spec.home + 1}${spec.light ? 'n' : 'd'}`;
  let room = roomCache.get(key);
  if (!room) { room = await RE.load(key, api.ROOMS[key]); roomCache.set(key, room); }
  RE.use(room);
  const slots = homeSlots(api, spec.home);
  const state: Record<string, { v: string; m?: number; n?: number }> = {};
  for (const s of slots) state[s.id] = spec.furniture[s.id] ?? { v: 'none' };
  const now = performance.now();
  const live: any[] = [];
  slots.forEach((s, k) => {
    const st = state[s.id];
    if (st.v === 'none') return;
    const item = PIECES.item(s, st.v);
    if (!item) return;
    const full = { v: st.v, m: st.m ?? item[2], n: st.n ?? item[3] };
    const on = s.on ? JSON.stringify(state[s.on]?.v) : '';
    const pk = [spec.home, RE.mode, k, full.v, full.m, full.n, on].join('|');
    let b = pieceCache.get(pk);
    if (b === undefined) {
      b = PIECES.make(spec.home, k, full, Object.fromEntries(Object.entries(state).map(([id, q]) => [id, q.v === 'none' ? q : { ...q, m: q.m ?? 0, n: q.n ?? 0 }])));
      if (pieceCache.size > 260) pieceCache.delete(pieceCache.keys().next().value!);
      pieceCache.set(pk, b);
    }
    if (!b) return;
    const old = previous?.homeIndex === spec.home ? previous.live.find((q) => q.slot === k + 1) : undefined;
    // Placed furniture drops in with a small bounce (the package's own animation), except rugs and wall pieces.
    const drop = dropped.has(s.id) && s.cat !== 'rug' && s.cat !== 'wall';
    live.push({ slot: k + 1, home: spec.home, front: s.cat === 'front', b, dy: 0, at: drop ? now : old ? old.at : 0 });
  });
  RE.set(live);
  return { room, live, mode: room.mode, homeIndex: spec.home };
}

/** The drop-in bounce for freshly placed pieces (the package's numbers). */
export function bounce(live: any[], now: number): boolean {
  let moving = false;
  for (const p of live) {
    const t = (now - p.at) / 420;
    p.dy = !p.at || t >= 1 ? 0 : t < 0 ? -400 : t < 0.6 ? -46 * (1 - (t / 0.6) ** 2) | 0 : -5 * Math.sin(((t - 0.6) / 0.4) * Math.PI) | 0;
    if (p.at && t < 1) moving = true;
  }
  return moving;
}

/** Tints a character render for the engine's light (evening, night), as the package's studio page does. */
export function tintForLight(data: Uint8ClampedArray, width: number, mode: number): void {
  const k = mode === 2 ? [0.8, 0.7, 0.84] : mode === 1 ? [0.97, 0.88, 0.9] : null;
  if (!k) return;
  for (let p = 0; p < data.length; p += 4) {
    if (!data[p + 3]) continue;
    const x = (p / 4) % width;
    // Keep the outline's right edge crisp (the package's rule).
    if (x < width - 1 && !data[p + 7] && x && data[p - 1]) continue;
    data[p] *= k[0]; data[p + 1] *= k[1]; data[p + 2] *= k[2];
  }
}

// ── From the game to a scene ──

/**
 * The player's placed furniture and pets in an engine home's slots: each item that has a piece
 * (data/sceneMap.ts FURNITURE_PIECE) takes the first free slot of its kind; the rest are left blank.
 */
export function homeFurniture(
  api: SceneApi, home: number, placed: [string, string][], pets: string[],
  pieceOf: (itemId: string) => { cat: string; piece: string; own: boolean } | undefined,
  petOf: Record<string, string>,
) {
  const out: Record<string, { v: string }> = {};
  const slots = homeSlots(api, home);
  const fits = (s: EngineSlot, cat: string, v: string) => s.cat === cat && !out[s.id] && api.PIECES.item(s, v);
  const later: [string, string][] = [];
  // Furniture draws in its own slot; niche and signature pieces take the first free slot of their kind.
  for (const [slotId, id] of placed) {
    const p = pieceOf(id);
    if (!p) continue;
    const own = p.own ? slots.find((s) => s.id === slotId) : undefined;
    if (own && fits(own, p.cat, p.piece)) out[own.id] = { v: p.piece };
    else if (!p.own) later.push([p.cat, p.piece]);
  }
  for (const [cat, v] of later) { const s = slots.find((x) => fits(x, cat, v)); if (s) out[s.id] = { v }; }
  for (const id of pets) { const v = petOf[id]; const s = v ? slots.find((x) => fits(x, 'pet', v)) : undefined; if (s && v) out[s.id] = { v }; }
  // Something that sits on another piece (a setup on the desk) is drawn only with it.
  for (const s of slots) if (s.on && out[s.id] && !out[s.on]) delete out[s.id];
  return out;
}

/** The light for a day slot (0 Morning … 3 Night): homes are day until Evening; a location uses its evening light in the Evening when it has one. */
export function lightFor(api: SceneApi | null, place: { kind: 'home' } | { kind: 'location'; id: string }, slot: number): 0 | 1 {
  if (place.kind === 'home') return slot >= 2 ? 1 : 0;
  if (slot >= 3) return 1;
  if (slot === 2 && api) {
    const times = api.LOCATIONS.find((l) => l.id === place.id)?.times;
    if (times && times[0][1] !== 1 && times[1][1] === 1) return 1;
  }
  return 0;
}

/** The engine once it has loaded (null before): for components that need its lists. */
export function useSceneApi(): SceneApi | null {
  const [api, setApi] = useState<SceneApi | null>(null);
  useEffect(() => { let on = true; loadScene().then((a) => on && setApi(a)).catch(() => {}); return () => { on = false; }; }, []);
  return api;
}
