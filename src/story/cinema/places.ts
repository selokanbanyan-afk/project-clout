// ─────────────────────────────────────────────────────────────
// THE OTHER PLACES of the cold open: the still pictures from
// art/sets.px.js, plus what moves in them. Everything that moves is
// worked out from the time alone (no stored state), so any moment can
// be drawn exactly the same way again.
//   sea    fireworks over the Clout Nine, lit windows, the LED wall, tiny dancers
//   fall   the hull's side and the water's surface (the splash is in cards.ts)
//   under  light shafts and bubbles
//   dawn   water shimmer and gulls
//   dock   lamps and their light, fog, water glints
// Safe to edit: positions, colours, timings.
// ─────────────────────────────────────────────────────────────

import type { SceneTime } from '../../world/scene';
import { backdrop, bay } from './moments/backdrops';
import { dither, drawGlow, hash, makeCanvas, rng, type Ctx, type Env, type LayerDef, type SetDef } from './engine';

const art = (set: string, layer: string) => new URL(`./art/out/scenes/${set}/${layer}.png`, import.meta.url).href;
const FIRE = ['#ff5fb2', '#62e6ff', '#ffd27a', '#c6ff6b', '#ffffff'];

/** Glints on dark water: short lines that blink on and off. */
function glints(seed: number, n: number, x0: number, x1: number, y0: number, y1: number, cols: string[]) {
  const r = rng(seed);
  const g = Array.from({ length: n }, () => [x0 + Math.floor(r() * (x1 - x0)), y0 + Math.floor(Math.pow(r(), 1.5) * (y1 - y0)), 2 + Math.floor(r() * 5)]);
  return (ctx: Ctx, e: Env) => g.forEach(([x, y, w], i) => {
    if (hash(i, seed, Math.floor(e.T / 240)) < 0.45) { ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x, y, w, 1); }
  });
}

