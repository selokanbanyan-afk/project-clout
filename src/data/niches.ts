// ─────────────────────────────────────────────────────────────
// NICHES (SD chapter 4). Fashion was the only niche until v0.4.
// Milestone 6 (v0.5) adds four, all from the SD's own designs
// (4.4, 4.7, 4.8):
//   Comedy and Gaming (also in the two-shot build),
//   Travel (the SD's Food and Travel; food is part of it) and
//   Sport (the SD's Fitness). Names decided Dec 15.
// Product Reviewer stays unbuilt.
//
// Rules for each niche's strength and weakness are numbers in
// config/contentConfig.ts (NICHE_*), read by game/performance.ts,
// game/commands.ts and game/selectors.ts.
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { ReputationBand } from '../config/gameConfig';
import { NICHE_TRENDS } from './trends';
import { tx } from '../text/language';
import { term } from '../text/terms';

/** The content types a niche rates (SD 4.4). Unboxing has no affinity row in the docs. */
export type ContentKind = 'photo' | 'short-video' | 'livestream' | 'collab' | 'brand-deal';

export type NicheDef = {
  id: string;
  name: string;
  /** The player's word for it, when it differs from the SD's name (Dec 15: "Travel", "Sport"). */
  alias?: string;
  fantasy: string;
  strength: string;
  weakness: string;
  /** 1 weak ●, 2 good ●●, 3 native ●●● */
  affinity: Record<ContentKind, 1 | 2 | 3>;
  archetypes: Record<ReputationBand, string>;
  /** Trending tags, from data/trends.ts (v0.5: style or topic, plus place and pose). */
  trendPool: string[];
  /** The niche's own content action, whose option is the trend's topic (Dec 15). */
  nicheContent: string;
  /** How Perfect Shot is dressed for this niche (SD 4.4). */
  miniGameFlavour: string;
  signatureSteps: string[];
  nicheItems: string[];
  peakSeason: string;
  troubleLeaning: string[];
};

