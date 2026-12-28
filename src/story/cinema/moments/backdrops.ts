// ─────────────────────────────────────────────────────────────
// BACKDROPS (v0.9, ADR-083): the places of the tier and milestone
// cutscenes are the game's own places (world/, the engine the Studio
// and Town use), at the same pixel size as the people. No separate,
// flatter art for a street or a kitchen the player already knows.
//
// A place is 216 pixels tall; a cutscene's set is 310. The place sits
// GROUND pixels down, so people at y 240 to 268 stand where the game
// stands them; the ground goes on below it, getting darker, and the
// top goes on above it.
// If the engine can't draw (or a place is missing) the old painted
// layers stand in (`spare` in engine.ts).
// ─────────────────────────────────────────────────────────────

import { placePlate } from '../../../world/capture';
import type { HomeLook } from '../../../data/homes';
import { homeSlots, loadScene, SCENE_H, type PlaceSpec, type SceneTime } from '../../../world/scene';
import { dither, hash, makeCanvas, type LayerDef } from '../engine';

/** How far down a place sits in a set. */
export const GROUND = 50;
/** One place in a set: where its left edge goes. */
export type Slab = { at: number; place: string | number; /** Only this part of it, from x to x. */ part?: [number, number]; /** Runs straight on from the one before (the same wall): no pillar. */ join?: boolean; /** Mirrored: next to the same place it runs on without a seam. */ flip?: boolean; /** Paints out part of the wall with the bare column at `from` (a picture where the scene hangs its own). */ wipe?: { x: [number, number]; y: [number, number]; from: number }[]; look?: HomeLook; /** Paints the wall (everything above the floor) in this colour. */ paint?: string };
/** Something kept from the painted set because the story needs it just there (the oven, a fridge): a picture, and which part of it. */
export type Prop = { src: string; box: [x: number, y: number, w: number, h: number]; /** Cuts a row shorter: how much off each side at this row. */ trim?: (y: number) => number };
/** How wide the ground of two places is dithered together, and the row where the pillar between them stands. */
const SEAM = 30, PILLAR = 164;
/** The height in a room where its lines meet. */
const EYE = 96;

/** Morning 0, afternoon 1, evening 2, night 3 (world/scene.ts). */
export function backdrop(key: string, w: number, h: number, light: SceneTime, slabs: Slab[], o: { /** How dark the ground ends, nearest to us (0 to 1). */ dark?: number; ground?: number; /** How many rows are repeated above. */ sky?: number; /** A room: its floor runs on towards us, repeating this many rows (two tiles, a board's length). */ run?: number; props?: Prop[] } = {}): LayerDef {
  return { id: 'place', p: 1, make: { key: `${key} ${light}`, draw: async () => {
    const plates = await Promise.all(slabs.map(async (s) => placed(s, light)));
    const [out, ctx] = makeCanvas(w, h), top = o.ground ?? GROUND;
    slabs.forEach((s, i) => {
      const plate = plates[i], [a, b] = s.part ?? [0, plate.width];
      if (i && !s.join) seam(ctx, plate, a, s.at, top); else ctx.drawImage(plate, a, 0, b - a, SCENE_H, s.at, top, b - a, SCENE_H);
      if (i && !s.join) ctx.drawImage(plate, a + SEAM, 0, b - a - SEAM, SCENE_H, s.at + SEAM, top, b - a - SEAM, SCENE_H);
    });
    // Above and below, the place goes on. A room's boards and tiles run on towards us; a street's stones and its
    // upper floors come once more, there and back.
    const row = (from: number, to: number) => ctx.drawImage(out, 0, from, w, 1, 0, to, w, 1);
    const wave = (j: number, n: number) => { const k = j % (2 * n); return k < n ? k : 2 * n - 1 - k; };
    const run = (from: number, to: number) => slabs.forEach((s, i) => {
      // The row one repeat further away, wider by how much nearer this one is, round the point where all lines meet.
      const width = plates[i].width, [a, b] = s.part ?? [0, width], eye = top + EYE, k = (from - eye) / (to - eye), mid = width / 2;
      const x = s.at - a + mid + (a - mid) * k;
      ctx.drawImage(out, x, from, (b - a) * k, 1, s.at, to, b - a, 1);
    });
    const flat = o.run === undefined, step = o.run ?? 0;
    for (let j = 0; j < top; j++) { const y = top - 1 - j; if (flat || o.sky) row(top + wave(j, o.sky ?? 20), y); else run(top, y); }
    for (let j = 0; top + SCENE_H + j < h; j++) { const y = top + SCENE_H + j; if (flat) row(top + SCENE_H - 1 - wave(j, 24), y); else run(y - step, y); }
    // Past the ends: the edge goes on into the shadow (very wide screens only).
    const x0 = Math.max(0, slabs[0].at), last = slabs[slabs.length - 1], x1 = Math.min(w, last.at + (last.part ? last.part[1] - last.part[0] : plates[plates.length - 1].width));
    if (x0 > 0) ctx.drawImage(out, x0, 0, 1, h, 0, 0, x0, h);
    if (x1 < w) ctx.drawImage(out, x1 - 1, 0, 1, h, x1, 0, w - x1, h);
    // Nearer to us it gets darker, in steps: nobody stands there, and the eye stays on the people.
    ctx.fillStyle = '#0c0818';
    for (let y = top + SCENE_H, n = 0; y < h; y += 7, n++) { ctx.globalAlpha = Math.min(o.dark ?? 0.6, 0.1 + n * 0.1); ctx.fillRect(0, y, w, 7); }
    ctx.globalAlpha = 1;
    for (const p of o.props ?? []) await put(ctx, p);
    return out;
  } } };
}

