// ─────────────────────────────────────────────────────────────
// THE BIG THUMB: a thumb seen from its nail side, for the close-ups.
// Drawn in square blocks like every other sprite: a flat tip, a squared
// nail, a narrow neck, a knuckle with creases, and the hand it belongs to.
// ─────────────────────────────────────────────────────────────

import type { Ctx } from '../engine';

export type ThumbColors = { edge: string; shade: string; skin: string; light: string; nail: string; tip: string };

/** The outline, from the tip down: [row, blocks to the left, blocks to the right] of the middle. Straight in between. */
const OUTLINE: [row: number, left: number, right: number][] = [
  [0, 6, 6], [1, 9, 9], [2, 10, 10], [4, 11, 11], [12, 12, 12], [16, 10, 11], [19, 10, 11], [22, 12, 12], [26, 12, 12], [32, 11, 12], [37, 11, 14], [42, 12, 20], [48, 14, 27], [56, 17, 31], [110, 20, 34],
];
const outline = (row: number): [number, number] => {
  const i = Math.max(1, OUTLINE.findIndex((o) => o[0] >= row)), a = OUTLINE[i - 1], b = OUTLINE[i], k = Math.max(0, Math.min(1, (row - a[0]) / (b[0] - a[0])));
  return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};

/** (x, y) is the middle of the tip; `block` the size of one square; `size` 1 = 24 blocks wide; `lean` moves each row sideways (blocks). */
export function drawThumb(ctx: Ctx, x: number, y: number, c: ThumbColors, o: { block: number; size?: number; lean?: number; rows?: number }): void {
  const { block: b, size = 1, lean = 0, rows = 100 } = o;
  x = Math.round(x); y = Math.round(y);
  for (let j = 0; j < rows; j++) {
    const r = j / size, [l, rt] = outline(r).map((v) => Math.max(2, Math.round(v * size))), x0 = x + Math.round(j * lean) * b, y0 = y + j * b;
    const run = (from: number, to: number, color: string) => { if (to > from) { ctx.fillStyle = color; ctx.fillRect(x0 + from * b, y0, (to - from) * b, b); } };
    const in_ = Math.max(1, Math.round(2 * size));
    run(-l, rt, c.edge);
    if (!j) continue;
    run(-l + 1, rt - 1, c.skin);
    run(rt - 1 - in_ - (r > 40 ? Math.round((r - 40) * size * 0.4) : 0), rt - 1, c.shade);
    if (r > 3) run(-l + 1, -l + 1 + Math.max(1, Math.round(1.6 * size)), c.light);
    // the nail: squared off, its free edge at the top
    const n = Math.round(7 * size);
    if (r >= 1.5 && r < 13) { const cut = r < 2.6 || r >= 12 ? 1 : 0; run(-n - 1 + cut, n + 1 - cut, c.shade); if (r < 12) { run(-n + cut, n - cut, r < 4 ? c.tip : c.nail); if (r >= 5 && r < 9) run(-n + in_, -n + in_ * 2, c.tip); } }
    // the creases of the knuckle
    for (const [at, w] of [[20, 5], [22.5, 7], [25, 5]]) if (j === Math.round(at * size)) run(-Math.round(w * size), Math.round(w * size), c.shade);
    // where the thumb leaves the hand
    if (r > 44) { const f = Math.round((12 + (r - 44) * 0.12) * size); run(f, f + 1, c.edge); }
  }
}
