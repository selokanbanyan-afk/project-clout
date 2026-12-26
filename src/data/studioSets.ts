// ─────────────────────────────────────────────────────────────
// STUDIO SETS (Milestone 7, M7-06, decided Dec 15): Studio's own
// upgrade. A set stands behind the filming spot and lets a home shoot
// count as another place for the trend's place score (20%,
// TREND_WEIGHTS.location). It adds no reach and no Heat: the post is
// still shot at home, so real locations stay better for reach.
// Sold at the Equipment store. Needs room: only from the City
// apartment (home tier 4) up. Owned sets are kept when moving; in a
// smaller home the set comes down until there is room again.
// Taxed like furniture (part of the household value).
// PLACEHOLDER names and prices. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { LocationId } from './locations';

export type StudioSet = {
  id: string;
  name: string;
  blurb: string;
  price: number;
  /** The places this set stands in for, for trend matching. */
  standsFor: LocationId[];
};

/** The lowest home tier with room for a set. */
export const STUDIO_SET_MIN_HOME_TIER = 4;

export const STUDIO_SETS: StudioSet[] = [
  { id: 'garden-wall', name: 'Garden wall', blurb: 'A wall of plants and lights. Home posts match park trends in front of it.', price: 300, standsFor: ['park'] },
  { id: 'thrift-rack', name: 'Thrift-rack corner', blurb: 'A rail of second-hand clothes. Home posts match thrift shop trends.', price: 450, standsFor: ['thrift'] },
  { id: 'graffiti-wall', name: 'Graffiti wall', blurb: 'A painted brick wall. Home posts match street trends.', price: 700, standsFor: ['street'] },
  { id: 'skyline-mural', name: 'Skyline mural', blurb: 'A huge printed skyline. Home posts match landmark trends, with no risk of trouble.', price: 1_200, standsFor: ['landmark'] },
  { id: 'green-screen', name: 'Green screen', blurb: 'One screen for park, thrift shop and street trends. It doesn\'t do landmarks.', price: 1_500, standsFor: ['park', 'thrift', 'street'] },
];

export function findStudioSet(id: string | null | undefined): StudioSet | undefined {
  return id ? STUDIO_SETS.find((s) => s.id === id) : undefined;
}