/** Only the kept things, on nothing: for a layer in front of something drawn live (a window's frame over its view). */
export function kept(key: string, w: number, h: number, props: Prop[]): LayerDef {
  return { id: 'kept', p: 1, make: { key, draw: async () => { const [out, ctx] = makeCanvas(w, h); for (const p of props) await put(ctx, p); return out; } } };
}

async function put(ctx: CanvasRenderingContext2D, p: Prop): Promise<void> {
  const img = new Image();
  img.src = p.src;
  await img.decode();
  const [x, y, w, h] = p.box;
  for (let j = 0; j < h; j++) { const t = p.trim?.(y + j) ?? 0; ctx.drawImage(img, x + t, y + j, w - 2 * t, 1, x + t, y + j, w - 2 * t, 1); }
}

/** A slab's place, with what it paints out painted out. */
async function placed(s: Slab, light: SceneTime): Promise<HTMLCanvasElement> {
  const plate = await placePlate(await spec(s, light));
  for (const w of s.wipe ?? []) plate.getContext('2d')!.drawImage(plate, w.from, w.y[0], 1, w.y[1] - w.y[0], w.x[0], w.y[0], w.x[1] - w.x[0], w.y[1] - w.y[0]);
  if (s.paint) { const x = plate.getContext('2d')!; x.globalCompositeOperation = 'multiply'; x.fillStyle = s.paint; x.fillRect(0, 0, plate.width, 150); }
  if (s.flip) {
    const [c, x] = makeCanvas(plate.width, plate.height);
    x.scale(-1, 1); x.drawImage(plate, -plate.width, 0);
    return c;
  }
  return plate;
}

/** Where two places meet: their ground is dithered into each other, and a stone pillar stands in front of the two walls. */
function seam(ctx: CanvasRenderingContext2D, plate: HTMLCanvasElement, from: number, at: number, top: number): void {
  const [c, x] = makeCanvas(SEAM, SCENE_H);
  x.drawImage(plate, -from, 0);
  for (let i = 0; i < SEAM; i++) for (let j = PILLAR; j < SCENE_H; j++) if (!dither(i, j, (i + 1) / (SEAM - 2))) x.clearRect(i, j, 1, 1);
  ctx.drawImage(c, at, top);
  const px = at - 9, foot = top + PILLAR + 6, bar = (dx: number, y: number, w: number, h: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(px + dx, y, w, h); };
  bar(0, top, 18, foot - top, '#241a38'); bar(1, top, 16, foot - top - 1, '#a8909c'); bar(1, top, 4, foot - top - 1, '#cdb8b8'); bar(12, top, 5, foot - top - 1, '#7c6680');
  for (let y = top + 12, n = 0; y < foot - 18; y += 14, n++) { bar(1, y, 16, 1, '#5c4866'); bar(n % 2 ? 6 : 10, y - 13, 1, 13, '#8f7888'); }
  bar(-3, foot - 14, 24, 15, '#241a38'); bar(-2, foot - 13, 22, 12, '#b8a0a4'); bar(-2, foot - 13, 22, 2, '#e0ccc4'); bar(14, foot - 11, 6, 10, '#7c6680');
}

