// ─────────────────────────────────────────────────────────────
// SHOOTING LOCATIONS (D-03, replaces SD 1.3's "risky extras"):
// where a post is shot. Each location has its own trade-off:
//   reach      multiplies discovery (who finds the post), 1 = none
//   trendFit   trends it is relevant to (lowercase); counts towards
//              trend compatibility with TREND_WEIGHTS.location
//   heat       Heat it adds, with its own trouble type; none = safe
//   tag        the action tag chance events read (SD 1.8)
// Safer spots give smaller rewards; riskier ones more reach for Heat.
//
// PLACEHOLDERS (OPEN): the list and every number. M12-3 added the
// 28 places drawn in the Neon Editorial package (scenes in data/sceneMap.ts). City street and
// Landmark keep the old extras' Heat (location tag, landmark).
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';

/** The first five keep their v0.5 ids (saves and trends use them); places added in M12 use the scene engine's ids. */
export type LocationId =
  | 'home' | 'park' | 'thrift' | 'street' | 'landmark'
  | 'city-park' | 'public-park' | 'garden' | 'beach' | 'waterfront' | 'camping'
  | 'stores' | 'cafe-terrace' | 'night-market' | 'mystery-van' | 'rooftop'
  | 'shopping-mall' | 'convenience-store' | 'cafe' | 'restaurant' | 'library' | 'museum' | 'gym'
  | 'office' | 'real-estate-office' | 'hotel-lobby' | 'cinema'
  | 'furniture-store' | 'boutique' | 'electronics-store' | 'bakery' | 'florist' | 'pizza-place';

/** The composer's location groups (M12-3): a row of chips above the location grid. */
export type LocationGroup = 'outdoors' | 'town' | 'indoors' | 'shops';
export const LOCATION_GROUPS: { id: LocationGroup; name: string }[] = [
  { id: 'outdoors', name: 'Outdoors' },
  { id: 'town', name: 'Town' },
  { id: 'indoors', name: 'Indoors' },
  { id: 'shops', name: 'Shops' },
];

export type LocationDef = {
  id: LocationId;
  name: string;
  group: LocationGroup;
  reach: number;
  heat?: { points: number; trouble: TroubleType };
  tag?: string;
  trendFit: string[];
  /**
   * Which of the five v0.5 places this one counts as for trends (data/trends.ts
   * names only those five; M6-22's mapping: café, library → home; mall → street;
   * gallery, rooftop → landmark; beach → park). OPEN: trends naming the new places.
   */
  trendAs?: LocationId[];
  /** Which content option makes it available ('location' or 'landmark'); none = always. */
  needs?: 'location' | 'landmark';
  /** The post's caption here (M10 expansion, decision B12: fixed, by location only, for now). SAFE TO EXPERIMENT. */
  caption: string;
};

type Extra = Omit<LocationDef, 'id' | 'name' | 'group' | 'trendFit' | 'caption'>;
const at = (group: LocationGroup) => (id: LocationId, name: string, trendFit: string[], caption: string, extra: Partial<Extra> = {}): LocationDef =>
  ({ id, name, group, reach: 1, trendFit, caption, needs: 'location', ...extra });
const out = at('outdoors'), town = at('town'), inside = at('indoors'), shop = at('shops');

