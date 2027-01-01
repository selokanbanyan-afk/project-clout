// ─────────────────────────────────────────────────────────────
// WHICH MUSIC (v0.9 step 2, ADR-068): a pure rule, like cues.ts.
// Reads what is on screen and returns the track (or null for
// silence) and whether the music should be quieter.
//
//   main-menu loader              → silence (nothing can sound before its tap anyway;
//                                   the tap makes the title the front, ADR-081)
//   title screen, the creator     → title
//   game loader                   → title, quieter (a soft carry-on while the next
//                                   track gets ready, instead of a silent gap)
//   cold open, bridge             → title, quieter (ADR-111; it was silence, and read as "no music")
//   an event card                 → event
//   the Map and its shops         → town (by day) · studio-night (at night)
//   everything else in the game   → studio-day · studio-night (Night slot)
//   quieter: mini-games, moderating, the tally, tier and milestone moments
// ─────────────────────────────────────────────────────────────

import type { MusicId } from '../config/audioConfig';
import type { Front } from '../app/front';
import { NIGHT_INDEX } from '../game/selectors';
import type { GameState } from '../game/types';

const DUCK_PHASES = new Set<GameState['flow']['phase']>(['minigame', 'moderating', 'tally', 'celebration', 'milestone', 'chapter']);

export function musicFor(front: Front, panel: string | null, state: GameState): { track: MusicId | null; duck: boolean } {
  if (front === 'title') return { track: 'title', duck: false };
  if (front === 'loading') return { track: 'title', duck: true };
  if (front === 'coldOpen' || front === 'bridge') return { track: 'title', duck: true };
  if (front !== null) return { track: null, duck: false };
  if (panel === 'creator') return { track: 'title', duck: false };
  const phase = state.flow.phase;
  const duck = DUCK_PHASES.has(phase);
  if (phase === 'event') return { track: 'event', duck };
  const night = state.day.slotIndex === NIGHT_INDEX;
  if (night) return { track: 'studio-night', duck };
  return { track: panel === 'map' ? 'town' : 'studio-day', duck };
}
