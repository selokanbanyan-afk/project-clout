// ─────────────────────────────────────────────────────────────
// MORE CUTS (ADR-113): shapes the rig has no piece for, described in
// its own terms and added next to its own (the bundle is not edited).
//   CUTS   one-pieces: shorter, wider, cargo … overalls and pinafores
//   patterns on socks and tights (the rig draws them plain), and stars and hearts all over
// Sold in data/moreClothes.ts as 'dress.<cut>'.
// ─────────────────────────────────────────────────────────────

import type { NeonCharacter, NeonImage } from './neon/ct-rig.bundle';
import { BIB_CUTS, type VestCut } from '../data/clothingCuts';
import type { Cut } from './layering';

type Shape = { over?: 1; bib?: 1; top?: Record<string, unknown>; bottom: Record<string, unknown> };
const bib = (bottom: Record<string, unknown>): Shape => ({ over: 1, bib: 1, bottom });
/** r: how wide the leg is at the hip, knee and ankle. t: how far down it goes. skirt: the same for a skirt. */
export const CUTS: Record<(typeof BIB_CUTS)[number] | 'romper', Shape> = {
  short_overalls: bib({ r: [1.4, 2, 2], t: 0.34 }),
  frayed_overalls: bib({ r: [1, 1.3, 1.3], t: 0.22, fray: 1 }),
  wide_overalls: bib({ r: [1.2, 2.4, 3.8], t: 0.99, over: 1 }),
  cargo_overalls: bib({ r: [1.5, 2.2, 2.2], t: 0.97, pockets: 1, over: 1 }),
  cuffed_overalls: bib({ r: [1.4, 2, 1.2], t: 0.9, cuff: 1 }),
  flared_overalls: bib({ r: [0.6, 0.6, 3.8], t: 0.99, over: 1 }),
  pleated_pinafore: bib({ skirt: 0.26, flare: 5, pleats: 1 }),
  midi_pinafore: bib({ skirt: 0.58, flare: 3.4, folds: 1 }),
  tiered_pinafore: bib({ skirt: 0.9, flare: 6, tiers: 3 }),
  romper: { top: { end: 1.5, sleeve: 0.42, loose: 1, sw: 1.7, neck: 'collar', front: 'buttons', join: 1 }, bottom: { r: [1.3, 2, 2], t: 0.32, sash: 1 } },
};

/** Vests (ADR-114): added to the rig's outerwear, and drawn by it as a top over the top (character/layering.ts). */
export const VESTS: Record<VestCut, Cut> = {
  waistcoat: { vest: 1, end: 1.8, sleeve: 0, loose: 1.2, neck: 'vneck', front: 'buttons', pockets: 1 },
  sweater_vest: { vest: 1, end: 1.95, sleeve: 0, loose: 1.5, neck: 'vneck', cuff: 1, trim: 1 },
  cardigan_vest: { vest: 1, end: 2, sleeve: 0, loose: 1.5, neck: 'vneck', front: 'buttons', cuff: 1, trim: 1, pockets: 1 },
};

/** Does the pattern cover this pixel? `u` from the leg's left edge, `v` up from the lowest pixel. */
const PATTERNS: Record<string, (u: number, v: number) => boolean> = {
  checker: (u, v) => ((Math.floor(u / 3) + Math.floor(v / 3)) & 1) === 1,
  dots: (u, v) => { const row = Math.floor(v / 4); return v % 4 < 2 && (u + (row & 1) * 3) % 6 > 3; },
  argyle: (u, v) => Math.abs((u % 8) - 4) / 4 + Math.abs((v % 12) - 6) / 6 < 0.8,
  heart: (u, v) => grid(u, v, ['.X.', 'XXX', 'X.X']),
  star: (u, v) => grid(u, v, ['.X.', 'XXX', '.X.']),
  floral: (u, v) => grid(u, v, ['.X.', 'X.X', '.X.']),
  leopard: (u, v) => { const row = Math.floor(v / 4), a = (u + (row % 3) * 2) % 6, b = v % 4; return (b === 0 && (a === 1 || a === 2)) || (b === 1 && (a === 0 || a === 3)) || (b === 2 && a === 1); },
  tiedye: (u, v) => (v + Math.round(Math.sin(u * 0.9) * 1.6) + 20) % 6 < 3,
};
/** Small pictures spread over a one-piece, pants or a jacket, bottom row first. */
const SCATTER: Record<string, string[]> = { hearts: ['.X.', 'XXX', 'X.X'], stars: ['.X.', 'XXX', '.X.'] };
/** A 3 × 3 picture (bottom row first), one per 5 × 6 pixels, every other row moved over. */
function grid(u: number, v: number, art: string[]): boolean {
  const row = Math.floor(v / 6), a = (u + (row & 1) * 2) % 5, b = v % 6;
  return b < 3 && a > 0 && a < 4 && art[b][a - 1] === 'X';
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const light = (r: number, g: number, b: number) => r * 0.3 + g * 0.59 + b * 0.11;

type Painted = { id?: string; color2?: string; pattern?: string } | undefined;

/** Paints the patterns the rig doesn't know over a finished picture, keeping the light and shadow already there. */
export function paintPatterns(im: NeonImage, c: NeonCharacter): NeonImage {
  const item = (slot: string) => c[slot] as Painted;
  const socks = item('socks');
  // On a leg the pattern follows the leg, so it doesn't slide while walking.
  if (socks?.id !== 'none' && socks?.pattern && PATTERNS[socks.pattern]) paint(im, 'socks', socks.color2, PATTERNS[socks.pattern], true);
  for (const slot of ['dress', 'bottom', 'outer']) {
    const it = item(slot), art = it?.id !== 'none' && it?.pattern ? SCATTER[it.pattern] : undefined;
    if (art) paint(im, slot, it!.color2, (u, v) => { const row = Math.floor(v / 8), a = (u + (row & 1) * 4) % 8, b = v % 8; return b < 3 && a < 3 && art[b][a] === 'X'; }, false);
  }
  return im;
}

function paint(im: NeonImage, slot: string, color: string | undefined, test: (u: number, v: number) => boolean, followLeg: boolean) {
  const { width: W, height: H, data: d, slots } = im;
  if (!slots || !color) return;
  let low = -1, bright = 1;
  for (let i = 0; i < W * H; i++) if (slots[i] === slot) { low = Math.max(low, Math.floor(i / W)); bright = Math.max(bright, light(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])); }
  const to = rgb(color);
  for (let y = 0; y <= low; y++) for (let x = 0, start = -1; x < W; x++) {
    const i = y * W + x;
    if (slots[i] !== slot) { start = -1; continue; }
    if (start < 0) start = x;
    if (!test(followLeg ? x - start : x, followLeg ? low - y : H - y)) continue;
    const k = 0.45 + 0.55 * (light(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) / bright);
    for (let n = 0; n < 3; n++) d[i * 4 + n] = to[n] * k;
  }
}
