// ─────────────────────────────────────────────────────────────
// WHICH MUSIC STAYS DECODED (v0.9, ADR-081): a pure rule for music.ts.
// A decoded track is big (about 35 MB for 100 seconds of stereo), so
// keeping all six would take around 170 MB, too much for a phone. Kept:
//   - what is playing, wanted or still fading out,
//   - the two tracks used most recently (the current one and the next:
//     the loading screen primes the next one before it is wanted),
//   - the celebration sting (it must start the moment a tier is reached).
// Everything else is dropped; its file's bytes stay, so it decodes again
// without a download, and it carries on from where it was.
// ─────────────────────────────────────────────────────────────

import type { MusicId } from '../config/audioConfig';

/** How many recently used tracks stay decoded (the current one and the next). */
export const KEEP_RECENT = 2;

/** `id` moves to the front of the most-recent list (the sting never goes in it). */
export function touchRecent(recent: readonly MusicId[], id: MusicId): MusicId[] {
  if (id === 'celebration') return [...recent];
  return [id, ...recent.filter((r) => r !== id)].slice(0, KEEP_RECENT + 2);
}

/** The tracks to keep decoded: the active ones, the most recent two, and the sting. */
export function keepDecoded(recent: readonly MusicId[], active: readonly (MusicId | null | undefined)[]): Set<MusicId> {
  const keep = new Set<MusicId>(['celebration']);
  for (const id of active) if (id) keep.add(id);
  for (const id of recent.slice(0, KEEP_RECENT)) keep.add(id);
  return keep;
}
