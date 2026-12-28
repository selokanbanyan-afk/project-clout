// ─────────────────────────────────────────────────────────────
// CINEMA 2: the cutscene renderer, rebuilt for one pixel density.
//
// - A frame is about 480 × 270 art pixels: as many as fit the screen at
//   a whole-number enlargement, so every art pixel on screen is the same
//   size. Nothing in a set is scaled.
// - v0.9 (ADR-083): the canvas has the screen's own resolution and the art is
//   drawn onto it enlarged, so the CAMERA MOVES BY SCREEN PIXELS, not by art
//   pixels (which are 3 to 8 screen pixels wide: that was the jumping). Things
//   in a set still sit on whole art pixels; only the camera glides.
// - A close-up is a 2× shot: every art pixel twice as large.
// - A SET is layers at depths (p): 0 never moves, 1 is the floor the
//   people stand on, above 1 is in front of the lens. Each layer is a
//   picture (from art/, made with pxl, or a place from the game's own
//   scene engine: backdrops.ts) and/or live drawing.
// - TIME runs in fixed 1/60 s steps from the card's start, so the same
//   moment always looks the same (a frozen frame, a still for Reduced
//   motion, the contact sheet). Slow motion slows the "story time" that
//   people and effects use; the camera keeps real time.
// - v0.9 (mobile): a frozen frame (motion Off, a held still) is drawn again when the page shows
//   again (iOS can throw a canvas's pixels away while it is hidden) or its canvas comes back.
// ─────────────────────────────────────────────────────────────

import { playCue } from '../../audio/engine';
import { downloadPicture } from '../../utils/download';
import type { Sfx } from './sound';

export type Ctx = CanvasRenderingContext2D;
export type Cam = { x: number; y: number };
export type Env = {
  /** Real milliseconds since the card began. */
  T: number;
  /** Story seconds (slowed by slow motion). */
  S: number;
  shot: Shot;
  zoom: number;
  /** The set point (at depth 1) in the view's top left corner, in whole pixels: set x − ox = view x. */
  ox: number; oy: number;
  /** The rest of it (0 to 1): how far the camera has glided past that pixel. Anything drawn over the picture that belongs to the set (a speech bubble) moves by this too: `near()` in kit.ts. */
  fx: number; fy: number;
  /** The view's size in its own pixels. */
  vw: number; vh: number;
};
export type LayerDef = {
  id: string;
  p: number;
  /** A picture for the layer (a URL, loaded once). */
  src?: string;
  /** A picture made when the card loads (a place of the game, moments/backdrops.ts). */
  make?: { key: string; draw: () => Promise<HTMLCanvasElement | null> };
  /** `src` only stands in for the made picture with this key: not loaded or drawn once that one is there. */
  spare?: string;
  /** The picture goes on past both its sides, turned round, for screens wider than it is (ADR-105). */
  mirror?: boolean;
  /** Live drawing in the layer's own coordinates. */
  draw?: (ctx: Ctx, env: Env) => void;
};
export type SetDef = { id: string; w: number; h: number; bg: string; ref: Cam; layers: LayerDef[];
  /** The picture fills exactly w × h: the camera (and its shake) stops at the edges, so no screen shape ever sees past them (ADR-105). */
  walls?: boolean };
