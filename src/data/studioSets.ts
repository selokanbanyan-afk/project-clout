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
import { tx } from '../text/language';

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
  { id: 'garden-wall', name: tx('Garden wall', 'Dinding taman'), blurb: tx('Fake ivy, real fairy lights. Looks like a park on camera.', 'Tanaman palsu, lampu hias asli. Di kamera terlihat seperti taman.'), price: 300, standsFor: ['park'] },
  { id: 'thrift-rack', name: tx('Thrift-rack corner', 'Pojok rak thrift'), blurb: tx('A rail of secondhand finds and a hand-written price tag.', 'Satu rak baju bekas, lengkap dengan label harga tulisan tangan.'), price: 450, standsFor: ['thrift'] },
  { id: 'graffiti-wall', name: tx('Graffiti wall', 'Dinding grafiti'), blurb: tx('A painted brick wall, with the owner\'s permission.', 'Dinding bata bergambar, sudah seizin pemiliknya.'), price: 700, standsFor: ['street'] },
  { id: 'skyline-mural', name: tx('Skyline mural', 'Mural pemandangan kota'), blurb: tx('A famous skyline, printed huge. No security guard.', 'Pemandangan kota terkenal, dicetak besar. Tanpa satpam.'), price: 1_200, standsFor: ['landmark'] },
  { id: 'green-screen', name: tx('Green screen', 'Green screen'), blurb: tx('Be at the park, the thrift shop or the street. Landmarks still look fake.', 'Bisa menjadi taman, toko thrift, atau jalanan. Kalau landmark, masih terlihat palsu.'), price: 1_500, standsFor: ['park', 'thrift', 'street'] },
];

export function findStudioSet(id: string | null | undefined): StudioSet | undefined {
  return id ? STUDIO_SETS.find((s) => s.id === id) : undefined;
}
