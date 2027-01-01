// ─────────────────────────────────────────────────────────────
// POST CAPTURES (v0.8, M13-4, ADR-049): the picture on a post is the
// post as it was shot: the place (a location's set or a home with its
// furniture and pets), its light, and the character in the post's
// pose, face and outfit, drawn by the same scene engine as the Studio.
//
// The engine has one current place, so a capture borrows it for one
// synchronous draw: anything slow (a home's room file, a window view)
// loads first, then the engine switches to the shot's place, draws
// into our own buffers, and is put straight back. Views on screen
// then redraw their people and pets (scene.ts afterCapture).
//
// Pictures are never saved: posts keep only what was shot (the
// place, the pose, the face, the outfit), and pictures are made again
// when needed. Made pictures are kept in memory (80 at most).
// Captures run one at a time, between frames.
// ─────────────────────────────────────────────────────────────

import type { RigCharacter } from '../character/characterAssets';
import { calm } from '../utils/calm';
import { Actor } from './actor';
import { Scratch } from './scratch';
import { SCENE_H, SCENE_W, afterCapture, buildHome, buildSet, homeEntry, loadHome, loadScene, onScreen, stepPets, tintForLight, useLocation, type PlaceSpec } from './scene';

/* eslint-disable @typescript-eslint/no-explicit-any */

export type ShotActor = { character: RigCharacter; pose: string; expression: string; x?: number; dir?: 1 | -1 };
/** A shot: the place (no crowd) and who is in it. A home with furniture 'built' shows the slots' own pieces. */
export type Shot = { place: PlaceSpec; actors: ShotActor[] };
/** A finished picture: the 440 × 216 scene as an image, and where the subject stands (0–1 across). */
export type Picture = { url: string; focus: number };

const SHADOW: [number, number][] = [[17, -2], [23, -1], [25, 0], [23, 1], [17, 2]];
const pictures = new Map<string, Picture>();
const waiting = new Map<string, Promise<Picture | null>>();

/**
 * The line of captures: one at a time, between frames. `urgent` ones (the result card) go to the front, so a
 * new post's picture never waits behind a feed full of others.
 */
type Task = { key: string; run: () => Promise<void>; urgent?: boolean };
const line: Task[] = [];
let busy = false;

function enqueue<T>(key: string, job: () => Promise<T>, urgent: boolean): Promise<T> {
  return new Promise<T>((ok, fail) => {
    const task: Task = { key, urgent, run: () => job().then(ok, fail) };
    if (urgent) line.unshift(task); else line.push(task);
    void work();
  });
}

/** Moves a capture that is still waiting to the front. */
function hurry(key: string): void {
  const i = line.findIndex((t) => t.key === key);
  if (i >= 0) line[i].urgent = true;
  if (i > 0) line.unshift(...line.splice(i, 1));
}

async function work(): Promise<void> {
  if (busy) return;
  busy = true;
  while (line.length) {
    // ADR-115: one that nobody is waiting for lets a screen open first, and leaves room between two pictures.
    if (!line[0].urgent) { await calm(); if (!line.length) break; }
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    await line.shift()?.run();
  }
  busy = false;
}

/** A picture already made, if there is one. */
export const pictureFor = (key: string): Picture | undefined => pictures.get(key);

/** Makes (or returns) the picture for a shot. `key` must change whenever the shot does. */
export function capture(key: string, shot: () => Shot, urgent = false): Promise<Picture | null> {
  const hit = pictures.get(key);
  if (hit) return Promise.resolve(hit);
  const pending = waiting.get(key);
  if (pending) { if (urgent) hurry(key); return pending; }
  const job = enqueue(key, () => shoot(shot()), urgent).then((p) => {
    waiting.delete(key);
    if (p) {
      if (pictures.size >= 80) pictures.delete(pictures.keys().next().value!);
      pictures.set(key, p);
    }
    return p;
  }).catch(() => { waiting.delete(key); return null; });
  waiting.set(key, job);
  return job;
}

