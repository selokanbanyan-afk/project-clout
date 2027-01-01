// ─────────────────────────────────────────────────────────────
// CHARACTER (M10, ADR-028; Character v0.6, ADR-033): every choice the
// character creator offers, taken from the Character v0.6 package
// (face.json, palettes.json, assets.json). Nothing here is invented
// art: each option names something the v0.6 rig draws.
//
// M12-4 (save v10): a character is saved in the Neon rig's terms
// (body, build, skin, face, hair; data/neonLook.ts lists what it
// draws). v0.6 looks convert with lookFromV06. What it wears is not saved here: the equipped
// clothing supplies piece IDs at render time (kitWardrobe), so
// shopping changes the character. Expressions are not part of the
// character either (Dec 16): a post chooses its own, and the
// animations play their own faces.
//
// Body, build and skin are fixed after creation (A6; lead, Dec 17);
// hair, colours, face and makeup change in Style → Looks.
// SAFE TO EXPERIMENT with labels and swatches; IDs must match the rig.
// ─────────────────────────────────────────────────────────────

import { findClothing, wornOverTop, type WardrobeSlot } from './clothing';
import { artedPiece } from './clothingArt';
import { NEON_OPTIONS, V06 } from './neonLook';
import { tx } from '../text/language';
import { term } from '../text/terms';

export type BodyId = 'feminine' | 'masculine' | 'neutral';
export type BuildId = 'slim' | 'curvy' | 'broad';
export type HairFx = 'none' | 'tips' | 'split' | 'streaks';

/** The face, in the Neon rig's terms. Colours are ids from the lists below (drawn with their swatch). */
export type CharacterFace = {
  shape: string;
  eyes: string;
  iris: string;
  brows: string;
  nose: string;
  lips: string;
  /** Lip colour id, or null for the skin's own. */
  lipColor: string | null;
  beard: string;
  /** Any of freckles, mole, blush, bandage, stars. */
  marks: string[];
  liner: string;
  /** Eyeshadow id, or null. */
  shadow: string | null;
};

export type CharacterHair = { id: string; color: string; color2: string; fx: HairFx };

/**
 * The saved character (save v10, M12-4): body, build and skin are fixed after creation;
 * hair, colours, face and makeup change in Style. What is worn is not part of it.
 */
export type CharacterLook = {
  body: BodyId;
  build: BuildId;
  skin: string;
  face: CharacterFace;
  hair: CharacterHair;
};

export type Option<T extends string | number = string> = { id: T; name: string; swatch?: string };

const title = (id: string) => (id.charAt(0).toUpperCase() + id.slice(1)).replace(/_/g, ' ');
const opts = (ids: readonly string[], names: Record<string, string> = {}): Option[] => ids.map((id) => ({ id, name: term(names[id] ?? title(id)) }));

/**
 * The three bodies, named (lead, Dec 17; replaces A8's "Body 1–3"). The body is also the player's
 * pronouns, for anything that talks about the player (PLAYER_PRONOUNS). Most clothes fit every body;
 * some are made for one or two (data/clothing.ts fitsBody).
 */
export const BODIES: Option<BodyId>[] = [
  { id: 'neutral', name: term('Neutral') },
  { id: 'feminine', name: term('Feminine') },
  { id: 'masculine', name: term('Masculine') },
];

/** The player's pronouns by body (lead, Dec 17), for NPC text: castText fills {player.she}, {player.her}, {player.hers}. */
export const PLAYER_PRONOUNS: Record<BodyId, { she: string; her: string; hers: string }> = {
  feminine: { she: 'she', her: 'her', hers: 'her' },
  masculine: { she: 'he', her: 'him', hers: 'his' },
  neutral: { she: 'they', her: 'them', hers: 'their' },
};

export const BUILDS: Option<BuildId>[] = [
  { id: 'slim', name: term('Slim') },
  { id: 'curvy', name: term('Curvy') },
  { id: 'broad', name: term('Broad') },
];

