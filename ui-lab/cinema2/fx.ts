// ─────────────────────────────────────────────────────────────
// CHAMPAGNE: the spill's effects, with real causes.
// - Glasses leave the tray with a push toward Royale, tumble (16 drawn
//   angles, no smooth rotation), pour out as they fly, hit Royale (a
//   splash, and they drop) or the deck (they shatter into shards that
//   bounce, then lie glinting).
// - Drops fall under gravity and land at their own depth on the deck,
//   leaving wet marks that build up into puddles.
// - Drips run off anchor points on a person (hair, chin, hands).
// - The tray tumbles, clatters and settles.
// All in story time, so slow motion slows all of it.
// ─────────────────────────────────────────────────────────────

import { hash, makeCanvas, rng, type Ctx } from './engine';

const G = 620; // gravity, pixels per second²

// ── The flute, drawn once at 16 angles, full and empty ──
const FLUTE = [
  '.fgggf.',
  '.faaaf.',
  '.faaaf.',
  '.fAaAf.',
  '..fAf..',
  '...f...',
  '...f...',
  '...f...',
  '...f...',
  '..fff..',
  '.fffff.',
];
const KEY: Record<string, string> = { f: '#e8f0ff', g: '#a9b8e0', a: '#ffe39a', A: '#e0b050' };
const ANGLES = 16;
function fluteFrames(full: boolean): HTMLCanvasElement[] {
  const out: HTMLCanvasElement[] = [];
  const S = 15, C = 7, px = 3, py = 4.5;
  for (let n = 0; n < ANGLES; n++) {
    const a = (n / ANGLES) * Math.PI * 2, cos = Math.cos(a), sin = Math.sin(a);
    const [c, x] = makeCanvas(S, S);
    for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) {
      const rx = dx - C, ry = dy - C;
      const sx = Math.round(px + rx * cos + ry * sin), sy = Math.round(py - rx * sin + ry * cos);
      const ch = FLUTE[sy]?.[sx];
      if (!ch || ch === '.') continue;
      if (!full && (ch === 'a' || ch === 'A')) continue;
      x.fillStyle = KEY[ch]; x.fillRect(dx, dy, 1, 1);
    }
    out.push(c);
  }
  return out;
}
let FULL: HTMLCanvasElement[] | null = null, EMPTY: HTMLCanvasElement[] | null = null;

/** The tower on the tray: 3 + 2 + 1 glasses, upright. Offsets from the tray's centre. */
export const TOWER: [number, number][] = [[-8, -2], [0, -2], [8, -2], [-4, -13], [4, -13], [0, -24]];

type Glass = { x: number; y: number; vx: number; vy: number; a: number; spin: number; ground: number; full: number; hit: boolean; done: boolean };
type Drop = { x: number; y: number; vx: number; vy: number; ground: number; c: string; done: boolean };
type Shard = { x: number; y: number; vx: number; vy: number; ground: number; rest: boolean; seed: number; c: string };
type Spark = { x: number; y: number; age: number; life: number };
type Tray = { x: number; y: number; vx: number; vy: number; phase: number; spin: number; ground: number; rest: number; bounced: boolean };
export type Drip = { at: () => [number, number]; rate: number; ground: number; acc: number };

const DROP_COLORS = ['#ffe39a', '#ffe39a', '#ffd060', '#fff6da'];

export class Champagne {
  glasses: Glass[] = [];
  drops: Drop[] = [];
  shards: Shard[] = [];
  sparks: Spark[] = [];
  drips: Drip[] = [];
  tray: Tray | null = null;
  /** Wet marks on the deck, in the deck's own coordinates. */
  stains: [HTMLCanvasElement, Ctx];
  /** Royale's body: [x0, y0, x1, y1] in the set. */
  hitBox: (() => [number, number, number, number] | null) = () => null;
  onHit: ((x: number, y: number) => void) | null = null;
  private r = rng(4);
  private S = 0;

  constructor(w: number, h: number) {
    this.stains = makeCanvas(w, h);
    FULL ??= fluteFrames(true); EMPTY ??= fluteFrames(false);
  }

  reset(): void {
    this.glasses = []; this.drops = []; this.shards = []; this.sparks = []; this.drips = []; this.tray = null;
    this.stains[1].clearRect(0, 0, this.stains[0].width, this.stains[0].height);
    this.r = rng(4); this.S = 0;
  }

