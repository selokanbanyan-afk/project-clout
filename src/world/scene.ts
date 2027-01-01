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
// - The screen shows 440 × 216 (preview 7; was 384). Locations are exactly that; homes are 440 to
//   660 wide since preview 17 (RE.width), and the view pans. The engine draws two layers: the back
//   (everything behind the character) and the front (what the character walks behind). Characters
//   go between them, in picture pixels (the room's x plus RE.OX).
// - Preview 17 (Dec 20): four times of day, 0 Morning, 1 Afternoon, 2 Evening, 3 Night, one per day slot.
// - It steps 10 times a second (lamps, water, screens, plants); people
//   in locations move about 20 times a second.
// - The script (about 6.7 MB, 4.7 MB compressed, mostly the home rooms) loads after the
//   first screen; until then a SceneView shows its plain stage.
// - v0.9 (mobile): a failed download never leaves the session blank. After its five quick
//   tries it tries again whenever the browser comes back online or the page shows again,
//   and every view waiting on `onScene` gets the engine when it finally arrives.
// - v0.9: places of our own (the factory, `places/`) are added to the engine's list as it loads.
//
// For loading screens (all safe to call any number of times, from anywhere):
// - `sceneReady(): Promise<SceneApi>`: starts the download (if it has not started) and
//   resolves when the engine is ready. It rejects only when the five quick tries all
//   failed; the engine still keeps trying in the background after that.
// - `preparePlace(placeId: string, time: number): Promise<void>`: builds a location's set
//   for a time of day (0 Morning … 3 Night) ahead of time, so the first draw there is quick.
// - `prepareHome(home: number, time: number, look?: HomeLook): Promise<void>`: unpacks a
//   home's room (and its window view) ahead of time. `home` is the engine's drawing,
//   `homeDrawing(tier)` (what `homePlace` in StudioScene.tsx puts in `home`).
// Both prepare helpers wait for the engine, never throw, and do nothing a second time.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { CT } from '../character/characterAssets';
import { HOME_MOODS, type HomeLook } from '../data/homes';
import { forget, runScript } from '../utils/download';
import { registerOwnPlaces } from './places';

/* The engine's own objects: kept loose on purpose (they belong to the package). */
/* eslint-disable @typescript-eslint/no-explicit-any */
export type SceneApi = {
  RE: any;
  PIECES: any;
  LOCATIONS: { id: string; name: string; x: number; times: [string, number][]; [k: string]: unknown }[];
  makeLocation: (def: unknown, time: number) => any;
  CROWD: any;
  ROOMS: Record<string, string>;
  /** Window outlooks (preview 12): `<view>-<mode>`. */
  VIEWS?: Record<string, string>;
  version: string;
};

export const SCENE_W = 440;
export const SCENE_H = 216;
/** How much of a scene's top can be cropped before a standing character's head is cut (scene px). */
export const HEADROOM = 42;

let loading: Promise<SceneApi> | null = null;
/** The engine once it has started (null before). */
let ready: SceneApi | null = null;
/** Views (and hooks) waiting for the engine: told once, when it arrives. */
const waiting = new Set<(api: SceneApi) => void>();

/** Waits (ms) between tries when the engine's download fails: it is a large file, and one dropped connection
 *  used to leave every scene and post picture empty until the page was reloaded. */
const RETRY_MS = [800, 2000, 5000, 10000, 20000];

/** Loads the engine once (a classic script; it reads globalThis.CTRig, which the game has already loaded). */
export function loadScene(): Promise<SceneApi> {
  if (ready) return Promise.resolve(ready);
  if (loading) return loading;
  // The rig must be on globalThis before the engine runs.
  (globalThis as any).CTRig ??= CT;
  const attempt = (n: number): Promise<SceneApi> => fetchScene().catch((e) => {
    if (n >= RETRY_MS.length) { loading = null; retryLater(); throw e; } // the next view to ask starts again
    return new Promise((r) => setTimeout(r, RETRY_MS[n])).then(() => attempt(n + 1));
  });
  loading = attempt(0).then((api) => {
    ready = api;
    for (const tell of [...waiting]) tell(api);
    waiting.clear();
    return api;
  });
  return loading;
}

/** For loading screens: the engine, loaded with its retries (see the header). */
export const sceneReady = (): Promise<SceneApi> => loadScene();

/**
 * Calls `then` once with the engine: now if it is there, else when it arrives (however many tries that takes).
 * Starts the download. Returns a function that stops waiting (a view that unmounts).
 */
