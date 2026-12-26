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
  Morning: { name: tx('Good company', 'Teman ngobrol'), does: tx('Hangouts bring you closer', 'Nongkrong bikin makin dekat'), icon: 'duo', helps: 'hangouts' },
  Afternoon: { name: tx('Payday', 'Jam cuan'), does: tx('Jobs pay more', 'Kerja dibayar lebih'), icon: 'money', helps: 'jobs' },
  Evening: { name: tx('Prime time', 'Jam ramai'), does: tx('Posts reach further', 'Post menjangkau lebih jauh'), icon: 'views', helps: 'content' },
  Night: { name: tx('Wild card', 'Untung-untungan'), does: tx('Posts flop or fly', 'Post bisa gagal atau meledak'), icon: 'dice', helps: 'content' },
};

/** What the night did to a post, on its result. */
export const NIGHT_WORDS = { fly: tx('The night loved it', 'Malam suka post ini'), flop: tx('The night roasted it', 'Malam nge-roast post ini'), /** A flop that still reached everyone (Popular or better). */ both: tx('Hate-watched by everyone', 'Ditonton semua orang sambil kesal') };

export type CarryKind = 'uniform' | 'buzz' | 'friend' | 'coffee' | 'notes' | 'high';

/** `name`: {item} is the job's item, {who} the friend. `next`: what to do with it. `did`: on the result that used it. */
export type CarryDef = { name: string; icon: IconName; next: string; did: string; helps: SlotUse[] };

export const CARRIES: Record<CarryKind, CarryDef> = {
  uniform: { name: tx('{item}', '{item}'), icon: 'style', next: tx('Post or hang out in it', 'Post atau nongkrong pakai ini'), did: tx('Still wearing it', 'Masih dipakai'), helps: ['content', 'hangouts'] },
  buzz: { name: tx('Recognized', 'Dikenali orang'), icon: 'star', next: tx('Better tips at a job', 'Tip kerja lebih besar'), did: tx('They saw your post', 'Mereka lihat post-mu'), helps: ['jobs'] },
  friend: { name: tx('{who} tags along', '{who} ikut'), icon: 'duo', next: tx('Joins your next post', 'Ikut di post berikutnya'), did: tx('In your post', 'Ada di post-mu'), helps: ['content'] },
  coffee: { name: tx('Caffeinated', 'Habis ngopi'), icon: 'food', next: tx('Easier mini-game', 'Mini-game lebih gampang'), did: tx('Steady-ish hands', 'Tangan lumayan stabil'), helps: ['content', 'jobs'] },
  notes: { name: tx('Read the room', 'Paham suasana'), icon: 'comment', next: tx('Post with fewer haters', 'Post dengan lebih sedikit haters'), did: tx('Fewer haters', 'Haters berkurang'), helps: ['content'] },
  high: { name: tx('Crowd still here', 'Orangnya masih ramai'), icon: 'viral', next: tx('Post: better odds of Popular', 'Peluang Populer lebih besar'), did: tx('The crowd stayed', 'Orangnya nggak bubar'), helps: ['content'] },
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
export const DAY_IN_LIFE = tx('day in the life. yes, i\'m still wearing the {item}', 'sehari bareng gue. iya, masih pake {item}');
