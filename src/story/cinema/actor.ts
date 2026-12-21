// ─────────────────────────────────────────────────────────────
// ACTORS: our Neon rig's characters, acting in a cutscene.
// - Poses blend into each other (0.3 s), the rig's own loops play, and
//   people blink. Besides the rig's 61 poses there are CUSTOM poses made
//   by moving the rig's joints (the waiter's stumble): the rig itself is
//   never edited, it is only given a different skeleton to draw.
// - The rig draws at 1× (128 × 192, feet at 64, 186). Lighting is added
//   per pixel: an overall tint for the night, and a rim of coloured light
//   on the side a lamp is (the ring light, the LED wall).
// - Hands and head are ANCHORS: props and drips are fixed to them.
// - Wet: after the champagne, highlights glint on hair and dress.
// ─────────────────────────────────────────────────────────────

import { CT, toNeon, type NeonCharacter, type RigCharacter } from '../../character/characterAssets';
import { POSE_LOOPS } from '../../data/look';
import { hash, makeCanvas, type Ctx } from './engine';

/* The rig's skeleton is its own loose object (arm and leg joints, offsets). */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Sk = Record<string, any>;
type RGB = [number, number, number];

export type Light = {
  /** Multiplies every colour (1, 1, 1 = as drawn). */
  tint: RGB;
  /** Coloured light on one side's outline (side 1 = the right of the screen). */
  rims?: { side: 1 | -1; color: RGB; k: number; width?: number }[];
  /** Draw as a dark shape (only the rims show): someone we shouldn't see yet. */
  silhouette?: RGB;
  /** Cast in metal: dark, middle and light; the drawing's own shading picks between them (a statue). */
  metal?: [RGB, RGB, RGB];
};

const clone = (s: Sk): Sk => JSON.parse(JSON.stringify(s));

/** Puts a hand at (x, y): the shoulder stays where the pose has it, the elbow bends out (or down). The rig's own arm lengths. */
function reach(s: Sk, side: 'l' | 'r', x: number, y: number, hand = 'fist', down = false): void {
  const [ax, ay] = s.arm[side][0], [A, B] = [22, 20], k = side === 'l' ? -1 : 1;
  let dx = x - ax, dy = y - ay;
  const d0 = Math.hypot(dx, dy) || 0.01, d = Math.min(A + B - 0.1, Math.max(2.5, d0));
  dx *= d / d0; dy *= d / d0;
  const m = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - m * m)), mx = ax + (dx / d) * m, my = ay + (dy / d) * m;
  const p = [mx - (dy / d) * h, my + (dx / d) * h], q = [mx + (dy / d) * h, my - (dx / d) * h];
  s.arm[side] = [[ax, ay], (down ? p[1] > q[1] : p[0] * k > q[0] * k) ? p : q, [ax + dx, ay + dy]];
  s.hands = { ...s.hands, [side]: hand };
}
/** A pose from another one with its hands moved. */
const posed = (move: (s: Sk) => void) => (b: Sk): Sk => { const s = clone(b); s.prop = undefined; s.behind = undefined; move(s); return s; };