export function onScene(then: (api: SceneApi) => void): () => void {
  if (ready) { then(ready); return () => {}; }
  waiting.add(then);
  loadScene().catch(() => {});
  return () => { waiting.delete(then); };
}

/** After the quick tries failed: try again when the connection comes back or the page shows again. */
let retryArmed = false;
function retryLater(): void {
  if (retryArmed || typeof window === 'undefined') return;
  retryArmed = true;
  const again = () => {
    if (document.visibilityState === 'hidden' || ready || loading) return;
    loadScene().catch(() => {});
  };
  window.addEventListener('online', again);
  window.addEventListener('pageshow', again);
  document.addEventListener('visibilitychange', again);
}

/** The engine's file. The download asks again by itself when it fails or stalls (utils/download.ts). */
export const ENGINE_URL = `${import.meta.env.BASE_URL}scene/ct-scene.js`;

async function fetchScene(): Promise<SceneApi> {
  await runScript(ENGINE_URL);
  forget(ENGINE_URL); // it has run: its 6.6 MB needn't stay
  const api = (globalThis as any).CTScene as SceneApi | undefined;
  if (!api) throw new Error('Scene engine did not start');
  api.RE.ramps((api as any).RAMPS);
  registerOwnPlaces(api as any); // our places (the factory) join the engine's list: places/index.ts
  return api;
}

/** The engine's time of day (preview 17): 0 Morning, 1 Afternoon, 2 Evening, 3 Night. */
export type SceneTime = 0 | 1 | 2 | 3;

/** What a SceneView shows. `light` is the engine's time of day, the day slot's. */
export type PlaceSpec =
  | { kind: 'home'; /** ADR-119: `pets` are visitors (the twins): they stay beside the player, in any home, also one with no place for pets. */ visitors?: boolean; home: number; light: SceneTime; furniture: Record<string, { v: string; m?: number; n?: number; t?: string }>; /** Species, or (v0.8, save v16) a pet in its skin and accessories. */ pets?: (string | ScenePet)[]; view?: string; look?: HomeLook }
  | { kind: 'location'; id: string; light: SceneTime; crowd: boolean; /** The player's camera piece (data/sceneMap EQUIPMENT_PIECES), hung in the screen's corner while they shoot here. */ camera?: string };

/** A pet as the rig draws it: its skin (coat), a shiny, up to two accessories. */
export type ScenePet = { species: string; coat?: string; shiny?: string; accessories?: { id: string; color?: string }[] };
const asPet = (p: string | ScenePet): ScenePet => (typeof p === 'string' ? { species: p } : p);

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

export type Live = {
  room: any; live: any[]; mode: number; crowdId?: string; homeIndex?: number;
  /** v0.8: the home's pets, pottering about (drawn as the engine's folk). */
  pets?: PetWalker[];
  /** Preview 17: the picture's width (440 for places, up to 660 for homes) and where one comes in, in picture pixels. */
  width: number; entry: number;
  /** Preview 17: the player's camera, drawn in the screen's corner (RE.overlay): homes, and (v0.8) a location while the player shoots there. */
  camera?: any;
};

/** Where the camera hangs on the screen: its left edge (the package's OVX). */
export const CAMERA_X = 8;
/** A pet in its slot: where it may roam and where it is heading. */
export type PetWalker = { species: string; look?: ScenePet; slot: any; x: number; to: number; dir: number; next: number; go: number; asleep: boolean; k: number };
const roomCache = new Map<string, any>();

/**
 * What the engine shows on screen (v0.8): post captures switch it to another place for one synchronous
 * draw and put this back. `generation` counts captures, so views redraw their people and pets after one.
 */
let current: { room: any; live: any[]; skin?: any; deco?: Record<string, unknown>; tint?: [number, number, number] } | null = null;
let generation = 0;
export const sceneGeneration = () => generation;
export const onScreen = () => current;
export function afterCapture(): void {
  generation++;
}
const locationCache = new Map<string, any>();
const pieceCache = new Map<string, any>();

/** The engine's slots of a home: furniture, niche, signature and pet (preview 12). */
export type EngineSlot = { id: string; cat: string; kind: string; label: string; L?: number; roam?: [number, number]; x: number; d: number };

export function homeSlots(api: SceneApi, home: number): EngineSlot[] {
  return api.PIECES.HOMES[home][3];
}

