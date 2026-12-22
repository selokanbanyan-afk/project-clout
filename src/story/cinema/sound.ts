// ─────────────────────────────────────────────────────────────
// CUTSCENE SOUND (v0.9, ADR-077): helpers for a timeline's `sfx`,
// its cue sheet. Each entry plays one sound effect (a cue from
// config/audioConfig.ts) at a moment in real ms, like `events`.
//
// SAFE TO EDIT, the cue sheets in the cards especially: move a
// number to move a sound. The engine plays them only while a card
// really plays: a skip, a jump, a frozen still (motion Off) and
// finishing a card early are silent (story/cinema/engine.ts).
// ─────────────────────────────────────────────────────────────

import { CLUB_BEAT_MS, type CueId } from '../../config/audioConfig';

export type Sfx = { at: number; cue: CueId };

/** One sound at a moment. */
export const at = (ms: number, cue: CueId): Sfx => ({ at: ms, cue });

/** The same sound again and again, `step` ms apart, from `from` up to (not including) `to`. */
export function every(cue: CueId, from: number, to: number, step: number): Sfx[] {
  const out: Sfx[] = [];
  for (let t = from; t < to; t += step) out.push({ at: Math.round(t), cue });
  return out;
}

/** The party's beat: a kick on every beat and a hat between (or only the far, soft kick, from the sea). */
export function beat(from: number, to: number, far = false): Sfx[] {
  return far ? every('kickFar', from, to, CLUB_BEAT_MS) : [...every('kick', from, to, CLUB_BEAT_MS), ...every('hat', from + CLUB_BEAT_MS / 2, to, CLUB_BEAT_MS)];
}
