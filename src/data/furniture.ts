// ─────────────────────────────────────────────────────────────
// FURNITURE CATALOGUE for the Map's Home store (SD 6.6, 7.4).
// For now the store also sells niche items and signature pieces
// (where they're sold is OPEN, SD 11.4).
// Prices of signature steps are SD 6.6's; the rest are placeholders.
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import { FURNITURE_GRADE, HOME_BONUS } from '../config/economyConfig';
import type { Rarity } from './van';
import { VAN_FURNITURE } from './vanItems';
import type { SlotKind } from './homes';

export type FurnitureCategory = 'Beds' | 'Lamps' | 'Tables' | 'Shelving' | 'Seating' | 'Decor' | 'Niche items' | 'Signature pieces' | 'Van finds';

export type FurnitureItem = {
  id: string;
  name: string;
  category: FurnitureCategory;
  /** Which slot kind it goes in. */
  kind: SlotKind;
  /** Bed slots take only beds. */
  type?: 'bed';
  size: 'small' | 'large';
  price: number;
  upkeep: number;
  bonus: string;
  /** Signature pieces come in four steps. */
  step?: number;
  /** Niche items and signature pieces count only for this niche (Milestone 5). */
  niche?: string;
  /** Van finds (v0.5): the rarity is the grade. */
  rarity?: Rarity;
  /** Van Specials (Milestone 7): a piece with its own rule (game/performance.ts specialBonus). */
  special?: 'haunted' | 'fertiliser' | 'wheel' | 'mirror';
};

/**
 * Milestone 6: niche items and signature pieces for the four new
 * niches (names from SD 4.8), at Fashion's prices and upkeep.
 */
function NEW_NICHE_FURNITURE(): FurnitureItem[] {
  const NAMES: Record<string, { items: [string, string][]; steps: [string, string][] }> = {
    Comedy: { items: [['neon-lol-sign', 'Neon "LOL" sign'], ['costume-rack', 'Costume rack'], ['rubber-chicken-shelf', 'Rubber-chicken shelf'], ['laugh-track-speaker', 'Laugh-track speaker']], steps: [['stool-and-mic', 'Stool and mic'], ['mic-stand', 'Mic stand'], ['prop-chest', 'Prop chest'], ['mini-comedy-stage', 'Mini comedy stage']] },
    Gaming: { items: [['led-strips', 'LED strips'], ['figurine-shelf', 'Figurine shelf'], ['gaming-chair', 'Gaming chair'], ['second-monitor', 'Second monitor']], steps: [['old-console', 'Old console'], ['gaming-desk', 'Gaming desk'], ['gaming-rig', 'Gaming rig'], ['battle-station', 'Battle station']] },
    'Travel': { items: [['spice-rack', 'Spice rack'], ['souvenir-shelf', 'Souvenir shelf'], ['globe', 'Globe'], ['suitcase-stack', 'Suitcase stack']], steps: [['hot-plate', 'Hot plate'], ['kitchen-counter', 'Kitchen counter'], ['kitchen-island', 'Kitchen island'], ['chefs-kitchen', "Chef's kitchen"]] },
    Sport: { items: [['yoga-blocks', 'Yoga blocks'], ['mirror-wall', 'Mirror wall'], ['smoothie-bar', 'Smoothie bar'], ['punch-bag', 'Punch bag']], steps: [['yoga-mat', 'Yoga mat'], ['dumbbell-rack', 'Dumbbell rack'], ['gym-rack', 'Gym rack'], ['full-home-gym', 'Full home gym']] },
  };
  const ITEM = [{ size: 'small', price: 100, upkeep: 0 }, { size: 'small', price: 150, upkeep: 0 }, { size: 'large', price: 900, upkeep: 2 }, { size: 'large', price: 2_400, upkeep: 4 }] as const;
  const STEP = [{ price: 340, upkeep: 1 }, { price: 600, upkeep: 2 }, { price: 1_800, upkeep: 5 }, { price: 10_500, upkeep: 25 }];
  return Object.entries(NAMES).flatMap(([niche, n]) => [
    ...n.items.map(([id, name], i): FurnitureItem => ({ id, name, category: 'Niche items', kind: 'niche', niche, size: ITEM[i].size, price: ITEM[i].price, upkeep: ITEM[i].upkeep, bonus: '' })),
    ...n.steps.map(([id, name], i): FurnitureItem => ({ id, name, category: 'Signature pieces', kind: 'signature', niche, size: 'large', price: STEP[i].price, upkeep: STEP[i].upkeep, bonus: '', step: i + 1 })),
  ]);
}

