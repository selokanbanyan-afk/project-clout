// ─────────────────────────────────────────────────────────────
// STUDIO (v0.6, ADR-027; the home scene since M12-2, ADR-039): the
// Studio window is the player's home, drawn and animated by the Neon
// Editorial scene engine (world/SceneView): the home of the current
// home tier, in day light until the Evening, with the furniture the
// player has placed (pieces with no art are left blank) and their pets.
//
// - The character walks around the room on its own, glances and takes
//   idle poses; a click on the floor walks it there. It uses the phone
//   while Action is open.
// - While the post composer is open the window becomes the post's
//   preview: the location's scene (or the home), the chosen pose and
//   face.
// - Clicking the character opens Style. Home and Equipment are
//   labelled shortcuts in the corner.
// - The scene doesn't open panels itself: it reports what was clicked
//   and App decides (Bible 4.7).
// ─────────────────────────────────────────────────────────────

import { lockLine, partLock } from '../game/features';
import { Icon } from '../components/Icon';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { EQUIPMENT_LINES } from '../data/equipment';
import { homeDrawing, type HomeDef } from '../data/homes';
import { poseName } from '../data/look';
import { equipmentInRoom, locationScene } from '../data/sceneMap';
import { homeLookOf } from '../game/home';
import { findFurniture } from '../data/furniture';
import { activeStudioSet } from '../game/performance';
import type { GameState } from '../game/types';
import type { Activity } from '../character/CharacterView';
import type { RigCharacter } from '../character/characterAssets';
import type { StudioPreview } from '../app/studioPreview';
import { VideoPlayer } from './VideoPlayer';
import { useUiSettings } from '../app/uiSettings';
import { kitWardrobe, rigCharacter } from '../data/character';
import { ReputationSign } from '../components/ReputationSign';
import { SceneView, type ActorSpec } from './SceneView';
import { PhoneLikes } from './PhoneLikes';
import { homeFurniture, lightFor, useSceneApi, type PlaceSpec, type SceneApi } from './scene';
import { tx } from '../text/language';

export type StudioTarget = { kind: 'character' } | { kind: 'equipment' } | { kind: 'reputation' } | { kind: 'slot'; slot: string } | { kind: 'pet' };

type StudioSceneProps = {
  state: GameState;
  home: HomeDef;
  onSelect: (target: StudioTarget) => void;
  /** What the character is doing: idle (walking about) by default, on the phone while Action is open. */
  activity?: Activity;
  /** While the post composer is open: the post's location and the character's pose and face. */
  preview?: StudioPreview | null;
  /** ADR-115: a full screen is opening over the Studio: it stops moving at once. */
  covered?: boolean;
  /** ADR-115: what else sits in the Studio's corner (the phone's Today button). */
  children?: ReactNode;
};

/** The engine piece that draws a placed item (v0.8: every placeable piece names one). */
export function scenePiece(id: string): string | undefined {
  return findFurniture(id)?.piece;
}

/**
 * The scene for the player's home, or for a location. `shooting`: the player is making content there (the
 * composer's preview), so their camera goes with them: the same piece that hangs in the screen's corner at home
 * (v0.8, lead's playtest note). Stores and hangouts leave it out; post pictures never show it (the camera takes them).
 */
export function usePlace(state: GameState, home: HomeDef, location?: string, shooting = false, withPet = false): PlaceSpec {
  const api = useSceneApi();
  const slot = state.day.slotIndex;
  const placedKey = JSON.stringify([state.owned.placed, state.owned.pets, state.owned.homeLook?.[state.owned.homeId], state.owned.equipment]);
  return useMemo(() => {
    if (location && location !== 'home') {
      const camera = shooting ? equipmentInRoom(state.owned.equipment).camera?.v : undefined;
      return { kind: 'location', id: location, light: lightFor(api, { kind: 'location', id: location }, slot), crowd: true, ...(camera ? { camera } : {}) };
    }
    const at = homePlace(api, state, home, slot);
    return withPet && at.kind === 'home' ? { ...at, pets: state.owned.pets.slice(0, 1), visitors: true } : at;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, location, slot, home.tier, placedKey, shooting, withPet]);
}

