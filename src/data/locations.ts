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
// PLACEHOLDERS (OPEN): the list and every number. City street and
// Landmark keep the old extras' Heat (location tag, landmark).
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';

export type LocationId = 'home' | 'park' | 'thrift' | 'street' | 'landmark';

export type LocationDef = {
  id: LocationId;
  name: string;
  reach: number;
  heat?: { points: number; trouble: TroubleType };
  tag?: string;
  trendFit: string[];
  /** Which content option makes it available ('location' or 'landmark'); none = always. */
  needs?: 'location' | 'landmark';
  /** The post's caption here (M10 expansion, decision B12: fixed, by location only, for now). SAFE TO EXPERIMENT. */
  caption: string;
};

export const LOCATIONS: LocationDef[] = [
  { id: 'home', name: 'Home', reach: 1, trendFit: ['minimalist'], caption: 'cozy day in ✨' },
  { id: 'park', name: 'Park', reach: 1, trendFit: ['cottagecore', 'sporty'], needs: 'location', caption: 'touching grass 🌿' },
  { id: 'thrift', name: 'Thrift shop', reach: 1, trendFit: ['y2k', 'grunge', 'vintage'], needs: 'location', caption: 'thrifted the whole fit' },
  { id: 'street', name: 'City street', reach: 1.15, heat: { points: 4, trouble: 'Obsession' }, tag: 'risk:location', trendFit: ['grunge', 'streetwear'], needs: 'location', caption: 'city mode on 🏙️' },
  { id: 'landmark', name: 'Landmark', reach: 1.35, heat: { points: 20, trouble: 'Legal' }, tag: 'risk:landmark', trendFit: [], needs: 'landmark', caption: 'had to get the shot 📸' },
];

/** Reach shown as arrows: ▲ for a small boost, ▲▲ for a big one. */
export function reachArrows(reach: number): string {
  return reach >= 1.3 ? '▲▲' : reach > 1 ? '▲' : '';
}

export function findLocation(id: LocationId): LocationDef {
  return LOCATIONS.find((l) => l.id === id) ?? LOCATIONS[0];
}
