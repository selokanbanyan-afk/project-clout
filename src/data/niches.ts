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
  rivalId: string;
  signatureSteps: string[];
  nicheItems: string[];
  peakSeason: string;
  troubleLeaning: string[];
};

export const NICHES: NicheDef[] = [
  {
    id: 'Fashion',
    name: 'Fashion',
    fantasy: 'Become the look everyone copies',
    strength: 'Photos grow followers fast',
    weakness: 'Outfits are an ongoing cost: repeating an outfit too soon sours reactions',
    affinity: { photo: 3, 'short-video': 2, livestream: 1, collab: 2, 'brand-deal': 2 },
    archetypes: { Beloved: 'Style Sweetheart', Relatable: 'Thrift Hero', Controversial: 'Fashion Police', Infamous: 'Trend Villain', Notorious: 'Fashion Menace' },
    trendPool: NICHE_TRENDS['Fashion'].map((t) => t.tag),
    nicheContent: 'outfit-transition',
    miniGameFlavour: 'Strike the pose',
    rivalId: 'sasha',
    signatureSteps: ['clothes-rail', 'vanity-mirror', 'walk-in-wardrobe', 'atelier-wall'],
    nicheItems: ['mannequin', 'shoe-wall', 'sewing-machine', 'full-length-mirror'],
    peakSeason: 'Spring Fashion Week (Spring 20–24)',
    troubleLeaning: ['Outrage', 'Obsession'],
  },
  {
    id: 'Comedy',
    name: 'Comedy',
    fantasy: 'Make the internet laugh',
    strength: 'Higher viral chance on every post',
    weakness: 'Heat rises faster: every Heat gain is multiplied',
    affinity: { photo: 1, 'short-video': 3, livestream: 2, collab: 3, 'brand-deal': 1 },
    archetypes: { Beloved: 'Feel-Good Funny', Relatable: 'Sketch Regular', Controversial: 'Roast Master', Infamous: 'Shock Jock', Notorious: 'Cancelled Comic' },
    trendPool: NICHE_TRENDS['Comedy'].map((t) => t.tag),
    nicheContent: 'prank-video',
    miniGameFlavour: 'Catch the reaction face',
    rivalId: 'joke-thief',
    signatureSteps: ['stool-and-mic', 'mic-stand', 'prop-chest', 'mini-comedy-stage'],
    nicheItems: ['neon-lol-sign', 'costume-rack', 'rubber-chicken-shelf', 'laugh-track-speaker'],
    peakSeason: 'Comedy Festival (date OPEN)',
    troubleLeaning: ['Outrage'],
  },
  {
    id: 'Gaming',
    name: 'Gaming',
    fantasy: 'Play games, build a community',
    strength: 'Livestreams earn extra: donations on every stream',
    weakness: 'Collabs can turn sour: a partner may turn out to be cancel-worthy, and you get dragged in',
    affinity: { photo: 1, 'short-video': 2, livestream: 3, collab: 2, 'brand-deal': 2 },
    archetypes: { Beloved: 'Wholesome Streamer', Relatable: 'Couch Co-op Pal', Controversial: 'Rage Streamer', Infamous: 'Toxic Legend', Notorious: 'Banned Forever' },
    trendPool: NICHE_TRENDS['Gaming'].map((t) => t.tag),
    nicheContent: 'game-clip',
    miniGameFlavour: 'Freeze the highlight frame',
    rivalId: 'rage-streamer',
    signatureSteps: ['old-console', 'gaming-desk', 'gaming-rig', 'battle-station'],
    nicheItems: ['led-strips', 'figurine-shelf', 'gaming-chair', 'second-monitor'],
    peakSeason: 'Game Expo (date OPEN)',
    troubleLeaning: ['Burnout', 'Legal'],
  },
  {
    id: 'Travel',
    name: 'Travel',
    fantasy: 'Eat and roam for a living: food and places',
    strength: 'Big sponsor deals: higher pay, and brand deals open a tier early',
    weakness: 'Posts cost more: each post has a production cost paid up front',
    affinity: { photo: 2, 'short-video': 3, livestream: 1, collab: 2, 'brand-deal': 3 },
    archetypes: { Beloved: 'Comfort Cook', Relatable: 'Street-Food Buddy', Controversial: 'Brutal Critic', Infamous: 'Tourist Menace', Notorious: 'Banned Abroad' },
    trendPool: NICHE_TRENDS['Travel'].map((t) => t.tag),
    nicheContent: 'taste-test',
    miniGameFlavour: 'Plate the dish',
    rivalId: 'harsh-critic',
    signatureSteps: ['hot-plate', 'kitchen-counter', 'kitchen-island', 'chefs-kitchen'],
    nicheItems: ['spice-rack', 'souvenir-shelf', 'globe', 'suitcase-stack'],
    peakSeason: 'Summer Festival (date OPEN)',
    troubleLeaning: ['Legal', 'Burnout'],
  },
  {
    id: 'Sport',
    name: 'Sport',
    fantasy: 'Turn sweat into a following',
    strength: 'Haters convert to fans faster when you moderate',
    weakness: 'Higher burnout risk: back-to-back posts add Burnout Heat',
    affinity: { photo: 2, 'short-video': 3, livestream: 2, collab: 2, 'brand-deal': 2 },
    archetypes: { Beloved: 'Gentle Coach', Relatable: 'Gym Buddy', Controversial: 'Drill Sergeant', Infamous: 'Supplement Scammer', Notorious: 'Snake-Oil Coach' },
    trendPool: NICHE_TRENDS['Sport'].map((t) => t.tag),
    nicheContent: 'workout-challenge',
    miniGameFlavour: 'Hold the pose at peak form',
    rivalId: 'supplement-guru',
    signatureSteps: ['yoga-mat', 'dumbbell-rack', 'gym-rack', 'full-home-gym'],
    nicheItems: ['yoga-blocks', 'mirror-wall', 'smoothie-bar', 'punch-bag'],
    peakSeason: 'Resolution Week (date OPEN)',
    troubleLeaning: ['Burnout', 'Obsession'],
  },
];

