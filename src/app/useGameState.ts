// ─────────────────────────────────────────────────────────────
// The bridge between the game store (plain TypeScript) and React.
//
// Any component that calls useGameState() gets the current state
// and is redrawn automatically whenever the state changes.
// ─────────────────────────────────────────────────────────────

import { useSyncExternalStore } from 'react';
import { getState, subscribe } from '../game/store';
import type { GameState } from '../game/types';

export function useGameState(): GameState {
  return useSyncExternalStore(subscribe, getState);
}
