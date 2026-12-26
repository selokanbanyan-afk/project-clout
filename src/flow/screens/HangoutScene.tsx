// ─────────────────────────────────────────────────────────────
// HANGOUT SCENE (M11 S4; the spot's own scene since M12-2): the result
// of a hangout or a date: the player and the other person at the spot,
// drawn by the scene engine with its people about. A date with the
// partner ends with a choice: Kiss, Hug or Say goodnight. Kissing is
// the most the game shows: both characters' kiss face, close together,
// a heart, and a fade. (Two-person hug and kiss poses are on the
// missing-assets list.)
// ─────────────────────────────────────────────────────────────

import { useMemo } from 'react';
import { useGameState } from '../../app/useGameState';
import { useUiSettings } from '../../app/uiSettings';
import type { RigCharacter } from '../../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { findCreator } from '../../data/creators';
import { findSpot } from '../../data/hangouts';
import { findPerson, personCharacter } from '../../data/people';
import { chooseDateEnding } from '../../game/hangouts';
import type { ActionResult } from '../../game/types';
import { SceneView, type ActorSpec } from '../../world/SceneView';
import { lightFor, useSceneApi, type PlaceSpec } from '../../world/scene';
import './HangoutScene.css';
import { tx } from '../../text/language';

type Scene = NonNullable<ActionResult['hangout']>;

/** Poses and faces for each moment: [player pose, player face, their pose, their face] (game pose ids). */
const MOMENTS: Record<string, [string, string, string, string]> = {
  hangout: ['wave', 'happy', 'peace', 'delighted'],
  date: ['hand_on_neck', 'happy', 'lean', 'smug'],
  kiss: ['stand', 'kiss', 'stand', 'kiss'],
  hug: ['heart_hands', 'delighted', 'heart_hands', 'delighted'],
  goodnight: ['wave', 'calm', 'wave', 'calm'],
};
/** How far apart they stand (scene px from the spot's point): close for a kiss or a hug. */
const APART: Record<string, number> = { hangout: 26, date: 22, kiss: 9, hug: 13, goodnight: 26 };

export function HangoutScene({ scene }: { scene: Scene }) {
  const state = useGameState();
  const api = useSceneApi();
  const spot = findSpot(scene.spot);
  const motion = useUiSettings().motion !== 'off';
  const moment = scene.ending ?? (scene.date ? 'date' : 'hangout');
  const [pPose, pFace, tPose, tFace] = MOMENTS[moment];
  const me = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
  const person = findPerson(scene.with);
  const them = person ? personCharacter(person) : undefined;
  const place: PlaceSpec = useMemo(() => {
    const id = spot?.scene ?? 'park';
    // The slot the hangout happened in (v0.8): by the time the result shows, the day has moved on.
    const slot = scene.slot ?? Math.max(0, state.day.slotIndex - 1);
    return { kind: 'location', id, light: spot?.night ? 3 : lightFor(api, { kind: 'location', id }, slot), crowd: true };
  }, [api, spot, scene.slot, state.day.slotIndex]);
  const actors: ActorSpec[] = useMemo(() => [
    { key: 'me', character: me, mode: { kind: 'pose', pose: pPose, expression: pFace }, dir: 1, offset: -APART[moment] },
    ...(them ? [{ key: 'them', character: them, mode: { kind: 'pose' as const, pose: tPose, expression: tFace }, dir: -1 as const, offset: APART[moment] }] : []),
  ], [me, them, pPose, pFace, tPose, tFace, moment]);
  const who = findCreator(scene.with)?.handle ?? scene.with;
  return (
    <>
      <div className={`hscene hscene--${moment}`}>
        <SceneView place={place} actors={actors} motion={motion} fit="height" label={`${spot?.name ?? tx('Hangout', 'Nongkrong')}: ${tx('you and', 'kamu dan')} ${who}`}>
          {scene.ending === 'kiss' && <span className="hscene__heart" aria-hidden="true">♥</span>}
        </SceneView>
      </div>
      {scene.endings && !scene.ending && (
        <div className="hscene__endings" role="group" aria-label={tx('How the date ends', 'Akhir kencan')}>
          <button type="button" className="btn btn--primary" onClick={() => chooseDateEnding('kiss')}>{tx('Kiss', 'Cium')}</button>
          <button type="button" className="btn" onClick={() => chooseDateEnding('hug')}>{tx('Hug', 'Peluk')}</button>
          <button type="button" className="btn" onClick={() => chooseDateEnding('goodnight')}>{tx('Say goodnight', 'Ucapkan selamat malam')}</button>
        </div>
      )}
    </>
  );
}

/** The result card's title for a hangout. */
export function hangoutTitle(scene: Scene): string {
  const who = findCreator(scene.with)?.handle ?? scene.with;
  return `${scene.date ? tx('Date', 'Kencan') : findSpot(scene.spot)?.name ?? tx('Hangout', 'Nongkrong')} ${tx('with', 'bareng')} ${who}`;
}
