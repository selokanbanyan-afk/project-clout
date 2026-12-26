// ─────────────────────────────────────────────────────────────
// CREATORS AND BRANDS in Flaunt (SD 2.7–2.10). All fictional.
// M11: creators are built from data/people.ts (one Person each).
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { ReputationBand, TierName } from '../config/gameConfig';
import { REPUTATION_LINES } from '../config/eventsConfig';
import { PEOPLE } from './people';

export type Creator = {
  id: string;
  handle: string;
  niche: string;
  repBand: ReputationBand;
  /** Followers as a multiple of the player's (rivals track the player, SD 2.8). */
  followerFactor: number;
  /** A fixed follower count instead of a multiple (M11: the Best Friend). */
  fixedFollowers?: number;
  /** Both rivals carry this; only the player's own rival (rivalFor) acts as one (M11, S-D5). */
  isRival?: boolean;
  isBestFriend?: boolean;
  /** Posts in the feed's daily rotation (M11: the six creators v0.6 had). */
  inRotation?: boolean;
  bio: string;
  /** What they usually post (SD 2.15 kinds). */
  postKind: 'photo' | 'video' | 'stream';
  /** PLACEHOLDER captions for generated posts (Milestone 3, O-12), used in turn. */
  captions: string[];
  /** The rival only: captions by the player's niche. */
  nicheCaptions?: Record<string, string[]>;
};

/** A reputation band from an account's hater share (the player's lines, SD 3.4). */
function bandOf(score: number): ReputationBand {
  return (REPUTATION_LINES.find((l) => score < l.below) ?? REPUTATION_LINES[REPUTATION_LINES.length - 1]).band;
}

/** M11: every Flaunt account belongs to a Person (data/people.ts); this flat view keeps older callers working. */
export const CREATORS: Creator[] = PEOPLE.map((p) => ({
  id: p.id,
  handle: p.account.handle,
  niche: p.account.niche,
  repBand: bandOf(p.account.repScore),
  followerFactor: p.account.followerFactor,
  fixedFollowers: p.account.fixedFollowers,
  isRival: p.kind === 'rival' || undefined,
  isBestFriend: p.kind === 'bestFriend' || undefined,
  inRotation: p.account.inRotation,
  bio: p.account.bio,
  postKind: p.account.postKind,
  captions: p.account.captions,
  nicheCaptions: p.account.nicheCaptions,
}));

export type Brand = {
  id: string;
  name: string;
  wants: string;
};

export const BRANDS: Brand[] = [
  { id: 'sunny-soda', name: 'Sunny Soda', wants: 'A fruit soda brand. Wants creators people like (Beloved or Relatable), in any niche, from Micro' },
  { id: 'edgewave', name: 'Edgewave Energy', wants: 'An energy drink brand. Wants creators people argue about (Controversial or Infamous)' },
  { id: 'threadbare', name: 'ThreadBare', wants: 'An affordable clothing brand. Wants Fashion creators, best of all in the trending style' },
  { id: 'luxelane', name: 'LuxeLane Couture', wants: 'A luxury fashion house. Wants Fashion creators from Celebrity, with low Heat' },
  { id: 'pocket-pixel', name: 'Pocket Pixel', wants: 'A gadget brand. Wants creators who review products' },
];

export type OfferType = 'Gifted post' | 'Paid shout-out' | 'Brand deal' | 'Brand contract' | 'Ambassador';

/** Brand offers (SD 2.10). `fitRule` names the placeholder check in game/selectors.ts. */
export type OfferDef = {
  id: string;
  brandId: string;
  type: OfferType;
  minTier: TierName;
  reward: string;
  /** A wardrobe item the brand sends on acceptance (gifted clothing). */
  giftItemId?: string;
  /** Extra money on completion, if any (a floor: paid shout-outs scale with followers, Milestone 5). */
  pay?: number;
  payPerFollower?: number;
  /**
   * Brand contract (Milestone 5, decided Dec 14: passive earnings with goals):
   * a fee every night for `days`, while the player posts `posts` Brand deal
   * posts for this brand before the end. Missing the goal ends the pay.
   */
  contract?: { days: number; posts: number; feePerFollower: number };
  requirement: string;
  dueInDays: number;
  fitRule: 'family' | 'edgy' | 'fashion-trend' | 'couture' | 'reviewer';
};