export const LOCATIONS: LocationDef[] = [
  { id: 'home', name: 'Home', group: 'indoors', reach: 1, trendFit: ['minimalist'], caption: 'cozy day in ✨' },
  { id: 'park', name: 'Park', group: 'outdoors', reach: 1, trendFit: ['cottagecore', 'sporty'], needs: 'location', caption: 'touching grass 🌿' },
  { id: 'thrift', name: 'Thrift shop', group: 'shops', reach: 1, trendFit: ['y2k', 'grunge', 'vintage'], needs: 'location', caption: 'thrifted the whole fit' },
  { id: 'street', name: 'City street', group: 'town', reach: 1.15, heat: { points: 4, trouble: 'Obsession' }, tag: 'risk:location', trendFit: ['grunge', 'streetwear'], needs: 'location', caption: 'city mode on 🏙️' },
  { id: 'landmark', name: 'Landmark', group: 'town', reach: 1.35, heat: { points: 20, trouble: 'Legal' }, tag: 'risk:landmark', trendFit: [], needs: 'landmark', caption: 'had to get the shot 📸' },
  // M12-3: the places drawn in the Neon Editorial package. PLACEHOLDERS (OPEN): every number.
  out('city-park', 'City park', ['cottagecore', 'sporty'], 'golden hour stroll', { trendAs: ['park'] }),
  out('public-park', 'Public park', ['sporty', 'casual'], 'park day 🌳', { trendAs: ['park'] }),
  out('garden', 'Garden', ['cottagecore'], 'in my garden era 🌸', { trendAs: ['park'] }),
  out('beach', 'Beach', ['sporty', 'y2k'], 'salt in my hair 🌊', { reach: 1.1, trendAs: ['park'] }),
  out('waterfront', 'Scenic waterfront', ['minimalist', 'preppy'], 'views for days', { reach: 1.1, trendAs: ['park'] }),
  out('camping', 'Camping', ['cottagecore', 'sporty'], 'off grid (for a night) ⛺', { reach: 1.1, trendAs: ['park'] }),
  town('stores', 'High street', ['streetwear', 'preppy'], 'window shopping 🛍️', { reach: 1.05, trendAs: ['street'] }),
  town('cafe-terrace', 'Café terrace', ['preppy', 'casual'], 'coffee outside ☕', { trendAs: ['home'] }),
  town('night-market', 'Night market', ['streetwear', 'y2k'], 'snack crawl 🏮', { reach: 1.15, heat: { points: 4, trouble: 'Obsession' }, tag: 'risk:location', trendAs: ['street'] }),
  town('mystery-van', 'Mystery Van', ['y2k', 'vintage'], 'what is in the box 👀', { reach: 1.1, trendAs: ['thrift'] }),
  town('rooftop', 'Rooftop', ['edgy', 'formal'], 'above it all 🌇', { reach: 1.25, heat: { points: 8, trouble: 'Legal' }, tag: 'risk:location', trendAs: ['landmark'] }),
  inside('shopping-mall', 'Shopping mall', ['streetwear', 'y2k'], 'mall rat forever', { reach: 1.05, trendAs: ['street'] }),
  inside('cafe', 'Café', ['preppy', 'artsy'], 'latte art > me', { trendAs: ['home'] }),
  inside('restaurant', 'Restaurant', ['formal'], 'dinner is served 🍝', { reach: 1.1, trendAs: ['home'] }),
  inside('library', 'Library', ['preppy', 'vintage'], 'shh, studying 📚', { trendAs: ['home'] }),
  inside('museum', 'Gallery', ['artsy', 'minimalist'], 'museum fit 🖼️', { reach: 1.2, trendAs: ['landmark'] }),
  inside('gym', 'Gym', ['sporty'], 'leg day (sadly)', { trendAs: ['park'] }),
  inside('office', 'Office', ['formal', 'minimalist'], 'corporate baddie', { trendAs: ['home'] }),
  inside('real-estate-office', 'Real-estate office', ['formal'], 'manifesting the penthouse', { trendAs: ['home'] }),
  inside('hotel-lobby', 'Hotel lobby', ['formal', 'minimalist'], 'checked in ✨', { reach: 1.2, trendAs: ['landmark'] }),
  inside('cinema', 'Cinema', ['artsy', 'edgy'], 'no spoilers 🍿', { reach: 1.05, trendAs: ['street'] }),
  shop('convenience-store', 'Corner shop', ['grunge', 'streetwear'], 'midnight snack run', { trendAs: ['street'] }),
  shop('furniture-store', 'Furniture store', ['minimalist'], 'picking my dream couch 🛋️', { trendAs: ['home'] }),
  shop('boutique', 'Boutique', ['preppy', 'formal'], 'try-on haul 👗', { reach: 1.1, trendAs: ['thrift'] }),
  shop('electronics-store', 'Electronics store', ['y2k'], 'new gear who dis', { trendAs: ['home'] }),
  shop('bakery', 'Bakery', ['cottagecore', 'vintage'], 'carbs are self care 🥐', { trendAs: ['home'] }),
  shop('florist', 'Florist', ['cottagecore'], 'bought myself flowers 💐', { trendAs: ['park'] }),
  shop('pizza-place', 'Pizza place', ['casual', 'streetwear'], 'one slice, two slice 🍕', { trendAs: ['street'] }),
];

/** The places a location counts as for today's trend: itself, plus its v0.5 stand-ins. */
export function trendPlaces(id: LocationId): LocationId[] {
  return [id, ...(findLocation(id).trendAs ?? [])];
}

/** Reach shown as arrows: ▲ for a small boost, ▲▲ for a big one. */
export function reachArrows(reach: number): string {
  return reach >= 1.3 ? '▲▲' : reach > 1 ? '▲' : '';
}

export function findLocation(id: LocationId): LocationDef {
  return LOCATIONS.find((l) => l.id === id) ?? LOCATIONS[0];
}
