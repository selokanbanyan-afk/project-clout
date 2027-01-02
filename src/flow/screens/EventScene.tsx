// ─────────────────────────────────────────────────────────────
// EVENT SCENE (v0.8, Dec 21): the top of an event card. The place it
// happens, drawn by the scene engine at the slot's light; you; and
// the people in it. They walk in and react (the opening); after a
// choice, the choice's beats play (you film, sign, dance, shrug; they
// cheer or storm off). Where, who and what they do all come from
// data/eventStaging.ts. It plays in full on every motion setting (ADR-082).
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useState } from 'react';
import { useGameState } from '../../app/useGameState';
import MOTION from '../../assets/ui/motion.json';
import type { RigCharacter } from '../../character/characterAssets';
import { storyCharacter } from '../../character/PersonPic';
import { kitWardrobe, rigCharacter } from '../../data/character';
import type { GameEvent } from '../../data/events';
import { EVENT_SPACING, EVENT_STAGING, EVENT_ZOOM, JOB_SCENE, castOf, choiceBeats, extraFor, openingBeats, type CastKind } from '../../data/eventStaging';
import { stageAt, type StageBeat } from '../../data/hangoutStaging';
import { findHome } from '../../data/homes';
import { PEOPLE, STORY_CAST, findPerson, personCharacter } from '../../data/people';
import { locationScene } from '../../data/sceneMap';
import { jobGrade } from '../../data/jobGrades';
import { getTier } from '../../game/selectors';
import { bestFriendPerson, rivalPerson, storyPerson } from '../../game/social';
import type { GameState } from '../../game/types';
import { SceneView, type ActorSpec } from '../../world/SceneView';
import { useSceneApi, type PlaceSpec, type SceneTime } from '../../world/scene';
import { englishOf } from '../../text/language';
import { homePlace } from '../../world/StudioScene';
import { TWINS } from '../../data/van';
import './EventScene.css';

/** Yin and Yang, drawn as the cats they are (ADR-119). */
const TWIN_CATS = [{ species: 'cat', coat: TWINS.yin.coat }, { species: 'cat', coat: TWINS.yang.coat }];

type Beat = StageBeat & { leave?: boolean };
type Props = { event: GameEvent; chosen: number | null; variant?: 'good' | 'bad' | 'unique'; label: string };

/** Where the card happens: its own place, the job's, home for anything online, else where the post (or you) last were. */
function placeOf(state: GameState, event: GameEvent, kind: CastKind): string {
  const own = (EVENT_STAGING[event.id] ?? event.stage)?.place;
  if (own) return own;
  if (event.with === 'twins' || event.with === 'pet') return 'home';
  if (event.job) { const at = jobGrade(event.job, getTier(state.player))?.scene ?? JOB_SCENE[event.job]; if (at) return at; }
  if (kind === 'online') return 'home';
  const mine = state.flaunt.feed.filter((p) => p.author === 'player' && p.shot);
  const post = (event.content ? mine.find((p) => p.actionId === event.content) : undefined) ?? mine.find((p) => p.day === state.player.day);
  if (!post?.shot) return 'home';
  return post.shot.at === 'home' ? 'home' : locationScene(post.shot.at as Parameters<typeof locationScene>[0]);
}

