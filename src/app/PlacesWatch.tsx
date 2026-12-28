// Tells the player when somewhere new can be filmed (game/places.ts, ADR-105), once nothing else is going on. Draws nothing.
import { useEffect } from 'react';
import { notePlaces } from '../game/commands';
import { newPlaces } from '../game/places';
import { useFront } from './front';
import { useGameState } from './useGameState';

export function PlacesWatch() {
  const state = useGameState();
  const front = useFront();
  const tell = front === null && state.flow.phase === 'idle' && !state.toast && newPlaces(state).length > 0;
  useEffect(() => { if (tell) notePlaces(); }, [tell]);
  return null;
}
