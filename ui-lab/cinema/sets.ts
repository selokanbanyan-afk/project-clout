// ─────────────────────────────────────────────────────────────
// THE COLD OPEN'S SETS, painted in code as pixel art (no image files):
//   sea    the Clout Nine out on the water, fireworks over it
//   deck   the party on deck: string lights, LED wall, a dancing crowd,
//          Royale, the ring light and its cable
//   fall   the yacht's side, top to water (the camera falls with you)
//   under  under the water, the party's lights wobbling above
//   dawn   soft morning light behind the phone
//   dock   the harbour at 3 a.m.: fog, lamps, boats, wet planks; Brian
// People are 1:1 rig drawings (about 170 pixels tall); sets are sized
// around them. Colours are the story's own night palette (they move to
// tokens.css on install). Safe to edit: change a colour or a position and
// reload.
// ─────────────────────────────────────────────────────────────

import type { RigCharacter } from '../../src/character/characterAssets';
import { lookFromV06, rigCharacter } from '../../src/data/character';
import { findPerson, personCharacter } from '../../src/data/people';
import type { SetDef } from './cinema';
import { Puppet } from './puppet';
import { disc, ditherGradient, glow, line, makeCanvas, mix, poly, rect, ring, rng, sag, type Ctx } from './pixel';

// ── The people ──

/** Royale: a look from the Neon rig, "glamorous, a little too much" (plan, open decision 4). */
const ROYALE_LOOK = {
  body: 'female', tone: 3,
  face: { lash: 'flick', iris: 'amber', brow: 'arched', brow_color: 'honey', lips: 'red', blush: true, freckles: false, beard: null, makeup: { liner: 'wing' } },
  hair: { style: 'voluminous_waves', color: 'platinum' },
  wardrobe: ['gown_emerald_ball', 'necklace_pearls', 'earrings_gold_hoops', 'gloves_lace_white', 'rings_gold', 'watch_gold_bracelet', 'heels_strappy_black'],
};
export const ROYALE = { ...rigCharacter(lookFromV06(ROYALE_LOOK), ROYALE_LOOK.wardrobe), dressed: true } as RigCharacter;
export const BRIAN = personCharacter(findPerson('brian')!) as RigCharacter;
const CROWD_IDS = ['lena', 'rio', 'theo', 'kofi', 'kiki', 'dae', 'ivy', 'marcus', 'nova'];
const CROWD_X = [140, 280, 410, 540, 660, 1010, 1130, 1250, 1370];
const crowdOf = (id: string) => personCharacter(findPerson(id)!) as RigCharacter;

// ── The palette ──

const C = {
  night0: '#04061a', night1: '#0f1440', night2: '#2a2266', dusk: '#6a3a7c', haze: '#b0557a',
  star: '#e9ecff', moon: '#f3ead0', moonShade: '#cfc3a2',
  sea0: '#141a4a', sea1: '#070b24', seaHi: '#5a6cc8',
  hull: '#eef1f8', hullShade: '#a9b1cc', hullDark: '#2a2f55', glass: '#18204a',
  warm: '#ffd27a', warm2: '#ffb347', pink: '#ff5fb2', cyan: '#62e6ff', lime: '#c6ff6b',
  teak: '#8a5a3a', teak2: '#74492e', teakHi: '#b07a52', seam: '#4a2c1c',
  rail: '#dfe5f2', railShade: '#8e98b8',
  crowd: '#140f2e',
  champagne: '#ffe39a', foam: '#fff6da',
  water0: '#0d5a7a', water1: '#053049', water2: '#021625', ray: '#8fe8ff',
  fog: '#9fb3c8', plank: '#3b3242', plank2: '#2f2836', plankHi: '#5c5068', lamp: '#ffcf7a',
  city: '#0b0f26', cityWin: '#ffd88a',
};

// ── Small sprites ──

/** A sprite from rows of characters: each character is a colour from the key; space is empty. */
function sprite(rows: string[], key: Record<string, string>): HTMLCanvasElement {
  const [c, x] = makeCanvas(rows[0].length, rows.length);
  rows.forEach((r, y) => [...r].forEach((ch, i) => { if (key[ch]) { x.fillStyle = key[ch]; x.fillRect(i, y, 1, 1); } }));
  return c;
}
const GLASS = sprite([
  'w#####w',
  '#ccccc#',
  ' #ccc# ',
  '  ###  ',
  '   #   ',
  '   #   ',
  '   #   ',
  '  ###  ',
], { '#': '#dfe8ff', w: '#ffffff', c: C.champagne });
const SHOE = sprite([
  '        ######          ',
  '      ##hhhhhh##        ',
  '     #hhkkkkkkkh##      ',
  '#####kkkkkkkkkkkkk###   ',
  '#kkkkkkkkkkkkkkkkkkkk## ',
  '#kkkkkkkkkkkkkkkkkkkkkk#',
  '#ssssssssssssssssssssss#',
  ' ###################### ',
], { '#': '#05050a', k: '#151522', h: '#4a4a66', s: '#2a2a3a' });

