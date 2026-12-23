// ─────────────────────────────────────────────────────────────
// HANGOUT SCENE (M11 S4; the spot's own scene since M12-2): the result
// of a hangout or a date: the player and the other person at the spot,
// drawn by the scene engine with its people about. A date with the
// partner ends with a choice: Kiss, Hug or Say goodnight. Kissing is
// the most the game shows: both characters' kiss face, close together,
// a heart, and a fade. (Two-person hug and kiss poses are on the
// missing-assets list.)
// v0.9 (ADR-080): halfway through, they do or say something and the
// player picks one of three reactions (data/hangoutMoments.ts).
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
import { PersonPic } from '../../character/PersonPic';
import { Stat } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { BOND_LEVELS } from '../../config/socialConfig';
import { LANDING_STAGE, LOW_LOVE_STAGE, REACTIONS, findMoment, landing } from '../../data/hangoutMoments';
import type { RigCharacter } from '../../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { findCreator } from '../../data/creators';
import { findSpot } from '../../data/hangouts';
import { HANGOUT_STAGING, SPOT_HOLD, stageAt, type HangoutMoment, type StageBeat } from '../../data/hangoutStaging';
import { findPerson, personCharacter } from '../../data/people';
import { chooseDateEnding, reactToMoment } from '../../game/hangouts';
import { bondLevel } from '../../game/social';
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
  const event = findMoment(scene.moment);
  const picked = event && scene.pick !== undefined ? event.choices[scene.pick] : undefined;
  const beats: StageBeat[] = useMemo(() => {
    // v0.9: the moment. They say their line after the hellos; once the player reacts, both do.
    if (event && picked) {
      const how = landing(event, picked.react);
      return [
        { at: 0, me: ['stand', 'happy'], them: event.them, look: true },
        { at: 0.2, me: REACTIONS[picked.react].me },
        { at: 0.9, them: how === 'love' && event.low ? LOW_LOVE_STAGE : LANDING_STAGE[how] },
      ];
    }
    if (event) return [...stage.beats, { at: stage.beats[stage.beats.length - 1].at, them: event.them, me: ['weight_shift', event.low ? 'calm' : 'happy'], look: true }];
    const hold = moment === 'hangout' ? SPOT_HOLD[scene.spot] : undefined;
    return hold ? [...stage.beats, { at: stage.beats[stage.beats.length - 1].at, them: hold }] : stage.beats;
  }, [stage, moment, scene.spot, event, picked]);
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
    <div className="hbox">
      <div className={`hscene hscene--${moment}`}>
        <SceneView place={place} actors={actors} motion={motion} fit="height" label={`${spot?.name ?? 'Hangout'}: you and ${who}`}>
          {scene.ending === 'kiss' && <span className="hscene__heart" aria-hidden="true">♥</span>}
        </SceneView>
      </div>
      {event && (
        <div className="hmoment" aria-live="polite">
          <p key={scene.pick ?? 'say'} className="hmoment__line"><PersonPic id={scene.with} /><q>{picked ? picked.reply : event.say}</q></p>
          {!picked && (
            <div className="hmoment__picks" role="group" aria-label="How you react">
              {event.choices.map((choice, i) => (
                <button key={choice.react} type="button" className="hmoment__pick" onClick={() => reactToMoment(i)}>
                  <Icon name={REACTIONS[choice.react].icon} size={32} />
                  <strong>{REACTIONS[choice.react].name}</strong>
                  <span>{choice.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {scene.endings && !scene.ending && (
        <div className="hscene__endings" role="group" aria-label="How the date ends">
          <button type="button" className="btn btn--primary" onClick={() => chooseDateEnding('kiss')}>Kiss</button>
          <button type="button" className="btn" onClick={() => chooseDateEnding('hug')}>Hug</button>
          <button type="button" className="btn" onClick={() => chooseDateEnding('goodnight')}>Say goodnight</button>
        </div>
      )}
    </div>
  );
}

/** Whether the scene still waits for the player: a reaction, or a date's ending. */
export const hangoutWaits = (scene: Scene): boolean => Boolean((scene.endings && !scene.ending) || (findMoment(scene.moment) && scene.pick === undefined));

/** What the hangout did for the two of you: the points, the level and how far to the next one. */
export function HangoutBond({ scene }: { scene: Scene }) {
  if (scene.bondFrom === undefined || scene.bondTo === undefined) return null;
  const { bondFrom: from, bondTo: to } = scene;
  const change = Math.round((to - from) * 10) / 10;
  const at = BOND_LEVELS.findIndex((l) => to >= l.min);
  const min = BOND_LEVELS[at].min, next = at > 0 ? BOND_LEVELS[at - 1] : undefined;
  const share = (n: number) => Math.max(0, Math.min(100, ((n - min) / ((next?.min ?? 100) - min)) * 100));
  const up = bondLevel(from) !== bondLevel(to) && to > from;
  return (
    <div className={`hbond ${up ? 'is-up' : ''}`} title={next ? `${next.name} at ${next.min}` : 'As close as it gets'}>
      <Stat icon="bond" value={change > 0 ? `+${change}` : change < 0 ? `−${-change}` : '0'} label="Bond" tone={change < 0 ? 'bad' : change > 0 ? 'good' : 'muted'} size="big" />
      <span className="hbond__meter" role="meter" aria-label="Bond" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={Math.round(to)}><i style={{ width: `${share(to)}%` }} /></span>
      <strong>{BOND_LEVELS[at].name}{up && '!'}</strong>
    </div>
  );
}

/** The result card's title for a hangout. */
export function hangoutTitle(scene: Scene): string {
  const who = findCreator(scene.with)?.handle ?? scene.with;
  return `${scene.date ? 'Date' : findSpot(scene.spot)?.name ?? 'Hangout'} with ${who}`;
}
