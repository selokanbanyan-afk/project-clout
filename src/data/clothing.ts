// ─────────────────────────────────────────────────────────────
// CLOTHING (SD 6.4, 6.5): sold at the Map's Clothing Stores,
// worn through Style. Buying and wearing are separate.
// The kit has 137 items per body type across fifteen wardrobe
// slots; this is a small placeholder sample. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { itemName } from '../text/items';
import type { TierName } from '../config/gameConfig';
import type { Rarity } from './van';
import { VAN_CLOTHING } from './vanItems';
import { TRENDY_RAIL } from '../config/contentConfig';
import { seededRng } from '../game/rng';
import { KIT_ART, KIT_CLOTHING } from './kitClothing';
import { KIT_ART6, KIT_CLOTHING6, KIT_STYLES } from './kitCatalog';
import { OVER_TOP, VEST_CUTS } from './clothingCuts';
import { KIT_NEON, NEON_FITS, NEON_GROUPS } from './neonLook';
import { neonClothing } from './neonClothing';
import { MENSWEAR, WOMENS, WOMENS_NAME } from './menswear';
import { FOR_ALL, FOR_MEN, FOR_WOMEN } from './moreClothes';

/**
 * The wardrobe's categories, as the player sees them (M12-4, decision M12-D10). Accessories hold
 * every small piece (bags, jewellery, glasses, belts, gloves, rings, hair accessories, piercings,
 * pins, leg warmers, wings): several are worn at once, one per hidden part (`ClothingItem.part`,
 * the Neon rig's slot). Every other category holds one piece at a time.
 */
export const WARDROBE_SLOTS = ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Legwear', 'Shoes', 'Headwear', 'Accessories'] as const;
export type WardrobeSlot = (typeof WARDROBE_SLOTS)[number];
/** Slots of item lists written before M12-4; each item is filed by its Neon piece when the list is built. */
type OldSlot = 'Bags' | 'Jewellery' | 'Eyewear';

/** The Neon rig's slots that are Accessories, in the order Style lists them. */
export const ACCESSORY_PARTS = ['bag', 'neck', 'ears', 'wrist', 'rings', 'glasses', 'hairacc', 'piercing', 'pin', 'belt', 'gloves', 'warmers', 'wings'] as const;
export const PART_NAMES: Record<string, string> = {
  bag: tx('Bag', 'Tas'), neck: tx('Necklace', 'Kalung'), ears: tx('Earrings', 'Anting'), wrist: tx('Wrist', 'Gelang'), rings: tx('Rings', 'Cincin'), glasses: tx('Glasses', 'Kacamata'), hairacc: tx('Hair accessory', 'Aksesori rambut'),
  piercing: tx('Piercing', 'Tindik'), pin: 'Pin', belt: tx('Belt', 'Ikat pinggang'), gloves: tx('Gloves', 'Sarung tangan'), warmers: tx('Leg warmers', 'Leg warmer'), wings: tx('Wings', 'Sayap'),
};
/** The category for each Neon slot that isn't an accessory. */
const CATEGORY_OF: Record<string, WardrobeSlot> = { top: 'Tops', outer: 'Outerwear', bottom: 'Bottoms', dress: 'Dresses', socks: 'Legwear', shoes: 'Shoes', hat: 'Headwear' };

export type ClothingGrade = 'Basic' | 'Trendy' | 'Premium' | 'Designer' | 'Couture';

export const GRADES: { grade: ClothingGrade; available: string; priceRange: string; minTier: TierName }[] = [
  { grade: 'Basic', available: tx('Always in stock', 'Selalu ada'), priceRange: '$15–40', minTier: 'Nobody' },
  { grade: 'Trendy', available: tx('New clothes every week', 'Baju baru setiap minggu'), priceRange: '$60–200', minTier: 'Nobody' },
  { grade: 'Premium', available: tx('Always in stock', 'Selalu ada'), priceRange: '$150–900', minTier: 'Nobody' },
  { grade: 'Designer', available: tx('From Influencer', 'Mulai Influencer'), priceRange: '$1,000–5,000', minTier: 'Influencer' },
  { grade: 'Couture', available: tx('From Celebrity', 'Mulai Celebrity'), priceRange: '$20,000–100,000', minTier: 'Celebrity' },
];

