// ─────────────────────────────────────────────────────────────
// LEAVE IT COOKING (v0.9, ADR-090): at bedtime the player leaves one of
// today's posts running. Its result is the first thing in the morning.
// How wild it can go follows the post's vibe (config/overnightConfig.ts).
// {n} is a number of people. PLACEHOLDER text; SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { IconName } from '../components/Icon';
import type { ToneId } from './actions';

export type OvernightResult = 'cold' | 'warm' | 'boiled';

export const OVERNIGHT_RISK: Record<ToneId, { name: string; icon: IconName }> = {
  wholesome: { name: tx('Safe', 'Aman'), icon: 'chill' },
  neutral: { name: tx('Medium', 'Sedang'), icon: 'trend' },
  spicy: { name: tx('Wild', 'Liar'), icon: 'spicy' },
};

export const OVERNIGHT_LINES: Record<OvernightResult, Record<ToneId, string[]>> = {
  cold: {
    wholesome: [tx('{n} people scrolled past, gently', '{n} orang scroll lewat, pelan-pelan'), tx('Everyone was asleep. Sweet dreams', 'Semua orang udah tidur. Mimpi indah')],
    neutral: [tx('The algorithm went to bed early', 'Algoritmanya tidur duluan'), tx('{n} people saw it. One yawned', '{n} orang lihat. Satu nguap')],
    spicy: [tx('{n} people disagree about your hat', '{n} orang nggak setuju soal topimu'), tx('A group chat turned on you at 3 a.m.', 'Satu grup chat ngomongin kamu jam 3 pagi')],
  },
  warm: {
    wholesome: [tx('{n} aunties shared it overnight', '{n} tante-tante nge-share semalam'), tx('{n} people said "aw" out loud', '{n} orang bilang "aww" keras-keras')],
    neutral: [tx('{n} people found it over breakfast', '{n} orang nemu post-mu pas sarapan'), tx('It got shared in {n} group chats', 'Di-share ke {n} grup chat')],
    spicy: [tx('{n} people are arguing. Nicely', '{n} orang debat. Sopan kok'), tx('Half of them love it. That\'s {n} people', 'Separuhnya suka. Itu {n} orang')],
  },
  boiled: {
    wholesome: [tx('A nurse shared it. Then {n} nurses', 'Satu perawat nge-share. Terus {n} perawat'), tx('{n} people cried on a bus', '{n} orang nangis di bus')],
    neutral: [tx('Somebody sort of famous liked it. {n} followed', 'Di-like orang yang lumayan terkenal. {n} ikut'), tx('{n} people woke up to you', '{n} orang bangun dan lihat kamu')],
    spicy: [tx('{n} people picked a side. Mostly yours', '{n} orang pilih kubu. Kebanyakan kubumu'), tx('It has a remix. {n} people can\'t stop', 'Udah ada remix-nya. {n} orang ketagihan')],
  },
};
