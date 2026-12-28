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
    wholesome: [tx('{n} people saw it and scrolled past', '{n} orang lihat, lalu scroll lewat'), tx('Everyone was asleep, so few people saw it', 'Semua orang tidur, jadi sedikit yang lihat')],
    neutral: [tx('The algorithm barely showed it to anyone', 'Algoritmanya hampir nggak menampilkannya'), tx('{n} people saw it, but few liked it', '{n} orang lihat, tapi sedikit yang suka')],
    spicy: [tx('{n} people complained about your hat', '{n} orang protes soal topimu'), tx('A group chat made fun of you at 3 a.m.', 'Satu grup chat ngetawain kamu jam 3 pagi')],
  },
  warm: {
    wholesome: [tx('{n} aunties shared it overnight', '{n} tante-tante nge-share semalam'), tx('{n} people found it sweet', '{n} orang bilang post-mu manis')],
    neutral: [tx('{n} people saw it over breakfast', '{n} orang lihat post-mu pas sarapan'), tx('It got shared in {n} group chats', 'Di-share ke {n} grup chat')],
    spicy: [tx('{n} people are politely arguing about it', '{n} orang debat soal ini dengan sopan'), tx('People are split, but {n} of them love it', 'Orang terbagi, tapi {n} orang suka')],
  },
  boiled: {
    wholesome: [tx('A nurse shared it, then {n} more nurses did', 'Satu perawat nge-share, lalu {n} perawat ikut'), tx('{n} people were moved to tears by it', '{n} orang nangis terharu')],
    neutral: [tx('Someone famous liked it, and {n} people followed', 'Orang terkenal nge-like, dan {n} orang ikut'), tx('{n} people woke up and saw your post', '{n} orang bangun dan lihat post-mu')],
    spicy: [tx('{n} people argued, and most took your side', '{n} orang ribut, kebanyakan membelamu'), tx('Someone made a remix, and {n} people love it', 'Ada yang bikin remix, dan {n} orang suka')],
  },
};