export const OFFERS: OfferDef[] = [
  {
    id: 'threadbare-gift',
    brandId: 'threadbare',
    type: 'Gifted post',
    minTier: 'Micro',
    reward: 'A free Y2K butterfly top',
    giftItemId: 'tb-butterfly-top',
    requirement: 'ThreadBare sells affordable clothes. Make one Gifted post about the top they send you.',
    dueInDays: 3,
    fitRule: 'fashion-trend',
  },
  {
    id: 'sunny-gift',
    brandId: 'sunny-soda',
    type: 'Gifted post',
    minTier: 'Micro',
    reward: 'A free Sunny Soda cap',
    requirement: 'Sunny Soda makes fruit soda. Make one Gifted post about it, and they give you the cap.',
    dueInDays: 3,
    fitRule: 'family',
  },
  {
    id: 'edgewave-shoutout',
    brandId: 'edgewave',
    type: 'Paid shout-out',
    minTier: 'Rising',
    reward: '$120 or more, and free Edgewave shades',
    pay: 120,
    requirement: 'Edgewave makes energy drinks. Make one Gifted post about them. They like creators people argue about.',
    dueInDays: 3,
    fitRule: 'edgy',
  },
  {
    id: 'pocket-pixel-review',
    brandId: 'pocket-pixel',
    type: 'Paid shout-out',
    minTier: 'Rising',
    reward: '$80 or more, and a free Pocket Pixel pin',
    pay: 80,
    requirement: 'Pocket Pixel makes gadgets. Make one Gifted post about one. They only pick product reviewers.',
    dueInDays: 4,
    fitRule: 'reviewer',
  },
  // Brand contracts (Milestone 5): passive nightly fees with a posting goal. PLACEHOLDER brands and rates.
  {
    id: 'threadbare-contract',
    brandId: 'threadbare',
    type: 'Brand contract',
    minTier: 'Influencer',
    reward: 'Paid every night for 14 days',
    requirement: 'Make 3 Brand deal posts for ThreadBare, an affordable clothing brand, in 14 days.',
    dueInDays: 14,
    fitRule: 'fashion-trend',
    contract: { days: 14, posts: 3, feePerFollower: 0.002 },
  },
  {
    id: 'sunny-contract',
    brandId: 'sunny-soda',
    type: 'Brand contract',
    minTier: 'Influencer',
    reward: 'Paid every night for 7 days',
    requirement: 'Make 2 Brand deal posts for Sunny Soda, a fruit soda brand, in 7 days.',
    dueInDays: 7,
    fitRule: 'family',
    contract: { days: 7, posts: 2, feePerFollower: 0.0015 },
  },
  {
    id: 'edgewave-contract',
    brandId: 'edgewave',
    type: 'Brand contract',
    minTier: 'Influencer',
    reward: 'Paid every night for 10 days',
    requirement: 'Make 4 Brand deal posts for Edgewave, an energy drink brand, in 10 days.',
    dueInDays: 10,
    fitRule: 'edgy',
    contract: { days: 10, posts: 4, feePerFollower: 0.0025 },
  },
  {
    id: 'luxelane-ambassador',
    brandId: 'luxelane',
    type: 'Ambassador',
    minTier: 'Celebrity',
    reward: 'Paid every night for 28 days',
    requirement: 'Make 8 Brand deal posts for LuxeLane, a luxury fashion house, in 28 days.',
    dueInDays: 28,
    fitRule: 'couture',
    contract: { days: 28, posts: 8, feePerFollower: 0.003 },
  },
];

export function findCreator(id: string): Creator | undefined {
  return CREATORS.find((c) => c.id === id);
}
export function findBrand(id: string): Brand | undefined {
  return BRANDS.find((b) => b.id === id);
}
export function findOffer(id: string): OfferDef | undefined {
  return OFFERS.find((o) => o.id === id);
}
