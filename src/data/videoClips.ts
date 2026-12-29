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
import { captionFor } from './captions';
import { pickLine, type Line } from './lines';
import { findMove } from './contentMoves';
import { DAY_SLOTS, type DaySlot } from '../config/gameConfig';
import { tx } from '../text/language';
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
  /** [wholesome, neutral, spicy], a few of each (the post picks one that fits its place and time, data/lines.ts); `{at}` is "at the beach" or "at home", `{place}` "the beach" or "my place". */
  captions: [Line[], Line[], Line[]];
};

export const CLIPS: Record<ClipId, Clip> = {
  dance: {
    id: 'dance', name: tx('Dance', 'Joget'),
    beats: [
      { s: 1.6, pose: 'bopA', face: 'happy' },
      { s: 0.7, pose: 'clap', face: 'hyped' },
      { s: 1.6, pose: ['bopA', 'cheer'], every: 0.4, face: 'smile', hop: 2 },
      { s: 0.8, pose: 'jump', face: 'hyped', hop: 6 },
      { s: 1.1, pose: 'finger_guns', face: 'wink' },
    ],
    captions: [
      [tx('dance break {at} 💃', 'joget dulu {at} 💃'), tx('two left feet, one good day 🫶', 'kaki kiri semua, yang penting hepi 🫶')],
      [tx('had to dance {at}', 'nggak tahan, joget {at}'), tx('learned this one ten minutes ago', 'baru belajar gerakannya sepuluh menit lalu')],
      [tx('{place} is my stage now', '{place} resmi jadi panggung aku'), tx('they asked me to stop. i heard encore', 'disuruh berhenti. yang kedengeran: lagi')],
    ],
  },
  workout: {
    id: 'workout', name: tx('Workout', 'Olahraga'),
    beats: [
      { s: 2, pose: 'curlA', face: 'angry' },
      { s: 1.6, pose: 'runA', face: 'neutral' },
      { s: 0.9, pose: 'stretch', face: 'calm' },
      { s: 1.4, pose: 'flex', face: 'smug' },
    ],
    captions: [
      [tx('small steps every day 💪 workout {at}', 'pelan-pelan yang penting rutin 💪 olahraga {at}'), tx('if i can do one more, so can you 💪', 'kalo aku bisa satu lagi, kamu juga bisa 💪')],
      [tx('finally worked out {at}', 'akhirnya olahraga juga {at}'), tx('day 4 of saying i\'ll be consistent', 'hari ke-4 janji bakal konsisten')],
      [tx('your max is my warm-up', 'batas kamu tuh pemanasan aku'), tx('sweating and still prettier than you', 'keringetan aja masih lebih kece dari kamu')],
    ],
  },
  outfit: {
    id: 'outfit', name: tx('Outfit transition', 'Ganti outfit'),
    beats: [
      { s: 1.2, pose: 'stand', face: 'bored' },
      { s: 0.6, pose: 'clap', face: 'smile' },
      { s: 1.3, pose: 'model', face: 'smug', flash: true, swap: true },
      { s: 1.1, pose: 'hair_flip', face: 'wink' },
      { s: 1.1, pose: 'over_shoulder', face: 'smile' },
    ],
    captions: [
      [tx('one clap, new me {at} ✨', 'satu tepukan, langsung beda {at} ✨'), tx('which one? first or second? 🥹', 'bagus yang mana? pertama apa kedua? 🥹')],
      [tx('couldn\'t pick one, so i wore both {at}', 'bingung milih, jadi pake dua-duanya {at}'), tx('before and after deciding to leave the house', 'sebelum dan sesudah niat keluar rumah')],
      [tx('clapped once and outdressed everyone {at}', 'sekali tepuk, kalah semua yang {at}'), tx('the first outfit was also better than yours', 'yang pertama aja udah menang dari baju kamu')],
    ],
  },
  strut: {
    id: 'strut', name: tx('Strut', 'Jalan catwalk'), from: 0.3,
    beats: [
      { s: 2.4, pose: 'stand', face: 'smug', go: 0.64 },
      { s: 1, pose: 'hips', face: 'smile' },
      { s: 1, pose: 'over_shoulder', face: 'wink' },
      { s: 1, pose: 'shades', face: 'smug' },
    ],
    captions: [
      [tx('a little walk {at} 👟', 'jalan-jalan kecil {at} 👟'), tx('walked slowly on purpose today', 'hari ini sengaja jalannya pelan')],
      [tx('walking {at} like i know the way', 'jalan {at} kayak yang tau arah'), { text: tx('no destination, good shoes', 'nggak ada tujuan, yang penting sepatunya'), not: ['home'] }],
      [tx('{place} is my runway now', '{place} resmi jadi runway-ku'), tx('yes this is how i always walk', 'iya emang gini cara jalan aku')],
    ],
  },
  taste: {
    id: 'taste', name: tx('Taste test', 'Icip-icip'),
    beats: [
      { s: 1.2, pose: 'hold', face: 'calm' },
      { s: 1, pose: 'think', face: 'neutral' },
      { s: 0.7, pose: 'hold', face: 'shocked' },
      { s: 1.3, pose: 'heart_hands', face: 'happy' },
      { s: 0.8, pose: 'peace', face: 'smile' },
    ],
    captions: [
      [tx('taste test {at}: so good 🥹', 'icip-icip {at}: enak banget 🥹'), { text: tx('the cook waved at me after 🥹', 'abis itu dilambaiin sama yang masak 🥹'), not: ['home'] }],
      [tx('rating everything {at}', 'nge-rate semua yang {at}'), tx('first bite face, unedited', 'muka gigitan pertama, tanpa editan')],
      [{ text: tx('taste test {at}. they were scared of me', 'icip-icip {at}. yang jual sampe tegang'), not: ['home'] }, tx('i said what i said. 6 out of 10', 'udah dibilang ya. 6 dari 10')],
    ],
  },
  vlog: {
    id: 'vlog', name: tx('Vlog', 'Vlog'),
    beats: [
      { s: 2.6, pose: 'vlog', face: ['smile', 'neutral', 'happy', 'neutral'], every: 0.18 },
      { s: 0.9, pose: 'point', face: 'silly' },
      { s: 1.6, pose: 'vlog', face: ['happy', 'smile', 'neutral'], every: 0.2 },
      { s: 0.9, pose: 'wave', face: 'smile' },
    ],
    captions: [
      [tx('come hang with me {at} 🫶', 'temenin aku {at} yuk 🫶'), tx('a small update and a big thank you 🫶', 'update dikit, makasihnya banyak 🫶')],
      [{ text: tx('a day {at}', 'seharian {at}'), when: ['Evening', 'Night'] }, tx('talked too long, cut most of it', 'kepanjangan ngomong, udah dipotong banyak')],
      [tx('storytime {at}. no i won\'t name names', 'storytime {at}. nggak, aku nggak sebut nama'), tx('saying this once and then turning comments on', 'ngomong sekali aja, silakan ribut di komen')],
    ],
  },
  unboxing: {
    id: 'unboxing', name: tx('Unboxing', 'Unboxing'),
    beats: [
      { s: 1.3, pose: 'unboxing', face: 'calm' },
      { s: 0.8, pose: 'unboxing', face: 'shocked' },
      { s: 1.1, pose: 'present', face: 'hyped' },
      { s: 1.1, pose: 'heart_hands', face: 'happy' },
    ],
    captions: [
      [tx('opening this {at} with you 🎁', 'buka bareng {at} yuk 🎁'), tx('my hands were shaking 🥹', 'tangannya sampe gemeteran 🥹')],
      [tx('unboxing {at}. yes i shook it first', 'unboxing {at}. iya, kotaknya digoyang dulu'), tx('guess what\'s inside before i do', 'tebak isinya duluan')],
      [tx('unboxing {at}. jealous?', 'unboxing {at}. iri ya?'), tx('i deserve this more than you do', 'aku lebih pantes dapet ini')],
    ],
  },
  prank: {
    id: 'prank', name: tx('Prank', 'Prank'),
    beats: [
      { s: 1.3, pose: 'behind', face: 'smug' },
      { s: 0.6, pose: 'jump', face: 'silly', hop: 6 },
      { s: 0.8, pose: 'shrug', face: 'shocked' },
      { s: 1.5, pose: 'clap', face: ['silly', 'happy'], every: 0.25 },
    ],
    captions: [
      [tx('harmless prank {at}, everyone laughed 😂', 'prank receh {at}, semua ketawa 😂'), tx('they got me back an hour later 😂', 'sejam kemudian giliran aku yang dibales 😂')],
      [tx('prank {at}. then i ran', 'prank {at}. abis itu kabur'), tx('wait for the face', 'tungguin mukanya')],
      [tx('prank {at}. they\'ll never trust me again', 'prank {at}. mereka kapok percaya sama aku'), tx('lost a friend, got the clip', 'ilang satu temen, dapet konten')],
    ],
  },
  gaming: {
    id: 'gaming', name: tx('Game clip', 'Klip game'),
    beats: [
      { s: 1.5, pose: 'phone', face: 'neutral' },
      { s: 0.8, pose: 'phone', face: 'angry' },
      { s: 0.8, pose: 'phone', face: 'shocked' },
      { s: 1.3, pose: 'fist_pump', face: 'hyped' },
      { s: 0.8, pose: 'finger_guns', face: 'smug' },
    ],
    captions: [
      [tx('gg everyone, so fun {at} 🎮', 'gg semuanya, seru banget {at} 🎮'), tx('we lost and i had the best time 🎮', 'kalah, tapi seru parah 🎮')],
      [tx('clutch round {at}', 'ronde clutch {at}'), tx('one hand was holding snacks', 'satu tangan sambil pegang camilan')],
      [tx('carried the whole lobby {at}. again', 'gendong satu lobby {at}. lagi'), tx('uninstall. respectfully', 'uninstall aja. dengan hormat')],
    ],
  },
  collab: {
    id: 'collab', name: tx('Collab', 'Collab'), from: 0.36,
    beats: [
      { s: 0.8, pose: 'wave', partner: 'wave', face: 'happy' },
      { s: 1.8, pose: 'bopA', partner: 'bopA', face: 'smile' },
      { s: 0.8, pose: 'clap', partner: 'clap', face: 'hyped' },
      { s: 1.2, pose: 'heart_hands', partner: 'peace', face: 'happy' },
    ],
    captions: [
      [tx('so much fun {at} 🫶', 'seru banget {at} 🫶'), tx('we laughed through nine takes 🫶', 'sembilan kali take, ketawa semua 🫶')],
      [tx('collab {at}. we even planned this one', 'collab {at}. yang ini pake rencana lho'), tx('finally in the same room', 'akhirnya ketemu juga')],
      [tx('two icons {at}. you\'re welcome', 'dua ikon {at}. sama-sama ya'), tx('they\'re the lucky one here', 'yang beruntung di sini tuh dia')],
    ],
  },
  live: {
    id: 'live', name: tx('Livestream', 'Livestream'), live: true,
    beats: [
      { s: 1.1, pose: 'wave', face: 'happy' },
      { s: 2.2, pose: 'vlog', face: ['smile', 'neutral', 'happy', 'neutral'], every: 0.18 },
      { s: 1.2, pose: 'phone', face: 'neutral' },
      { s: 0.8, pose: 'phone', face: 'happy' },
      { s: 1.1, pose: 'heart_hands', face: 'happy' },
    ],
    captions: [
      [tx('live {at}! thank you for hanging out 🫶', 'live {at}! makasih udah nemenin 🫶'), tx('read every message i could 🫶', 'semua chat aku baca, semampunya 🫶')],
      [tx('went live {at}. the wifi behaved', 'abis live {at}. tumben sinyalnya bagus'), tx('said ten minutes. it was not ten minutes', 'bilangnya sepuluh menit. ya nggak sepuluh menit')],
      [tx('live {at}. chat needed three mods', 'live {at}. adminnya sampe tiga'), tx('said some things. it\'s all in the replay', 'ada yang keceplosan. cek aja replay-nya')],
    ],
  },
  // Dec 26 (ADR-095): each niche's middle and high content.
  flip: {
    id: 'flip', name: tx('Thrift flip', 'Rombak baju bekas'),
    beats: [
      { s: 1.2, pose: 'hold', face: 'bored' },
      { s: 1.4, pose: ['wipeA', 'wipeB'], face: 'calm', every: 0.25 },
      { s: 0.7, pose: 'clap', face: 'hyped' },
      { s: 1.4, pose: 'model', face: 'smug', swap: true, flash: true },
      { s: 1, pose: 'hair_flip', face: 'wink' },
    ],
    captions: [
      [tx('old clothes, second chance {at} ♻️', 'baju lama, kesempatan kedua {at} ♻️')],
      [tx('thrift flip {at}. nobody else wanted it', 'rombak baju bekas {at}. tadinya nggak ada yang mau')],
      [tx('$4 and it beats your whole wardrobe', '$4 doang, isi lemari kamu kalah semua')],
    ],
  },
  gown: {
    id: 'gown', name: tx('Couture reveal', 'Pamer gaun'),
    beats: [
      { s: 1.2, pose: 'over_shoulder', face: 'calm' },
      { s: 0.8, pose: 'chin_up', face: 'smug' },
      { s: 1.6, pose: 'model', face: 'happy', swap: true, flash: true },
      { s: 1.2, pose: 'hair_flip', face: 'smile' },
      { s: 1, pose: 'blow_kiss', face: 'kiss' },
    ],
    captions: [
      [tx('every bead by hand, finally showing it {at} 🤍', 'tiap manik dijahit tangan, akhirnya dipamerin {at} 🤍')],
      [tx('the gown is finally done', 'gaunnya akhirnya jadi')],
      [tx('museum quality. they can call me', 'kualitas museum. silakan hubungi aku')],
    ],
  },
  pie: {
    id: 'pie', name: tx('Pie fight', 'Perang pai'),
    beats: [
      { s: 1, pose: 'tray', face: 'smug' },
      { s: 0.8, pose: 'point', face: 'silly' },
      { s: 0.8, pose: 'jump', face: 'shocked', hop: 8, every: 0.3 },
      { s: 1.4, pose: 'clap', face: ['silly', 'happy'], every: 0.25 },
    ],
    captions: [
      [tx('pie fight {at}, everyone got one 🥧', 'perang pai {at}, semua kebagian 🥧')],
      [tx('pie fight {at}. it was banana', 'perang pai {at}. rasa pisang')],
      [tx('grandma threw first', 'nenek yang mulai duluan')],
    ],
  },
  special: {
    id: 'special', name: tx('Comedy special', 'Comedy special'),
    beats: [
      { s: 1, pose: 'wave', face: 'happy' },
      { s: 2, pose: 'vlog', face: ['smile', 'silly', 'happy', 'smug'], every: 0.2 },
      { s: 0.8, pose: 'shrug', face: 'neutral' },
      { s: 1.4, pose: 'salute', face: 'hyped' },
    ],
    captions: [
      [tx('my first special, filmed {at} 🎤', 'special pertama aku, direkam {at} 🎤')],
      [tx('the special, live {at}', 'special-nya, live {at}')],
      [tx('an hour of jokes. nobody is safe', 'sejam ngelawak. nggak ada yang aman')],
    ],
  },
  speedrun: {
    id: 'speedrun', name: tx('Speedrun', 'Speedrun'),
    beats: [
      { s: 1.4, pose: 'phone', face: 'neutral' },
      { s: 1.2, pose: 'phone', face: ['shocked', 'angry'], every: 0.3 },
      { s: 1.2, pose: 'fist_pump', face: 'hyped' },
      { s: 0.8, pose: 'finger_guns', face: 'smug' },
    ],
    captions: [
      [tx('new best time!! thank you chat 🏁', 'rekor pribadi baru!! makasih chat 🏁')],
      [tx('speedrun {at}. didn\'t blink once', 'speedrun {at}. nggak sempet kedip')],
      [tx('world record. check the clock', 'rekor dunia. cek aja jamnya')],
    ],
  },
  boss: {
    id: 'boss', name: tx('Boss fight', 'Lawan bos'),
    beats: [
      { s: 1.2, pose: 'crossed', face: 'angry' },
      { s: 1.2, pose: 'phone', face: ['shocked', 'angry'], every: 0.25 },
      { s: 0.8, pose: 'jump', face: 'hyped', hop: 8, every: 0.3 },
      { s: 1.4, pose: 'flex', face: 'smug' },
    ],
    captions: [
      [tx('we beat it together 💜', 'kita kalahin bareng 💜')],
      [tx('final boss down', 'bos terakhir tumbang')],
      [tx('that boss? too easy', 'bos itu? gampang banget')],
    ],
  },
  packing: {
    id: 'packing', name: tx('Pack with me', 'Packing bareng'),
    beats: [
      { s: 1.2, pose: 'hold', face: 'smile' },
      { s: 1.2, pose: 'think', face: 'neutral' },
      { s: 1, pose: 'present', face: 'happy' },
      { s: 1.2, pose: 'double_peace', face: 'hyped' },
    ],
    captions: [
      [tx('pack with me {at} 🧳', 'packing bareng aku {at} 🧳')],
      [tx('one bag, packed', 'satu tas, beres')],
      [tx('you all pack wrong. watch', 'cara packing kalian salah semua. nih')],
    ],
  },
  tour: {
    id: 'tour', name: tx('City in a day', 'Sehari keliling kota'),
    beats: [
      { s: 1.4, pose: 'vlog', face: ['smile', 'happy'], every: 0.2, go: 0.6 },
      { s: 0.9, pose: 'point', face: 'shocked' },
      { s: 0.9, pose: 'selfie', face: 'happy' },
      { s: 1.4, pose: 'vlog', face: ['happy', 'smile'], every: 0.2, go: 0.42 },
      { s: 1, pose: 'peace', face: 'wink' },
    ],
    captions: [
      [tx('the whole city in a day, last stop {at} 🗺️', 'keliling kota seharian, terakhir {at} 🗺️')],
      [tx('city in a day. my feet are complaining', 'sehari keliling kota. kaki aku protes')],
      [tx('did your whole vacation in one day', 'liburan kamu seminggu, aku kelar sehari')],
    ],
  },
  keepy: {
    id: 'keepy', name: tx('Keepy-uppy', 'Juggling bola'),
    beats: [
      { s: 1, pose: 'hips', face: 'smug' },
      { s: 2, pose: ['runA', 'runB'], face: 'hyped', every: 0.3, hop: 5 },
      { s: 1.2, pose: 'cheer', face: 'happy' },
    ],
    captions: [
      [tx('keepy-uppies {at}, count with me ⚽', 'juggling {at}, hitung bareng ya ⚽')],
      [tx('keepy-uppy challenge {at}', 'tantangan juggling {at}')],
      [tx('bet you can\'t do ten', 'taruhan, sepuluh aja kamu nggak bisa')],
    ],
  },
  climb: {
    id: 'climb', name: tx('Summit climb', 'Naik ke puncak'),
    beats: [
      { s: 1, pose: 'stretch', face: 'calm' },
      { s: 1.4, pose: ['stretch', 'cheer'], face: 'angry', every: 0.45 },
      { s: 0.8, pose: 'power', face: 'hyped' },
      { s: 1.4, pose: 'cheer', face: 'happy', flash: true },
    ],
    captions: [
      [tx('we made it to the top 🏔️ telling you all about it {at}', 'sampai puncak!! 🏔️ aku ceritain semuanya {at}')],
      [tx('summit climbed, knees gone', 'sampai puncak, dengkul copot')],
      [tx('the mountain blinked first', 'gunungnya yang nyerah duluan')],
    ],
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
  /** The time of day it was posted, for captions that only fit some (data/lines.ts); the player's is in the seed. */
  slot?: DaySlot;
};

/** The player's seed: the day and slot of the post, known both in the composer and once posted. */
export const playerClipSeed = (day: number, slotIndex: number): string => `player|${day}|${slotIndex}`;
/** The time of day in a player's seed. */
const seedSlot = (seed: string): DaySlot | undefined => (seed.startsWith('player|') ? DAY_SLOTS[Number(seed.split('|')[2])] : undefined);

/** Video and livestream posts play; everything else is a picture. */
export const isVideoKind = (kind: string): boolean => kind === 'video' || kind === 'stream';

export function clipFor(c: ClipContext): Clip {
  const move = findMove(c.actionId, c.move);
  const clip = move?.clip ? CLIPS[move.clip] : ownClip(c);
  if (!move?.end && !move?.captions) return clip;
  return { ...clip, beats: move.end ? [...clip.beats.slice(0, -1), ...move.end] : clip.beats, captions: move.captions ? [[move.captions[0]], [move.captions[1]], [move.captions[2]]] : clip.captions };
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

/** Places English says differently: [at…, the place itself]. The rest are "at the beach" and "the beach". */
const PLACE_WORDS: Partial<Record<LocationId, [string, string]>> = {
  home: ['at home', 'my place'], garden: ['in the garden', 'the garden'], street: ['downtown', 'this street'], stores: ['downtown', 'this street'],
  camping: ['at the campsite', 'the campsite'], waterfront: ['by the water', 'the waterfront'], rooftop: ['on the roof', 'this roof'],
};

/** "at the beach", "at home"; "di pantai". */
export function atPhrase(at: string | undefined): string {
  const id = (at ?? 'home') as LocationId;
  const name = findLocation(id).name.toLowerCase();
  return tx(PLACE_WORDS[id]?.[0] ?? `at the ${name}`, `di ${name}`);
}

/** "the beach", "my place"; "pantai", "rumah gue". */
export function placePhrase(at: string | undefined): string {
  const id = (at ?? 'home') as LocationId;
  const name = findLocation(id).name.toLowerCase();
  return tx(PLACE_WORDS[id]?.[1] ?? `the ${name}`, id === 'home' ? 'rumah gue' : name);
}

const TONE_INDEX: Record<ToneId, number> = { wholesome: 0, neutral: 1, spicy: 2 };

/** A video post's caption: its clip, at its place, in its tone. */
export function clipCaption(clip: Clip, at: string | undefined, tone: ToneId, seed = '', slot = seedSlot(seed)): string {
  return pickLine(clip.captions[TONE_INDEX[tone] ?? 1], seed, { at, slot }).replace('{at}', atPhrase(at)).replace('{place}', placePhrase(at));
}

/** The caption for a video post from its context (composer, posting, creators' posts). */
export function videoCaption(c: ClipContext, tone: ToneId): string {
  return clipCaption(clipFor(c), c.at, tone, c.seed, c.slot);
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
  if (!o.video) return captionFor(o.at, tone, o.seed, seedSlot(o.seed));
  return videoCaption({ kind: o.actionId === 'livestream' ? 'stream' : 'video', actionId: o.actionId, niche: o.niche, at: o.at, seed: o.seed, move: o.move }, tone);
}
