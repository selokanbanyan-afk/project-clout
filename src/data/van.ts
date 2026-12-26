// ─────────────────────────────────────────────────────────────
// THE YIN AND YANG VAN (SD 6.8–6.15): one mystery box, seven
// price tiers, the same odds in every tier, bad-luck protection,
// tokens for duplicates, weekly Van Specials. All values are
// Systems Design's. In-game money only. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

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
export const CONTENTS_SPLIT = 'About 50% outfit pieces · 35% furniture · 15% pet items';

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
  { id: 'haunted-ring-light', name: 'Haunted ring light', what: 'A small light for your room: +1% post quality', catch: '10% more in Halloween week (Autumn 22 to 28)', price: 90, gives: 'furniture' as const },
  { id: 'used-crown', name: 'Slightly used crown', what: 'A crown to wear. Lifts your outfit like a Designer piece', catch: 'Second-hand, which is why it\'s cheap', price: 45, gives: 'clothing' as const },
  { id: 'cheap-designer-bag', name: 'Suspiciously cheap designer bag', what: 'A copy of a designer bag. Lifts your outfit like a Designer piece', catch: 'If you post in it, a fan may spot the fake: Legal Heat goes up', price: 160, gives: 'clothing' as const },
  { id: 'follower-fertiliser', name: 'Follower fertiliser', what: 'A plant for your room: +0% to +4% post quality', catch: 'The bonus changes each day, and some days it\'s nothing', price: 30, gives: 'furniture' as const },
  { id: 'cursed-wheel', name: 'Cursed hamster wheel', what: 'A small piece for your room: +1% post quality', catch: 'It\'s loud. Some nights the neighbours complain and you pay a $40 fine', price: 40, gives: 'furniture' as const },
  { id: 'half-mirror', name: 'Half-and-half mirror', what: 'A mirror for a niche slot: +3% post quality on odd days', catch: 'Does nothing on even days', price: 75, gives: 'furniture' as const },
];

/**
 * Preview 17 (Dec 20, lead): the van is open only at night. In the Morning, Afternoon and Evening it is shut and
 * the twins sleep on its roof: no boxes or Van Specials are sold. Boxes already bought can still be opened or filmed.
 */
export const VAN_OPEN_SLOTS: readonly number[] = [3];

export const TWINS = {
  yin: { name: 'Yin', look: 'A black cat with one white whisker', manner: 'Serious and direct about prices', line: '"Check the odds before you buy. You can\'t choose what\'s inside."' },
  yang: { name: 'Yang', look: 'A white cat with one black whisker', manner: 'Friendly and patient', line: '"Got something twice? I\'ll give you tokens. Swap them for a find you want."' },
};

export function findBoxTier(id: string): BoxTier {
  return BOX_TIERS.find((t) => t.id === id) ?? BOX_TIERS[0];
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
