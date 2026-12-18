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
import { Actor } from './actor';
import { SCENE_H, SCENE_W, afterCapture, buildHome, loadHome, loadScene, onScreen, stepPets, tintForLight, useLocation, type PlaceSpec } from './scene';

/* eslint-disable @typescript-eslint/no-explicit-any */

export type ShotActor = { character: RigCharacter; pose: string; expression: string; x?: number; dir?: 1 | -1 };
/** A shot: the place (no crowd) and who is in it. A home with furniture 'built' shows the slots' own pieces. */
export type Shot = { place: PlaceSpec; actors: ShotActor[] };
/** A finished picture: the 440 × 216 scene as an image, and where the subject stands (0–1 across). */
export type Picture = { url: string; focus: number };

const SHADOW: [number, number][] = [[17, -2], [23, -1], [25, 0], [23, 1], [17, 2]];
const pictures = new Map<string, Picture>();
const waiting = new Map<string, Promise<Picture | null>>();
let queue: Promise<unknown> = Promise.resolve();

/** A picture already made, if there is one. */
export const pictureFor = (key: string): Picture | undefined => pictures.get(key);

/** Makes (or returns) the picture for a shot. `key` must change whenever the shot does. */
export function capture(key: string, shot: () => Shot): Promise<Picture | null> {
  const hit = pictures.get(key);
  if (hit) return Promise.resolve(hit);
  const pending = waiting.get(key);
  if (pending) return pending;
  const job = (queue = queue.then(() => new Promise<void>((r) => requestAnimationFrame(() => r()))).then(() => shoot(shot())).then((p) => {
    waiting.delete(key);
    if (p) {
      if (pictures.size >= 80) pictures.delete(pictures.keys().next().value!);
      pictures.set(key, p);
    }
    return p;
  }).catch(() => { waiting.delete(key); return null; })) as Promise<Picture | null>;
  waiting.set(key, job);
  return job;
}

async function shoot(shot: Shot): Promise<Picture | null> {
  const api = await loadScene();
  const { RE, PIECES } = api;
  const place = shot.place;
  // Everything slow first.
  const home = place.kind === 'home' ? await loadHome(api, place) : null;
  const back = new ImageData(SCENE_W, SCENE_H), front = new ImageData(SCENE_W, SCENE_H);
  const b0 = new Uint32Array(back.data.buffer), b2 = new Uint32Array(front.data.buffer);
  const was = onScreen();
  let mode = 0, entry = SCENE_W / 2;
  // ── One synchronous turn: switch, draw, put back. ──
  try {
    if (place.kind === 'home' && home) {
      RE.use(home.room);
      const oldView = home.room.view;
      home.room.view = home.view;
      const { pets } = buildHome(api, place, null, new Set());
      RE.folk(pets.length ? stepPets(api, pets, 0, 0, true) : []);
      RE.draw(0, b0, b2, 0);
      home.room.view = oldView ?? home.room.view;
      mode = home.room.mode;
      entry = PIECES.HOMES[place.home][2];
    } else if (place.kind === 'location') {
      const { def, set } = useLocation(api, place.id, place.light);
      RE.set(set.live);
      RE.folk([]);
      RE.draw(0, b0, b2, 0);
      mode = set.room.mode;
      entry = def.x;
    }
  } finally {
    if (was) { RE.use(was.room); if (was.tint) RE.mood(was.tint); RE.set(was.live, was.skin ? was.deco ?? {} : undefined, was.skin); }
    RE.folk([]);
    afterCapture();
  }
  // ── Compose: back, characters, front. ──
  const out = Object.assign(document.createElement('canvas'), { width: SCENE_W, height: SCENE_H });
  const g = out.getContext('2d')!;
  g.putImageData(back, 0, 0);
  const tmp = document.createElement('canvas');
  const list = shot.actors.map((a, i) => ({ a, x: Math.round(entry + (a.x ?? 0)), i }));
  for (const { a, x } of list) {
    const actor = new Actor(a.character, { kind: 'pose', pose: a.pose, expression: a.expression }, x, undefined, a.dir ?? 1);
    const r = actor.render(true);
    tintForLight(r.data, r.width, mode);
    const y = Math.round(actor.y);
    g.fillStyle = 'rgba(22,10,48,.38)';
    for (const [w, j] of SHADOW) g.fillRect(x - w + 3, y + j, 2 * w - 6, 1);
    tmp.width = r.width; tmp.height = r.height;
    tmp.getContext('2d')!.putImageData(new ImageData(r.data as Uint8ClampedArray<ArrayBuffer>, r.width, r.height), 0, 0);
    g.drawImage(tmp, x - 64, y - 186);
  }
  tmp.width = SCENE_W; tmp.height = SCENE_H;
  tmp.getContext('2d')!.putImageData(front, 0, 0);
  g.drawImage(tmp, 0, 0);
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
