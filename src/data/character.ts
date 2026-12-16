// ─────────────────────────────────────────────────────────────
// CHARACTER (M10, ADR-028; Character v0.6, ADR-033): every choice the
// character creator offers, taken from the Character v0.6 package
// (face.json, palettes.json, assets.json). Nothing here is invented
// art: each option names something the v0.6 rig draws.
//
// A character is saved in the rig's own character format (body,
// tone, face, hair). What it wears is not saved here: the equipped
// clothing supplies piece IDs at render time (kitWardrobe), so
// shopping changes the character. Expressions are not part of the
// character either (Dec 16): a post chooses its own, and the
// animations play their own faces.
//
// Body and skin tone are fixed after creation (A6, Dec 16); hair,
// face and makeup can change in Style → Looks.
// SAFE TO EXPERIMENT with labels and swatches; IDs must match the rig.
// ─────────────────────────────────────────────────────────────

import { findClothing, type WardrobeSlot } from './clothing';

export type BodyId = 'female' | 'male';
export type Tone = 1 | 2 | 3 | 4 | 5;
export type Beard = 'stubble' | 'beard' | 'mustache' | 'goatee' | 'soul_patch' | null;
export type TwoTone = 'split' | 'tips' | 'streak';

export type CharacterFace = {
  eyes: string;
  lash: 'flick' | 'soft';
  iris: string;
  brow: string;
  /** Any hair colour. Facial hair takes the brow colour (a rig rule). */
  brow_color: string;
  lips: string;
  blush: boolean;
  freckles: boolean;
  mole: 'cheek' | 'lip' | 'eye' | null;
  beard: Beard;
  makeup: { liner: string | null; shadow: string | null };
};

export type CharacterHair = { style: string; color: string; color2?: string; two_tone?: TwoTone };

/** The saved character, in the rig's format (without id, name and wardrobe). */
export type CharacterLook = {
  body: BodyId;
  tone: Tone;
  face: CharacterFace;
  hair: CharacterHair;
};

export type Option<T extends string | number = string> = { id: T; name: string; swatch?: string };

/** "Body 1" and "Body 2", no gender words; any body wears anything (A8). */
export const BODIES: Option<BodyId>[] = [
  { id: 'female', name: 'Body 1' },
  { id: 'male', name: 'Body 2' },
];

/** The five hand-tuned tones (the same ramps as v0.3); swatches are each ramp's midtone. */
export const SKIN_TONES: Option<Tone>[] = [
  { id: 1, name: 'Tone 1', swatch: '#f0c6b8' },
  { id: 2, name: 'Tone 2', swatch: '#ecb594' },
  { id: 3, name: 'Tone 3', swatch: '#cc7d66' },
  { id: 4, name: 'Tone 4', swatch: '#9d5d43' },
  { id: 5, name: 'Tone 5', swatch: '#5b3330' },
];

/** 34 styles: the 22 from v0.3 and 12 new in v0.6. */
export const HAIRSTYLES: Option[] = [
  { id: 'wavy_curtain', name: 'Wavy curtain' },
  { id: 'voluminous_waves', name: 'Voluminous waves' },
  { id: 'long_sleek', name: 'Long sleek' },
  { id: 'long_layered', name: 'Long layered' },
  { id: 'hime_cut', name: 'Hime cut' },
  { id: 'curtain_bob', name: 'Curtain bob' },
  { id: 'wolf_cut', name: 'Wolf cut' },
  { id: 'shag_mullet', name: 'Shag mullet' },
  { id: 'emo_fringe', name: 'Emo fringe' },
  { id: 'pixie_swept', name: 'Pixie swept' },
  { id: 'textured_crop', name: 'Textured crop' },
  { id: 'two_block', name: 'Two-block' },
  { id: 'undercut_swept', name: 'Swept undercut' },
  { id: 'side_part', name: 'Side part' },
  { id: 'slick_back', name: 'Slick back' },
  { id: 'quiff', name: 'Quiff' },
  { id: 'mohawk', name: 'Mohawk' },
  { id: 'buzz', name: 'Buzz cut' },
  { id: 'curly_top_fade', name: 'Curly top fade' },
  { id: 'curly_mop', name: 'Curly mop' },
  { id: 'big_curls', name: 'Big curls' },
  { id: 'afro', name: 'Afro' },
  { id: 'afro_puff', name: 'Afro puff' },
  { id: 'short_twists', name: 'Short twists' },
  { id: 'cornrows', name: 'Cornrows' },
  { id: 'locs_long', name: 'Long locs' },
  { id: 'box_braids', name: 'Box braids' },
  { id: 'twin_braids', name: 'Twin braids' },
  { id: 'twin_tails', name: 'Twin tails' },
  { id: 'high_ponytail', name: 'High ponytail' },
  { id: 'high_ponytail_lift', name: 'Ponytail lift' },
  { id: 'space_buns', name: 'Space buns' },
  { id: 'man_bun', name: 'Top knot' },
  { id: 'chignon_updo', name: 'Chignon updo' },
];

