// ─────────────────────────────────────────────────────────────
// DEVELOPER TOOLS SWITCH: shortcuts for testing (money, tier skips,
// the event list, the Day 6 test creator, OPEN notes) are hidden from
// players. They show:
//   - on your own machine (npm run dev), always;
//   - on a built site after opening it once with ?tools=1 in the
//     address (this browser remembers). ?tools=0 hides them again.
// ─────────────────────────────────────────────────────────────

const KEY = 'clout-tycoon/tools';

/** Does this address turn the tools on or off? null: it doesn't say. */
export function toolsInAddress(search: string): boolean | null {
  const value = new URLSearchParams(search).get('tools');
  return value === null ? null : value !== '0';
}

function read(): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof window === 'undefined') return false;
  const asked = toolsInAddress(window.location.search);
  try {
    if (asked === true) window.localStorage.setItem(KEY, '1');
    if (asked === false) window.localStorage.removeItem(KEY);
    return window.localStorage.getItem(KEY) === '1';
  } catch { return asked === true; }
}

/** Are the developer tools shown in this browser? Read once, when the game opens. */
export const DEV_TOOLS = read();