const CATALOGUE: FurnitureItem[] = [
  { id: 'single-bed', name: 'Single bed', category: 'Beds', kind: 'furniture', type: 'bed', size: 'small', price: 0, upkeep: 0, bonus: 'None' },
  { id: 'comfy-bed', name: 'Comfy bed', category: 'Beds', kind: 'furniture', type: 'bed', size: 'small', price: 180, upkeep: 0, bonus: 'Placeholder: small mood bonus' },
  { id: 'loft-bed', name: 'Loft bed', category: 'Beds', kind: 'furniture', type: 'bed', size: 'large', price: 650, upkeep: 1, bonus: 'Placeholder: frees floor space' },
  { id: 'desk-lamp', name: 'Desk lamp', category: 'Lamps', kind: 'furniture', size: 'small', price: 40, upkeep: 0, bonus: 'Placeholder: light +' },
  { id: 'floor-lamp', name: 'Floor lamp', category: 'Lamps', kind: 'furniture', size: 'large', price: 90, upkeep: 0, bonus: 'Placeholder: light ++' },
  { id: 'side-table', name: 'Side table', category: 'Tables', kind: 'furniture', size: 'small', price: 60, upkeep: 0, bonus: 'Placeholder' },
  { id: 'coffee-table', name: 'Coffee table', category: 'Tables', kind: 'furniture', size: 'large', price: 120, upkeep: 0, bonus: 'Placeholder' },
  { id: 'wall-shelf', name: 'Wall shelf', category: 'Shelving', kind: 'furniture', size: 'small', price: 50, upkeep: 0, bonus: 'Placeholder' },
  { id: 'bookcase', name: 'Bookcase', category: 'Shelving', kind: 'furniture', size: 'large', price: 260, upkeep: 0, bonus: 'Placeholder' },
  { id: 'bean-bag', name: 'Bean bag', category: 'Seating', kind: 'furniture', size: 'small', price: 80, upkeep: 0, bonus: 'Placeholder' },
  { id: 'armchair', name: 'Armchair', category: 'Seating', kind: 'furniture', size: 'large', price: 220, upkeep: 1, bonus: 'Placeholder' },
  { id: 'poster', name: 'Poster', category: 'Decor', kind: 'furniture', size: 'small', price: 25, upkeep: 0, bonus: 'Decorative' },
  { id: 'potted-plant', name: 'Potted plant', category: 'Decor', kind: 'furniture', size: 'small', price: 35, upkeep: 0, bonus: 'Decorative' },

  // Fashion niche items (SD 4.8). Priced for the home tier whose niche slot they fill ($100 to $60,000).
  { id: 'mannequin', name: 'Mannequin', category: 'Niche items', kind: 'niche', niche: 'Fashion', size: 'small', price: 100, upkeep: 0, bonus: 'Fashion bonus (placeholder)' },
  { id: 'full-length-mirror', name: 'Full-length mirror', category: 'Niche items', kind: 'niche', niche: 'Fashion', size: 'small', price: 150, upkeep: 0, bonus: 'Fashion bonus (placeholder)' },
  { id: 'shoe-wall', name: 'Shoe wall', category: 'Niche items', kind: 'niche', niche: 'Fashion', size: 'large', price: 900, upkeep: 2, bonus: 'Fashion bonus (placeholder)' },
  { id: 'sewing-machine', name: 'Sewing machine', category: 'Niche items', kind: 'niche', niche: 'Fashion', size: 'large', price: 2_400, upkeep: 4, bonus: 'Fashion bonus (placeholder)' },

  // Fashion signature piece, four steps (SD 4.8, prices SD 6.6). Needs a signature slot (from the Rented room).
  { id: 'clothes-rail', name: 'Clothes rail', category: 'Signature pieces', kind: 'signature', niche: 'Fashion', size: 'large', price: 340, upkeep: 1, bonus: 'Biggest niche bonus (step 1)', step: 1 },
  { id: 'vanity-mirror', name: 'Vanity mirror', category: 'Signature pieces', kind: 'signature', niche: 'Fashion', size: 'large', price: 600, upkeep: 2, bonus: 'Biggest niche bonus (step 2)', step: 2 },
  { id: 'walk-in-wardrobe', name: 'Walk-in wardrobe', category: 'Signature pieces', kind: 'signature', niche: 'Fashion', size: 'large', price: 1_800, upkeep: 5, bonus: 'Biggest niche bonus (step 3)', step: 3 },
  { id: 'atelier-wall', name: 'Atelier wall', category: 'Signature pieces', kind: 'signature', niche: 'Fashion', size: 'large', price: 10_500, upkeep: 25, bonus: 'Biggest niche bonus (step 4)', step: 4 },
  ...NEW_NICHE_FURNITURE(),
  // Yin and Yang Van finds (v0.5): not sold in the store.
  ...VAN_FURNITURE,
  // Van Specials (Milestone 7): bought at the Van, not sold here. Their bonus follows their own rule.
  { id: 'haunted-ring-light', name: 'Haunted ring light', category: 'Van finds', kind: 'furniture', size: 'small', price: 90, upkeep: 0, bonus: '+1%; +10% in Halloween week', special: 'haunted' },
  { id: 'follower-fertiliser', name: 'Follower fertiliser', category: 'Van finds', kind: 'furniture', size: 'small', price: 30, upkeep: 0, bonus: 'Results may vary (0–4%)', special: 'fertiliser' },
  { id: 'cursed-wheel', name: 'Cursed hamster wheel', category: 'Van finds', kind: 'furniture', size: 'small', price: 40, upkeep: 0, bonus: '+1%; noise complaints', special: 'wheel' },
  { id: 'half-mirror', name: 'Half-and-half mirror', category: 'Van finds', kind: 'furniture', size: 'small', price: 75, upkeep: 0, bonus: '+3% on odd days', special: 'mirror' },
];

