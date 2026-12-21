// ─────────────────────────────────────────────────────────────
// HANGOUT SCENE (M11 S4; the spot's own scene since M12-2): the result
// of a hangout or a date: the player and the other person at the spot,
// drawn by the scene engine with its people about. A date with the
// partner ends with a choice: Kiss, Hug or Say goodnight. Kissing is
// the most the game shows: both characters' kiss face, close together,
// a heart, and a fade. (Two-person hug and kiss poses are on the
// missing-assets list.)
// Playtest fix (Dec 21): they stood almost on top of each other (26 px
// from the spot each, a character is ~40 wide). The spacing and a few
// small beats (wave, wave back, settle; lean in; kiss face) now come
// from data/hangoutStaging.ts: the other person walks in from their side,
// and the two glance at each other while they talk. Background motion
// Off shows the last beat, with no walking.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { useUiSettings } from '../../app/uiSettings';
import type { RigCharacter } from '../../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { findCreator } from '../../data/creators';
import { findSpot } from '../../data/hangouts';
import { HANGOUT_STAGING, SPOT_HOLD, stageAt, type HangoutMoment, type StageBeat } from '../../data/hangoutStaging';
import { findPerson, personCharacter } from '../../data/people';
import { chooseDateEnding } from '../../game/hangouts';
import type { ActionResult } from '../../game/types';
import { SceneView, type ActorSpec } from '../../world/SceneView';
import { lightFor, useSceneApi, type PlaceSpec } from '../../world/scene';
import './HangoutScene.css';

type Scene = NonNullable<ActionResult['hangout']>;

export function HangoutScene({ scene }: { scene: Scene }) {
  const state = useGameState();
  const api = useSceneApi();
  const spot = findSpot(scene.spot);
  const motion = useUiSettings().motion !== 'off';
  const moment = (scene.ending ?? (scene.date ? 'date' : 'hangout')) as HangoutMoment;
  const stage = HANGOUT_STAGING[moment] ?? HANGOUT_STAGING.hangout;
  // A plain hangout ends on the spot's own pose for them (a coffee at the café, dancing on a night out).
  const beats: StageBeat[] = useMemo(() => {
    const hold = moment === 'hangout' ? SPOT_HOLD[scene.spot] : undefined;
    return hold ? [...stage.beats, { at: stage.beats[stage.beats.length - 1].at, them: hold }] : stage.beats;
  }, [stage, moment, scene.spot]);
  // The beats play once from the moment the scene shows (again when the date's ending is picked).
  // (The time is kept with the beats it belongs to, so a new ending starts from its first beat at once.)
  const [clock, setClock] = useState<{ of: StageBeat[]; t: number }>({ of: beats, t: 0 });
  useEffect(() => {
    if (!motion) return;
    const timers = beats.filter((b) => b.at > 0).map((b) => window.setTimeout(() => setClock({ of: beats, t: b.at }), b.at * 1000));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [beats, motion]);
  const now = stageAt(beats, !motion ? Infinity : clock.of === beats ? clock.t : 0);
  const [pPose, pFace] = now.me, [tPose, tFace] = now.them, look = now.look;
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
    { key: 'me', character: me, mode: { kind: 'pose', pose: pPose, expression: pFace }, dir: 1, offset: -stage.apart, look },
    ...(them ? [{ key: 'them', character: them, mode: { kind: 'pose' as const, pose: tPose, expression: tFace }, dir: -1 as const, offset: stage.apart, look, ...(stage.walkIn ? { enter: stage.apart + stage.walkIn } : {}) }] : []),
  ], [me, them, pPose, pFace, tPose, tFace, stage.apart, stage.walkIn, look]);
  const who = findCreator(scene.with)?.handle ?? scene.with;
  return (
    <>
      <div className={`hscene hscene--${moment}`}>
        <SceneView place={place} actors={actors} motion={motion} fit="height" label={`${spot?.name ?? 'Hangout'}: you and ${who}`}>
          {scene.ending === 'kiss' && <span className="hscene__heart" aria-hidden="true">♥</span>}
        </SceneView>
      </div>
      {scene.endings && !scene.ending && (
        <div className="hscene__endings" role="group" aria-label="How the date ends">
          <button type="button" className="btn btn--primary" onClick={() => chooseDateEnding('kiss')}>Kiss</button>
          <button type="button" className="btn" onClick={() => chooseDateEnding('hug')}>Hug</button>
          <button type="button" className="btn" onClick={() => chooseDateEnding('goodnight')}>Say goodnight</button>
        </div>
      )}
    </>
  );
}

/** The result card's title for a hangout. */
export function hangoutTitle(scene: Scene): string {
  const who = findCreator(scene.with)?.handle ?? scene.with;
  return `${scene.date ? 'Date' : findSpot(scene.spot)?.name ?? 'Hangout'} with ${who}`;
}