/** Poses made from the rig's joints. Coordinates are the rig's frame (128 × 192, feet at y 186). */
export const CUSTOM: Record<string, (base: Sk) => Sk> = {
  /** The stumble: thrown forward, arms flung up, one leg kicked back. */
  trip: (b) => {
    const s = clone(b);
    // The head follows the shoulders, so it stays on the neck.
    s.chest = [6, 4]; s.head = [6, 5]; s.hip = [3, 3]; s.prop = undefined;
    s.hands = { l: 'open', r: 'open' };
    s.arm.l = [[59.6, 80.5], [44, 60], [40, 42]];
    s.arm.r = [[80.4, 80.5], [94, 62], [106, 48]];
    s.leg.l = [[59.9, 113], [52, 146], [50, 177]];
    s.leg.r = [[70.1, 113], [84, 132], [98, 140]];
    return s;
  },
  /** Caught himself: half crouched, arms out for balance. */
  caught: (b) => {
    const s = clone(b);
    s.chest = [2, 6]; s.head = [2, 7]; s.hip = [0, 5]; s.prop = undefined;
    s.hands = { l: 'open', r: 'open' };
    s.arm.l = [[55.6, 82.5], [40, 94], [24, 96]];
    s.arm.r = [[76.4, 82.5], [92, 92], [106, 86]];
    s.leg.l = [[57, 115], [50, 146], [52, 177]];
    s.leg.r = [[69, 115], [78, 146], [76, 177]];
    return s;
  },
  /** Falling backwards: arms and legs up. */
  flail: (b) => {
    const s = clone(b);
    s.chest = [0, 2]; s.head = [0, 3]; s.hip = [0, 2]; s.prop = undefined;
    s.hands = { l: 'open', r: 'open' };
    s.arm.l = [[53.6, 78.5], [36, 66], [26, 50]];
    s.arm.r = [[74.4, 78.5], [92, 60], [96, 40]];
    s.leg.l = [[56.9, 112], [46, 138], [40, 160]];
    s.leg.r = [[67.1, 112], [80, 134], [92, 150]];
    return s;
  },
  /** Stumbling backwards (towards the rail), arms windmilling. */
  backstep: (b) => {
    const s = clone(b);
    s.chest = [-3, 2]; s.head = [-3, 3]; s.hip = [-1, 1]; s.prop = undefined;
    s.hands = { l: 'open', r: 'open' };
    s.arm.l = [[50.6, 78.5], [34, 70], [24, 58]];
    s.arm.r = [[71.4, 78.5], [84, 62], [88, 46]];
    s.leg.l = [[55.9, 111], [50, 144], [46, 177]];
    s.leg.r = [[66.1, 111], [72, 140], [80, 168]];
    return s;
  },
  /** Walking with the tray, seen from behind: one foot lifted, then the other. */
  carryA: (b) => { const s = clone(b); s.prop = undefined; s.hip = [0, 1]; s.leg.l[1][1] -= 5; s.leg.l[2][1] -= 9; s.leg.l[2][0] += 2; return s; },
  carryB: (b) => { const s = clone(b); s.prop = undefined; s.hip = [0, 1]; s.leg.r[1][1] -= 5; s.leg.r[2][1] -= 9; s.leg.r[2][0] -= 2; return s; },
  /** The tray pose with the tray taken out (the cutscene draws its own tower of glasses). */
  carry: (b) => b,
  // For the tier and milestone cutscenes. The hands are where a prop is drawn (see anchor()).
  /** Holding something out to somebody on the right of the picture. */
  offer: posed((s) => reach(s, 'r', 106, 86, 'hold', true)),
  /** Aiming a shop scanner to the left, over the counter; and holding it, waiting. */
  scan: posed((s) => { reach(s, 'l', 26, 80, 'hold', true); reach(s, 'r', 82, 114); }),
  scanrest: posed((s) => { reach(s, 'l', 30, 88, 'hold', true); reach(s, 'r', 82, 114); }),
  /** The cup at the lips. */
  sip: posed((s) => { reach(s, 'r', 72, 63, 'hold'); s.head = [-1, -1]; }),
  /** A telephone at the ear. */
  call: posed((s) => { reach(s, 'r', 79, 56, 'hold'); reach(s, 'l', 60, 96); }),
  /** Holding something up in front, a hand at each shoulder of it. */
  holdup: posed((s) => { reach(s, 'l', 42, 86, 'fist'); reach(s, 'r', 86, 86, 'fist'); }),
  /** Both hands on the cheeks. */
  gasp: posed((s) => { reach(s, 'l', 54, 63, 'open'); reach(s, 'r', 74, 63, 'open'); }),
  /** A sign on a stick, held in front. */
  sign: posed((s) => reach(s, 'r', 88, 98, 'hold')),
  /** Something very small and very heavy, in both hands. */
  heavy: posed((s) => { s.chest = [0, 5]; s.head = [0, 7]; s.hip = [0, 3]; for (const k of ['l', 'r']) s.arm[k][0][1] += 5; reach(s, 'l', 60, 114, 'hold'); reach(s, 'r', 68, 114, 'hold'); s.leg.l[1][0] -= 5; s.leg.r[1][0] += 5; }),
  /** Hands wide of the hips, about to draw. */
  ready: posed((s) => { reach(s, 'l', 36, 104, 'open'); reach(s, 'r', 92, 104, 'open'); }),
  /** Down on one knee, both hands on something low on the right (mirror it for the left). */
  kneel: posed((s) => {
    const D = 34;
    s.chest = [6, D]; s.head = [8, D + 1]; s.hip = [0, D]; s.arm.l[0] = [s.arm.l[0][0] + 6, s.arm.l[0][1] + D]; s.arm.r[0] = [s.arm.r[0][0] + 6, s.arm.r[0][1] + D];
    reach(s, 'l', 92, 146, 'fist', true); reach(s, 'r', 104, 140, 'fist', true);
    s.leg.l = [[58, 113 + D], [48, 174], [30, 178]]; s.leg.r = [[70, 113 + D], [88, 150], [86, 177]];
  }),
};
const CUSTOM_BASE: Record<string, string> = { trip: 'stand', caught: 'stand', carry: 'tray', carryA: 'tray', carryB: 'tray', flail: 'stand', backstep: 'stand', offer: 'stand', scan: 'stand', scanrest: 'stand', sip: 'hold', call: 'stand', holdup: 'stand', gasp: 'stand', sign: 'stand', heavy: 'stand', ready: 'stand', kneel: 'stand' };

