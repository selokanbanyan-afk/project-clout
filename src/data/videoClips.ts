// ─────────────────────────────────────────────────────────────
// VIDEO CLIPS (v0.8, lead, Dec 18): what a video or livestream post
// shows when it plays in Flaunt, on the result card and in the
// Studio's preview. A clip is a short script of beats; the scene
// engine draws the post's place, in its light, and the character acts
// the beats out (world/VideoPlayer.tsx).
//
// Which clip a post gets comes from its context: the action that made
// it, then the place and the niche together (a gym video is a workout,
// a Fashion boutique video an outfit check). The same post always
// plays the same clip: the choice is worked out from the post, never
// rolled, so no random numbers change and nothing is saved.
//
// A video post's caption is written for its clip, at its place, in its
// tone: [wholesome, neutral, spicy]. `{at}` becomes "at the beach",
// "at home"…; `{place}` becomes "the beach", "my place".
//
// SAFE TO EXPERIMENT: add clips, beats and captions; change the lists.
// Pose and face names are the rig's (character/neon): see the list at
// the end of this file.
// ─────────────────────────────────────────────────────────────

import type { ToneId } from './actions';
import { findMove } from './contentMoves';
import { captionFor } from './captions';
import { findLocation, type LocationId } from './locations';

/**
 * The video camera: how far it zooms in (1 = the whole scene; the head must stay in: at most about 1.2), how
 * quickly it follows the creator, and the band in the middle of the scene where people start, so the camera
 * can always frame them (0–1 across).
 */
export const VIDEO_CAMERA = { zoom: 1.2, follow: 5, startBand: [0.38, 0.62] as [number, number] };

/** One moment of a clip. */
export type Beat = {
  /** How long it lasts, in seconds. */
  s: number;
  /** The pose, or poses taking turns every `every` seconds. Some poses move by themselves (bopA dances, curlA lifts, runA runs). */
  pose: string | string[];
  /** The face, or faces taking turns every `every` seconds (a quick turn of faces reads as talking). */
  face?: string | string[];
  /** Seconds per pose or face in a list (default 0.4). */
  every?: number;
  /** Walk to this point across the scene (0–1) during the beat. */
  go?: number;
  /** Bounce: pixels up on each change of pose (jumps, hops). */
  hop?: number;
  /** A white flash as the beat starts. */
  flash?: boolean;
  /** Change into the second outfit as the beat starts (the outfit transition). */
  swap?: boolean;
  /** The collab partner's pose, or poses, in the same rhythm. */
  partner?: string | string[];
};

export type ClipId = 'dance' | 'workout' | 'outfit' | 'strut' | 'taste' | 'vlog' | 'unboxing' | 'prank' | 'gaming' | 'collab' | 'live'
  | 'flip' | 'gown' | 'pie' | 'special' | 'speedrun' | 'boss' | 'packing' | 'tour' | 'keepy' | 'climb';

export type Clip = {
  id: ClipId;
  name: string;
  /** Where the character starts, 0–1 across the scene (default the middle). */
  from?: number;
  /** A livestream, replayed: a VOD badge and hearts floating up. */
  live?: boolean;
  beats: Beat[];
  /** [wholesome, neutral, spicy]; `{at}` is "at the beach" or "at home", `{place}` "the beach" or "my place". */
  captions: [string, string, string];
};