/** Switches the engine to a location's set for a time of day (built once, six kept). Synchronous. */
export function useLocation(api: SceneApi, id: string, light: SceneTime): { def: SceneApi['LOCATIONS'][number]; set: any } {
  const index = api.LOCATIONS.findIndex((l) => l.id === id);
  const def = api.LOCATIONS[Math.max(0, index)];
  const key = `${def.id}|${light}`;
  let set = locationCache.get(key);
  if (set) api.RE.use(set.room);
  else {
    set = api.makeLocation(def, light);
    if (locationCache.size > 5) locationCache.delete(locationCache.keys().next().value!);
    locationCache.set(key, set);
  }
  return { def, set };
}

/**
 * Makes the engine's current place. Homes load their room file (async, kept); locations are built once per
 * light (kept, six at most). `dropped` names furniture slots that just changed, so they drop in.
 */
export async function enterPlace(api: SceneApi, spec: PlaceSpec, previous: Live | null, dropped: Set<string>, stillMine: () => boolean = () => true): Promise<Live | null> {
  const { RE, PIECES, CROWD } = api;
  if (spec.kind === 'location') {
    const { def, set } = useLocation(api, spec.id, spec.light);
    if (spec.crowd) { if (CROWD.id !== def.id) CROWD.open(def.id); else CROWD.relight?.(); } else CROWD.close?.();
    RE.set(set.live);
    RE.folk([]);
    current = { room: set.room, live: set.live };
    const camera = spec.camera ? locationCamera(api, `${def.id}|${spec.light}`, spec.camera) : undefined;
    return { room: set.room, live: set.live, mode: set.room.mode, crowdId: spec.crowd ? def.id : undefined, width: RE.width, entry: def.x + RE.OX, camera };
  }
  // Load first (async), then switch the engine in one go, unless another view took it meanwhile
  // (v0.8: a covered Studio's night room used to replace a hangout's park here).
  const { room, view } = await loadHome(api, spec);
  if (!stillMine()) return null;
  CROWD.close?.();
  RE.folk([]);
  RE.use(room);
  room.view = view;
  const { live, pets, deco, tint, camera } = buildHome(api, spec, previous, dropped);
  current = { room, live, skin: PIECES.SKIN?.[spec.home], deco, tint };
  return { room, live, mode: room.mode, homeIndex: spec.home, pets, camera, width: RE.width, entry: homeEntry(api, spec.home, !!room.flip) };
}

/**
 * The player's camera for a location (v0.8): the same piece the home hangs in the screen's corner, built in the
 * location's set so it takes the place's size and light. The engine builds the camera from any home's camera slot
 * (it never stands in the room), so home 0's is used. Call right after the location is in use. Kept per place.
 */
function locationCamera(api: SceneApi, placeKey: string, v: string): any {
  const { PIECES } = api;
  const key = `cam|${placeKey}|${v}`;
  if (pieceCache.has(key)) return pieceCache.get(key);
  const slots = homeSlots(api, 0);
  const k = slots.findIndex((s: any) => s.screen);
  const item = k < 0 ? null : PIECES.item(slots[k], v);
  const b = item ? PIECES.make(0, k, { v, m: item[2], n: item[3] }, 0) : null;
  pieceCache.set(key, b);
  return b;
}

/** A home's room file and window outlook (kept once loaded). */
export async function loadHome(api: SceneApi, spec: Extract<PlaceSpec, { kind: 'home' }>): Promise<{ room: any; view: any }> {
  const { RE } = api;
  // Preview 17: rooms are `<home>-<time>`, and a mirrored layout loads the whole room mirrored (walls, windows and all).
  const key = `${spec.home + 1}-${spec.light}`;
  const flip = spec.look?.layout ? 1 : 0;
  let room = roomCache.get(`${key}|${flip}`);
  if (!room) {
    room = await RE.load(key, api.ROOMS[key], flip);
    if (roomCache.size > 12) roomCache.delete(roomCache.keys().next().value!);
    roomCache.set(`${key}|${flip}`, room);
  }
  // The window's outlook. A chosen view (Home › Customise, ADR-053) replaces the room's own; one picture per time of day.
  const chosen = spec.look?.view ?? spec.view;
  const viewKey = chosen ? `${chosen}-${spec.light}` : '';
  const view = viewKey && api.VIEWS?.[viewKey] ? await RE.loadView(`v${viewKey}`, api.VIEWS[viewKey]) : null;
  return { room, view };
}