/** What each piece adds to post quality while placed (Milestone 5: config/economyConfig.ts HOME_BONUS). */
export function furnitureBonus(item: FurnitureItem): number {
  if (item.price === 0 && !item.rarity) return 0;
  let base: number;
  if (item.kind === 'signature') base = HOME_BONUS.signature[(item.step ?? 1) - 1] ?? 0;
  else if (item.kind === 'niche') base = HOME_BONUS.niche[item.size];
  else base = HOME_BONUS.furniture[item.size];
  return base * furnitureGrade(item);
}

/** v0.5 (Dec 15): furniture has a grade too. Van finds by rarity; store pieces by price band. */
export function furnitureGrade(item: FurnitureItem): number {
  if (item.rarity) return FURNITURE_GRADE.rarity[item.rarity];
  const band = FURNITURE_GRADE.priceBands.find((b) => item.price < b.below);
  return band ? band.factor : FURNITURE_GRADE.top;
}

export function furnitureGradeName(item: FurnitureItem): string {
  if (item.rarity) return item.rarity;
  return FURNITURE_GRADE.priceBands.find((b) => item.price < b.below)?.name ?? FURNITURE_GRADE.topName;
}

/** The catalogue, with each bonus label worked out from the config so it always matches. */
export const FURNITURE: FurnitureItem[] = CATALOGUE.map((item) => {
  if (item.special) return item;
  const b = furnitureBonus(item);
  if (!b) return { ...item, bonus: 'None' };
  const pct = `+${Math.round(b * 100)}% post quality`;
  return { ...item, bonus: item.niche ? `${item.niche} only: ${pct}` : pct };
});

export const FURNITURE_CATEGORIES: FurnitureCategory[] = ['Beds', 'Lamps', 'Tables', 'Shelving', 'Seating', 'Decor', 'Niche items', 'Signature pieces'];
/** Not a store category: Van finds only come from boxes. */
export const VAN_CATEGORY = 'Van finds';

export function findFurniture(id: string): FurnitureItem | undefined {
  return FURNITURE.find((item) => item.id === id);
}
