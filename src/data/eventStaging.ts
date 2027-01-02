// ─────────────────────────────────────────────────────────────
// EVENT STAGING (v0.8, Dec 21): how an event card's scene is set
// (flow/screens/EventScene.tsx). The card shows the place where it
// happens, you, and the people in it:
//
//   1. Where: a job's event plays at the job's place (JOB_SCENE); a
//      post's event where the post was shot; something online at
//      your home, on your phone; anything else where you last were.
//   2. Who: the card's `cast` line is read (castOf): a person walks
//      in (one, or two for a group); something online (comments, a
//      DM, an account) has no one, you are on your phone; a thing (a
//      haunted slushie machine) has no one, you react to it.
//      Known people (the rival, the Best Friend, creators named by
//      handle) are drawn as themselves; anyone else gets a plain
//      look made from the card's id, so the same card always shows
//      the same person, dressed for their part (EXTRA_ROLES).
//   3. When: the opening beats play as the card shows (they walk in,
//      react); after a choice, the choice's beats (choiceBeats):
//      the verb picks the pose (CHOICE_VERBS), how it went picks the
//      faces and whether they stay, cheer or walk off.
//
// Beats use data/hangoutStaging.ts's StageBeat (seconds, [pose,
// face]). Pose ids are the Neon rig's (stand, wave, selfie, phone,
// point, crossed, runA, bopA, ...); faces are the rig's (calm, happy,
// hyped, smug, shocked, sad, angry, ...).
// SAFE TO EDIT: add a job's place, an override for one card, a verb.
// ─────────────────────────────────────────────────────────────

import type { EventChoice, GameEvent } from './events';
import type { StageBeat, StagePose } from './hangoutStaging';
import { HAIR_COLOURS, SKIN_TONES, type CharacterLook } from './character';
import { NEON_OPTIONS } from './neonLook';
import { englishOf } from '../text/language';

/** The scene engine's place for each job (ids from public/scene's places, or one of our own: OWN_PLACES in sceneMap.ts). */
export const JOB_SCENE: Record<string, string> = {
  'convenience-store': 'convenience-store',
  'waiting-tables': 'restaurant',
  factory: 'factory',
  'boutique-shift': 'boutique',
  'paid-photoshoot': 'landmark',
  'lookbook-shoot': 'boutique',
  'charity-drive': 'public-park',
  'festival-crew': 'night-market',
  'flyer-promo': 'city-street',
  'open-mic': 'cinema',
  'internet-cafe': 'electronics-store',
  'street-food-stall': 'night-market',
  'gym-front-desk': 'gym',
  'casino-promo': 'hotel-lobby',
};

/** What you are doing on shift as the card opens: [pose, face] before the card's own face shows. */
export const JOB_POSE: Record<string, string> = {
  'convenience-store': 'behind',
  'waiting-tables': 'tray',
  'boutique-shift': 'hips',
  'street-food-stall': 'tray',
  'gym-front-desk': 'stretch',
  'flyer-promo': 'present',
  'festival-crew': 'clap',
  'charity-drive': 'present',
  'open-mic': 'hold',
  'paid-photoshoot': 'model',
  'lookbook-shoot': 'model',
};

export type CastKind = 'person' | 'online' | 'thing';

/** One card's own staging, for cards the rules below get wrong or that deserve better. */
export type EventStageOverride = {
  /** The place (engine id, or 'home'). */
  place?: string;
  kind?: CastKind;
  count?: 1 | 2;
  /** The first person's body, when the story says he or she but the cast line doesn't (a test checks). */
  body?: 'feminine' | 'masculine';
  /** The opening, replacing the usual walk in and react. */
  opening?: StageBeat[];
  /** Per choice (by its position): the beats after choosing, replacing the verb rules. */
  choices?: Record<number, StageBeat[]>;
};

