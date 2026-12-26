// ─────────────────────────────────────────────────────────────
// LEAVE IT COOKING (v0.9, ADR-090): at bedtime the player leaves one of
// today's posts running. Its result is the first thing in the morning.
// How wild it can go follows the post's vibe (config/overnightConfig.ts).
// {n} is a number of people. PLACEHOLDER text; SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../components/Icon';
import type { ToneId } from './actions';

export type OvernightResult = 'cold' | 'warm' | 'boiled';

export const OVERNIGHT_RISK: Record<ToneId, { name: string; icon: IconName }> = {
  wholesome: { name: 'Safe', icon: 'chill' },
  neutral: { name: 'Medium', icon: 'trend' },
  spicy: { name: 'Wild', icon: 'spicy' },
};

export const OVERNIGHT_LINES: Record<OvernightResult, Record<ToneId, string[]>> = {
  cold: {
    wholesome: ['{n} people scrolled past, gently', 'Everyone was asleep. Sweetly'],
    neutral: ['The algorithm went to bed early', '{n} people saw it. One yawned'],
    spicy: ['{n} people disagree about your hat', 'A group chat turned on you at 3 a.m.'],
  },
  warm: {
    wholesome: ['{n} aunties shared it overnight', '{n} people said "aw" out loud'],
    neutral: ['{n} people found it over breakfast', 'It got shared in {n} group chats'],
    spicy: ['{n} people are arguing. Nicely', 'Half of them love it. {n} of them'],
  },
  boiled: {
    wholesome: ['A nurse shared it. Then {n} nurses', '{n} people cried on a bus'],
    neutral: ['Somebody famous-ish liked it. {n} followed', '{n} people woke up to you'],
    spicy: ['{n} people picked a side. Mostly yours', 'It has a remix. {n} people can\'t stop'],
  },
};
