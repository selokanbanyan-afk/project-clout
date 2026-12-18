// ─────────────────────────────────────────────────────────────
// POST PICTURES (v0.8, M13-4): where other creators shoot, and the
// place tags every picture carries. The player's posts are shot where
// the composer said; a creator's post picks a place from their
// niche's list (by the post, so it never changes), sometimes at home.
// SAFE TO EXPERIMENT: add or swap places (data/locations.ts ids).
// ─────────────────────────────────────────────────────────────

import type { ToneId } from './actions';
import type { LocationId } from './locations';

/** Where each niche's creators shoot. 'home' = their own home (its tier follows their followers). */
export const NICHE_SPOTS: Record<string, LocationId[]> = {
  Fashion: ['boutique', 'stores', 'street', 'hotel-lobby', 'rooftop', 'museum', 'shopping-mall', 'home'],
  Gaming: ['electronics-store', 'cinema', 'convenience-store', 'night-market', 'pizza-place', 'home', 'home'],
  Travel: ['beach', 'waterfront', 'camping', 'night-market', 'cafe-terrace', 'restaurant', 'landmark', 'hotel-lobby'],
  Sport: ['gym', 'public-park', 'city-park', 'beach', 'waterfront', 'home'],
  Comedy: ['pizza-place', 'convenience-store', 'cinema', 'street', 'bakery', 'home'],
};
export const DEFAULT_SPOTS: LocationId[] = ['cafe', 'city-park', 'street', 'home'];

/**
 * v0.8 (lead, Dec 17): creators' captions follow their place too. A creator writes in the tone of their own
 * reputation (their hater share, `Account.repScore`): under 15% wholesome, from 35% spicy, else neutral.
 * PLACEHOLDER thresholds.
 */
export const CREATOR_TONE = { wholesomeBelow: 0.15, spicyFrom: 0.35 };

export function creatorTone(repScore: number): ToneId {
  return repScore < CREATOR_TONE.wholesomeBelow ? 'wholesome' : repScore >= CREATOR_TONE.spicyFrom ? 'spicy' : 'neutral';
}

/** Where a creator's post is shot: a place from their niche's list, picked by the post (so it never changes). */
export function creatorSpot(niche: string, postId: string): LocationId {
  const spots = NICHE_SPOTS[niche] ?? DEFAULT_SPOTS;
  let h = 0;
  for (const ch of postId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return spots[h % spots.length];
}

/** A creator's home tier (0–7) from their followers: the same steps as the player's homes, roughly. PLACEHOLDER. */
export const CREATOR_HOME_STEPS = [0, 500, 2_000, 10_000, 50_000, 200_000, 1_000_000, 5_000_000];

/** The hashtag each place adds to its pictures (shown on the picture, with the place's name). */
export const PLACE_TAG: Record<LocationId, string> = {
  home: '#athome', park: '#parkday', thrift: '#thrifted', street: '#citystyle', landmark: '#bucketlist',
  'city-park': '#goldenhour', 'public-park': '#parklife', garden: '#gardenlife', beach: '#beachday', waterfront: '#waterfront', camping: '#offgrid',
  stores: '#highstreet', 'cafe-terrace': '#coffeeoutside', 'night-market': '#nightmarket', 'mystery-van': '#mysteryvan', rooftop: '#rooftopviews',
  'shopping-mall': '#mallday', 'convenience-store': '#snackrun', cafe: '#cafelife', restaurant: '#dinnerdate', library: '#studygram', museum: '#artgallery', gym: '#gymtime',
  office: '#9to5', 'real-estate-office': '#househunting', 'hotel-lobby': '#hotellife', cinema: '#movienight',
  'furniture-store': '#homedecor', boutique: '#tryon', 'electronics-store': '#newgear', bakery: '#freshbaked', florist: '#flowers', 'pizza-place': '#pizzanight',
};

/** Faces for creators' pictures, picked by the post. */
export const SHOT_FACES = ['happy', 'smug', 'delighted', 'calm'];

/** Poses that suit each kind of post (game pose ids). */
export const SHOT_POSES: Record<string, string[]> = {
  photo: ['hips', 'model_stand', 'over_shoulder', 'peace', 'hair_flip', 'runway', 'lean', 'heart_hands'],
  video: ['wave', 'point', 'vlog', 'show_product', 'clap', 'shrug', 'jump', 'finger_guns'],
  stream: ['sit_phone', 'phone', 'think', 'arms_crossed', 'fist_pump', 'sit_relaxed'],
};
