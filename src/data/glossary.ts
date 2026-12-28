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
  Fans: tx('Followers who like you. They like your posts and stay.', 'Followers yang suka kamu. Mereka nge-like post-mu dan betah.'),
  Haters: tx('Followers who don\'t like you. They count as followers, but they make your reputation worse.', 'Followers yang nggak suka kamu. Tetap dihitung followers, tapi bikin reputasimu turun.'),
  Followers: tx('Fans and haters together. More followers open new jobs, places and deals.', 'Fans dan haters digabung. Makin banyak, makin banyak kerjaan, tempat, dan deal yang terbuka.'),
  Cash: tx('You need money to live. Every day costs a little, and below zero you\'re in debt.', 'Kamu butuh uang buat hidup. Tiap hari ada biayanya, dan di bawah nol artinya kamu berutang.'),
  Likes: tx('How many people liked the post. More likes bring more followers.', 'Berapa orang yang suka post ini. Makin banyak likes, makin banyak followers baru.'),
  'Expected likes': tx('About how many likes this post will get.', 'Kira-kira berapa likes yang didapat post ini.'),
  Views: tx('How often the video was watched. From 5,000 followers, videos earn money from views.', 'Berapa kali videonya ditonton. Mulai 5.000 followers, views menghasilkan uang.'),
  Comments: tx('What people wrote under the post. You answer them at night.', 'Yang ditulis orang di bawah post. Kamu balas malam hari.'),
  Heat: tx('Shows how much trouble you\'re in. If it gets too high, bad things happen. Moderating at night lowers it.', 'Menunjukkan seberapa gawat situasimu. Kalau ketinggian, hal buruk terjadi. Moderasi malam hari bikin turun.'),
  'Cools Heat': tx('Lowers your Heat, so bad things are less likely to happen.', 'Menurunkan Heat, jadi hal buruk lebih jarang terjadi.'),
  'Burnout Heat cooled': tx('Rest lowers Burnout, the part of your Heat that comes from working too much.', 'Istirahat menurunkan Burnout, bagian Heat yang datang dari kebanyakan kerja.'),
  Slot: tx('The part of the day this uses. You have four a day.', 'Bagian hari yang terpakai. Kamu punya empat sehari.'),
  Slots: tx('How many parts of the day this uses. You have four a day.', 'Berapa bagian hari yang terpakai. Kamu punya empat sehari.'),
  Bond: tx('How close you are to this person. Friends make collabs with you and do you favours.', 'Seberapa dekat kamu sama orang ini. Teman mau diajak kolab dan mau bantu kamu.'),
  Money: tx('What you earn or pay.', 'Yang kamu dapat atau bayar.'),
  Pay: tx('What you earn for this job.', 'Bayaran untuk kerjaan ini.'),
  Stars: tx('How well the mini-game went. More stars, better result.', 'Seberapa bagus mini-game-nya. Makin banyak bintang, makin bagus hasilnya.'),
  Popular: tx('The chance that many more people than usual see this post.', 'Peluang post ini dilihat jauh lebih banyak orang dari biasanya.'),
  Viral: tx('The chance that the whole of Flaunt sees this post.', 'Peluang post ini dilihat seisi Flaunt.'),
  'Viral chance': tx('The chance that the whole of Flaunt sees this post.', 'Peluang post ini dilihat seisi Flaunt.'),
  Tokens: tx('You get these from goals and from boxes. Swap them for items in the mystery van.', 'Didapat dari target dan kotak. Tukar dengan barang di Van misterius.'),
  'Niche affinity': tx('How well this kind of post suits your niche. More dots, more likes.', 'Seberapa cocok jenis post ini dengan niche-mu. Makin banyak titik, makin banyak likes.'),
  'Waiting comments': tx('Comments on today\'s posts that nobody has answered yet.', 'Komentar di post hari ini yang belum dibalas siapa-siapa.'),
  'Can turn haters into fans': tx('If you answer well, some haters start to like you.', 'Kalau balasanmu bagus, sebagian haters jadi suka kamu.'),
};
