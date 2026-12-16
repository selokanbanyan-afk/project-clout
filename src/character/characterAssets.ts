// ─────────────────────────────────────────────────────────────
// CHARACTER ASSETS (M10 expansion, ADR-033): loads Character v0.6
// (public/assets/character/, copied by
// scripts/character/install_character6.py) and draws characters with
// the package's own runtime, rig6.js, unchanged.
//
// - assets.json: every asset and its frames; palettes.json: the colour
//   ramps; rig.json, face.json, props.json; poses.json: the 45 poses;
//   clips/: the two animations.
// - 23 atlases hold palette-indexed texels (a channel and a ramp step,
//   not a colour), so they are read back exactly: no smoothing and no
//   colour conversion.
// - Everything loads once, on first use, then stays in memory (~1.1 MB).
// ─────────────────────────────────────────────────────────────

import './rig6.js';
import type { ClipPlayer as ClipPlayerT, Rig, RigImage, RenderOptions } from './rig6';

type Rig6Module = { Rig: { fromData(data: unknown): Rig }; ClipPlayer: new (rig: Rig, character: unknown, clip: unknown, opts?: RenderOptions) => ClipPlayerT };
const R6 = (globalThis as unknown as { SelokanRig6: Rig6Module }).SelokanRig6;

export type { RigImage };
export type ClipId = 'studio_idle' | 'action_phone';
export type Clip = { id: ClipId; base: string; fps: number; frames: number; duration: number; tracks: Record<string, { t: number; rot?: number; x?: number; y?: number }[]> };
export type RigCharacter = {
  body: string;
  tone: number;
  face: Record<string, unknown>;
  hair: Record<string, unknown>;
  wardrobe: (string | { id: string; colorway?: string })[];
};

const BASE = '/assets/character';
/** The frame every render is drawn on: 128 × 176, feet at (64, 166). */
export const FRAME = { w: 128, h: 176 };
/** The part of the frame any character draws into, in any of the 45 poses and both clips (measured over both bodies, the tallest hair, long coats, gowns and hats: x 25–105, y 19–167). */
export const FULL_VIEW: [number, number, number, number] = [24, 18, 82, 150];
/** A 40×40 square around the head, for the profile picture, centred on the nose tip (measured: x 62–65, y 62–63 in the v0.6 frame). */
export const HEAD_VIEW: [number, number, number, number] = [44, 43, 40, 40];

let core: Promise<{ rig: Rig; clips: Record<ClipId, Clip> }> | null = null;

async function loadAtlas(path: string): Promise<ImageData> {
  const blob = await (await fetch(`${BASE}/${path}`)).blob();
  // The texels are data: keep them exactly as stored.
  const bmp = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bmp, 0, 0);
  return ctx.getImageData(0, 0, bmp.width, bmp.height);
}

/** Loads the rig once. Later calls return the same promise. */
export function loadRig(): Promise<{ rig: Rig; clips: Record<ClipId, Clip> }> {
  core ??= (async () => {
    const json = (f: string) => fetch(`${BASE}/${f}`).then((r) => r.json());
    const [rigData, assets, palettes, face, props, poses, idle, phone] = await Promise.all(
      ['rig.json', 'assets.json', 'palettes.json', 'face.json', 'props.json', 'poses.json', 'clips/studio_idle.clip.json', 'clips/action_phone.clip.json'].map(json),
    );
    const paths = [...new Set(Object.values(assets.assets as Record<string, { atlas: string }>).map((a) => a.atlas))];
    const atlases: Record<string, ImageData> = {};
    await Promise.all(paths.map(async (p) => { atlases[p] = await loadAtlas(p); }));
    const rig = R6.Rig.fromData({ rig: rigData, assets, palettes, face, props, poses, atlases });
    return { rig, clips: { studio_idle: idle, action_phone: phone } };
  })();
  return core;
}

/** The rig if it has loaded already (synchronous use inside animation frames). */
let loaded: { rig: Rig; clips: Record<ClipId, Clip> } | null = null;
export function rigNow() { return loaded; }
export async function ready() { loaded ??= await loadRig(); return loaded; }

/** A new clip player (renders each distinct frame once and keeps it). */
export function clipPlayer(rig: Rig, c: RigCharacter, clip: Clip): ClipPlayerT {
  return new R6.ClipPlayer(rig, c, clip, { scale: 1, mode: 'native' });
}

/** One picture of the character at 1× (pose: an id or pose data). Pixel art: the stylesheet scales it by a whole number. */
export function renderCharacter(rig: Rig, c: RigCharacter, pose: string | object, expression: string, view: [number, number, number, number] = FULL_VIEW): RigImage {
  return rig.render(c, pose, expression, { scale: 1, mode: 'native', view });
}

/** Puts a 1× render (or the view part of a full-frame render) onto a canvas. */
export function paint(canvas: HTMLCanvasElement, img: RigImage, view?: [number, number, number, number]): void {
  const [vx, vy, vw, vh] = view && (img.width !== view[2] || img.height !== view[3]) ? view : [0, 0, img.width, img.height];
  if (canvas.width !== vw) canvas.width = vw;
  if (canvas.height !== vh) canvas.height = vh;
  const ctx = canvas.getContext('2d')!;
  ctx.putImageData(new ImageData(img.data as Uint8ClampedArray<ArrayBuffer>, img.width, img.height), -vx, -vy, vx, vy, vw, vh);
}

/** Draws the character at 1× into a canvas sized to the view. */
export async function drawCharacter(canvas: HTMLCanvasElement, c: RigCharacter, expression: string, view = FULL_VIEW, pose: string | object = 'stand'): Promise<void> {
  const { rig } = await ready();
  paint(canvas, renderCharacter(rig, c, pose, expression, view));
}

/** A still of the character's face as a PNG data URL (40×40, the art's own pixels, the nose in the middle): the profile picture. */
export async function capturePortrait(c: RigCharacter, expression: string): Promise<string> {
  const canvas = document.createElement('canvas');
  await drawCharacter(canvas, c, expression, HEAD_VIEW);
  return canvas.toDataURL('image/png');
}

/** Piece IDs the catalogue does not know for this body (they would make the renderer throw); used to filter and by tests. */
export function unknownPieces(rig: Rig, c: RigCharacter): string[] {
  const assets = rig.assets as Record<string, unknown>;
  const aliases = ((rig as unknown as { aliases?: Record<string, unknown> }).aliases ?? {}) as Record<string, unknown>;
  return c.wardrobe.map((w) => (typeof w === 'string' ? w : w.id)).filter((id) => !assets[`${c.body}/${id}`] && !aliases[`${c.body}/${id}`]);
}