export type ClothingItem = {
  id: string;
  name: string;
  slot: WardrobeSlot;
  grade: ClothingGrade;
  /** Main style tag (GDD 7.2 proposal), shown on the item. */
  style: string;
  /** Every style the item counts for (Character v0.6 game styles, Dec 16: an item can have several). Unset = only `style`. */
  styles?: string[];
  price: number;
  /** Not sold in stores (gifts, starter pieces, Van finds). */
  notForSale?: boolean;
  /** Van finds (v0.5): the rarity is the grade (VAN_GRADE_FACTOR). */
  rarity?: Rarity;
  /** Brand pieces (Milestone 7): this brand's own accessory, always in stock and given with its Gifted post. */
  brandId?: string;
  /** M10: the character wardrobe piece drawn for this item (Character v0.6 IDs; unset = no art). */
  kit?: string;
  /** Accessories (M12-4): the hidden part it is worn on (a Neon slot: bag, neck, ears…). */
  part?: string;
  /** M12-4: a piece drawn straight from the Neon rig, in a fixed colourway: [slot, piece, colour, second colour, pattern]. */
  neon?: [string, string, string, string | null, string];
};

/** An item as written in the lists, before it is filed in its category. */
export type ClothingSource = Omit<ClothingItem, 'slot'> & { slot: WardrobeSlot | OldSlot };

/** ADR-086: a friend's painted tee for each style a trend can ask for: [style, tee, paint, pattern]. SAFE TO EDIT. */
const PAINTED: ClothingSource[] = ([
  ['casual', '#f4efe8', '#3f6fd8', 'stripes'], ['vintage', '#e8c98a', '#a5613f', 'dots'], ['streetwear', '#2b2433', '#9ad04a', 'star'],
  ['cottagecore', '#dfeccb', '#d6334a', 'floral'], ['grunge', '#4a4552', '#c0392b', 'plaid'], ['sporty', '#3f6fd8', '#f4efe8', 'stripes'],
  ['Y2K', '#f7a8cf', '#b48ae0', 'heart'], ['minimalist', '#f4efe8', '#c9c3bb', 'dots'], ['preppy', '#2f3a6b', '#f2d27a', 'gingham'],
  ['artsy', '#f4efe8', '#ff8a3d', 'tiedye'], ['edgy', '#2b2433', '#f2487a', 'leopard'], ['formal', '#2b2433', '#f4efe8', 'checker'],
] as const).map(([style, tee, paint, pattern]) => ({
  id: `painted-${style.toLowerCase()}`, name: `Painted ${style} tee`, slot: 'Tops', grade: 'Trendy', style, price: 0, notForSale: true, neon: ['top', 'tee', tee, paint, pattern],
}));
export const paintedShirt = (style: string): ClothingItem | undefined => findClothing(`painted-${style.toLowerCase()}`);

