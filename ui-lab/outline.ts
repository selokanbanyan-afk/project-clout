// BLACK OUTLINE TEST: does a 1-pixel black outline make the player easier to see, and how does it
// look in motion? Three test characters on real game backgrounds, drawn twice from the SAME frame:
// left as the game draws them today, right with the outline added. Nothing in the game uses this page.
// Open http://localhost:5173/ui-lab/outline.html
//
// Safe to edit: BACKGROUNDS, PEOPLE, POSES and OUTLINE below.
import type { CharacterLook, WornPiece } from '../src/data/character';
import { DEFAULT_LOOK, DEFAULT_STARTER, kitWardrobe, rigCharacter } from '../src/data/character';
import { Actor, type ActorImage } from '../src/world/actor';
import { placeLayers, type Layers } from '../src/world/capture';
import { SCENE_H, SCENE_W, tintForLight, type SceneTime } from '../src/world/scene';

const OUTLINE: [number, number, number] = [0, 0, 0];

const BACKGROUNDS: { name: string; id: string; light: SceneTime }[] = [
  { name: 'Pale morning', id: 'beach', light: 0 },
  { name: 'Bright afternoon', id: 'beach', light: 1 },
  { name: 'Sunset', id: 'beach', light: 2 },
  { name: 'Night', id: 'beach', light: 3 },
  { name: 'Busy street', id: 'city-street', light: 1 },
];

const wear = (Tops: string, Bottoms: string, Shoes: string): WornPiece[] => kitWardrobe({ ...DEFAULT_STARTER, Tops, Bottoms, Shoes });
const look = (body: CharacterLook['body'], skin: string, hair: string, color: string): CharacterLook =>
  ({ ...DEFAULT_LOOK, body, skin, hair: { ...DEFAULT_LOOK.hair, id: hair, color } });
/** x is where each one stands, measured from the middle of the picture. */
const PEOPLE = [
  { name: 'Light skin', x: -84, c: rigCharacter(look('feminine', 'tone1', 'wavy', 'golden'), wear('white-tee', 'jeans', 'canvas-shoes')) },
  { name: 'Medium skin', x: 0, c: rigCharacter(look('masculine', 'tone6', 'quiff', 'darkbrown'), wear('striped-tee', 'cargo-pants', 'canvas-shoes')) },
  { name: 'Deep skin', x: 84, c: rigCharacter(look('feminine', 'tone12', 'afro', 'black'), wear('k-tee-oversized-sunset', 'k-shorts-denim-cutoff', 'k-sneakers-white-coral')) },
];
const POSES = ['wave', 'hips', 'peace', 'crossed', 'selfie', 'hair_flip'];
const SHADOW: [number, number][] = [[17, -2], [23, -1], [25, 0], [23, 1], [17, 2]];