// ── SEA: the Clout Nine at anchor ──
export const SEA_YACHT = { x: 560, y: 222 };
function drawYachtLife(ctx: Ctx, e: Env): void {
  const { x: X, y: Y } = SEA_YACHT;
  // Fireworks from the top deck: a trail up, a burst, sparks falling and dimming.
  for (let i = 0; i < 9; i++) {
    const t0 = 300 + i * 1250, age = (e.T - t0) / 1000;
    if (age < 0 || age > 2.1) continue;
    const ox = X + 140 + Math.floor(hash(i, 1) * 220) - 80, top = 30 + Math.floor(hash(i, 2) * 60), c = FIRE[i % FIRE.length];
    if (age < 0.45) { const k = age / 0.45, y = Math.round(Y - 84 - (Y - 84 - top) * (1 - (1 - k) * (1 - k))); ctx.fillStyle = '#fff4d0'; ctx.fillRect(ox, y, 1, 2); ctx.fillStyle = c; ctx.fillRect(ox, y + 2, 1, 2); continue; }
    const t = age - 0.45, fade = 1 - t / 1.65;
    if (t < 0.12) drawGlow(ctx, ox, top, 16, c, 0.6);
    for (let p = 0; p < 26; p++) {
      const a = (p / 26) * Math.PI * 2 + hash(i, p) * 0.2, v = 34 + hash(p, i, 3) * 18;
      const px = Math.round(ox + Math.cos(a) * v * t), py = Math.round(top + Math.sin(a) * v * t + 22 * t * t);
      if (!dither(px, py, fade + 0.15)) continue;
      ctx.fillStyle = t < 0.3 ? '#ffffff' : c; ctx.fillRect(px, py, 1, 1);
      if (t < 0.9) { ctx.fillStyle = c; ctx.fillRect(Math.round(ox + Math.cos(a) * v * (t - 0.08)), Math.round(top + Math.sin(a) * v * (t - 0.08) + 22 * (t - 0.08) ** 2), 1, 1); }
    }
  }
  // Lit windows, a few flickering as people pass them.
  const win = (x0: number, y0: number, w: number, h: number, seed: number) => {
    for (let x = x0; x < x0 + w; x += 4) {
      const lit = hash(x, seed, Math.floor(e.T / 700 + hash(x, seed) * 5)) > 0.12;
      ctx.fillStyle = lit ? (hash(x, seed) < 0.5 ? '#ffd27a' : '#ff9fd0') : '#3a2f58';
      ctx.fillRect(x, y0 + 1, 3, h - 2);
    }
  };
  win(X + 60, Y - 46, 196, 9, 1); win(X + 108, Y - 67, 120, 7, 2);
  // The LED wall: the same equaliser as on the deck, in small.
  const lx = X + 151, ly = Y - 103;
  ctx.fillStyle = '#130a28'; ctx.fillRect(lx, ly, 36, 18);
  for (let b = 0; b < 9; b++) {
    const lvl = Math.round(((Math.sin(e.S * 5.1 + b * 0.7) + 1) / 2) * 6 + 2);
    for (let s = 0; s < lvl; s++) { ctx.fillStyle = s > lvl - 2 ? '#ff5fb2' : s > 4 ? '#7f6ff0' : '#62e6ff'; ctx.fillRect(lx + 1 + b * 4, ly + 16 - s * 2, 3, 1); }
  }
  drawGlow(ctx, lx + 18, ly + 9, 26, '#ff5fb2', 0.25);
  // String lights along the top deck's rail.
  for (let x = X + 132, i = 0; x < X + 218; x += 3, i++) { ctx.fillStyle = hash(i, Math.floor(e.S * 3)) < 0.1 ? '#3a2c4c' : ['#ffd27a', '#ff5fb2', '#62e6ff'][i % 3]; ctx.fillRect(x, Y - 86 + Math.round(Math.sin(i * 0.5) * 1), 1, 1); }
  // Tiny dancers on the top deck: dark shapes, bobbing to the music.
  for (let i = 0; i < 11; i++) {
    const x = X + 136 + i * 7 + (i % 2), bob = Math.sin(e.S * 6 + i * 1.3) > 0.2 ? 1 : 0, arms = hash(i, Math.floor(e.S * 2.6)) < 0.35;
    ctx.fillStyle = '#1a1530';
    ctx.fillRect(x, Y - 90 - bob, 3, 6); ctx.fillRect(x, Y - 93 - bob, 3, 3);
    if (arms) { ctx.fillRect(x - 1, Y - 96 - bob, 1, 3); ctx.fillRect(x + 3, Y - 96 - bob, 1, 3); }
    ctx.fillStyle = '#ff5fb2'; ctx.fillRect(x + 2, Y - 92 - bob, 1, 2);
  }
  // The party's light on the water: wavering streaks under the yacht.
  for (let y = Y + 2; y < 300; y += 2) {
    const k = (y - Y) / 80;
    for (const [cx, c] of [[X + 170, '#ff5fb2'], [X + 120, '#ffd27a'], [X + 240, '#ffd27a']] as const) {
      const w = Math.max(1, Math.round((8 - k * 4) * (0.6 + hash(y, cx, Math.floor(e.T / 160)) * 0.8)));
      if (hash(y, cx) < 0.75 - k * 0.25) { ctx.fillStyle = c; ctx.fillRect(cx - (w >> 1) + Math.round(Math.sin(y * 0.4 + e.S * 3) * 2), y, w, 1); }
    }
  }
}

const offshore = bay(1200, 310, 198, 3, 0.3);
export const SEA: SetDef = {
  id: 'sea', w: 1200, h: 310, bg: '#0e0d2a', ref: { x: 600, y: 155 }, walls: true,
  layers: [
    { id: 'sky', p: 0.05, src: art('sea', 'sky'), spare: offshore.make!.key },
    { id: 'shore', p: 0.3, src: art('sea', 'shore'), spare: offshore.make!.key },
    offshore,
    { id: 'water', p: 1, src: art('sea', 'water'), draw: glints(4, 70, 0, 1200, 198, 310, ['#7f8fd8', '#3a4c96', '#ff9f5a']) },
    { id: 'yacht', p: 1, src: art('sea', 'yacht'), draw: drawYachtLife },
  ],
};

