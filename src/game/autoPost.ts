// ─────────────────────────────────────────────────────────────
// AUTO-POST (v0.9, ADR-096): what the game picks when the player lets it
// make the post: the place, the topic, the pose or what happens in the
// video, the face and the caption's tone. Never anything that adds Heat
// (a spicy caption, a trending sound, a place or a topic with Heat):
// that is the player's own choice.
//
// The picks are drawn from the day, the slot and the kind of post, so the
// estimate on the row is for the very post that Auto-post makes.
// ─────────────────────────────────────────────────────────────

import type { ContentDef, ToneId } from '../data/actions';
import { EXPRESSIONS } from '../data/character';
import { movesFor, moveOptions } from '../data/contentMoves';
import { LOCATIONS, type LocationDef } from '../data/locations';
import { POSE_FAMILIES } from '../data/look';
import { TOPIC_HEAT, topicsFor } from '../data/trends';
import { placeOpen } from './places';
import { seededRng } from './rng';
import type { ComposerOptions, GameState } from './types';

/** The places a content type can be shot at. */
export function placesFor(content: ContentDef): LocationDef[] {
  return LOCATIONS.filter((l) => !l.needs || content.options.includes(l.needs));
}

/** The ones the player has opened (ADR-105). */
export const openPlaces = (state: GameState, content: ContentDef): LocationDef[] => placesFor(content).filter((l) => placeOpen(state, l.id));

const CALM_TONES: ToneId[] = ['wholesome', 'neutral'];
/** Faces that fit any post. */
const FACES = EXPRESSIONS.map((e) => e.id).filter((id) => !['upset', 'angry', 'bored', 'shocked'].includes(id));

/** A random, safe set-up for this kind of post. `rand`: the dice in the composer brings its own. */
export function safePicks(state: GameState, content: ContentDef, rand: () => number): Partial<ComposerOptions> {
  const pick = <T,>(list: readonly T[]) => list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
  const places = content.options.includes('location') ? openPlaces(state, content).filter((l) => !l.heat) : [];
  const topics = content.options.includes('topic') ? topicsFor(content.niche ?? state.player.niche, content.topics).filter((t) => !TOPIC_HEAT[t]) : [];
  const moves = movesFor(content.id)?.moves;
  const family = pick(POSE_FAMILIES);
  return {
    ...(places.length ? { location: pick(places).id } : {}),
    ...(topics.length ? { topic: pick(topics) } : {}),
    ...(moves ? moveOptions(pick(moves)) : { pose: family.trend, rigPose: pick(family.poses), expression: pick(FACES) }),
    tone: pick(CALM_TONES),
    music: false,
  };
}

/** Auto-post's settings for this slot. */
export function autoOptions(state: GameState, content: ContentDef, base: ComposerOptions): ComposerOptions {
  let h = 17 + state.player.day * 4 + state.day.slotIndex;
  for (const c of content.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { ...base, ...safePicks(state, content, seededRng(h)) };
}
