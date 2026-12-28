// ─────────────────────────────────────────────────────────────
// TEAM (SD chapter 5; Milestone 5, decided Dec 14).
//   Roles: Manager, Editor, Moderator (one of each at a time).
//   Staff tiers 1–4 open with the creator's tier; candidates change
//   weekly; a hiring fee; skill grows weekly up to potential, and the
//   wage grows with it. Numbers live in config/economyConfig.ts.
// Names and notes are PLACEHOLDERS.
// ─────────────────────────────────────────────────────────────

import type { StaffTier } from '../config/economyConfig';
import { tx } from '../text/language';

export type TeamRole = 'Manager' | 'Moderator' | 'Editor';

/** What each role does (decided Dec 14; Editor and Manager detail comes later). */
export const ROLES: { role: TeamRole; benefit: string }[] = [
  { role: 'Moderator', benefit: tx('Moderates every night, so your Night slot is free. More skill cools more Heat and wins over more haters.', 'Moderasi tiap malam, jadi slot Malam-mu bebas. Makin ahli, makin banyak Heat turun dan haters yang luluh.') },
  { role: 'Editor', benefit: tx('Makes every post better. More skill, better posts.', 'Bikin semua post lebih bagus. Makin ahli, makin bagus.') },
  { role: 'Manager', benefit: tx('Tells you more about how a post will do, and gets you one more brand contract. Better managers predict more, know more trends and bring better pay.', 'Memberi tahu lebih banyak soal hasil post, dan menambah satu kontrak brand. Makin hebat, makin banyak yang bisa diperkirakan, makin banyak tren yang dia tahu, dan bayaran makin besar.') },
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
  Moderator: [tx('Up all night. Names the bots', 'Begadang terus. Bot-nya dikasih nama satu-satu'), tx('Once made a troll apologize', 'Pernah bikin troll minta maaf'), tx('Blocked their own aunt', 'Pernah memblokir tantenya sendiri'), tx('Reads 4,000 comments before breakfast', 'Baca 4.000 komentar sebelum sarapan')],
  Editor: [tx('Taps the beat on every table', 'Selalu ngetuk meja ngikutin beat'), tx('Color grades their vacation photos', 'Foto liburan pun di-color grading'), tx('Left a restaurant over the menu\'s font', 'Pernah keluar restoran gara-gara font menunya'), tx('Made a sneeze look cinematic', 'Bisa bikin bersin jadi sinematik')],
  Manager: [tx('Has a "guy" for everything', 'Selalu punya "kenalan" untuk apa pun'), tx('Answers emails before you send them', 'Email dibalas sebelum kamu kirim'), tx('Sends brand managers birthday cakes', 'Kirim kue ultah ke semua brand manager'), tx('Haggled at their own wedding', 'Nawar harga di nikahannya sendiri')],
};

/**
 * v0.5 Team pass (TM-04, decided Dec 15): the first Moderators (staff tier 2,
 * from Rising) are moderation bots: cheap, and they make a lot of mistakes.
 * PLACEHOLDER names and notes.
 */
export const MOD_BOT_NAMES = ['ModBot 2000', 'Filtr-9', 'CommentCop v2', 'B.L.O.C.K.', 'TrollTrap Lite', 'Sentinel Jr.'];
export const MOD_BOT_NOTES = [
  tx('Blocked its own developer', 'Memblokir pembuatnya sendiri'),
  tx('Thinks every emoji is spam', 'Mengira semua emoji itu spam'),
  tx('Runs all night. Can\'t read', 'Jalan semalaman. Tidak bisa baca'),
  tx('Learned manners from your comments', 'Belajar sopan santun dari kolom komentarmu'),
];