export const CLIPS: Record<ClipId, Clip> = {
  dance: {
    id: 'dance', name: 'Dance',
    beats: [
      { s: 1.6, pose: 'bopA', face: 'happy' },
      { s: 0.7, pose: 'clap', face: 'hyped' },
      { s: 1.6, pose: ['bopA', 'cheer'], every: 0.4, face: 'smile', hop: 2 },
      { s: 0.8, pose: 'jump', face: 'hyped', hop: 6 },
      { s: 1.1, pose: 'finger_guns', face: 'wink' },
    ],
    captions: ['dance break {at} 💃', 'had to dance {at}', '{place} is my stage now. sorry not sorry'],
  },
  workout: {
    id: 'workout', name: 'Workout',
    beats: [
      { s: 2, pose: 'curlA', face: 'angry' },
      { s: 1.6, pose: 'runA', face: 'neutral' },
      { s: 0.9, pose: 'stretch', face: 'calm' },
      { s: 1.4, pose: 'flex', face: 'smug' },
    ],
    captions: ['small steps every day 💪 workout {at}', 'workout {at}', 'your warm-up is my whole workout'],
  },
  outfit: {
    id: 'outfit', name: 'Outfit transition',
    beats: [
      { s: 1.2, pose: 'stand', face: 'bored' },
      { s: 0.6, pose: 'clap', face: 'smile' },
      { s: 1.3, pose: 'model', face: 'smug', flash: true, swap: true },
      { s: 1.1, pose: 'hair_flip', face: 'wink' },
      { s: 1.1, pose: 'over_shoulder', face: 'smile' },
    ],
    captions: ['one clap, new me {at} ✨', 'outfit change {at}', 'clapped and outdressed everyone {at}'],
  },
  strut: {
    id: 'strut', name: 'Strut', from: 0.3,
    beats: [
      { s: 2.4, pose: 'stand', face: 'smug', go: 0.64 },
      { s: 1, pose: 'hips', face: 'smile' },
      { s: 1, pose: 'over_shoulder', face: 'wink' },
      { s: 1, pose: 'shades', face: 'smug' },
    ],
    captions: ['a little walk {at} 🌤️', 'walking {at}', '{place} is my runway now'],
  },
  taste: {
    id: 'taste', name: 'Taste test',
    beats: [
      { s: 1.2, pose: 'hold', face: 'calm' },
      { s: 1, pose: 'think', face: 'neutral' },
      { s: 0.7, pose: 'hold', face: 'shocked' },
      { s: 1.3, pose: 'heart_hands', face: 'happy' },
      { s: 0.8, pose: 'peace', face: 'smile' },
    ],
    captions: ['taste test {at}: so good 🥹', 'rating everything {at}', 'taste test {at}. my standards ate first'],
  },
  vlog: {
    id: 'vlog', name: 'Vlog',
    beats: [
      { s: 2.6, pose: 'vlog', face: ['smile', 'neutral', 'happy', 'neutral'], every: 0.18 },
      { s: 0.9, pose: 'point', face: 'silly' },
      { s: 1.6, pose: 'vlog', face: ['happy', 'smile', 'neutral'], every: 0.2 },
      { s: 0.9, pose: 'wave', face: 'smile' },
    ],
    captions: ['come hang with me {at} 🫶', 'a day {at}', 'storytime {at}. you were not ready'],
  },
  unboxing: {
    id: 'unboxing', name: 'Unboxing',
    beats: [
      { s: 1.3, pose: 'unboxing', face: 'calm' },
      { s: 0.8, pose: 'unboxing', face: 'shocked' },
      { s: 1.1, pose: 'present', face: 'hyped' },
      { s: 1.1, pose: 'heart_hands', face: 'happy' },
    ],
    captions: ['opening this {at} with you 🎁', 'unboxing {at}', 'unboxing {at}. jealous? you should be'],
  },
  prank: {
    id: 'prank', name: 'Prank',
    beats: [
      { s: 1.3, pose: 'behind', face: 'smug' },
      { s: 0.6, pose: 'jump', face: 'silly', hop: 6 },
      { s: 0.8, pose: 'shrug', face: 'shocked' },
      { s: 1.5, pose: 'clap', face: ['silly', 'happy'], every: 0.25 },
    ],
    captions: ['harmless prank {at}, everyone laughed 😂', 'prank {at}', 'prank {at}. they will never recover'],
  },
  gaming: {
    id: 'gaming', name: 'Game clip',
    beats: [
      { s: 1.5, pose: 'phone', face: 'neutral' },
      { s: 0.8, pose: 'phone', face: 'angry' },
      { s: 0.8, pose: 'phone', face: 'shocked' },
      { s: 1.3, pose: 'fist_pump', face: 'hyped' },
      { s: 0.8, pose: 'finger_guns', face: 'smug' },
    ],
    captions: ['gg everyone, so fun {at} 🎮', 'clutch round {at}', 'carried the whole lobby {at}. again'],
  },
  collab: {
    id: 'collab', name: 'Collab', from: 0.36,
    beats: [
      { s: 0.8, pose: 'wave', partner: 'wave', face: 'happy' },
      { s: 1.8, pose: 'bopA', partner: 'bopA', face: 'smile' },
      { s: 0.8, pose: 'clap', partner: 'clap', face: 'hyped' },
      { s: 1.2, pose: 'heart_hands', partner: 'peace', face: 'happy' },
    ],
    captions: ['so much fun {at} 🫶', 'collab {at}', 'two icons {at}. you’re welcome'],
  },
  live: {
    id: 'live', name: 'Livestream', live: true,
    beats: [
      { s: 1.1, pose: 'wave', face: 'happy' },
      { s: 2.2, pose: 'vlog', face: ['smile', 'neutral', 'happy', 'neutral'], every: 0.18 },
      { s: 1.2, pose: 'phone', face: 'neutral' },
      { s: 0.8, pose: 'phone', face: 'happy' },
      { s: 1.1, pose: 'heart_hands', face: 'happy' },
    ],
    captions: ['live {at}! thank you for hanging out 🫶', 'live {at}', 'live {at}. the chat cannot handle me'],
  },
  // Dec 26 (ADR-095): each niche's middle and high content.
  flip: {
    id: 'flip', name: 'Thrift flip',
    beats: [
      { s: 1.2, pose: 'hold', face: 'bored' },
      { s: 1.4, pose: ['wipeA', 'wipeB'], face: 'calm', every: 0.25 },
      { s: 0.7, pose: 'clap', face: 'hyped' },
      { s: 1.4, pose: 'model', face: 'smug', swap: true, flash: true },
      { s: 1, pose: 'hair_flip', face: 'wink' },
    ],
    captions: ['old clothes, second chance {at} ♻️', 'thrift flip {at}', '$4 and it beats your whole wardrobe {at}'],
  },
  gown: {
    id: 'gown', name: 'Couture reveal',
    beats: [
      { s: 1.2, pose: 'over_shoulder', face: 'calm' },
      { s: 0.8, pose: 'chin_up', face: 'smug' },
      { s: 1.6, pose: 'model', face: 'happy', swap: true, flash: true },
      { s: 1.2, pose: 'hair_flip', face: 'smile' },
      { s: 1, pose: 'blow_kiss', face: 'kiss' },
    ],
    captions: ['every bead by hand, shown {at} 🤍', 'the gown, finally {at}', 'museum quality {at}. they can call me'],
  },
  pie: {
    id: 'pie', name: 'Pie fight',
    beats: [
      { s: 1, pose: 'tray', face: 'smug' },
      { s: 0.8, pose: 'point', face: 'silly' },
      { s: 0.8, pose: 'jump', face: 'shocked', hop: 8, every: 0.3 },
      { s: 1.4, pose: 'clap', face: ['silly', 'happy'], every: 0.25 },
    ],
    captions: ['pie fight {at}, everyone got one 🥧', 'pie fight {at}', 'grandma threw first {at}'],
  },
  special: {
    id: 'special', name: 'Comedy special',
    beats: [
      { s: 1, pose: 'wave', face: 'happy' },
      { s: 2, pose: 'vlog', face: ['smile', 'silly', 'happy', 'smug'], every: 0.2 },
      { s: 0.8, pose: 'shrug', face: 'neutral' },
      { s: 1.4, pose: 'salute', face: 'hyped' },
    ],
    captions: ['my first special, filmed {at} 🎤', 'the special, live {at}', 'an hour of jokes {at}. nobody is safe'],
  },
  speedrun: {
    id: 'speedrun', name: 'Speedrun',
    beats: [
      { s: 1.4, pose: 'phone', face: 'neutral' },
      { s: 1.2, pose: 'phone', face: ['shocked', 'angry'], every: 0.3 },
      { s: 1.2, pose: 'fist_pump', face: 'hyped' },
      { s: 0.8, pose: 'finger_guns', face: 'smug' },
    ],
    captions: ['new best time {at}, thank you chat 🏁', 'speedrun {at}', 'world record {at}. check the clock'],
  },
  boss: {
    id: 'boss', name: 'Boss fight',
    beats: [
      { s: 1.2, pose: 'crossed', face: 'angry' },
      { s: 1.2, pose: 'phone', face: ['shocked', 'angry'], every: 0.25 },
      { s: 0.8, pose: 'jump', face: 'hyped', hop: 8, every: 0.3 },
      { s: 1.4, pose: 'flex', face: 'smug' },
    ],
    captions: ['we beat it together {at} 💜', 'final boss down {at}', 'that boss {at}? too easy'],
  },
  packing: {
    id: 'packing', name: 'Pack with me',
    beats: [
      { s: 1.2, pose: 'hold', face: 'smile' },
      { s: 1.2, pose: 'think', face: 'neutral' },
      { s: 1, pose: 'present', face: 'happy' },
      { s: 1.2, pose: 'double_peace', face: 'hyped' },
    ],
    captions: ['pack with me {at} 🧳', 'one bag, packed {at}', 'you all pack wrong. watch, {at}'],
  },
  tour: {
    id: 'tour', name: 'City in a day',
    beats: [
      { s: 1.4, pose: 'vlog', face: ['smile', 'happy'], every: 0.2, go: 0.6 },
      { s: 0.9, pose: 'point', face: 'shocked' },
      { s: 0.9, pose: 'selfie', face: 'happy' },
      { s: 1.4, pose: 'vlog', face: ['happy', 'smile'], every: 0.2, go: 0.42 },
      { s: 1, pose: 'peace', face: 'wink' },
    ],
    captions: ['the whole city in a day, last stop {at} 🗺️', 'city in a day {at}', 'did your holiday in one day {at}'],
  },
  keepy: {
    id: 'keepy', name: 'Keepy-uppy',
    beats: [
      { s: 1, pose: 'hips', face: 'smug' },
      { s: 2, pose: ['runA', 'runB'], face: 'hyped', every: 0.3, hop: 5 },
      { s: 1.2, pose: 'cheer', face: 'happy' },
    ],
    captions: ['keepy-uppies {at}, count with me ⚽', 'keepy-uppy challenge {at}', 'bet you can’t do ten {at}'],
  },
  climb: {
    id: 'climb', name: 'Summit climb',
    beats: [
      { s: 1, pose: 'stretch', face: 'calm' },
      { s: 1.4, pose: ['stretch', 'cheer'], face: 'angry', every: 0.45 },
      { s: 0.8, pose: 'power', face: 'hyped' },
      { s: 1.4, pose: 'cheer', face: 'happy', flash: true },
    ],
    captions: ['we made it to the top, story {at} 🏔️', 'summit climb {at}', 'the mountain blinked first. me {at}'],
  },
};