const BASE_CLOTHING: ClothingSource[] = [
  // Basic
  { id: 'white-tee', name: 'White tee', slot: 'Tops', grade: 'Basic', style: 'minimalist', price: 15 },
  { id: 'striped-tee', name: 'Striped tee', slot: 'Tops', grade: 'Basic', style: 'casual', price: 20 },
  { id: 'jeans', name: 'Straight jeans', slot: 'Bottoms', grade: 'Basic', style: 'casual', price: 35 },
  { id: 'joggers', name: 'Joggers', slot: 'Bottoms', grade: 'Basic', style: 'sporty', price: 25 },
  { id: 'sundress', name: 'Sundress', slot: 'Dresses', grade: 'Basic', style: 'cottagecore', price: 40 },
  { id: 'hoodie', name: 'Hoodie', slot: 'Outerwear', grade: 'Basic', style: 'sporty', price: 35 },
  { id: 'canvas-shoes', name: 'Canvas shoes', slot: 'Shoes', grade: 'Basic', style: 'casual', price: 30 },
  { id: 'tote-bag', name: 'Tote bag', slot: 'Bags', grade: 'Basic', style: 'minimalist', price: 15 },
  { id: 'hoop-earrings', name: 'Hoop earrings', slot: 'Jewellery', grade: 'Basic', style: 'casual', price: 18 },
  { id: 'round-glasses', name: 'Round glasses', slot: 'Eyewear', grade: 'Basic', style: 'artsy', price: 25 },
  { id: 'beanie', name: 'Beanie', slot: 'Headwear', grade: 'Basic', style: 'grunge', price: 20 },
  // Trendy: the weekly "New in" rail
  { id: 'baby-tee', name: 'Y2K baby tee', slot: 'Tops', grade: 'Trendy', style: 'Y2K', price: 60 },
  { id: 'denim-mini', name: 'Denim mini skirt', slot: 'Bottoms', grade: 'Trendy', style: 'Y2K', price: 80 },
  { id: 'platform-sneakers', name: 'Platform sneakers', slot: 'Shoes', grade: 'Trendy', style: 'Y2K', price: 120 },
  { id: 'butterfly-clips', name: 'Butterfly clips', slot: 'Headwear', grade: 'Trendy', style: 'Y2K', price: 60 },
  { id: 'prairie-dress', name: 'Prairie dress', slot: 'Dresses', grade: 'Trendy', style: 'cottagecore', price: 150 },
  { id: 'plaid-flannel', name: 'Plaid flannel', slot: 'Outerwear', grade: 'Trendy', style: 'grunge', price: 90 },
  { id: 'combat-boots', name: 'Combat boots', slot: 'Shoes', grade: 'Trendy', style: 'grunge', price: 160 },
  { id: 'tinted-shades', name: 'Tinted shades', slot: 'Eyewear', grade: 'Trendy', style: 'Y2K', price: 70 },
  { id: 'baguette-bag', name: 'Baguette bag', slot: 'Bags', grade: 'Trendy', style: 'Y2K', price: 110 },
  { id: 'tennis-skirt', name: 'Tennis skirt', slot: 'Bottoms', grade: 'Trendy', style: 'sporty', price: 75 },
  { id: 'chain-necklace', name: 'Chain necklace', slot: 'Jewellery', grade: 'Trendy', style: 'grunge', price: 65 },
  { id: 'knit-cardigan', name: 'Knit cardigan', slot: 'Outerwear', grade: 'Trendy', style: 'cottagecore', price: 130 },
  // v0.5 (Dec 15): four styles the trend list needs (vintage, streetwear, preppy, edgy).
  { id: 'cardigan-vest', name: 'Granny cardigan vest', slot: 'Tops', grade: 'Basic', style: 'vintage', price: 25 },
  { id: 'cargo-pants', name: 'Cargo pants', slot: 'Bottoms', grade: 'Basic', style: 'streetwear', price: 35 },
  { id: 'polo-shirt', name: 'Polo shirt', slot: 'Tops', grade: 'Basic', style: 'preppy', price: 28 },
  { id: 'studded-belt-bag', name: 'Studded belt bag', slot: 'Bags', grade: 'Basic', style: 'edgy', price: 30 },
  { id: 'tea-dress', name: 'Floral tea dress', slot: 'Dresses', grade: 'Trendy', style: 'vintage', price: 120 },
  { id: 'oversized-hoodie', name: 'Oversized logo hoodie', slot: 'Outerwear', grade: 'Trendy', style: 'streetwear', price: 140 },
  { id: 'pleated-skirt', name: 'Pleated plaid skirt', slot: 'Bottoms', grade: 'Trendy', style: 'preppy', price: 90 },
  { id: 'leather-jacket', name: 'Cropped leather jacket', slot: 'Outerwear', grade: 'Trendy', style: 'edgy', price: 180 },
  // Designer and Couture (locked by tier)
  { id: 'designer-blazer', name: 'Designer blazer', slot: 'Outerwear', grade: 'Designer', style: 'formal', price: 2_400 },
  { id: 'designer-heels', name: 'Designer heels', slot: 'Shoes', grade: 'Designer', style: 'formal', price: 1_600 },
  { id: 'couture-gown', name: 'Couture gown', slot: 'Dresses', grade: 'Couture', style: 'formal', price: 45_000 },
  // Gifts (not sold)
  { id: 'tb-butterfly-top', name: 'ThreadBare butterfly top', slot: 'Tops', grade: 'Trendy', style: 'Y2K', price: 0, notForSale: true },
  // Yin and Yang Van finds (v0.5): real wearable pulls, graded by rarity.
  ...VAN_CLOTHING,
  // Painted by a friend to fit a trend (v0.9, ADR-086): one per style.
  ...PAINTED,
  // Brand pieces (Milestone 7, M7-08): one accessory per brand. PLACEHOLDER names and prices.
  { id: 'sunny-soda-cap', name: 'Sunny Soda cap', slot: 'Headwear', grade: 'Trendy', style: 'casual', price: 40, brandId: 'sunny-soda' },
  { id: 'edgewave-shades', name: 'Edgewave shades', slot: 'Eyewear', grade: 'Trendy', style: 'streetwear', price: 70, brandId: 'edgewave' },
  { id: 'threadbare-tote', name: 'ThreadBare tote', slot: 'Bags', grade: 'Trendy', style: 'minimalist', price: 60, brandId: 'threadbare' },
  { id: 'luxelane-clutch', name: 'LuxeLane clutch', slot: 'Bags', grade: 'Designer', style: 'formal', price: 2_500, brandId: 'luxelane' },
  { id: 'pocket-pixel-pin', name: 'Pocket Pixel pin', slot: 'Jewellery', grade: 'Trendy', style: 'artsy', price: 45, brandId: 'pocket-pixel' },
  // Van Specials (Milestone 7): bought at the Van; they count as Designer grade.
  { id: 'used-crown', name: 'Slightly used crown', slot: 'Headwear', grade: 'Designer', style: 'formal', price: 45, notForSale: true },
  { id: 'cheap-designer-bag', name: 'Suspiciously cheap designer bag', slot: 'Bags', grade: 'Designer', style: 'formal', price: 160, notForSale: true },
];

