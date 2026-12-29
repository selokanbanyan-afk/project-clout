// ─────────────────────────────────────────────────────────────
// THE YIN AND YANG VAN (SD 6.8–6.15): one mystery box, seven
// price tiers, the same odds in every tier, bad-luck protection,
// tokens for duplicates, weekly Van Specials. All values are
// Systems Design's. In-game money only. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { itemName } from '../text/items';

export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

/** The same odds in every tier, always shown (SD 6.10). */
export const ODDS: { rarity: Rarity; chance: number }[] = [
  { rarity: 'Common', chance: 0.65 },
  { rarity: 'Rare', chance: 0.25 },
  { rarity: 'Epic', chance: 0.085 },
  { rarity: 'Legendary', chance: 0.015 },
];

/**
 * Bad-luck protection per tier (SD 6.13). Milestone 6 (Dec 15: "adopt,
 * but harder for now"): 20 → 30 boxes for an Epic, 80 → 120 for a Legendary.
 */
export const GUARANTEE = { epicWithin: 30, legendaryWithin: 120 };

/**
 * Tokens per duplicate, multiplied by the box tier (SD 6.13). Milestone 6:
 * about 40% fewer, because goals, briefs, duels and achievements now pay tokens too.
 */
export const TOKENS_PER_DUPLICATE: Record<Rarity, number> = { Common: 1, Rare: 2, Epic: 6, Legendary: 18 };
/** Back of the Van costs, multiplied the same way. Milestone 6: ×1.5. */
export const BACK_OF_VAN_COST: Record<Rarity, number> = { Common: 15, Rare: 45, Epic: 150, Legendary: 450 };

export type BoxTier = {
  id: string;
  /** Multiplier for tokens (Glovebox ×1 … Under the Tarp ×7). */
  index: number;
  name: string;
  pricedFor: string;
  price: number;
  common: string;
  /** Rare and Epic pulls (named Dec 15; Epic is a pet in tiers 1–4). */
  rare: string;
  epic: string;
  legendary: string;
  exclusivePet: string;
};

export const BOX_TIERS: BoxTier[] = [
  { id: 'glovebox', index: 1, name: 'Glovebox', pricedFor: 'Nobody', price: 60, common: 'Basic shirt', rare: 'Fuzzy-dice lamp', epic: 'Capybara', legendary: 'Glitter sneakers', exclusivePet: 'Capybara (Epic)' },
  { id: 'backseat', index: 2, name: 'Backseat', pricedFor: 'Micro', price: 120, common: 'Patterned socks', rare: 'Road-trip pillow', epic: 'Red panda', legendary: 'Neon bean bag', exclusivePet: 'Red panda (Epic)' },
  { id: 'trunk', index: 3, name: 'Trunk', pricedFor: 'Rising', price: 350, common: 'Bucket hat', rare: 'Spare-tyre stool', epic: 'Penguin', legendary: 'Holographic jacket', exclusivePet: 'Penguin (Epic)' },
  { id: 'roof-rack', index: 4, name: 'Roof Rack', pricedFor: 'Influencer', price: 2_000, common: 'Statement sunglasses', rare: 'Surfboard shelf', epic: 'Mini pig', legendary: 'Floating cloud bed', exclusivePet: 'Mini pig (Epic)' },
  { id: 'secret-compartment', index: 5, name: 'Secret Compartment', pricedFor: 'Celebrity', price: 10_000, common: 'Silk scarf', rare: 'Hidden-drawer vanity', epic: 'PIXL arcade cabinet', legendary: 'Crystal chandelier', exclusivePet: 'Pixel dragon (Legendary)' },
  { id: 'velvet-case', index: 6, name: 'Velvet Case', pricedFor: 'Icon', price: 60_000, common: 'Velvet blazer', rare: 'Velvet pouf', epic: 'Golden selfie statue', legendary: 'Angel wings', exclusivePet: 'Robot dog (Legendary)' },
  { id: 'under-the-tarp', index: 7, name: 'Under the Tarp', pricedFor: 'Late Icon and beyond', price: 250_000, common: 'Gold chain', rare: 'Mystery-crate side table', epic: 'Neon throne', legendary: 'Meteorite coffee table', exclusivePet: 'Alien cat (Legendary)' },
];

/** What a box holds (SD 6.10): about 50% outfit pieces, 35% furniture, 15% pet items. */
export const CONTENTS_SPLIT = tx('About 50% outfit pieces · 35% furniture · 15% pet items', 'Sekitar 50% baju · 35% furnitur · 15% barang peliharaan');

/** Each week the twins sell three of these at fixed prices, no randomness (SD 6.12). Prices are placeholders. */
/**
 * Van Specials: three fixed-price oddities a week. Milestone 7 (M7-10,
 * decided Dec 15): each is a real item with the effect its card
 * promises. `gives` says where it goes; effects live in
 * game/performance.ts (furniture), the Clothing grade (crown, bag) and
 * game/commands.ts (the fake bag's Legal risk, the wheel's noise).
 * PLACEHOLDER numbers (config/economyConfig.ts VAN_SPECIAL_EFFECTS).
 */
