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
// the game as a whole stays as hard as it was. `line` says what the leans do. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../components/Icon';

export type Reaction = 'laugh' | 'argue' | 'cheer' | 'listen' | 'tease' | 'join';

export type LeanId = 'hangout' | 'collab' | 'follow' | 'like' | 'invite' | 'spark' | 'leave';
/** What each lean is about, for the chips on a profile. `bad`: more of it is bad for the player. */
export const LEANS: Record<LeanId, { name: string; icon: IconName; bad?: boolean }> = {
  hangout: { name: 'Says yes to hangouts', icon: 'duo' },
  collab: { name: 'Says yes to collabs', icon: 'camera' },
  follow: { name: 'Follows back', icon: 'follow' },
  like: { name: 'Likes your posts', icon: 'heart' },
  invite: { name: 'Invites you out', icon: 'mail' },
  spark: { name: 'Gets feelings for you', icon: 'sweet' },
  leave: { name: 'Unfollows over drama', icon: 'close', bad: true },
};

export type PersonalityId = 'Hype' | 'Proud' | 'Chaotic' | 'Gentle' | 'Blunt' | 'Cocky' | 'Shy' | 'Steady';
export type Personality = { icon: IconName; line: string; loves: Reaction; hates: Reaction; leans: Record<LeanId, number> };

export const PERSONALITIES: Record<PersonalityId, Personality> = {
  Hype: { icon: 'star', line: 'Says yes quickly and often invites you out', loves: 'join', hates: 'argue', leans: { hangout: 1.6, collab: 1.2, follow: 1.2, like: 1.2, invite: 1.5, spark: 1, leave: 0.8 } },
  Proud: { icon: 'trophy', line: 'Hard to win over, and leaves if there\'s drama', loves: 'cheer', hates: 'laugh', leans: { hangout: 0.7, collab: 0.7, follow: 0.7, like: 0.7, invite: 0.7, spark: 0.8, leave: 1.5 } },
  Chaotic: { icon: 'laugh', line: 'Up for almost anything, even when there\'s drama', loves: 'laugh', hates: 'listen', leans: { hangout: 1.1, collab: 1.4, follow: 1.2, like: 0.8, invite: 1.3, spark: 1.2, leave: 0.6 } },
  Gentle: { icon: 'chill', line: 'Kind, and likes a lot of your posts', loves: 'listen', hates: 'tease', leans: { hangout: 1.2, collab: 0.9, follow: 1.1, like: 1.4, invite: 1, spark: 1.1, leave: 1.2 } },
  Blunt: { icon: 'comment', line: 'Honest, and hard to impress', loves: 'argue', hates: 'cheer', leans: { hangout: 0.8, collab: 1.2, follow: 0.8, like: 0.5, invite: 0.9, spark: 0.8, leave: 1.4 } },
  Cocky: { icon: 'spicy', line: 'Confident and flirty, but rarely follows back', loves: 'tease', hates: 'join', leans: { hangout: 0.9, collab: 1, follow: 0.6, like: 0.9, invite: 1, spark: 1.4, leave: 1.1 } },
  Shy: { icon: 'night', line: 'Quiet, but follows back and likes your posts', loves: 'join', hates: 'tease', leans: { hangout: 0.8, collab: 0.7, follow: 1.4, like: 1.6, invite: 0.5, spark: 0.8, leave: 0.8 } },
  Steady: { icon: 'bond', line: 'Loyal, and stays when things get messy', loves: 'listen', hates: 'laugh', leans: { hangout: 1.1, collab: 1.1, follow: 0.9, like: 1, invite: 0.9, spark: 1, leave: 0.5 } },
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