/** Every piece in the game: the pieces above with their kit art (A3), then the kit pieces added in M10. */
/** v0.6 (Dec 16): every item with art also counts for the styles its piece carries (KIT_STYLES), its own style first. */
function withArt(c: ClothingSource): ClothingItem {
  const kit = KIT_ART6[c.id] ?? KIT_ART[c.id] ?? c.kit;
  const filed = file(c, kit ? KIT_NEON[kit]?.[0] : c.neon?.[0]);
  if (!kit) return filed;
  const styles = [...new Set([c.style.toLowerCase(), ...(KIT_STYLES[kit] ?? [])])];
  return { ...filed, kit, styles };
}

/** M12-4: file an item by the Neon slot it is drawn in: an accessory part, or its category. */
function file(c: ClothingSource, neonSlot: string | undefined): ClothingItem {
  if (neonSlot && (ACCESSORY_PARTS as readonly string[]).includes(neonSlot)) return { ...c, slot: 'Accessories', part: neonSlot };
  if (neonSlot && CATEGORY_OF[neonSlot]) return { ...c, slot: CATEGORY_OF[neonSlot] };
  // No art: Bags, Jewellery and Eyewear become accessories by their kind.
  const old: Record<OldSlot, string> = { Bags: 'bag', Jewellery: 'neck', Eyewear: 'glasses' };
  if (c.slot in old) return { ...c, slot: 'Accessories', part: old[c.slot as OldSlot] };
  return c as ClothingItem;
}

