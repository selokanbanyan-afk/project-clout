// ─────────────────────────────────────────────────────────────
// COMPOSER PREVIEW SCENE (M12-2): the post's place with the player in
// the chosen pose and face, for phones and tablets in portrait, where
// the composer covers the Studio (decision B10). Same scene as the
// Studio's preview on wide screens.
// ─────────────────────────────────────────────────────────────

import { useMemo } from 'react';
import { useGameState } from '../app/useGameState';
import { useUiSettings } from '../app/uiSettings';
import type { RigCharacter } from '../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../data/character';
import { findHome } from '../data/homes';
import type { LocationId } from '../data/locations';
import { locationScene } from '../data/sceneMap';
import { SceneView, type ActorSpec } from './SceneView';
import { usePlace } from './StudioScene';

export function ComposerScene({ location, label, pose, expression }: { location: LocationId; label: string; pose: string; expression: string }) {
  const state = useGameState();
  const place = usePlace(state, findHome(state.owned.homeId), locationScene(location));
  const motion = useUiSettings().motion !== 'off';
  const character = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
  const actors: ActorSpec[] = useMemo(() => [{ key: 'me', character, mode: { kind: 'pose', pose, expression } }], [character, pose, expression]);
  return <SceneView place={place} actors={actors} motion={motion} label={label} fit="height" />;
}
