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
    wholesome: [tx('{n} people saw it and scrolled past', '{n} orang melihatnya, lalu lanjut scroll'), tx('Almost everyone slept through it', 'Hampir semua orang sudah tidur waktu itu')],
    neutral: [tx('The algorithm hid it behind a cat video', 'Algoritma menguburnya di bawah video kucing'), tx('{n} people saw it. Few of them liked it', '{n} orang melihatnya, tapi sedikit yang suka')],
    spicy: [tx('{n} people woke up annoyed by it', '{n} orang bangun tidur dan langsung kesal karenanya'), tx('A group chat made fun of you at 3 a.m.', 'Sebuah grup chat menertawakanmu jam 3 pagi')],
  },
  warm: {
    wholesome: [tx('{n} aunties shared it overnight', '{n} tante membagikannya semalam'), tx('{n} people sent it to their moms', '{n} orang mengirimnya ke ibu mereka')],
    neutral: [tx('{n} people saw it over breakfast', '{n} orang melihatnya sambil sarapan'), tx('It got shared in {n} group chats', 'Dibagikan ke {n} grup chat')],
    spicy: [tx('{n} people are politely arguing about it', '{n} orang memperdebatkannya dengan sopan'), tx('People are split, but {n} of them love it', 'Pendapat orang terbelah, tapi {n} orang suka sekali')],
  },
  boiled: {
    wholesome: [tx('A nurse shared it. Then {n} more nurses did', 'Seorang perawat membagikannya. Lalu {n} perawat lain ikut'), tx('{n} people cried over it, the good kind', '{n} orang menangis karena terharu')],
    neutral: [tx('Someone famous liked it. {n} people copied them', 'Seorang artis menyukainya. {n} orang ikut-ikutan'), tx('{n} people woke up to your post everywhere', '{n} orang bangun tidur, post-mu sudah ada di mana-mana')],
    spicy: [tx('{n} people argued. Most took your side', '{n} orang berdebat, dan kebanyakan membelamu'), tx('Someone made a remix, and {n} people love it', 'Ada yang membuat remix-nya, dan {n} orang suka')],
  },
};
