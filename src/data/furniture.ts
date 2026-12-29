// ─────────────────────────────────────────────────────────────
// FURNITURE CATALOGUE for the Map's Home store (SD 6.6, 7.4).
// For now the store also sells niche items and signature pieces
// (where they're sold is OPEN, SD 11.4).
// Prices of signature steps are SD 6.6's; the rest are placeholders.
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { itemName } from '../text/items';
import { term } from '../text/terms';
import { FURNITURE_GRADE, HOME_BONUS } from '../config/economyConfig';
import type { Rarity } from './van';
import { VAN_FURNITURE } from './vanItems';
import type { SlotKind } from './homes';
import { ENGINE_PIECES, ENGINE_TOPS } from './homeSlots';

/** v0.8: a piece's size is the engine's (large pieces need a large slot, SD 7.3). */
const engineSize = (cat: string, piece: string): 'small' | 'large' => (ENGINE_PIECES[cat]?.find(([v]) => v === piece)?.[2] ? 'large' : 'small');

export type FurnitureCategory = 'Beds' | 'Seating' | 'Desks' | 'Tables' | 'Lamps' | 'Shelving' | 'Statement' | 'Tech' | 'Rugs' | 'Wall art' | 'Plants' | 'Decor' | 'Niche items' | 'Signature pieces' | 'Van finds';

export type FurnitureItem = {
  id: string;
  name: string;
  category: FurnitureCategory;
  /** Which slot kind it goes in. */
  kind: SlotKind;
  /** Bed slots take only beds. */
  type?: 'bed';
  /** v0.8: the engine category it fits (bed, lounge, seat, table, desk, shelf, setup, decor, niche, signature). */
  fits?: string;
  /** The engine piece that draws it (data/homeSlots.ts); every placeable piece has one since v0.8. */
  piece?: string;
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
  const NAMES: Record<string, { items: [string, string, string][]; steps: [string, string, string][] }> = {
    Comedy: { items: [['neon-lol-sign', 'Neon "LOL" sign', 'lol'], ['costume-rack', 'Costume rack', 'costume'], ['rubber-chicken-shelf', 'Rubber-chicken shelf', 'chickens'], ['laugh-track-speaker', 'Laugh-track speaker', 'laugh']], steps: [['stool-and-mic', 'Stool and mic', 'stool'], ['mic-stand', 'Mic stand', 'micstand'], ['prop-chest', 'Prop chest', 'props'], ['mini-comedy-stage', 'Mini comedy stage', 'stage']] },
    Gaming: { items: [['led-strips', 'LED strips', 'led'], ['figurine-shelf', 'Figurine shelf', 'figures'], ['gaming-chair', 'Gaming chair', 'gchair'], ['second-monitor', 'Second monitor', 'monitor']], steps: [['old-console', 'Old console', 'console'], ['gaming-desk', 'Gaming desk', 'gdesk'], ['gaming-rig', 'Gaming rig', 'rig'], ['battle-station', 'Battle station', 'battle']] },
    'Travel': { items: [['spice-rack', 'Spice rack', 'spice'], ['souvenir-shelf', 'Souvenir shelf', 'souvenir'], ['globe', 'Globe', 'globe'], ['suitcase-stack', 'Suitcase stack', 'cases']], steps: [['hot-plate', 'Hot plate', 'hotplate'], ['kitchen-counter', 'Kitchen counter', 'counter'], ['kitchen-island', 'Kitchen island', 'island'], ['chefs-kitchen', "Chef's kitchen", 'chef']] },
    // v0.8: the engine draws a treadmill where SD 4.8 had yoga blocks (the id stays).
    Sport: { items: [['yoga-blocks', 'Treadmill', 'treadmill'], ['mirror-wall', 'Mirror wall', 'mirrors'], ['smoothie-bar', 'Smoothie bar', 'smoothie'], ['punch-bag', 'Punch bag', 'bag']], steps: [['yoga-mat', 'Yoga mat', 'yoga'], ['dumbbell-rack', 'Dumbbell rack', 'dumb'], ['gym-rack', 'Gym rack', 'gymrack'], ['full-home-gym', 'Full home gym', 'homegym']] },
  };
  const ITEM = [{ price: 100, upkeep: 0 }, { price: 150, upkeep: 0 }, { price: 900, upkeep: 2 }, { price: 2_400, upkeep: 4 }] as const;
  const STEP = [{ price: 340, upkeep: 1 }, { price: 600, upkeep: 2 }, { price: 1_800, upkeep: 5 }, { price: 10_500, upkeep: 25 }];
  return Object.entries(NAMES).flatMap(([niche, n]) => [
    ...n.items.map(([id, name, piece], i): FurnitureItem => ({ id, name, category: 'Niche items', kind: 'niche', fits: 'niche', piece, niche, size: engineSize('niche', piece), price: ITEM[i].price, upkeep: ITEM[i].upkeep, bonus: '' })),
    ...n.steps.map(([id, name, piece], i): FurnitureItem => ({ id, name, category: 'Signature pieces', kind: 'signature', fits: 'signature', piece, niche, size: engineSize('signature', piece), price: STEP[i].price, upkeep: STEP[i].upkeep, bonus: '', step: i + 1 })),
  ]);
}

