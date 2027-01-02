// ─────────────────────────────────────────────────────────────
// POST PICTURE (v0.8, M13-4): the picture on a post, captured from
// the scene engine (world/capture.ts): the place, its light, and the
// author in the post's pose, face and outfit. Used by Flaunt (feed,
// profiles, the post itself) and the result screen.
//
// - The player's posts: where the composer said (post.shot; older
//   posts by the place's name), in the outfit worn then. At home, the
//   home as it is furnished now.
// - Other creators: a place from their niche's list (data/postScenes),
//   picked by the post so it never changes; at home, a home of their
//   size with its own furniture and pet.
// - The light follows the slot it was posted in.
// The picture fills its box (cropped around the subject). Until it is
// made, the box shows the theme's soft background.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useGameState } from '../app/useGameState';
import type { RigCharacter } from '../character/characterAssets';
import { DAY_SLOTS } from '../config/gameConfig';
import { findClothing, wearKey } from '../data/clothing';
import { kitWardrobe, rigCharacter } from '../data/character';
import { findCreator } from '../data/creators';
import type { FeedPost } from '../data/feed';
import { findHome, homeDrawing } from '../data/homes';
import { LOCATIONS, findLocation, type LocationId } from '../data/locations';
import { findPerson, personCharacter } from '../data/people';
import { CREATOR_HOME_STEPS, PLACE_TAG, SHOT_FACES, SHOT_POSES, creatorSpot } from '../data/postScenes';
import { locationScene } from '../data/sceneMap';
import { postPose } from '../data/look';
import { homeLookOf } from '../game/home';
import type { GameState } from '../game/types';
import { characterKey, pictureFor, wish, type Picture, type Shot } from './capture';
import { homeFurniture, lightFor, useSceneApi, type PlaceSpec, type SceneApi } from './scene';
import { scenePiece } from './StudioScene';

/** Half the distance between the player and a friend in a picture, in scene pixels. */
const FRIEND_GAP = 26;