/** 18 colours, all palette ramps in v0.6. Swatch = ramp step 5 of 7. */
export const HAIR_COLOURS: (Option & { natural: boolean })[] = [
  { id: 'black', name: 'Black', swatch: '#3d2f45', natural: true },
  { id: 'darkbrown', name: 'Dark brown', swatch: '#674029', natural: true },
  { id: 'chestnut', name: 'Chestnut', swatch: '#7a4a2c', natural: true },
  { id: 'auburn', name: 'Auburn', swatch: '#963c22', natural: true },
  { id: 'copper', name: 'Copper', swatch: '#b85a28', natural: true },
  { id: 'strawberry', name: 'Strawberry blonde', swatch: '#d67a50', natural: true },
  { id: 'honey', name: 'Honey', swatch: '#c99a52', natural: true },
  { id: 'golden', name: 'Golden blonde', swatch: '#d0ac4a', natural: true },
  { id: 'ashbrown', name: 'Ash brown', swatch: '#7a7066', natural: true },
  { id: 'platinum', name: 'Platinum', swatch: '#e2ddde', natural: true },
  { id: 'silver', name: 'Silver', swatch: '#bebec6', natural: true },
  { id: 'plum', name: 'Plum', swatch: '#6c2c40', natural: false },
  { id: 'cherry', name: 'Cherry', swatch: '#c42a44', natural: false },
  { id: 'pink', name: 'Pink', swatch: '#e283b0', natural: false },
  { id: 'lavender', name: 'Lavender', swatch: '#a694d2', natural: false },
  { id: 'cobalt', name: 'Cobalt', swatch: '#4266cc', natural: false },
  { id: 'teal', name: 'Teal', swatch: '#2f8582', natural: false },
  { id: 'mint', name: 'Mint', swatch: '#68b49a', natural: false },
];

/** Brows and facial hair can take any hair colour in v0.6. */
export const BROW_COLOURS = HAIR_COLOURS;

export const TWO_TONE: Option<TwoTone | 'none'>[] = [
  { id: 'none', name: 'One colour' },
  { id: 'split', name: 'Split' },
  { id: 'tips', name: 'Dyed tips' },
  { id: 'streak', name: 'Front streaks' },
];

export const EYE_SHAPES: Option[] = [
  { id: 'round', name: 'Round' },
  { id: 'almond', name: 'Almond' },
  { id: 'upturned', name: 'Upturned' },
  { id: 'downturned', name: 'Downturned' },
  { id: 'monolid', name: 'Monolid' },
  { id: 'doe', name: 'Doe' },
];

export const IRIS_COLOURS: Option[] = [
  { id: 'brown', name: 'Brown', swatch: '#e0b060' },
  { id: 'dark', name: 'Dark', swatch: '#8a5a3a' },
  { id: 'hazel', name: 'Hazel', swatch: '#c2b45a' },
  { id: 'green', name: 'Green', swatch: '#86bc6a' },
  { id: 'blue', name: 'Blue', swatch: '#8ab4e0' },
  { id: 'grey', name: 'Grey', swatch: '#aab4be' },
  { id: 'amber', name: 'Amber', swatch: '#e8b44a' },
];

export const LASHES: Option<CharacterFace['lash']>[] = [
  { id: 'flick', name: 'Flicked' },
  { id: 'soft', name: 'Soft' },
];

export const BROW_SHAPES: Option[] = [
  { id: 'arched', name: 'Arched' },
  { id: 'straight', name: 'Straight' },
  { id: 'thick', name: 'Thick' },
  { id: 'thin', name: 'Thin' },
  { id: 'rounded', name: 'Rounded' },
  { id: 'sharp', name: 'Sharp' },
];

