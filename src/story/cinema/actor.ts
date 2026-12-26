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
/** Puts an arm exactly here, elbow and hand (measured from the shoulder and in the rig's frame). For arms that point at us, which look shorter. */
function bend(s: Sk, side: 'l' | 'r', elbow: [number, number], hand: [number, number], shape = 'fist'): void {
  const [ax, ay] = s.arm[side][0], k = side === 'l' ? -1 : 1;
  s.arm[side] = [[ax, ay], [ax + k * elbow[0], ay + elbow[1]], [hand[0], hand[1]]];
  s.hands = { ...s.hands, [side]: shape };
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
  sip: posed((s) => { bend(s, 'r', [6, 13], [72, 66], 'hold'); s.head = [0, 0]; }),
  /** A telephone at the ear. */
  call: posed((s) => { bend(s, 'r', [8, 12], [77, 61], 'hold'); reach(s, 'l', 60, 96); }),
  /** Holding something up in front, a hand at each shoulder of it. */
  holdup: posed((s) => { bend(s, 'l', [7, 14], [40, 84]); bend(s, 'r', [7, 14], [88, 84]); }),
  /** Both hands on the cheeks: the elbows point down and at us, so the hands are in front of the face. */
  gasp: posed((s) => { bend(s, 'l', [4, 15], [55, 66], 'flat'); bend(s, 'r', [4, 15], [73, 66], 'flat'); s.head = [0, 1]; }),
  /** Hands clasped in front of the chest: please. */
  plead: posed((s) => { bend(s, 'l', [6, 17], [61, 89]); bend(s, 'r', [6, 17], [67, 89]); s.head = [1, 2]; }),
  /** Both hands together at the chest, round a heart (see hold()). */
  heart: posed((s) => { bend(s, 'l', [8, 17], [56, 91]); bend(s, 'r', [8, 17], [72, 91]); }),
  /** Something is tickling: head back, hands coming up. And the sneeze: folded forward, both hands over the nose. */
  tickle: posed((s) => { s.head = [-1, -2]; bend(s, 'l', [9, 18], [31, 82], 'open'); bend(s, 'r', [9, 18], [97, 82], 'hold'); }),
  sneeze: posed((s) => { s.chest = [2, 5]; s.head = [5, 10]; for (const k of ['l', 'r']) { s.arm[k][0][0] += 2; s.arm[k][0][1] += 5; } bend(s, 'l', [2, 16], [77, 76]); bend(s, 'r', [9, 11], [81, 73]); }), // look the way you sneeze: right, or left when mirrored
  /** Knitting: both hands together in front. */
  knit: posed((s) => { bend(s, 'l', [6, 19], [55, 96]); bend(s, 'r', [6, 19], [73, 96]); }),
  /** A sign on a stick, held in front. */
  sign: posed((s) => reach(s, 'r', 88, 98, 'hold')),
  /** One hand at the hip, over a holster on the right; the other held out for balance. */
  ready: posed((s) => { reach(s, 'l', 36, 104, 'open'); bend(s, 'r', [12, 15], [80, 104], 'open'); }),
  /** A pen in the right hand, writing on something held in the left; and the same hand a little further along. */
  writeA: posed((s) => { bend(s, 'l', [6, 17], [54, 96], 'hold'); bend(s, 'r', [9, 16], [68, 92], 'hold'); s.head = [0, 2]; }),
  writeB: posed((s) => { bend(s, 'l', [6, 17], [54, 96], 'hold'); bend(s, 'r', [10, 16], [74, 95], 'hold'); s.head = [1, 2]; }),
  /** Sitting at a table, giving something to somebody on the left. */
  sitgive: posed((s) => { reach(s, 'l', 24, 88, 'hold', true); bend(s, 'r', [6, 17], [72, 100]); }),
  /** Two fingers up beside the face, the other hand on the hip: a photo pose that fits a narrow picture. */
  vsign: posed((s) => { bend(s, 'r', [9, 14], [84, 62], 'peace'); bend(s, 'l', [12, 13], [52, 108]); }),
  /** A bag hanging from the left hand, the right on the hip. */
  bagpose: posed((s) => { reach(s, 'l', 40, 117, 'hold'); bend(s, 'r', [12, 13], [76, 108]); s.head = [0, -1]; }),
  /** Lying on a crowd's hands (the picture is turned a quarter): one arm flung up, one hanging, a knee bent. */
  surfed: posed((s) => { s.head = [0, 2]; reach(s, 'r', 104, 52, 'open'); reach(s, 'l', 34, 96, 'open', true); s.leg.r = [[69, 111], [88, 134], [80, 164]]; s.leg.l = [[59, 111], [57, 145], [50, 176]]; }),
  /** Something held up high in the right hand, the left on the hip. */
  raise: posed((s) => { reach(s, 'r', 88, 36, 'hold'); bend(s, 'l', [12, 13], [52, 108]); s.head = [0, -1]; }),
  /** A palm held out in front, for something small to land on. */
  palm: posed((s) => { reach(s, 'r', 93, 86, 'open', true); reach(s, 'l', 48, 112); }),
  /** Both hands up as high as they go, together (seen from behind: hanging a picture). */
  reachup: posed((s) => { reach(s, 'l', 57, 42); reach(s, 'r', 71, 42); s.head = [0, -1]; }),
  /** Trophy in the left hand, the right one drawing along its plate: from its left end to its right end. */
  strikeA: posed((s) => { bend(s, 'l', [6, 19], [61, 103]); bend(s, 'r', [9, 20], [56, 109], 'hold'); s.head = [-1, 3]; }),
  strikeB: posed((s) => { bend(s, 'l', [6, 19], [61, 103]); bend(s, 'r', [12, 19], [88, 109], 'hold'); s.head = [1, 3]; }),
  /** Holding a trophy upright by its stem, both hands. */
  cup: posed((s) => { bend(s, 'l', [6, 19], [61, 103]); bend(s, 'r', [6, 19], [66, 99]); }),
  /** Showing something at arm's length to somebody on the right (their hands can meet). */
  handover: posed((s) => { reach(s, 'r', 112, 92, 'hold', true); }),
  /** A photo of two people: the right arm out in front and up, the picture side towards us. */
  usie: posed((s) => { reach(s, 'r', 104, 58, 'hold', true); s.head = [2, 0]; }),
  /** Pointing straight across at somebody on the right, at head height. */
  pointat: posed((s) => { reach(s, 'r', 116, 74, 'point', true); reach(s, 'l', 44, 110); }),
  /** Down on one knee, both hands on somebody's shoe on the right (mirror it for the left). See DROP: the body comes down, the feet stay. */
  kneel: posed((s) => {
    s.chest = [8, 6]; s.head = [14, 12]; for (const k of ['l', 'r']) s.arm[k][0] = [s.arm[k][0][0] + 8, s.arm[k][0][1] + 6];
    reach(s, 'l', 90, 119, 'fist', true); reach(s, 'r', 97, 125, 'fist', true);
    s.leg.l = [[59, 112], [60, 134], [38, 133]]; s.leg.r = [[69, 112], [86, 106], [82, 130]];
  }),
  /** Sitting cross-legged on something soft, the phone in the right hand. */
  crosslegs: posed((s) => {
    bend(s, 'l', [4, 18], [58, 101]); bend(s, 'r', [6, 15], [73, 88], 'hold'); s.head = [0, 2];
    s.leg.l = [[59, 111], [40, 117], [66, 124]]; s.leg.r = [[69, 111], [88, 117], [62, 126]];
  }),
};
/** Poses with the body lower than standing: how far the picture moves down so the feet (or the seat) touch the ground. */
const DROP: Record<string, number> = { kneel: 47, crosslegs: 55 };
const CUSTOM_BASE: Record<string, string> = { bagpose: 'stand', surfed: 'stand', trip: 'stand', caught: 'stand', carry: 'tray', carryA: 'tray', carryB: 'tray', flail: 'stand', backstep: 'stand', offer: 'stand', scan: 'stand', scanrest: 'stand', sip: 'stand', call: 'stand', holdup: 'stand', gasp: 'stand', knit: 'stand', sign: 'stand', ready: 'stand', kneel: 'stand', plead: 'stand', heart: 'stand', tickle: 'stand', sneeze: 'stand', writeA: 'sit', writeB: 'sit', sitgive: 'sit', palm: 'stand', vsign: 'stand', raise: 'stand', reachup: 'stand', strikeA: 'stand', strikeB: 'stand', cup: 'stand', handover: 'stand', usie: 'stand', pointat: 'stand', crosslegs: 'stand' };

