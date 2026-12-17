// ─────────────────────────────────────────────────────────────
// PLACE SCENE (M12-3): a moving place from the scene engine with
// the player in it, walking about. Used at the top of each Map
// store (data/sceneMap.ts STORE_SCENE). Click the floor to walk,
// click a background person to hear them.
// ─────────────────────────────────────────────────────────────

import { useMemo } from 'react';
import { useGameState } from '../app/useGameState';
import { useUiSettings } from '../app/uiSettings';
import type { RigCharacter } from '../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../data/character';
import { findHome } from '../data/homes';
import { SceneView, type ActorSpec } from './SceneView';
import { usePlace } from './StudioScene';

export function PlaceScene({ place: id, label, className = '' }: { place: string; label: string; className?: string }) {
  const state = useGameState();
  const place = usePlace(state, findHome(state.owned.homeId), id);
  const motion = useUiSettings().motion !== 'off';
  const character = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
  const actors: ActorSpec[] = useMemo(() => [{ key: 'me', character, mode: { kind: 'wander' } }], [character]);
  return <SceneView place={place} actors={actors} motion={motion} label={label} walkOnClick className={className} />;
}