const FILED: ClothingItem[] = [...BASE_CLOTHING, ...KIT_CLOTHING, ...KIT_CLOTHING6].map(withArt);
/** Vests the lists or the rig have as tops: by id, the vest they are. Waistcoats and sweater vests are found by their cut. */
const VEST_OF: Record<string, string> = { 'cardigan-vest': 'cardigan_vest', 'k-vest-utility-tech': '' };
/** A vest is outerwear, worn over a top (ADR-114). */
function asVest(c: ClothingItem): ClothingItem {
  const n = c.neon ?? (c.kit ? KIT_NEON[c.kit] : undefined);
  const cut = VEST_OF[c.id] ?? (n?.[0] === 'top' && (VEST_CUTS as readonly string[]).includes(n[1]) ? n[1] : undefined);
  if (cut === undefined) return c;
  if (!cut || !n) return { ...c, slot: 'Outerwear' }; // already drawn as one
  const { kit: _drawnByCut, ...rest } = c;
  return { ...rest, slot: 'Outerwear', neon: ['outer', cut, n[2], n[3] ?? '#f4efe8', n[4]] };
}
/** The lists keep their own names; what players read comes from text/items.ts. */
const ALL: ClothingItem[] = FILED.concat(neonClothing(FILED.map((c) => c.kit).filter((k): k is string => Boolean(k))), [...MENSWEAR, ...FOR_ALL, ...FOR_MEN, ...FOR_WOMEN].map(withArt)).map(asVest);
/** Sold to one body only, by list (data/menswear.ts, data/moreClothes.ts). */
const MENS = new Set([...MENSWEAR, ...FOR_MEN].map((c) => c.id));
const EVERYONE = new Set(FOR_ALL.map((c) => c.id));
const WOMENS_LIST = new Set(FOR_WOMEN.map((c) => c.id));
/** Made in a feminine cut (data/menswear.ts), by id: read from the English names, before they are translated. */
const WOMENS_IDS = new Set(ALL.filter((c) => { const p = neonPieceOf(c); return !MENS.has(c.id) && !EVERYONE.has(c.id) && (WOMENS_LIST.has(c.id) || WOMENS_NAME.test(c.name) || (p && WOMENS[p[0]]?.includes(p[1]))); }).map((c) => c.id));
export const CLOTHING: ClothingItem[] = ALL.map((c) => ({ ...c, name: itemName(c.name) }));

/** The Neon piece an item is drawn with: [slot, piece], from its own Neon piece or its v0.6 art. */
export function neonPieceOf(item: Pick<ClothingItem, 'neon' | 'kit'>): [string, string] | undefined {
  if (item.neon) return [item.neon[0], item.neon[1]];
  const k = item.kit ? KIT_NEON[item.kit] : undefined;
  return k ? [k[0], k[1]] : undefined;
}

/** Overalls and pinafores: worn over a top instead of in place of it (ADR-112). */
export function wornOverTop(item: Pick<ClothingItem, 'neon' | 'kit'> | undefined): boolean {
  const p = item && neonPieceOf(item);
  return Boolean(p && p[0] === 'dress' && OVER_TOP.includes(p[1]));
}

/** Does this item fit this body? Most pieces fit every body; some are made for one or two (preview 8, catalog fits). */
export function fitsBody(item: Pick<ClothingItem, 'neon' | 'kit'>, body: string): boolean {
  const p = neonPieceOf(item);
  const bodies = p ? NEON_FITS[p[0]]?.[p[1]] : undefined;
  return !bodies || bodies.includes(body);
}

/**
 * Is this sold for this body (ADR-111)? The masculine body has its own selection (data/menswear.ts), the feminine body
 * everything else, the neutral body both. Only the store asks: anything owned can be worn if it fits (fitsBody).
 */
