// ─────────────────────────────────────────────────────────────
// WHICH MUSIC (v0.10 step 2, ADR-068): a pure rule, like cues.ts.
// Reads what is on screen and returns the track (or null for
// silence) and whether the music should be quieter.
//
//   title screen, the creator     → title
//   cold open, bridge             → silence (the story has its own beats)
//   an event card                 → event
//   the Map and its shops         → town (by day) · studio-night (at night)
//   everything else in the game   → studio-day · studio-night (Night slot)
//   quieter: mini-games, moderating, the tally, tier and milestone moments
// ─────────────────────────────────────────────────────────────

import type { MusicId } from '../config/audioConfig';
import type { Front } from '../app/front';
import { NIGHT_INDEX } from '../game/selectors';
import type { GameState } from '../game/types';

const DUCK_PHASES = new Set<GameState['flow']['phase']>(['minigame', 'moderating', 'tally', 'celebration', 'milestone']);

export function musicFor(front: Front, panel: string | null, state: GameState): { track: MusicId | null; duck: boolean } {
  if (front === 'title') return { track: 'title', duck: false };
  if (front !== null) return { track: null, duck: false };
  if (panel === 'creator') return { track: 'title', duck: false };
  const phase = state.flow.phase;
  const duck = DUCK_PHASES.has(phase);
  if (phase === 'event') return { track: 'event', duck };
  const night = state.day.slotIndex === NIGHT_INDEX;
  if (night) return { track: 'studio-night', duck };
  return { track: panel === 'map' ? 'town' : 'studio-day', duck };
}