/** The action that made the post decides first (SD content actions; data/actions.ts ids). */
const BY_ACTION: Record<string, ClipId> = {
  'outfit-transition': 'outfit', 'workout-challenge': 'workout', 'taste-test': 'taste', 'prank-video': 'prank',
  'game-clip': 'gaming', collab: 'collab', unboxing: 'unboxing', livestream: 'live',
  'thrift-flip': 'flip', 'couture-reveal': 'gown', 'pie-fight': 'pie', 'comedy-special': 'special', 'speedrun': 'speedrun', 'boss-fight': 'boss', 'pack-with-me': 'packing', 'city-in-a-day': 'tour', 'keepy-uppy': 'keepy', 'summit-climb': 'climb',
};

/** What fits each place (places not listed: vlog, dance or strut). */
const BY_PLACE: Partial<Record<LocationId, ClipId[]>> = {
  home: ['vlog', 'outfit', 'dance', 'unboxing', 'gaming', 'workout'],
  gym: ['workout'],
  beach: ['dance', 'strut', 'vlog', 'workout'],
  waterfront: ['strut', 'vlog', 'dance'],
  rooftop: ['dance', 'outfit', 'strut'],
  'night-market': ['taste', 'vlog', 'dance', 'prank'],
  'city-park': ['strut', 'dance', 'workout', 'prank'],
  'public-park': ['dance', 'workout', 'prank', 'vlog'],
  park: ['dance', 'workout', 'prank', 'vlog'],
  garden: ['vlog', 'strut'],
  camping: ['vlog', 'prank'],
  boutique: ['outfit', 'strut'],
  thrift: ['outfit', 'strut'],
  'shopping-mall': ['outfit', 'strut', 'prank'],
  stores: ['outfit', 'strut', 'prank'],
  street: ['strut', 'dance', 'prank'],
  landmark: ['strut', 'vlog'],
  'cafe-terrace': ['taste', 'vlog'],
  cafe: ['taste', 'vlog'],
  restaurant: ['taste'],
  bakery: ['taste'],
  'pizza-place': ['taste'],
  'mystery-van': ['unboxing'],
  'electronics-store': ['unboxing', 'gaming'],
  cinema: ['vlog', 'taste'],
  'hotel-lobby': ['vlog', 'strut'],
};

