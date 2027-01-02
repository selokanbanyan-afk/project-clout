// ─────────────────────────────────────────────────────────────
// PERSONALITIES (v0.9, ADR-090): one pool of eight. Everyone in the
// network has one of them (PERSONALITY_OF), and it decides
//   loves, hates   the reaction that lands or misses in a hangout
//   leans          how likely they are to do something, against anyone
//                  else: 1 = like everybody, 1.5 = half as likely again.
//                  Only chances; no rule and no amount changes.
//   their words    data/voices.ts
// Give someone another personality, or change a lean, right here.
// Keep each lean near 1 on average over everybody (a test checks it), so
// the game as a whole stays as hard as it was. PLACEHOLDER. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { IconName } from '../components/Icon';

export type Reaction = 'laugh' | 'argue' | 'cheer' | 'listen' | 'tease' | 'join';

export type LeanId = 'hangout' | 'collab' | 'follow' | 'like' | 'invite' | 'spark' | 'leave';
/** What each lean is about, for the chips on a profile. `bad`: more of it is bad for the player. */
export const LEANS: Record<LeanId, { name: string; icon: IconName; bad?: boolean }> = {
  hangout: { name: tx('Says yes to hangouts', 'Mau diajak nongkrong'), icon: 'duo' },
  collab: { name: tx('Says yes to collabs', 'Mau diajak collab'), icon: 'camera' },
  follow: { name: tx('Follows back', 'Follow balik'), icon: 'follow' },
  like: { name: tx('Likes your posts', 'Menyukai post-mu'), icon: 'heart' },
  invite: { name: tx('Invites you out', 'Mengajakmu keluar'), icon: 'mail' },
  spark: { name: tx('Falls for you', 'Jatuh cinta'), icon: 'sweet' },
  leave: { name: tx('Unfollows over drama', 'Unfollow kalau ada drama'), icon: 'close', bad: true },
};

export type PersonalityId = 'Hype' | 'Proud' | 'Chaotic' | 'Gentle' | 'Blunt' | 'Cocky' | 'Shy' | 'Steady';
export type Personality = { icon: IconName; line: string; loves: Reaction; hates: Reaction; leans: Record<LeanId, number> };