export function soldFor(item: ClothingItem, body: string): boolean {
  if (!fitsBody(item, body)) return false;
  return body === 'masculine' ? !WOMENS_IDS.has(item.id) : body === 'feminine' ? !MENS.has(item.id) : true;
}

/** Swimwear or revealing (catalog groups): never in random outfits. */
export function pieceGroup(item: Pick<ClothingItem, 'neon' | 'kit'>): 'swim' | 'revealing' | null {
  const p = neonPieceOf(item);
  if (!p) return null;
  for (const g of ['swim', 'revealing'] as const) if (NEON_GROUPS[g]?.[p[0]]?.includes(p[1])) return g;
  return null;
}

/** Where an item is worn: its category, or "Accessories:<part>" (one piece per part). */
export function wearKey(item: Pick<ClothingItem, 'slot' | 'part'>): string {
  return item.slot === 'Accessories' ? `Accessories:${item.part ?? 'neck'}` : item.slot;
}

/**
 * An outfit with one piece put on (or that place emptied): a dress takes the place of the top and the bottom, and a top or
 * a bottom takes the dress off again (ADR-105). Overalls and pinafores take the place of the bottom only: a top goes
 * under them (ADR-112). Outerwear goes over anything.
 */
export function putOn(worn: Partial<Record<string, string>>, key: string, id: string | null): Partial<Record<string, string>> {
  const next = { ...worn };
  if (!id) { delete next[key]; return next; }
  next[key] = id;
  const overTop = Boolean(next.Dresses) && wornOverTop(findClothing(next.Dresses!));
  if (key === 'Dresses') { if (!overTop) delete next.Tops; delete next.Bottoms; }
  if (key === 'Bottoms' || (key === 'Tops' && !overTop)) delete next.Dresses;
  return next;
}
/**
 * A saved outfit made before those rules: the dress stays, and a vest worn as the top goes where vests are now
 * (ADR-114), in place of a jacket: without it there would be nothing under the jacket.
 */
export function tidyOutfit(worn: Partial<Record<string, string>>): Partial<Record<string, string>> {
  const top = worn.Tops ? findClothing(worn.Tops) : undefined;
  let next = worn;
  if (top?.slot === 'Outerwear') { const { Tops: vest, ...rest } = worn; next = { ...rest, Outerwear: vest }; }
  return next.Dresses ? putOn(next, 'Dresses', next.Dresses) : next;
}

/** The styles an item counts for, lower case. */
export function itemStyles(item: ClothingItem): string[] {
  return item.styles ?? [item.style.toLowerCase()];
}

/** A brand's own accessory (Milestone 7). */
export function brandPiece(brandId: string): ClothingItem | undefined {
  return CLOTHING.find((c) => c.brandId === brandId);
}

export function findClothing(id: string): ClothingItem | undefined {
  return CLOTHING.find((c) => c.id === id);
}

/**
 * The Trendy "New in" rail (SD 6.5, Milestone 7): which Trendy pieces are
 * in stock this week. A fixed shuffle per week (days 1–7, 8–14, …), so the
 * (Each body has its own rail, ADR-111.) The
 * rail is the same all week and changes on day 8. Brand pieces are always
 * in stock; owned pieces stay owned.
 */
export function trendyRail(day: number, body = 'feminine'): string[] {
  const week = Math.floor((Math.max(1, day) - 1) / 7);
  const pool = CLOTHING.filter((c) => c.grade === 'Trendy' && !c.notForSale && !c.brandId && !c.rarity && soldFor(c, body)).map((c) => c.id);
  const rng = seededRng(9_173 + week * 7_919);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, TRENDY_RAIL.size);
}

/** Is this piece in stock today? Every grade but Trendy always is; Trendy follows the weekly rail. */
export function inStock(item: ClothingItem, day: number, body = 'feminine'): boolean {
  if (item.notForSale) return false;
  if (item.grade !== 'Trendy' || item.brandId) return true;
  return trendyRail(day, body).includes(item.id);
}
