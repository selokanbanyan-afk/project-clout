// ─────────────────────────────────────────────────────────────
// COMPOSER DRAFT (v0.9): interface state only, like app/studioPreview.ts.
// The post being customised (step 2) is kept here while the player
// steps away: "Change" outfit opens Style, and Back from Style returns
// to step 2 with every choice as it was. Nothing is saved to the game.
//
// The draft belongs to one day slot: a new slot starts from the list.
// It ends when the post is made (the slot is spent; backing out of the
// mini-game keeps it), on "‹ Content", or when the Action item on the
// dock is tapped again.
// ─────────────────────────────────────────────────────────────

import type { ComposerOptions } from '../../game/types';

export type ComposerDraft = { contentId: string; options: ComposerOptions; /** The tool that was open (ShootTools.tsx). */ tool?: string; day: number; slot: number };

let draft: ComposerDraft | null = null;

export function saveComposerDraft(next: ComposerDraft): void {
  draft = next;
}

/** The draft for this day and slot, if there is one. */
export function composerDraft(day: number, slot: number): ComposerDraft | null {
  return draft && draft.day === day && draft.slot === slot ? draft : null;
}

export function clearComposerDraft(): void {
  draft = null;
}