/** Lip colours. "Rosy" and "Natural" follow the skin tone; their swatches show tone 3. */
export const LIP_SETS: Option[] = [
  { id: 'f', name: 'Rosy', swatch: '#f0a7a0' },
  { id: 'm', name: 'Natural', swatch: '#dc9c80' },
  { id: 'nude', name: 'Nude', swatch: '#e2b4a4' },
  { id: 'pink', name: 'Pink', swatch: '#f6a4c4' },
  { id: 'coral', name: 'Coral', swatch: '#f8a48c' },
  { id: 'red', name: 'Red', swatch: '#e8575a' },
  { id: 'berry', name: 'Berry', swatch: '#cc6688' },
  { id: 'wine', name: 'Wine', swatch: '#c46068' },
  { id: 'plum', name: 'Plum', swatch: '#ac5a90' },
  { id: 'dark', name: 'Dark', swatch: '#8e6278' },
  { id: 'black', name: 'Black', swatch: '#5a4e62' },
];

/** Makeup (Dec 16: all of it in the creator). "None" leaves the eyes bare. */
export const EYELINERS: Option[] = [
  { id: 'none', name: 'None' },
  { id: 'black', name: 'Black', swatch: '#1b1020' },
  { id: 'brown', name: 'Brown', swatch: '#3a2216' },
  { id: 'plum', name: 'Plum', swatch: '#3c1630' },
  { id: 'navy', name: 'Navy', swatch: '#1a2440' },
  { id: 'white', name: 'White', swatch: '#f4ecef' },
];

export const EYESHADOWS: Option[] = [
  { id: 'none', name: 'None' },
  { id: 'rose', name: 'Rose', swatch: '#e0a0a8' },
  { id: 'smoke', name: 'Smoke', swatch: '#7c7a90' },
  { id: 'gold', name: 'Gold', swatch: '#dcb85e' },
  { id: 'blue', name: 'Blue', swatch: '#70a0d8' },
  { id: 'lilac', name: 'Lilac', swatch: '#b09cd8' },
  { id: 'green', name: 'Green', swatch: '#70b084' },
];

export const MOLES: Option[] = [
  { id: 'none', name: 'None' },
  { id: 'cheek', name: 'Cheek' },
  { id: 'lip', name: 'Above the lip' },
  { id: 'eye', name: 'Under the eye' },
];

export const FACIAL_HAIR: Option<string>[] = [
  { id: 'none', name: 'None' },
  { id: 'stubble', name: 'Stubble' },
  { id: 'mustache', name: 'Moustache' },
  { id: 'goatee', name: 'Goatee' },
  { id: 'soul_patch', name: 'Soul patch' },
  { id: 'beard', name: 'Beard' },
];

/** The rig's 13 expressions, offered when composing a post (Dec 16: a post's own, never the player's). */
export const EXPRESSIONS: Option[] = [
  { id: 'neutral', name: 'Neutral' },
  { id: 'calm', name: 'Calm' },
  { id: 'happy', name: 'Happy' },
  { id: 'delighted', name: 'Delighted' },
  { id: 'smug', name: 'Smug' },
  { id: 'wink', name: 'Wink' },
  { id: 'kiss', name: 'Kiss' },
  { id: 'pout', name: 'Pout' },
  { id: 'tongue_out', name: 'Tongue out' },
  { id: 'shocked', name: 'Shocked' },
  { id: 'upset', name: 'Upset' },
  { id: 'angry', name: 'Angry' },
  { id: 'asleep', name: 'Asleep' },
];

/** Expressions the creator's preview can show (never saved). */
export const PREVIEW_EXPRESSIONS: Option[] = EXPRESSIONS.filter((e) => ['calm', 'happy', 'delighted', 'smug', 'wink', 'upset'].includes(e.id));

/** Starter outfit (A2, Dec 16): one T-shirt, one bottom and one pair of footwear. */
export const STARTER_CHOICES: { slot: WardrobeSlot; label: string; items: string[] }[] = [
  { slot: 'Tops', label: 'T-shirt', items: ['white-tee', 'striped-tee', 'k-tee-oversized-sunset'] },
  { slot: 'Bottoms', label: 'Bottom', items: ['jeans', 'cargo-pants', 'k-shorts-denim-cutoff'] },
  { slot: 'Shoes', label: 'Footwear', items: ['canvas-shoes', 'k-sneakers-white-coral', 'k-flats-ballet-black'] },
];
export type StarterOutfit = Partial<Record<WardrobeSlot, string>>;
export const DEFAULT_STARTER: StarterOutfit = { Tops: 'white-tee', Bottoms: 'jeans', Shoes: 'canvas-shoes' };

