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
    title: tx('Easy money, bad ad', 'Uang gampang, iklan jelek'), cast: tx('A casino app rep', 'Orang dari aplikasi kasino'), expression: 'Shocked',
    story: tx('A gambling app offers you $500 to post its ad today. The money is real, but people hate this app.', 'Sebuah aplikasi judi menawarimu $500 untuk posting iklannya hari ini. Uangnya beneran, tapi orang benci aplikasi ini.'),
    choices: [
      { label: tx('Take the $500', 'Ambil $500-nya'), outcome: tx('The $500 arrives right away, and so do the angry comments about the ad.', '$500 langsung masuk, bareng komentar marah soal iklannya.'), change: { money: LUCKY.money, heat: 6, trouble: 'Outrage' }, size: { haters: 3 }, feedPost: tx('try this app, link in bio #ad', 'cobain aplikasi ini, link di bio #ad') },
      { label: tx('Say no in public', 'Tolak di depan umum'), outcome: tx('You post a screenshot of the offer and why you said no. People respect it.', 'Kamu posting screenshot tawarannya dan alasan kamu nolak. Orang-orang respek.'), change: {}, size: { fans: 1 } },
      { label: tx('Ignore it', 'Abaikan'), outcome: tx('You delete the email. Nothing changes.', 'Emailnya kamu hapus. Nggak ada yang berubah.'), change: {} },
    ],
  },
  {
    id: 'big-stream', category: 'chance', mood: 'opportunity', repeat: LUCKY.repeatDays, weight: 2,
    title: tx('A famous streamer needs a guest', 'Streamer terkenal butuh tamu'), cast: tx('A famous streamer', 'Streamer terkenal'), expression: 'Shocked',
    story: tx('Their guest just canceled, and they want you instead. Thousands of people are already watching. It takes time out of your day.', 'Tamunya mendadak batal, dan dia mau kamu yang gantiin. Ribuan orang sudah menonton. Tapi waktumu hari ini kepakai.'),
    choices: [
      { label: tx('Do the whole stream', 'Ikut sampai selesai'), costSlots: 2, outcome: tx('You stay for the whole show, and the chat asks why you aren\'t the host. New followers pour in, and they like your latest posts too.', 'Kamu ikut sampai selesai, dan chat nanya kenapa bukan kamu host-nya. Followers baru berdatangan dan ikut nge-like post terakhirmu.'), change: {}, size: { fans: 3 }, share: { fans: LUCKY.bigFanShare }, likesBoost: LUCKY.bigLikes },
      { label: tx('Join for one hour', 'Ikut satu jam saja'), costSlots: 1, outcome: tx('You join for the best hour. A good number of viewers follow you.', 'Kamu ikut di jam paling ramai. Lumayan banyak penonton yang follow kamu.'), change: {}, size: { fans: 3 }, likesBoost: LUCKY.smallLikes },
      { label: tx('I\'m busy today', 'Hari ini aku sibuk'), outcome: tx('They ask someone else. Your day stays free.', 'Dia ajak orang lain. Harimu tetap bebas.'), change: {} },
    ],
  },
];