export const EVENT_STAGING: Record<string, EventStageOverride> = {
  // The story card after the first shift: the customer who stares all shift, then turns the phone around.
  'yacht-receipt': {
    place: 'convenience-store',
    kind: 'person',
    opening: [
      { at: 0, me: ['behind', 'calm'], them: ['stand', 'calm'] },
      { at: 1.4, them: ['think', 'neutral'], look: true },
      { at: 2.4, them: ['present', 'smug'], me: ['stand', 'shocked'] },
    ],
    choices: {
      0: [{ at: 0, me: ['shrug', 'smile'], them: ['crossed', 'neutral'] }, { at: 1.2, them: ['wave', 'smile'] }],
      1: [{ at: 0, me: ['present', 'smug'], them: ['heart_hands', 'hyped'] }, { at: 1.1, them: ['selfie', 'hyped'] }],
    },
  },
  'store-slushie': { kind: 'thing', place: 'convenience-store' },
  'welcome': { kind: 'online', place: 'home' },
  // Cards whose cast line would be read wrong (a sticky note that says "people", a crowd that is only on your screen).
  'factory-lunch': { kind: 'thing' }, 'taste-sick': { kind: 'thing' },
  '3am-comments': { kind: 'online' }, 'casino-fan-lost-money': { kind: 'online' }, 'collab-stole-credit': { kind: 'online' },
  'photo-carousel-swipe': { kind: 'online' }, 'transition-sasha': { kind: 'online' }, 'video-stitch-chain': { kind: 'online' }, 'workout-join': { kind: 'online' },
  // The story calls them she or he.
  'jacket-3': { body: 'feminine' }, 'boutique-tags-on': { body: 'feminine' }, 'lookbook-other-model': { body: 'feminine' }, 'prank-stitch': { body: 'feminine' }, 'sample-sale': { body: 'feminine' },
  'charity-old-lady': { body: 'feminine' }, 'strange-customer': { body: 'masculine' }, 'netcafe-rage': { body: 'masculine' },
  'collab-sour-cancelled': { kind: 'person' }, 'gym-influencer-clash': { kind: 'person', count: 2 },
};

// ── Reading the cast line ────────────────────────────────────

/** Words that mean it's happening on a screen: no one walks in; you are on your phone. */
const ONLINE = /comment|internet|feed|account|\bapp\b|\bbot\b|algorithm|calendar|\bclips?\b|\bpost|video|chat|thread|counter|quote-post|\bdm\b|verdict|swarm|stitch|duet|follower count|accounts|progress bar|carousel|filter|claim|official account|whole feed|everyone's|creators and|giveaway|discount code|resolutions|label's robot|cloud/i;
/** Words that mean someone is there. */
const PERSON = /customer|fan|friend|\bman\b|\bmen\b|woman|\brep\b|sponsor|cashier|creator|courier|student|aunties|tailor|interviewer|tourist|podcaster|intern|guard|officer|watchdog|artist|postman|grandma|grandmother|manager|critic|supervisor|operator|inspector|photographer|editor|\bmodel\b|mayor|child|\bkid\b|singer|police|follower|marketer|comic|player|regular|member|gym-goer|\bm[uo]m\b|mail carrier|\bgary\b|viewer|streamer|partner|collector|stranger|designer|teen|tony|gerald|darren|marco|psychologist|owner|trainer|crowd|people|\bmob\b|couple|headliner|\bboss\b|suits|anon|team|parents|someone|you are|organi[sz]er|presenter|\bshark\b|\bsasha\b|\bsimon\b/i;
/** Words for more than one person: two walk in. */
const GROUP = /\btwo\b|\bthree\b|\bfour\b|forty|sixty|hundred|thousand|twelve|twenty|thirty|eight|eleven|\bmen\b|aunties|friends|suits|fans\b|strangers|people|crowd|couple|officers|tourists|regulars|players|team|parents|\bmob\b|superfans/i;

/** What kind of cast a card has, and how many people. */
export function castOf(event: GameEvent): { kind: CastKind; count: 1 | 2 } {
  const o = EVENT_STAGING[event.id] ?? event.stage;
  const cast = englishOf(event.cast); // these rules read the English line (ADR-102)
  let kind: CastKind;
  if (/best friend/i.test(cast)) kind = 'person';
  // A handle (or the rival's) is someone online, unless they turn up at your job (@nova.void buying gum).
  else if (/@|\{rival/.test(cast)) kind = /bot\)/i.test(cast) || !event.job ? 'online' : 'person';
  else if (ONLINE.test(cast)) kind = 'online';
  else if (PERSON.test(cast)) kind = 'person';
  else kind = 'thing';
  // ADR-119: whoever the card is about is there, except the twins (two cats in your room).
  if (event.with) kind = event.with === 'twins' || event.with === 'pet' ? 'thing' : 'person';
  kind = o?.kind ?? kind;
  const count = o?.count ?? (event.with ? 1 : kind === 'person' && GROUP.test(cast) ? 2 : 1);
  return { kind, count };
}

// ── The people nobody has drawn yet ──────────────────────────

