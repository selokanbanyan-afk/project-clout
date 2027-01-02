// ─────────────────────────────────────────────────────────────
// STUDIO PREVIEW (M10 expansion): interface state only. While the
// post composer is open, the Studio on the left becomes the post's
// preview: the location's placeholder backdrop and the character in
// the chosen pose and expression. The composer sets it; App reads it
// and passes it to the Studio. Nothing here is saved or changes the
// game.
// ─────────────────────────────────────────────────────────────

import { useSyncExternalStore } from 'react';
import type { FeedPost } from '../data/feed';
import type { LocationId } from '../data/locations';

/** `video`: a video post being composed, as a draft post: the Studio plays it (world/VideoPlayer.tsx). */
export type StudioPreview = { location: LocationId; pose: string; expression: string; label: string; video?: FeedPost; /** ADR-122: the pet sits beside the player. */ withPet?: boolean };

let current: StudioPreview | null = null;
const listeners = new Set<() => void>();

export function setStudioPreview(next: StudioPreview | null): void {
  if (JSON.stringify(next) === JSON.stringify(current)) return;
  current = next;
  for (const l of listeners) l();
}

export function useStudioPreview(): StudioPreview | null {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => current,
  );
}
