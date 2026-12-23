// ─────────────────────────────────────────────────────────────
// DEVELOPER TOOLS: shortcuts for testing (money, tier skips, the
// event list, the Day 6 test creator, OPEN notes). Always shown, on
// your own machine and on the playtest site (lead, Dec 23).
// Only a public release hides them, by building with
//   VITE_PUBLIC_RELEASE=1 npm run build
// ─────────────────────────────────────────────────────────────

/** Are the developer tools shown? */
export const DEV_TOOLS: boolean = import.meta.env.VITE_PUBLIC_RELEASE !== '1';