  /** The tower leaves the tray: every glass gets a push toward (tx, ty). */
  launch(x: number, y: number, toward: number): void {
    const r = this.r;
    TOWER.forEach(([ox, oy], i) => {
      // Most of the tower is aimed at her; one glass falls short, one sails past.
      const reach = [0.55, 0.9, 1.3, 0.95, 1.0, 1.05][i];
      this.glasses.push({
        x: x + ox, y: y + oy - 5,
        vx: (toward - x) * reach * 1.75 + (r() - 0.5) * 16, vy: -175 - r() * 50,
        a: r() * 0.4 - 0.2, spin: (r() < 0.5 ? -1 : 1) * (9 + r() * 9),
        ground: 246 + Math.floor(r() * 34), full: 1, hit: false, done: false,
      });
    });
    this.tray = { x, y, vx: 70, vy: -90, phase: 0, spin: 16, ground: 274, rest: 0, bounced: false };
  }

  /** A burst of champagne from a point (a glass hitting someone, the wave landing). */
  burst(x: number, y: number, n: number, spread = 1, ground = 262): void {
    const r = this.r;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.6 * spread, v = 50 + r() * 150;
      this.drops.push({ x: x + (r() - 0.5) * 8, y: y + (r() - 0.5) * 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ground: ground - 6 + Math.floor(r() * 18), c: DROP_COLORS[i % DROP_COLORS.length], done: false });
    }
  }

  sparkle(x: number, y: number, n: number, spread: number): void {
    const r = this.r;
    for (let i = 0; i < n; i++) this.sparks.push({ x: x + (r() - 0.5) * spread * 2, y: y + (r() - 0.5) * spread, age: -r() * 0.8, life: 0.5 + r() * 0.4 });
  }

  private stain(x: number, y: number, big: boolean): void {
    const [, s] = this.stains;
    const r = this.r;
    s.fillStyle = r() < 0.7 ? '#e6b878' : '#f2d090';
    s.fillRect(Math.round(x), Math.round(y), big ? 2 + Math.floor(r() * 3) : 1, 1);
    if (big) { s.fillStyle = '#c98f52'; s.fillRect(Math.round(x) - 1, Math.round(y) + 1, 3 + Math.floor(r() * 3), 1); }
  }

  private shatter(g: Glass): void {
    const r = this.r;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * (0.1 + r() * 0.8), v = 40 + r() * 110;
      this.shards.push({ x: g.x, y: g.ground - 2, vx: Math.cos(a) * v * (r() < 0.5 ? -1 : 1), vy: Math.sin(a) * v, ground: g.ground - 4 + Math.floor(r() * 9), rest: false, seed: Math.floor(r() * 1e6), c: r() < 0.5 ? '#e8f0ff' : '#a9b8e0' });
    }
    if (g.full > 0.1) this.burst(g.x, g.ground - 2, Math.round(10 * g.full), 0.6, g.ground);
    this.stain(g.x - 2, g.ground, true);
    this.sparkle(g.x, g.ground - 4, 2, 6);
  }

  step(dt: number, S: number): void {
    this.S = S;
    const r = this.r;
    for (const g of this.glasses) {
      if (g.done) continue;
      g.vy += G * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.a += g.spin * dt;
      // Pouring: the champagne leaves through the mouth as the glass flies.
      if (g.full > 0) {
        // One drop a step, close to the glass's own path: a ribbon, not a cloud.
        const mx = g.x + Math.sin(g.a) * 4, my = g.y - Math.cos(g.a) * 4;
        this.drops.push({ x: mx, y: my, vx: g.vx * (0.86 + r() * 0.08) + (r() - 0.5) * 10, vy: g.vy * (0.86 + r() * 0.08) + (r() - 0.5) * 10, ground: g.ground - 4 + Math.floor(r() * 8), c: DROP_COLORS[Math.floor(r() * 4)], done: false });
        g.full = Math.max(0, g.full - dt * 2.2);
      }
      const box = this.hitBox();
      if (box && !g.hit && g.x > box[0] && g.x < box[2] && g.y > box[1] && g.y < box[3]) {
        g.hit = true;
        this.burst(g.x, g.y, 18 + Math.round(16 * g.full), 1.1, 262);
        g.full = 0; g.vx *= -0.25; g.vy = -40; g.spin *= 1.6;
        this.onHit?.(g.x, g.y);
      }
      if (g.y >= g.ground) { g.done = true; this.shatter(g); }
    }
    for (const d of this.drops) {
      if (d.done) continue;
      d.vy += G * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.y >= d.ground) {
        d.done = true;
        if (r() < 0.8) this.stain(d.x, d.ground, false);
      }
    }
    this.drops = this.drops.filter((d) => !d.done);
    for (const s of this.shards) {
      if (s.rest) continue;
      s.vy += G * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y >= s.ground) { s.y = s.ground; if (Math.abs(s.vy) > 60) { s.vy *= -0.3; s.vx *= 0.5; } else s.rest = true; }
    }
    for (const sp of this.sparks) sp.age += dt;
    this.sparks = this.sparks.filter((s) => s.age < s.life);
    const t = this.tray;
    if (t && t.rest < 1) {
      if (!t.bounced || t.y < t.ground) { t.vy += G * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.phase += t.spin * dt; }
      if (t.y >= t.ground) {
        t.y = t.ground;
        if (!t.bounced) { t.bounced = true; t.vy = -110; t.vx *= 0.4; t.spin = 24; }
        else { t.vx = 0; t.vy = 0; t.rest = Math.min(1, t.rest + dt * 2.5); t.spin = 30 * (1 - t.rest); t.phase += t.spin * dt; }
      }
    }
    for (const d of this.drips) {
      d.acc += d.rate * dt;
      while (d.acc >= 1) {
        d.acc -= 1;
        const [x, y] = d.at();
        this.drops.push({ x: x + (r() - 0.5) * 3, y, vx: (r() - 0.5) * 6, vy: 10 + r() * 20, ground: d.ground - 3 + Math.floor(r() * 7), c: DROP_COLORS[Math.floor(r() * 4)], done: false });
      }
    }
  }

  /** On the deck, under everyone: wet marks, resting shards and their glints, the tray once it lands. */
  drawDeck(ctx: Ctx, from: number, to: number): void {
    if (from === -Infinity) ctx.drawImage(this.stains[0], 0, 0);
    const tick = Math.floor(this.S * 7);
    for (const s of this.shards) {
      if (s.ground < from || s.ground >= to) continue;
      ctx.fillStyle = s.c; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
      if (s.rest && hash(s.seed, tick) < 0.12) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(s.x) - 1, Math.round(s.y), 3, 1); ctx.fillRect(Math.round(s.x), Math.round(s.y) - 1, 1, 3); }
    }
    const t = this.tray;
    if (t && t.bounced && t.ground >= from && t.ground < to) drawTray(ctx, t.x, t.y, t.phase);
  }

  /** In the air, over everyone: glasses, drops, the tumbling tray, sparkles. */
  drawAir(ctx: Ctx): void {
    const t = this.tray;
    if (t && !t.bounced) drawTray(ctx, t.x, t.y, t.phase);
    for (const d of this.drops) {
      ctx.fillStyle = d.c;
      const fast = Math.abs(d.vy) > 160;
      ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, fast ? 2 : 1);
    }
    for (const g of this.glasses) {
      if (g.done) continue;
      const n = ((Math.round((g.a / (Math.PI * 2)) * ANGLES) % ANGLES) + ANGLES) % ANGLES;
      ctx.drawImage((g.full > 0.15 ? FULL! : EMPTY!)[n], Math.round(g.x) - 7, Math.round(g.y) - 7);
    }
    for (const s of this.sparks) {
      if (s.age < 0) continue;
      const k = s.age / s.life, size = k < 0.25 ? 1 : k < 0.6 ? 3 : k < 0.85 ? 2 : 1;
      const x = Math.round(s.x), y = Math.round(s.y);
      ctx.fillStyle = '#fff6da';
      ctx.fillRect(x - size, y, size * 2 + 1, 1); ctx.fillRect(x, y - size, 1, size * 2 + 1);
      if (size > 1) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1); }
    }
  }

  /** Holding the tower (before it goes): the tray and its glasses at a hand. */
  static drawTower(ctx: Ctx, x: number, y: number): void {
    FULL ??= fluteFrames(true);
    for (const [ox, oy] of TOWER) ctx.drawImage(FULL[0], Math.round(x + ox) - 7, Math.round(y + oy) - 12);
    drawTray(ctx, x, y + 1, 0);
  }
}

/** The silver tray, seen at an angle: a flat ellipse that gets thinner as it turns. */
function drawTray(ctx: Ctx, x: number, y: number, phase: number): void {
  const ry = Math.max(1, Math.round(Math.abs(Math.cos(phase)) * 4)), rx = 13;
  x = Math.round(x); y = Math.round(y);
  for (let j = -ry; j <= ry; j++) {
    const half = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2));
    ctx.fillStyle = j === -ry ? '#f4f6ff' : j < 0 ? '#c9cfe6' : j === ry ? '#4a5070' : '#8c94b8';
    ctx.fillRect(x - half, y + j, half * 2 + 1, 1);
  }
  ctx.fillStyle = '#f4f6ff'; ctx.fillRect(x - rx + 2, y - ry, 4, 1);
}