/**
 * v0.8 (M13-2, preview 12): the store sells every piece the engine draws for the
 * SD 7.3 slots: beds, sofas, seats, tables, desks, shelf pieces, and what stands on a
 * desk (setup.*) or a table (decor.*). Id \`<category>.<piece>\`; older items keep their ids.
 * PLACEHOLDERS (OPEN): prices and upkeep. Lamps, rugs, wall art and plants have no slots
 * in preview 12 (they are built in), so they left the store (save v12 refunds them).
 */
const ENGINE_CATEGORY: Record<string, FurnitureCategory> = { bed: 'Beds', lounge: 'Seating', seat: 'Seating', table: 'Tables', desk: 'Desks', shelf: 'Statement', setup: 'Tech', decor: 'Decor' };
const ENGINE_PRICE: Record<string, number> = {
  'bed.mattress': 0, 'bed.pallet': 60, 'bed.metal': 140, 'bed.bed': 180,
  'lounge.modern': 380, 'lounge.tufted': 720, 'lounge.loveseat': 260, 'lounge.chaise': 540, 'lounge.futon': 180,
  'seat.wood': 60, 'seat.stool': 40, 'seat.office': 190, 'seat.gaming': 240, 'seat.arm': 220, 'seat.bean': 80, 'seat.egg': 460, 'seat.longue': 520, 'seat.pair': 600,
  'table.wood': 120, 'table.marble': 420, 'table.round': 60, 'table.crate': 20, 'table.glass': 300, 'table.cube': 260, 'table.pool': 1_600, 'table.slab': 2_200,
  'desk.simple': 120, 'desk.drawers': 180, 'desk.glass': 380, 'desk.trestle': 150, 'desk.standing': 420,
  'shelf.shelf': 260, 'shelf.fridge': 900, 'shelf.bar': 1_200, 'shelf.tank': 1_500, 'shelf.fire': 2_000, 'shelf.arcade': 950, 'shelf.stack': 950, 'shelf.piano': 4_000,
  'setup.laptop': 260, 'setup.single': 300, 'setup.dual': 640, 'setup.ultra': 900, 'setup.retro': 300, 'setup.decks': 820, 'setup.podcast': 520,
  'decor.books': 30, 'decor.flowers': 35, 'decor.lamp': 40, 'decor.record': 140, 'decor.lava': 60, 'decor.pizza': 25,
};
/** Older store items, now drawn by an engine piece: [category, piece]. */
const OLDER: Record<string, [string, string]> = {
  'single-bed': ['bed', 'mattress'], 'comfy-bed': ['bed', 'bed'], 'loft-bed': ['bed', 'metal'], 'desk-lamp': ['decor', 'lamp'],
  'side-table': ['table', 'round'], 'coffee-table': ['table', 'wood'], 'bookcase': ['shelf', 'shelf'], 'bean-bag': ['seat', 'bean'],
  'armchair': ['seat', 'arm'], 'potted-plant': ['decor', 'flowers'],
};
function ENGINE_FURNITURE(): FurnitureItem[] {
  const taken = new Set(Object.values(OLDER).map(([c, v]) => `${c}.${v}`));
  const list: [string, string, string, number][] = [
    ...Object.entries(ENGINE_PIECES).filter(([cat]) => ENGINE_CATEGORY[cat]).flatMap(([cat, ps]) => ps.map(([v, name, large]): [string, string, string, number] => [cat, v, name, large])),
    ...Object.entries(ENGINE_TOPS).flatMap(([on, ps]) => ps.map(([v, name]): [string, string, string, number] => [on === 'desk' ? 'setup' : 'decor', v, name, 0])),
  ];
  return list.filter(([cat, v]) => !taken.has(`${cat}.${v}`) && !(cat === 'lounge' && (ENGINE_PIECES.bed ?? []).some(([b]) => b === v)) /* a bed the sofa slot takes is sold as a bed */).map(([cat, piece, name, large]): FurnitureItem => {
    const id = `${cat}.${piece}`;
    const price = ENGINE_PRICE[id] ?? 100;
    return { id, name, category: ENGINE_CATEGORY[cat], kind: 'furniture', fits: cat, piece, size: large ? 'large' : 'small', price, upkeep: price >= 1_000 ? 2 : price >= 400 ? 1 : 0, bonus: '' };
  });
}
const older = (id: string, name: string, category: FurnitureCategory, price: number, upkeep: number, bonus: string): FurnitureItem => {
  const [fits, piece] = OLDER[id];
  const large = ENGINE_PIECES[fits]?.find(([v]) => v === piece)?.[2];
  return { id, name, category, kind: 'furniture', fits, piece, ...(fits === 'bed' ? { type: 'bed' as const } : {}), size: large ? 'large' : 'small', price, upkeep, bonus };
};

