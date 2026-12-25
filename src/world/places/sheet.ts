// ─────────────────────────────────────────────────────────────
// SHEETS: detail painted pixel by pixel, for our own places. The
// engine's places get their fine detail from its DETAIL and POLISH
// painters, which its script keeps to itself, so this is a small copy
// of the few we use, made the same way: a sheet in exact screen pixels
// (440 × 216) of the engine's colour codes (T solid, G glowing), hung
// at a depth so lamps, shadows and people still work with it.
// The bold letters are the engine's own (its BIG font, 5 × 7).
// SAFE TO EDIT: add a fitting; keep it in the engine's palette.
// ─────────────────────────────────────────────────────────────

/* The engine's tools are untyped (they belong to the package). */
/* eslint-disable @typescript-eslint/no-explicit-any */

/** The engine's bold letters: seven rows, each a base-32 digit whose five bits are the columns. */
const BIG: Record<string, string> = { A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf', H: 'hhhvhhh', I: 'e44444e', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllla', X: 'hha4ahh', Y: 'hhha444', Z: 'v1248gv', 0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c', '!': '4444404', '-': '000v000', '.': '00000cc' };

/** The painters, bound to the engine (call once the engine has loaded). */
export function sheetTools(api: { RE: any; KIT: any }) {
  const { RE, KIT } = api;
  const { T, G, plane, D } = RE;
  const { STEEL, INK, RED, CREAM, WHITE, SCREEN, LEAF, MUSTARD, CORAL, BLUE, PINK, PURPLE, S, C, fl, lv, bit, tw } = KIT;
  const lim = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
  /** The same colour, k steps lighter (or darker), glowing if it glowed. */
  const up = (v: number, k: number) => { if (v < 0) return v; const g = v >= 1000 ? 1000 : 0, t = v - g; return g + (t >> 3) * 8 + lim((t & 7) + k, 0, 7); };
  /** Solid by day, glowing after dark. */
  const lit = (m: number, l: number, n = l) => (RE.mode > 0 ? G(m, n) : T(m, l));
  const wideBold = (s: string, k = 1, gap = 1) => [...s].reduce((n, c) => n + ((c === ' ' ? 3 : 5) + gap) * k, -gap * k);

  const art = (x0 = 0, y0 = 0, w = 440, h = 216) => {
    const c = new Int32Array(w * h).fill(-1);
    const o: any = { x: x0, y: y0, w, h, c };
    const p = (x: number, y: number, v: number) => { x = fl(x) - x0; y = fl(y) - y0; if (x >= 0 && y >= 0 && x < w && y < h) c[y * w + x] = v; return o; };
    const at = (x: number, y: number) => { x = fl(x) - x0; y = fl(y) - y0; return x < 0 || y < 0 || x >= w || y >= h ? -1 : c[y * w + x]; };
    const r = (x: number, y: number, W: number, H: number, v: number | ((i: number, j: number) => number)) => { x = Math.round(x); y = Math.round(y); W = Math.round(W); H = Math.round(H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) p(x + i, y + j, typeof v === 'function' ? v(i, j) : v); return o; };
    /** A raised panel: light top and left edge, dark bottom and right edge. */
    const b = (x: number, y: number, W: number, H: number, m: number, l = lv(m), k = 1) => { r(x, y, W, H, T(m, l)); r(x, y, W, 1, T(m, l + k)); r(x, y, 1, H, T(m, l + k)); r(x, y + H - 1, W, 1, T(m, l - 2 * k)); r(x + W - 1, y, 1, H, T(m, l - k)); return o; };
    const ln = (xa: number, ya: number, xb: number, yb: number, v: number) => { const n = Math.ceil(Math.max(Math.abs(xb - xa), Math.abs(yb - ya))) || 1; for (let i = 0; i <= n; i++) p(Math.round(xa + (xb - xa) * i / n), Math.round(ya + (yb - ya) * i / n), v); return o; };
    const e = (cx: number, cy: number, R: number, v: number | ((a: number, d: number) => number), ry = R) => { for (let y = fl(cy - ry); y <= cy + ry; y++) for (let x = fl(cx - R); x <= cx + R; x++) { const a = (x + .5 - cx) / R, d = (y + .5 - cy) / ry; if (a * a + d * d < 1) p(x, y, typeof v === 'function' ? v(a, d) : v); } return o; };
    const frame = (x: number, y: number, W: number, H: number, m: number, l: number) => { r(x, y, W, 1, T(m, l + 1)); r(x, y, 1, H, T(m, l + 1)); r(x, y + H - 1, W, 1, T(m, l - 2)); r(x + W - 1, y, 1, H, T(m, l - 1)); return o; };
    /** Lighter or darker by k, over what is already painted. */
    const lift = (x: number, y: number, W: number, H: number, k: number) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = at(x + i, y + j); if (v >= 0) p(x + i, y + j, up(v, k)); } return o; };
    /** Text: f 's' small (3 × 5, the engine's KIT font) or 'b' bold (5 × 7); al 0 left, .5 middle, 1 right; ol outline, sd drop shadow. */
    const t = (s: string, x: number, y: number, v: number, { f = 's', s: k = 1, al = 0, ol, sd }: { f?: 's' | 'b'; s?: number; al?: number; ol?: number; sd?: number } = {}) => {
      const pts: [number, number][] = [];
      if (f === 's') { const W = tw(s); x = Math.round(x - W * k * al); for (let j = 0; j < 5; j++) for (let i = 0; i < W; i++) if (bit(s, i, j)) for (let a = 0; a < k; a++) for (let d = 0; d < k; d++) pts.push([x + i * k + a, y + j * k + d]); }
      else { x = Math.round(x - wideBold(s, k) * al); let X = x; for (const ch of s) { const g = BIG[ch]; if (g) [...g].forEach((q, j) => { const n = parseInt(q, 32); for (let i = 0; i < 5; i++) if (n >> (4 - i) & 1) for (let a = 0; a < k; a++) for (let d = 0; d < k; d++) pts.push([X + i * k + a, y + j * k + d]); }); X += ((ch === ' ' ? 3 : 5) + 1) * k; } }
      if (sd !== undefined) for (const [a, d] of pts) p(a + 1, d + 1, sd);
      if (ol !== undefined) for (const [a, d] of pts) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) p(a + i, d + j, ol);
      for (const [a, d] of pts) p(a, d, v);
      return o;
    };
    Object.assign(o, { p, at, r, b, ln, e, frame, lift, t });
    return o;
  };

  /** Hangs a sheet at depth d, pixel for pixel (the engine's DETAIL.hang). */
  const hang = (o: any, d: number) => { const z = (D - d) / D, X0 = RE.vx + (o.x - RE.sx) * z, Y0 = RE.vy + (o.y - RE.vy) * z; return plane(X0, Y0, X0 + o.w * z, Y0 + o.h * z, d, (u: number, v: number) => { const i = fl(u / z + 1e-4), j = fl(v / z + 1e-4); return i < 0 || j < 0 || i >= o.w || j >= o.h ? -1 : o.c[j * o.w + i]; }); };
  /** Where a point of the room shows on screen. */
  const scr = (X: number, Y: number, d: number): [number, number] => { const z = (D - d) / D; return [RE.sx + (X - RE.vx) / z, RE.vy + (Y - RE.vy) / z]; };
  /** The ground line on screen at depth d. */
  const gy = (d: number) => Math.round(RE.vy + (150 - RE.vy) * D / (D - d));
  /** A prop: a fresh sheet painted by fn(o, ground line) and hung at depth d (the engine's POLISH.put). */
  const put = (d: number, fn: (o: any, y: number) => void) => () => { const o = art(); fn(o, gy(d)); hang(o, d); };
  const inside = (pts: number[][], x: number, y: number) => { let k = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], q = pts[j]; if ((a[1] > y) !== (q[1] > y) && x < (q[0] - a[0]) * (y - a[1]) / (q[1] - a[1]) + a[0]) k = !k; } return k; };
  /** Hard-edged daylight on the floor: polygons in screen pixels one step lighter, mirrored in the morning, none after dark (POLISH.sunFloor). */
  const sunFloor = (f: (X: number, d: number) => number, shapes: number[][][], k = 1) => (X: number, d: number) => { const v = f(X, d); if (RE.mode > 0 || v < 0 || v >= 1000) return v; const [a, y] = scr(X, 150, d), x = RE.dawn ? 440 - a : a; return shapes.some((s) => inside(s, x, y)) ? up(v, k) : v; };

  // ── fittings (the engine's own, from POLISH and DETAIL) ──
  const vent = (o: any, x: number, y: number, w: number, h: number) => { o.b(x, y, w, h, STEEL, 4); for (let j = 2; j < h - 2; j += 2) o.r(x + 2, y + j, w - 4, 1, T(INK, 2)); return o; };
  const socket = (o: any, x: number, y: number) => { o.b(x, y, 7, 6, WHITE, 4); o.p(x + 2, y + 2, T(INK, 2)).p(x + 4, y + 2, T(INK, 2)); o.r(x, y + 6, 7, 1, T(INK, 3)); return o; };
  const extinguisher = (o: any, x: number, y: number) => { o.r(x - 1, y - 23, 8, 2, T(STEEL, 3)); o.r(x + 2, y - 22, 2, 3, T(INK, 2)); o.r(x + 4, y - 22, 4, 1, T(INK, 3)); o.ln(x + 7, y - 21, x + 8, y - 11, T(INK, 2)); o.r(x, y - 19, 7, 18, (i: number) => T(RED, [3, 6, 5, 4, 4, 3, 2][i])); o.r(x + 1, y - 20, 5, 1, T(RED, 4)); o.r(x + 1, y - 13, 5, 6, T(CREAM, 6)); o.r(x + 2, y - 11, 3, 1, T(RED, 4)); o.r(x + 2, y - 9, 3, 1, T(INK, 4)); return o; };
  const clock = (o: any, x: number, y: number, R = 8, m = INK) => { o.e(x, y, R, T(m, 2)); o.e(x, y, R - 1.4, T(CREAM, 6)); for (let i = 0; i < 12; i++) o.p(x + S(i * .5236) * (R - 2.6), y - C(i * .5236) * (R - 2.6), T(INK, i % 3 ? 4 : 1)); const n = Math.round(R * .58), h = Math.round(R * .4); o.r(x, y - n, 1, n + 1, T(INK, 1)); o.r(x, y, h + 1, 1, T(INK, 1)); return o; };
  /** A sheet of paper pinned up: a coloured heading and lines of print. */
  const paper = (o: any, x: number, y: number, W: number, H: number, k = 0) => { const q = [RED, BLUE, LEAF, MUSTARD, PINK, PURPLE][k % 6]; o.r(x + 1, y + 1, W, H, T(INK, 2)); o.r(x, y, W, H, T(CREAM, 6)); o.r(x, y + H - 1, W, 1, T(CREAM, 4)); o.r(x + 1, y + 1, W - 2, 3, T(q, lv(q))); for (let j = 6; j < H - 2; j += 2) o.r(x + 2, y + j, W - 4 - (j * 3 % 4), 1, T(STEEL, 4)); o.p(x + W / 2, y, T(RED, 5)); return o; };
  /** Sticky notes in a loose group. */
  const notes = (o: any, x: number, y: number, n: number) => { for (let i = 0; i < n; i++) { const a = x + (i % 3) * 9 + (i * 7 % 3), b = y + fl(i / 3) * 9 + (i * 5 % 3), m = [MUSTARD, PINK, SCREEN, CREAM, LEAF][i % 5]; o.r(a + 1, b + 1, 7, 7, T(INK, 3)); o.r(a, b, 7, 7, T(m, lv(m) + 1)); o.r(a, b + 6, 7, 1, T(m, lv(m) - 1)); o.r(a + 1, b + 2, 4, 1, T(INK, 4)); } return o; };
  /** A traffic cone standing on y. */
  const cone = (o: any, x: number, y: number) => { o.r(x - 7, y - 2, 14, 2, T(CORAL, 3)); for (let j = 0; j < 17; j++) { const g = .8 + j * .28, band = j > 5 && j < 10; o.r(x - g, y - 19 + j, g * 2, 1, T(band ? CREAM : CORAL, band ? 6 : 4)); o.p(x - g, y - 19 + j, T(CORAL, 6)); o.p(x + g - 1, y - 19 + j, T(CORAL, 2)); } return o; };
  /** A pipe running down a wall, with clips. */
  const pipe = (o: any, x: number, ya: number, yb: number, m = STEEL, l = 4) => { o.r(x, ya, 4, yb - ya, (i: number) => T(m, [l - 1, l + 2, l, l - 2][i])); for (let y = ya + 8; y < yb; y += 27) { o.r(x - 1, y, 6, 2, T(m, l + 1)); o.r(x - 1, y + 2, 6, 1, T(INK, 2)); } return o; };

  return { art, hang, put, scr, gy, up, lit, sunFloor, vent, socket, extinguisher, clock, paper, notes, cone, pipe };
}