// ── FALL: the hull's side, down to the water ──
export const WATERLINE = 900;
/** The surface, drawn over whatever is at the waterline: a lit edge that moves, then dark water. */
function drawSurface(ctx: Ctx, e: Env): void {
  ctx.fillStyle = '#0b1236'; ctx.fillRect(-480, WATERLINE, 1440, 100);
  for (let x = -480; x < 960; x++) {
    const y = WATERLINE + Math.round(Math.sin(x * 0.09 + e.S * 2.2) * 1.5);
    ctx.fillStyle = '#3a4c96'; ctx.fillRect(x, y, 1, 3);
    ctx.fillStyle = '#7f8fd8'; if (hash(x, Math.floor(e.T / 200)) < 0.4) ctx.fillRect(x, y, 1, 1);
  }
  // The hull's reflection: broken bands of its lit portholes.
  for (let y = WATERLINE + 6; y < WATERLINE + 100; y += 3) for (let x = 290; x < 480; x += 50) {
    if (hash(x, y, Math.floor(e.T / 180)) < 0.55) { ctx.fillStyle = '#ffd27a'; ctx.fillRect(x - 3 + Math.round(Math.sin(y + e.S * 4) * 2), y, 6, 1); }
  }
}
export function makeFall(): { set: SetDef; front: LayerDef } {
  const front: LayerDef = { id: 'front', p: 1 };
  return {
    front,
    set: {
      id: 'fall', w: 480, h: 1000, bg: '#0e0d2a', ref: { x: 240, y: 500 },
      layers: [
        { id: 'sky', p: 0.6, src: art('hull', 'sky'), mirror: true },
        { id: 'side', p: 1, src: art('hull', 'side'), mirror: true },
        front,
        { id: 'surface', p: 1, draw: drawSurface },
      ],
    },
  };
}

// ── UNDER: below the surface ──
export function makeUnder(): { set: SetDef; front: LayerDef } {
  const front: LayerDef = { id: 'front', p: 1 };
  // Light shafts from the surface, drawn once, then swayed: dithered, slanting.
  const shafts = [0, 1, 2, 3, 4].map((i) => {
    const w = 34 + (i % 3) * 14, [c, x] = makeCanvas(w + 90, 400);
    x.fillStyle = '#7fd8f0';
    for (let y = 32; y < 400; y++) {
      const k = (1 - (y - 32) / 368) * 0.16, sx = Math.round((y - 32) * 0.22);
      for (let j = 0; j < w; j++) if (dither(j + sx + i * 3, y, k * (1 - Math.abs(j - w / 2) / (w / 2)))) x.fillRect(sx + j, y, 1, 1);
    }
    return c;
  });
  const rays = (ctx: Ctx, e: Env) => shafts.forEach((c, i) => ctx.drawImage(c, 20 + i * 130 + Math.round(Math.sin(e.S * 0.7 + i * 2) * 14), 0));
  return {
    front,
    set: {
      id: 'under', w: 600, h: 400, bg: '#031828', ref: { x: 300, y: 200 },
      layers: [
        { id: 'water', p: 0.3, src: art('under', 'water'), mirror: true },
        { id: 'rays', p: 0.5, draw: rays },
        { id: 'deep', p: 0.7, src: art('under', 'deep'), mirror: true },
        front,
      ],
    },
  };
}
/** Bubbles rising from a point (and a few drifting everywhere), worked out from time alone. */
export function drawBubbles(ctx: Ctx, S: number, from: () => [number, number], since: number): void {
  const [bx, by] = from();
  for (let i = 0; i < 40; i++) {
    const born = since + i * 0.11, age = S - born;
    if (age < 0) continue;
    const y = Math.round(by - age * (40 + hash(i, 3) * 30)), x = Math.round(bx + (hash(i, 1) - 0.5) * 16 + Math.sin(age * 5 + i) * 2);
    if (y < 30) continue;
    const big = hash(i, 2) < 0.3;
    ctx.fillStyle = '#bff2ff'; ctx.fillRect(x, y, big ? 2 : 1, big ? 2 : 1);
    if (big) { ctx.fillStyle = '#5fb8d8'; ctx.fillRect(x + 1, y + 1, 1, 1); }
  }
  for (let i = 0; i < 30; i++) {
    const y = Math.round(400 - ((S * (12 + hash(i, 7) * 10) + hash(i, 8) * 400) % 370)), x = Math.round(hash(i, 9) * 600 + Math.sin(S + i) * 3);
    ctx.fillStyle = '#5fb8d8'; ctx.fillRect(x, y, 1, 1);
  }
}

