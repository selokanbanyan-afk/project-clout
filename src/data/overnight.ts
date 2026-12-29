// ─────────────────────────────────────────────────────────────
// LEAVE IT COOKING (v0.9, ADR-090): at bedtime the player leaves one of
// today's posts running. Its result is the first thing in the morning.
// How wild it can go follows the post's vibe (config/overnightConfig.ts).
// {n} is a number of people. PLACEHOLDER text; SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { ToneId } from './actions';

export type OvernightResult = 'cold' | 'warm' | 'boiled';

export const OVERNIGHT_LINES: Record<OvernightResult, Record<ToneId, string[]>> = {
  cold: {
    wholesome: [tx('{n} people saw it and scrolled past', '{n} orang lihat, terus lanjut scroll'), tx('Everyone was asleep, so few people saw it', 'Semua orang tidur, jadi sedikit yang lihat')],
    neutral: [tx('The algorithm barely showed it to anyone', 'Algoritmanya nyaris nggak nunjukin ke siapa-siapa'), tx('{n} people saw it, but few liked it', '{n} orang lihat, tapi sedikit yang suka')],
    spicy: [tx('{n} people woke up annoyed by it', '{n} orang bangun tidur langsung kesal lihat ini'), tx('A group chat made fun of you at 3 a.m.', 'Satu grup chat ngetawain kamu jam 3 pagi')],
  },
  warm: {
    wholesome: [tx('{n} aunties shared it overnight', '{n} tante nge-share ini semalam'), tx('{n} people sent it to their moms', '{n} orang ngirim ini ke ibunya')],
    neutral: [tx('{n} people saw it over breakfast', '{n} orang lihat post-mu pas sarapan'), tx('It got shared in {n} group chats', 'Di-share ke {n} grup chat')],
    spicy: [tx('{n} people are politely arguing about it', '{n} orang debat soal ini dengan sopan'), tx('People are split, but {n} of them love it', 'Ada yang nggak suka, tapi {n} orang suka banget')],
  },
  boiled: {
    wholesome: [tx('A nurse shared it, then {n} more nurses did', 'Satu perawat nge-share, lalu {n} perawat ikut'), tx('{n} people were moved to tears by it', '{n} orang nangis terharu')],
    neutral: [tx('Someone famous liked it, then {n} more people did', 'Orang terkenal nge-like, lalu {n} orang ikutan'), tx('{n} people woke up to your post everywhere', '{n} orang bangun dan post-mu ada di mana-mana')],
    spicy: [tx('{n} people argued, and most took your side', '{n} orang ribut, kebanyakan membelamu'), tx('Someone made a remix, and {n} people love it', 'Ada yang bikin remix, dan {n} orang suka')],
  },
};