/** A plain look for someone in a card, dressed for their part (first match wins). Wardrobe ids: data/neonLook.ts KIT_NEON. */
export const EXTRA_ROLES: { match: RegExp; wear: string[][]; hair?: string[]; older?: boolean }[] = [
  { match: /in a waiter uniform/i, wear: [['shirt_pinstripe_white', 'pants_suit_black', 'shoes_derby_black']] },
  { match: /police|officer|guard|security|gerald/i, wear: [['top_turtleneck_black', 'slacks_grey', 'boots_combat_black', 'cap_baseball_navy']] },
  { match: /suit|legal|lawyer|brand rep|marketer|editor|mayor|official|executive|watchdog|psychologist/i, wear: [['shirt_oxford_blue', 'jacket_suit_black', 'pants_suit_black', 'shoes_derby_black'], ['shirt_pinstripe_white', 'blazer_black_tailored', 'trousers_wide_cream', 'loafers_brown']] },
  { match: /manager|supervisor|inspector|clipboard|crew boss|council/i, wear: [['polo_shirt_green', 'slacks_grey', 'loafers_brown'], ['shirt_chambray_rolled', 'jeans_straight_mid', 'boots_work_tan']] },
  { match: /grandma|grandmother|aunties|90-year|94-year|78-year|old /i, wear: [['cardigan_grandpa_brown', 'blouse_peterpan_white', 'skirt_aline_cord', 'flats_ballet_black'], ['sweater_cable_cream', 'slacks_grey', 'loafers_brown']], hair: ['silver', 'platinum'], older: true },
  { match: /teen|kid|child|11-year|students?/i, wear: [['hoodie_heather_grey', 'joggers_grey', 'sneakers_white_coral', 'backpack_canvas_olive'], ['tee_oversized_star', 'jeans_baggy_light', 'canvas_hightop_red']] },
  { match: /gym|trainer|member|squat|tracksuit|6am|\bgary\b/i, wear: [['tank_muscle_grey', 'shorts_athletic_blue', 'sneakers_runner_neon'], ['top_sports_bra_coral', 'leggings_black', 'sneakers_white_coral']] },
  { match: /fan|superfan|follower|merch|dresses exactly like you/i, wear: [['hoodie_oversized_pink', 'jeans_skinny_dark', 'sneakers_chunky_pink'], ['tee_baby_cherry', 'skirt_pleated_tennis', 'canvas_low_cream', 'bag_heart_pink']] },
  { match: /model|designer|fashion|photographer|marco|stylist|influencer|big name|nova/i, wear: [['top_turtleneck_black', 'coat_trench_black', 'trousers_wide_cream', 'boots_chelsea_black', 'sunglasses_cateye'], ['blouse_satin_wrap', 'blazer_camel_oversized', 'skirt_midi_satin', 'heels_strappy_black']] },
  { match: /tourist|sightseer|guide/i, wear: [['shirt_camp_floral', 'shorts_chino_khaki', 'sandals_strappy_tan', 'hat_cowboy_tan'], ['tee_basic_white', 'shorts_cargo_khaki', 'sneakers_white_coral', 'sunhat_straw']] },
];

/** Everyday clothes for anyone else: plain on purpose. */
const EVERYDAY: string[][] = [
  ['tee_basic_white', 'jeans_straight_mid', 'sneakers_white_coral'],
  ['hoodie_heather_grey', 'jeans_straight_black', 'canvas_low_cream'],
  ['shirt_flannel_plaid', 'jeans_straight_light', 'boots_chelsea_brown'],
  ['sweater_oversized_oat', 'trousers_wide_cream', 'loafers_brown'],
  ['tee_breton_stripe', 'jeans_skinny_dark', 'flats_ballet_black'],
  ['polo_rugby_stripe', 'shorts_chino_khaki', 'sneakers_retro_green'],
  ['cardigan_vneck_mustard', 'skirt_aline_linen_sage', 'canvas_low_cream'],
  ['hoodie_zip_black', 'joggers_grey', 'sneakers_chunky_black'],
];

/** Words in the cast line that say who it is: a man is drawn masculine, a grandmother feminine; anyone else is a mix. */
const MASC = /\bman\b|\bmen\b|\bguy\b|\bhe\b|\bhis\b|darren|tony|gerald|marco|\bgary\b|father|\bdad\b|grandpa|\bmr\b/i;
const FEM = /woman|women|\bshe\b|\bher\b|grandma|grandmother|aunties|\bmum\b|\bmom\b|\bmrs\b|girl/i;