// ── The harbour in both is the game's own waterfront (ADR-104), the place the player can post from later.
//    The painted sets only stand in if it can't be drawn (`spare`). Mirrored at both ends, so a wide screen sees the quay go on.
const harbour = (w: number, light: SceneTime) => backdrop(`waterfront ${w}`, w, 310, light, [
  { at: w / 2 - 660, place: 'waterfront', flip: true }, { at: w / 2 - 220, place: 'waterfront', join: true }, { at: w / 2 + 220, place: 'waterfront', flip: true, join: true },
], { sky: 2, run: 30 });
const morning = harbour(900, 0), night = harbour(1000, 3);

// ── DAWN: the harbour at sunrise ──
export const DAWN: SetDef = {
  id: 'dawn', w: 900, h: 310, bg: '#241c44', ref: { x: 450, y: 155 }, walls: true,
  layers: [
    { id: 'sky', p: 0.05, src: art('dawn', 'sky'), spare: morning.make!.key },
    { id: 'city', p: 0.3, src: art('dawn', 'city'), spare: morning.make!.key },
    { id: 'water', p: 1, src: art('dawn', 'water'), spare: morning.make!.key },
    morning,
    { id: 'gulls', p: 0.15, draw: (ctx, e) => {
      for (let i = 0; i < 4; i++) {
        const x = Math.round(((e.S * (14 + i * 4) + i * 230) % 1000) - 50), y = 60 + i * 22 + Math.round(Math.sin(e.S * 0.8 + i) * 4), up = Math.sin(e.S * 7 + i * 2) > 0;
        ctx.fillStyle = '#3a2a5c';
        ctx.fillRect(x, y, 1, 1); ctx.fillRect(x - 1, y - (up ? 1 : 0), 1, 1); ctx.fillRect(x + 1, y - (up ? 1 : 0), 1, 1); ctx.fillRect(x - 2, y - (up ? 2 : 0), 1, 1); ctx.fillRect(x + 2, y - (up ? 2 : 0), 1, 1);
      }
    } },
  ],
};

// ── DOCK: the harbour at 3 a.m. ──
export function makeDock(): { set: SetDef; people: LayerDef } {
  const people: LayerDef = { id: 'people', p: 1 };
  // Low fog in three thin dithered bands, drawn once, drifting (each band wraps round).
  const bands = [0, 1, 2].map((b) => {
    const [c, x] = makeCanvas(1000, 14);
    x.fillStyle = '#8f8ccc';
    for (let y = 0; y < 14; y++) for (let i = 0; i < 1000; i++) {
      const k = 0.07 * (1 - Math.abs(y - 7) / 7) * (0.6 + 0.4 * Math.sin(i * ((2 * Math.PI * 3) / 1000) + b));
      if (dither(i, y, k)) x.fillRect(i, y, 1, 1);
    }
    return c;
  });
  const fog = (ctx: Ctx, e: Env) => bands.forEach((c, b) => {
    const off = Math.round(e.S * (6 + b * 3)) % 1000;
    ctx.drawImage(c, off, 150 + b * 34); ctx.drawImage(c, off - 1000, 150 + b * 34);
  });
  return {
    people,
    set: {
      id: 'dock', w: 1000, h: 310, bg: '#0e0d2a', ref: { x: 500, y: 155 }, walls: true,
      layers: [
        { id: 'sky', p: 0.05, src: art('dock', 'sky'), spare: night.make!.key },
        { id: 'city', p: 0.3, src: art('dock', 'city'), spare: night.make!.key },
        { id: 'water', p: 0.6, src: art('dock', 'water'), spare: night.make!.key },
        { id: 'boats', p: 0.7, src: art('dock', 'boats'), spare: night.make!.key },
        { id: 'dock', p: 1, src: art('dock', 'dock'), spare: night.make!.key },
        night,
        people,
        { id: 'fog', p: 1.15, draw: fog },
      ],
    },
  };
}