const BLEND = 0.3;

export class Actor {
  pose = 'stand'; face = 'calm';
  /** Mirror the picture (face the other way). */
  flip = false;
  /** Seen from behind. */
  back = false;
  wet = 0;
  visible = true;
  /** How many times a second (story time) the picture is redrawn. */
  fps = 60;

  private S = 0; private lastS = 0;
  /** Walking: where to, how fast (pixels a second); the side view while on the move. */
  private target: number | null = null; private speed = 60;
  dir: 1 | -1 = 1; private turn = 0; private gait = 0; private dist = 0;
  /** A bob added to the drawing position (breathing, a boat's sway). */
  lift = 0;
  private g: Sk | null = null; private from: Sk | null = null; private t0 = 0; private last = '';
  private canvas: HTMLCanvasElement; private ctx: Ctx;
  private drawnFrame = -1;

  /** A character in the rig's own format (skips the game's look conversion). */
  neon: NeonCharacter | null = null;

  constructor(public character: RigCharacter, public x: number, public y: number, public light: Light) {
    [this.canvas, this.ctx] = makeCanvas(128, 192);
  }

  set(pose?: string, face?: string): void {
    if (pose && pose !== this.pose) {
      // Blend from where the body is now, starting now.
      this.from = this.g ? this.solve().g : null;
      this.t0 = this.S; this.last = pose; this.pose = pose;
    }
    if (face) this.face = face;
  }

  walkTo(x: number, speed = 60): void { this.target = x; this.speed = speed; }
  get walking(): boolean { return this.target !== null || this.gait > 0; }

  step(S: number): void {
    const dt = Math.max(0, S - this.lastS);
    this.S = S; this.lastS = S;
    if (this.target === null) {
      this.gait = Math.max(0, this.gait - dt * 6);
      if (!this.gait) this.turn = Math.max(0, this.turn - dt / 0.35);
      return;
    }
    const dx = this.target - this.x;
    if (Math.abs(dx) < 1) { this.target = null; return; }
    this.dir = dx > 0 ? 1 : -1;
    this.turn = Math.min(1, this.turn + dt / 0.35);
    if (this.turn < 1) return;
    this.gait = Math.min(1, this.gait + dt * 6);
    const s = Math.min(Math.abs(dx), this.speed * this.gait * dt);
    this.x += Math.sign(dx) * s; this.dist += s;
  }

