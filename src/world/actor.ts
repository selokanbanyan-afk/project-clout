// ─────────────────────────────────────────────────────────────
// ACTORS IN A SCENE (M12-2, ADR-039): a character standing, posing and
// walking on a scene's floor, following the package's own example
// (player-example.js): 70 px a second; face front, glance, turn, walk;
// poses blend over 0.22 s; breathing and blinking.
//
// `wander` is the Studio's idle: every few seconds the character
// either walks somewhere or takes an idle pose (the package's list).
// `pose` holds a pose and face (the composer, hangouts). `phone` uses
// the phone. A click on the floor walks there.
// Positions are the point between the feet, in scene units (440 × 216).
// ─────────────────────────────────────────────────────────────

import { POSE_LOOPS } from '../data/look';
import { CT, toNeon, type NeonSkeleton, type RigCharacter } from '../character/characterAssets';
import { WALK_AREA } from '../data/sceneMap';

const SPEED = 70, TURN = 0.45, BLEND = 0.22;
/** Idle poses the Studio character drifts through (the package's own list, Neon ids). */
const IDLE_POSES = ['model', 'sass', 'wave', 'peace', 'selfie', 'shrug', 'stand', 'relaxed', 'pockets', 'hips', 'crossed', 'think', 'hair_flip', 'lean'];
const ease = (k: number) => k * k * (3 - 2 * k);

export type ActorMode =
  | { kind: 'wander' }
  | { kind: 'phone' }
  | { kind: 'pose'; pose: string; expression: string }
  /** Videos: walk to the target set with goTo, then hold the pose (no wandering). */
  | { kind: 'go'; pose: string; expression: string };

export type ActorImage = { data: Uint8ClampedArray; width: number; height: number };

export class Actor {
  x: number; y: number; tx: number; ty: number;
  dir: 1 | -1;
  private turn = 0; private gait = 0; private dist = 0; private t = 0;
  private last = ''; private from: NeonSkeleton | null = null; private t0 = 0; private g: NeonSkeleton | null = null;
  private auto = 'stand'; private next = 2;
  /** The last frame drawn (for clicks: is this pixel the character?). */
  frame: ActorImage | null = null;

  /** Preview 17: the right edge one may walk to in a room wider than the screen (picture pixels); unset = 440's. */
  maxX?: number;
  /** Playtest (Dec 21): walking in to a held pose (walkIn); the pose shows once there. */
  private arriving = false;
  /** Where the scene last asked this character to stand (SceneView: walking to a new spot, v0.8 event scenes). */
  spot?: number;
  /** Playtest (Dec 21): glance the way the character faces while holding a pose (two people talking). */
  look = false;

  constructor(public character: RigCharacter, public mode: ActorMode, x: number, y = WALK_AREA.standY, dir: 1 | -1 = 1) {
    this.x = this.tx = x; this.y = this.ty = y; this.dir = dir;
  }

  goTo(x: number, y = this.y): void {
    this.tx = Math.min(this.maxX ?? WALK_AREA.maxX, Math.max(WALK_AREA.minX, x));
    this.ty = Math.min(WALK_AREA.maxY, Math.max(WALK_AREA.minY, y));
    this.next = this.t + 5;
  }

  /** Puts the character somewhere at once (entering a place). */
  place(x: number, y = WALK_AREA.standY): void {
    this.x = this.tx = x; this.y = this.ty = y; this.turn = this.gait = 0; this.arriving = false;
  }

  /** Walks to x (on the current line) even while holding a pose: entering a scene. Unclamped, like place. */
  walkIn(x: number): void { this.tx = x; this.ty = this.y; this.arriving = true; }

  /** Still walking in (walkIn), so a new pose should not move the character back. */
  get entering(): boolean { return this.arriving; }

  get walking(): boolean { return this.turn > 0; }

