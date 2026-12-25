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

import type { IconName } from '../components/Icon';
import type { DaySlot } from '../config/gameConfig';

/** The Action tabs an effect can help. */
export type SlotUse = 'content' | 'jobs' | 'hangouts';

export type SlotMood = { name: string; does: string; icon: IconName; helps: SlotUse };

export const SLOT_MOODS: Record<DaySlot, SlotMood> = {
  Morning: { name: 'Good company', does: 'Hangouts bring you closer', icon: 'duo', helps: 'hangouts' },
  Afternoon: { name: 'Payday', does: 'Jobs pay more', icon: 'money', helps: 'jobs' },
  Evening: { name: 'Prime time', does: 'Posts reach further', icon: 'views', helps: 'content' },
  Night: { name: 'Wild card', does: 'Posts flop or fly', icon: 'dice', helps: 'content' },
};

/** What the night did to a post, on its result. */
export const NIGHT_WORDS = { fly: 'The night loved it', flop: 'The night roasted it', /** A flop that still reached everyone (Popular or better). */ both: 'Hate-watched by everyone' };

export type CarryKind = 'uniform' | 'buzz' | 'friend' | 'coffee' | 'notes' | 'high';

/** `name`: {item} is the job's item, {who} the friend. `next`: what to do with it. `did`: on the result that used it. */
export type CarryDef = { name: string; icon: IconName; next: string; did: string; helps: SlotUse[] };

export const CARRIES: Record<CarryKind, CarryDef> = {
  uniform: { name: '{item}', icon: 'style', next: 'Post or hang out in it', did: 'Still wearing it', helps: ['content', 'hangouts'] },
  buzz: { name: 'Recognised', icon: 'star', next: 'Better tips at a job', did: 'They saw your post', helps: ['jobs'] },
  friend: { name: '{who} tags along', icon: 'duo', next: 'Joins your next post', did: 'In your post', helps: ['content'] },
  coffee: { name: 'Caffeinated', icon: 'food', next: 'Easier mini-game', did: 'Steady-ish hands', helps: ['content', 'jobs'] },
  notes: { name: 'Read the room', icon: 'comment', next: 'Post with fewer haters', did: 'Fewer haters', helps: ['content'] },
  high: { name: 'Crowd still here', icon: 'viral', next: 'Post: better odds of Popular', did: 'The crowd stayed', helps: ['content'] },
};

/** Every job (data/actions.ts JOBS) needs one. */
export const JOB_ITEM: Record<string, string> = {
  'convenience-store': 'Name tag',
  'waiting-tables': 'Apron',
  factory: 'Hairnet',
  'boutique-shift': 'Tape measure',
  'paid-photoshoot': 'Studio make-up',
  'lookbook-shoot': 'Borrowed coat',
  'charity-drive': 'Volunteer vest',
  'festival-crew': 'Crew pass',
  'flyer-promo': 'Mascot head',
  'open-mic': 'Mic you kept',
  'internet-cafe': 'Headset',
  'street-food-stall': 'Greasy apron',
  'gym-front-desk': 'Sweatband',
  'casino-promo': 'Sequin jacket',
};

/** The caption of a post made straight from a job. */
export const DAY_IN_LIFE = 'Day in the life. Yes, I am still wearing the {item}.';
