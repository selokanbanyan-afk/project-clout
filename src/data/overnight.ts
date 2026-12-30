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
    wholesome: [tx('{n} people saw it and scrolled past', '{n} orang melihatnya, lalu lanjut scroll'), tx('Everyone was asleep, so few people saw it', 'Semua orang tidur, jadi sedikit yang melihatnya')],
    neutral: [tx('Flaunt showed it to very few people', 'Flaunt cuma menunjukkannya ke sedikit orang'), tx('{n} people saw it, but few liked it', '{n} orang melihatnya, tapi sedikit yang suka')],
    spicy: [tx('{n} people were annoyed by it', '{n} orang kesal melihatnya'), tx('A group chat made fun of you at 3 a.m.', 'Sebuah grup chat menertawakanmu jam 3 pagi')],
  },
  warm: {
    wholesome: [tx('{n} aunties shared it overnight', '{n} tante membagikannya semalam'), tx('{n} people sent it to their moms', '{n} orang mengirimnya ke ibu mereka')],
    neutral: [tx('{n} people saw it over breakfast', '{n} orang melihatnya sambil sarapan'), tx('It got shared in {n} group chats', 'Di-share ke {n} grup chat')],
    spicy: [tx('{n} people are politely arguing about it', '{n} orang memperdebatkannya dengan sopan'), tx('Not everyone likes it, but {n} people love it', 'Ada yang tidak suka, tapi {n} orang suka sekali')],
  },
  boiled: {
    wholesome: [tx('A nurse shared it, then {n} more nurses did', 'Seorang perawat membagikannya, lalu {n} perawat lain ikut'), tx('{n} people cried happy tears over it', '{n} orang menangis karena terharu')],
    neutral: [tx('Someone famous liked it, then {n} more people did', 'Orang terkenal menyukainya, lalu {n} orang lain ikut'), tx('{n} people woke up and saw your post everywhere', '{n} orang bangun dan melihat post-mu di mana-mana')],
    spicy: [tx('{n} people argued, and most took your side', '{n} orang berdebat, dan kebanyakan membelamu'), tx('Someone made a remix, and {n} people love it', 'Ada yang membuat remix-nya, dan {n} orang suka')],
  },
};
