// ─────────────────────────────────────────────────────────────
// GLOSSARY (v0.9, ADR-099): what an icon or a number means, shown when the
// player points at it, taps it or holds it (components/PopTips.tsx).
// The key is the icon's label as it stands in the interface (<Stat label>,
// or a title up to its first ":" or "("). A label without an entry just shows itself.
// The key is always the ENGLISH label; both languages find it (englishOf).
//  SAFE TO EDIT. One short sentence: what it is, what it does.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';

export const GLOSSARY: Record<string, string> = {
  Fans: tx('Followers who like you. They like your posts and don\'t leave easily.', 'Followers yang menyukaimu. Mereka memberi like di post-mu dan tidak mudah pergi.'),
  Haters: tx('Followers who don\'t like you. They make your reputation worse.', 'Followers yang tidak menyukaimu. Mereka menurunkan reputasimu.'),
  Followers: tx('Fans and haters together. More followers open new jobs and deals.', 'Fans dan haters digabung. Makin banyak followers, makin banyak pekerjaan dan tawaran yang terbuka.'),
  Cash: tx('Your money. You pay living costs every day, and below zero you\'re in debt.', 'Uangmu. Biaya hidup dibayar tiap hari, dan di bawah nol berarti kamu berutang.'),
  Likes: tx('How many people liked the post. More likes bring more followers.', 'Jumlah orang yang suka post ini. Makin banyak likes, makin banyak followers baru.'),
  'Expected likes': tx('About how many likes this post will get.', 'Perkiraan jumlah likes untuk post ini.'),
  Views: tx('How many times the video was watched. From 5,000 followers, views earn you money.', 'Berapa kali video ini ditonton. Mulai 5.000 followers, views menghasilkan uang.'),
  Comments: tx('What people wrote under the post. You answer them at night.', 'Yang ditulis orang di bawah post. Kamu membalasnya di malam hari.'),
  Heat: tx('Shows how much trouble you\'re in. High Heat brings bad events, and answering comments at night lowers it.', 'Menunjukkan seberapa gawat situasimu. Heat tinggi membawa kejadian buruk, dan membalas komentar di malam hari menurunkannya.'),
  'Cools Heat': tx('Lowers your Heat, so bad things happen less often.', 'Menurunkan Heat, jadi hal buruk lebih jarang terjadi.'),
  'Burnout Heat cooled': tx('Rest lowers Burnout, the Heat you get from working too much.', 'Istirahat menurunkan Burnout, yaitu Heat karena terlalu banyak kerja.'),
  Slot: tx('The part of the day this uses. You have four a day.', 'Bagian hari yang dipakai. Kamu punya empat sehari.'),
  Slots: tx('How many parts of the day this uses. You have four a day.', 'Jumlah bagian hari yang dipakai. Kamu punya empat sehari.'),
  Bond: tx('How close you are to this person. Friends make collabs with you and help you.', 'Seberapa dekat kamu dengan orang ini. Teman mau collab denganmu dan membantumu.'),
  Money: tx('What you earn or pay.', 'Uang yang kamu dapat atau bayar.'),
  Pay: tx('What you earn for this job.', 'Bayaranmu untuk pekerjaan ini.'),
  Stars: tx('How well you played the mini-game. More stars give a better result.', 'Seberapa bagus kamu main mini-game. Makin banyak bintang, makin bagus hasilnya.'),
  Popular: tx('The chance that many more people than usual see this post.', 'Peluang post ini dilihat jauh lebih banyak orang dari biasanya.'),
  Viral: tx('The chance that all of Flaunt sees this post.', 'Peluang post ini dilihat semua orang di Flaunt.'),
  'Viral chance': tx('The chance that all of Flaunt sees this post.', 'Peluang post ini dilihat semua orang di Flaunt.'),
  Tokens: tx('You get tokens from goals and boxes. Swap them for items in the Yin and Yang Van.', 'Kamu dapat token dari target dan kotak. Tukarkan dengan barang di Van Yin dan Yang.'),
  'Niche affinity': tx('How well this kind of post fits your niche. More dots mean more likes.', 'Seberapa cocok jenis post ini dengan niche-mu. Makin banyak titik, makin banyak likes.'),
  'Waiting comments': tx('Comments on today\'s posts that you haven\'t answered yet.', 'Komentar di post hari ini yang belum kamu balas.'),
  'Can turn haters into fans': tx('If you answer well, some haters become fans.', 'Kalau balasanmu bagus, sebagian haters jadi fans.'),
};
