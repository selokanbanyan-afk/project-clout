// ─────────────────────────────────────────────────────────────
// THE FRONT (M13): what is shown in front of the game screen.
//
//   'title'    – the title screen: Continue, New Game, Settings. Shown every time the game opens.
//   'coldOpen' – the story before the creator ("Overboard"); then the creator opens.
//   'bridge'   – after the creator's Start Day 1: "You wake up in Brian's spare room…"
//   null       – the game itself.
//
// Interface state only (like which panel is open): it is never saved.
// App reads it with useFront(); anything can call the functions below.
// ─────────────────────────────────────────────────────────────

import { useSyncExternalStore } from 'react';

export type Front = 'title' | 'coldOpen' | 'bridge' | null;

let front: Front = 'title';
/** How the last cold open ended, for the creator's Start Day 1 (Brian recaps if it was skipped). */
let coldOpen: 'seen' | 'skipped' = 'seen';
const listeners = new Set<() => void>();

function set(next: Front): void {
  if (next === front) return;
  front = next;
  listeners.forEach((l) => l());
}

export const showTitle = (): void => set('title');
export const hideTitle = (): void => set(null);
export const showColdOpen = (): void => set('coldOpen');
export const showBridge = (): void => set('bridge');

export function setColdOpenResult(result: 'seen' | 'skipped'): void {
  coldOpen = result;
}
export function coldOpenResult(): 'seen' | 'skipped' {
  return coldOpen;
}

export function useFront(): Front {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => front);
}
