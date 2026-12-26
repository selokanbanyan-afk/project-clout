// ─────────────────────────────────────────────────────────────
// HANGOUT SPOTS (M11 S4): where the player can spend time with
// someone. One button, fixed effects (R1); slots and money (R4).
// `date: true` spots can be a date; `dateOnly` spots only that.
// `evening` spots start in the Evening slot. `scene` is the scene
// engine's place that draws it (M12-2).
// SAFE TO EDIT: every number is a placeholder.
// ─────────────────────────────────────────────────────────────

import type { BondLevel } from '../config/socialConfig';
import { tx } from '../text/language';

export type HangoutSpot = {
  id: string;
  name: string;
  slots: number;
  cost: number;
  bond: number;
  /** Burnout Heat cooled (negative). */
  burnout: number;
  needs: BondLevel;
  evening?: boolean;
  date?: boolean;
  dateOnly?: boolean;
  /** The scene engine's place for the spot (M12-2; ids from the package). */
  scene: string;
  /** Force the night light (the arcade's stand-in is the café at night). */
  night?: boolean;
};

export const HANGOUT_SPOTS: HangoutSpot[] = [
  { id: 'park', name: tx('Park walk', 'Jalan di taman'), slots: 1, cost: 0, bond: 2, burnout: -3, needs: 'Acquainted', scene: 'park' },
  { id: 'coffee', name: tx('Coffee', 'Ngopi'), slots: 1, cost: 8, bond: 3, burnout: -2, needs: 'Acquainted', scene: 'cafe' },
  // No arcade art yet (missing-assets list): the café at night stands in.
  { id: 'arcade', name: tx('Arcade', 'Arcade'), slots: 1, cost: 20, bond: 4, burnout: -2, needs: 'Acquainted', date: true, scene: 'cafe', night: true },
  // No picnic art yet: the garden stands in.
  { id: 'picnic', name: tx('Picnic', 'Piknik'), slots: 1, cost: 15, bond: 4, burnout: -3, needs: 'Close friend', date: true, dateOnly: true, scene: 'garden' },
  { id: 'dinner', name: tx('Dinner', 'Makan malam'), slots: 1, cost: 45, bond: 5, burnout: -2, needs: 'Friend', evening: true, date: true, scene: 'restaurant' },
  { id: 'rooftop', name: tx('Rooftop at sunset', 'Rooftop saat senja'), slots: 1, cost: 60, bond: 6, burnout: -2, needs: 'Close friend', evening: true, date: true, dateOnly: true, scene: 'rooftop' },
  { id: 'night-out', name: tx('Night out', 'Keluar malam'), slots: 2, cost: 90, bond: 8, burnout: -4, needs: 'Friend', evening: true, scene: 'night-market' },
];

export function findSpot(id: string): HangoutSpot | undefined {
  return HANGOUT_SPOTS.find((s) => s.id === id);
}

/** The action id of a hangout at a spot (hangouts go through the same action path as everything else). */
export const hangoutActionId = (spotId: string) => `hangout-${spotId}`;
