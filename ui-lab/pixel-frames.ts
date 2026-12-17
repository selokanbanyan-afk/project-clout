// ─────────────────────────────────────────────────────────────
// UI LAB · pixel frames on the art's own grid.
//
// The wallpapers are drawn with pixels PX screen pixels wide (the
// --scene-scale token: 2, or 3 on very large windows). This file draws
// the interface's corners, edges and shading with that same pixel, so
// the interface and the artwork look like one picture. It makes three
// kinds of thing and hands them to netspace-fine.css as CSS variables:
//   --clip-N    a curved corner of N art pixels, cut as a pixel staircase
//   --frame-X   the outline with its lit and shaded edge, for a colour set
//   --shade-X   dithered shading for the top or bottom of a surface
// The colours come from the theme's tokens, so a new theme needs no code.
// ─────────────────────────────────────────────────────────────

type Rgb = [number, number, number];
const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
/** Any CSS colour as red, green and blue. */
function rgb(colour: string): Rgb {
  ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = colour.trim(); ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}
const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`; };
const svg = (w: number, h: number, body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" shape-rendering="crispEdges">${body}</svg>`)}")`;

/** How far each row of a corner of radius r is cut in, in art pixels: a circle, rounded to whole pixels. */
const insets = (r: number) => Array.from({ length: r }, (_, i) => Math.round(r - Math.sqrt(r * r - (r - i - 0.5) ** 2)));

/** The outline of a box with corners of radius r, as a clip-path that fits any size. */
function clip(r: number, px: number): string {
  const c = insets(r);
  const corner: [number, number][] = [];                       // top-left, from the left edge up to the top edge
  for (let i = r - 1; i >= 0; i--) corner.push([c[i], i + 1], [c[i], i]);
  const at = (v: number, far: boolean) => (far ? `calc(100% - ${v * px}px)` : `${v * px}px`);
  const side = (pts: [number, number][], fx: boolean, fy: boolean) => pts.map(([x, y]) => `${at(x, fx)} ${at(y, fy)}`);
  const back = [...corner].reverse();
  return `polygon(${[...side(corner, false, false), ...side(back, true, false), ...side(corner, true, true), ...side(back, false, true)].join(',')})`;
}

type FrameColours = { rim: string; light?: string; dark?: string };
/** The outline, with a lit line under its top half and a shaded line over its bottom half. Drawn as a 9-slice picture. */
function frame(r: number, px: number, { rim, light, dark }: FrameColours): string {
  const n = 2 * r + 4;
  const c = insets(r);
  const cut = (y: number) => (y < r ? c[y] : y >= n - r ? c[n - 1 - y] : 0);
  const inside = (x: number, y: number) => y >= 0 && y < n && x >= cut(y) && x < n - cut(y);
  const edge = (x: number, y: number) => inside(x, y) && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1));
  let out = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let fill: string | undefined;
    if (edge(x, y)) fill = rim;
    else if (inside(x, y) && edge(x, y - 1) && y < n / 2) fill = light;
    else if (inside(x, y) && edge(x, y + 1) && y >= n / 2) fill = dark;
    if (fill) out += `<rect x="${x * px}" y="${y * px}" width="${px}" height="${px}" fill="${fill}"/>`;
  }
  return `${svg(n * px, n * px, out)} ${r * px + px} / ${r * px + px}px / 0 stretch`;
}

// A 4 × 4 ordered pattern: the order in which pixels switch from one shade to the next.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Bands of colour that dissolve into each other and then into the surface: [colour, solid rows, dithered rows]. */
function shade(bands: [string, number, number][], px: number, fromBottom = false): { image: string; size: string } {
  const rows: string[][] = [];
  bands.forEach(([colour, solid, dither], b) => {
    const next = bands[b + 1]?.[0] ?? '';
    for (let i = 0; i < solid + dither; i++) {
      const t = i < solid ? 0 : (i - solid + 1) / (dither + 1);
      rows.push([0, 1, 2, 3].map((x) => ((BAYER[(rows.length % 4) * 4 + x] + 0.5) / 16 < t ? next : colour)));
    }
  });
  if (fromBottom) rows.reverse();
  const body = rows.flatMap((row, y) => row.map((c, x) => (c ? `<rect x="${x * px}" y="${y * px}" width="${px}" height="${px}" fill="${c}"/>` : ''))).join('');
  return { image: svg(4 * px, rows.length * px, body), size: `${4 * px}px ${rows.length * px}px` };
}

function draw() {
  const root = document.documentElement;
  const css = getComputedStyle(root);
  const skin = getComputedStyle(document.querySelector('.e2') ?? root);
  const t = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
  const px = Number(css.getPropertyValue('--scene-scale')) || 2;
  const set = (name: string, value: string) => root.style.setProperty(name, value);
  const shaded = (name: string, s: { image: string; size: string }) => { set(`--shade-${name}`, s.image); set(`--shade-${name}-size`, s.size); };

  const plate = t('plate'), light = t('plate-light'), dark = t('plate-dark'), ink = t('outline');
  const act = t('action'), actDark = t('action-dark');
  const rim = mix(dark, ink, 0.6);
  const card = skin.getPropertyValue('--card').trim() || '#fff', quiet = skin.getPropertyValue('--sec-edge').trim() || '#888';

  set('--px-unit', `${px}px`); set('--fine-rim', rim);
  for (const r of [4, 5, 7]) {
    set(`--clip-${r}`, clip(r, px));
    set(`--frame-plate-${r}`, frame(r, px, { rim, light, dark }));
    set(`--frame-glass-${r}`, frame(r, px, { rim, dark: mix(t('screen-raised'), plate, 0.35) }));
    set(`--frame-window-${r}`, frame(r, px, { rim }));
    set(`--frame-gel-${r}`, frame(r, px, { rim: mix(actDark, ink, 0.45), light: mix(act, '#fff', 0.65), dark: actDark }));
    set(`--frame-quiet-${r}`, frame(r, px, { rim: quiet, dark: mix(card, quiet, 0.35) }));
    set(`--frame-dim-${r}`, frame(r, px, { rim: t('screen-edge'), dark: t('screen-line') }));
  }
  shaded('plate-top', shade([[mix(plate, light, 0.5), 1, 4], [mix(plate, light, 0.22), 2, 5]], px));
  shaded('plate-foot', shade([[mix(plate, dark, 0.55), 1, 4], [mix(plate, dark, 0.25), 1, 4]], px, true));
  shaded('gel-top', shade([[mix(act, '#fff', 0.45), 2, 3], [mix(act, '#fff', 0.2), 2, 4]], px));
  shaded('gel-foot', shade([[mix(act, actDark, 0.6), 1, 3], [mix(act, actDark, 0.28), 1, 4]], px, true));
  shaded('glass-foot', shade([[mix(ink, plate, 0.38), 1, 5], [mix(ink, plate, 0.18), 1, 6]], px, true));
  shaded('quiet-foot', shade([[mix(card, quiet, 0.28), 1, 4]], px, true));
}

/** Draw now, and again whenever the theme or the art's scale changes. */
export function startPixelFrames(): void {
  const later = () => requestAnimationFrame(draw);
  draw(); later();
  new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-variant'] });
  window.addEventListener('resize', later);
}