/** Builds a home's pieces in the engine's current room (call right after RE.use) and sets them. */
/** Where visiting cats sit: px beside the player, and how far back. */
const VISITORS = { beside: [-46, 44], depth: 40 };

export function buildHome(api: SceneApi, spec: Extract<PlaceSpec, { kind: 'home' }>, previous: Live | null, dropped: Set<string>): { live: any[]; pets: PetWalker[]; deco: Record<string, unknown>; tint: [number, number, number]; camera: any } {
  const { RE, PIECES } = api;
  const slots = homeSlots(api, spec.home);
  const now = performance.now();
  // The home's look (ADR-053): mirrored layout, the built-ins' colour, the lighting mood, walls and floor.
  const look = spec.look ?? {};
  const lay = look.layout ? 1 : 0;
  const tint = HOME_MOODS.find((m) => m.id === look.mood)?.tint ?? [1, 1, 1];
  RE.mood(tint);
  const deco = Object.fromEntries(Object.entries({ wall: look.wall, floor: look.floor, lay: look.lay, finish: look.finish }).filter(([, v]) => v !== undefined));
  // The furniture that comes with the home (built in, never swapped).
  const fk = ['fix', spec.home, RE.mode, lay, look.accent ?? ''].join('|');
  let fixed = pieceCache.get(fk);
  if (fixed === undefined) { fixed = PIECES.makeFixed(spec.home, lay, look.accent); pieceCache.set(fk, fixed); }
  const live: any[] = fixed.map((q: any) => ({ ...q, home: spec.home, dy: 0, at: 0 }));
  let camera: any = null;
  slots.forEach((s: any, k) => {
    if (s.kind === 'pet') return;
    const st = spec.furniture[s.id];
    if (!st || st.v === 'none') return;
    const item = PIECES.item(s, st.v);
    if (!item) return;
    // The slot's own colours when it shows the piece it was designed with, else the piece's.
    const full = { v: st.v, m: st.m ?? (st.v === s.v && s.m ? s.m : item[2]), n: st.n ?? (st.v === s.v && s.n ? s.n : item[3]), ...(st.t ? { t: st.t } : {}) };
    const pk = [spec.home, RE.mode, k, full.v, full.m, full.n, full.t ?? '', lay].join('|');
    let b = pieceCache.get(pk);
    if (b === undefined) {
      b = PIECES.make(spec.home, k, full, lay);
      if (pieceCache.size > 260) pieceCache.delete(pieceCache.keys().next().value!);
      pieceCache.set(pk, b);
    }
    if (!b) return;
    // Preview 17: the camera isn't in the room; it hangs in the screen's corner (drawn by the view, RE.overlay).
    if (s.screen) { camera = b; return; }
    const old = previous?.homeIndex === spec.home ? previous.live.find((q) => q.slot === k + 1) : undefined;
    const drop = dropped.has(s.id) || dropped.has(`${s.id}.top`);
    live.push({ slot: k + 1, home: spec.home, b, dy: 0, at: drop ? now : old ? old.at : 0 });
  });
  RE.set(live, deco, PIECES.SKIN?.[spec.home]);
  // Pets: one per pet slot, in order (mirrored with the room).
  const beside = (k: number) => { const x = PIECES.HOMES[spec.home][2], at = (look.layout ? RE.width - 2 * RE.OX - x : x) + VISITORS.beside[k % 2]; return { id: `visitor-${k}`, x: at, d: VISITORS.depth, roam: [at - 6, at + 6] }; };
  const petSlots = spec.visitors ? (spec.pets ?? []).map((_, k) => beside(k)) : slots.filter((s) => s.kind === 'pet').map((s) => PIECES.place(spec.home, s, lay));
  const keep = previous?.homeIndex === spec.home ? previous.pets ?? [] : [];
  const pets: PetWalker[] = (spec.pets ?? []).slice(0, petSlots.length).map(asPet).filter((p) => (CT as any).pets?.[p.species]).map((look, k) => {
    const sl = petSlots[k];
    const species = look.species;
    const was = keep.find((p) => p.species === species && p.slot.id === sl.id && p.slot.x === sl.x);
    return was ? { ...was, look, asleep: spec.light === 3 } : { species, look, slot: sl, x: sl.x, to: sl.x, dir: k % 2 ? 1 : -1, next: now / 1000 + 3 + 4 * Math.random(), go: 0, asleep: spec.light === 3, k };
  });
  return { live, pets, deco, tint, camera };
}

