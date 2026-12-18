// ─────────────────────────────────────────────────────────────
// PIXEL PAINTING HELPERS for the cutscene sets. Everything is drawn at
// whole pixels (no smoothing), so the sets match the game's pixel art.
// Safe to edit.
// ─────────────────────────────────────────────────────────────

export type Ctx = CanvasRenderingContext2D;
export type RGB = [number, number, number];

/** A canvas and its context, smoothing off. */
export function makeCanvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  return [c, x];
}

/** A small, repeatable random sequence (the same set looks the same every time). */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export const rgb = (hex: string): RGB => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const mixRGB = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const mix = (a: string, b: string, k: number, alpha = 1) => css(mixRGB(rgb(a), rgb(b), k), alpha);

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** A vertical gradient in flat bands with an ordered dither between them: the classic pixel-art sky. */
export function ditherGradient(ctx: Ctx, x: number, y: number, w: number, h: number, stops: [number, string][], bands = 5): void {
  const img = ctx.createImageData(w, h);
  const cols = stops.map(([k, c]) => [k, rgb(c)] as const);
  for (let row = 0; row < h; row++) {
    const k = h <= 1 ? 0 : row / (h - 1);
    let i = 0;
    while (i < cols.length - 2 && k > cols[i + 1][0]) i++;
    const [k0, c0] = cols[i], [k1, c1] = cols[i + 1];
    const f = Math.min(1, Math.max(0, (k - k0) / (k1 - k0 || 1))) * bands;
    const lo = Math.floor(f), frac = f - lo;
    const a = mixRGB(c0, c1, lo / bands), b = mixRGB(c0, c1, Math.min(bands, lo + 1) / bands);
    for (let col = 0; col < w; col++) {
      const c = frac > BAYER[(row & 3) * 4 + (col & 3)] ? b : a;
      const o = (row * w + col) * 4;
      img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, x, y);
}

export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** A filled polygon at whole pixels (scanlines, no soft edges). */
export function poly(ctx: Ctx, pts: [number, number][], color: string): void {
  ctx.fillStyle = color;
  const ys = pts.map((p) => p[1]);
  const top = Math.floor(Math.min(...ys)), bottom = Math.ceil(Math.max(...ys));
  for (let y = top; y < bottom; y++) {
    const cy = y + 0.5, xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
      if ((y0 <= cy && y1 > cy) || (y1 <= cy && y0 > cy)) xs.push(x0 + ((cy - y0) / (y1 - y0)) * (x1 - x0));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) ctx.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1);
  }
}

/** A filled circle at whole pixels. */
export function disc(ctx: Ctx, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, r * r - y * y)));
    ctx.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2 + 1, 1);
  }
}

/** A ring at whole pixels. */
export function ring(ctx: Ctx, cx: number, cy: number, r: number, width: number, color: string): void {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const outer = Math.sqrt(Math.max(0, r * r - y * y)), inner = Math.sqrt(Math.max(0, (r - width) * (r - width) - y * y));
    const o = Math.round(outer), i = Math.round(inner);
    if (Math.abs(y) > r - width) ctx.fillRect(Math.round(cx - o), Math.round(cy + y), o * 2 + 1, 1);
    else { ctx.fillRect(Math.round(cx - o), Math.round(cy + y), o - i, 1); ctx.fillRect(Math.round(cx + i + 1), Math.round(cy + y), o - i, 1); }
  }
}

/** A soft glow (the one thing allowed to be smooth: light). */
export function glow(ctx: Ctx, cx: number, cy: number, r: number, color: string, alpha = 0.5): void {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, css(rgb(color), alpha));
  g.addColorStop(1, css(rgb(color), 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
}

/** A line of whole pixels (Bresenham). */
export function line(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, color: string, size = 1): void {
  ctx.fillStyle = color;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let n = 0; n < 4000; n++) {
    ctx.fillRect(x0, y0, size, size);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

/** A hanging string between two points (lights, cables): returns the points along it. */
export function sag(x0: number, y0: number, x1: number, y1: number, droop: number, n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    out.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * droop]);
  }
  return out;
}

export const ease = {
  linear: (k: number) => k,
  inOut: (k: number) => k * k * (3 - 2 * k),
  out: (k: number) => 1 - Math.pow(1 - k, 3),
  in: (k: number) => k * k * k,
};