function hash(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Where a post was shot (a data/locations.ts id), or null for posts with no picture (brands, news). */
export function postPlace(post: FeedPost): LocationId | null {
  if (post.kind === 'headline' || post.kind === 'work' || post.kind === 'offer' || post.kind === 'trend') return null;
  if (post.cinema) return null; // the story's posts: a still from the cold open, on the yacht
  if (post.author === 'player') {
    const at = (post.shot?.at ?? LOCATIONS.find((l) => l.name === post.location)?.id ?? 'home') as LocationId;
    return findLocation(at).id;
  }
  const person = findPerson(post.author);
  if (!person) return null;
  // Posts since v0.8 record their place; older ones pick it the same way, by the post.
  return (post.shot?.at as LocationId | undefined) ?? creatorSpot(findCreator(post.author)?.niche ?? '', post.id);
}

/** The tags a picture carries: the place's name and its hashtag. */
export function placeTags(at: LocationId | null): string[] {
  return at ? [`📍 ${findLocation(at).name}`, PLACE_TAG[at]] : [];
}

/**
 * Where the player is, as the engine draws it: their own home (furniture, pets, look) or a location, in the
 * light of the day slot (0 morning … 3 night). Also the mini-games' backgrounds (flow/minigames/PackageGame.tsx).
 */
export function playerPlace(state: GameState, at: LocationId, slot: number, api: SceneApi | null, homeTier?: number): PlaceSpec {
  if (at === 'home') {
    const home = findHome(state.owned.homeId);
    const tier = homeDrawing(homeTier ?? home.tier);
    return { kind: 'home', home: tier, light: lightFor(api, { kind: 'home' }, slot), furniture: homeFurniture(state.owned.placed, scenePiece), pets: state.owned.pets.slice(0, home.petSlots), look: homeLookOf(state) };
  }
  return { kind: 'location', id: locationScene(at), light: lightFor(api, { kind: 'location', id: locationScene(at) }, slot), crowd: false };
}

/** What the picture shows, and a key that changes whenever it would. */
export function shotFor(state: GameState, post: FeedPost, api: SceneApi | null): { key: string; shot: Shot } | null {
  const at = postPlace(post);
  if (!at) return null;
  const slot = Math.max(0, DAY_SLOTS.indexOf(post.slot as (typeof DAY_SLOTS)[number]));
  let character: RigCharacter, pose: string, expression: string, place: PlaceSpec, placeKey: string;
  if (post.author === 'player') {
    // Older posts didn't record the outfit: show what the player wears now.
    const equipped: Partial<Record<string, string>> = post.outfitIds?.length ? {} : { ...state.wardrobe.equipped };
    for (const id of post.outfitIds ?? []) { const item = findClothing(id); if (item) equipped[wearKey(item)] = id; }
    character = rigCharacter(state.look, kitWardrobe(equipped)) as RigCharacter;
    pose = postPose(post.rigPose);
    expression = post.expression ?? 'happy';
    place = playerPlace(state, at, slot, api, post.shot?.home);
    // ADR-122: the pet this photo is about sits next to them.
    const pet = post.withPet && state.owned.pets.find((p) => p.species === post.withPet);
    if (place.kind === 'home' && post.withPet) place = { ...place, pets: [pet || post.withPet], visitors: true };
    placeKey = JSON.stringify(place);
  } else {
    const person = findPerson(post.author)!;
    character = personCharacter(person) as RigCharacter;
    const h = hash(post.id);
    const poses = SHOT_POSES[post.kind] ?? SHOT_POSES.photo;
    pose = poses[(h >> 3) % poses.length];
    expression = SHOT_FACES[(h >> 7) % SHOT_FACES.length];
    if (at === 'home') {
      const followers = state.flaunt.creators[post.author]?.followers ?? 0;
      const tier = homeDrawing(Math.max(1, CREATOR_HOME_STEPS.filter((n) => followers >= n).length));
      // Their home as the engine furnishes it, with its own pet.
      const slots: { id: string; kind: string; v?: string; top?: string; pet?: { species: string } }[] = api?.PIECES.HOMES[tier][3] ?? [];
      const furniture = Object.fromEntries(slots.filter((s) => s.kind !== 'pet' && s.v && s.v !== 'none').map((s) => [s.id, { v: s.v!, ...(s.top ? { t: s.top } : {}) }]));
      const pets = slots.filter((s) => s.kind === 'pet' && s.pet).map((s) => s.pet!.species);
      place = { kind: 'home', home: tier, light: lightFor(api, { kind: 'home' }, slot), furniture, pets };
      placeKey = `npc-home|${tier}|${place.light}`;
    } else {
      place = { kind: 'location', id: locationScene(at), light: lightFor(api, { kind: 'location', id: locationScene(at) }, slot), crowd: false };
      placeKey = JSON.stringify(place);
    }
  }
  const dir: 1 | -1 = hash(post.id) % 3 === 0 ? -1 : 1;
  // ADR-087: a friend who came along after a hangout stands next to the player.
  const friend = post.withFriend ? findPerson(post.withFriend) : undefined;
  if (friend) {
    const them = personCharacter(friend) as RigCharacter;
    return {
      key: [post.id, placeKey, pose, expression, characterKey(character), friend.id].join('|'),
      shot: { place, actors: [{ character, pose, expression, dir: 1, x: -FRIEND_GAP }, { character: them, pose: SHOT_POSES.photo[hash(post.id) % SHOT_POSES.photo.length], expression: 'happy', dir: -1, x: FRIEND_GAP }] },
    };
  }
  return {
    key: [post.id, placeKey, pose, expression, characterKey(character)].join('|'),
    shot: { place, actors: [{ character, pose, expression, dir }] },
  };
}

/**
 * The post's picture, or null when the post has none (brands, news, jobs): the caller shows its own.
 * `className` is added to the frame (CSS sets its size; the picture covers it). `urgent`: made before any other
 * picture that is waiting (the result card). `fallback` shows until the picture is there.
 */
export function PostPicture({ post, className = '', urgent = false, fallback }: { post: FeedPost; className?: string; urgent?: boolean; fallback?: ReactNode }) {
  const state = useGameState();
  const api = useSceneApi();
  // Only what the picture depends on: the look and outfit, the home and its pieces.
  const deps = post.author === 'player' ? JSON.stringify([state.look, state.wardrobe.equipped, state.owned.placed, state.owned.pets, state.owned.homeId, state.owned.homeLook]) : String(state.flaunt.creators[post.author]?.followers ?? 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const made = useMemo(() => (api ? shotFor(state, post, api) : null), [api, post, deps]);
  const [pic, setPic] = useState<Picture | undefined>(made ? pictureFor(made.key) : undefined);
  // ADR-115: a picture further down the page is made when the player gets near it, not all of them at once.
  const frame = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(urgent || Boolean(fallback) || typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = frame.current;
    if (near || !el) return;
    const io = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) setNear(true); }, { rootMargin: '400px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  useEffect(() => {
    if (!made) return;
    const hit = pictureFor(made.key);
    if (hit) { setPic(hit); return; }
    if (!near) return;
    return wish(made.key, () => made.shot, urgent, setPic);
  }, [made, urgent, near]);
  const bg = hash(post.id) % 4;
  if (!pic && fallback) return <>{fallback}</>;
  return (
    <span ref={frame} className={`shot shot--scene shot--bg${bg} ${className}`}>
      {pic && <img src={pic.url} alt="" style={{ objectPosition: `${Math.round(pic.focus * 100)}% 100%` }} />}
    </span>
  );
}

/** Whether a post has a captured picture (player and creator posts with a place). */
export function hasPicture(post: FeedPost): boolean {
  return postPlace(post) !== null;
}