/** How many on screen want each picture that is still waiting. */
const wanted = new Map<string, number>();
/**
 * A picture for something on screen: made when its turn comes, and given to `got`. Returns a stop function. A picture
 * nobody wants any more (its screen was closed) leaves the line, so it doesn't hold up what the player does next (ADR-115).
 */
export function wish(key: string, shot: () => Shot, urgent: boolean, got: (p: Picture) => void): () => void {
  wanted.set(key, (wanted.get(key) ?? 0) + 1);
  const stop = persist(() => capture(key, shot, urgent), got);
  return () => {
    stop();
    const left = (wanted.get(key) ?? 1) - 1;
    if (left > 0) { wanted.set(key, left); return; }
    wanted.delete(key);
    const i = line.findIndex((t) => t.key === key && !t.urgent);
    if (i >= 0) { line.splice(i, 1); waiting.delete(key); }
  };
}

/** A place drawn without people: what is behind them, what is in front, the light's mode and where one enters. */
type Drawn = { back: ImageData; front: ImageData; mode: number; entry: number };

/** Draws a place into our own buffers in one synchronous turn: the engine switches, draws, and is put back. */
async function drawPlace(place: PlaceSpec, whole = false): Promise<Drawn> {
  const api = await loadScene();
  const { RE } = api;
  // Everything slow first.
  const home = place.kind === 'home' ? await loadHome(api, place) : null;
  // ADR-115: a set not built yet is most of the work, so it gets a turn of its own before the drawing.
  if (place.kind === 'location' && buildSet(api, place.id, place.light)) await new Promise<void>((r) => { setTimeout(r, 32); });
  // Preview 17: a home can be up to 660 wide; draw the whole room, then keep the 440 around where one enters.
  let wide = new ImageData(SCENE_W, SCENE_H), wideFront = new ImageData(SCENE_W, SCENE_H);
  const was = onScreen();
  let mode = 0, entry = SCENE_W / 2;
  // ── One synchronous turn: switch, draw, put back. ──
  try {
    if (place.kind === 'home' && home) {
      RE.use(home.room);
      if (RE.width !== wide.width) { wide = new ImageData(RE.width, SCENE_H); wideFront = new ImageData(RE.width, SCENE_H); }
      const oldView = home.room.view;
      home.room.view = home.view;
      const { pets } = buildHome(api, place, null, new Set());
      RE.folk(pets.length ? stepPets(api, pets, 0, 0, true) : []);
      RE.draw(0, new Uint32Array(wide.data.buffer), new Uint32Array(wideFront.data.buffer), 0);
      home.room.view = oldView ?? home.room.view;
      mode = home.room.mode;
      entry = homeEntry(api, place.home, !!home.room.flip);
    } else if (place.kind === 'location') {
      const { def, set } = useLocation(api, place.id, place.light);
      RE.set(set.live);
      RE.folk([]);
      RE.draw(0, new Uint32Array(wide.data.buffer), new Uint32Array(wideFront.data.buffer), 0);
      mode = set.room.mode;
      entry = def.x + RE.OX;
    }
  } finally {
    if (was) { RE.use(was.room); if (was.tint) RE.mood(was.tint); RE.set(was.live, was.skin ? was.deco ?? {} : undefined, was.skin); }
    RE.folk([]);
    afterCapture();
  }
  if (whole) return { back: wide, front: wideFront, mode, entry };
  // The 440 the screen would show, with the one entering in the middle (never past the room's edges).
  const left = Math.round(Math.min(wide.width - SCENE_W, Math.max(0, entry - SCENE_W / 2)));
  return { back: crop(wide, left), front: crop(wideFront, left), mode, entry: entry - left };
}

/** 440 × 216 of a wider picture, from `left`. */
function crop(img: ImageData, left: number): ImageData {
  if (img.width === SCENE_W && !left) return img;
  const out = new ImageData(SCENE_W, SCENE_H), o = new Uint32Array(out.data.buffer), i = new Uint32Array(img.data.buffer);
  for (let y = 0; y < SCENE_H; y++) o.set(i.subarray(y * img.width + left, y * img.width + left + SCENE_W), y * SCENE_W);
  return out;
}