  /** On the move: the side view (true once the body has turned). */
  get side(): boolean { return this.turn >= 0.68; }

  /** Forget the last pose (a card starting again). */
  clear(): void { this.g = null; this.from = null; this.last = ''; this.drawnFrame = -1; this.target = null; this.turn = 0; this.gait = 0; this.dist = 0; this.lastS = 0; this.lift = 0; }
  place(x: number, y = this.y): void { this.x = x; this.y = y; this.target = null; this.turn = 0; this.gait = 0; }

  private solve(): { n: { character: NeonCharacter; pose: string; expression: string }; g: Sk } {
    const custom = this.pose in CUSTOM ? CUSTOM[this.pose] : undefined;
    const basePose = custom ? CUSTOM_BASE[this.pose] : this.pose;
    const n = this.neon ? { character: this.neon, pose: basePose, expression: this.face } : toNeon(this.character, basePose, this.face);
    let g = CT.solve(CT.styles.neon, n.character, n.pose, this.S) as Sk;
    const loop = POSE_LOOPS[n.pose];
    if (loop) g = CT.mix(g, CT.solve(CT.styles.neon, n.character, loop[0], this.S), (1 - Math.cos((this.S / loop[1]) * Math.PI)) / 2) as Sk;
    if (custom) g = custom(g);
    if (this.pose === 'carry') g = { ...g, prop: undefined };
    if (this.pose !== this.last) { this.from = this.g; this.t0 = this.S; this.last = this.pose; }
    const k = (this.S - this.t0) / BLEND;
    if (this.from && k < 1) g = CT.mix(this.from, g, k * k * (3 - 2 * k)) as Sk; else this.from = null;
    this.g = g;
    return { n, g };
  }

  /** Where a hand or the head is, in the set (after the last drawing). */
  anchor(which: 'handL' | 'handR' | 'head' | 'chest'): [number, number] {
    if (this.side) {
      // The walk's own arithmetic (the rig's side view): the near arm swings with one leg, the far arm with the other.
      const p = this.dist / CT.stride, b = Math.round((1 + Math.cos(p * Math.PI * 4)) * this.gait * 0.9);
      if (which === 'head') return [this.x, this.y + this.lift - 146 + b];
      if (which === 'chest') return [this.x, this.y + this.lift - 100 + b];
      const near = (which === 'handL') === this.dir > 0, sw = -Math.cos((near ? p : p + 0.5) * Math.PI * 2) * 0.44 * this.gait + 0.02, t2 = sw + 0.22 + Math.max(0, sw) * 0.8;
      return [this.x + this.dir * (22 * Math.sin(sw) + 20 * Math.sin(t2)), this.y + this.lift - 108 + b + 22 * Math.cos(sw) + 20 * Math.cos(t2)];
    }
    if (!this.g) this.solve();
    const g = this.g;
    let fx = 64, fy = 40;
    if (g) {
      if (which === 'handL') [fx, fy] = g.arm.l[2];
      else if (which === 'handR') [fx, fy] = g.arm.r[2];
      else if (which === 'head') { fx = 64 + (g.head?.[0] ?? 0); fy = 40 + (g.head?.[1] ?? 0); }
      else { fx = 64 + (g.chest?.[0] ?? 0); fy = 86 + (g.chest?.[1] ?? 0); }
    }
    if (this.flip) fx = 127 - fx;
    return [this.x - 64 + fx, this.y + this.lift - 186 + fy];
  }

  /** The near shoe's laces while walking (the rig's own step), or a standing shoe's. */
  lace(side: 'l' | 'r' = 'r'): [number, number] {
    if (!this.side) return [this.x + (side === 'l' ? -6 : 6), this.y - 6];
    const a = 15.4 * this.gait, p0 = this.dist / CT.stride, p = p0 - Math.floor(p0), k = (p - 0.55) / 0.45, e = k * k * (3 - 2 * k);
    const [fx, fy] = p <= 0.55 ? [a - (2 * a * p) / 0.55, -9 - Math.max(0, p - 0.34) * 24] : [-a + 2 * a * e, -9 - 4 * Math.sin(k * Math.PI) - 5 * (1 - e)];
    return [this.x + this.dir * (fx + 5), this.y + this.lift + fy + 3];
  }

