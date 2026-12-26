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
  like: { name: tx('Likes your posts', 'Nge-like post-mu'), icon: 'heart' },
  invite: { name: tx('Invites you out', 'Ngajak kamu keluar'), icon: 'mail' },
  spark: { name: tx('Falls for you', 'Naksir kamu'), icon: 'sweet' },
  leave: { name: tx('Unfollows over drama', 'Unfollow kalau ada drama'), icon: 'close', bad: true },
};

export type PersonalityId = 'Hype' | 'Proud' | 'Chaotic' | 'Gentle' | 'Blunt' | 'Cocky' | 'Shy' | 'Steady';
export type Personality = { icon: IconName; line: string; loves: Reaction; hates: Reaction; leans: Record<LeanId, number> };

export const PERSONALITIES: Record<PersonalityId, Personality> = {
  Hype: { icon: 'star', line: tx('Yes first, questions later', 'Iya dulu, nanya belakangan'), loves: 'join', hates: 'argue', leans: { hangout: 1.6, collab: 1.2, follow: 1.2, like: 1.2, invite: 1.5, spark: 1, leave: 0.8 } },
  Proud: { icon: 'trophy', line: tx('Won\'t be easily impressed', 'Nggak gampang terkesan'), loves: 'cheer', hates: 'laugh', leans: { hangout: 0.7, collab: 0.7, follow: 0.7, like: 0.7, invite: 0.7, spark: 0.8, leave: 1.5 } },
  Chaotic: { icon: 'laugh', line: tx('Up for anything. Anything', 'Siap buat apa aja. Apa aja'), loves: 'laugh', hates: 'listen', leans: { hangout: 1.1, collab: 1.4, follow: 1.2, like: 0.8, invite: 1.3, spark: 1.2, leave: 0.6 } },
  Gentle: { icon: 'chill', line: tx('Notices everything you post', 'Memperhatikan semua post-mu'), loves: 'listen', hates: 'tease', leans: { hangout: 1.2, collab: 0.9, follow: 1.1, like: 1.4, invite: 1, spark: 1.1, leave: 1.2 } },
  Blunt: { icon: 'comment', line: tx('Says it to your face', 'Ngomong langsung ke muka'), loves: 'argue', hates: 'cheer', leans: { hangout: 0.8, collab: 1.2, follow: 0.8, like: 0.5, invite: 0.9, spark: 0.8, leave: 1.4 } },
  Cocky: { icon: 'spicy', line: tx('Waits for you to come over', 'Nunggu kamu yang nyamperin'), loves: 'tease', hates: 'join', leans: { hangout: 0.9, collab: 1, follow: 0.6, like: 0.9, invite: 1, spark: 1.4, leave: 1.1 } },
  Shy: { icon: 'night', line: tx('Likes from a distance', 'Suka dari jauh'), loves: 'join', hates: 'tease', leans: { hangout: 0.8, collab: 0.7, follow: 1.4, like: 1.6, invite: 0.5, spark: 0.8, leave: 0.8 } },
  Steady: { icon: 'bond', line: tx('Slow to start, never leaves', 'Awalnya pelan, tapi nggak pernah pergi'), loves: 'listen', hates: 'laugh', leans: { hangout: 1.1, collab: 1.1, follow: 0.9, like: 1, invite: 0.9, spark: 1, leave: 0.5 } },
};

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
