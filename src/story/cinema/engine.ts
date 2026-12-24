// ─────────────────────────────────────────────────────────────
// CINEMA 2: the cutscene renderer, rebuilt for one pixel density.
//
// - Every frame is drawn small (about 480 × 270: as many whole pixels
//   as fit the screen at a whole-number enlargement) and the page shows
//   it enlarged by that whole number, so every pixel on screen is the
//   same size. Nothing in a set is scaled.
// - A close-up is a 2× shot: the whole frame is drawn at half size and
//   doubled (still one pixel size within the shot).
// - A SET is layers at depths (p): 0 never moves, 1 is the floor the
//   people stand on, above 1 is in front of the lens. Each layer is a
//   picture (from art/, made with pxl) and/or live drawing. Layers move
//   by whole pixels, so they never shimmer.
// - TIME runs in fixed 1/60 s steps from the card's start, so the same
//   moment always looks the same (a frozen frame, a still for Reduced
//   motion, the contact sheet). Slow motion slows the "story time" that
//   people and effects use; the camera keeps real time.
// - v0.9 (mobile): a frozen frame (motion Off, a held still) is drawn again when the page shows
//   again (iOS can throw a canvas's pixels away while it is hidden) or its canvas comes back.
// ─────────────────────────────────────────────────────────────