  private render(): void {
    const frame = Math.floor(this.S * this.fps) * 4 + (this.side ? 1 : 0) + (this.walking ? 2 : 0);
    if (frame === this.drawnFrame) return;
    this.drawnFrame = frame;
    const { n, g } = this.solve();
    const blink = !this.back && this.S % 3.7 < 0.13;
    const r = this.side
      ? CT.renderSide(n.character, { dir: this.dir, phase: this.dist / CT.stride, gait: this.gait, expression: n.expression, blink })
      : CT.render(n.character, { style: 'neon', pose: n.pose, expression: n.expression, skeleton: g, back: this.back, blink, turn: this.turn > 0.32 ? 'head' : undefined });
    const img = new ImageData(new Uint8ClampedArray(r.data), r.width, r.height);
    shade(img, this.light, this.flip, this.wet, Math.floor(this.S * 8));
    this.ctx.clearRect(0, 0, 128, 192);
    if (this.flip) {
      const [tmp, tx] = makeCanvas(128, 192);
      tx.putImageData(img, 0, 0);
      this.ctx.save(); this.ctx.scale(-1, 1); this.ctx.drawImage(tmp, -128, 0); this.ctx.restore();
    } else this.ctx.putImageData(img, 0, 0);
  }

  /** The picture itself (128 × 192), for drawing it some other way: lying down, on a wall. */
  picture(): HTMLCanvasElement { this.render(); return this.canvas; }

  draw(ctx: Ctx): void {
    if (!this.visible) return;
    this.render();
    ctx.drawImage(this.canvas, Math.round(this.x) - 64, Math.round(this.y + this.lift) - 186);
  }
}

/** The lighting pass: tint, coloured rims, and wet glints. */
function shade(img: ImageData, L: Light, flipped: boolean, wet: number, tick: number): void {
  const d = img.data, w = img.width, h = img.height;
  const on = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) on[i] = d[i * 4 + 3] > 0 ? 1 : 0;
  const opaque = (x: number, y: number) => x >= 0 && x < w && y >= 0 && y < h && on[y * w + x] === 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!on[i]) continue;
    const o = i * 4;
    let r = d[o] * L.tint[0], g = d[o + 1] * L.tint[1], b = d[o + 2] * L.tint[2];
    if (L.silhouette) [r, g, b] = L.silhouette;
    if (L.metal) {
      const v = Math.min(1, (d[o] * 0.35 + d[o + 1] * 0.45 + d[o + 2] * 0.2) / 200 + 0.12), i0 = v < 0.5 ? 0 : 1, k = v * 2 - i0;
      [r, g, b] = [0, 1, 2].map((c) => L.metal![i0][c] + (L.metal![i0 + 1][c] - L.metal![i0][c]) * k);
    }
    for (const rim of L.rims ?? []) {
      // The picture is mirrored after this pass, so a light on the right is on the left here.
      const side = flipped ? -rim.side : rim.side;
      const width = rim.width ?? 2;
      for (let s = 1; s <= width; s++) {
        if (!opaque(x + side * s, y)) {
          const k = rim.k * (s === 1 ? 1 : 0.5);
          r += (rim.color[0] - r) * k; g += (rim.color[1] - g) * k; b += (rim.color[2] - b) * k;
          break;
        }
      }
    }
    // Wet: a few fixed spots catch the light and twinkle.
    if (wet > 0 && y < h * 0.8 && hash(x, y) < wet * 0.05 && hash(x, y, tick) < 0.6) { r = 255; g = 246; b = 214; }
    d[o] = r; d[o + 1] = g; d[o + 2] = b;
  }
}