  step(dt: number, random: () => number = Math.random): void {
    this.t += dt;
    // Wandering: once standing still and the moment has passed, walk somewhere or take a pose.
    if (this.mode.kind === 'wander' && Math.hypot(this.tx - this.x, this.ty - this.y) <= 1 && !this.walking && this.t >= this.next) {
      if (random() < 0.5) { this.tx = 70 + random() * 230; this.ty = WALK_AREA.minY + 1 + random() * 11; }
      else this.auto = IDLE_POSES[Math.floor(random() * IDLE_POSES.length)];
      this.next = this.t + 2.6 + random() * 2.4;
    }
    if (this.arriving && Math.hypot(this.tx - this.x, this.ty - this.y) <= 1 && this.gait === 0) this.arriving = false;
    if (this.mode.kind !== 'wander' && this.mode.kind !== 'go' && !this.arriving) { this.tx = this.x; this.ty = this.y; }
    const dx = this.tx - this.x, dy = this.ty - this.y, left = Math.hypot(dx, dy), want = Math.abs(dx) > 1 ? (Math.sign(dx) as 1 | -1) : this.dir;
    // Face front before turning the other way.
    if (left > 1 && want !== this.dir && this.turn > 0) { this.turn = Math.max(0, this.turn - dt / TURN); this.gait = 0; return; }
    if (left > 1) { this.dir = want; this.turn = Math.min(1, this.turn + dt / TURN); }
    else { this.gait = Math.max(0, this.gait - dt * 6); if (!this.gait) this.turn = Math.max(0, this.turn - dt / TURN); }
    if (left > 1 && this.turn === 1) {
      this.gait = Math.min(1, this.gait + dt * 6);
      const s = Math.min(left, SPEED * this.gait * dt);
      this.x += (dx / left) * s; this.y += (dy / left) * s; this.dist += s;
    }
  }

  /** One frame: the 128 × 192 render (feet at 64, 186). */
  render(still = false): ActorImage {
    const m = this.mode;
    const pose = this.walking ? 'stand' : m.kind === 'phone' ? 'phone' : m.kind === 'pose' || m.kind === 'go' ? m.pose : this.auto;
    const expression = m.kind === 'pose' || m.kind === 'go' ? m.expression : 'calm';
    const n = toNeon(this.character, pose, expression);
    const t = still ? 0 : this.t;
    let g = CT.solve(CT.styles.neon, n.character, n.pose, t);
    const loop = POSE_LOOPS[n.pose];
    if (loop && !still) g = CT.mix(g, CT.solve(CT.styles.neon, n.character, loop[0], t), (1 - Math.cos((t / loop[1]) * Math.PI)) / 2);
    if (n.pose !== this.last) { this.from = this.g; this.t0 = this.t; this.last = n.pose; }
    const k = (this.t - this.t0) / BLEND;
    if (this.from && k < 1) g = CT.mix(this.from, g, ease(k)); else this.from = null;
    this.g = g;
    const o = { dir: this.dir, expression: n.expression, blink: !still && this.t % 3.9 < 0.14 };
    const r = this.turn >= 0.68
      ? CT.renderSide(n.character, { ...o, phase: this.dist / CT.stride, gait: this.gait })
      : CT.render(n.character, { ...o, style: 'neon', pose: n.pose, skeleton: g, turn: this.turn > 0.32 ? 'head' : this.walking || this.look ? 'look' : undefined });
    this.frame = { data: new Uint8ClampedArray(r.data), width: r.width, height: r.height };
    return this.frame;
  }

  /** Is this scene point on the character (its drawn pixels)? */
  hit(sx: number, sy: number): boolean {
    const f = this.frame;
    if (!f) return false;
    const fx = Math.round(sx - (Math.round(this.x) - 64)), fy = Math.round(sy - (Math.round(this.y) - 186));
    if (fx < 0 || fy < 0 || fx >= f.width || fy >= f.height) return false;
    // A little slack around thin limbs.
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      const x = fx + ox, y = fy + oy;
      if (x >= 0 && y >= 0 && x < f.width && y < f.height && f.data[(y * f.width + x) * 4 + 3]) return true;
    }
    return false;
  }
}
