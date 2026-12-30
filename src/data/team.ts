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
  { role: 'Moderator', benefit: tx('Moderates every night, so your Night slot is free. More skill lowers more Heat and turns more haters into fans.', 'Memoderasi setiap malam, jadi slot Malam-mu bebas. Makin ahli, makin banyak Heat yang turun dan haters yang jadi fans.') },
  { role: 'Editor', benefit: tx('Makes every post better. More skill means better posts.', 'Meningkatkan kualitas semua post. Makin ahli, makin bagus hasilnya.') },
  { role: 'Manager', benefit: tx('Predicts how your posts will do and adds one brand contract. More skill means better predictions, more trends and better pay.', 'Memperkirakan hasil post-mu dan menambah satu kontrak brand. Makin ahli, makin lengkap perkiraannya, makin banyak tren yang diketahui, dan makin besar bayaranmu.') },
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
  Moderator: [tx('Works all night and gives every bot a name', 'Bekerja semalaman dan memberi nama setiap bot'), tx('Once made a troll apologize', 'Pernah membuat troll minta maaf'), tx('Blocked their own aunt', 'Pernah memblokir tantenya sendiri'), tx('Reads 4,000 comments before breakfast', 'Membaca 4.000 komentar sebelum sarapan')],
  Editor: [tx('Taps the beat on every table', 'Mengetuk irama di setiap meja'), tx('Edits the colors of their vacation photos', 'Mengedit warna foto liburannya sendiri'), tx('Left a restaurant because of the menu\'s font', 'Pernah meninggalkan restoran karena font menunya'), tx('Makes simple videos look like movies', 'Membuat video sederhana terlihat seperti film')],
  Manager: [tx('Knows someone who can help with anything', 'Selalu kenal orang yang bisa membantu'), tx('Answers every email right away', 'Langsung membalas setiap email'), tx('Sends brand managers birthday cakes', 'Mengirim kue ulang tahun ke para brand manager'), tx('Haggled at their own wedding', 'Menawar harga di pernikahannya sendiri')],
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
  tx('Works all night, but often misreads comments', 'Bekerja semalaman, tapi sering salah membaca komentar'),
  tx('Learned to talk by reading your comments', 'Belajar bicara dari kolom komentarmu'),
];