/** The player's home as a scene in a day slot: its furniture, pets and window. */
export function homePlace(api: SceneApi | null, state: GameState, home: HomeDef, slot: number): PlaceSpec {
  const drawing = homeDrawing(home.tier); // tiers 1 and 2 swapped drawings (Dec 18)
  return {
    kind: 'home', home: drawing, light: lightFor(api, { kind: 'home' }, slot),
    // Preview 17: the equipment stands in the room too (the camera in the screen's corner).
    furniture: { ...homeFurniture(state.owned.placed, scenePiece), ...equipmentInRoom(state.owned.equipment) },
    pets: state.owned.pets.slice(0, home.petSlots),
    // The home's own look (Home › Customise, ADR-053): its window shows its own outlook unless one is chosen.
    look: homeLookOf(state),
  };
}

export function StudioScene({ state, home, onSelect, activity = { kind: 'idle' }, preview = null, covered = false, children }: StudioSceneProps) {
  const { owned } = state;
  const set = activeStudioSet(state);
  const gearShut = partLock(state, 'equipment'); // ADR-106
  const firstSlot = home.slots[0];
  const gear = `${EQUIPMENT_LINES.map((line) => `${line.name}: ${line.tiers[owned.equipment[line.id]]?.name}`).join('\n')}${set ? `\n${tx('Studio set', 'Set studio')}: ${set.name}` : ''}`;
  const motion = useUiSettings().motion !== 'off';
  const place = usePlace(state, home, preview ? locationScene(preview.location) : undefined, Boolean(preview), preview?.withPet);
  const character = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter,
    [state.look, state.wardrobe.equipped]);
  const actors: ActorSpec[] = useMemo(() => [{
    key: 'me',
    character,
    mode: preview ? { kind: 'pose', pose: preview.pose, expression: preview.expression }
      : activity.kind === 'phone' ? { kind: 'phone' }
      : activity.kind === 'pose' ? { kind: 'pose', pose: activity.pose, expression: activity.expression }
      : { kind: 'wander' },
  }], [character, preview, activity]);

  const flash = useShutterFlash(state);

  return (
    <main className="stage win" aria-label={preview ? `${tx('Post preview', 'Pratinjau post')} · ${preview.label}` : `Studio · ${home.name}`}>
      <div className={`wb set set--scene ${preview ? 'set--preview' : ''}`}>
        <SceneView place={place} actors={actors} motion={motion} fit="height" walkOnClick={!preview} covered={covered}
          label={preview ? `${preview.label}: ${tx('your character', 'karaktermu')}, ${poseName(preview.pose)}` : `${home.name}: ${tx('your character walking around', 'karaktermu berjalan-jalan')}`}
          onActorClick={() => onSelect({ kind: 'character' })}>
          <span className="set__where">{preview ? preview.label : home.name}</span>
          {!preview && children}
          {!preview && <PhoneLikes state={state} />}
          {!preview && <ReputationSign band={state.player.reputationBand} onClick={() => onSelect({ kind: 'reputation' })} />}
        </SceneView>
        {/* v0.8: composing a video, the Studio plays it (its place, its clip). */}
        {preview?.video && <VideoPlayer post={preview.video} running={motion} className="set__video" />}
        <div className="set__links" hidden={Boolean(preview)}>
          <button type="button" className="slink" data-tut="studio.character" onClick={() => onSelect({ kind: 'character' })}>{tx('Style', 'Gaya')}</button>
          {firstSlot && <button type="button" className="slink" onClick={() => onSelect({ kind: 'slot', slot: firstSlot.id })}>{tx('Home', 'Rumah')}</button>}
          <button type="button" className={`slink ${gearShut ? 'is-shut-link' : ''}`} title={gearShut ? lockLine(gearShut) : gear} onClick={() => onSelect({ kind: 'equipment' })}>{gearShut && <Icon name="lock" size={16} />}{tx('Equipment', 'Peralatan')}</button>
        </div>
        {flash > 0 && <i key={flash} className="flash-shot" aria-hidden="true" />}
      </div>
    </main>
  );
}

/**
 * v0.9: CREATE in the composer (a post made by hand) → a quick camera flash over the Studio as the
 * mini-game card comes up. Returns a number that changes for each flash (0 = none yet). The flash is
 * CSS only (motion-flow.css): Reduced and Off never show it, and nothing waits for it.
 */
function useShutterFlash(state: GameState): number {
  const [n, setN] = useState(0);
  const was = useRef(state.flow.phase);
  const flow = state.flow;
  useEffect(() => {
    if (flow.phase === 'minigame' && was.current === 'idle' && flow.options && !flow.started) setN((k) => k + 1);
    was.current = flow.phase;
  }, [flow]);
  useEffect(() => {
    if (!n) return;
    const t = window.setTimeout(() => setN(0), 400);
    return () => window.clearTimeout(t);
  }, [n]);
  return n;
}
