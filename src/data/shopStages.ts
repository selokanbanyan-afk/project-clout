// ─────────────────────────────────────────────────────────────
// SHOP STAGES (v0.8 shop fixes): where things stand in each shop's
// picture. Every shop picture is 440 × 216 (public/shops/scenes/).
// Positions are in the picture's own pixels, so the character stays
// on the floor however large the stage is drawn.
//
//   focus    which part of the picture stays in view when the stage
//            is narrower than the picture: 0 = left edge, 1 = right edge
//   actor    the character: x = the middle of the feet, feet = the
//            floor line under them, height = how tall the character's
//            canvas is drawn, in picture pixels (bigger = nearer)
//
// Safe to tweak: change a number, reload, look.
// ─────────────────────────────────────────────────────────────

export const SHOP_SCENE = { width: 440, height: 216 } as const;
// Every stage has one shape, 3 : 2 (shops-layout.css, .cs-left .cs-stage), so it never changes
// size with what is below it.

export type ShopActorSpot = { x: number; feet: number; height: number };
export type ShopStageSpec = { focus: number; actor?: ShopActorSpot };

export const SHOP_STAGES = {
  /** In front of the fitting-room curtain, on the chequered floor. */
  boutique: { focus: 0.41, actor: { x: 214, feet: 198, height: 150 } },
  /** On the pavement in front of the bins, the van to the right. */
  van: { focus: 0.12, actor: { x: 108, feet: 180, height: 128 } },
  electronics: { focus: 0.5 },
} satisfies Record<string, ShopStageSpec>;
