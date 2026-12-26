// ─────────────────────────────────────────────────────────────
// LEAVE IT COOKING (v0.9, ADR-090): what a post left running overnight
// does, as a share of the fans it earned that day. PLACEHOLDERS.
//
// Each vibe: [chance, fans share, haters share] for cold, warm, boiled.
// Over many nights it comes to about nothing (a test keeps it between 0
// and 2% of one post): it moves a post's gain around, it is not extra growth.
// ─────────────────────────────────────────────────────────────

import type { ToneId } from '../data/actions';
import type { OvernightResult } from '../data/overnight';

export const OVERNIGHT: Record<ToneId, Record<OvernightResult, [chance: number, fans: number, haters: number]>> = {
  wholesome: { cold: [0.4, -0.12, 0], warm: [0.45, 0.06, 0], boiled: [0.15, 0.2, 0] },
  neutral: { cold: [0.5, -0.2, 0], warm: [0.3, 0.12, 0.01], boiled: [0.2, 0.35, 0.03] },
  spicy: { cold: [0.55, -0.4, 0.04], warm: [0.2, 0.2, 0.03], boiled: [0.25, 0.75, 0.08] },
};

/** Likes move this much for each share of fans (0.5 more fans = 0.5 × this more likes). */
export const OVERNIGHT_LIKES = 0.8;
/** Posts to pick from at bedtime, the biggest first. */
export const OVERNIGHT_CHOICES = 3;
