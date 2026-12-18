// ─────────────────────────────────────────────────────────────
// PUPPETS: our rig's characters, free to move anywhere in a cutscene.
// The same drawing calls the game's actors use (world/actor.ts): poses
// blend into each other over 0.25 s, the pose's own loop plays, blinks;
// walking uses the rig's side view. A puppet is drawn 1:1 into a set
// (feet at x, y); the camera does any enlarging, so pixels stay square.
// ─────────────────────────────────────────────────────────────

import { CT, toNeon, type NeonSkeleton, type RigCharacter } from '../../src/character/characterAssets';
import { POSE_LOOPS } from '../../src/data/look';
import { makeCanvas } from './pixel';

const BLEND = 0.25, TURN = 0.4;
const smooth = (k: number) => k * k * (3 - 2 * k);

export class Puppet {
  pose = 'stand'; face = 'calm';
  dir: 1 | -1 = 1;
  /** Walking: the target x, pixels a second. */
  private target: number | null = null; private speed = 60;
  private turn = 0; private gait = 0; private dist = 0;
  private t = 0; private from: NeonSkeleton | null = null; private g: NeonSkeleton | null = null; private t0 = 0; private last = '';
  private canvas: HTMLCanvasElement; private ctx: CanvasRenderingContext2D; private drawnAt = -1;
  /** Drawn as a flat silhouette in this colour (background crowds), or as itself. */
  silhouette: string | null = null;
  visible = true;
  /** How often the picture is redrawn (ms): background people less often, to save work. */
  frameMs = 50;

  constructor(public character: RigCharacter, public x: number, public y: number) {
    [this.canvas, this.ctx] = makeCanvas(128, 192);
  }

  set(pose?: string, face?: string, dir?: 1 | -1): void {
    if (pose) this.pose = pose;
    if (face) this.face = face;
    if (dir) this.dir = dir;
  }

  walkTo(x: number, speed = 60): void { this.target = x; this.speed = speed; }
  place(x: number): void { this.x = x; this.target = null; this.turn = 0; this.gait = 0; }
  get walking(): boolean { return this.target !== null; }

  step(dt: number): void {
    this.t += dt;
    if (this.target === null) {
      this.gait = Math.max(0, this.gait - dt * 6);
      if (!this.gait) this.turn = Math.max(0, this.turn - dt / TURN);
      return;
    }
    const dx = this.target - this.x;
    if (Math.abs(dx) < 1) { this.target = null; return; }
    this.dir = dx > 0 ? 1 : -1;
    this.turn = Math.min(1, this.turn + dt / TURN);
    if (this.turn < 1) return;
    this.gait = Math.min(1, this.gait + dt * 6);
    const s = Math.min(Math.abs(dx), this.speed * this.gait * dt);
    this.x += Math.sign(dx) * s; this.dist += s;
  }

  /** The current frame (128 × 192, feet at 64, 186), redrawn about 20 times a second. */
  frame(now: number, still = false): HTMLCanvasElement {
    if (this.drawnAt >= 0 && now - this.drawnAt < this.frameMs) return this.canvas;
    this.drawnAt = now;
    const n = toNeon(this.character, this.pose, this.face);
    const t = still ? 0 : this.t;
    let g = CT.solve(CT.styles.neon, n.character, n.pose, t);
    const loop = POSE_LOOPS[n.pose];
    if (loop && !still) g = CT.mix(g, CT.solve(CT.styles.neon, n.character, loop[0], t), (1 - Math.cos((t / loop[1]) * Math.PI)) / 2);
    if (n.pose !== this.last) { this.from = this.g; this.t0 = this.t; this.last = n.pose; }
    const k = (this.t - this.t0) / BLEND;
    if (this.from && k < 1) g = CT.mix(this.from, g, smooth(k)); else this.from = null;
    this.g = g;
    const o = { dir: this.dir, expression: n.expression, blink: !still && this.t % 3.7 < 0.13 };
    const r = this.turn >= 0.68
      ? CT.renderSide(n.character, { ...o, phase: this.dist / CT.stride, gait: this.gait })
      : CT.render(n.character, { ...o, style: 'neon', pose: n.pose, skeleton: g, turn: this.turn > 0.32 ? 'head' : undefined });
    const img = new ImageData(new Uint8ClampedArray(r.data), r.width, r.height);
    this.ctx.clearRect(0, 0, 128, 192);
    this.ctx.putImageData(img, 0, 0);
    if (this.silhouette) {
      this.ctx.globalCompositeOperation = 'source-in';
      this.ctx.fillStyle = this.silhouette;
      this.ctx.fillRect(0, 0, 128, 192);
      this.ctx.globalCompositeOperation = 'source-over';
    }
    return this.canvas;
  }

  /** Draws the puppet into a set's layer at whole pixels. */
  draw(ctx: CanvasRenderingContext2D, now: number, still = false): void {
    if (!this.visible) return;
    ctx.drawImage(this.frame(now, still), Math.round(this.x) - 64, Math.round(this.y) - 186);
  }
}