/** A place's layers as canvases, for drawing people between them (videos: world/VideoPlayer.tsx). */
export type Layers = { back: HTMLCanvasElement; front: HTMLCanvasElement; mode: number; entry: number };
const layerCache = new Map<string, Promise<Layers | null>>();

/** Draws (or returns) a place's layers, one capture at a time like the pictures. */
export function placeLayers(place: PlaceSpec, urgent = false): Promise<Layers | null> {
  const key = JSON.stringify(place);
  const hit = layerCache.get(key);
  if (hit) { if (urgent) hurry(key); return hit; }
  const toCanvas = (img: ImageData) => {
    const c = Object.assign(document.createElement('canvas'), { width: SCENE_W, height: SCENE_H });
    c.getContext('2d')!.putImageData(img, 0, 0);
    return c;
  };
  const job: Promise<Layers | null> = enqueue(key, () => drawPlace(place), urgent).then((d) => ({
    back: toCanvas(d.back), front: toCanvas(d.front), mode: d.mode, entry: d.entry,
  })).catch(() => { layerCache.delete(key); return null; });
  if (layerCache.size >= 12) layerCache.delete(layerCache.keys().next().value!);
  layerCache.set(key, job);
  return job;
}

/**
 * A whole place as one picture (a home up to 660 wide), with what stands in front flattened into it: the
 * backdrops of the tier and milestone cutscenes (story/cinema/moments/backdrops.ts, ADR-083). Not kept here.
 */
export function placePlate(place: PlaceSpec): Promise<HTMLCanvasElement> {
  return enqueue(`plate ${JSON.stringify(place)}`, async () => {
    const { back, front } = await drawPlace(place, true);
    const make = (img: ImageData) => { const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }); c.getContext('2d')!.putImageData(img, 0, 0); return c; };
    const out = make(back);
    out.getContext('2d')!.drawImage(make(front), 0, 0);
    return out;
  }, true);
}

async function shoot(shot: Shot): Promise<Picture | null> {
  const { back, front, mode, entry } = await drawPlace(shot.place);
  // ── Compose: back, characters, front. ──
  const out = Object.assign(document.createElement('canvas'), { width: SCENE_W, height: SCENE_H });
  const g = out.getContext('2d')!;
  g.putImageData(back, 0, 0);
  const list = shot.actors.map((a, i) => ({ a, x: Math.round(entry + (a.x ?? 0)), i }));
  for (const { a, x } of list) {
    const actor = new Actor(a.character, { kind: 'pose', pose: a.pose, expression: a.expression }, x, undefined, a.dir ?? 1);
    const r = actor.render(true);
    tintForLight(r.data, r.width, mode);
    const y = Math.round(actor.y);
    g.fillStyle = 'rgba(22,10,48,.38)';
    for (const [w, j] of SHADOW) g.fillRect(x - w + 3, y + j, 2 * w - 6, 1);
    // A new canvas for each picture, never one for all (scratch.ts).
    g.drawImage(new Scratch().put(new ImageData(r.data as Uint8ClampedArray<ArrayBuffer>, r.width, r.height)), x - 64, y - 186);
  }
  g.drawImage(new Scratch().put(front), 0, 0);
  const mid = list.length ? list.reduce((s, q) => s + q.x, 0) / list.length : entry;
  return { url: out.toDataURL('image/png'), focus: Math.min(1, Math.max(0, mid / SCENE_W)) };
}

/** A short, stable text key for a character (its look and what it wears). */
export function characterKey(c: unknown): string {
  const s = JSON.stringify(c);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Waits between tries when a picture could not be made (ms). */
const AGAIN_MS = [600, 2000, 6000];

/** Asks for a picture (or a place's layers) until it is there, a few times over. Returns a stop function. */
export function persist<T>(ask: () => Promise<T | null>, got: (v: T) => void): () => void {
  let alive = true, timer = 0;
  const go = (n: number) => void ask().then((v) => {
    if (!alive) return;
    if (v) got(v);
    else if (n < AGAIN_MS.length) timer = window.setTimeout(() => go(n + 1), AGAIN_MS[n]);
  });
  go(0);
  return () => { alive = false; window.clearTimeout(timer); };
}