// ── Pets (v0.8, preview 12): drawn by the rig's pet renderer, as the package's studio page does ──

const PET_FRAMES = { idle: 12, walk: 8 } as const;
const petCache = new Map<string, any>();
function petSprite(look: ScenePet, view: string, anim: 'idle' | 'walk', f: number, flip: boolean, blink: boolean, asleep: boolean) {
  const species = look.species;
  const key = [JSON.stringify(look), view, anim, f, flip, blink, asleep].join('|');
  let q = petCache.get(key);
  if (q) return q;
  const rig = CT as any;
  const coats = rig.pets[species].coats;
  const coat = look.coat && look.coat in coats ? look.coat : Object.keys(coats)[0];
  const secs = anim === 'walk' ? rig.PET_WALK_SECONDS : rig.PET_IDLE_SECONDS;
  const r = rig.renderPet({ species, coat, ...(look.shiny ? { shiny: look.shiny } : {}), accessories: look.accessories ?? [] }, { view, anim, t: (f / PET_FRAMES[anim]) * secs, flip, blink, mood: asleep ? 'asleep' : 'calm', aura: !!look.shiny });
  q = small(r, rig.petStyle.cx, rig.petStyle.ground);
  if (petCache.size > 500) petCache.delete(petCache.keys().next().value!);
  petCache.set(key, q);
  return q;
}

/**
 * Preview 17: pets stand at 70% of the size the rig draws them. Each new pixel takes the colour that covers most
 * of it, outlines and eyes counted a little heavier (the package's own resampling, so pets stay crisp).
 */
const PET_SCALE = 0.7;
function small(r: { width: number; height: number; data: Uint8ClampedArray }, cx: number, gy: number) {
  const K = 1 / PET_SCALE, src = new Uint32Array(r.data.buffer.slice(0));
  const ox = -Math.ceil(cx * PET_SCALE), oy = -Math.ceil(gy * PET_SCALE);
  const w = Math.ceil((r.width - cx) * PET_SCALE) - ox, h = Math.ceil((r.height - gy) * PET_SCALE) - oy, px = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = cx + (x + ox) * K, b = gy + (y + oy) * K, n = new Map<number, number>();
    for (let j = Math.floor(b); j < b + K; j++) for (let i = Math.floor(a); i < a + K; i++) {
      const g = (Math.min(i + 1, a + K) - Math.max(i, a)) * (Math.min(j + 1, b + K) - Math.max(j, b));
      if (g <= 0) continue;
      const v = i < 0 || j < 0 || i >= r.width || j >= r.height ? 0 : src[j * r.width + i];
      const l = (v & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + ((v >> 16) & 255) * 0.11;
      n.set(v, (n.get(v) || 0) + g * (v >>> 24 < 9 ? 1 : l < 62 ? 1.25 : l > 238 ? 1.3 : 1));
    }
    let m = 0, q = 0;
    for (const [v, g] of n) if (g > m) { m = g; q = v; }
    px[y * w + x] = q;
  }
  return { w, h, px, ox, oy };
}

