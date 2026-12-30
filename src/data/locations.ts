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

import type { DaySlot } from '../config/gameConfig';
import type { TroubleType } from '../config/gameConfig';
import type { BondLevel } from '../config/socialConfig';
import { tx } from '../text/language';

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
  { id: 'outdoors', name: tx('Outdoors', 'Luar ruangan') },
  { id: 'town', name: tx('Town', 'Kota') },
  { id: 'indoors', name: tx('Indoors', 'Dalam ruangan') },
  { id: 'shops', name: tx('Shops', 'Toko') },
];

/**
 * ADR-105: one way to open a place. `job`: work that shift. `buy`: buy something there (or move, for the property office).
 * `hang`: hang out at that spot. `meet`: Go out and meet whoever is there. `friend`: know an insider well enough.
 */
export type PlaceKey =
  | { how: 'job'; id: string }
  | { how: 'buy'; what: 'clothes' | 'designer' | 'furniture' | 'gear' | 'box' | 'home' }
  | { how: 'hang'; spot: string }
  | { how: 'meet' }
  | { how: 'friend'; who: string[]; level: BondLevel };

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
  /** ADR-106: only open in these parts of the day (the night market). */
  when?: DaySlot[];
  /** ADR-105: what opens this place for filming, any one of them (game/places.ts); none = open from the start. */
  opens?: PlaceKey[];
  // v0.8 (M13-3): captions moved to data/captions.ts, three per place (one per tone).
};

type Extra = Omit<LocationDef, 'id' | 'name' | 'group' | 'trendFit'>;
const at = (group: LocationGroup) => (id: LocationId, name: string, trendFit: string[], extra: Partial<Extra> = {}): LocationDef =>
  ({ id, name, group, reach: 1, trendFit, needs: 'location', ...extra });
const out = at('outdoors'), town = at('town'), inside = at('indoors'), shop = at('shops');

const job = (id: string): PlaceKey => ({ how: 'job', id }), buy = (what: Extract<PlaceKey, { how: 'buy' }>['what']): PlaceKey => ({ how: 'buy', what });
const hang = (spot: string): PlaceKey => ({ how: 'hang', spot }), knows = (level: BondLevel, ...who: string[]): PlaceKey => ({ how: 'friend', who, level });
const MEET: PlaceKey = { how: 'meet' };
/**
 * ADR-105: home and the park are open from the start; every other place opens by going there: a shift, something bought,
 * a hangout, or an insider for the special ones. The first key is the one a locked place shows. PLACEHOLDERS (OPEN).
 */
const OPENS: Partial<Record<LocationId, PlaceKey[]>> = {
  'convenience-store': [job('convenience-store'), MEET],
  restaurant: [job('waiting-tables'), hang('dinner'), MEET],
  thrift: [buy('clothes'), MEET],
  'electronics-store': [buy('gear'), job('internet-cafe'), MEET],
  'furniture-store': [buy('furniture')],
  'mystery-van': [buy('box'), MEET],
  'real-estate-office': [buy('home')],
  boutique: [buy('designer'), job('boutique-shift'), MEET],
  'public-park': [hang('park'), job('charity-drive'), MEET],
  'city-park': [hang('park'), job('festival-crew'), MEET],
  garden: [MEET, hang('picnic')],
  cafe: [hang('coffee'), MEET],
  'cafe-terrace': [hang('coffee'), MEET],
  'night-market': [hang('night-out'), job('street-food-stall'), MEET],
  gym: [MEET, job('gym-front-desk')],
  street: [MEET, job('flyer-promo')],
  waterfront: [MEET, job('lookbook-shoot')],
  cinema: [MEET, job('open-mic')],
  beach: [MEET], stores: [MEET], 'shopping-mall': [MEET], library: [MEET], bakery: [MEET], florist: [MEET], 'pizza-place': [MEET],
  // Insiders only: get to know the right person first.
  office: [knows('Acquainted', 'sol')],
  museum: [knows('Acquainted', 'hana')],
  'hotel-lobby': [knows('Acquainted', 'kofi'), job('casino-promo')],
  rooftop: [knows('Acquainted', 'imani'), hang('rooftop')],
  camping: [knows('Friend', 'wren', 'arjun')],
  landmark: [knows('Friend', 'harsh-critic', 'arjun', 'wren', 'sol'), job('paid-photoshoot')],
};

