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
import { HOME_MOODS, type HomeLook } from '../data/homes';

/* The engine's own objects: kept loose on purpose (they belong to the package). */
/* eslint-disable @typescript-eslint/no-explicit-any */
export type SceneApi = {
  RE: any;
  PIECES: any;
  LOCATIONS: { id: string; name: string; x: number; times: [string, number][]; [k: string]: unknown }[];
  makeLocation: (def: unknown, night: number) => any;
  CROWD: any;
  ROOMS: Record<string, string>;
  /** Window outlooks (preview 12): `<view>-<mode>`. */
  VIEWS?: Record<string, string>;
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
  | { kind: 'home'; home: number; light: 0 | 1; furniture: Record<string, { v: string; m?: number; n?: number; t?: string }>; pets?: string[]; view?: string; look?: HomeLook }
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

export type Live = {
  room: any; live: any[]; mode: number; crowdId?: string; homeIndex?: number;
  /** v0.8: the home's pets, pottering about (drawn as the engine's folk). */
  pets?: PetWalker[];
};
/** A pet in its slot: where it may roam and where it is heading. */
export type PetWalker = { species: string; slot: any; x: number; to: number; dir: number; next: number; go: number; asleep: boolean; k: number };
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

/** Switches the engine to a location's set for a light (built once, six kept). Synchronous. */
export function useLocation(api: SceneApi, id: string, light: 0 | 1): { def: SceneApi['LOCATIONS'][number]; set: any } {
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
    return { room: set.room, live: set.live, mode: set.room.mode, crowdId: spec.crowd ? def.id : undefined };
  }
  // Load first (async), then switch the engine in one go, unless another view took it meanwhile
  // (v0.8: a covered Studio's night room used to replace a hangout's park here).
  const { room, view } = await loadHome(api, spec);
  if (!stillMine()) return null;
  CROWD.close?.();
  RE.folk([]);
  RE.use(room);
  room.view = view;
  const { live, pets, deco, tint } = buildHome(api, spec, previous, dropped);
  current = { room, live, skin: PIECES.SKIN?.[spec.home], deco, tint };
  return { room, live, mode: room.mode, homeIndex: spec.home, pets };
}

/** A home's room file and window outlook (kept once loaded). */
export async function loadHome(api: SceneApi, spec: Extract<PlaceSpec, { kind: 'home' }>): Promise<{ room: any; view: any }> {
  const { RE } = api;
  const key = `${spec.home + 1}${spec.light ? 'n' : 'd'}`;
  let room = roomCache.get(key);
  if (!room) { room = await RE.load(key, api.ROOMS[key]); roomCache.set(key, room); }
  // v0.8 (preview 12): the window's outlook, from the City apartment up. Day rooms are mode 0; night 1 or 2.
  // A chosen view (Home › Customise, ADR-053) replaces the room's own outlook.
  const chosen = spec.look?.view ?? spec.view;
  const viewKey = chosen ? `${chosen}-${room.mode}` : '';
  const view = viewKey && api.VIEWS?.[viewKey] ? await RE.loadView(`v${viewKey}`, api.VIEWS[viewKey]) : null;
  return { room, view };
}

/** Builds a home's pieces in the engine's current room (call right after RE.use) and sets them. */
export function buildHome(api: SceneApi, spec: Extract<PlaceSpec, { kind: 'home' }>, previous: Live | null, dropped: Set<string>): { live: any[]; pets: PetWalker[]; deco: Record<string, unknown>; tint: [number, number, number] } {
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
    const old = previous?.homeIndex === spec.home ? previous.live.find((q) => q.slot === k + 1) : undefined;
    const drop = dropped.has(s.id) || dropped.has(`${s.id}.top`);
    live.push({ slot: k + 1, home: spec.home, b, dy: 0, at: drop ? now : old ? old.at : 0 });
  });
  RE.set(live, deco, PIECES.SKIN?.[spec.home]);
  // Pets: one per pet slot, in order (mirrored with the room).
  const petSlots = slots.filter((s) => s.kind === 'pet').map((s) => PIECES.place(spec.home, s, lay));
  const keep = previous?.homeIndex === spec.home ? previous.pets ?? [] : [];
  const pets: PetWalker[] = (spec.pets ?? []).slice(0, petSlots.length).filter((id) => (CT as any).pets?.[id]).map((species, k) => {
    const sl = petSlots[k];
    const was = keep.find((p) => p.species === species && p.slot.id === sl.id && p.slot.x === sl.x);
    return was ? { ...was, asleep: spec.light === 1 } : { species, slot: sl, x: sl.x, to: sl.x, dir: k % 2 ? 1 : -1, next: now / 1000 + 3 + 4 * Math.random(), go: 0, asleep: spec.light === 1, k };
  });
  return { live, pets, deco, tint };
}

// ── Pets (v0.8, preview 12): drawn by the rig's pet renderer, as the package's studio page does ──

const PET_FRAMES = { idle: 12, walk: 8 } as const;
const petCache = new Map<string, any>();
function petSprite(species: string, view: string, anim: 'idle' | 'walk', f: number, flip: boolean, blink: boolean, asleep: boolean) {
  const key = [species, view, anim, f, flip, blink, asleep].join('|');
  let q = petCache.get(key);
  if (q) return q;
  const rig = CT as any;
  const coat = Object.keys(rig.pets[species].coats)[0];
  const secs = anim === 'walk' ? rig.PET_WALK_SECONDS : rig.PET_IDLE_SECONDS;
  const r = rig.renderPet({ species, coat, accessories: [] }, { view, anim, t: (f / PET_FRAMES[anim]) * secs, flip, blink, mood: asleep ? 'asleep' : 'calm' });
  q = { w: r.width, h: r.height, px: new Uint32Array(r.data.buffer.slice(0)), ox: -rig.petStyle.cx, oy: -rig.petStyle.ground };
  if (petCache.size > 500) petCache.delete(petCache.keys().next().value!);
  petCache.set(key, q);
  return q;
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
    const spr = petSprite(m.species, walk || !rest ? 'side' : 'front', an, still ? 0 : f, (walk || !rest) && m.dir > 0, !still && t % 4.3 < 0.14, m.asleep);
    out.push({ i: m.k, spr, x, y, z, sh: 17, k: RE.glow(m.x, RE.F - 14, d.d) });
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
