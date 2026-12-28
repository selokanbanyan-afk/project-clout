// ─────────────────────────────────────────────────────────────
// EQUIPMENT (SD 8.3): four lines, eight tiers each, sold at the
// Map's Electronic Store. Names and quality steps are Systems Design's;
// prices and upkeep vary per line and per tier (Milestone 5). SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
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
    name: tx('Camera', 'Kamera'),
    helps: tx('Photos and collabs', 'Foto dan collab'),
    tiers: [
      t(tx('Cracked phone', 'HP retak'), 0, 0), t(tx('Secondhand phone', 'HP bekas'), 220, 1), t(tx('New phone + tripod', 'HP baru + tripod'), 750, 4), t(tx('Compact vlog camera', 'Kamera vlog saku'), 1_100, 7),
      t(tx('Mirrorless kit', 'Paket mirrorless'), 2_600, 16), t(tx('Pro mirrorless + lenses', 'Mirrorless pro + lensa'), 11_000, 70), t(tx('Cinema camera', 'Kamera sinema'), 52_000, 235), t(tx('Cinema rig', 'Rig sinema'), 210_000, 630),
    ],
  },
  {
    id: 'lighting',
    name: tx('Lighting', 'Lampu'),
    helps: tx('All kinds of posts', 'Semua jenis post'),
    tiers: [
      t(tx('Window light', 'Cahaya jendela'), 0, 0), t(tx('Desk lamp', 'Lampu meja'), 35, 0), t('Ring light', 140, 1), t(tx('Twin LED panels', 'Dua panel LED'), 480, 3),
      t(tx('Softbox kit', 'Paket softbox'), 1_000, 6), t(tx('RGB studio set', 'Set studio RGB'), 5_200, 35), t(tx('Studio rig', 'Rig studio'), 26_000, 117), t(tx('Film-set lighting', 'Lampu set film'), 140_000, 420),
    ],
  },
  {
    id: 'audio',
    name: 'Audio',
    helps: tx('Livestreams and video', 'Livestream dan video'),
    tiers: [
      t(tx('Phone mic', 'Mik HP'), 0, 0), t(tx('Earbud mic', 'Mik earphone'), 45, 0), t(tx('Clip-on mic', 'Mik klip'), 110, 1), t(tx('USB mic', 'Mik USB'), 300, 2),
      t(tx('Shotgun mic', 'Mik shotgun'), 800, 5), t(tx('Wireless kit', 'Paket wireless'), 3_500, 22), t(tx('Vocal booth', 'Bilik vokal'), 21_000, 95), t(tx('Sound stage', 'Studio suara'), 290_000, 870),
    ],
  },
  {
    id: 'editing',
    name: tx('Editing', 'Editing'),
    helps: tx('Short videos', 'Video pendek'),
    tiers: [
      t(tx('Free phone app', 'Aplikasi HP gratis'), 0, 0), t(tx('Paid phone app', 'Aplikasi HP berbayar'), 70, 2), t(tx('Old laptop', 'Laptop lama'), 520, 4), t(tx('Laptop + pro software', 'Laptop + software pro'), 2_100, 18),
      t(tx('Desktop workstation', 'PC workstation'), 4_000, 30), t(tx('Dual-monitor suite', 'Set dua monitor'), 9_500, 70), t(tx('Edit suite', 'Ruang editing'), 40_000, 180), t('Render farm', 350_000, 1_050),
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