/** The people in the card: known people as themselves, anyone else a plain look of their own. */
function castCharacters(state: GameState, event: GameEvent, count: number): RigCharacter[] {
  const out: RigCharacter[] = [];
  const about = storyPerson(state, event.with);
  const known = about ? findPerson(about) : /\{rival/i.test(event.cast) ? rivalPerson(state)
    : /best friend/i.test(englishOf(event.cast)) ? bestFriendPerson(state)
    : PEOPLE.find((p) => p.account?.handle && event.cast.includes(p.account.handle));
  if (known) out.push(personCharacter(known) as RigCharacter);
  // ADR-121: Royale, who has no account of their own among the people.
  const star = STORY_CAST.some((p) => p.id === event.with) && storyCharacter(event.with!);
  if (star) out.push(star as RigCharacter);
  // The partner's second person is Brian (ADR-119).
  if (event.with === 'partner' && count > 1) out.push(personCharacter(bestFriendPerson(state)) as RigCharacter);
  for (let i = out.length; i < count; i++) {
    const extra = extraFor(event.id, event.cast, i, event.stage);
    out.push(rigCharacter(extra.look, extra.wear) as RigCharacter);
  }
  return out;
}

export function EventScene({ event, chosen, variant, label }: Props) {
  const state = useGameState();
  const api = useSceneApi();
  const { kind, count } = castOf(event);
  const where = placeOf(state, event, kind);
  // Job and post cards follow the action that just used the slot; anything else is now.
  const slot = Math.min(3, Math.max(0, state.day.slotIndex - (event.job || event.content ? 1 : 0))) as SceneTime;
  const homeId = state.owned.homeId;
  const place: PlaceSpec = useMemo(() => where === 'home'
    ? (event.with === 'pet' ? { ...homePlace(api, state, findHome(homeId), slot), pets: state.owned.pets.slice(0, 1), visitors: true } as PlaceSpec
      : event.with === 'twins' ? { ...homePlace(api, state, findHome(homeId), slot), pets: TWIN_CATS, visitors: true } as PlaceSpec : homePlace(api, state, findHome(homeId), slot))
    : { kind: 'location', id: where, light: slot, crowd: kind !== 'person' },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [api, where, slot, homeId, kind, event.with, state.owned.pets]);

  // v0.9: the card rises in first (--motion-flow) and the place fades up once the engine has drawn it
  // (motion-flow.css); the opening's beats count from the end of the card's entrance, so they aren't
  // over before the card can be seen. ADR-082: it plays in full whatever the motion setting or the device.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => setReady(true), MOTION.transitions_v09.flow_ms);
    return () => window.clearTimeout(timer);
  }, [ready]);

  const beats: Beat[] = useMemo(() => chosen === null ? openingBeats(event, kind) : choiceBeats(event, chosen, variant, kind), [event, chosen, variant, kind]);
  const [clock, setClock] = useState<{ of: Beat[]; t: number }>({ of: beats, t: 0 });
  useEffect(() => {
    if (!ready) return;
    const timers = beats.filter((b) => b.at > 0).map((b) => window.setTimeout(() => setClock({ of: beats, t: b.at }), b.at * 1000));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [beats, ready]);
  const t = clock.of === beats ? clock.t : 0;
  const now = stageAt(beats, t);
  const gone = beats.some((b) => b.leave && b.at <= t);

  const me = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
  const people = useMemo(() => (kind === 'person' ? castCharacters(state, event, count) : []),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [event.id, kind, count, state.look.body]);

  const { apart, second, walkIn } = EVENT_SPACING;
  const alone = people.length === 0;
  const actors: ActorSpec[] = useMemo(() => [
    { key: 'me', character: me, mode: { kind: 'pose', pose: now.me[0], expression: now.me[1] }, dir: 1, offset: alone ? 0 : -apart, look: now.look },
    ...people.map((character, i): ActorSpec => {
      const spot = apart + i * second;
      return {
        key: `them${i}`, character, dir: -1, look: now.look, walk: true,
        mode: { kind: 'pose', pose: now.them[0], expression: now.them[1] },
        // They come in from the right, and walk back out that way when they leave.
        offset: gone ? spot + 260 : spot,
        enter: spot + walkIn + i * 24,
      };
    }),
  ], [me, people, now, gone, alone, apart, second, walkIn]);

  return (
    <div className={`escene escene--${kind}`}>
      <SceneView place={place} actors={actors} motion fit="fill" zoom={{ ...EVENT_ZOOM, dx: alone ? 0 : apart + (people.length - 1) * second / 2 }} label={label}>
        <span className="escene__cast">{label}</span>
      </SceneView>
    </div>
  );
}