/** Something in a hand. (x, y) is the middle of the closed hand; `k` is -1 when the person is mirrored. The fingers go over it unless `fingers` is false. */
export type Held = { hand: 'l' | 'r'; draw: (ctx: Ctx, x: number, y: number, k: 1 | -1) => void; fingers?: boolean };

const BLEND = 0.3;

export class Actor {
  pose = 'stand'; face = 'calm';
  /** Mirror the picture (face the other way). */
  flip = false;
  /** Seen from behind. */
  back = false;
  /** Looks at somebody to the left (-1) or right (1): the head turns, the body stays. */
  look: -1 | 0 | 1 = 0;
  /** Stands sideways, turned to the left (-1) or right (1): a queue, a duel. Not for poses: the arms hang. */
  facing: -1 | 0 | 1 = 0;
  /** What is in a hand, drawn with the person so it can never drift away from it. (x, y) is the middle of the closed hand. */
  held: Held | Held[] | null = null;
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
  /** How far the body is lowered now (kneeling, sitting on the ground), and before the last change of pose. */
  private drop = 0; private dropFrom = 0;
  private canvas: HTMLCanvasElement; private ctx: Ctx;
  private drawnFrame = '';

  /** A character in the rig's own format (skips the game's look conversion). */
  neon: NeonCharacter | null = null;