export const LOCATIONS: LocationDef[] = ([
  { id: 'home', name: tx('Home', 'Rumah'), group: 'indoors', reach: 1, trendFit: ['minimalist'] },
  { id: 'park', name: tx('Park', 'Taman'), group: 'outdoors', reach: 1, trendFit: ['cottagecore', 'sporty'], needs: 'location' },
  { id: 'thrift', name: tx('Thrift shop', 'Toko thrift'), group: 'shops', reach: 1, trendFit: ['y2k', 'grunge', 'vintage'], needs: 'location' },
  { id: 'street', name: tx('City street', 'Jalanan kota'), group: 'town', reach: 1.15, heat: { points: 4, trouble: 'Obsession' }, tag: 'risk:location', trendFit: ['grunge', 'streetwear'], needs: 'location' },
  { id: 'landmark', name: tx('Landmark', 'Landmark'), group: 'town', reach: 1.35, heat: { points: 20, trouble: 'Legal' }, tag: 'risk:landmark', trendFit: [], needs: 'landmark' },
  // M12-3: the places drawn in the Neon Editorial package. PLACEHOLDERS (OPEN): every number.
  out('city-park', tx('City park', 'Taman kota'), ['cottagecore', 'sporty'], { trendAs: ['park'] }),
  out('public-park', tx('Public park', 'Taman umum'), ['sporty', 'casual'], { trendAs: ['park'] }),
  out('garden', tx('Garden', 'Kebun'), ['cottagecore'], { trendAs: ['park'] }),
  out('beach', tx('Beach', 'Pantai'), ['sporty', 'y2k'], { reach: 1.1, trendAs: ['park'] }),
  out('waterfront', tx('Waterfront', 'Tepi air'), ['minimalist', 'preppy'], { reach: 1.1, trendAs: ['park'] }),
  out('camping', tx('Camping', 'Tempat kemah'), ['cottagecore', 'sporty'], { reach: 1.1, trendAs: ['park'] }),
  town('stores', tx('Main street', 'Jalan pertokoan'), ['streetwear', 'preppy'], { reach: 1.05, trendAs: ['street'] }),
  town('cafe-terrace', tx('Café terrace', 'Teras kafe'), ['preppy', 'casual'], { trendAs: ['home'] }),
  town('night-market', tx('Night market', 'Pasar malam'), ['streetwear', 'y2k'], { when: ['Evening', 'Night'], reach: 1.15, heat: { points: 4, trouble: 'Obsession' }, tag: 'risk:location', trendAs: ['street'] }),
  town('mystery-van', tx('Yin and Yang Van', 'Van Yin dan Yang'), ['y2k', 'vintage'], { reach: 1.1, trendAs: ['thrift'] }),
  town('rooftop', tx('Rooftop', 'Rooftop'), ['edgy', 'formal'], { reach: 1.25, heat: { points: 8, trouble: 'Legal' }, tag: 'risk:location', trendAs: ['landmark'] }),
  inside('shopping-mall', tx('Shopping mall', 'Mal'), ['streetwear', 'y2k'], { reach: 1.05, trendAs: ['street'] }),
  inside('cafe', tx('Café', 'Kafe'), ['preppy', 'artsy'], { trendAs: ['home'] }),
  inside('restaurant', tx('Restaurant', 'Restoran'), ['formal'], { reach: 1.1, trendAs: ['home'] }),
  inside('library', tx('Library', 'Perpustakaan'), ['preppy', 'vintage'], { trendAs: ['home'] }),
  inside('museum', tx('Gallery', 'Galeri'), ['artsy', 'minimalist'], { reach: 1.2, trendAs: ['landmark'] }),
  inside('gym', tx('Gym', 'Gym'), ['sporty'], { trendAs: ['park'] }),
  inside('office', tx('Office', 'Kantor'), ['formal', 'minimalist'], { trendAs: ['home'] }),
  inside('real-estate-office', tx('Real-Estate Office', 'Kantor properti'), ['formal'], { trendAs: ['home'] }),
  inside('hotel-lobby', tx('Hotel lobby', 'Lobi hotel'), ['formal', 'minimalist'], { reach: 1.2, trendAs: ['landmark'] }),
  inside('cinema', tx('Cinema', 'Bioskop'), ['artsy', 'edgy'], { reach: 1.05, trendAs: ['street'] }),
  shop('convenience-store', tx('Corner store', 'Minimarket'), ['grunge', 'streetwear'], { trendAs: ['street'] }),
  shop('furniture-store', tx('Furniture store', 'Toko furnitur'), ['minimalist'], { trendAs: ['home'] }),
  shop('boutique', tx('Clothing store', 'Toko baju'), ['preppy', 'formal'], { reach: 1.1, trendAs: ['thrift'] }),
  shop('electronics-store', tx('Equipment store', 'Toko peralatan'), ['y2k'], { trendAs: ['home'] }),
  shop('bakery', tx('Bakery', 'Toko roti'), ['cottagecore', 'vintage'], { trendAs: ['home'] }),
  shop('florist', tx('Florist', 'Toko bunga'), ['cottagecore'], { trendAs: ['park'] }),
  shop('pizza-place', tx('Pizza place', 'Kedai pizza'), ['casual', 'streetwear'], { trendAs: ['street'] }),
] as LocationDef[]).map((l) => ({ ...l, opens: OPENS[l.id] }));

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