/** What each niche films (data/niches.ts ids). */
const BY_NICHE: Record<string, ClipId[]> = {
  Fashion: ['outfit', 'strut', 'dance'],
  Comedy: ['prank', 'vlog', 'dance'],
  Gaming: ['gaming', 'vlog', 'unboxing'],
  Travel: ['taste', 'vlog', 'strut'],
  Sport: ['workout', 'dance', 'strut'],
};

/** A short, stable number from text. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** What a post shows when it plays. */
export type ClipContext = {
  kind: string;
  actionId?: string;
  niche?: string;
  at?: string;
  /** Picks among the clips that fit: the post id for creators, `playerClipSeed` for the player. */
  seed: string;
  /** What the player picked to happen in it (data/contentMoves.ts). */
  move?: string;
};

/** The player's seed: the day and slot of the post, known both in the composer and once posted. */
export const playerClipSeed = (day: number, slotIndex: number): string => `player|${day}|${slotIndex}`;

/** Video and livestream posts play; everything else is a picture. */
export const isVideoKind = (kind: string): boolean => kind === 'video' || kind === 'stream';

export function clipFor(c: ClipContext): Clip {
  const move = findMove(c.actionId, c.move);
  const clip = move?.clip ? CLIPS[move.clip] : ownClip(c);
  if (!move?.end && !move?.captions) return clip;
  return { ...clip, beats: move.end ? [...clip.beats.slice(0, -1), ...move.end] : clip.beats, captions: move.captions ?? clip.captions };
}

