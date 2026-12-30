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
    title: tx('Easy money, bad ad', 'Uang gampang, iklan jelek'), cast: tx('A casino app rep', 'Perwakilan aplikasi kasino'), expression: 'Shocked',
    story: tx('A gambling app offers you $500 to post its ad today. The money is real, but people hate this app.', 'Sebuah aplikasi judi menawarimu $500 untuk memposting iklannya hari ini. Uangnya asli, tapi orang-orang benci aplikasi ini.'),
    choices: [
      { label: tx('Take the $500', 'Ambil $500-nya'), outcome: tx('You get the $500 right away, but people are angry about the ad.', 'Kamu langsung dapat $500, tapi orang-orang marah soal iklannya.'), change: { money: LUCKY.money, heat: 6, trouble: 'Outrage' }, size: { haters: 3 }, feedPost: tx('try this app, link in bio #ad', 'cobain aplikasi ini, link di bio #ad') },
      { label: tx('Say no in public', 'Tolak di depan umum'), outcome: tx('You post a screenshot of the offer and why you said no. People respect it.', 'Kamu memposting screenshot tawarannya dan alasanmu menolak. Orang-orang salut.'), change: {}, size: { fans: 1 } },
      { label: tx('Ignore it', 'Abaikan'), outcome: tx('You delete the email. Nothing changes.', 'Kamu menghapus emailnya. Tidak ada yang berubah.'), change: {} },
    ],
  },
  {
    id: 'big-stream', category: 'chance', mood: 'opportunity', repeat: LUCKY.repeatDays, weight: 2,
    title: tx('A famous streamer needs a guest', 'Streamer terkenal butuh tamu'), cast: tx('A famous streamer', 'Streamer terkenal'), expression: 'Shocked',
    story: tx('A famous streamer\'s guest canceled, and they want you instead. It takes time out of your day.', 'Tamu seorang streamer terkenal mendadak batal, dan dia mau kamu yang menggantikan. Waktumu hari ini akan terpakai.'),
    choices: [
      { label: tx('Do the whole stream', 'Ikut sampai selesai'), costSlots: 2, outcome: tx('You stay for the whole show. You get many new followers, and they like your latest posts too.', 'Kamu ikut sampai selesai. Kamu dapat banyak followers baru, dan mereka juga menyukai post terakhirmu.'), change: {}, size: { fans: 3 }, share: { fans: LUCKY.bigFanShare }, likesBoost: LUCKY.bigLikes },
      { label: tx('Join for one hour', 'Ikut satu jam saja'), costSlots: 1, outcome: tx('You join for an hour, and many viewers follow you.', 'Kamu ikut selama satu jam, dan banyak penonton yang follow kamu.'), change: {}, size: { fans: 3 }, likesBoost: LUCKY.smallLikes },
      { label: tx('I\'m busy today', 'Hari ini aku sibuk'), outcome: tx('They ask someone else. Your day stays free.', 'Dia mengajak orang lain. Harimu tetap bebas.'), change: {} },
    ],
  },
];
