// ─────────────────────────────────────────────────────────────
// CINEMA: a small renderer for cutscenes, separate from the scene engine.
//
// - A SET is a place made of LAYERS at different depths (p): p 0 is the
//   far sky (never moves), p 1 is the ground the characters stand on, more
//   than 1 is the foreground (moves faster than the camera: parallax).
//   Each layer has a still picture (painted once) and/or moving parts
//   (drawn every frame), and may hold puppets.
// - A CARD'S SCRIPT is a list of SHOTS (which set, where the camera starts
//   and ends, how long, how it cuts in) and CUES (a puppet changes pose,
//   face or walks somewhere, at a time from the card's start).
// - The CAMERA has a position, a zoom (screen pixels per set pixel, 1 or
//   more) and a roll (a tilted, "Dutch" angle).
// - Everything is drawn into a small frame (about 360 pixels tall) that the
//   page enlarges with crisp pixels, so it looks like the game's art.
// - Still mode (Background motion Reduced or Off): each card shows its last
//   shot as one held picture.
// ─────────────────────────────────────────────────────────────

import { Puppet } from './puppet';
import { ease, makeCanvas, type Ctx } from './pixel';

export type Cam = { x: number; y: number; zoom: number; roll?: number };
export type Env = {
  /** Seconds since the shot began, slowed by the shot's slow motion. */
  st: number;
  /** Seconds since the card began (for ambient loops). */
  t: number;
  now: number;
  still: boolean;
  fx: ReadonlySet<string>;
  puppets: Record<string, Puppet>;
};
export type Layer = {
  p: number;
  paint?: (ctx: Ctx) => void;
  draw?: (ctx: Ctx, env: Env) => void;
  /** Puppets standing in this layer, drawn after its moving parts. */
  cast?: string[];
};
export type SetDef = {
  id: string; w: number; h: number; bg: string;
  layers: Layer[];
  /** The people in this set, made fresh for every card. */
  cast?: () => Record<string, Puppet>;
};
export type Shot = {
  at: number; dur: number; set: string;
  from: Cam; to: Cam;
  ease?: keyof typeof ease;
  /** How the shot comes in: a hard cut (default), a soft crossfade, a white flash or a dip to black. */
  cut?: 'cut' | 'fade' | 'flash' | 'dip';
  /** Slow motion: 0.3 = 30% speed for puppets and effects. */
  slow?: number;
  /** Camera shake in frame pixels. */
  shake?: number;
  /** A handheld drift, in frame pixels. */
  hand?: number;
  fx?: string[];
  /** The subject's x in the set: on a narrow (phone, upright) screen the camera centres on it instead. */
  focus?: number;
  /** Something drawn on the screen itself, not in the set (the champagne tray in the waiter's view). */
  overlay?: (ctx: Ctx, W: number, H: number, env: Env) => void;
};
export type Cue = { at: number; who: string; pose?: string; face?: string; dir?: 1 | -1; walkTo?: number; speed?: number; place?: number; show?: boolean };
export type CardScript = { shots: Shot[]; cues: Cue[] };

type SetInstance = { def: SetDef; stills: (HTMLCanvasElement | null)[]; live: ([HTMLCanvasElement, Ctx] | null)[] };

export class Stage {
  private sets = new Map<string, SetInstance>();
  private script: CardScript = { shots: [], cues: [] };
  private puppets: Record<string, Puppet> = {};
  private start = 0; private lastNow = 0; private cueIndex = 0; private shotIndex = -1; private shotStart = 0;
  private prev: [HTMLCanvasElement, Ctx]; private prevAt = -1e9; private prevKind: Shot['cut'] = 'cut';
  private raf = 0; private played = false;
  still = false;
  W = 640; H = 360;
  /** Where the camera's point sits on the screen, from the top (0.5 = the middle). The story aims above its text panel. */
  aim = 0.5;

  constructor(private canvas: HTMLCanvasElement, private defs: Record<string, SetDef>) {
    this.prev = makeCanvas(1, 1);
  }

  resize(W: number, H: number): void {
    this.W = Math.max(64, Math.round(W)); this.H = Math.max(64, Math.round(H));
    this.canvas.width = this.W; this.canvas.height = this.H;
    this.prev = makeCanvas(this.W, this.H);
  }

  private instance(id: string): SetInstance {
    let s = this.sets.get(id);
    if (s) return s;
    const def = this.defs[id];
    s = {
      def,
      stills: def.layers.map((l) => { if (!l.paint) return null; const [c, x] = makeCanvas(def.w, def.h); l.paint(x); return c; }),
      live: def.layers.map((l) => (l.draw || l.cast ? makeCanvas(def.w, def.h) : null)),
    };
    this.sets.set(id, s);
    return s;
  }

  /** Paints every set now (so the first cut never waits). */
  warm(): void { for (const id of Object.keys(this.defs)) this.instance(id); }

  play(script: CardScript): void {
    this.script = script;
    this.start = performance.now(); this.lastNow = this.start;
    this.cueIndex = 0; this.shotIndex = -1;
    // Cards cross-fade into each other (or flash or dip, if the first shot says so).
    const first = script.shots[0]?.cut ?? 'fade';
    if (this.played && first !== 'cut') { this.prev[1].drawImage(this.canvas, 0, 0); this.prevAt = this.start; this.prevKind = first; }
    else this.prevAt = -1e9;
    this.played = true;
    // Each card starts with fresh people in every set it uses.
    this.puppets = {};
    for (const id of new Set(script.shots.map((s) => s.set))) Object.assign(this.puppets, this.defs[id].cast?.() ?? {});
    if (this.still) this.applyAllCues();
    if (!this.raf) this.loop();
  }