/** Moves the home's pets on (dt seconds; 0 = a still) and returns them for RE.folk. */
export function stepPets(api: SceneApi, pets: PetWalker[], dt: number, now: number, still = false): any[] {
  const { RE } = api;
  const rig = CT as any;
  const out: any[] = [];
  for (const m of pets) {
    const d = m.slot;
    if (m.asleep) m.to = m.x;
    else if (dt && now > m.next && Math.abs(m.to - m.x) < 1 && d.roam) { m.to = d.roam[0] + Math.random() * (d.roam[1] - d.roam[0]); m.next = now + 7 + Math.random() * 8; m.go = now; }
    const gap = m.to - m.x, walk = Math.abs(gap) >= 1 && !!dt;
    if (walk) { m.dir = Math.sign(gap); m.x += m.dir * Math.min(Math.abs(gap), 17 * dt); }
    const z = (RE.D - d.d) / RE.D, x = Math.round(RE.sx + (m.x - RE.vx) / z), y = Math.round(RE.vy + (RE.F - RE.vy) / z);
    const t = now + m.k * 1.7, an = walk ? 'walk' : 'idle';
    const f = Math.floor((t / (walk ? rig.PET_WALK_SECONDS : rig.PET_IDLE_SECONDS)) * PET_FRAMES[an]) % PET_FRAMES[an];
    const rest = !walk && now - m.go > 3.2;
    const spr = petSprite(m.look ?? { species: m.species }, walk || !rest ? 'side' : 'front', an, still ? 0 : f, (walk || !rest) && m.dir > 0, !still && t % 4.3 < 0.14, m.asleep);
    out.push({ i: m.k, spr, x, y, z, sh: 12, k: RE.glow(m.x, RE.F - 14, d.d) });
  }
  return out.sort((a, b) => b.z - a.z);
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

/** Where one comes into a home, in picture pixels (preview 17: the room's x plus RE.OX; a mirrored room from the other side). */
export function homeEntry(api: SceneApi, home: number, flipped: boolean): number {
  const x = api.PIECES.HOMES[home][2];
  return flipped ? api.RE.width - api.RE.OX - x : x + api.RE.OX;
}

/**
 * v0.8 (preview 12): the player's placed pieces in an engine home. The game's slot ids are the engine's,
 * so each piece draws in its own slot; what stands on a desk or table (`<slot>.top`) goes on it.
 */
export function homeFurniture(placed: Partial<Record<string, string>>, pieceOf: (itemId: string) => string | undefined) {
  const out: Record<string, { v: string; t?: string }> = {};
  for (const [slot, id] of Object.entries(placed)) {
    if (!id || slot.endsWith('.top')) continue;
    const v = pieceOf(id);
    if (v) out[slot] = { v };
  }
  for (const [slot, id] of Object.entries(placed)) {
    if (!id || !slot.endsWith('.top')) continue;
    const base = out[slot.slice(0, -4)], t = pieceOf(id);
    if (base && t) base.t = t;
  }
  return out;
}

/**
 * The time of day for a day slot (0 Morning … 3 Night). Preview 17 draws every home and place at all four times,
 * so the slot is the time. (The arguments stay so callers don't change.)
 */
export function lightFor(_api: SceneApi | null, _place: { kind: 'home' } | { kind: 'location'; id: string }, slot: number): SceneTime {
  return Math.min(3, Math.max(0, Math.floor(slot))) as SceneTime;
}

/** The engine once it has loaded (null before): for components that need its lists. */
export function useSceneApi(): SceneApi | null {
  const [api, setApi] = useState<SceneApi | null>(ready);
  useEffect(() => onScene(setApi), []);
  return api;
}

// ── Getting places ready ahead of time (loading screens; see the header) ──

const preparing = new Map<string, Promise<void>>();
const once = (key: string, job: () => Promise<void>): Promise<void> => {
  let p = preparing.get(key);
  if (!p) { p = job().catch(() => { preparing.delete(key); }); preparing.set(key, p); }
  return p;
};
const asTime = (time: number): SceneTime => Math.min(3, Math.max(0, Math.floor(time) || 0)) as SceneTime;

/**
 * Builds a location's set for a time of day now, so the first view there does not build it in the middle of a
 * frame. The engine builds a set in its current room, so this switches, builds and puts back what is on screen
 * in one synchronous turn (as a post capture does).
 */
export function preparePlace(placeId: string, time: number): Promise<void> {
  const light = asTime(time);
  return once(`loc|${placeId}|${light}`, async () => {
    const api = await loadScene();
    const def = api.LOCATIONS.find((l) => l.id === placeId);
    if (!def || locationCache.has(`${def.id}|${light}`)) return;
    buildSet(api, def.id, light);
  });
}

/** Builds a location's set unless it is there, and puts back what is on screen. True when it had to be built. */
export function buildSet(api: SceneApi, id: string, light: SceneTime): boolean {
  if (locationCache.has(`${id}|${light}`)) return false;
  const { RE } = api;
  const was = onScreen();
  try { useLocation(api, id, light); }
  finally {
    if (was) { RE.use(was.room); if (was.tint) RE.mood(was.tint); RE.set(was.live, was.skin ? was.deco ?? {} : undefined, was.skin); }
    afterCapture(); // views on screen draw their people and pets again
  }
  return true;
}

/** Unpacks a home's room for a time of day (and the window view of `look`), so entering it is quick. Never switches the engine. */
export function prepareHome(home: number, time: number, look?: HomeLook): Promise<void> {
  const light = asTime(time);
  return once(`home|${home}|${light}|${look?.layout ? 1 : 0}|${look?.view ?? ''}`, async () => {
    const api = await loadScene();
    if (!api.ROOMS[`${home + 1}-${light}`]) return;
    await loadHome(api, { kind: 'home', home, light, furniture: {}, look });
  });
}