const CATALOGUE: FurnitureItem[] = [
  older('single-bed', 'Mattress', 'Beds', 0, 0, 'None'),
  older('comfy-bed', 'Wooden bed', 'Beds', 180, 0, ''),
  older('loft-bed', 'Metal frame bed', 'Beds', 140, 0, ''),
  older('desk-lamp', 'Small lamp', 'Decor', 40, 0, ''),
  older('side-table', 'Round table', 'Tables', 60, 0, ''),
  older('coffee-table', 'Wooden table', 'Tables', 120, 0, ''),
  older('bookcase', 'Bookshelf', 'Statement', 260, 0, ''),
  older('bean-bag', 'Beanbag', 'Seating', 80, 0, ''),
  older('armchair', 'Armchair', 'Seating', 220, 1, ''),
  older('potted-plant', 'Flower vase', 'Decor', 35, 0, ''),

  // Every other piece the engine draws for the SD 7.3 slots.
  ...ENGINE_FURNITURE(),

  // Fashion niche items (SD 4.8). Priced for the home tier whose niche slot they fill ($100 to $60,000).
  { id: 'mannequin', name: 'Mannequin', category: 'Niche items', kind: 'niche', fits: 'niche', piece: 'mannequin', niche: 'Fashion', size: 'small', price: 100, upkeep: 0, bonus: 'Fashion bonus (placeholder)' },
  { id: 'full-length-mirror', name: 'Full-length mirror', category: 'Niche items', kind: 'niche', fits: 'niche', piece: 'mirror', niche: 'Fashion', size: 'small', price: 150, upkeep: 0, bonus: 'Fashion bonus (placeholder)' },
  { id: 'shoe-wall', name: 'Shoe wall', category: 'Niche items', kind: 'niche', fits: 'niche', piece: 'shoewall', niche: 'Fashion', size: 'large', price: 900, upkeep: 2, bonus: 'Fashion bonus (placeholder)' },
  { id: 'sewing-machine', name: 'Sewing machine', category: 'Niche items', kind: 'niche', fits: 'niche', piece: 'sewing', niche: 'Fashion', size: 'small', price: 2_400, upkeep: 4, bonus: 'Fashion bonus (placeholder)' },

  // Fashion signature piece, four steps (SD 4.8, prices SD 6.6). Needs a signature slot (from the Rented room).
  { id: 'clothes-rail', name: 'Clothes rail', category: 'Signature pieces', kind: 'signature', fits: 'signature', piece: 'rail', niche: 'Fashion', size: 'small', price: 340, upkeep: 1, bonus: 'Biggest niche bonus (step 1)', step: 1 },
  { id: 'vanity-mirror', name: 'Vanity mirror', category: 'Signature pieces', kind: 'signature', fits: 'signature', piece: 'vanity', niche: 'Fashion', size: 'small', price: 600, upkeep: 2, bonus: 'Biggest niche bonus (step 2)', step: 2 },
  { id: 'walk-in-wardrobe', name: 'Walk-in wardrobe', category: 'Signature pieces', kind: 'signature', fits: 'signature', piece: 'wardrobe', niche: 'Fashion', size: 'small', price: 1_800, upkeep: 5, bonus: 'Biggest niche bonus (step 3)', step: 3 },
  { id: 'atelier-wall', name: 'Atelier wall', category: 'Signature pieces', kind: 'signature', fits: 'signature', piece: 'atelier', niche: 'Fashion', size: 'large', price: 10_500, upkeep: 25, bonus: 'Biggest niche bonus (step 4)', step: 4 },
  ...NEW_NICHE_FURNITURE(),
  // Yin and Yang Van finds (v0.5): not sold in the store.
  ...VAN_FURNITURE,
  // Van Specials (Milestone 7): bought at the Van, not sold here. Their bonus follows their own rule.
  { id: 'haunted-ring-light', name: 'Haunted ring light', category: 'Van finds', kind: 'furniture', fits: 'decor', piece: 'lamp', size: 'small', price: 90, upkeep: 0, bonus: tx('+1%; +10% in Halloween week', '+1%; +10% di minggu Halloween'), special: 'haunted' },
  { id: 'follower-fertiliser', name: 'Follower fertiliser', category: 'Van finds', kind: 'furniture', fits: 'decor', piece: 'flowers', size: 'small', price: 30, upkeep: 0, bonus: tx('+0% to +4%, different every day', '+0% sampai +4%, berubah setiap hari'), special: 'fertiliser' },
  { id: 'cursed-wheel', name: 'Cursed hamster wheel', category: 'Van finds', kind: 'furniture', fits: 'decor', piece: 'record', size: 'small', price: 40, upkeep: 0, bonus: tx('+1%; noise complaints', '+1%; keluhan berisik'), special: 'wheel' },
  { id: 'half-mirror', name: 'Half-and-half mirror', category: 'Van finds', kind: 'niche', fits: 'niche', piece: 'mirror', size: 'small', price: 75, upkeep: 0, bonus: tx('+3% on odd days', '+3% di hari ganjil'), special: 'mirror' },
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
export const FURNITURE: FurnitureItem[] = CATALOGUE.map((listed) => {
  // The lists keep their own names; what players read comes from text/items.ts.
  const item = { ...listed, name: itemName(listed.name) };
  if (item.special) return item;
  const b = furnitureBonus(item);
  if (!b) return { ...item, bonus: tx('None', 'Tidak ada') };
  const pct = tx(`+${Math.round(b * 100)}% post quality`, `+${Math.round(b * 100)}% kualitas post`);
  return { ...item, bonus: item.niche ? tx(`${item.niche} only: ${pct}`, `Khusus ${term(item.niche)}: ${pct}`) : pct };
});

/** v0.8: lamps, rugs, wall art, plants and shelving come built in with each home (preview 12), so the store has no such aisle. */
export const FURNITURE_CATEGORIES: FurnitureCategory[] = ['Beds', 'Seating', 'Desks', 'Tables', 'Statement', 'Tech', 'Decor', 'Niche items', 'Signature pieces'];
/** Not a store category: Van finds only come from boxes. */
export const VAN_CATEGORY = 'Van finds';

export function findFurniture(id: string): FurnitureItem | undefined {
  return FURNITURE.find((item) => item.id === id);
}