export const PERSONALITIES: Record<PersonalityId, Personality> = {
  Hype: { icon: 'star', line: tx('Often says yes to plans and invites you out. You get closer when you join in, less close when you argue.', 'Sering mau diajak dan sering mengajakmu. Makin dekat kalau kamu ikut serta, menjauh kalau kamu mendebat.'), loves: 'join', hates: 'argue', leans: { hangout: 1.6, collab: 1.2, follow: 1.2, like: 1.2, invite: 1.5, spark: 1, leave: 0.8 } },
  Proud: { icon: 'trophy', line: tx('Hard to get close to, and quicker to unfollow over drama. You get closer when you cheer them on, less close when you laugh.', 'Sulit didekati, dan lebih cepat unfollow kalau ada drama. Makin dekat kalau kamu menyemangati, menjauh kalau kamu tertawa.'), loves: 'cheer', hates: 'laugh', leans: { hangout: 0.7, collab: 0.7, follow: 0.7, like: 0.7, invite: 0.7, spark: 0.8, leave: 1.5 } },
  Chaotic: { icon: 'laugh', line: tx('Often says yes to collabs and rarely unfollows over drama. You get closer when you laugh, less close when you only listen.', 'Sering mau diajak collab dan jarang unfollow karena drama. Makin dekat kalau kamu tertawa, menjauh kalau kamu hanya mendengarkan.'), loves: 'laugh', hates: 'listen', leans: { hangout: 1.1, collab: 1.4, follow: 1.2, like: 0.8, invite: 1.3, spark: 1.2, leave: 0.6 } },
  Gentle: { icon: 'chill', line: tx('Often likes your posts, but may unfollow over drama. You get closer when you listen, less close when you tease.', 'Sering menyukai post-mu, tapi bisa unfollow kalau ada drama. Makin dekat kalau kamu mendengarkan, menjauh kalau kamu meledek.'), loves: 'listen', hates: 'tease', leans: { hangout: 1.2, collab: 0.9, follow: 1.1, like: 1.4, invite: 1, spark: 1.1, leave: 1.2 } },
  Blunt: { icon: 'comment', line: tx('Rarely likes your posts and is quicker to unfollow over drama. You get closer when you argue, less close when you cheer.', 'Jarang menyukai post-mu dan lebih cepat unfollow kalau ada drama. Makin dekat kalau kamu mendebat, menjauh kalau kamu menyemangati.'), loves: 'argue', hates: 'cheer', leans: { hangout: 0.8, collab: 1.2, follow: 0.8, like: 0.5, invite: 0.9, spark: 0.8, leave: 1.4 } },
  Cocky: { icon: 'spicy', line: tx('Rarely follows back. You get closer when you tease them, less close when you join in.', 'Jarang follow balik. Makin dekat kalau kamu meledek, menjauh kalau kamu ikut serta.'), loves: 'tease', hates: 'join', leans: { hangout: 0.9, collab: 1, follow: 0.6, like: 0.9, invite: 1, spark: 1.4, leave: 1.1 } },
  Shy: { icon: 'night', line: tx('Often follows back and likes your posts, but rarely invites you out. You get closer when you join in, less close when you tease.', 'Sering follow balik dan menyukai post-mu, tapi jarang mengajakmu keluar. Makin dekat kalau kamu ikut serta, menjauh kalau kamu meledek.'), loves: 'join', hates: 'tease', leans: { hangout: 0.8, collab: 0.7, follow: 1.4, like: 1.6, invite: 0.5, spark: 0.8, leave: 0.8 } },
  Steady: { icon: 'bond', line: tx('Rarely unfollows you over drama. You get closer when you listen, less close when you laugh.', 'Jarang unfollow karena drama. Makin dekat kalau kamu mendengarkan, menjauh kalau kamu tertawa.'), loves: 'listen', hates: 'laugh', leans: { hangout: 1.1, collab: 1.1, follow: 0.9, like: 1, invite: 0.9, spark: 1, leave: 0.5 } },
};

/**
 * In Indonesian these people say "gue / lo": the chaotic, the cocky and the
 * blunt. Everybody else says "aku / kamu". The same person talks the same way
 * everywhere: in the Inbox, under a post and face to face (ADR-108).
 * Lines several people share are written with gue and lo; `spoken`
 * (game/personality.ts) swaps the words for everyone who isn't in this list.
 */
export const SAYS_GUE = new Set(['rio', 'kiki', 'bea', 'joke-thief', 'rage-streamer', 'nova', 'dae', 'theo', 'sol', 'harsh-critic', 'ivy', 'hana', 'marcus', 'royale']);

export const PERSONALITY_OF: Record<string, PersonalityId> = {
  brian: 'Hype', beth: 'Hype', lena: 'Hype', tori: 'Hype', 'supplement-guru': 'Hype',
  sasha: 'Proud', simon: 'Proud', imani: 'Proud', kofi: 'Proud', lux: 'Proud',
  rio: 'Chaotic', kiki: 'Chaotic', bea: 'Chaotic', 'joke-thief': 'Chaotic', 'rage-streamer': 'Chaotic',
  june: 'Gentle', noor: 'Gentle', wren: 'Gentle', priya: 'Gentle',
  'harsh-critic': 'Blunt', ivy: 'Blunt', hana: 'Blunt', marcus: 'Blunt',
  nova: 'Cocky', dae: 'Cocky', theo: 'Cocky', sol: 'Cocky',
  ash: 'Shy', sam: 'Shy', raven: 'Shy', otto: 'Shy',
  felix: 'Steady', cruz: 'Steady', arjun: 'Steady', min: 'Steady',
};