export const VAN_SPECIALS = [
  { id: 'haunted-ring-light', name: itemName('Haunted ring light'), what: tx('A small light for your room: +1%, and +10% in Halloween week', 'Lampu kecil untuk kamarmu: +1%, dan +10% di minggu Halloween'), catch: tx('Turns itself on at night. Your pet has noticed', 'Menyala sendiri di malam hari. Peliharaanmu sudah sadar'), price: 90, gives: 'furniture' as const },
  { id: 'used-crown', name: itemName('Slightly used crown'), what: tx('Headwear that counts as Designer grade', 'Topi yang setara kelas Designer'), catch: tx('Still warm when you pick it up', 'Masih hangat saat kamu ambil'), price: 45, gives: 'clothing' as const },
  { id: 'cheap-designer-bag', name: itemName('Suspiciously cheap designer bag'), what: tx('A bag that counts as Designer grade, at a tenth of the price', 'Tas yang setara kelas Designer, dengan harga sepersepuluhnya'), catch: tx('Wear it in a post and a fan may spot the fake (Legal Heat)', 'Kalau dipakai di post, fans bisa sadar ini palsu (Heat Legal)'), price: 160, gives: 'clothing' as const },
  { id: 'follower-fertiliser', name: itemName('Follower fertiliser'), what: tx('A potted plant: +0% to +4%, different every day', 'Tanaman pot: +0% sampai +4%, berubah setiap hari'), catch: tx('Some days it just stands there', 'Kadang cuma berdiri di situ seharian'), price: 30, gives: 'furniture' as const },
  { id: 'cursed-wheel', name: itemName('Cursed hamster wheel'), what: tx('A small piece for your room: +1%', 'Barang kecil untuk kamarmu: +1%'), catch: tx('The hamster never stops. Sometimes the neighbors complain', 'Hamsternya tidak pernah berhenti. Kadang tetangga protes'), price: 40, gives: 'furniture' as const },
  { id: 'half-mirror', name: itemName('Half-and-half mirror'), what: tx('Wall decor: +3% on odd days, nothing on even days', 'Hiasan dinding: +3% di hari ganjil, nol di hari genap'), catch: tx('Each half shows a slightly different you', 'Setiap sisi memantulkan kamu yang sedikit berbeda'), price: 75, gives: 'furniture' as const },
];

/**
 * Preview 17 (Dec 20, lead): the van is open only at night. In the Morning, Afternoon and Evening it is shut and
 * the twins sleep on its roof: no boxes or Van Specials are sold. Boxes already bought can still be opened or filmed.
 */
export const VAN_OPEN_SLOTS: readonly number[] = [3];

export const TWINS = {
  yin: { name: 'Yin', look: tx('A black cat with one white whisker', 'Kucing hitam dengan satu kumis putih'), manner: tx('Talks in riddles and never lowers a price', 'Bicaranya penuh teka-teki, harganya tidak pernah turun'), coat: 'midnight' },
  yang: { name: 'Yang', look: tx('A white cat with one black whisker', 'Kucing putih dengan satu kumis hitam'), manner: tx('Purrs, smiles, offers you "a little gift"', 'Mendengkur, tersenyum, menawarkan "hadiah kecil"'), coat: 'snow' },
};

/** What a twin says at the van: always the next useful thing to do (ADR-104: explained, not riddled). */
export const TWIN_SAYS = {
  open: (n: number) => tx(`You have ${n} closed ${n === 1 ? 'box' : 'boxes'} here. Press Open now, or film it as an Unboxing post for more views.`, `Kamu punya ${n} kotak yang belum dibuka di sini. Tekan Buka sekarang, atau rekam sebagai post Unboxing untuk mendapatkan lebih banyak views.`),
  swap: (n: number) => tx(`You have ${n} tokens. You can swap them for an item in the Collection tab.`, `Kamu punya ${n} token. Tukar dengan barang di tab Koleksi.`),
  first: tx('Pick a box below and buy it. You find out what\'s inside when you open it.', 'Pilih kotak di bawah, lalu beli. Isinya baru terungkap saat kamu membukanya.'),
  again: tx('Expensive boxes have better chances for Epic and Legendary items.', 'Kotak yang lebih mahal punya peluang lebih besar untuk barang Epic dan Legendary.'),
};

/** The van explained in four steps, always on its first tab (ADR-104). */
export const BOX_STEPS: { icon: 'money' | 'box' | 'star' | 'gift'; name: string; text: string }[] = [
  { icon: 'money', name: tx('Buy', 'Beli'), text: tx('Boxes are sold only at night. A box you buy waits in your storage.', 'Kotak hanya dijual di malam hari. Kotak yang dibeli masuk ke gudangmu.') },
  { icon: 'box', name: tx('Open', 'Buka'), text: tx('Open it here, or film it with Unboxing in Action. Both give one item.', 'Buka di sini, atau rekam lewat Unboxing di Action. Keduanya memberi satu barang.') },
  { icon: 'star', name: tx('Repeat', 'Dobel'), text: tx('If you already own the item, you get tokens. A pet you own unlocks a new skin.', 'Kalau barangnya sudah kamu miliki, kamu mendapatkan token. Kalau peliharaan, skin baru terbuka.') },
  { icon: 'gift', name: tx('Swap', 'Tukar'), text: tx('Pay with tokens in the Collection tab to choose exactly the item you want.', 'Bayar dengan token di tab Koleksi untuk memilih sendiri barang yang kamu inginkan.') },
];

/** A box, with its name in the player's language (BOX_TIERS keeps the names saves and ids use). */
export function findBoxTier(id: string): BoxTier {
  const tier = BOX_TIERS.find((t) => t.id === id) ?? BOX_TIERS[0];
  return { ...tier, name: itemName(tier.name) };
}

/** Placeholder names for what a pull is, per rarity (only Common and Legendary examples are in the docs). */
export function pullName(tier: BoxTier, rarity: Rarity): string {
  switch (rarity) {
    case 'Common':
      return tier.common;
    case 'Rare':
      return tier.rare;
    case 'Epic':
      return tier.epic;
    case 'Legendary':
      return tier.legendary;
  }
}