/** The clip a post plays when the player didn't pick one. */
function ownClip(c: ClipContext): Clip {
  if (c.kind === 'stream') return CLIPS.live;
  const byAction = c.actionId ? BY_ACTION[c.actionId] : undefined;
  if (byAction) return CLIPS[byAction];
  const place = (c.at && BY_PLACE[c.at as LocationId]) || ['vlog', 'dance', 'strut'];
  const niche = (c.niche && BY_NICHE[c.niche]) || [];
  const both = place.filter((id) => niche.includes(id));
  const pool = both.length ? both : place;
  return CLIPS[pool[hash(c.seed) % pool.length]];
}

/** Places that don't read well as "at the …". */
const AT: Record<string, string> = { street: 'on the street', rooftop: 'on the rooftop', camping: 'on our camping trip', stores: 'at the shops', garden: 'in the garden' };

/** "at the beach", "at home". */
export function atPhrase(at: string | undefined): string {
  if (!at || at === 'home') return 'at home';
  return AT[at] ?? `at the ${findLocation(at as LocationId).name.toLowerCase()}`;
}

/** "the beach", "my place". */
export function placePhrase(at: string | undefined): string {
  if (!at || at === 'home') return 'my place';
  return `the ${findLocation(at as LocationId).name.toLowerCase()}`;
}

const TONE_INDEX: Record<ToneId, number> = { wholesome: 0, neutral: 1, spicy: 2 };

/** A video post's caption: its clip, at its place, in its tone. */
export function clipCaption(clip: Clip, at: string | undefined, tone: ToneId): string {
  return clip.captions[TONE_INDEX[tone] ?? 1].replace('{at}', atPhrase(at)).replace('{place}', placePhrase(at));
}

/** The caption for a video post from its context (composer, posting, creators' posts). */
export function videoCaption(c: ClipContext, tone: ToneId): string {
  return clipCaption(clipFor(c), c.at, tone);
}

// Rig poses: stand model sass wave peace selfie hold shrug strut cheer sit sitphone sithold sitread read clip
// tray wipeA wipeB behind runA runB curlA curlB bopA bopB relaxed pockets lean neck stretch crossed think hips power
// chin_up lapels finger_guns hair_flip flex selfie_left mirror_selfie phone vlog present unboxing fist_pump jump
// clap blow_kiss over_shoulder collar shades hat_tip heart_hands point double_peace salute sitwave sitrelaxed sitcrossed
// Faces: calm happy smile hyped smug shocked sad angry wink pout silly asleep kiss bored neutral

/**
 * The caption of the player's content post: a video's is written for its clip (above), a picture's comes from
 * the place (data/captions.ts). The composer and the posted post use the same one.
 */
export function contentCaption(o: { actionId: string; video: boolean; niche: string; at: LocationId; seed: string; move?: string }, tone: ToneId): string {
  if (!o.video) return captionFor(o.at, tone);
  return videoCaption({ kind: o.actionId === 'livestream' ? 'stream' : 'video', actionId: o.actionId, niche: o.niche, at: o.at, seed: o.seed, move: o.move }, tone);
}
