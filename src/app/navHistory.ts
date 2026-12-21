// ─────────────────────────────────────────────────────────────
// NAVIGATION HISTORY (v0.9): where Back goes.
//
// When a panel (or a popover over it) opens another panel, the new
// request remembers the one it came from (`from`). Back, X and Escape
// then return there: Composer → Change outfit opens Style, and closing
// Style lands on the Action panel again, not on the Studio.
//
// Interface state only: nothing here is saved or changes the game.
// Plain functions (no React), so they are tested on their own
// (navHistory.test.ts).
// ─────────────────────────────────────────────────────────────

import type { PanelRequest } from './panelTypes';

/** The longest Back chain kept (Flaunt → Profile → Settings → Appearance). */
const MAX_DEPTH = 4;

/** A request as Back remembers it: where it was, without one-off signals. */
function remembered(r: PanelRequest): PanelRequest {
  const { reset: _reset, ...rest } = r;
  return rest;
}

function depth(r: PanelRequest | 'menu' | undefined): number {
  let n = 0;
  for (let at = r; at && at !== 'menu'; at = at.from) n++;
  return n;
}

function trim(r: PanelRequest | 'menu' | undefined, max: number): PanelRequest | 'menu' | undefined {
  if (!r || r === 'menu') return r;
  if (max <= 1) return { ...r, from: undefined };
  return { ...r, from: trim(r.from, max - 1) };
}

/**
 * The request to show when `current` opens `next` from inside the game screen.
 *   - next already says where it came from (`from` set): kept as it is.
 *   - the same panel (another tab, a store inside the Map): keeps its own origin.
 *   - another panel: remembers `current`. Opening a panel already in the chain goes back to
 *     it instead of growing a loop (Action → Style → Action: Back from Action goes to the Studio).
 */
export function withFrom(current: PanelRequest | null, next: PanelRequest | null): PanelRequest | null {
  if (!next) return null;
  if (next.from !== undefined) return next;
  if (!current) return next;
  if (current.id === next.id) return { ...next, from: current.from };
  for (let at: PanelRequest | 'menu' | undefined = current; at && at !== 'menu'; at = at.from) {
    if (at.id === next.id) return { ...next, from: at.from };
  }
  const from = remembered(current);
  return { ...next, from: depth(from) > MAX_DEPTH ? trim(from, MAX_DEPTH) : from };
}

/** Where Back, X and Escape go from `request`. */
export type BackTarget = { to: 'studio' } | { to: 'menu' } | { to: 'panel'; request: PanelRequest };

export function backTarget(request: PanelRequest | null): BackTarget {
  if (!request) return { to: 'studio' };
  if (request.from === 'menu') return { to: 'menu' };
  if (request.from) return { to: 'panel', request: request.from };
  // A store inside the Map goes back to the town.
  if (request.id === 'map' && request.store) return { to: 'panel', request: { id: 'map' } };
  return { to: 'studio' };
}

/** The Back button's label ("Action", "Map", "Menu"), or null when Back would just close to the Studio. */
export function backLabel(request: PanelRequest | null, labelOf: (r: PanelRequest) => string): string | null {
  const target = backTarget(request);
  if (target.to === 'studio') return null;
  if (target.to === 'menu') return 'Menu';
  return labelOf(target.request);
}