/** The waiter's tray: a pyramid of ten glasses on a silver tray (drawn on the screen, not in the set). */
const TRAY = (() => {
  const [c, x] = makeCanvas(64, 44);
  const rows = [4, 3, 2, 1];
  rows.forEach((n, r) => { for (let i = 0; i < n; i++) x.drawImage(GLASS, 32 - n * 4 + i * 8 + 1 - 3, 34 - r * 8 - 8 + 2); });
  // The tray.
  for (let i = 0; i < 6; i++) { x.fillStyle = i < 2 ? '#f4f6ff' : i < 4 ? '#b9c0d8' : '#6e7594'; x.fillRect(4 + Math.abs(2 - i), 36 + i, 56 - Math.abs(2 - i) * 2, 1); }
  return c;
})();

// ── Shared painters ──

function stars(ctx: Ctx, w: number, h: number, seed: number, n: number): void {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(r() * w), y = Math.floor(r() * h), big = r() < 0.08;
    rect(ctx, x, y, 1, 1, r() < 0.3 ? C.star : mix(C.star, C.night1, 0.5));
    if (big) { rect(ctx, x - 1, y, 3, 1, mix(C.star, C.night1, 0.4)); rect(ctx, x, y - 1, 1, 3, mix(C.star, C.night1, 0.4)); }
  }
}
function twinkles(ctx: Ctx, w: number, h: number, seed: number, t: number): void {
  const r = rng(seed);
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(r() * w), y = Math.floor(r() * h), ph = r() * 6;
    if (Math.sin(t * 2.2 + ph) > 0.7) { rect(ctx, x - 1, y, 3, 1, C.star); rect(ctx, x, y - 1, 1, 3, C.star); }
  }
}
function moon(ctx: Ctx, x: number, y: number, r: number): void {
  glow(ctx, x, y, r * 5, C.moon, 0.18);
  disc(ctx, x, y, r, C.moon);
  disc(ctx, x - r * 0.3, y - r * 0.2, Math.round(r * 0.22), C.moonShade);
  disc(ctx, x + r * 0.35, y + r * 0.3, Math.round(r * 0.15), C.moonShade);
  disc(ctx, x + r * 0.1, y - r * 0.5, Math.round(r * 0.1), C.moonShade);
}
function skyline(ctx: Ctx, x0: number, x1: number, base: number, seed: number, tall: number, color: string, win: string): void {
  const r = rng(seed);
  let x = x0;
  while (x < x1) {
    const bw = 14 + Math.floor(r() * 26), bh = 16 + Math.floor(r() * tall);
    rect(ctx, x, base - bh, bw, bh, color);
    if (r() < 0.3) rect(ctx, x + bw / 2 - 1, base - bh - 6, 2, 6, color);
    for (let wy = base - bh + 4; wy < base - 4; wy += 5) for (let wx = x + 3; wx < x + bw - 3; wx += 4) if (r() < 0.22) rect(ctx, wx, wy, 2, 2, win);
    x += bw + Math.floor(r() * 4);
  }
}
/** Shimmer on dark water: short light dashes that slide and blink. */
function shimmer(ctx: Ctx, x0: number, x1: number, y0: number, y1: number, t: number, seed: number, color: string, n = 90): void {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const y = Math.floor(y0 + Math.pow(r(), 1.4) * (y1 - y0)), depth = (y - y0) / (y1 - y0 + 1);
    const len = 3 + Math.floor(depth * 12 * r()), ph = r() * 7, speed = 4 + r() * 6;
    const x = x0 + ((r() * (x1 - x0) + t * speed) % (x1 - x0));
    if (Math.sin(t * 1.7 + ph) > -0.2) rect(ctx, x, y, len, 1, color);
  }
}
/** A column of light reflected in water (a lamp, a window), broken into wobbling dashes. */
function reflection(ctx: Ctx, x: number, y0: number, y1: number, width: number, t: number, color: string): void {
  for (let y = y0; y < y1; y += 2) {
    const k = (y - y0) / (y1 - y0), w = Math.max(1, Math.round(width * (1 - k * 0.6) * (0.6 + 0.4 * Math.sin(y * 0.7 + t * 4))));
    if ((y + Math.floor(t * 8)) % 6 < 4) rect(ctx, x - w / 2 + Math.sin(y * 0.3 + t * 3) * 2, y, w, 1, color);
  }
}
/** A string of party bulbs between two points, swaying, twinkling. */
function bulbs(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, droop: number, n: number, t: number, sway: number, seed: number): void {
  const pts = sag(x0, y0, x1, y1, droop + Math.sin(t * 0.8 + seed) * sway, n);
  for (let i = 0; i + 1 < pts.length; i++) line(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#2b2440');
  const hues = [C.warm, C.pink, C.cyan, C.warm2, C.lime];
  pts.forEach(([x, y], i) => {
    if (i % 2) return;
    const c = hues[(i / 2 + seed) % hues.length], on = Math.sin(t * 3 + i * 1.3 + seed) > -0.6;
    if (on) glow(ctx, x, y + 2, 7, c, 0.35);
    rect(ctx, x - 1, y + 1, 3, 3, on ? c : mix(c, '#000000', 0.5));
  });
}
function fireworks(ctx: Ctx, t: number, spots: [number, number][], colors: string[]): void {
  const period = 2.4;
  spots.forEach(([x, y], i) => {
    const age = (t + i * 0.9) % period;
    if (age > 1.6) return;
    const r = 18 + age * 46, fade = 1 - age / 1.6, col = colors[(Math.floor((t + i * 0.9) / period) + i) % colors.length];
    if (age < 0.15) { glow(ctx, x, y, 40, col, 0.5); return; }
    for (let k = 0; k < 28; k++) {
      const a = (k / 28) * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r + age * age * 18;
      if (fade > 0.35 || k % 2) rect(ctx, px, py, fade > 0.6 ? 2 : 1, fade > 0.6 ? 2 : 1, col);
      if (fade > 0.5) rect(ctx, px - Math.cos(a) * 5, py - Math.sin(a) * 5, 1, 1, mix(col, '#ffffff', 0.4));
    }
  });
}
function planks(ctx: Ctx, x0: number, x1: number, y0: number, y1: number, a: string, b: string, hi: string, seam: string, seed: number): void {
  const r = rng(seed);
  for (let y = y0, row = 0; y < y1; y += 6, row++) {
    rect(ctx, x0, y, x1 - x0, 6, row % 2 ? a : b);
    rect(ctx, x0, y, x1 - x0, 1, hi);
    rect(ctx, x0, y + 5, x1 - x0, 1, seam);
    for (let x = x0 + Math.floor(r() * 80); x < x1; x += 60 + Math.floor(r() * 70)) rect(ctx, x, y, 1, 6, seam);
  }
}

// ── The yacht (seen from afar) ──

function paintYacht(ctx: Ctx, x: number, y: number): void {
  // x, y: the bow's waterline at the right; the yacht runs 360 px to the left.
  glow(ctx, x - 170, y - 40, 200, C.pink, 0.16);
  glow(ctx, x - 200, y - 30, 140, C.warm, 0.14);
  poly(ctx, [[x - 360, y - 22], [x - 8, y - 26], [x + 6, y - 40], [x - 40, y + 2], [x - 350, y + 2]], C.hull);
  poly(ctx, [[x - 355, y - 6], [x - 30, y - 6], [x - 40, y + 2], [x - 350, y + 2]], C.hullShade);
  rect(ctx, x - 352, y - 10, 320, 2, C.hullDark);
  poly(ctx, [[x - 300, y - 22], [x - 70, y - 22], [x - 92, y - 46], [x - 290, y - 46]], C.hull);
  poly(ctx, [[x - 260, y - 46], [x - 110, y - 46], [x - 128, y - 64], [x - 252, y - 64]], C.hull);
  poly(ctx, [[x - 230, y - 64], [x - 150, y - 64], [x - 160, y - 76], [x - 224, y - 76]], C.hull);
  rect(ctx, x - 290, y - 38, 196, 8, C.glass);
  rect(ctx, x - 250, y - 58, 130, 6, C.glass);
  rect(ctx, x - 220, y - 72, 60, 4, C.glass);
  rect(ctx, x - 192, y - 120, 3, 44, C.hullShade);
  rect(ctx, x - 200, y - 106, 18, 2, C.hullShade);
}
function drawYacht(ctx: Ctx, x: number, y: number, t: number): void {
  const r = rng(7);
  for (let wx = x - 288; wx < x - 96; wx += 6) if (r() < 0.7) rect(ctx, wx, y - 36, 4, 4, Math.sin(t * 2 + wx) > -0.8 ? C.warm : C.warm2);
  for (let wx = x - 248; wx < x - 122; wx += 6) if (r() < 0.6) rect(ctx, wx, y - 57, 4, 4, Math.sin(t * 3 + wx * 0.3) > 0 ? C.pink : C.cyan);
  for (let wx = x - 218; wx < x - 162; wx += 5) rect(ctx, wx, y - 71, 3, 2, C.warm);
  // The LED wall on the top deck, pulsing with the music.
  const beat = (Math.sin(t * Math.PI * 4) + 1) / 2;
  glow(ctx, x - 186, y - 86, 34, C.pink, 0.25 + beat * 0.25);
  rect(ctx, x - 206, y - 92, 40, 14, beat > 0.5 ? C.pink : '#c03a8a');
  for (let i = 0; i < 8; i++) rect(ctx, x - 204 + i * 5, y - 80 - Math.round((Math.sin(t * 9 + i) + 1) * 4), 3, 2, C.cyan);
  bulbs(ctx, x + 4, y - 38, x - 190, y - 120, 6, 18, t, 1, 1);
  bulbs(ctx, x - 190, y - 120, x - 355, y - 24, 8, 16, t, 1, 2);
  // A searchlight sweeping the sky.
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = C.warm;
  const a = Math.sin(t * 0.5) * 0.5 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(x - 192, y - 120); ctx.lineTo(x - 192 + Math.cos(a - 0.06) * 420, y - 120 + Math.sin(a - 0.06) * 420); ctx.lineTo(x - 192 + Math.cos(a + 0.06) * 420, y - 120 + Math.sin(a + 0.06) * 420); ctx.fill();
  ctx.restore();
}

// ── The sets ──

const W = 1400, H = 480;

const sea: SetDef = {
  id: 'sea', w: W, h: H, bg: C.sea1,
  layers: [
    { p: 0, paint: (x) => { ditherGradient(x, 0, 0, W, H, [[0, C.night0], [0.42, C.night1], [0.6, C.night2], [0.66, C.dusk], [0.7, C.haze], [1, C.sea1]], 6); stars(x, W, 280, 11, 260); moon(x, 1080, 110, 20); },
      draw: (x, e) => twinkles(x, W, 260, 12, e.t) },
    { p: 0.1, draw: (x, e) => { if (!e.still) fireworks(x, e.t, [[560, 120], [760, 90], [920, 140], [660, 70]], [C.pink, C.warm, C.cyan, C.lime]); } },
    { p: 0.25, paint: (x) => { skyline(x, 0, 460, 336, 3, 34, C.city, C.cityWin); skyline(x, 1180, W, 336, 4, 22, C.city, C.cityWin); } },
    { p: 0.7, paint: (x) => { ditherGradient(x, 0, 334, W, H - 334, [[0, C.sea0], [1, C.sea1]], 5); paintYacht(x, 990, 336); },
      draw: (x, e) => {
        shimmer(x, 0, W, 338, H, e.t, 5, C.seaHi, 150);
        reflection(x, 1080, 340, 470, 10, e.t, C.moon);
        for (const [rx, c] of [[760, C.warm], [820, C.pink], [880, C.warm], [930, C.cyan]] as const) reflection(x, rx, 340, 420, 5, e.t + rx, c);
        drawYacht(x, 990, 336, e.t);
      } },
  ],
};

const DECK_FLOOR = 440, DECK_H = 560;
const deck: SetDef = {
  id: 'deck', w: W, h: DECK_H, bg: C.night0,
  cast: () => {
    const out: Record<string, Puppet> = { royale: new Puppet(ROYALE, 880, DECK_FLOOR) };
    out.royale.set('vlog', 'hyped', -1);
    CROWD_IDS.forEach((id, i) => {
      const p = new Puppet(crowdOf(id), CROWD_X[i], 402); // nobody right behind Royale
      p.silhouette = C.crowd; p.frameMs = 110; p.set(i % 3 ? 'bopA' : 'cheer', 'happy', i % 2 ? 1 : -1);
      out[`c${i}`] = p;
    });
    return out;
  },
  layers: [
    { p: 0, paint: (x) => { ditherGradient(x, 0, 0, W, H, [[0, C.night0], [0.45, C.night1], [0.58, C.night2], [0.62, C.dusk], [1, C.sea1]], 6); stars(x, W, 240, 21, 200); } },
    { p: 0.15, paint: (x) => { rect(x, 0, 268, W, 2, C.haze); ditherGradient(x, 0, 270, W, 90, [[0, C.sea0], [1, C.sea1]], 4); skyline(x, 60, 520, 268, 8, 22, C.city, C.cityWin); } },
    { p: 0.3, draw: (x, e) => fireworks(x, e.t, [[300, 90], [1100, 70]], [C.warm, C.pink, C.cyan]) },
    { p: 0.45, draw: (x, e) => { bulbs(x, -20, 40, 700, 70, 40, 26, e.t, 4, 1); bulbs(x, 700, 70, 1420, 30, 46, 26, e.t, 5, 3); bulbs(x, -20, 120, 1420, 110, 60, 50, e.t, 3, 5); } },
    { p: 0.6, paint: (x) => {
        // The back rail, the LED wall on the mast, the bar.
        for (let px = 0; px < W; px += 40) { rect(x, px, 300, 4, 60, C.rail); rect(x, px + 3, 300, 1, 60, C.railShade); }
        rect(x, 0, 296, W, 5, C.rail); rect(x, 0, 300, W, 1, C.railShade);
        rect(x, 0, 322, W, 1, C.railShade); rect(x, 0, 340, W, 1, C.railShade);
        rect(x, 470, 150, 300, 150, '#0d0a1e'); rect(x, 476, 156, 288, 120, '#1a0f30');
        rect(x, 120, 330, 220, 40, C.hullShade); rect(x, 120, 326, 220, 6, C.hull);
      },
      draw: (x, e) => {
        // The LED wall: an equaliser and a scrolling heart.
        const beat = (Math.sin(e.t * Math.PI * 4) + 1) / 2;
        glow(x, 620, 220, 200, C.pink, 0.18 + beat * 0.18);
        for (let i = 0; i < 36; i++) {
          const h = 10 + Math.round((Math.sin(e.t * 7 + i * 0.6) + Math.sin(e.t * 3.1 + i) + 2) * 22);
          rect(x, 480 + i * 8, 274 - h, 6, h, i % 2 ? C.pink : C.cyan);
        }
        for (let i = 0; i < 6; i++) rect(x, 130 + i * 36, 318, 10, 8, Math.sin(e.t * 4 + i) > 0 ? C.warm : C.lime);
      } },
    { p: 0.75, cast: CROWD_IDS.map((_, i) => `c${i}`),
      draw: (x, e) => {
        // The crowd changes moves on the beat (the rig blends between them).
        const moves = ['bopA', 'cheer', 'clap', 'bopA', 'jump', 'fist_pump', 'bopA', 'heart_hands'];
        CROWD_IDS.forEach((_, i) => { const p = e.puppets[`c${i}`]; if (p && !e.still) p.set(moves[(Math.floor(e.t * 1.2) + i * 3) % moves.length]); });
        glow(x, 620, 380, 260, C.pink, 0.12);
      } },
    { p: 1, cast: ['royale'],
      paint: (x) => { planks(x, 0, W, DECK_FLOOR - 36, DECK_H, C.teak, C.teak2, C.teakHi, C.seam, 9); },
      draw: (x, e) => {
        // The ring light and its tripod, behind Royale.
        glow(x, 990, 250, 70, '#ffffff', 0.3);
        ring(x, 990, 250, 26, 5, '#ffffff'); ring(x, 990, 250, 27, 1, '#cfd8ff');
        rect(x, 988, 276, 3, 120, '#2a2a3a');
        line(x, 989, 396, 960, DECK_FLOOR, '#2a2a3a', 2); line(x, 989, 396, 1018, DECK_FLOOR, '#2a2a3a', 2); line(x, 989, 396, 990, DECK_FLOOR + 4, '#2a2a3a', 2);
        // The livestream cable across the floor.
        const pts = sag(990, DECK_FLOOR + 4, 520, DECK_FLOOR + 10, 6, 30);
        for (let i = 0; i + 1 < pts.length; i++) { line(x, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#0b0b12', 3); line(x, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#3d3d58', 1); }
        // The foot that finds the cable (the insert shot).
        if (e.fx.has('shoe')) {
          const k = Math.min(1, e.st / 1.1);
          const sx = 560 + k * 74, lift = k >= 1 ? Math.min(6, (e.st - 1.1) * 20) : Math.abs(Math.sin(k * Math.PI * 2)) * 3;
          // The waiter's trouser leg, then the shoe.
          rect(x, sx - 20, DECK_FLOOR - 150 - lift, 14, 146, '#0d0c16'); rect(x, sx - 20, DECK_FLOOR - 150 - lift, 3, 146, '#25243a');
          x.drawImage(SHOE, Math.round(sx - 24), Math.round(DECK_FLOOR + 6 - 8 - lift));
        }
        // Champagne glasses flying (slow motion).
        if (e.fx.has('spill')) {
          for (let i = 0; i < 16; i++) {
            const a = rng(40 + i), t = Math.max(0, e.st - a() * 0.12);
            const vx = 160 + a() * 240, vy = -260 - a() * 160, g = 520;
            const gx = 700 + vx * t, gy = 330 + vy * t + 0.5 * g * t * t;
            if (gy > DECK_FLOOR + 10) continue;
            x.save(); x.translate(Math.round(gx), Math.round(gy)); x.rotate((t * (6 + a() * 6) + i) % (Math.PI * 2)); x.drawImage(GLASS, -3, -4); x.restore();
            for (let d = 1; d < 5; d++) rect(x, gx - vx * 0.02 * d + Math.sin(i + d) * 3, gy - (vy + g * t) * 0.02 * d, 2, 2, d % 2 ? C.champagne : C.foam);
          }
          for (let i = 0; i < 40; i++) { const a = rng(90 + i), t = e.st; rect(x, 760 + a() * 200 + t * 60 * (a() - 0.3), 230 + a() * 80 + t * t * 200, 1, 2, C.champagne); }
        }
        // Soaked: champagne dripping, a puddle, fizz.
        if (e.fx.has('soaked')) {
          for (let i = 0; i < 26; i++) {
            const a = rng(200 + i), x0 = 850 + a() * 64, y0 = 260 + a() * 90, len = DECK_FLOOR - y0;
            const y = y0 + ((e.st * (50 + a() * 60) + a() * len) % len);
            rect(x, x0, y, 1, 2, a() < 0.5 ? C.champagne : C.foam);
          }
          disc(x, 880, DECK_FLOOR + 4, 4, C.champagne); rect(x, 830, DECK_FLOOR + 2, 110, 4, mix(C.champagne, C.teak, 0.4));
          for (let i = 0; i < 6; i++) { const a = rng(300 + i); if (Math.sin(e.t * 5 + i) > 0.3) rect(x, 840 + a() * 90, DECK_FLOOR + 1, 1, 1, '#ffffff'); }
        }
      } },
    { p: 1.4, draw: (x, e) => {
        // Foreground: out-of-focus lights and dancers passing close to the lens.
        const r = rng(77);
        for (let i = 0; i < 9; i++) { const bx = (r() * W + e.t * 14 * (r() - 0.5)) % W, by = 60 + r() * 300; glow(x, bx, by, 16 + r() * 16, [C.pink, C.warm, C.cyan][i % 3], 0.22); }
        if (e.fx.has('passers')) for (let i = 0; i < 2; i++) {
          const px = ((e.t * 140 + i * 700) % 1800) - 200;
          x.fillStyle = '#07050f';
          x.fillRect(Math.round(px), 150, 90, H - 150); x.fillRect(Math.round(px + 20), 110, 50, 50);
        }
      } },
  ],
};

const fall: SetDef = {
  id: 'fall', w: 720, h: 1300, bg: C.water2,
  layers: [
    { p: 0, paint: (x) => { ditherGradient(x, 0, 0, 720, 1300, [[0, C.night0], [0.3, C.night1], [0.85, C.night2], [1, C.sea1]], 6); stars(x, 720, 500, 31, 140); } },
    { p: 1, paint: (x) => {
        // The rail at the top, then the hull falling away to the water.
        poly(x, [[400, 330], [720, 330], [720, 1180], [430, 1180]], C.hull);
        poly(x, [[400, 330], [440, 330], [470, 1180], [430, 1180]], C.hullShade);
        rect(x, 400, 760, 320, 6, C.hullDark);
        for (let y = 420; y < 1120; y += 120) for (let px = 500; px < 720; px += 46) { disc(x, px + (y - 420) * 0.03, y, 7, C.hullDark); disc(x, px + (y - 420) * 0.03, y, 5, C.warm); }
        rect(x, 380, 270, 340, 6, C.rail); for (let px = 384; px < 720; px += 30) rect(x, px, 270, 4, 60, C.rail);
        rect(x, 380, 300, 340, 2, C.railShade);
        ditherGradient(x, 0, 1180, 720, 120, [[0, C.sea0], [1, C.sea1]], 4);
      },
      draw: (x, e) => {
        bulbs(x, 380, 240, 720, 200, 20, 14, e.t, 3, 2);
        glow(x, 560, 230, 160, C.pink, 0.2);
        shimmer(x, 0, 720, 1182, 1300, e.t, 8, C.seaHi, 60);
        if (e.fx.has('splash')) {
          const t = e.st;
          ring(x, 330, 1184, Math.round(10 + t * 120), 3, C.foam);
          for (let i = 0; i < 50; i++) {
            const a = rng(500 + i), ang = -Math.PI * (0.1 + a() * 0.8), v = 160 + a() * 260;
            const px = 330 + Math.cos(ang) * v * t, py = 1180 + Math.sin(ang) * v * t + 0.5 * 700 * t * t;
            if (py < 1190) rect(x, px, py, 2, 3, a() < 0.5 ? C.foam : '#bfe6ff');
          }
        }
      } },
  ],
};

const under: SetDef = {
  id: 'under', w: 720, h: 560, bg: C.water2,
  layers: [
    { p: 0, paint: (x) => ditherGradient(x, 0, 0, 720, 560, [[0, C.water0], [0.35, C.water1], [1, C.water2]], 6) },
    { p: 0.3, draw: (x, e) => {
        // The surface and the party's lights above it, wobbling.
        for (let px = 0; px < 720; px += 2) rect(x, px, 40 + Math.sin(px * 0.05 + e.t * 2) * 4, 2, 2, '#7fd8f0');
        for (const [lx, c] of [[200, C.pink], [300, C.warm], [420, C.cyan], [520, C.warm]] as const) glow(x, lx + Math.sin(e.t * 1.3 + lx) * 12, 30, 40, c, 0.35);
        // Light rays.
        x.save(); x.globalAlpha = 0.09; x.fillStyle = C.ray;
        for (let i = 0; i < 6; i++) { const rx = 80 + i * 110 + Math.sin(e.t * 0.6 + i) * 30; x.beginPath(); x.moveTo(rx, 40); x.lineTo(rx + 30, 40); x.lineTo(rx + 140, 560); x.lineTo(rx + 70, 560); x.fill(); }
        x.restore();
      } },
    { p: 1, draw: (x, e) => {
        for (let i = 0; i < 40; i++) {
          const a = rng(600 + i), speed = 30 + a() * 50, bx = 200 + a() * 320 + Math.sin(e.t * 2 + i) * 4, by = 560 - ((e.t * speed + a() * 560) % 560), r = 1 + Math.floor(a() * 3);
          ring(x, bx, by, r + 1, 1, '#bff3ff'); rect(x, bx - 1, by - 1, 1, 1, '#ffffff');
        }
      } },
    { p: 1.5, draw: (x, e) => { for (let i = 0; i < 8; i++) { const a = rng(700 + i), by = 560 - ((e.t * (60 + a() * 40) + a() * 560) % 560); ring(x, 100 + a() * 520, by, 4 + Math.floor(a() * 4), 1, '#d8fbff'); } } },
  ],
};

const dawn: SetDef = {
  id: 'dawn', w: 900, h: H, bg: '#d98a7a',
  layers: [
    { p: 0, paint: (x) => ditherGradient(x, 0, 0, 900, H, [[0, '#0a0d2a'], [0.55, '#2b2560'], [0.85, '#7a4a80'], [1, '#d98a7a']], 6) },
    { p: 0.6, draw: (x, e) => {
        x.save(); x.globalAlpha = 0.1; x.fillStyle = '#ffd9a8';
        x.beginPath(); x.moveTo(600, 0); x.lineTo(720, 0); x.lineTo(380, H); x.lineTo(200, H); x.fill(); x.restore();
        const r = rng(88);
        for (let i = 0; i < 16; i++) glow(x, (r() * 900 + e.t * (r() * 10 - 5)) % 900, r() * H, 20 + r() * 40, [C.pink, C.warm, C.cyan, '#ffd9a8'][i % 4], 0.14);
      } },
  ],
};

const DOCK_FLOOR = 440, DOCK_H = 560;
const dock: SetDef = {
  id: 'dock', w: W, h: DOCK_H, bg: C.night0,
  cast: () => { const b = new Puppet(BRIAN, 1280, DOCK_FLOOR); b.set('stand', 'calm', -1); return { brian: b }; },
  layers: [
    { p: 0, paint: (x) => { ditherGradient(x, 0, 0, W, H, [[0, C.night0], [0.4, C.night1], [0.6, '#24305a'], [0.68, '#55607e'], [1, C.sea1]], 6); stars(x, W, 200, 41, 120); moon(x, 300, 90, 14); } },
    { p: 0.2, paint: (x) => { skyline(x, 0, W, 300, 9, 60, '#121a36', C.cityWin); skyline(x, 100, 1300, 300, 10, 30, '#0c1128', C.cityWin); },
      draw: (x, e) => { if (Math.sin(e.t * 2) > 0.6) glow(x, 1240, 220, 24, '#fff3c4', 0.7); rect(x, 1236, 220, 6, 80, '#121a36'); } },
    { p: 0.4, paint: (x) => ditherGradient(x, 0, 300, W, 90, [[0, '#1b2550'], [1, C.sea1]], 4),
      draw: (x, e) => { shimmer(x, 0, W, 302, 390, e.t, 13, '#6f84c8', 120); for (const lx of [300, 800, 1300]) reflection(x, lx, 304, 388, 8, e.t + lx, C.lamp); } },
    { p: 0.55, draw: (x, e) => {
        // Boats at their moorings, bobbing.
        for (const [bx, w, seed] of [[180, 120, 1], [640, 90, 2], [1060, 150, 3]] as const) {
          const bob = Math.round(Math.sin(e.t * 1.2 + seed) * 2), y = 352 + bob;
          poly(x, [[bx, y - 14], [bx + w, y - 16], [bx + w - 12, y], [bx + 10, y]], '#c9cfdf');
          rect(x, bx + 10, y - 4, w - 22, 4, '#5a6280');
          rect(x, bx + w * 0.3, y - 30, w * 0.36, 16, '#aeb6cc'); rect(x, bx + w * 0.34, y - 26, w * 0.28, 5, '#1b2142');
          rect(x, bx + w * 0.5, y - 80, 2, 50, '#8890a8');
          if (seed === 2) rect(x, bx + w * 0.36, y - 25, 4, 3, C.warm);
        }
      } },
    { p: 0.85, paint: (x) => { for (let px = 20; px < W; px += 160) { rect(x, px, 360, 10, 80, '#2a2230'); rect(x, px, 360, 10, 3, '#4a3e52'); } line(x, 0, 380, W, 384, '#3a3040', 2); } },
    { p: 1, cast: ['brian'],
      paint: (x) => {
        planks(x, 0, W, DOCK_FLOOR - 30, DOCK_H, C.plank, C.plank2, C.plankHi, '#1c1722', 14);
        for (const lx of [300, 800, 1300]) { rect(x, lx - 2, 230, 5, DOCK_FLOOR - 230, '#1a1620'); rect(x, lx - 10, 224, 21, 8, '#1a1620'); rect(x, lx - 6, 232, 13, 4, C.lamp); }
        // Puddles that catch the lamps.
        for (const [px, w] of [[420, 90], [760, 60], [1100, 120]]) rect(x, px, DOCK_FLOOR + 14, w, 3, '#6a6480');
      },
      draw: (x, e) => {
        for (const lx of [300, 800, 1300]) {
          const on = Math.sin(e.t * 13 + lx) > -0.95 || lx !== 800;
          if (!on) continue;
          x.save(); x.globalAlpha = 0.13; x.fillStyle = C.lamp;
          x.beginPath(); x.moveTo(lx - 8, 236); x.lineTo(lx + 8, 236); x.lineTo(lx + 80, DOCK_FLOOR + 30); x.lineTo(lx - 80, DOCK_FLOOR + 30); x.fill(); x.restore();
          glow(x, lx, 234, 30, C.lamp, 0.5);
          rect(x, lx - 30, DOCK_FLOOR + 15, 60, 1, mix(C.lamp, C.plank, 0.5));
        }
      } },
    { p: 1.3, draw: (x, e) => {
        // Fog drifting low, and a piling right by the lens.
        x.save();
        for (let i = 0; i < 5; i++) { x.globalAlpha = 0.07; x.fillStyle = C.fog; const fx = ((e.t * (8 + i * 3) + i * 400) % (W + 600)) - 300; x.fillRect(Math.round(fx), 330 + i * 22, 520, 14 + i * 3); }
        x.restore();
        rect(x, 90, 200, 34, H - 200, '#0b0910'); rect(x, 90, 200, 34, 4, '#26202c');
      } },
  ],
};

export const SETS: Record<string, SetDef> = { sea, deck, fall, under, dawn, dock };

/** The waiter's view: the tray of glasses, bobbing with each step. */
export function trayOverlay(close: boolean) {
  return (ctx: Ctx, w: number, h: number, e: { t: number; still: boolean }) => {
    const s = Math.max(2, Math.round(h / (close ? 150 : 190)));
    const step = e.still ? 0 : e.t * Math.PI * 2 * 1.4;
    const bx = Math.round(w / 2 - (TRAY.width * s) / 2 + Math.sin(step / 2) * 3 * s);
    const by = Math.round(h * 0.7 - TRAY.height * s + Math.abs(Math.sin(step)) * 2 * s); // just above the text panel
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(TRAY, bx, by, TRAY.width * s, TRAY.height * s);
  };
}
