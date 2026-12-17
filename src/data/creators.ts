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
  { id: 'sunny-soda', name: 'Sunny Soda', wants: 'Beloved or Relatable, any niche, Micro+' },
  { id: 'edgewave', name: 'Edgewave Energy', wants: 'Controversial or Infamous, Gaming or Comedy' },
  { id: 'threadbare', name: 'ThreadBare', wants: 'Fashion, wearing the trending style' },
  { id: 'luxelane', name: 'LuxeLane Couture', wants: 'Fashion, Celebrity+, Calm or Buzzing Heat' },
  { id: 'pocket-pixel', name: 'Pocket Pixel', wants: 'Product Reviewer or Gaming' },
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
    reward: 'A free Y2K butterfly top for your wardrobe',
    giftItemId: 'tb-butterfly-top',
    requirement: 'Wear the gifted piece in the post',
    dueInDays: 3,
    fitRule: 'fashion-trend',
  },
  {
    id: 'sunny-gift',
    brandId: 'sunny-soda',
    type: 'Gifted post',
    minTier: 'Micro',
    reward: 'A crate of Sunny Soda (a prop for your post)',
    requirement: 'Post with the can in shot',
    dueInDays: 3,
    fitRule: 'family',
  },
  {
    id: 'edgewave-shoutout',
    brandId: 'edgewave',
    type: 'Paid shout-out',
    minTier: 'Rising',
    reward: '$120 and a free can',
    pay: 120,
    requirement: 'A spicy brief',
    dueInDays: 3,
    fitRule: 'edgy',
  },
  {
    id: 'pocket-pixel-review',
    brandId: 'pocket-pixel',
    type: 'Paid shout-out',
    minTier: 'Rising',
    reward: 'A review unit and a small fee',
    pay: 80,
    requirement: 'An honest review',
    dueInDays: 4,
    fitRule: 'reviewer',
  },
  // Brand contracts (Milestone 5): passive nightly fees with a posting goal. PLACEHOLDER brands and rates.
  {
    id: 'threadbare-contract',
    brandId: 'threadbare',
    type: 'Brand contract',
    minTier: 'Influencer',
    reward: 'A nightly fee for 14 days',
    requirement: 'Three Brand deal posts for Threadbare in 14 days',
    dueInDays: 14,
    fitRule: 'fashion-trend',
    contract: { days: 14, posts: 3, feePerFollower: 0.002 },
  },
  {
    id: 'sunny-contract',
    brandId: 'sunny-soda',
    type: 'Brand contract',
    minTier: 'Influencer',
    reward: 'A nightly fee for 7 days',
    requirement: 'Two Brand deal posts for Sunny Soda in 7 days',
    dueInDays: 7,
    fitRule: 'family',
    contract: { days: 7, posts: 2, feePerFollower: 0.0015 },
  },
  {
    id: 'edgewave-contract',
    brandId: 'edgewave',
    type: 'Brand contract',
    minTier: 'Influencer',
    reward: 'A big nightly fee for 10 days',
    requirement: 'Four spicy Brand deal posts for Edgewave in 10 days',
    dueInDays: 10,
    fitRule: 'edgy',
    contract: { days: 10, posts: 4, feePerFollower: 0.0025 },
  },
  {
    id: 'luxelane-ambassador',
    brandId: 'luxelane',
    type: 'Ambassador',
    minTier: 'Celebrity',
    reward: 'A nightly fee for a whole season',
    requirement: 'Eight Brand deal posts for Luxelane in 28 days',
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