const FACE: CharacterFace = { eyes: 'round', lash: 'flick', iris: 'brown', brow: 'arched', brow_color: 'darkbrown', lips: 'f', blush: false, freckles: false, mole: null, beard: null, makeup: { liner: null, shadow: null } };

/** A new creator before any choice: tone 3 (the original kit tone), dark brown hair. */
export const DEFAULT_LOOK: CharacterLook = {
  body: 'female',
  tone: 3,
  face: { ...FACE },
  hair: { style: 'wavy_curtain', color: 'darkbrown' },
};

/** The Day 6 test creator: Maya's config from the kit (A9). */
export const MAYA_LOOK: CharacterLook = {
  body: 'female',
  tone: 5,
  face: { ...FACE, eyes: 'upturned', iris: 'amber', lips: 'berry', blush: true },
  hair: { style: 'space_buns', color: 'pink' },
};

const pick = <T,>(list: readonly T[], rng: () => number): T => list[Math.floor(rng() * list.length)];

/** Natural hair colours keep matching brows; expressive colours get dark brows, as on the showcase characters. */
export function browColourFor(hairColour: string, rng: () => number = Math.random): string {
  const colour = HAIR_COLOURS.find((c) => c.id === hairColour);
  if (colour?.natural) return colour.id;
  return rng() < 0.5 ? 'darkbrown' : 'black';
}

/** A random appearance (identity is never randomised). Makeup and two-tone hair come up now and then. */
export function randomLook(rng: () => number = Math.random, fixed?: { body: BodyId; tone: Tone }): CharacterLook {
  const body = fixed?.body ?? pick(BODIES, rng).id;
  const style = pick(HAIRSTYLES, rng);
  const color = pick(HAIR_COLOURS, rng).id;
  const beard = body === 'male' && rng() < 0.4 ? (pick(FACIAL_HAIR.slice(1), rng).id as Beard) : null;
  const two = rng() < 0.15 ? pick(TWO_TONE.slice(1), rng).id as TwoTone : undefined;
  const hair: CharacterHair = two ? { style: style.id, color, color2: pick(HAIR_COLOURS, rng).id, two_tone: two } : { style: style.id, color };
  return {
    body,
    tone: fixed?.tone ?? pick(SKIN_TONES, rng).id,
    face: {
      eyes: pick(EYE_SHAPES, rng).id,
      lash: pick(LASHES, rng).id,
      iris: pick(IRIS_COLOURS, rng).id,
      brow: pick(BROW_SHAPES, rng).id,
      brow_color: browColourFor(color, rng),
      lips: pick(LIP_SETS, rng).id,
      blush: rng() < 0.4,
      freckles: rng() < 0.25,
      mole: rng() < 0.15 ? (pick(MOLES.slice(1), rng).id as CharacterFace['mole']) : null,
      beard,
      makeup: {
        liner: rng() < 0.3 ? pick(EYELINERS.slice(1), rng).id : null,
        shadow: rng() < 0.2 ? pick(EYESHADOWS.slice(1), rng).id : null,
      },
    },
    hair,
  };
}

export function randomStarter(rng: () => number = Math.random): StarterOutfit {
  return Object.fromEntries(STARTER_CHOICES.map((c) => [c.slot, pick(c.items, rng)]));
}

const has = <T,>(list: { id: T }[], id: unknown): id is T => list.some((o) => o.id === id);
const orNone = (list: Option[], v: unknown): string | null => (typeof v === 'string' && v !== 'none' && has(list, v) ? v : null);

/**
 * Any stored look (an old save, a save code) made safe: unknown values fall back to the default's.
 * v0.3 looks carry hair.version and an expression; both are dropped (save version 6).
 */
