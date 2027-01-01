// ─────────────────────────────────────────────────────────────
// CHARACTER DRAWING (M12-1, ADR-038): every character on screen is
// drawn here, with the Neon Editorial rig (neon/ct-rig.bundle.js,
// installed unchanged by scripts/character/install_neon.py).
//
// Looks are saved in the Neon rig's terms (M12-4, data/character.ts).
// Clothing still names v0.6 kit pieces: the package's converter
// (neon/from-v06.js) turns those into Neon pieces when drawn.
//
// - The rig draws by code: no images to load, so `ready()` is instant.
// - Frames are 128 × 192 with the feet at (64, 186). Place characters
//   by their feet, never by the top-left corner.
// - A frame takes a few milliseconds: animate at about 20 frames a
//   second, and keep stills (PersonPic does).
// ─────────────────────────────────────────────────────────────

import { POSE_PROPS } from '../data/look';
import { lookColours, type CharacterLook, type WornPiece } from '../data/character';
import { OVER_TOP } from '../data/clothingCuts';
import { artedPiece, hasStandIn } from '../data/clothingArt';
import { withSideBags } from './sideBags';
import { fitLayers, type Worn, type WornItems } from './layering';
import { CUTS, VESTS, paintPatterns } from './moreCuts';
import * as ctRig from './neon/ct-rig.bundle.js';
// v0.8 (shops package): four Van pets and the Van's clothes, added to the rig. Must load after it. Never edited.
import './neon/ct-shop-art.js';
import * as fromV06 from './neon/from-v06.js';
import type { CTRigApi, NeonCharacter, NeonImage, NeonSkeleton } from './neon/ct-rig.bundle';
import type { CTFromV06Api, ConvertNote } from './neon/from-v06';

// The bundles set globals when loaded as plain scripts (the dev server) and may also export under
// CommonJS (the production build). Use whichever exists.
function pick<T>(mod: unknown, global: string, key: string): T {
  const m = mod as Record<string, unknown> & { default?: Record<string, unknown> };
  if (m.default && key in m.default) return m.default as T;
  if (key in m) return m as T;
  return (globalThis as unknown as Record<string, T>)[global];
}
// The rig first: the converter reads globalThis.CTRig when it runs.
export const CT = pick<CTRigApi>(ctRig, 'CTRig', 'render');
// Added to the rig once (ADR-113): more cuts, patterned socks, and clothes that give way to what is worn
// over them. Every view of the rig asks `worn` what to draw.
{
  const rig = CT as unknown as { kit: { DRESSES: Record<string, unknown>; OUTER: Record<string, unknown> }; worn: (...a: unknown[]) => Worn };
  Object.assign(rig.kit.DRESSES, CUTS);
  Object.assign(rig.kit.OUTER, VESTS);
  const { render } = CT, renderSide = withSideBags(CT); // ADR-116
  CT.render = (c, o) => paintPatterns(render(c, o), c);
  CT.renderSide = (c, o) => paintPatterns(renderSide(c, o), c);
  const worn = rig.worn;
  rig.worn = (...a) => fitLayers(worn(...a), a[0] as WornItems);
}
const FV = pick<CTFromV06Api>(fromV06, 'CTFromV06', 'convert');

/** A look and what it wears (data/character.ts rigCharacter). */
/** A look and what it wears. `dressed`: fill empty slots with the rig's default outfit (named people, whose v0.6 looks don't list every piece) instead of undergarments. */
export type RigCharacter = { look: CharacterLook; wardrobe: WornPiece[]; dressed?: boolean };
export type RigImage = { width: number; height: number; data: Uint8ClampedArray };
export type { NeonCharacter, NeonSkeleton };

/** The frame every render is drawn on: 128 × 192, feet at (64, 186). */
export const FRAME = { w: 128, h: 192 };
export const FEET = { x: 64, y: 186 };
/** The part of the frame any character draws into, in all 61 poses and the walk (measured over 3 bodies × 3 builds, an afro, a cowboy hat, wings: x 9–118, y 23–187). */
export const FULL_VIEW: [number, number, number, number] = [8, 20, 112, 170];
/** A 40×40 square around the head for profile pictures, centred on the face (eyes to lips: x 56–71, y 47–59 on every body). */
export const HEAD_VIEW: [number, number, number, number] = [44, 33, 40, 40];
/** The same square centred on the whole head, hair included (lead, Dec 18): Brian's face in the tutorial, which sat high with the hair cut off. */
export const TALK_VIEW: [number, number, number, number] = [44, 27, 40, 40];

/** All of the hair, however tall or long (ADR-105). */
export const HAIR_VIEW: [number, number, number, number] = [34, 20, 60, 72];
/** The part of the body a piece of the starting outfit is on (ADR-105). */
export const OUTFIT_VIEWS: Record<string, [number, number, number, number]> = { Tops: [32, 56, 64, 64], Bottoms: [32, 96, 64, 90], Shoes: [38, 148, 52, 42] };

