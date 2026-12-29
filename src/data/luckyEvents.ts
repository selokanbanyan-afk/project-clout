// ─────────────────────────────────────────────────────────────
// LUCKY EVENTS (v0.9, ADR-104; lead, Dec 28): two offers that are too
// good to be free, so making it big doesn't have to mean jobs only.
//
//   quick-money   $500 now, and people dislike you for it
//   big-stream    a huge jump in followers and likes, paid with slots
//
// Each comes once for sure in the first weeks (LUCKY in
// config/eventsConfig.ts) and now and then after that.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ─────────────────────────────────────────────────────────────

import { LUCKY } from '../config/eventsConfig';
import { tx } from '../text/language';
import type { GameEvent } from './events';

export const LUCKY_EVENTS: GameEvent[] = [
  {
    id: 'quick-money', category: 'chance', mood: 'opportunity', maxTier: 'Rising', repeat: LUCKY.repeatDays, weight: 2,
    title: tx('Easy money, bad ad', 'Uang gampang, iklan buruk'), cast: tx('A casino app rep', 'Perwakilan aplikasi kasino'), expression: 'Shocked',
    story: tx('A gambling app offers you $500 to post its ad today. The money is real. So are the app\'s 40,000 one-star reviews.', 'Sebuah aplikasi judi menawarimu $500 kalau kamu mengunggah iklannya hari ini. Uangnya asli. Begitu juga 40.000 ulasan bintang satunya.'),
    choices: [
      { label: tx('Take the $500', 'Ambil $500-nya'), outcome: tx('You post the ad. The $500 arrives in one minute, and the angry comments arrive in two.', 'Kamu mengunggah iklannya. Semenit kemudian $500-nya masuk, dan semenit setelah itu komentar marahnya yang masuk.'), change: { money: LUCKY.money, heat: 6, trouble: 'Outrage' }, size: { haters: 3 }, feedPost: tx('try this app, link in bio #ad', 'cobain aplikasi ini, link di bio #ad') },
      { label: tx('Say no in public', 'Tolak di depan umum'), outcome: tx('You post a screenshot of the offer with your answer: "no". People respect it.', 'Kamu mengunggah screenshot tawarannya beserta jawabanmu: "tidak". Orang-orang salut.'), change: {}, size: { fans: 1 } },
      { label: tx('Ignore it', 'Abaikan tawarannya'), outcome: tx('You delete the email. Nothing changes.', 'Kamu menghapus emailnya. Tidak ada yang terjadi.'), change: {} },
    ],
  },
  {
    id: 'big-stream', category: 'chance', mood: 'opportunity', repeat: LUCKY.repeatDays, weight: 2,
    title: tx('A famous streamer needs a guest', 'Streamer terkenal butuh tamu'), cast: tx('A famous streamer', 'Streamer terkenal'), expression: 'Shocked',
    story: tx('Their guest just canceled, and they want you instead. Thousands of people are already watching an empty chair. It\'ll take time out of your day.', 'Tamunya mendadak batal, dan dia mau kamu yang menggantikan. Ribuan orang sudah menonton kursi kosong. Waktumu hari ini akan terpakai.'),
    choices: [
      { label: tx('Do the whole stream', 'Ikut sampai stream selesai'), costSlots: 2, outcome: tx('You stay until the end, and the chat asks why you aren\'t the host. New followers pour in and like your latest posts.', 'Kamu ikut sampai selesai, dan chat bertanya kenapa bukan kamu host-nya. Followers baru berdatangan dan menyukai post-post terakhirmu.'), change: {}, size: { fans: 3 }, share: { fans: LUCKY.bigFanShare }, likesBoost: LUCKY.bigLikes },
      { label: tx('Join for one hour', 'Ikut satu jam saja'), costSlots: 1, outcome: tx('You join for the best hour and leave right after your best joke. A good number of viewers follow you.', 'Kamu ikut di jam teramai dan pamit tepat setelah lelucon terbaikmu. Lumayan banyak penonton yang mengikutimu.'), change: {}, size: { fans: 3 }, likesBoost: LUCKY.smallLikes },
      { label: tx('I\'m busy today', 'Hari ini aku sibuk'), outcome: tx('They ask someone else. Your day stays free.', 'Streamer itu mengajak orang lain. Harimu tetap bebas.'), change: {} },
    ],
  },
];
