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
import type { FeedPost } from '../data/feed';
import type { LocationId } from '../data/locations';
import { locationScene } from '../data/sceneMap';
import { SceneView, type ActorSpec } from './SceneView';
import { usePlace } from './StudioScene';
import { VideoPlayer } from './VideoPlayer';

export function ComposerScene({ location, label, pose, expression, video, withPet = false }: { location: LocationId; label: string; pose: string; expression: string; video?: FeedPost; withPet?: boolean }) {
  const state = useGameState();
  const place = usePlace(state, findHome(state.owned.homeId), locationScene(location), true, withPet);
  const motion = useUiSettings().motion !== 'off';
  const character = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
  const actors: ActorSpec[] = useMemo(() => [{ key: 'me', character, mode: { kind: 'pose', pose, expression } }], [character, pose, expression]);
  // v0.8: a video plays its clip instead (world/VideoPlayer.tsx).
  if (video) return <span className="composer__video"><VideoPlayer post={video} running={motion} /></span>;
  return <SceneView place={place} actors={actors} motion={motion} label={label} fit="fill" />;
}