/** A location by its id, or a home by its number: empty but for what is built in, except the first one (its mattress). */
async function spec({ place, look }: Slab, light: SceneTime): Promise<PlaceSpec> {
  if (typeof place === 'string') return { kind: 'location', id: place, light, crowd: false };
  const api = await loadScene(), bed = place === 0;
  return { kind: 'home', home: place, light, furniture: Object.fromEntries((homeSlots(api, place) as unknown as { id: string; v: string }[]).filter((s) => bed && s.id === 'bed').map((s) => [s.id, { v: s.v }])), ...(look ? { look } : {}) };
}

/**
 * The harbour as you see it from the water (the opening's yacht, ADR-104): the waterfront's own sky, bridge,
 * lighthouse and city, without the railing, its last row on `horizon`, and its water going on below. The town
 * beyond the lighthouse and the lamp is the same city again, turned round.
 */
export function bay(w: number, h: number, horizon: number, light: SceneTime, p: number, spill?: LayerDef['draw']): LayerDef {
  const FOOT = 92, FROM = 66, TO = 360, CITY = 262;
  return { id: 'bay', p, draw: spill, make: { key: `bay ${w} ${horizon} ${light}`, draw: async () => {
    // What stands on the railing goes: the gull and the telescope. So does the lighthouse's beam (it would stop at the top).
    const plate = await placed({ at: 0, place: 'waterfront', wipe: [{ x: [246, 274], y: [82, 93], from: 243 }, { x: [284, 340], y: [82, 93], from: 282 }] }, light);
    const px = plate.getContext('2d')!, night = px.getImageData(272, 0, 60, 29).data;
    const starless = Array.from({ length: 60 }, (_, x) => x).sort((a, b) => most(a) - most(b))[0];
    function most(x: number): number { let m = 0; for (let y = 0; y < 29; y++) m = Math.max(m, night[(y * 60 + x) * 4]); return m; }
    px.drawImage(plate, 272 + starless, 0, 1, 29, 91, 0, 184, 29);
    const [out, ctx] = makeCanvas(w, h), top = horizon - FOOT, left = Math.round(w / 2 - (TO - FROM) / 2), n = TO - CITY;
    ctx.drawImage(plate, FROM, 0, TO - FROM, FOOT, left, top, TO - FROM, FOOT);
    const city = (x: number, turned: boolean) => { ctx.save(); if (turned) { ctx.translate(x + n, 0); ctx.scale(-1, 1); x = 0; } ctx.drawImage(plate, CITY, 0, n, FOOT, x, top, n, FOOT); ctx.restore(); };
    for (let i = 0; left + TO - FROM + i * n < w; i++) city(left + TO - FROM + i * n, i % 2 === 0);
    for (let i = 0; left - i * n > 0; i++) city(left - (i + 1) * n, i % 2 === 1);
    // The night goes on above, with a few stars, and the water below, there and back.
    const row = (from: number, to: number) => ctx.drawImage(out, 0, from, w, 1, 0, to, w, 1);
    const [r, g, b] = ctx.getImageData(left + 200, top, 1, 1).data;
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`; ctx.fillRect(0, 0, w, top);
    ctx.fillStyle = '#c9d2ff';
    for (let i = 0; i < (w * top) / 700; i++) ctx.fillRect(Math.floor(hash(i, 5) * w), Math.floor(hash(i, 6) * top), 1, 1);
    for (let y = horizon, j = 0; y < h; y++, j++) row(horizon - 1 - (j % 10 < 5 ? j % 5 : 4 - (j % 5)), y);
    return out;
  } } };
}