/** 12 skin tones, light to dark: v0.6's five and the Neon cast's own. PLACEHOLDER selection (M12-4, lead: a wider fixed palette). */
export const SKIN_TONES: Option[] = [
  '#fbe0cc', '#f0c6b8', '#f6c9a0', '#ecb594', '#e6a283', '#c98558', '#b97854', '#a5673f', '#8a4b35', '#764636', '#63372b', '#472722',
].map((swatch, i) => ({ id: `tone${i + 1}`, name: `${tx('Tone', 'Warna')} ${i + 1}`, swatch }));

/** The Neon rig's 32 hairstyles. */
export const HAIRSTYLES: Option[] = opts([...NEON_OPTIONS.hair.filter((h) => h !== 'bald'), 'bald'], {
  big_curls: 'Big curls', curly_fade: 'Curly fade', two_block: 'Two-block', side_part: 'Side part', box_braids: 'Box braids', man_bun: 'Man bun',
  afro_puff: 'Afro puff', hime: 'Hime cut', twin_tails: 'Twin tails', swoop: 'Swoop', crop: 'Crop', slick: 'Slicked back', long: 'Long',
});

export const HAIR_COLOURS: (Option & { natural: boolean })[] = [
  { id: 'black', name: term('Black'), swatch: '#3d2f45', natural: true },
  { id: 'darkbrown', name: term('Dark brown'), swatch: '#674029', natural: true },
  { id: 'chestnut', name: term('Chestnut'), swatch: '#7a4a2c', natural: true },
  { id: 'auburn', name: term('Auburn'), swatch: '#963c22', natural: true },
  { id: 'copper', name: term('Copper'), swatch: '#b85a28', natural: true },
  { id: 'strawberry', name: term('Strawberry blonde'), swatch: '#d67a50', natural: true },
  { id: 'honey', name: term('Honey'), swatch: '#c99a52', natural: true },
  { id: 'golden', name: term('Golden blonde'), swatch: '#d0ac4a', natural: true },
  { id: 'ashbrown', name: term('Ash brown'), swatch: '#7a7066', natural: true },
  { id: 'platinum', name: term('Platinum'), swatch: '#e2ddde', natural: true },
  { id: 'silver', name: term('Silver'), swatch: '#bebec6', natural: true },
  { id: 'plum', name: term('Plum'), swatch: '#6c2c40', natural: false },
  { id: 'cherry', name: term('Cherry'), swatch: '#c42a44', natural: false },
  { id: 'pink', name: term('Pink'), swatch: '#e283b0', natural: false },
  { id: 'lavender', name: term('Lavender'), swatch: '#a694d2', natural: false },
  { id: 'cobalt', name: term('Cobalt'), swatch: '#4266cc', natural: false },
  { id: 'teal', name: term('Teal'), swatch: '#2f8582', natural: false },
  { id: 'mint', name: term('Mint'), swatch: '#68b49a', natural: false },
];

export const HAIR_FX: Option<HairFx>[] = [
  { id: 'none', name: term('One color') },
  { id: 'split', name: term('Split') },
  { id: 'tips', name: term('Dyed tips') },
  { id: 'streaks', name: term('Streaks') },
];

export const FACE_SHAPES = opts(NEON_OPTIONS.face.shape);
export const EYE_SHAPES = opts(NEON_OPTIONS.face.eyes, { cat: 'Upturned', droopy: 'Downturned' });
export const IRIS_COLOURS: Option[] = [
  { id: 'brown', name: term('Brown'), swatch: '#e0b060' },
  { id: 'dark', name: term('Dark'), swatch: '#8a5a3a' },
  { id: 'hazel', name: term('Hazel'), swatch: '#c2b45a' },
  { id: 'green', name: term('Green'), swatch: '#86bc6a' },
  { id: 'blue', name: term('Blue'), swatch: '#8ab4e0' },
  { id: 'grey', name: term('Gray'), swatch: '#aab4be' },
  { id: 'amber', name: term('Amber'), swatch: '#e8b44a' },
];