  stop(): void { cancelAnimationFrame(this.raf); this.raf = 0; }

  /** The frame as a picture (the viral post uses the spill). */
  grab(): string { try { return this.canvas.toDataURL('image/png'); } catch { return ''; } }

  private applyCue(c: Cue): void {
    const p = this.puppets[c.who];
    if (!p) return;
    if (c.place !== undefined) p.place(c.place);
    if (c.show !== undefined) p.visible = c.show;
    p.set(c.pose, c.face, c.dir);
    if (c.walkTo !== undefined) { if (this.still) p.place(c.walkTo); else p.walkTo(c.walkTo, c.speed); }
  }
  private applyAllCues(): void { for (const c of this.script.cues) this.applyCue(c); this.cueIndex = this.script.cues.length; }

  private loop = (): void => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dtReal = Math.min(0.1, (now - this.lastNow) / 1000);
    this.lastNow = now;
    const shots = this.script.shots;
    if (!shots.length) return;
    const last = shots[shots.length - 1];
    // Still: the card's last shot, held at its end.
    const T = this.still ? last.at + last.dur : now - this.start;

    // Which shot is on.
    let i = 0;
    while (i + 1 < shots.length && shots[i + 1].at <= T) i++;
    const shot = shots[i];
    if (i !== this.shotIndex) {
      if (this.shotIndex >= 0 && shot.cut && shot.cut !== 'cut') { this.prev[1].drawImage(this.canvas, 0, 0); this.prevAt = now; this.prevKind = shot.cut; }
      this.shotIndex = i; this.shotStart = shot.at;
    }
    const slow = shot.slow ?? 1;

    // Cues that are due.
    while (!this.still && this.cueIndex < this.script.cues.length && this.script.cues[this.cueIndex].at <= T) this.applyCue(this.script.cues[this.cueIndex++]);
    if (!this.still) for (const p of Object.values(this.puppets)) p.step(dtReal * slow);

    const local = Math.max(0, T - this.shotStart);
    const k = shot.dur > 0 ? ease[shot.ease ?? 'inOut'](Math.min(1, local / shot.dur)) : 1;
    const lerp = (a: number, b: number) => a + (b - a) * k;
    const cam: Cam = this.still ? shot.to : { x: lerp(shot.from.x, shot.to.x), y: lerp(shot.from.y, shot.to.y), zoom: lerp(shot.from.zoom, shot.to.zoom), roll: lerp(shot.from.roll ?? 0, shot.to.roll ?? 0) };
    // An upright screen shows a thin slice of the set: keep the subject in it.
    if (shot.focus !== undefined && this.W < this.H * 1.1) cam.x = shot.focus;
    const env: Env = { st: (local / 1000) * slow, t: T / 1000, now, still: this.still, fx: new Set(shot.fx ?? []), puppets: this.puppets };
    this.draw(shot, cam, env);
  };

  private draw(shot: Shot, cam: Cam, env: Env): void {
    const { W, H } = this;
    const ctx = this.canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const set = this.instance(shot.set);
    const def = set.def;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = def.bg;
    ctx.fillRect(0, 0, W, H);

    // Shake and a handheld drift (frame pixels).
    let sx = 0, sy = 0;
    if (!env.still) {
      if (shot.shake) { const d = Math.max(0, 1 - env.st / 0.6); sx += (Math.random() - 0.5) * 2 * shot.shake * d; sy += (Math.random() - 0.5) * 2 * shot.shake * d; }
      if (shot.hand) { sx += Math.sin(env.t * 0.9) * shot.hand + Math.sin(env.t * 2.3) * shot.hand * 0.3; sy += Math.cos(env.t * 0.7) * shot.hand * 0.6; }
    }

    def.layers.forEach((layer, n) => {
      const zp = Math.pow(cam.zoom, layer.p);
      const cx = def.w / 2 + (cam.x - def.w / 2) * layer.p;
      const cy = def.h / 2 + (cam.y - def.h / 2) * layer.p;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.translate(Math.round(W / 2 + sx * layer.p), Math.round(H * this.aim + sy * layer.p));
      if (cam.roll) ctx.rotate((cam.roll * Math.PI) / 180);
      ctx.scale(zp, zp);
      ctx.translate(-cx, -cy);
      const still = set.stills[n];
      if (still) ctx.drawImage(still, 0, 0);
      const live = set.live[n];
      if (live) {
        const [lc, lx] = live;
        lx.clearRect(0, 0, lc.width, lc.height);
        layer.draw?.(lx, env);
        for (const id of layer.cast ?? []) env.puppets[id]?.draw(lx, env.now, env.still);
        ctx.drawImage(lc, 0, 0);
      }
    });

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    shot.overlay?.(ctx, W, H, env);

    // How the shot came in.
    const since = (env.now - this.prevAt) / 1000;
    if (!env.still && since < 0.6) {
      if (this.prevKind === 'fade') { ctx.globalAlpha = 1 - since / 0.45; if (ctx.globalAlpha > 0) ctx.drawImage(this.prev[0], 0, 0); }
      else if (this.prevKind === 'flash') { ctx.globalAlpha = Math.max(0, 1 - since / 0.6); ctx.fillStyle = '#fff8e8'; ctx.fillRect(0, 0, W, H); }
      else if (this.prevKind === 'dip') { ctx.globalAlpha = Math.max(0, 1 - since / 0.5); ctx.fillStyle = '#04060d'; ctx.fillRect(0, 0, W, H); }
      ctx.globalAlpha = 1;
    }
  }
}