export const NICHES: NicheDef[] = [
  {
    id: 'Fashion',
    name: 'Fashion',
    fantasy: tx('Post outfits and set the trends', 'Posting outfit dan ciptakan tren'),
    strength: tx('Photos bring in 20% more followers', 'Foto mendatangkan 20% lebih banyak followers'),
    weakness: tx('Wearing the same outfit again within 3 days reaches fewer people', 'Memakai outfit yang sama lagi dalam 3 hari menjangkau lebih sedikit orang'),
    affinity: { photo: 3, 'short-video': 2, livestream: 1, collab: 2, 'brand-deal': 2 },
    archetypes: { Beloved: tx('Style Sweetheart', 'Idola Fashion'), Relatable: tx('Thrift Hero', 'Pahlawan Thrift'), Controversial: tx('Fashion Police', 'Polisi Fashion'), Infamous: tx('Trend Villain', 'Villain Tren'), Notorious: tx('Fashion Menace', 'Teror Fashion') },
    trendPool: NICHE_TRENDS['Fashion'].map((t) => t.tag),
    nicheContent: 'outfit-transition',
    miniGameFlavour: tx('Strike the pose', 'Pasang pose'),
    signatureSteps: ['clothes-rail', 'vanity-mirror', 'walk-in-wardrobe', 'atelier-wall'],
    nicheItems: ['mannequin', 'shoe-wall', 'sewing-machine', 'full-length-mirror'],
    peakSeason: tx('Spring Fashion Week (Spring 20–24)', 'Fashion Week Musim Semi (Musim Semi 20–24)'),
    troubleLeaning: ['Outrage', 'Obsession'],
  },
  {
    id: 'Comedy',
    name: 'Comedy',
    fantasy: tx('Make funny videos and sketches', 'Buat video lucu dan sketsa'),
    strength: tx('Every post is twice as likely to go viral', 'Peluang viral setiap post dua kali lebih besar'),
    weakness: tx('Heat rises 20% faster', 'Heat naik 20% lebih cepat'),
    affinity: { photo: 1, 'short-video': 3, livestream: 2, collab: 3, 'brand-deal': 1 },
    archetypes: { Beloved: tx('Feel-Good Funny', 'Pelawak Hangat'), Relatable: tx('Everyday Comic', 'Komika Sehari-hari'), Controversial: tx('Roast Master', 'Jago Roasting'), Infamous: tx('Shock Comic', 'Komika Pancing Emosi'), Notorious: tx('Canceled Comic', 'Komika Kena Cancel') },
    trendPool: NICHE_TRENDS['Comedy'].map((t) => t.tag),
    nicheContent: 'prank-video',
    miniGameFlavour: tx('Catch the reaction face', 'Tangkap wajah reaksinya'),
    signatureSteps: ['stool-and-mic', 'mic-stand', 'prop-chest', 'mini-comedy-stage'],
    nicheItems: ['neon-lol-sign', 'costume-rack', 'rubber-chicken-shelf', 'laugh-track-speaker'],
    peakSeason: tx('Comedy Festival (date OPEN)', 'Festival Komedi (tanggal belum ditentukan)'),
    troubleLeaning: ['Outrage'],
  },
  {
    id: 'Gaming',
    name: 'Gaming',
    fantasy: tx('Play games live and build a community', 'Main game sambil live dan bangun komunitas'),
    strength: tx('Livestreams earn much bigger donations', 'Livestream mendapatkan donasi jauh lebih besar'),
    weakness: tx('A collab partner may get into a scandal that affects you too', 'Partner collab bisa terkena skandal yang ikut menyeretmu'),
    affinity: { photo: 1, 'short-video': 2, livestream: 3, collab: 2, 'brand-deal': 2 },
    archetypes: { Beloved: tx('Wholesome Streamer', 'Streamer Wholesome'), Relatable: tx('Couch Co-op Pal', 'Teman Mabar'), Controversial: tx('Rage Streamer', 'Streamer Murka'), Infamous: tx('Toxic Legend', 'Legenda Toxic'), Notorious: tx('Banned Forever', 'Diblokir Selamanya') },
    trendPool: NICHE_TRENDS['Gaming'].map((t) => t.tag),
    nicheContent: 'game-clip',
    miniGameFlavour: tx('Stop at the best moment', 'Berhenti di momen terbaiknya'),
    signatureSteps: ['old-console', 'gaming-desk', 'gaming-rig', 'battle-station'],
    nicheItems: ['led-strips', 'figurine-shelf', 'gaming-chair', 'second-monitor'],
    peakSeason: tx('Game Expo (date OPEN)', 'Game Expo (tanggal belum ditentukan)'),
    troubleLeaning: ['Burnout', 'Legal'],
  },
  {
    id: 'Travel',
    name: 'Travel',
    fantasy: tx('Film your trips and the food you eat', 'Rekam perjalanan dan makananmu'),
    strength: tx('Brand deals pay 25% more and open one tier earlier', 'Brand deal dibayar 25% lebih dan terbuka satu tier lebih awal'),
    weakness: tx('Every post costs some money to make', 'Setiap post membutuhkan sedikit biaya'),
    affinity: { photo: 2, 'short-video': 3, livestream: 1, collab: 2, 'brand-deal': 3 },
    archetypes: { Beloved: tx('Comfort Cook', 'Koki Rumahan'), Relatable: tx('Street-Food Buddy', 'Teman Jajan'), Controversial: tx('Brutal Critic', 'Kritikus Sadis'), Infamous: tx('Tourist Menace', 'Turis Perusuh'), Notorious: tx('Banned Abroad', 'Dicekal di Luar Negeri') },
    trendPool: NICHE_TRENDS['Travel'].map((t) => t.tag),
    nicheContent: 'taste-test',
    miniGameFlavour: tx('Plate the dish', 'Tata makanannya'),
    signatureSteps: ['hot-plate', 'kitchen-counter', 'kitchen-island', 'chefs-kitchen'],
    nicheItems: ['spice-rack', 'souvenir-shelf', 'globe', 'suitcase-stack'],
    peakSeason: tx('Summer Festival (date OPEN)', 'Festival Musim Panas (tanggal belum ditentukan)'),
    troubleLeaning: ['Legal', 'Burnout'],
  },
  {
    id: 'Sport',
    name: 'Sport',
    fantasy: tx('Post workouts and help people get fit', 'Posting olahraga dan bantu orang jadi bugar'),
    strength: tx('Moderating turns 50% more haters into fans', 'Moderasi mengubah 50% lebih banyak haters menjadi fans'),
    weakness: tx('Posting twice in a row on one day adds Burnout', 'Dua post berturut-turut di hari yang sama menambah Burnout'),
    affinity: { photo: 2, 'short-video': 3, livestream: 2, collab: 2, 'brand-deal': 2 },
    archetypes: { Beloved: tx('Gentle Coach', 'Pelatih Sabar'), Relatable: tx('Gym Buddy', 'Teman Gym'), Controversial: tx('Drill Sergeant', 'Pelatih Galak'), Infamous: tx('Supplement Scammer', 'Penipu Suplemen'), Notorious: tx('Fake Coach', 'Coach Abal-abal') },
    trendPool: NICHE_TRENDS['Sport'].map((t) => t.tag),
    nicheContent: 'workout-challenge',
    miniGameFlavour: tx('Hold the perfect pose', 'Tahan pose yang sempurna'),
    signatureSteps: ['yoga-mat', 'dumbbell-rack', 'gym-rack', 'full-home-gym'],
    nicheItems: ['yoga-blocks', 'mirror-wall', 'smoothie-bar', 'punch-bag'],
    peakSeason: tx('Resolution Week (date OPEN)', 'Pekan Resolusi (tanggal belum ditentukan)'),
    troubleLeaning: ['Burnout', 'Obsession'],
  },
];

