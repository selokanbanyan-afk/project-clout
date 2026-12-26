// ─────────────────────────────────────────────────────────────
// JOB GRADES (v0.9, ADR-082): the everyday jobs grow up with you.
//
// A shift in the corner shop makes no sense, and no money, once you
// are famous. So each everyday job has two bigger versions of the
// same work, with the same mini-game: one from Rising, one from
// Celebrity. The job's id never changes (events, goals and the mini-
// game keep working); only its name, line, place and pay do.
// Pay: config/economyConfig.ts JOB_PAY_BY_TIER and JOB_PAY_FLOOR.
// Jobs that already pay by audience (shoots, festival, casino) are
// not here.
//
// SAFE TO EDIT: names, lines, and places (public/places/<id>.webp).
// ─────────────────────────────────────────────────────────────

import type { TierName } from '../config/gameConfig';
import { JOBS } from './actions';
import { JOB_SCENE } from './sceneMap';

export type JobGrade = { name: string; description: string; scene: string };

/** [from Rising, from Celebrity] */
export const JOB_GRADES: Record<string, [JobGrade, JobGrade]> = {
  'convenience-store': [
    { name: 'Store takeover', description: 'You run the corner shop for a day and stock the shelves while fans visit.', scene: 'shopping-mall' },
    { name: 'Flagship opening', description: 'You open a big new store, then help stock its shelves.', scene: 'stores' },
  ],
  'waiting-tables': [
    { name: 'Guest waiter night', description: 'You serve tables for a night as the famous guest. Better pay than a normal shift.', scene: 'cafe-terrace' },
    { name: 'Gala dinner host', description: 'You host a formal dinner and serve the guests at their tables.', scene: 'hotel-lobby' },
  ],
  factory: [
    { name: 'Merch quality check', description: 'You spend a long day checking your own merch for faults before it ships.', scene: 'office' },
    { name: 'Product line launch', description: 'You check the first boxes of a product with your name on it.', scene: 'office' },
  ],
  'boutique-shift': [
    { name: 'Styling session', description: 'Fashion job. Clients book you to pick their outfits.', scene: 'boutique' },
    { name: 'Private styling', description: 'Fashion job. One rich client pays you to pick their whole wardrobe.', scene: 'shopping-mall' },
  ],
  'charity-drive': [
    { name: 'Charity drive host', description: 'Beloved only. You host the charity drive and help pack the boxes. People notice.', scene: 'city-park' },
    { name: 'Charity gala host', description: 'Beloved only. You host a big charity evening and help pack the donations.', scene: 'hotel-lobby' },
  ],
  'flyer-promo': [
    { name: 'Sketchy app launch', description: 'Controversial or worse. You promote an app that may be a scam. It pays, but adds Heat.', scene: 'night-market' },
    { name: 'Shady brand launch', description: 'Controversial or worse. You promote a brand nobody can check. It pays, but adds Heat.', scene: 'rooftop' },
  ],
  'open-mic': [
    { name: 'Comedy club set', description: 'Comedy job. You perform at a proper club, with your name on the poster.', scene: 'rooftop' },
    { name: 'Theatre special', description: 'Comedy job. You perform your own show for two thousand people.', scene: 'cinema' },
  ],
  'internet-cafe': [
    { name: 'Gaming café host', description: 'Gaming job. You host a night at the café and fix the PCs that freeze.', scene: 'electronics-store' },
    { name: 'Tournament host', description: 'Gaming job. You host a big tournament and keep the PCs running.', scene: 'shopping-mall' },
  ],
  'street-food-stall': [
    { name: 'Food truck takeover', description: 'Travel job. You run a food truck for a day, with your own menu.', scene: 'waterfront' },
    { name: 'Food festival headliner', description: 'Travel job. You cook at a food festival, and the crowd comes to see you.', scene: 'city-park' },
  ],
  'gym-front-desk': [
    { name: 'Guest trainer day', description: 'Sport job. You lead a class at the gym and help keep it clean.', scene: 'gym' },
    { name: 'Celebrity boot camp', description: 'Sport job. You lead a sold-out workout on the beach.', scene: 'beach' },
  ],
};

const STEP: Record<TierName, 0 | 1 | 2> = { Nobody: 0, Micro: 0, Rising: 1, Influencer: 1, Celebrity: 2, Icon: 2 };

/** An everyday job's bigger version at this tier; undefined while it is still the plain job. */
export function jobGrade(id: string, tier: TierName): JobGrade | undefined {
  const step = STEP[tier];
  return step ? JOB_GRADES[id]?.[step - 1] : undefined;
}

/** What a job is called at this tier. Any other action keeps the name it is given. */
export function jobTitle(id: string, tier: TierName, plain = JOBS.find((j) => j.id === id)?.name ?? id): string {
  return jobGrade(id, tier)?.name ?? plain;
}

/** Where a job happens at this tier (a place id), for its picture and its mini-game. */
export function jobPlace(id: string, tier: TierName): string | undefined {
  return jobGrade(id, tier)?.scene ?? JOB_SCENE[id];
}