/** The Neon pose for a game pose id: the 45 v0.6 ids map through the converter; Neon ids pass straight through. */
export function neonPose(pose: string): string | undefined {
  if (pose in FV.MAP.poses) return undefined; // the converter maps it (and adds the hand prop)
  return pose in CT.poses ? pose : 'stand';
}

const converted = new Map<string, { character: NeonCharacter; pose: string; expression: string; notes: ConvertNote[] }>();

/**
 * Pieces with no exact Neon match (the converter's "close" grade) are left blank until they are drawn
 * (lead, Dec 17): they are on the missing-assets list. The item stays owned and sold; it just isn't drawn.
 */
export function artMissing(pieceId: string): boolean {
  if (hasStandIn(pieceId)) return false; // v0.8: drawn as a stand-in with painted details (data/clothingArt.ts)
  return !converterDraws(pieceId);
}
/** The v0.6 converter has an exact drawing for this kit piece. */
function converterDraws(pieceId: string): boolean {
  const m = FV.MAP.pieces[pieceId] as { grade?: string } | undefined;
  return !!m && m.grade === 'match';
}
const kitIds = (w: WornPiece[]) => w.filter((x): x is string => typeof x === 'string');
/** Rig pieces worn directly, and kit pieces drawn by a stand-in with painted details (data/clothingArt.ts). */
const neonPieces = (w: WornPiece[]) => [
  ...w.filter((x): x is Exclude<WornPiece, string> => typeof x !== 'string'),
  ...kitIds(w).filter(hasStandIn).map((k) => artedPiece('', k)!),
];

/** A look as a Neon character in a pose and face (kept: the same look, pose and face convert once). */
export function toNeon(c: RigCharacter, pose = 'stand', expression = 'calm') {
  const key = JSON.stringify([c, pose, expression]);
  let hit = converted.get(key);
  if (!hit) {
    const direct = neonPose(pose);
    const drawn = { body: 'female', tone: 1, face: {}, hair: {}, wardrobe: kitIds(c.wardrobe).filter(converterDraws) };
    const r0 = FV.convert(drawn, direct ? { expression } : { pose, expression });
    const r = { ...r0, character: withPieces((c.dressed ? (x: NeonCharacter) => x : (x: NeonCharacter) => bare(x, kitIds(c.wardrobe).filter(converterDraws)))(withLook(r0.character, c.look)), neonPieces(c.wardrobe)), notes: r0.notes.filter((n) => n.what === 'piece' || n.what === 'pose') };
    // Neon faces the converter doesn't know (smile) pass straight through; Neon poses get their held prop.
    const face = !(expression in FV.MAP.expressions) && expression in CT.expressions ? expression : r.expression ?? 'calm';
    const prop = direct ? POSE_PROPS[direct] : undefined;
    const held = (r.character as { hand?: { id?: string } }).hand;
    const character = prop && (!held || held.id === 'none') ? { ...r.character, hand: { id: prop, color: '#f7f1ea' } } : r.character;
    hit = { character, pose: direct ?? r.pose ?? 'stand', expression: face, notes: r.notes };
    if (converted.size > 400) converted.delete(converted.keys().next().value!);
    converted.set(key, hit);
  }
  return hit;
}

/** The look's body, build, skin, face and hair over a converted character (which brings the clothes). */
function withLook(base: NeonCharacter, look: CharacterLook): NeonCharacter {
  const col = lookColours(look), f = look.face;
  const b = base as unknown as Record<string, unknown>;
  return {
    ...b, body: look.body, build: look.build, skin: col.skin,
    face: { ...(b.face as object), shape: f.shape, eyes: f.eyes, iris: col.iris, brows: f.brows, nose: f.nose, lips: f.lips, lipColor: col.lip, beard: f.beard, marks: f.marks.length ? f.marks : 'none', liner: f.liner, shadow: col.shadow },
    hair: { ...(b.hair as object), id: look.hair.id, color: col.hair, color2: col.hair2, fx: look.hair.fx },
  } as unknown as NeonCharacter;
}

/** Every slot a worn piece can fill. Preview 8: empty top and bottom show the body's undergarments. */
const WEAR_SLOTS = ['top', 'outer', 'bottom', 'dress', 'socks', 'shoes', 'hat', 'neck', 'ears', 'wrist', 'bag', 'belt', 'gloves', 'rings', 'hairacc', 'piercing', 'pin', 'wings', 'warmers', 'glasses'];

/**
 * Clear every slot nothing worn fills (the converter starts from the rig's default outfit, jeans and shoes):
 * no clothes means undergarments and bare feet (lead, Dec 17).
 */