  constructor(public character: RigCharacter, public x: number, public y: number, public light: Light) {
    [this.canvas, this.ctx] = makeCanvas(128, 192);
  }

  set(pose?: string, face?: string): void {
    if (pose && pose !== this.pose) {
      // Blend from where the body is now, starting now.
      this.from = this.g ? this.solve().g : null; this.dropFrom = this.from ? this.drop : 0;
      this.t0 = this.S; this.last = pose; this.pose = pose;
    }
    if (face) this.face = face;
  }

  walkTo(x: number, speed = 60): void { this.target = x; this.speed = speed; }
  get walking(): boolean { return this.target !== null || this.gait > 0; }

  step(S: number): void {
    const dt = Math.max(0, S - this.lastS);
    this.S = S; this.lastS = S;
    if (this.pose !== this.last || this.from) this.solve(); // a change of pose runs on the clock, drawn or not
    if (this.target === null) {
      this.gait = Math.max(0, this.gait - dt * 6);
      if (this.gait) return;
      if (this.facing) { this.dir = this.facing; this.turn = Math.min(1, this.turn + dt / 0.35); } else this.turn = Math.max(0, this.turn - dt / 0.35);
      return;
    }
    const dx = this.target - this.x;
    if (Math.abs(dx) < 0.01) { this.x = this.target; this.target = null; return; } // whole pixels at rest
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
  clear(): void { this.g = null; this.from = null; this.last = ''; this.drawnFrame = ''; this.target = null; this.turn = 0; this.gait = 0; this.dist = 0; this.lastS = 0; this.lift = 0; this.look = 0; this.facing = 0; this.held = null; }
  place(x: number, y = this.y): void { this.x = x; this.y = y; this.target = null; this.turn = this.facing ? 1 : 0; if (this.facing) this.dir = this.facing; this.gait = 0; }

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
    this.drop = this.side ? 0 : (DROP[this.pose] ?? 0) + ((this.dropFrom - (DROP[this.pose] ?? 0)) * (this.from ? 1 - k * k * (3 - 2 * k) : 0));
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
    return [this.x - 64 + fx, this.y + this.lift + Math.round(this.drop) - 186 + fy];
  }

  /** The middle of a closed hand: a little further along the forearm than the wrist. Things are held here. */
  grip(side: 'l' | 'r'): [number, number] {
    const [x, y] = this.anchor(side === 'l' ? 'handL' : 'handR');
    if (this.side || !this.g) return [x, y + 3];
    const [, e, w] = this.g.arm[side], d = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, k = this.flip ? -1 : 1;
    return [x + (k * (w[0] - e[0]) * 3) / d, y + ((w[1] - e[1]) * 3) / d];
  }