export const BROW_SHAPES = opts(NEON_OPTIONS.face.brows, { flat: 'Straight' });
export const NOSES = opts(NEON_OPTIONS.face.nose);
export const LIP_SHAPES = opts(NEON_OPTIONS.face.lips);
export const LIP_COLOURS: Option[] = [{ id: 'none', name: term('Natural') }, ...Object.entries(V06.lips).map(([id, swatch]) => ({ id, name: term(title(id)), swatch }))];
export const EYELINERS = opts(NEON_OPTIONS.face.liner, { wing: 'Winged' });
export const EYESHADOWS: Option[] = [{ id: 'none', name: term('None') }, ...Object.entries(V06.shadow).map(([id, swatch]) => ({ id, name: term(title(id)), swatch }))];
export const MARKS = opts(NEON_OPTIONS.face.marks.filter((m) => m !== 'none'));
export const FACIAL_HAIR = opts(NEON_OPTIONS.face.beard, { soul_patch: 'Soul patch' });

export const EXPRESSIONS: Option[] = [
  { id: 'neutral', name: tx('Neutral', 'Netral') },
  { id: 'calm', name: tx('Calm', 'Tenang') },
  { id: 'smile', name: tx('Smile', 'Senyum') },
  { id: 'happy', name: tx('Happy', 'Senang') },
  { id: 'delighted', name: tx('Delighted', 'Girang') },
  { id: 'smug', name: tx('Smug', 'Sombong') },
  { id: 'wink', name: tx('Wink', 'Kedip') },
  { id: 'kiss', name: tx('Kiss', 'Cium') },
  { id: 'pout', name: tx('Pout', 'Manyun') },
  { id: 'tongue_out', name: tx('Tongue out', 'Melet') },
  { id: 'shocked', name: tx('Shocked', 'Kaget') },
  { id: 'upset', name: tx('Upset', 'Sedih') },
  { id: 'bored', name: tx('Bored', 'Bosan') },
  { id: 'angry', name: tx('Angry', 'Marah') },
  { id: 'asleep', name: tx('Asleep', 'Tidur') },
];

/** Expressions the creator's preview can show (never saved). */
export const PREVIEW_EXPRESSIONS: Option[] = EXPRESSIONS.filter((e) => ['calm', 'happy', 'delighted', 'smug', 'wink', 'upset'].includes(e.id));

/** Starter outfit (A2, Dec 16): one T-shirt, one bottom and one pair of footwear. */
export const STARTER_CHOICES: { slot: WardrobeSlot; label: string; items: string[] }[] = [
  { slot: 'Tops', label: tx('T-shirt', 'Kaus'), items: ['white-tee', 'striped-tee', 'k-tee-oversized-sunset'] },
  { slot: 'Bottoms', label: tx('Bottom', 'Bawahan'), items: ['jeans', 'cargo-pants', 'k-shorts-denim-cutoff'] },
  { slot: 'Shoes', label: tx('Footwear', 'Sepatu'), items: ['canvas-shoes', 'k-sneakers-white-coral', 'k-flats-ballet-black'] },
];
/** What the masculine body picks from (ADR-111): the same three rows, in menswear. */
const STARTER_MASCULINE: Partial<Record<WardrobeSlot, string[]>> = {
  Tops: ['white-tee', 'm-henley-shirt', 'k-tee-oversized-sunset'],
  Bottoms: ['jeans', 'cargo-pants', 'm-relaxed-work-pants'],
  Shoes: ['canvas-shoes', 'k-sneakers-white-coral', 'm-suede-desert-boots'],
};
export const starterChoices = (body: BodyId): typeof STARTER_CHOICES =>
  (body === 'masculine' ? STARTER_CHOICES.map((c) => ({ ...c, items: STARTER_MASCULINE[c.slot] ?? c.items })) : STARTER_CHOICES);
