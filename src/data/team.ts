// ─────────────────────────────────────────────────────────────
// TEAM (SD chapter 5; Milestone 5, decided Dec 14).
//   Roles: Manager, Editor, Moderator (one of each at a time).
//   Staff tiers 1–4 open with the creator's tier; candidates change
//   weekly; a hiring fee; skill grows weekly up to potential, and the
//   wage grows with it. Numbers live in config/economyConfig.ts.
// Names and notes are PLACEHOLDERS.
// ─────────────────────────────────────────────────────────────

import type { StaffTier } from '../config/economyConfig';

export type TeamRole = 'Manager' | 'Moderator' | 'Editor';

/** What each role does (decided Dec 14; Editor and Manager detail comes later). */
export const ROLES: { role: TeamRole; benefit: string }[] = [
  { role: 'Moderator', benefit: 'Checks your comments every night, so your Night slot is free. More skill: more Heat removed and more haters won over.' },
  { role: 'Editor', benefit: 'Edits your posts, so every post is better quality. More skill: a bigger boost.' },
  { role: 'Manager', benefit: 'Talks to brands for you. You can hold one more brand contract at a time. More skill: brands pay you more.' },
];

/** A hired staff member. The wage is worked out from skill (game/team.ts). */
export type StaffMember = {
  id: string;
  name: string;
  role: TeamRole;
  tier: StaffTier;
  skill: number;
  startSkill: number;
  potential: number;
  hiredDay: number;
  note: string;
  /** v0.8 (save v17): who they are in the staff roster (data/staffRoster.ts), for their picture. Unset: bots and older hires. */
  personId?: string;
};

export const STAFF_NAMES = [
  'Ari', 'Bea', 'Cal', 'Dani', 'Eli', 'Fen', 'Gio', 'Hana', 'Ivo', 'Jules', 'Kai', 'Lux', 'Mika', 'Noor', 'Oli', 'Pia',
  'Quinn', 'Remi', 'Sol', 'Tavi', 'Uma', 'Vik', 'Wren', 'Xan', 'Yuki', 'Zed',
];

export const STAFF_NOTES: Record<TeamRole, string[]> = {
  Moderator: ['I work best at night, so it suits me.', 'I stay polite, even with rude people.', 'I block spam as soon as I see it.', 'I read every comment, not just the top ones.'],
  Editor: ['I cut every video to the music.', 'I\'m good with colour and light.', 'I care a lot about clean captions.', 'I can fix footage that looks bad.'],
  Manager: ['I know a lot of people at brands.', 'I answer every email the same day.', 'I\'ve worked with big brands before.', 'I always ask for more money first.'],
};

/**
 * v0.5 Team pass (TM-04, decided Dec 15): the first Moderators (staff tier 2,
 * from Rising) are moderation bots: cheap, and they make a lot of mistakes.
 * PLACEHOLDER names and notes.
 */
export const MOD_BOT_NAMES = ['ModBot 2000', 'Filtr-9', 'CommentCop v2', 'B.L.O.C.K.', 'TrollTrap Lite', 'Sentinel Jr.'];
export const MOD_BOT_NOTES = [
  'I block spam. Sometimes I block fans by mistake.',
  'I check for spam words. I miss some.',
  'I work all night and I cost very little.',
  'I am still learning who your real fans are.',
];
