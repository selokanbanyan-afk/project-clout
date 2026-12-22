// ─────────────────────────────────────────────────────────────
// WHERE THE MORNING IS: two small switches several layers share.
//   night  the dark pass between two days is on screen: event cards,
//          Brian and the news wait for it (flow/FlowLayer.tsx sets it)
//   news   the morning news is waiting or showing: the side column
//          brings the same things in afterwards (MorningNews.tsx sets it)
// Interface only: never saved, never read by the game's rules.
// The night is also html[data-night], for the stylesheets.
// ─────────────────────────────────────────────────────────────

import { useSyncExternalStore } from 'react';

type Morning = { night: boolean; news: boolean };
let now: Morning = { night: false, news: false };
const listeners = new Set<() => void>();

export function setMorning(change: Partial<Morning>): void {
  const next = { ...now, ...change };
  if (next.night === now.night && next.news === now.news) return;
  now = next;
  document.documentElement.toggleAttribute('data-night', now.night);
  listeners.forEach((l) => l());
}

export function useMorning(): Morning {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => now);
}
