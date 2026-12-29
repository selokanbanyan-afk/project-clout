// ─────────────────────────────────────────────────────────────
// EDIT BAY TAKES (ADR-105): the three clips the player cuts in the
// short video mini-game. They follow what is being filmed: the format
// picked in the composer (data/contentMoves.ts), the place, the time of
// day, and the series it is a part of. (The package's own list had a
// "Morning routine" at night.)
//
// A take's name is a Line (data/lines.ts), so it can ask for a time or a
// place. Every format needs at least three plain ones (a test checks).
// `beat`: seconds per pose. Poses: only ones public/minigames/src/edit-bay.js
// uses. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import { DAY_SLOTS } from '../config/gameConfig';
import { tx } from '../text/language';
import { fits, lineText, type Line } from './lines';

export type Take = { name: string; beat: number; poses: [pose: string, face: string][] };
type TakeSet = { beat: number; poses: Take['poses'][]; names: Line[] };

const TALK: Take['poses'][] = [
  [['present', 'smile'], ['point', 'happy'], ['think', 'calm'], ['shrug', 'smile']],
  [['wave', 'happy'], ['present', 'smile'], ['heart_hands', 'happy'], ['finger_guns', 'wink']],
  [['think', 'calm'], ['shrug', 'smile'], ['point', 'happy'], ['present', 'smile']],
];
const MODEL: Take['poses'][] = [
  [['model', 'smug'], ['hips', 'smile'], ['over_shoulder', 'wink'], ['strut', 'smug'], ['collar', 'smile']],
  [['hips', 'smile'], ['peace', 'wink'], ['chin_up', 'smug'], ['blow_kiss', 'kiss']],
  [['strut', 'smug'], ['over_shoulder', 'wink'], ['hair_flip', 'smug'], ['model', 'smile']],
];

/** By the format's id (data/contentMoves.ts, short-video). */
export const TAKES: Record<string, TakeSet> = {
  vlog: {
    beat: 1.1, poses: TALK,
    names: [
      { text: tx('Morning routine', 'Rutinitas pagi'), when: ['Morning'], at: ['home'] },
      { text: tx('Tonight\'s plan', 'Rencana malam ini'), when: ['Evening'] },
      { text: tx('Look at this place', 'Lihat tempat ini'), not: ['home'] },
      { text: tx('A tour of my room', 'Keliling kamarku'), at: ['home'] },
      tx('Hello, everyone', 'Halo semuanya'), tx('A small update', 'Sedikit kabar'), tx('Before I go', 'Sebelum pamit'),
    ],
  },
  dance: {
    beat: 0.3, poses: [[['bopA', 'happy'], ['bopB', 'happy'], ['bopA', 'smile'], ['bopB', 'smile']]],
    names: [tx('The first try', 'Percobaan pertama'), tx('The hard part', 'Bagian tersulit'), tx('The big finish', 'Gerakan penutup')],
  },
  outfit: {
    beat: 0.95, poses: MODEL,
    names: [tx('Outfit check', 'Cek outfit'), tx('Every detail', 'Detailnya'), tx('One last turn', 'Putar sekali lagi')],
  },
  walk: {
    beat: 0.9, poses: MODEL,
    names: [tx('The walk', 'Jalan santai'), tx('The turn', 'Berbalik badan'), tx('The slow one', 'Versi pelan')],
  },
  story: {
    beat: 1.1, poses: TALK,
    names: [tx('How it started', 'Awal ceritanya'), tx('Then this happened', 'Lalu terjadilah ini'), tx('How it ended', 'Akhir ceritanya')],
  },
};

/** The three takes of this video. `part`: the part of a series it is (1 to 3). */
export function takesFor(o: { move?: string; slot?: number; at?: string; part?: number }): Take[] {
  const set = TAKES[o.move ?? 'vlog'] ?? TAKES.vlog;
  const names = o.part
    ? [1, 2, 3].map((n) => tx(`Part ${o.part}, take ${n}`, `Bagian ${o.part}, take ${n}`))
    : set.names.filter((l) => fits(l, { slot: DAY_SLOTS[o.slot ?? -1], at: o.at })).slice(0, 3).map(lineText);
  return names.map((name, i) => ({ name, beat: set.beat, poses: set.poses[i % set.poses.length] }));
}