/** Where a view's edge may be, so that all of it is inside the picture. A picture smaller than the view: left as it was. */
export const inside = (edge: number, view: number, size: number): number => (view > size ? edge : Math.min(size - view, Math.max(0, edge)));
export type Shot = {
  id: string;
  at: number; dur: number;
  from: Cam; to: Cam;
  /** 1 (wide) or 2 (close-up). */
  zoom?: 1 | 2;
  cut?: 'cut' | 'flash' | 'dip';
  ease?: 'linear' | 'inOut' | 'out' | 'in';
  /** Shake in screen pixels, fading over `shakeMs`. */
  shake?: number; shakeMs?: number;
  /** The subject's x: on an upright (phone) screen the camera centres on it. */
  focus?: number | ((T: number) => number);
  /** A camera that follows something (overrides from/to). */
  track?: () => Cam;
  /** Drawn over the picture, in the view's own pixels (a phone's camera screen, a vignette). */
  overlay?: (ctx: Ctx, w: number, h: number, env: Env) => void;
  /** This shot's own set (default: the timeline's). */
  set?: SetDef;
};
export type Timeline = {
  set: SetDef;
  shots: Shot[];
  /** Story-time speed: [from ms, to ms, rate] (1 = normal). */
  slow?: [number, number, number][];
  /** One step of the world in story time (people, glasses, drips). */
  step: (dt: number, S: number, T: number) => void;
  /** Things that happen at a moment (real ms). */
  events: { at: number; run: () => void }[];
  /** v0.9 (ADR-077): the card's sounds, a cue sheet in real ms (story/cinema/sound.ts). Played only while the card really plays. */
  sfx?: Sfx[];
  /** Also a sound for every shot that cuts in with a flash (`cutFlash`) or shakes (`thump`). Default true; false when the sheet covers them. */
  autoSfx?: boolean;
  /** The still frame for Reduced/Off motion (real ms). */
  still: number;
  /** When the card's action is over (real ms): a click before this jumps here. Default: 2.5 s into the last shot. */
  end?: number;
  reset: () => void;
  /** Drawn over every shot, in the view's own pixels (speech bubbles, big lettering). */
  hud?: (ctx: Ctx, env: Env) => void;
};

const EASE = {
  linear: (k: number) => k,
  inOut: (k: number) => k * k * (3 - 2 * k),
  out: (k: number) => 1 - Math.pow(1 - k, 3),
  in: (k: number) => k * k * k,
};
const DT = 1000 / 60;
/** The largest canvas, in pixels (iOS refuses more than about 16.7 million). */
const MAX_CANVAS = 16_000_000;
/** A made picture gets this long (ms) before its stand-in is used, so a card never waits on it. */
const MAKE_MS = 6000;
/** The longest a cutscene waits for its own pictures before it starts without them (they still come in when they arrive; ms). */
const LATE_MS = 8000;

/** v0.9 (mobile): the stages made so far (weakly held: a stage nobody keeps goes away as before). */
const stages = new Set<WeakRef<Stage>>();
let listening = false;
function redrawStages(): void {
  if (document.visibilityState === 'hidden') return;
  for (const ref of stages) { const st = ref.deref(); if (st) st.redraw(); else stages.delete(ref); }
}
function remember(st: Stage, canvas: HTMLCanvasElement): void {
  stages.add(new WeakRef(st));
  canvas.addEventListener('contextrestored', redrawStages);
  if (listening || typeof window === 'undefined') return;
  listening = true;
  document.addEventListener('visibilitychange', redrawStages);
  window.addEventListener('pageshow', redrawStages);
}

export class Stage {
  /** The frame's size in its own pixels, and how many screen pixels each one takes. */
  W = 480; H = 270; scale = 1;
  /** Where the camera's point sits, from the top (the text panel covers the bottom third). */
  aim = 0.4;
  debug = false;
  /** Unpainted pixels found in the last frame (debug only). */
  holes = 0;