import { playCue } from '../../audio/engine';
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
  /** The set point (at depth 1) in the view's top left corner: set x − ox = view x. */
  ox: number; oy: number;
  /** The view's size in its own pixels. */
  vw: number; vh: number;
};
export type LayerDef = {
  id: string;
  p: number;
  /** A picture for the layer (a URL, loaded once). */
  src?: string;
  /** Live drawing in the layer's own coordinates. */
  draw?: (ctx: Ctx, env: Env) => void;
};
export type SetDef = { id: string; w: number; h: number; bg: string; ref: Cam; layers: LayerDef[] };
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
  private ctx: Ctx;
  private half: [HTMLCanvasElement, Ctx];
  private T = 0; private S = 0; private eventIx = 0;
  /** The card's sounds (sorted), and the moment they have been heard up to. */
  private sounds: Sfx[] = []; private heardT = Infinity;
  private start = 0; private raf = 0; private frozen: number | null = null;
  private lastShot = -1; private cutAt = -1e9; private cutKind: Shot['cut'] = 'cut';

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.half = makeCanvas(1, 1);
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
    this.canvas.width = this.W; this.canvas.height = this.H;
    this.canvas.style.width = `${(this.W * this.scale) / dpr}px`;
    this.canvas.style.height = `${(this.H * this.scale) / dpr}px`;
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    if (this.frozen !== null) this.draw();
  }

  /** Loads the set's pictures. */
  async load(...sets: SetDef[]): Promise<void> {
    await Promise.all(sets.flatMap((s) => s.layers).filter((l, i, all) => all.indexOf(l) === i).filter((l) => l.src && !this.images.has(l.src)).map((l) => new Promise<void>((ok) => {
      const img = new Image();
      img.onload = () => ok(); img.onerror = () => ok();
      img.src = l.src!;
      this.images.set(l.src!, img);
    })));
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

  /** The current frame as a picture. */
  grab(): string { try { return this.canvas.toDataURL('image/png'); } catch { return ''; } }

  /** Draws one moment into a canvas of the frame's size (for the contact sheet). */
  snapshot(tl: Timeline, at: number): HTMLCanvasElement {
    this.play(tl, at);
    const [c, x] = makeCanvas(this.W, this.H);
    x.drawImage(this.canvas, 0, 0);
    return c;
  }

  private rate(T: number): number {
    for (const [a, b, r] of this.tl?.slow ?? []) if (T >= a && T < b) return r;
    return 1;
  }

  /** Runs the world forward to a real time, in fixed steps. */
  private advance(to: number): void {
    const tl = this.tl!;
    while (this.T + DT <= to) {
      while (this.eventIx < tl.events.length && tl.events[this.eventIx].at <= this.T) tl.events[this.eventIx++].run();
      const dt = (DT / 1000) * this.rate(this.T);
      this.S += dt;
      tl.step(dt, this.S, this.T);
      this.T += DT;
    }
  }

  private loop = (): void => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.tl) return;
    this.advance(Math.min(performance.now() - this.start, this.T + 250));
    this.hear();
    this.draw();
  };

  private shotAt(T: number): number {
    const shots = this.tl!.shots;
    let i = 0;
    while (i + 1 < shots.length && shots[i + 1].at <= T) i++;
    return i;
  }

  private draw(): void {
    const tl = this.tl!;
    const T = this.T;
    const si = this.shotAt(T);
    const shot = tl.shots[si];
    if (si !== this.lastShot) {
      if (shot.cut && shot.cut !== 'cut') { this.cutAt = shot.at; this.cutKind = shot.cut; }
      this.lastShot = si;
    }
    const z = shot.zoom ?? 1;
    const k = EASE[shot.ease ?? 'inOut'](Math.min(1, Math.max(0, (T - shot.at) / shot.dur)));
    const cam: Cam = shot.track ? shot.track() : { x: shot.from.x + (shot.to.x - shot.from.x) * k, y: shot.from.y + (shot.to.y - shot.from.y) * k };
    if (shot.focus !== undefined && this.W < this.H * 1.1) cam.x = typeof shot.focus === 'function' ? shot.focus(T) : shot.focus;

    // The view: the frame itself, or half of it for a 2× shot.
    const vw = Math.ceil(this.W / z), vh = Math.ceil(this.H / z);
    let target: Ctx = this.ctx;
    if (z > 1) {
      if (this.half[0].width !== vw || this.half[0].height !== vh) this.half = makeCanvas(vw, vh);
      target = this.half[1];
    }
    target.setTransform(1, 0, 0, 1, 0, 0);
    target.clearRect(0, 0, vw, vh);
    const set = shot.set ?? tl.set;
    if (!this.debug) { target.fillStyle = set.bg; target.fillRect(0, 0, vw, vh); }

    // Shake: whole pixels, fading, the same every time for a given moment.
    let sx = 0, sy = 0;
    if (shot.shake) {
      const age = T - shot.at, len = shot.shakeMs ?? 500;
      if (age < len) { const a = shot.shake * (1 - age / len); sx = Math.round(Math.sin(T * 0.091) * a); sy = Math.round(Math.cos(T * 0.137) * a * 0.6); }
    }

    const env: Env = { T, S: this.S, shot, zoom: z, ox: Math.round(cam.x - vw / 2) - sx, oy: Math.round(cam.y - vh * this.aim) - sy, vw, vh };
    const { ref } = set;
    for (const layer of set.layers) {
      const lx = Math.round(cam.x * layer.p + (1 - layer.p) * ref.x - vw / 2) - sx;
      const ly = Math.round(cam.y * layer.p + (1 - layer.p) * ref.y - vh * this.aim) - sy;
      target.setTransform(1, 0, 0, 1, -lx, -ly);
      const img = layer.src ? this.images.get(layer.src) : undefined;
      if (img?.complete && img.naturalWidth) target.drawImage(img, 0, 0);
      layer.draw?.(target, env);
    }
    target.setTransform(1, 0, 0, 1, 0, 0);
    shot.overlay?.(target, vw, vh, env);
    tl.hud?.(target, env);

    if (this.debug) {
      const d = target.getImageData(0, 0, vw, vh).data;
      let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) n++;
      this.holes = n;
    }
    if (z > 1) { this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.imageSmoothingEnabled = false; this.ctx.drawImage(this.half[0], 0, 0, vw * z, vh * z); }

    // How the shot came in.
    const since = T - this.cutAt;
    if (since >= 0 && since < 450) {
      const a = 1 - since / 450;
      this.ctx.globalAlpha = Math.round(a * 8) / 8; // stepped, like a palette fade
      this.ctx.fillStyle = this.cutKind === 'flash' ? '#fff8ec' : '#05040c';
      this.ctx.fillRect(0, 0, this.W, this.H);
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