/** A small, stable random number source from a text (the same card always draws the same person). */
function seeded(text: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

const NATURAL_HAIR = HAIR_COLOURS.filter((c) => c.natural).map((c) => c.id);
const PLAIN_HAIR = ['buzz', 'crop', 'bob', 'long', 'wavy', 'ponytail', 'curls', 'side_part', 'afro', 'braids', 'pixie', 'locs', 'quiff', 'twists'];

/** Someone in a card: a plain look and clothes for their part, the same every time for the same card and place in it. */
export function extraFor(eventId: string, cast: string, index: number, stage?: GameEvent['stage']): { look: CharacterLook; wear: string[] } {
  cast = englishOf(cast);
  // `who`: someone who comes back in a story looks the same on every card (ADR-118).
  const r = seeded(`${stage?.who ?? eventId}#${index}`);
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(r() * list.length) % list.length];
  const role = EXTRA_ROLES.find((x) => x.match.test(cast));
  const said = index === 0 ? EVENT_STAGING[eventId]?.body ?? stage?.body : undefined;
  const body = said ?? (MASC.test(cast) ? 'masculine' : FEM.test(cast) ? 'feminine' : pick(['feminine', 'masculine', 'neutral'] as const));
  const look: CharacterLook = {
    body,
    build: pick(['slim', 'slim', 'curvy', 'broad'] as const),
    skin: pick(SKIN_TONES).id,
    face: {
      shape: pick(NEON_OPTIONS.face.shape), eyes: pick(NEON_OPTIONS.face.eyes), iris: pick(['brown', 'dark', 'hazel', 'blue', 'green']),
      brows: pick(['soft', 'flat', 'thick', 'arched']), nose: pick(NEON_OPTIONS.face.nose), lips: 'natural', lipColor: null,
      beard: body === 'masculine' && r() < 0.35 ? pick(['stubble', 'mustache', 'beard']) : 'none',
      marks: r() < 0.2 ? ['freckles'] : [], liner: 'none', shadow: null,
    },
    hair: { id: pick(PLAIN_HAIR), color: role?.hair ? pick(role.hair) : pick(NATURAL_HAIR), color2: 'black', fx: 'none' },
  };
  // A man in an older person's part shouldn't draw the skirt of the set (ADR-118).
  const sets = role?.wear ?? EVERYDAY;
  const plain = body === 'masculine' ? sets.filter((set) => !set.some((id) => /^(skirt|dress|heels)_|sports_bra/.test(id))) : sets;
  return { look, wear: pick(plain.length ? plain : sets) };
}

// ── Beats ────────────────────────────────────────────────────

/** The card's face (data/look.ts EXPRESSIONS) as the rig's. */
export const CARD_FACE: Record<string, string> = { Neutral: 'neutral', Happy: 'happy', Delighted: 'hyped', Shocked: 'shocked', Smug: 'smug', Upset: 'sad' };

/** How far apart you and the first person stand, and how far out they start (scene px; the scene is 440 wide). */
export const EVENT_SPACING = { apart: 34, second: 38, walkIn: 120 };

/**
 * How close the card's camera is (lead, Dec 21: "zoom in a bit more; it's fine if it doesn't show the full body"):
 * `k` times the height that fits, with the scene height `y` kept in the middle (feet stand at about 204, heads
 * top out near 55; 112 keeps heads to knees in view). SAFE TO EDIT.
 */
export const EVENT_ZOOM = { k: 1.65, y: 112 };

/** The opening: you at work (or on your phone), they walk in and react to you. */
export function openingBeats(event: GameEvent, kind: CastKind): StageBeat[] {
  const own = EVENT_STAGING[event.id]?.opening;
  if (own) return own;
  const face = CARD_FACE[event.expression] ?? 'calm';
  const work: StagePose = kind === 'online' ? ['phone', 'calm'] : [(event.job && JOB_POSE[event.job]) || 'stand', 'calm'];
  if (kind !== 'person') {
    return [
      { at: 0, me: work },
      { at: 1.0, me: kind === 'online' ? ['phone', face] : ['stand', face] },
    ];
  }
  const react: StagePose = event.mood === 'trouble' ? ['point', 'angry'] : event.mood === 'opportunity' ? ['wave', 'happy'] : ['think', 'smug'];
  return [
    { at: 0, me: work, them: ['stand', 'calm'] },
    // They arrive after about 1.7 s (walkIn at ~70 px a second).
    { at: 1.8, them: react, look: true },
    { at: 2.3, me: ['stand', face] },
  ];
}