  private tl: Timeline | null = null;
  private images = new Map<string, HTMLImageElement>();
  private made = new Map<string, HTMLCanvasElement>();
  private ctx: Ctx;
  /** Canvas pixels per art pixel: the enlargement, or an even part of it on enormous screens. */
  private res = 1;
  private T = 0; private S = 0; private eventIx = 0;
  /** The card's sounds (sorted), and the moment they have been heard up to. */
  private sounds: Sfx[] = []; private heardT = Infinity;
  private start = 0; private lastFrame = 0; private raf = 0; private frozen: number | null = null;
  private lastShot = -1; private cutAt = -1e9; private cutKind: Shot['cut'] = 'cut';

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    remember(this, canvas);
  }

  /** v0.9 (mobile): a frozen frame on screen is drawn again (a playing card draws on its next frame anyway). */
  redraw(): void {
    if (this.frozen !== null && this.tl && this.canvas.isConnected) this.draw();
  }

  /** Fits the frame to a box (CSS pixels): the largest whole-number enlargement whose frame is at most 270 tall. */
  fit(cssW: number, cssH: number, dpr = window.devicePixelRatio || 1): void {
    const devW = Math.round(cssW * dpr), devH = Math.round(cssH * dpr);
    this.scale = Math.max(1, Math.ceil(devH / 270));
    this.H = Math.ceil(devH / this.scale); this.W = Math.ceil(devW / this.scale);
    this.res = this.scale;
    while (this.res > 1 && (this.scale % this.res || this.W * this.H * this.res ** 2 > MAX_CANVAS)) this.res--;
    this.canvas.width = this.W * this.res; this.canvas.height = this.H * this.res;
    this.canvas.style.width = `${(this.W * this.scale) / dpr}px`;
    this.canvas.style.height = `${(this.H * this.scale) / dpr}px`;
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    if (this.frozen !== null) this.draw();
  }

  /** Loads the set's pictures. */
  async load(...sets: SetDef[]): Promise<void> {
    const layers = sets.flatMap((s) => s.layers).filter((l, i, all) => all.indexOf(l) === i);
    await Promise.all(layers.map(async ({ make }) => {
      if (!make || this.made.has(make.key)) return;
      const pic = await Promise.race([make.draw().catch(() => null), new Promise<null>((ok) => setTimeout(() => ok(null), MAKE_MS))]);
      if (pic) this.made.set(make.key, pic);
    }));
    await Promise.all(layers.map(async (l) => {
      if (!l.src || this.images.has(l.src) || (l.spare && this.made.has(l.spare))) return;
      // A failed or stalled picture is asked for again (utils/download.ts); the scene waits for it at most LATE_MS.
      const got = downloadPicture(l.src).then((img) => { this.images.set(l.src!, img); }, () => undefined);
      await Promise.race([got, new Promise((ok) => setTimeout(ok, LATE_MS))]);
    }));
  }

  /** Plays a card from its start, or from a later moment (`from`), or shows one frozen moment. */
  play(tl: Timeline, frozenAt: number | null = null, from = 0): void {
    this.tl = tl;
    tl.reset();
    this.T = 0; this.S = 0; this.eventIx = 0; this.lastShot = -1; this.cutAt = -1e9;
    this.frozen = frozenAt;
    // The card's sounds, in time order. Heard from the start of a real play only: a jump begins after
    // `from`, and a frozen still (motion Off) or a snapshot hears nothing.
    this.sounds = soundsOf(tl);
    this.heardT = frozenAt !== null ? Infinity : from > 0 ? from - 1 : -1;
    if (frozenAt !== null) { this.advance(frozenAt); this.draw(); cancelAnimationFrame(this.raf); this.raf = 0; return; }
    if (from > 0) { this.advance(from); this.lastShot = this.shotAt(this.T); } // no flash or dip when jumping ahead
    this.start = performance.now() - from;
    if (!this.raf) this.loop();
  }

  /** Real milliseconds since the card began. */
  get time(): number { return this.T; }

  /** Jumps a playing card to the end of its action; the picture keeps moving from there. */
  finish(): void {
    const tl = this.tl;
    if (!tl || this.frozen !== null) return;
    const end = endOf(tl);
    if (this.T < end) this.play(tl, null, end);
  }

  /** The sounds whose moment came in this frame (never from play/finish/snapshot, which jump: no bursts). */
  private hear(): void {
    // A frame that jumped far (the tab was hidden, the page stalled) catches up silently: no burst.
    if (this.T - this.heardT <= HEAR_CATCH_UP_MS) for (const s of this.sounds) if (s.at > this.heardT && s.at <= this.T) playCue(s.cue, 0, true);
    this.heardT = this.T;
  }

  stop(): void { cancelAnimationFrame(this.raf); this.raf = 0; }

  /** The current frame as a picture, one pixel per art pixel. */
  grab(): string { try { return this.small().toDataURL('image/png'); } catch { return ''; } }

  private small(): HTMLCanvasElement {
    const [c, x] = makeCanvas(this.W, this.H);
    x.imageSmoothingEnabled = false;
    x.drawImage(this.canvas, 0, 0, this.W, this.H);
    return c;
  }

  /** Draws one moment into a canvas of the frame's size (for the contact sheet). */
  snapshot(tl: Timeline, at: number): HTMLCanvasElement {
    this.play(tl, at);
    return this.small();
  }

  private rate(T: number): number {
    for (const [a, b, r] of this.tl?.slow ?? []) if (T >= a && T < b) return r;
    return 1;
  }

  /** Runs the world forward to a real time, in fixed steps. */
  private advance(to: number): void {
    const tl = this.tl!;
    while (this.T + DT <= to + 0.01) {
      while (this.eventIx < tl.events.length && tl.events[this.eventIx].at <= this.T) tl.events[this.eventIx++].run();
      const dt = (DT / 1000) * this.rate(this.T);
      this.S += dt;
      tl.step(dt, this.S, this.T);
      this.T += DT;
    }
  }

  private loop = (stamp = performance.now()): void => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.tl) return;
    const gap = stamp - this.lastFrame;
    this.lastFrame = stamp;
    let now = Math.max(0, stamp - this.start);
    // On a 60 Hz screen every frame gets exactly one step: a clock that wanders over the edge of a step gave
    // none, then two, which showed as a stutter. The card's clock follows the screen by a hair instead.
    if (Math.abs(gap - DT) < 2 && Math.abs(now - (this.T + DT)) < DT) { now = this.T + DT; this.start = stamp - now; }
    now = Math.min(now, this.T + 250);
    this.advance(now);
    this.hear();
    // Between two steps (a 120 Hz screen) the camera still moves on.
    this.draw(Math.min(DT, Math.max(0, now - this.T)));
  };

  private shotAt(T: number): number {
    const shots = this.tl!.shots;
    let i = 0;
    while (i + 1 < shots.length && shots[i + 1].at <= T) i++;
    return i;
  }

  /** `ahead`: real ms past the last step, for the camera only. */
  private draw(ahead = 0): void {
    const tl = this.tl!;
    const T = this.T;
    const si = this.shotAt(T);
    const shot = tl.shots[si];
    if (si !== this.lastShot) {
      if (shot.cut && shot.cut !== 'cut') { this.cutAt = shot.at; this.cutKind = shot.cut; }
      this.lastShot = si;
    }
    const z = shot.zoom ?? 1;
    const k = EASE[shot.ease ?? 'inOut'](Math.min(1, Math.max(0, (T + ahead - shot.at) / shot.dur)));
    const cam: Cam = shot.track ? shot.track() : { x: shot.from.x + (shot.to.x - shot.from.x) * k, y: shot.from.y + (shot.to.y - shot.from.y) * k };
    if (shot.focus !== undefined && this.W < this.H * 1.1) cam.x = typeof shot.focus === 'function' ? shot.focus(T) : shot.focus;

    // The view: the frame itself, or half of it for a 2× shot. `px`: canvas pixels per art pixel.
    const vw = Math.ceil(this.W / z), vh = Math.ceil(this.H / z), px = z * this.res;
    const target = this.ctx;
    target.imageSmoothingEnabled = false;
    target.setTransform(px, 0, 0, px, 0, 0);
    target.clearRect(0, 0, vw, vh);
    const set = shot.set ?? tl.set;
    if (!this.debug) { target.fillStyle = set.bg; target.fillRect(0, 0, vw, vh); }

    // Shake: whole pixels, fading, the same every time for a given moment.
    let sx = 0, sy = 0;
    if (shot.shake) {
      const age = T - shot.at, len = shot.shakeMs ?? 500;
      if (age < len) { const a = shot.shake * (1 - age / len); sx = Math.round(Math.sin(T * 0.091) * a); sy = Math.round(Math.cos(T * 0.137) * a * 0.6); }
    }

    if (set.walls) {
      const left = cam.x - vw / 2 - sx, top = cam.y - vh * this.aim - sy;
      cam.x += inside(left, vw, set.w) - left; cam.y += inside(top, vh, set.h) - top;
    }

    // Everything lands on whole screen pixels, so the art stays crisp while the camera glides.
    const snap = (v: number) => Math.round(v * px) / px;
    const wx = snap(cam.x - vw / 2) - sx, wy = snap(cam.y - vh * this.aim) - sy, ox = Math.floor(wx), oy = Math.floor(wy);
    const env: Env = { T, S: this.S, shot, zoom: z, ox, oy, fx: wx - ox, fy: wy - oy, vw, vh };
    const { ref } = set;
    for (const layer of set.layers) {
      const lx = snap(cam.x * layer.p + (1 - layer.p) * ref.x - vw / 2) - sx;
      const ly = snap(cam.y * layer.p + (1 - layer.p) * ref.y - vh * this.aim) - sy;
      target.setTransform(px, 0, 0, px, Math.round(-lx * px), Math.round(-ly * px));
      const made = layer.make && this.made.get(layer.make.key), img = layer.src && !(layer.spare && this.made.has(layer.spare)) ? this.images.get(layer.src) : undefined;
      if (made) target.drawImage(made, 0, 0);
      else if (img?.complete && img.naturalWidth) {
        target.drawImage(img, 0, 0);
        if (layer.mirror) for (const x of [0, img.naturalWidth * 2]) { target.save(); target.translate(x, 0); target.scale(-1, 1); target.drawImage(img, 0, 0); target.restore(); }
      }
      layer.draw?.(target, env);
    }
    target.setTransform(px, 0, 0, px, 0, 0);
    shot.overlay?.(target, vw, vh, env);
    tl.hud?.(target, env);

    if (this.debug) {
      const d = target.getImageData(0, 0, this.canvas.width, this.canvas.height).data;
      let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) n++;
      this.holes = n;
    }
    // How the shot came in.
    const since = T - this.cutAt;
    if (since >= 0 && since < 450) {
      const a = 1 - since / 450;
      this.ctx.globalAlpha = Math.round(a * 8) / 8; // stepped, like a palette fade
      this.ctx.fillStyle = this.cutKind === 'flash' ? '#fff8ec' : '#05040c';
      this.ctx.fillRect(0, 0, vw, vh);
      this.ctx.globalAlpha = 1;
    }
  }
}

