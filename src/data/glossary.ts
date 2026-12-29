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
  Fans: tx('Followers who like you. They like your posts and stay.', 'Followers yang menyukaimu. Mereka memberi like di post-mu dan bertahan.'),
  Haters: tx('Followers who don\'t like you. They count as followers, but they make your reputation worse.', 'Followers yang tidak menyukaimu. Tetap dihitung sebagai followers, tapi menurunkan reputasimu.'),
  Followers: tx('Fans and haters together. More followers open new jobs and deals.', 'Gabungan fans dan haters. Makin banyak, makin banyak pekerjaan dan tawaran yang terbuka.'),
  Cash: tx('You need money to live. Every day costs a little, and below zero you\'re in debt.', 'Kamu butuh uang untuk hidup. Tiap hari ada biayanya, dan di bawah nol berarti kamu berutang.'),
  Likes: tx('How many people liked the post. More likes bring more followers.', 'Jumlah orang yang menyukai post ini. Makin banyak likes, makin banyak followers baru.'),
  'Expected likes': tx('About how many likes this post will get.', 'Perkiraan jumlah likes yang akan didapat post ini.'),
  Views: tx('How often the video was watched. From 5,000 followers, videos earn money from views.', 'Berapa kali video ini ditonton. Mulai 5.000 followers, views menghasilkan uang.'),
  Comments: tx('What people wrote under the post. You answer them at night.', 'Tulisan orang-orang di bawah post. Kamu membalasnya di malam hari.'),
  Heat: tx('Shows how much trouble you\'re in. If it gets too high, bad things happen. Moderating at night lowers it.', 'Menunjukkan seberapa gawat situasimu. Kalau terlalu tinggi, hal buruk terjadi. Moderasi di malam hari menurunkannya.'),
  'Cools Heat': tx('Lowers your Heat, so bad things are less likely to happen.', 'Menurunkan Heat, sehingga hal buruk lebih jarang terjadi.'),
  'Burnout Heat cooled': tx('Rest lowers Burnout, the part of your Heat that comes from working too much.', 'Istirahat menurunkan Burnout, yaitu bagian Heat yang muncul karena terlalu banyak bekerja.'),
  Slot: tx('The part of the day this uses. You have four a day.', 'Bagian hari yang dipakai. Kamu punya empat tiap hari.'),
  Slots: tx('How many parts of the day this uses. You have four a day.', 'Jumlah bagian hari yang dipakai. Kamu punya empat tiap hari.'),
  Bond: tx('How close you are to this person. Friends make collabs with you and do you favors.', 'Seberapa dekat kamu dengan orang ini. Teman mau membuat collab denganmu dan membantumu.'),
  Money: tx('What you earn or pay.', 'Uang yang kamu dapat atau bayar.'),
  Pay: tx('What you earn for this job.', 'Bayaranmu untuk pekerjaan ini.'),
  Stars: tx('How well the mini-game went. More stars, better result.', 'Seberapa baik kamu memainkan mini-game. Makin banyak bintang, makin bagus hasilnya.'),
  Popular: tx('The chance that many more people than usual see this post.', 'Peluang post ini dilihat jauh lebih banyak orang dari biasanya.'),
  Viral: tx('The chance that all of Flaunt sees this post.', 'Peluang post ini dilihat oleh seluruh Flaunt.'),
  'Viral chance': tx('The chance that all of Flaunt sees this post.', 'Peluang post ini dilihat oleh seluruh Flaunt.'),
  Tokens: tx('You get these from goals and from boxes. Swap them for items in the Yin and Yang Van.', 'Didapat dari target dan kotak. Tukarkan dengan barang di Van Yin dan Yang.'),
  'Niche affinity': tx('How well this kind of post suits your niche. More dots, more likes.', 'Seberapa cocok jenis post ini dengan niche-mu. Makin banyak titik, makin banyak likes.'),
  'Waiting comments': tx('Comments on today\'s posts that nobody has answered yet.', 'Komentar di post hari ini yang belum dibalas siapa pun.'),
  'Can turn haters into fans': tx('If you answer well, some haters start to like you.', 'Kalau jawabanmu bagus, sebagian haters mulai menyukaimu.'),
};