  /** The near shoe's laces while walking (the rig's own step), or a standing shoe's. */
  lace(side: 'l' | 'r' = 'r'): [number, number] {
    if (!this.side) return [this.x + (side === 'l' ? -6 : 6), this.y - 6];
    const a = 15.4 * this.gait, p0 = this.dist / CT.stride, p = p0 - Math.floor(p0), k = (p - 0.55) / 0.45, e = k * k * (3 - 2 * k);
    const [fx, fy] = p <= 0.55 ? [a - (2 * a * p) / 0.55, -9 - Math.max(0, p - 0.34) * 24] : [-a + 2 * a * e, -9 - 4 * Math.sin(k * Math.PI) - 5 * (1 - e)];
    return [this.x + this.dir * (fx + 6), this.y + this.lift + fy + 5];
  }

  /** v0.9: the rig draws a closed hand as a ball. A hand with nothing in it shows its fingers instead. */
  private fingersOut(c: NeonCharacter, g: Sk): Sk {
    const full = (Array.isArray(this.held) ? this.held : this.held ? [this.held] : []).map((h) => h.hand);
    const shape = (side: 'l' | 'r') => (g.hands?.[side] !== 'fist' || full.includes(side) ? g.hands?.[side] : side === 'r' && (c as unknown as { hand?: { id: string } }).hand?.id !== 'none' ? 'flat' : 'relax');
    return { ...g, hands: { ...g.hands, l: shape('l'), r: shape('r') } };
  }

  private render(): void {
    const frame = [Math.floor(this.S * this.fps), this.side, this.walking, this.look, this.dir, this.flip, this.back, this.pose, this.face].join();
    if (frame === this.drawnFrame) return;
    this.drawnFrame = frame;
    const { n, g } = this.solve();
    const blink = !this.back && this.S % 3.7 < 0.13;
    const r = this.side
      ? CT.renderSide(n.character, { dir: this.dir, phase: this.dist / CT.stride, gait: this.gait, expression: n.expression, blink })
      : CT.render(n.character, { style: 'neon', pose: n.pose, expression: n.expression, skeleton: this.fingersOut(n.character, g), back: this.back, blink,
        ...(this.turn > 0.32 || this.look ? { turn: 'head', dir: ((this.turn > 0.32 ? this.dir : this.look) * (this.flip ? -1 : 1)) as 1 | -1 } : {}) });
    const img = new ImageData(new Uint8ClampedArray(r.data), r.width, r.height);
    const mirror = this.flip && !this.side; // the side view already faces the way it goes
    shade(img, this.light, mirror, this.wet, Math.floor(this.S * 8));
    this.ctx.clearRect(0, 0, 128, 192);
    if (mirror) {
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
    ctx.drawImage(this.canvas, Math.round(this.x) - 64, Math.round(this.y + this.lift + this.drop) - 186);
    if (!this.held || this.side || this.back) return;
    for (const h of Array.isArray(this.held) ? this.held : [this.held]) {
      const [x, y] = this.grip(h.hand).map(Math.round);
      h.draw(ctx, x, y, this.flip ? -1 : 1);
      if (h.fingers !== false) this.fingers(ctx, x, y);
    }
  }

  /** Closed fingers over whatever is at (x, y). */
  fingers(ctx: Ctx, x: number, y: number): void {
    x = Math.round(x); y = Math.round(y);
    // the fingers round it, in the person's own skin, in this light
    const skin = [0, 1, 2].map((c) => parseInt(((this.neon ?? toNeon(this.character).character) as unknown as { skin: string }).skin.slice(1 + c * 2, 3 + c * 2), 16) * this.light.tint[c]);
    ctx.fillStyle = `rgb(${skin.map((v) => Math.round(v * 0.72)).join(',')})`; ctx.fillRect(x - 2, y - 2, 5, 5);
    ctx.fillStyle = `rgb(${skin.map(Math.round).join(',')})`; for (const j of [-2, 0, 2]) ctx.fillRect(x - 2, y + j, 4, 1);
  }
}

/** v0.9: someone walking glides with the camera that follows them, instead of hopping from pixel to pixel. Draw what they carry inside it too. */
export function gliding(ctx: Ctx, a: Actor, draw: () => void): void {
  const f = a.x - Math.round(a.x);
  if (!f) { draw(); return; }
  const px = ctx.getTransform().a || 1;
  ctx.save(); ctx.translate(Math.round(f * px) / px, 0); draw(); ctx.restore();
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