/** The chosen outfit after a change of body: a piece the new body isn't offered becomes the one in its place. */
export const starterFor = (outfit: StarterOutfit, body: BodyId): StarterOutfit => {
  const all = BODIES.map((b) => starterChoices(b.id));
  return Object.fromEntries(starterChoices(body).map((c, row) => {
    const id = outfit[c.slot] ?? c.items[0];
    if (c.items.includes(id)) return [c.slot, id];
    return [c.slot, c.items[Math.max(0, ...all.map((rows) => rows[row].items.indexOf(id)))]];
  }));
};
export type StarterOutfit = Partial<Record<WardrobeSlot, string>>;
export const DEFAULT_STARTER: StarterOutfit = { Tops: 'white-tee', Bottoms: 'jeans', Shoes: 'canvas-shoes' };

const FACE: CharacterFace = { shape: 'oval', eyes: 'round', iris: 'brown', brows: 'arched', nose: 'button', lips: 'natural', lipColor: null, beard: 'none', marks: [], liner: 'none', shadow: null };

/** A new creator before any choice: dark brown wavy hair. */
export const DEFAULT_LOOK: CharacterLook = {
  body: 'feminine', build: 'slim', skin: 'tone5',
  face: { ...FACE },
  hair: { id: 'wavy', color: 'darkbrown', color2: 'pink', fx: 'none' },
};

/** The Day 6 test creator, Maya (A9). */
export const MAYA_LOOK: CharacterLook = {
  body: 'feminine', build: 'slim', skin: 'tone10',
  face: { ...FACE, eyes: 'cat', iris: 'amber', lipColor: 'berry', marks: ['blush'] },
  hair: { id: 'buns', color: 'pink', color2: 'pink', fx: 'none' },
};

const pick = <T,>(list: readonly T[], rng: () => number): T => list[Math.floor(rng() * list.length)];

/** A random appearance (identity is never randomized). Makeup and two-tone hair come up now and then. */
export function randomLook(rng: () => number = Math.random, fixed?: { body: BodyId; build: BuildId; skin: string }): CharacterLook {
  const body = fixed?.body ?? pick(BODIES, rng).id;
  const marks = MARKS.filter((m) => ['freckles', 'mole', 'blush'].includes(m.id) && rng() < 0.2).map((m) => m.id);
  return {
    body,
    build: fixed?.build ?? pick(BUILDS, rng).id,
    skin: fixed?.skin ?? pick(SKIN_TONES, rng).id,
    face: {
      shape: pick(FACE_SHAPES, rng).id, eyes: pick(EYE_SHAPES, rng).id, iris: pick(IRIS_COLOURS, rng).id, brows: pick(BROW_SHAPES, rng).id,
      nose: pick(NOSES, rng).id, lips: pick(LIP_SHAPES, rng).id, lipColor: rng() < 0.4 ? pick(LIP_COLOURS.slice(1), rng).id : null,
      beard: body === 'masculine' && rng() < 0.4 ? pick(FACIAL_HAIR.slice(1), rng).id : 'none', marks,
      liner: rng() < 0.3 ? pick(EYELINERS.slice(1), rng).id : 'none', shadow: rng() < 0.2 ? pick(EYESHADOWS.slice(1), rng).id : null,
    },
    hair: { id: pick(HAIRSTYLES, rng).id, color: pick(HAIR_COLOURS, rng).id, color2: pick(HAIR_COLOURS, rng).id, fx: rng() < 0.15 ? pick(HAIR_FX.slice(1), rng).id : 'none' },
  };
}

export function randomStarter(rng: () => number = Math.random, body: BodyId = 'feminine'): StarterOutfit {
  return Object.fromEntries(starterChoices(body).map((c) => [c.slot, pick(c.items, rng)]));
}

const has = <T,>(list: { id: T }[], id: unknown): id is T => list.some((o) => o.id === id);
const orNull = (list: Option[], v: unknown): string | null => (typeof v === 'string' && v !== 'none' && has(list, v) ? v : null);