export function normalizeLook(raw: unknown): CharacterLook {
  const r = (raw ?? {}) as Partial<CharacterLook> & { face?: Partial<CharacterFace>; hair?: Partial<CharacterHair> };
  const d = DEFAULT_LOOK;
  const f: Partial<CharacterFace> = r.face ?? {};
  const h: Partial<CharacterHair> = r.hair ?? {};
  const color = has(HAIR_COLOURS, h.color) ? h.color : d.hair.color;
  const hair: CharacterHair = { style: has(HAIRSTYLES, h.style) ? h.style : d.hair.style, color };
  if (h.two_tone && has(TWO_TONE, h.two_tone) && has(HAIR_COLOURS, h.color2)) { hair.two_tone = h.two_tone; hair.color2 = h.color2; }
  return {
    body: has(BODIES, r.body) ? r.body : d.body,
    tone: has(SKIN_TONES, r.tone) ? r.tone : d.tone,
    face: {
      eyes: has(EYE_SHAPES, f.eyes) ? f.eyes : d.face.eyes,
      lash: has(LASHES, f.lash) ? f.lash : d.face.lash,
      iris: has(IRIS_COLOURS, f.iris) ? f.iris : d.face.iris,
      brow: has(BROW_SHAPES, f.brow) ? f.brow : d.face.brow,
      brow_color: has(BROW_COLOURS, f.brow_color) ? f.brow_color : d.face.brow_color,
      lips: has(LIP_SETS, f.lips) ? f.lips : d.face.lips,
      blush: typeof f.blush === 'boolean' ? f.blush : d.face.blush,
      freckles: typeof f.freckles === 'boolean' ? f.freckles : d.face.freckles,
      mole: orNone(MOLES, f.mole) as CharacterFace['mole'],
      beard: orNone(FACIAL_HAIR, f.beard) as Beard,
      makeup: { liner: orNone(EYELINERS, f.makeup?.liner), shadow: orNone(EYESHADOWS, f.makeup?.shadow) },
    },
    hair,
  };
}

/** The pre-M10 look (five numbers) turned into a character: same body and tone, the style and colour at that index. */
export function lookFromLegacy(old: { bodyType?: number; skinTone?: number; hairstyle?: number; hairColour?: number }): CharacterLook {
  const v03 = ['black', 'darkbrown', 'plum', 'copper', 'honey', 'platinum', 'pink', 'teal', 'silver'];
  const v03Styles = ['wavy_curtain', 'voluminous_waves', 'long_sleek', 'long_layered', 'wolf_cut', 'shag_mullet', 'pixie_swept', 'textured_crop', 'undercut_swept', 'buzz', 'curly_top_fade', 'curly_mop', 'big_curls', 'afro', 'afro_puff', 'box_braids', 'twin_braids', 'high_ponytail', 'high_ponytail_lift', 'space_buns', 'man_bun', 'chignon_updo'];
  const style = v03Styles[Math.min(v03Styles.length - 1, Math.max(0, old.hairstyle ?? 0))];
  const colour = v03[Math.min(v03.length - 1, Math.max(0, old.hairColour ?? 0))];
  return normalizeLook({
    ...DEFAULT_LOOK,
    body: old.bodyType === 1 ? 'male' : 'female',
    tone: (Math.min(4, Math.max(0, old.skinTone ?? 2)) + 1) as Tone,
    hair: { style, color: colour },
    face: { ...DEFAULT_LOOK.face, brow_color: browColourFor(colour, () => 0) },
  });
}

/**
 * The piece IDs to draw for what is worn, with the layering rules (spec G3, G4): a dress replaces the
 * top and the bottom; items with no art (clothing.kit unset) draw nothing. The rig adds underwear by
 * itself when there is no top and bottom. Legwear (B1) draws under shoes; leg warmers over them.
 */
export function kitWardrobe(equipped: Partial<Record<WardrobeSlot, string>>): string[] {
  const kitOf = (slot: WardrobeSlot) => {
    const id = equipped[slot];
    return id ? findClothing(id)?.kit : undefined;
  };
  const dress = kitOf('Dresses');
  const rest: WardrobeSlot[] = ['Legwear', 'Outerwear', 'Shoes', 'Bags', 'Jewellery', 'Eyewear', 'Headwear'];
  const slots: WardrobeSlot[] = dress ? ['Dresses', ...rest] : ['Tops', 'Bottoms', ...rest];
  return slots.map(kitOf).filter((k): k is string => Boolean(k));
}

/** The rig's character format. Unset options are left out, as the rig expects. */
export function rigCharacter(look: CharacterLook, wardrobe: string[]) {
  const { mole, beard, makeup, ...face } = look.face;
  const out: Record<string, unknown> = { ...face };
  if (mole) out.mole = mole;
  if (beard) out.beard = beard;
  const m: Record<string, string> = {};
  if (makeup?.liner) m.liner = makeup.liner;
  if (makeup?.shadow) m.shadow = makeup.shadow;
  if (Object.keys(m).length) out.makeup = m;
  return { body: look.body, tone: look.tone, face: out, hair: { ...look.hair }, wardrobe };
}