const CONTROLS = {
  bg: { label: 'Background', options: BACKGROUNDS.map((b, i) => [i, b.name] as [number, string]) },
  move: { label: 'Movement', options: [[0, 'Walk'], [1, 'Poses'], [2, 'Stand']] as [number, string][] },
  // The game aims for 25 (SceneView's ACTOR_MS = 40), but a 60 Hz screen draws every 16.7 ms, so it lands on every third one: 20.
  fps: { label: 'Frames a second', options: [[12, '12'], [20, '20 (game today)'], [30, '30'], [60, '60']] as [number, string][] },
  speed: { label: 'Speed', options: [[1, 'Normal'], [0.25, 'Slow motion'], [0, 'Pause']] as [number, string][] },
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const set = { bg: 0, move: 0, fps: 20, speed: calm ? 0 : 1 };

/** The outline: every empty pixel that touches the character (up, down, left or right) turns black. One pixel bigger on each side. */
export function outlined(src: ActorImage): ActorImage {
  const W = src.width + 2, H = src.height + 2, data = new Uint8ClampedArray(W * H * 4);
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < src.width && y < src.height && src.data[(y * src.width + x) * 4 + 3] > 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const sx = x - 1, sy = y - 1, o = (y * W + x) * 4;
    if (solid(sx, sy)) { const i = (sy * src.width + sx) * 4; data.set(src.data.subarray(i, i + 4), o); }
    else if (solid(sx - 1, sy) || solid(sx + 1, sy) || solid(sx, sy - 1) || solid(sx, sy + 1)) data.set([...OUTLINE, 255], o);
  }
  return { data, width: W, height: H };
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvasOf = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const buffer = canvasOf(1, 1), stage = canvasOf(SCENE_W, SCENE_H);
const screens = { off: $<HTMLCanvasElement>('off'), on: $<HTMLCanvasElement>('on') };
let layers: Layers | null = null;

const home = (i: number) => SCENE_W / 2 + PEOPLE[i].x;
const makeActors = () => PEOPLE.map((p, i) => new Actor(p.c, { kind: 'go', pose: 'stand', expression: 'calm' }, home(i)));
let actors = makeActors();
let clock = 0, side = 1;

function stepAll(dt: number): void {
  clock += dt;
  if (set.move === 0 && actors.every((a) => !a.walking && Math.abs(a.tx - a.x) <= 1)) {
    side = -side;
    actors.forEach((a, i) => a.goTo(home(i) + side * 48));
  }
  const pose = set.move === 1 ? POSES[Math.floor(clock / 2.4) % POSES.length] : 'stand';
  for (const a of actors) { a.mode = { kind: 'go', pose, expression: set.move === 1 ? 'happy' : 'calm' }; a.step(dt, () => 0.5); }
}

/** Draws one picture (place, people, front) onto a screen canvas at a whole-number size, so pixels stay even. */
function show(screen: HTMLCanvasElement, frames: ActorImage[], pad: number): void {
  if (!layers) return;
  const g = stage.getContext('2d')!;
  g.drawImage(layers.back, 0, 0);
  frames.forEach((f, i) => {
    const x = Math.round(actors[i].x), y = Math.round(actors[i].y);
    g.fillStyle = 'rgba(22,10,48,.38)';
    for (const [w, j] of SHADOW) g.fillRect(x - w + 3, y + j, 2 * w - 6, 1);
    buffer.width = f.width; buffer.height = f.height;
    buffer.getContext('2d')!.putImageData(new ImageData(f.data as Uint8ClampedArray<ArrayBuffer>, f.width, f.height), 0, 0);
    g.drawImage(buffer, x - 64 - pad, y - 186 - pad);
  });
  g.drawImage(layers.front, 0, 0);
  // Fill the width: a whole number of screen pixels per art pixel, with the sides cropped when needed.
  const wide = Math.max(1, Math.round(screen.clientWidth * devicePixelRatio));
  const k = Math.max(1, Math.ceil(wide / SCENE_W)), w = Math.min(SCENE_W, Math.floor(wide / k));
  if (screen.width !== w * k || screen.height !== SCENE_H * k) { screen.width = w * k; screen.height = SCENE_H * k; }
  const s = screen.getContext('2d')!;
  s.imageSmoothingEnabled = false;
  s.drawImage(stage, Math.round((SCENE_W - w) / 2), 0, w, SCENE_H, 0, 0, w * k, SCENE_H * k);
}

const cost = { draw: 0, line: 0 };
function render(): void {
  if (!layers) return;
  const t0 = performance.now();
  const plain = actors.map((a) => { const f = a.render(); tintForLight(f.data, f.width, layers!.mode); return f; });
  const t1 = performance.now();
  const lined = plain.map(outlined);
  const t2 = performance.now();
  const n = actors.length;
  cost.draw += ((t1 - t0) / n - cost.draw) * 0.1;
  cost.line += ((t2 - t1) / n - cost.line) * 0.1;
  show(screens.off, plain, 0);
  show(screens.on, lined, 1);
}

// ── How much of the edge stands out (WCAG contrast between neighbouring pixels) ──
const lin = (v: number) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const lum = (d: ArrayLike<number>, i: number) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** For each person: the share of edge pixels that stand out, without and with the outline. Averaged over 7 places to stand. */
export function measure(l: Layers): { name: string; off: number; on: number }[] {
  const bg = l.back.getContext('2d')!.getImageData(0, 0, SCENE_W, SCENE_H).data;
  return PEOPLE.map((p, n) => {
    const a = new Actor(p.c, { kind: 'pose', pose: 'stand', expression: 'calm' }, home(n));
    const f = a.render(true);
    tintForLight(f.data, f.width, l.mode);
    const black = lum(OUTLINE, 0);
    let all = 0, off = 0, on = 0;
    for (let shift = -48; shift <= 48; shift += 16) for (let y = 0; y < f.height; y++) for (let x = 0; x < f.width; x++) {
      const i = (y * f.width + x) * 4;
      if (!f.data[i + 3]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < f.width && ny < f.height && f.data[(ny * f.width + nx) * 4 + 3]) continue;
        const gx = home(n) + shift - 64 + nx, gy = Math.round(a.y) - 186 + ny;
        if (gx < 0 || gy < 0 || gx >= SCENE_W || gy >= SCENE_H) continue;
        const body = lum(f.data, i), behind = lum(bg, (gy * SCENE_W + gx) * 4);
        all++;
        if (contrast(body, behind) >= 1.5) off++;
        // With the outline an edge reads if the black differs from the body or from the background.
        if (Math.max(contrast(body, black), contrast(black, behind)) >= 1.5) on++;
      }
    }
    return { name: p.name, off: off / all, on: on / all };
  });
}