/** A timeline's sounds in time order: its cue sheet, plus (unless autoSfx is false) a flash or a thump for shots that cut in with a flash or shake. */
/** A frame that moved further than this (ms) plays no sounds (see hear). */
const HEAR_CATCH_UP_MS = 120;

export function soundsOf(tl: Timeline): Sfx[] {
  const auto: Sfx[] = tl.autoSfx === false ? [] : tl.shots.flatMap((s) => [
    ...(s.cut === 'flash' ? [{ at: s.at, cue: 'cutFlash' as const }] : []),
    ...(s.shake ? [{ at: s.at, cue: 'thump' as const }] : []),
  ]);
  return [...(tl.sfx ?? []), ...auto].sort((a, b) => a.at - b.at);
}

/** When a card's action is over (see Timeline.end). */
export const endOf = (tl: Timeline): number => tl.end ?? Math.max(...tl.shots.map((s) => s.at)) + 2500;

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  return [c, x];
}

/** A small repeatable random sequence. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** A repeatable 0–1 value for a few integers. */
export function hash(a: number, b = 0, c = 0): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/** Is this pixel "on" for a coverage of 0–1 (ordered dither)? */
export const dither = (x: number, y: number, k: number) => k > BAYER[(y & 3) * 4 + (x & 3)];

/** A pixel-art glow: a disc of dithered light (no blur), drawn once and reused. */
const glowCache = new Map<string, HTMLCanvasElement>();
export function glowSprite(r: number, color: string, strength = 0.6): HTMLCanvasElement {
  const key = `${r}${color}${strength}`;
  let c = glowCache.get(key);
  if (c) return c;
  const [cv, x] = makeCanvas(r * 2 + 1, r * 2 + 1);
  x.fillStyle = color;
  for (let y = -r; y <= r; y++) for (let i = -r; i <= r; i++) {
    const d = Math.hypot(i, y) / r;
    if (d <= 1 && dither(i + r, y + r, (1 - d) * (1 - d) * strength)) x.fillRect(i + r, y + r, 1, 1);
  }
  glowCache.set(key, cv);
  return cv;
}
export function drawGlow(ctx: Ctx, cx: number, cy: number, r: number, color: string, strength = 0.6, alpha = 1): void {
  const g = glowSprite(r, color, strength);
  ctx.globalAlpha = alpha;
  ctx.drawImage(g, Math.round(cx - r), Math.round(cy - r));
  ctx.globalAlpha = 1;
}
