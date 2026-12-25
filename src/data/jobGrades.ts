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
    { name: 'Store takeover', description: 'You stock the shelves, fans fill the aisles.', scene: 'shopping-mall' },
    { name: 'Flagship opening', description: 'You cut the ribbon. Then you still do the shelves.', scene: 'stores' },
  ],
  'waiting-tables': [
    { name: 'Guest waiter night', description: 'Same tray, better tips, more selfies.', scene: 'cafe-terrace' },
    { name: 'Gala dinner host', description: 'Black tie. You carry one plate per table, very slowly.', scene: 'hotel-lobby' },
  ],
  factory: [
    { name: 'Merch quality check', description: 'A long day approving things with your face on them.', scene: 'office' },
    { name: 'Product line launch', description: 'Your name on the box, so your eyes on every box.', scene: 'office' },
  ],
  'boutique-shift': [
    { name: 'Styling session', description: 'Clients book you, not the shop.', scene: 'boutique' },
    { name: 'Private styling', description: 'One client, eleven rails, no photos allowed.', scene: 'shopping-mall' },
  ],
  'charity-drive': [
    { name: 'Charity drive host', description: 'Beloved only. You bring the crowd, and still stack the boxes.', scene: 'city-park' },
    { name: 'Charity gala host', description: 'Beloved only. The boxes are nicer here.', scene: 'hotel-lobby' },
  ],
  'flyer-promo': [
    { name: 'Sketchy app launch', description: 'Controversial or worse. The app is still "totally legit".', scene: 'night-market' },
    { name: 'Shady brand launch', description: 'Controversial or worse. The contract is one page. It is blank.', scene: 'rooftop' },
  ],
  'open-mic': [
    { name: 'Comedy club set', description: 'Your name is on the poster, spelled nearly right.', scene: 'rooftop' },
    { name: 'Theatre special', description: 'One mic, one stool, two thousand seats.', scene: 'cinema' },
  ],
  'internet-cafe': [
    { name: 'Gaming café host', description: 'Regulars want a photo. The PCs still freeze.', scene: 'electronics-store' },
    { name: 'Tournament host', description: 'The big stage. The PCs freeze here too.', scene: 'shopping-mall' },
  ],
  'street-food-stall': [
    { name: 'Food truck takeover', description: 'Your menu for a day, and a queue round the block.', scene: 'waterfront' },
    { name: 'Food festival headliner', description: 'They came for the food. They say.', scene: 'city-park' },
  ],
  'gym-front-desk': [
    { name: 'Guest trainer day', description: 'You lead the class and wipe the machines.', scene: 'gym' },
    { name: 'Celebrity boot camp', description: 'Sold out. Everyone is filming, nobody is running.', scene: 'beach' },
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