async function setBackground(): Promise<void> {
  const want = set.bg, b = BACKGROUNDS[want];
  const l = await placeLayers({ kind: 'location', id: b.id, light: b.light, crowd: false });
  if (want !== set.bg) return;
  if (!l) { $('status').textContent = 'The backgrounds could not load. Reload the page to try again.'; return; }
  layers = l;
  const bar = (label: string, v: number, cls: string) => `<span>${label}</span><div class="bar ${cls}"><i style="width:${v * 100}%"></i></div><span>${Math.round(v * 100)}%</span>`;
  $('meters').innerHTML = measure(l).map((m) => `<div class="meter"><b>${m.name}</b>${bar('Without', m.off, '')}${bar('With outline', m.on, 'on')}</div>`).join('');
  render();
}

// ── Controls ──
for (const [key, c] of Object.entries(CONTROLS) as [keyof typeof set, (typeof CONTROLS)['bg']][]) {
  const box = document.createElement('fieldset');
  box.innerHTML = `<legend>${c.label}</legend><div class="row">${c.options.map(([v, name]) => `<button type="button" data-v="${v}">${name}</button>`).join('')}</div>`;
  const mark = () => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === set[key])));
  box.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    set[key] = Number(b.dataset.v);
    mark();
    if (key === 'bg') void setBackground();
    if (key === 'move') { actors = makeActors(); clock = 0; render(); }
  });
  mark();
  $('controls').append(box);
}

// ── The loop ──
let last = 0, drawn = 0, since = 0;
function tick(now: number): void {
  requestAnimationFrame(tick);
  // A little slack, so 60 isn't halved by a screen that refreshes a hair early.
  if (!layers || now - last < 1000 / set.fps - 2) return;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!set.speed) return;
  stepAll(dt * set.speed);
  render();
  drawn++;
  if (now - since > 1000) {
    $('status').textContent = `Running at ${Math.round((drawn * 1000) / (now - since))} frames a second. Drawing one character takes ${cost.draw.toFixed(1)} ms; the outline adds ${cost.line.toFixed(2)} ms.`;
    drawn = 0; since = now;
  }
}
new ResizeObserver(render).observe(screens.off);
void setBackground().then(() => { if (!set.speed) $('status').textContent = 'Paused. Choose Normal speed to start the movement.'; });
requestAnimationFrame(tick);
