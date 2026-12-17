// ─────────────────────────────────────────────────────────────
// YIN AND YANG VAN ITEMS (v0.5, decided Dec 15: "outfit grade should
// extend to almost all items, especially the Van"). Every pull is
// now a real thing: clothing goes to the wardrobe, furniture to
// Home's storage. Each tier has one item per rarity, and the rarity
// is the item's grade (config/contentConfig.ts VAN_GRADE_FACTOR).
// Epic pets (tiers 1–4) stay collection entries until pets return.
// Names come from data/van.ts (Rare and Epic named Dec 15).
// ─────────────────────────────────────────────────────────────

import type { ClothingSource } from './clothing';
import type { FurnitureItem } from './furniture';
import { BOX_TIERS, type Rarity } from './van';

type VanThing =
  | { kind: 'clothing'; tier: string; rarity: Rarity; name: string; slot: ClothingSource['slot']; style: string }
  | { kind: 'furniture'; tier: string; rarity: Rarity; name: string; size: 'small' | 'large' }
  | { kind: 'pet'; tier: string; rarity: Rarity; name: string };

const C = (tier: string, rarity: Rarity, name: string, slot: ClothingSource['slot'], style: string): VanThing => ({ kind: 'clothing', tier, rarity, name, slot, style });
const F = (tier: string, rarity: Rarity, name: string, size: 'small' | 'large'): VanThing => ({ kind: 'furniture', tier, rarity, name, size });
const P = (tier: string, rarity: Rarity, name: string): VanThing => ({ kind: 'pet', tier, rarity, name });

/** One item per tier and rarity. The names match data/van.ts (pullName). */
const THINGS: VanThing[] = BOX_TIERS.flatMap((t): VanThing[] => {
  const common: Record<string, [ClothingSource['slot'], string]> = {
    glovebox: ['Tops', 'casual'], backseat: ['Legwear', 'casual'], trunk: ['Headwear', 'grunge'], 'roof-rack': ['Eyewear', 'Y2K'],
    'secret-compartment': ['Jewellery', 'formal'], 'velvet-case': ['Outerwear', 'formal'], 'under-the-tarp': ['Jewellery', 'grunge'],
  };
  const legendaryClothing: Record<string, [ClothingSource['slot'], string]> = { glovebox: ['Shoes', 'Y2K'], trunk: ['Outerwear', 'Y2K'], 'velvet-case': ['Outerwear', 'artsy'] };
  const [slot, style] = common[t.id] ?? ['Tops', 'casual'];
  const epicPet = t.exclusivePet.includes('(Epic)');
  const legendaryPet = t.exclusivePet.includes('(Legendary)');
  const legend = legendaryClothing[t.id];
  return [
    C(t.id, 'Common', t.common, slot, style),
    F(t.id, 'Rare', t.rare, 'small'),
    epicPet ? P(t.id, 'Epic', t.epic) : F(t.id, 'Epic', t.epic, 'large'),
    legend ? C(t.id, 'Legendary', t.legendary, legend[0], legend[1]) : legendaryPet ? F(t.id, 'Legendary', t.legendary, 'large') : F(t.id, 'Legendary', t.legendary, 'large'),
  ];
});

export const vanItemId = (name: string) => `van-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

export const VAN_CLOTHING: ClothingSource[] = THINGS.filter((x): x is Extract<VanThing, { kind: 'clothing' }> => x.kind === 'clothing').map((x) => ({
  id: vanItemId(x.name), name: x.name, slot: x.slot, grade: 'Basic', rarity: x.rarity, style: x.style, price: 0, notForSale: true,
}));

/** M12-3: the engine slot kind each Van piece fits; the arcade cabinet is the engine's arcade machine. Others have no art yet. */
const VAN_FITS: Record<string, [string, string?]> = {
  'van-fuzzy-dice-lamp': ['lamp'], 'van-road-trip-pillow': ['decor'], 'van-neon-bean-bag': ['chair'], 'van-spare-tyre-stool': ['chair'],
  'van-surfboard-shelf': ['wall'], 'van-floating-cloud-bed': ['sofa'], 'van-hidden-drawer-vanity': ['desk'], 'van-pixl-arcade-cabinet': ['big', 'arcade'],
  'van-crystal-chandelier': ['lamp'], 'van-velvet-pouf': ['chair'], 'van-golden-selfie-statue': ['big'], 'van-mystery-crate-side-table': ['table'],
  'van-neon-throne': ['chair'], 'van-meteorite-coffee-table': ['table'],
};

export const VAN_FURNITURE: FurnitureItem[] = THINGS.filter((x): x is Extract<VanThing, { kind: 'furniture' }> => x.kind === 'furniture').map((x) => ({
  id: vanItemId(x.name), name: x.name, category: 'Van finds', kind: 'furniture', size: x.size, price: 0, upkeep: 0, bonus: '', rarity: x.rarity,
  fits: VAN_FITS[vanItemId(x.name)]?.[0] ?? 'decor', ...(VAN_FITS[vanItemId(x.name)]?.[1] ? { piece: VAN_FITS[vanItemId(x.name)][1] } : {}),
}));

/** Where a pull goes: the wardrobe, Home's storage, or the collection only (pets, for now). */
export function vanThing(name: string): { kind: 'clothing' | 'furniture' | 'pet'; id: string } | null {
  const x = THINGS.find((t) => t.name === name);
  return x ? { kind: x.kind, id: vanItemId(x.name) } : null;
}
