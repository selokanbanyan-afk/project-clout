// ─────────────────────────────────────────────────────────────
// WHAT IS THIS PART? (v0.9, ADR-106): which explanation is open, and which
// one the "?" of the open window shows. Interface state only.
//
//   showPart('map')              opens its explanation (components/PartWindow.tsx)
//   useHelpTopic('hangouts')     a panel says what its "?" is about now
// ─────────────────────────────────────────────────────────────

import { useEffect, useSyncExternalStore } from 'react';
import type { TopicId } from '../data/features';

let open: TopicId | null = null;
let help: TopicId | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function showPart(id: TopicId | null): void { open = id; tell(); }
export const useOpenPart = (): TopicId | null => useSyncExternalStore(subscribe, () => open);
export const useHelp = (): TopicId | null => useSyncExternalStore(subscribe, () => help);

export function useHelpTopic(id: TopicId | null): void {
  useEffect(() => {
    if (!id) return;
    help = id; tell();
    return () => { if (help === id) { help = null; tell(); } };
  }, [id]);
}
