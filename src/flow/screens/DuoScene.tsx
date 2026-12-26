// ─────────────────────────────────────────────────────────────
// TWO PEOPLE AT A PLACE: the player and someone else, drawn by the scene
// engine with its people about. Hangouts and dates (HangoutScene) and going
// out (OutingCard, ADR-089) both use it. The beats (data/hangoutStaging.ts)
// play once from the moment they arrive.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useGameState } from '../../app/useGameState';
import type { RigCharacter } from '../../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { stageAt, type StageBeat } from '../../data/hangoutStaging';
import { findPerson, personCharacter } from '../../data/people';
import { SceneView, type ActorSpec } from '../../world/SceneView';
import { lightFor, useSceneApi, type PlaceSpec } from '../../world/scene';

type Props = {
  who: string;
  /** The engine's place id. */
  scene: string;
  /** The day slot it happens in (its light). */
  slot: number;
  night?: boolean;
  /** Keep this list the same object between renders: a new one plays from its start. */
  beats: StageBeat[];
  apart: number;
  walkIn?: number;
  label: string;
  children?: ReactNode;
};

export function DuoScene({ who, scene, slot, night, beats, apart, walkIn, label, children }: Props) {
  const state = useGameState();
  const api = useSceneApi();
  // The time is kept with the beats it belongs to, so new beats start from their first at once.
  const [clock, setClock] = useState<{ of: StageBeat[]; t: number }>({ of: beats, t: 0 });
  useEffect(() => {
    const timers = beats.filter((b) => b.at > 0).map((b) => window.setTimeout(() => setClock({ of: beats, t: b.at }), b.at * 1000));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [beats]);
  const now = stageAt(beats, clock.of === beats ? clock.t : 0);
  const [pPose, pFace] = now.me, [tPose, tFace] = now.them, look = now.look;
  const me = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
  const person = findPerson(who);
  const them = useMemo(() => (person ? personCharacter(person) : undefined), [person]);
  const place: PlaceSpec = useMemo(() => ({ kind: 'location', id: scene, light: night ? 3 : lightFor(api, { kind: 'location', id: scene }, slot), crowd: true }), [api, scene, slot, night]);
  const actors: ActorSpec[] = useMemo(() => [
    { key: 'me', character: me, mode: { kind: 'pose', pose: pPose, expression: pFace }, dir: 1, offset: -apart, look },
    ...(them ? [{ key: 'them', character: them, mode: { kind: 'pose' as const, pose: tPose, expression: tFace }, dir: -1 as const, offset: apart, look, ...(walkIn ? { enter: apart + walkIn } : {}) }] : []),
  ], [me, them, pPose, pFace, tPose, tFace, apart, walkIn, look]);
  return <SceneView place={place} actors={actors} motion fit="fill" label={label}>{children}</SceneView>;
}
