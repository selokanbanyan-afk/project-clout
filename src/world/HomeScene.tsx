// ─────────────────────────────────────────────────────────────
// HOME SCENE (M12-3): the player's home with its placed furniture
// and pets, the character walking about. Used by Home › Furnish so
// a piece drops in the moment it's placed.
// ─────────────────────────────────────────────────────────────

import { useMemo } from 'react';
import { useGameState } from '../app/useGameState';
import { useUiSettings } from '../app/uiSettings';
import type { RigCharacter } from '../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../data/character';
import type { HomeDef } from '../data/homes';
import type { GameState } from '../game/types';
import { SceneView, type ActorSpec } from './SceneView';
import { usePlace } from './StudioScene';
import { tx } from '../text/language';

export function HomeScene({ home, className = '', placed }: { home: HomeDef; className?: string; /** Furniture being tried (ADR-082): drawn instead of what is really placed. */ placed?: GameState['owned']['placed'] }) {
  const state = useGameState();
  const shown = useMemo(() => (placed ? { ...state, owned: { ...state.owned, placed } } : state), [state, placed]);
  const place = usePlace(shown, home);
  const motion = useUiSettings().motion !== 'off';
  const character = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
  const actors: ActorSpec[] = useMemo(() => [{ key: 'me', character, mode: { kind: 'wander' } }], [character]);
  return <SceneView place={place} actors={actors} motion={motion} label={`${home.name}, ${tx('furnished', 'dengan perabot')}`} fit="fill" walkOnClick className={className} />;
}