function bare(base: NeonCharacter, kits: string[]): NeonCharacter {
  const worn = new Set(kits.map((k) => (FV.MAP.pieces[k] as { slot?: string } | undefined)?.slot).filter(Boolean));
  const c = { ...(base as unknown as Record<string, unknown>) };
  for (const slot of WEAR_SLOTS) if (!worn.has(slot)) c[slot] = { ...(c[slot] as object), id: slot === 'shoes' ? 'barefoot' : 'none' };
  return c as unknown as NeonCharacter;
}

/** Neon pieces worn straight from the rig (M12-4), in their fixed colourway. A dress clears the top and bottom (overalls only the bottom). */
function withPieces(base: NeonCharacter, pieces: Exclude<WornPiece, string>[]): NeonCharacter {
  if (!pieces.length) return base;
  const c = { ...(base as unknown as Record<string, unknown>) };
  for (const { neon: [slot, id, color, color2, pattern], art } of pieces) {
    if (slot === 'glasses') c.glasses = { id, color };
    else c[slot] = { id, color, color2: color2 ?? color, pattern };
    // Overalls and pinafores keep the top worn under them (ADR-112).
    if (slot === 'dress') { if (!OVER_TOP.includes(id)) c.top = { id: 'none' }; c.bottom = { id: 'none' }; }
    // Details painted over the piece (ct-shop-art.js reads character.art).
    if (art) c.art = { ...(c.art as object), [slot]: art };
  }
  return c as unknown as NeonCharacter;
}

/** Kept for callers that waited for v0.6's atlases; the Neon rig needs nothing loaded. */
export async function ready(): Promise<void> {}

export type DrawOptions = { t?: number; blink?: boolean; turn?: 'look' | 'head'; dir?: 1 | -1; back?: boolean; skeleton?: NeonSkeleton };

/** One picture of a look at 1×, cut to the view. Pixel art: the stylesheet scales it by a whole number. */
export function renderCharacter(c: RigCharacter, pose: string, expression: string, view: [number, number, number, number] = FULL_VIEW, o: DrawOptions = {}): RigImage {
  const n = toNeon(c, pose, expression);
  return crop(CT.render(n.character, { style: 'neon', pose: n.pose, expression: n.expression, t: o.t ?? 0, ...o }), view);
}

/** The walking view (side on): `phase` runs 0–1 per two steps, `gait` 0 (standing) to 1 (walking). */
export function renderWalk(c: RigCharacter, dir: 1 | -1, phase: number, gait: number, expression = 'calm', view = FULL_VIEW, blink = false): RigImage {
  const n = toNeon(c, 'stand', expression);
  return crop(CT.renderSide(n.character, { dir, phase, gait, expression: n.expression, blink }), view);
}

/** A part of a full 128 × 192 render. */
export function crop(img: NeonImage, [vx, vy, vw, vh]: [number, number, number, number]): RigImage {
  if (vx === 0 && vy === 0 && vw === img.width && vh === img.height) return img;
  const out = new Uint8ClampedArray(vw * vh * 4);
  for (let y = 0; y < vh; y++) {
    const sy = y + vy;
    if (sy < 0 || sy >= img.height) continue;
    const x0 = Math.max(0, vx), x1 = Math.min(img.width, vx + vw);
    out.set(img.data.subarray((sy * img.width + x0) * 4, (sy * img.width + x1) * 4), (y * vw + (x0 - vx)) * 4);
  }
  return { width: vw, height: vh, data: out };
}

/** Puts a 1× render onto a canvas sized to it. */
export function paint(canvas: HTMLCanvasElement, img: RigImage): void {
  if (canvas.width !== img.width) canvas.width = img.width;
  if (canvas.height !== img.height) canvas.height = img.height;
  canvas.getContext('2d')!.putImageData(new ImageData(img.data as Uint8ClampedArray<ArrayBuffer>, img.width, img.height), 0, 0);
}

/** Draws a look at 1× into a canvas sized to the view. */
export async function drawCharacter(canvas: HTMLCanvasElement, c: RigCharacter, expression: string, view = FULL_VIEW, pose = 'stand'): Promise<void> {
  paint(canvas, renderCharacter(c, pose, expression, view));
}

/** A still of the face as a PNG data URL (40×40, the art's own pixels): the profile picture. */
export async function capturePortrait(c: RigCharacter, expression: string): Promise<string> {
  const canvas = document.createElement('canvas');
  await drawCharacter(canvas, c, expression, HEAD_VIEW);
  return canvas.toDataURL('image/png');
}

/** Piece ids the converter doesn't know (they are skipped when drawing; used by tests). */
export function unknownPieces(c: RigCharacter): string[] {
  return FV.convert({ wardrobe: kitIds(c.wardrobe) }).notes.filter((n) => n.grade === 'unknown').map((n) => n.id);
}

/** What the converter couldn't show exactly for this look (close matches, stand-ins). */
export function conversionNotes(c: RigCharacter): ConvertNote[] {
  return FV.convert({ wardrobe: kitIds(c.wardrobe) }).notes;
}