/** Any stored look (an old save, a save code) made safe: unknown values fall back to the default's. */
export function normalizeLook(raw: unknown): CharacterLook {
  const r = (raw ?? {}) as Partial<CharacterLook> & { face?: Partial<CharacterFace>; hair?: Partial<CharacterHair> };
  const d = DEFAULT_LOOK, f: Partial<CharacterFace> = r.face ?? {}, h: Partial<CharacterHair> = r.hair ?? {};
  const one = <T extends string>(list: Option<T>[], v: unknown, fallback: T): T => (has(list, v) ? (v as T) : fallback);
  return {
    body: one(BODIES, r.body, d.body),
    build: one(BUILDS, r.build, d.build),
    skin: one(SKIN_TONES, r.skin, d.skin),
    face: {
      shape: one(FACE_SHAPES, f.shape, d.face.shape), eyes: one(EYE_SHAPES, f.eyes, d.face.eyes), iris: one(IRIS_COLOURS, f.iris, d.face.iris),
      brows: one(BROW_SHAPES, f.brows, d.face.brows), nose: one(NOSES, f.nose, d.face.nose), lips: one(LIP_SHAPES, f.lips, d.face.lips),
      lipColor: orNull(LIP_COLOURS, f.lipColor), beard: one(FACIAL_HAIR, f.beard, 'none'),
      marks: Array.isArray(f.marks) ? f.marks.filter((m) => has(MARKS, m)) : [],
      liner: one(EYELINERS, f.liner, 'none'), shadow: orNull(EYESHADOWS, f.shadow),
    },
    hair: { id: one(HAIRSTYLES, h.id, d.hair.id), color: one(HAIR_COLOURS, h.color, d.hair.color), color2: one(HAIR_COLOURS, h.color2, d.hair.color2), fx: one(HAIR_FX, h.fx, 'none') },
  };
}

/** The tone (1–5) of a v0.6 look as one of the 12 tones: the same colour. */
const V06_TONE = ['tone2', 'tone4', 'tone5', 'tone7', 'tone10'];

/**
 * A v0.6 look (saves before v10, the people's looks) as a Neon look, with the package's own tables
 * (data/neonLook.ts, from from-v06.js): the same rules as the rig's converter.
 */
export function lookFromV06(raw: unknown): CharacterLook {
  const v = (raw ?? {}) as { body?: string; tone?: number; face?: Record<string, unknown>; hair?: Record<string, unknown> };
  const f = v.face ?? {}, h = v.hair ?? {}, mk = (f.makeup ?? {}) as { liner?: string | null; shadow?: string | null };
  const body = V06.body[v.body ?? 'female'] ?? V06.body.female;
  const str = (x: unknown) => (typeof x === 'string' ? x : '');
  return normalizeLook({
    body: body.body, build: body.build, skin: V06_TONE[Math.min(4, Math.max(0, (v.tone ?? 3) - 1))],
    face: {
      shape: body.shape, eyes: V06.eyes[str(f.eyes)] ?? (f.lash === 'soft' ? 'almond' : 'round'), iris: str(f.iris) || 'brown', brows: V06.brows[str(f.brow)] ?? 'soft',
      nose: 'button', lips: 'natural', lipColor: V06.lips[str(f.lips)] ? str(f.lips) : null, beard: V06.beards[str(f.beard)] ?? 'none',
      marks: ['freckles', 'mole', 'blush'].filter((k) => f[k]), liner: mk.liner ? 'wing' : 'none', shadow: mk.shadow && V06.shadow[mk.shadow] ? mk.shadow : null,
    },
    hair: { id: V06.hair[str(h.style)] ?? 'bob', color: str(h.color) || 'darkbrown', color2: str(h.color2) || 'pink', fx: (V06.dye[str(h.two_tone)] ?? 'none') as HairFx },
  });
}

