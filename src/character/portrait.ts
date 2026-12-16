// ─────────────────────────────────────────────────────────────
// PORTRAIT: the profile picture is a still of the character's face,
// taken once and kept, so it never redraws when the look changes.
//   capturePlayerPortrait  a still of the character as they look now
//   usePortraitBackfill    takes the still when the profile picture is the
//                          character but has none yet (a new game, an older save)
// ─────────────────────────────────────────────────────────────

import { useEffect } from 'react';
import { kitWardrobe, rigCharacter } from '../data/character';
import { PORTRAIT_FRAME, setCharacterPortrait } from '../game/commands';
import type { GameState } from '../game/types';
import { capturePortrait } from './characterAssets';

/** The face the profile still is taken with (the look no longer carries an expression, Dec 16). */
const PORTRAIT_EXPRESSION = 'happy';

export function capturePlayerPortrait(state: Pick<GameState, 'look' | 'wardrobe'>): Promise<string> {
  const { look, wardrobe } = state;
  return capturePortrait(rigCharacter(look, kitWardrobe(wardrobe.equipped)), PORTRAIT_EXPRESSION);
}

export function usePortraitBackfill(state: GameState): void {
  const avatar = state.player.avatar;
  // No still yet, or one taken with an older framing.
  const missing = avatar.kind === 'character' && (!avatar.src || avatar.frame !== PORTRAIT_FRAME);
  useEffect(() => {
    if (!missing) return;
    let live = true;
    capturePlayerPortrait(state)
      .then((src) => { if (live) setCharacterPortrait(src); })
      .catch((err) => console.warn('portrait capture failed', err));
    return () => { live = false; };
    // Only when a still is missing; later look changes do not retake it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missing]);
}