export function findNiche(id: string): NicheDef {
  return NICHES.find((n) => n.id === id) ?? NICHES[0];
}

/** "Travel (Travel)": the SD name with the player's word for it. */
export function nicheLabel(id: string): string {
  const n = findNiche(id);
  return n.alias ? `${n.name} (${n.alias})` : n.name;
}

export const AFFINITY_LABEL: Record<1 | 2 | 3, string> = { 1: 'weak', 2: 'good', 3: 'native' };

/** Hybrid tags for a secondary niche (SD 4.9). Pairings not listed have none. */
export const HYBRIDS: { pair: [string, string]; tag: string }[] = [
  { pair: ['Fashion', 'Sport'], tag: 'Athleisure' },
  { pair: ['Fashion', 'Travel'], tag: 'Jet-Set' },
  { pair: ['Travel', 'Comedy'], tag: 'Kitchen Chaos' },
  { pair: ['Gaming', 'Comedy'], tag: 'Chaos Gamer' },
  { pair: ['Sport', 'Travel'], tag: 'Meal Prep' },
  // Not in the SD table; named Dec 15.
  { pair: ['Fashion', 'Comedy'], tag: 'Camp Icon' },
  { pair: ['Fashion', 'Gaming'], tag: 'Cosplay Royalty' },
  { pair: ['Gaming', 'Sport'], tag: 'Esports Athlete' },
  { pair: ['Gaming', 'Travel'], tag: 'Snack Streamer' },
  { pair: ['Comedy', 'Sport'], tag: 'Gym Clown' },
];

export function hybridTag(a: string, b: string | null): string | null {
  if (!b) return null;
  return HYBRIDS.find((h) => (h.pair[0] === a && h.pair[1] === b) || (h.pair[0] === b && h.pair[1] === a))?.tag ?? null;
}