/** The pre-M10 look (five numbers): same body and tone, the style and colour at that index. */
export function lookFromLegacy(old: { bodyType?: number; skinTone?: number; hairstyle?: number; hairColour?: number }): CharacterLook {
  const v03 = ['black', 'darkbrown', 'plum', 'copper', 'honey', 'platinum', 'pink', 'teal', 'silver'];
  const v03Styles = ['wavy_curtain', 'voluminous_waves', 'long_sleek', 'long_layered', 'wolf_cut', 'shag_mullet', 'pixie_swept', 'textured_crop', 'undercut_swept', 'buzz', 'curly_top_fade', 'curly_mop', 'big_curls', 'afro', 'afro_puff', 'box_braids', 'twin_braids', 'high_ponytail', 'high_ponytail_lift', 'space_buns', 'man_bun', 'chignon_updo'];
  return lookFromV06({
    body: old.bodyType === 1 ? 'male' : 'female',
    tone: Math.min(4, Math.max(0, old.skinTone ?? 2)) + 1,
    hair: { style: v03Styles[Math.min(v03Styles.length - 1, Math.max(0, old.hairstyle ?? 0))], color: v03[Math.min(v03.length - 1, Math.max(0, old.hairColour ?? 0))] },
  });
}

/** A look's colours as the rig takes them (hex). */
export function lookColours(look: CharacterLook) {
  const hex = (list: Option[], id: string | null | undefined, fallback: string) => list.find((o) => o.id === id)?.swatch ?? fallback;
  return {
    skin: hex(SKIN_TONES, look.skin, '#e6a283'),
    iris: V06.iris[look.face.iris] ?? '#6b4226',
    hair: V06.hairColors[look.hair.color] ?? hex(HAIR_COLOURS, look.hair.color, '#4a2f2a'),
    hair2: V06.hairColors[look.hair.color2] ?? hex(HAIR_COLOURS, look.hair.color2, '#ff8fb8'),
    lip: look.face.lipColor ? V06.lips[look.face.lipColor] ?? null : null,
    shadow: look.face.shadow ? V06.shadow[look.face.shadow] ?? null : null,
  };
}

/** A worn piece as the drawing code takes it: a v0.6 kit id (converted when drawn) or a Neon piece. */
/** A kit id, or a rig piece in its own colours; `art` names details painted over it (data/clothingArt.ts). */
export type WornPiece = string | { neon: [string, string, string, string | null, string]; art?: string };

/**
 * The pieces to draw for what is worn (spec G3, G4; M12-4): a dress replaces the top and the bottom;
 * items with no art draw nothing. The rig adds underwear by itself when there is no top and bottom.
 * Accessories are drawn whatever their number (one per part).
 */
export function kitWardrobe(equipped: Partial<Record<string, string>>): WornPiece[] {
  const items = Object.entries(equipped).map(([key, id]) => [key, id ? findClothing(id) : undefined] as const);
  const dress = items.find(([key, c]) => key === 'Dresses' && c && (c.kit || c.neon || artedPiece(c.id)))?.[1];
  // Overalls and pinafores go over a top, every other dress in place of it (ADR-112).
  const covers = (key: string) => dress && (key === 'Bottoms' || (key === 'Tops' && !wornOverTop(dress)));
  const out: WornPiece[] = [];
  for (const [key, c] of items) {
    if (!c || covers(key)) continue;
    // v0.8 (shops package): pieces with no rig drawing are drawn as the closest piece with painted details.
    const arted = artedPiece(c.id, c.kit);
    if (arted) out.push(arted);
    else if (c.kit) out.push(c.kit);
    else if (c.neon) out.push({ neon: c.neon });
  }
  // Layer order the rig expects for the converter (dress or top and bottom first).
  return out;
}

/** What the drawing code takes: the look and the clothing piece ids worn (data/clothing.ts kit ids). */
export function rigCharacter(look: CharacterLook, wardrobe: WornPiece[]) {
  return { look, wardrobe };
}