export function findNiche(id: string): NicheDef {
  return NICHES.find((n) => n.id === id) ?? NICHES[0];
}

/** A niche's name as shown, in the player's language (`name` itself is an id the rules compare). */
export function nicheLabel(id: string): string {
  const n = findNiche(id);
  return n.alias ? `${term(n.name)} (${n.alias})` : term(n.name);
}

export const AFFINITY_LABEL: Record<1 | 2 | 3, string> = { 1: tx('weak', 'lemah'), 2: tx('good', 'bagus'), 3: tx('great', 'andalan') };

/** Hybrid tags for a secondary niche (SD 4.9). Pairings not listed have none. */
export const HYBRIDS: { pair: [string, string]; tag: string }[] = [
  { pair: ['Fashion', 'Sport'], tag: tx('Athleisure', 'Athleisure') },
  { pair: ['Fashion', 'Travel'], tag: 'Jet-Set' },
  { pair: ['Travel', 'Comedy'], tag: tx('Kitchen Chaos', 'Dapur Kacau') },
  { pair: ['Gaming', 'Comedy'], tag: tx('Chaos Gamer', 'Gamer Kacau') },
  { pair: ['Sport', 'Travel'], tag: 'Meal Prep' },
  // Not in the SD table; named Dec 15.
  { pair: ['Fashion', 'Comedy'], tag: 'Camp Icon' },
  { pair: ['Fashion', 'Gaming'], tag: tx('Cosplay Royalty', 'Ningrat Cosplay') },
  { pair: ['Gaming', 'Sport'], tag: tx('Esports Athlete', 'Atlet Esports') },
  { pair: ['Gaming', 'Travel'], tag: tx('Snack Streamer', 'Streamer Camilan') },
  { pair: ['Comedy', 'Sport'], tag: tx('Gym Clown', 'Badut Gym') },
];

export function hybridTag(a: string, b: string | null): string | null {
  if (!b) return null;
  return HYBRIDS.find((h) => (h.pair[0] === a && h.pair[1] === b) || (h.pair[0] === b && h.pair[1] === a))?.tag ?? null;
}
