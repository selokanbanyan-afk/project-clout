// ─────────────────────────────────────────────────────────────
// CLOTHING PICTURES (v0.8, ADR-055): a picture of one clothing item,
// cut out of the character rig. The rig has no separate item art, so
// a plain figure (buzz cut, in undergarments) is drawn twice, without
// and with the piece, and only the pixels the piece changed are kept.
// What the body hides (the back of a jacket, the inside of a shoe)
// stays hidden, as on a mannequin.
//
// Each picture is made once per item and body and kept in memory, a
// few at a time between frames, so a long shop list never stalls.
// Pixel art: shown at a whole-number scale that fits the box.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import { DEFAULT_LOOK, kitWardrobe, rigCharacter } from '../data/character';
import { fitsBody, wearKey, type ClothingItem } from '../data/clothing';
import type { BodyId, CharacterLook } from '../data/character';
import { renderCharacter, type RigCharacter } from './characterAssets';

type Pic = { url: string; w: number; h: number } | null;

const VIEW: [number, number, number, number] = [0, 0, 128, 192];
const BODIES: BodyId[] = ['feminine', 'masculine', 'neutral'];
const pics = new Map<string, Pic>();
const bases = new Map<string, Uint8ClampedArray>(); // the bare figure, by body and skin
const waiting: { key: string; run: () => void }[] = [];
let busy = false;

const mannequin = (body: BodyId, skin: string): CharacterLook => ({ ...DEFAULT_LOOK, body, build: 'slim', skin, hair: { ...DEFAULT_LOOK.hair, id: 'buzz' } });
/** Two very different skin tones: a pixel that changes with the skin is the body, not the piece. */
const SKINS = ['tone1', 'tone12'];

/** The body to show a piece on: the player's if it fits, else the first it is made for. */
export function bodyFor(item: ClothingItem, playerBody: BodyId): BodyId {
  return fitsBody(item, playerBody) ? playerBody : BODIES.find((b) => fitsBody(item, b)) ?? playerBody;
}

const draw = (look: CharacterLook, worn: ReturnType<typeof kitWardrobe>) =>
  renderCharacter(rigCharacter(look, worn) as RigCharacter, 'stand', 'calm', VIEW).data as Uint8ClampedArray;

function make(item: ClothingItem, body: BodyId): Pic {
  const [W, H] = [VIEW[2], VIEW[3]];
  const worn = kitWardrobe({ [wearKey(item)]: item.id });
  const bareA = bases.get(`${body}|0`) ?? draw(mannequin(body, SKINS[0]), []);
  const bareB = bases.get(`${body}|1`) ?? draw(mannequin(body, SKINS[1]), []);
  bases.set(`${body}|0`, bareA); bases.set(`${body}|1`, bareB);
  const a = draw(mannequin(body, SKINS[0]), worn), b = draw(mannequin(body, SKINS[1]), worn);
  const same = (p: Uint8ClampedArray, q: Uint8ClampedArray, i: number) => p[i] === q[i] && p[i + 1] === q[i + 1] && p[i + 2] === q[i + 2] && p[i + 3] === q[i + 3];
  // A shadow the piece casts on the underwear is the underwear's own colour, darker: not part of the piece.
  const shadow = (p: Uint8ClampedArray, q: Uint8ClampedArray, i: number) => {
    if (!q[i + 3] || p[i] > q[i] || p[i + 1] > q[i + 1] || p[i + 2] > q[i + 2]) return false;
    const r = [0, 1, 2].map((c) => (p[i + c] + 8) / (q[i + c] + 8));
    return Math.max(...r) - Math.min(...r) < 0.12;
  };
  // The piece: drawn the same on both skins, and not what the bare figure shows there.
  const mask = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k++) {
    const i = k * 4;
    if (a[i + 3] && same(a, b, i) && !(same(a, bareA, i) && same(b, bareB, i)) && !shadow(a, bareA, i)) mask[k] = 1;
  }
  // Close small holes where the piece happens to match the figure underneath (a white tee over white underwear).
  const hole = (x: number, y: number) => {
    const k = y * W + x;
    if (mask[k] || !a[k * 4 + 3] || !same(a, b, k * 4)) return false;
    const hit = (dx: number, dy: number) => { for (let d = 1; d <= 4; d++) { const xx = x + dx * d, yy = y + dy * d; if (xx < 0 || yy < 0 || xx >= W || yy >= H) return false; if (mask[yy * W + xx] === 1) return true; } return false; };
    return (hit(-1, 0) && hit(1, 0)) || (hit(0, -1) && hit(0, 1));
  };
  const fill: number[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hole(x, y)) fill.push(y * W + x);
  for (const k of fill) mask[k] = 2;
  const out = new Uint8ClampedArray(a.length);
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (!mask[k]) continue;
    out.set(a.subarray(k * 4, k * 4 + 4), k * 4);
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return null; // the rig doesn't draw this piece (yet)
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  canvas.getContext('2d')!.putImageData(new ImageData(out, W, H), -x0, -y0, x0, y0, w, h);
  return { url: canvas.toDataURL('image/png'), w, h };
}

function next() {
  if (busy) return;
  busy = true;
  requestAnimationFrame(() => {
    const start = performance.now();
    while (waiting.length && performance.now() - start < 12) waiting.shift()!.run();
    busy = false;
    if (waiting.length) next();
  });
}

/** The picture of a piece on a body (made between frames; undefined until then, null when there is no art). */
function usePic(item: ClothingItem, body: BodyId): Pic | undefined {
  const key = `${item.id}|${body}`;
  const [pic, setPic] = useState<Pic | undefined>(() => pics.get(key));
  useEffect(() => {
    if (pics.has(key)) { setPic(pics.get(key)); return; }
    let alive = true;
    waiting.push({ key, run: () => {
      if (!pics.has(key)) { try { pics.set(key, make(item, body)); } catch { pics.set(key, null); } }
      if (alive) setPic(pics.get(key));
    } });
    next();
    return () => { alive = false; const i = waiting.findIndex((w) => w.key === key); if (i >= 0) waiting.splice(i, 1); };
  }, [key, item, body]);
  return pic;
}

/** A clothing item's picture, as large as fits `size` px at a whole-number scale. */
export function ItemPic({ item, body, className = '' }: { item: ClothingItem; body: BodyId; className?: string }) {
  const pic = usePic(item, body);
  const box = useRef<HTMLSpanElement>(null);
  const [room, setRoom] = useState<[number, number]>([64, 64]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRoom([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // The largest whole-number scale that fits the box, leaving a little air.
  // A long piece in a small box (pants on an outfit card) is drawn smaller than life, never past the box.
  const most = pic ? Math.min((room[0] * 0.85) / pic.w, (room[1] * 0.85) / pic.h) : 1;
  const scale = most >= 1 ? Math.min(6, Math.floor(most)) : Math.max(0.4, most);
  return (
    <span ref={box} className={`item-pic ${className}`} aria-hidden="true">
      {pic && <img src={pic.url} alt="" width={pic.w * scale} height={pic.h * scale} />}
    </span>
  );
}
