// ─────────────────────────────────────────────────────────────
// EQUIPMENT (SD 8.3): four lines, eight tiers each, sold at the
// Map's Electronic Store. Names and quality steps are Systems Design's;
// prices and upkeep vary per line and per tier (Milestone 5). SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

export type EquipmentLineId = 'camera' | 'lighting' | 'audio' | 'editing';

export type EquipmentTier = { name: string; price: number; upkeep: number };

export type EquipmentLine = {
  id: EquipmentLineId;
  name: string;
  helps: string;
  /** Eight tiers, each with its own price and daily upkeep (Milestone 5, decided Dec 14: varies per tier and per item). */
  tiers: EquipmentTier[];
};

/**
 * Prices follow real-world gear as a reference for variety (a ring light
 * costs far less than a mirrorless camera), scaled to the game's income
 * curve: each line's top tier is a late-game commitment. Upkeep is about
 * 0.5–1% of the price a day (repairs, subscriptions, storage); software
 * subscriptions run higher. Milestone 7 (M7-01): tier 7 (index 6) runs at
 * about 0.45% and tier 8 (index 7) at 0.3%: a top-tier owner pays for the
 * gear once, not again every week. PLACEHOLDER values, tuned by
 * `npm run simulate:economy`. SAFE TO EXPERIMENT.
 */
const t = (name: string, price: number, upkeep: number): EquipmentTier => ({ name, price, upkeep });

export const EQUIPMENT_LINES: EquipmentLine[] = [
  {
    id: 'camera',
    name: 'Camera',
    helps: 'Mostly Photo',
    tiers: [
      t('Cracked phone', 0, 0), t('Secondhand phone', 220, 1), t('New phone + tripod', 750, 4), t('Compact vlog camera', 1_100, 7),
      t('Mirrorless kit', 2_600, 16), t('Pro mirrorless + lenses', 11_000, 70), t('Cinema camera', 52_000, 235), t('Cinema rig', 210_000, 630),
    ],
  },
  {
    id: 'lighting',
    name: 'Lighting',
    helps: 'Everything a little',
    tiers: [
      t('Window light', 0, 0), t('Desk lamp', 35, 0), t('Ring light', 140, 1), t('Twin LED panels', 480, 3),
      t('Softbox kit', 1_000, 6), t('RGB studio set', 5_200, 35), t('Studio rig', 26_000, 117), t('Film-set lighting', 140_000, 420),
    ],
  },
  {
    id: 'audio',
    name: 'Audio',
    helps: 'Mostly Livestream and video',
    tiers: [
      t('Phone mic', 0, 0), t('Earbud mic', 45, 0), t('Clip-on mic', 110, 1), t('USB mic', 300, 2),
      t('Shotgun mic', 800, 5), t('Wireless kit', 3_500, 22), t('Vocal booth', 21_000, 95), t('Sound stage', 290_000, 870),
    ],
  },
  {
    id: 'editing',
    name: 'Editing',
    helps: 'Mostly Short video',
    tiers: [
      t('Free phone app', 0, 0), t('Paid phone app', 70, 2), t('Old laptop', 520, 4), t('Laptop + pro software', 2_100, 18),
      t('Desktop workstation', 4_000, 30), t('Dual-monitor suite', 9_500, 70), t('Edit suite', 40_000, 180), t('Render farm', 350_000, 1_050),
    ],
  },
];

/** Quality by tier, the same for every line (SD 8.3; acts through M1's weight table, D-09). */
/** Milestone 7 (M7-02): the top two steps raised from ×1.95 and ×2.25. */
export const EQUIPMENT_QUALITY = [1.0, 1.1, 1.2, 1.35, 1.5, 1.7, 2.05, 2.5];

/** A line's tier (0-based), or undefined past the top. */
export function equipmentTier(line: EquipmentLineId, index: number): EquipmentTier | undefined {
  return findEquipmentLine(line).tiers[index];
}

export function findEquipmentLine(id: EquipmentLineId): EquipmentLine {
  return EQUIPMENT_LINES.find((l) => l.id === id) ?? EQUIPMENT_LINES[0];
}