/** Words in a choice's English label → your pose (first match wins). */
export const CHOICE_VERBS: { match: RegExp; me: string; them?: string }[] = [
  { match: /selfie|photo|\bpics?\b/i, me: 'selfie', them: 'peace' },
  { match: /film|record|stream|vlog|go live|clip it/i, me: 'vlog', them: 'shrug' },
  { match: /post|reply|respond|comment|tweet|\bdm|block|report|delete|\bpin\b|\btag\b|thread/i, me: 'phone' },
  { match: /sign|autograph/i, me: 'present', them: 'heart_hands' },
  { match: /dance|bop|groove/i, me: 'bopA', them: 'clap' },
  { match: /chase|\brun\b|sprint|flee|escape|hide/i, me: 'runA' },
  { match: /hug|thank|comfort|support|forgive/i, me: 'heart_hands', them: 'heart_hands' },
  { match: /apolog|sorry|own up|admit/i, me: 'neck', them: 'crossed' },
  { match: /refuse|decline|ignore|walk away|leave|say no|pass|skip|politely/i, me: 'crossed' },
  { match: /fight|confront|call (them )?out|roast|clap back|argue|expose|sue|demand/i, me: 'point', them: 'crossed' },
  { match: /accept|take|sign up|deal|yes|agree|join/i, me: 'fist_pump', them: 'clap' },
  { match: /mop|clean|wipe|tidy/i, me: 'wipeA' },
  { match: /cool|chill|calm|smile/i, me: 'pockets', them: 'wave' },
  { match: /pay|buy|tip|donate|give/i, me: 'present', them: 'heart_hands' },
];

/** How a choice turned out, for the faces: up (fans), down (haters, Heat, money lost) or even. */
function mood(choice: EventChoice, variant: 'good' | 'bad' | 'unique' | undefined): 'up' | 'down' | 'even' {
  if (variant === 'bad') return 'down';
  const o = variant === 'unique' && choice.rolled?.unique ? choice.rolled.unique : choice;
  const fans = o.size?.fans ?? 0, haters = o.size?.haters ?? 0, heat = o.change?.heat ?? 0, money = (o.change?.money ?? 0) + (o.pay ?? 0);
  if (fans < 0 || heat > 0 || (haters > fans && haters > 0) || money < 0) return 'down';
  if (fans > 0 || money > 0) return 'up';
  return 'even';
}

/** After a choice: your pose from the verb, faces from how it went; they cheer, shrug or walk off. `leave` makes them walk away. */
export function choiceBeats(event: GameEvent, index: number, variant: 'good' | 'bad' | 'unique' | undefined, kind: CastKind): (StageBeat & { leave?: boolean })[] {
  const own = EVENT_STAGING[event.id]?.choices?.[index];
  if (own) return own;
  const choice = event.choices[index];
  const verb = CHOICE_VERBS.find((v) => v.match.test(englishOf(choice.label)));
  const how = mood(choice, variant);
  const myFace = how === 'up' ? 'hyped' : how === 'down' ? 'sad' : 'calm';
  const theirFace = how === 'up' ? 'happy' : how === 'down' ? 'angry' : 'neutral';
  const mePose = verb?.me ?? (kind === 'online' ? 'phone' : how === 'up' ? 'cheer' : how === 'down' ? 'shrug' : 'stand');
  const beats: (StageBeat & { leave?: boolean })[] = [{ at: 0, me: [mePose, myFace === 'calm' ? 'smile' : myFace] }];
  if (kind !== 'person') {
    if (how === 'up') beats.push({ at: 1.4, me: ['fist_pump', 'hyped'] });
    if (how === 'down') beats.push({ at: 1.4, me: ['neck', 'sad'] });
    return beats;
  }
  beats[0].them = [verb?.them ?? (how === 'up' ? 'clap' : how === 'down' ? 'crossed' : 'shrug'), theirFace];
  // A bad turn: they storm off. An even one: a wave and they go. A good one: they stay and cheer.
  if (how === 'down') beats.push({ at: 1.5, them: ['stand', 'angry'], leave: true, look: false });
  else if (how === 'even') beats.push({ at: 1.3, them: ['wave', 'smile'] }, { at: 2.2, them: ['stand', 'calm'], leave: true, look: false });
  else beats.push({ at: 1.3, them: ['cheer', 'hyped'], me: ['peace', 'hyped'] });
  return beats;
}
