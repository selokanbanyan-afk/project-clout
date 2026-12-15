// ─────────────────────────────────────────────────────────────
// CREATORS AND BRANDS in Flaunt (SD 2.7–2.10). All fictional.
// The other creators are the character kit's roster (SD 2.9);
// whether the roster's Sasha is @sasha.slays is OPEN (proposed yes).
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { ReputationBand, TierName } from '../config/gameConfig';

export type Creator = {
  id: string;
  handle: string;
  niche: string;
  repBand: ReputationBand;
  /** Followers as a multiple of the player's (rivals track the player, SD 2.8). */
  followerFactor: number;
  isRival?: boolean;
  bio: string;
  /** What they usually post (SD 2.15 kinds). */
  postKind: 'photo' | 'video' | 'stream';
  /** PLACEHOLDER captions for generated posts (Milestone 3, O-12), used in turn. */
  captions: string[];
};

export const CREATORS: Creator[] = [
  { id: 'sasha', handle: '@sasha.slays', niche: 'Fashion', repBand: 'Controversial', followerFactor: 1.5, isRival: true, bio: 'The copy accuser. Always wears it first. Allegedly.', postKind: 'photo', captions: ['trend? i AM the trend', 'wore it first. as usual', 'new fit, same queen', 'if you saw this somewhere else, it was here first'] },
  { id: 'lena', handle: '@lena.lifts', niche: 'Sport', repBand: 'Beloved', followerFactor: 1.1, bio: 'Morning workouts and very loud protein shakes.', postKind: 'video', captions: ['10-minute desk stretch', 'leg day, emotionally', 'protein shake taste test (pain)', 'morning run, 6am, why'] },
  { id: 'rio', handle: '@rio.creates', niche: 'Comedy', repBand: 'Relatable', followerFactor: 0.8, bio: 'Murals, bits and the occasional mural bit.', postKind: 'video', captions: ['painted a mural of my landlord (affectionate)', 'rating pigeons out of 10', 'this bit took 9 hours', 'my cat reviews my art'] },
  { id: 'priya', handle: '@priya.paints', niche: 'Fashion', repBand: 'Beloved', followerFactor: 0.6, bio: 'Hand-painted denim. Slow fashion, fast replies.', postKind: 'photo', captions: ['drying rack full of painted tees', 'hand-painted denim, round two', 'slow fashion, fast coffee', 'paint on everything i own'] },
  { id: 'june', handle: '@june.blooms', niche: 'Fashion', repBand: 'Relatable', followerFactor: 1.0, bio: 'Cottagecore every day of the year.', postKind: 'photo', captions: ['picnic fit, no picnic', 'linen season never ends', 'found the perfect meadow', 'flowers in my bag again'] },
  { id: 'nova', handle: '@nova.void', niche: 'Gaming', repBand: 'Controversial', followerFactor: 2.4, bio: 'Big name. Bigger opinions.', postKind: 'stream', captions: ['stream recap: 9 hours, 0 wins', 'hot take incoming', 'new setup tour', 'the chat chose violence'] },
  // Milestone 6: one rival per new niche (SD 4.4 archetypes). PLACEHOLDER handles and captions: characters are ours to design later.
  { id: 'joke-thief', handle: '@stolen.bits', niche: 'Comedy', repBand: 'Controversial', followerFactor: 1.5, isRival: true, bio: 'The joke thief. Posts your bit an hour later, louder.', postKind: 'video', captions: ['original joke (mine) (do not check)', 'did this bit first, probably', 'new sketch, familiar punchline', 'comedy is sharing. mostly yours'] },
  { id: 'rage-streamer', handle: '@rage.quit.rex', niche: 'Gaming', repBand: 'Infamous', followerFactor: 1.5, isRival: true, bio: 'The rage streamer. Loses loudly, every night.', postKind: 'stream', captions: ['the controller is broken (again)', '11 hour stream, 11 broken things', 'chat is wrong and i can prove it', 'not mad. typing in caps for fun'] },
  { id: 'harsh-critic', handle: '@zero.stars.ever', niche: 'Travel', repBand: 'Controversial', followerFactor: 1.5, isRival: true, bio: 'The critic who hates everything. Two stars is a compliment.', postKind: 'video', captions: ['one star. the napkin was damp', 'overrated: this whole city', 'ate it so you never have to', 'tourist trap review, part 40'] },
  { id: 'supplement-guru', handle: '@shake.guru', niche: 'Sport', repBand: 'Controversial', followerFactor: 1.5, isRival: true, bio: 'The supplement guru. Every problem is a shake.', postKind: 'video', captions: ['link in bio fixes everything', 'abs are a mindset (and a shake)', 'my secret? the code GURU10', 'cardio is a scam, buy this'] },
  { id: 'theo', handle: '@theo.drip', niche: 'Fashion', repBand: 'Relatable', followerFactor: 0.9, bio: 'Streetwear, sneakers, more sneakers.', postKind: 'video', captions: ['rating my sneakers out of 10 (all 10s)', 'fit check: streetwear edition', 'thrift haul, no regrets', 'laces: a deep dive'] },
];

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
