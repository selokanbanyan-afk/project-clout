// ─────────────────────────────────────────────────────────────
// SLOTS THAT MATTER (v0.9, ADR-087): the words and pictures.
//
//   SLOT_MOODS   what each time of day is good at
//   CARRIES      what an action leaves for the next slot, and what uses it
//   JOB_ITEM     what you are still wearing or holding after each job
//
// Numbers: config/slotConfig.ts. Rules: game/slots.ts.
// PLACEHOLDER text; SAFE TO EDIT: names, lines, items. Keep them short:
// they sit on small chips.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { IconName } from '../components/Icon';
import type { DaySlot } from '../config/gameConfig';

/** The Action tabs an effect can help. */
export type SlotUse = 'content' | 'jobs' | 'hangouts';

export type SlotMood = { name: string; does: string; icon: IconName; helps: SlotUse };

export const SLOT_MOODS: Record<DaySlot, SlotMood> = {
  Morning: { name: tx('Good company', 'Teman ngobrol'), does: tx('Hangouts bring you closer', 'Nongkrong bikin lebih dekat'), icon: 'duo', helps: 'hangouts' },
  Afternoon: { name: tx('Payday', 'Jam cuan'), does: tx('Jobs pay more', 'Kerja dibayar lebih'), icon: 'money', helps: 'jobs' },
  Evening: { name: tx('Prime time', 'Jam ramai'), does: tx('Posts reach more people', 'Post menjangkau lebih banyak'), icon: 'views', helps: 'content' },
  Night: { name: tx('Wild card', 'Untung-untungan'), does: tx('Posts can flop or do great', 'Post bisa gagal atau sukses'), icon: 'dice', helps: 'content' },
};

/** What the night did to a post, on its result. */
export const NIGHT_WORDS = { fly: tx('This night post did well', 'Post malam ini sukses'), flop: tx('This night post did badly', 'Post malam ini gagal'), /** A flop that still reached everyone (Popular or better). */ both: tx('Many people disliked it', 'Banyak yang nggak suka') };

export type CarryKind = 'uniform' | 'buzz' | 'friend' | 'coffee' | 'notes' | 'high';

/** `name`: {item} is the job's item, {who} the friend. `next`: what to do with it. `did`: on the result that used it. */
export type CarryDef = { name: string; icon: IconName; next: string; did: string; helps: SlotUse[] };

export const CARRIES: Record<CarryKind, CarryDef> = {
  uniform: { name: tx('{item}', '{item}'), icon: 'style', next: tx('Post or hang out in it', 'Post atau nongkrong pakai ini'), did: tx('You\'re still wearing it', 'Masih kamu pakai'), helps: ['content', 'hangouts'] },
  buzz: { name: tx('Recognized', 'Dikenali orang'), icon: 'star', next: tx('Better tips at a job', 'Tip kerja lebih besar'), did: tx('They recognized you', 'Mereka mengenalimu'), helps: ['jobs'] },
  friend: { name: tx('{who} comes along', '{who} ikut'), icon: 'duo', next: tx('They join your next post', 'Dia ikut di post berikutnya'), did: tx('They were in your post', 'Dia ada di post-mu'), helps: ['content'] },
  coffee: { name: tx('Caffeinated', 'Habis ngopi'), icon: 'food', next: tx('Easier mini-game', 'Mini-game lebih gampang'), did: tx('Coffee made it easier', 'Lebih gampang karena kopi'), helps: ['content', 'jobs'] },
  notes: { name: tx('Read the room', 'Paham suasana'), icon: 'comment', next: tx('Next post gets fewer haters', 'Haters post berikut berkurang'), did: tx('You got fewer haters', 'Haters berkurang'), helps: ['content'] },
  high: { name: tx('People still watching', 'Orang masih nonton'), icon: 'viral', next: tx('Better chance to be Popular', 'Peluang Populer lebih besar'), did: tx('People kept watching', 'Orang tetap nonton'), helps: ['content'] },
};

/** Every job (data/actions.ts JOBS) needs one. */
export const JOB_ITEM: Record<string, string> = {
  'convenience-store': tx('Name tag', 'Papan nama'),
  'waiting-tables': tx('Apron', 'Celemek'),
  factory: tx('Hairnet', 'Jaring rambut'),
  'boutique-shift': tx('Tape measure', 'Meteran jahit'),
  'paid-photoshoot': tx('Studio makeup', 'Makeup studio'),
  'lookbook-shoot': tx('Borrowed coat', 'Mantel pinjaman'),
  'charity-drive': tx('Volunteer vest', 'Rompi relawan'),
  'festival-crew': tx('Crew pass', 'Kartu kru'),
  'flyer-promo': tx('Mascot head', 'Kepala maskot'),
  'open-mic': tx('Mic you kept', 'Mik yang kebawa'),
  'internet-cafe': tx('Headset', 'Headset'),
  'street-food-stall': tx('Greasy apron', 'Celemek berminyak'),
  'gym-front-desk': tx('Sweatband', 'Ikat kepala'),
  'casino-promo': tx('Sequin jacket', 'Jaket payet'),
};

/** The caption of a post made straight from a job. */
export const DAY_IN_LIFE = tx('this is my day at work, and i\'m still wearing the {item}', 'ini keseharian gue pas kerja, dan gue masih pake {item}');
