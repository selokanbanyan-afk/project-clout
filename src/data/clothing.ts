// ─────────────────────────────────────────────────────────────
// CLOTHING (SD 6.4, 6.5): sold at the Map's Clothing Stores,
// worn through Style. Buying and wearing are separate.
// The kit has 137 items per body type across fifteen wardrobe
// slots; this is a small placeholder sample. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { TierName } from '../config/gameConfig';
import type { Rarity } from './van';
import { VAN_CLOTHING } from './vanItems';
import { TRENDY_RAIL } from '../config/contentConfig';
import { seededRng } from '../game/rng';
import { KIT_ART, KIT_CLOTHING } from './kitClothing';
import { KIT_ART6, KIT_CLOTHING6, KIT_STYLES } from './kitCatalog';

/** The nine slots the GDD names, plus Legwear (socks, tights, leg warmers; M10 expansion B1, Dec 16). Gloves, rings, piercings and pins are Jewellery. */
export const WARDROBE_SLOTS = ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Shoes', 'Legwear', 'Bags', 'Jewellery', 'Eyewear', 'Headwear'] as const;
export type WardrobeSlot = (typeof WARDROBE_SLOTS)[number];

export type ClothingGrade = 'Basic' | 'Trendy' | 'Designer' | 'Couture';

export const GRADES: { grade: ClothingGrade; available: string; priceRange: string; minTier: TierName }[] = [
  { grade: 'Basic', available: 'Always, from Nobody', priceRange: '$15–40', minTier: 'Nobody' },
  { grade: 'Trendy', available: 'A weekly "New in" rail', priceRange: '$60–200', minTier: 'Nobody' },
  { grade: 'Designer', available: 'From Influencer', priceRange: '$1,000–5,000', minTier: 'Influencer' },
  { grade: 'Couture', available: 'From Celebrity', priceRange: '$20,000–100,000', minTier: 'Celebrity' },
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
};

const BASE_CLOTHING: ClothingItem[] = [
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
function withArt(c: ClothingItem): ClothingItem {
  const kit = KIT_ART6[c.id] ?? KIT_ART[c.id] ?? c.kit;
  if (!kit) return c;
  const styles = [...new Set([c.style.toLowerCase(), ...(KIT_STYLES[kit] ?? [])])];
  return { ...c, kit, styles };
}
export const CLOTHING: ClothingItem[] = [...BASE_CLOTHING, ...KIT_CLOTHING, ...KIT_CLOTHING6].map(withArt);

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
 * rail is the same all week and changes on day 8. Brand pieces are always
 * in stock; owned pieces stay owned.
 */
export function trendyRail(day: number): string[] {
  const week = Math.floor((Math.max(1, day) - 1) / 7);
  const pool = CLOTHING.filter((c) => c.grade === 'Trendy' && !c.notForSale && !c.brandId && !c.rarity).map((c) => c.id);
  const rng = seededRng(9_173 + week * 7_919);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, TRENDY_RAIL.size);
}

/** Is this piece in stock today? Every grade but Trendy always is; Trendy follows the weekly rail. */
export function inStock(item: ClothingItem, day: number): boolean {
  if (item.notForSale) return false;
  if (item.grade !== 'Trendy' || item.brandId) return true;
  return trendyRail(day).includes(item.id);
}
