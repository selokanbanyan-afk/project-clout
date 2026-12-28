// ─────────────────────────────────────────────────────────────
// THE REAL SHOP (ADR-105): themes will cost real money once the game is
// live. Nothing is for sale yet: with `open: false` every theme is free
// and no lock shows. Turning it on only shows the locks; it takes no
// money. Before that, all of these are needed:
//   1. sign-in (email or Google), so a purchase belongs to a person
//   2. a payment provider, and a server that checks what was paid
//   3. `ownedThemes` in app/themeShop.ts reading that server's answer
//      (what the browser remembers can be edited by anyone)
// Prices are not decided (OPEN).
// ─────────────────────────────────────────────────────────────

export const THEME_SHOP: { open: boolean; free: readonly string[] } = {
  open: false,
  /** Always free: the starting theme and the two plain ones. PLACEHOLDER (OPEN). */
  free: ['nostalgic', 'light', 'dark'],
};
