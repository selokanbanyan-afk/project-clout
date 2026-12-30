// ─────────────────────────────────────────────────────────────
// SOCIAL LINES (M11 S2): the words the relationship panel uses.
// English first, then Indonesian. SAFE TO EDIT: any line.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { BondLevel } from '../config/socialConfig';
import type { Stance } from '../game/types';

/** What the next level brings, by the current level (the panel's line under the bond bar). */
export const NEXT_LEVEL: Record<BondLevel, string> = {
  Enemy: tx('Disliked at −29. Until then, they may try to get in your way.', 'Tidak Suka di −29. Sebelum itu, mereka bisa menghalangimu.'),
  Disliked: tx('Stranger at −4, Enemy at −30. Another fight could make you enemies.', 'Orang Asing di −4, Musuh di −30. Satu keributan lagi bisa membuat kalian bermusuhan.'),
  Stranger: tx('Acquainted at +5. Like their posts on different days.', 'Kenal di +5. Like post mereka di hari yang berbeda.'),
  Acquainted: tx('Friend at +15, and friends do you favors. Do a collab, finish a request, or take their side.', 'Teman di +15, dan teman mau membantumu. Buat collab, penuhi permintaannya, atau bela mereka.'),
  Friend: tx('Close friend at +30, with favors more often. They usually say yes to collabs while your Heat is below Danger.', 'Teman Dekat di +30, dan bisa minta tolong lebih sering. Biasanya mau diajak collab selama Heat-mu di bawah Danger.'),
  'Close friend': tx('You can\'t get closer than this. They can do you favors more often.', 'Ini sudah paling dekat. Kamu bisa minta tolong lebih sering.'),
};

/** One line per stance. */
export const STANCE_LINE: Record<Stance, string> = {
  feud: tx('You\'re in a feud, and everyone can see it.', 'Kalian sedang berseteru, dan semua orang melihatnya.'),
  ally: tx('You made peace. They defend you in the comments.', 'Kalian sudah berdamai. Mereka membelamu di komentar.'),
  frenemy: tx('You\'re rivals in public and friends in private.', 'Di depan umum kalian rival, tapi sebenarnya berteman.'),
  nemesis: tx('They want you to fail, and they say it openly.', 'Mereka ingin kamu gagal, dan mereka bilang terang-terangan.'),
};

/** "Right now": one line in their voice, picked by what's going on. The first match wins. */
export const RIGHT_NOW = {
  bestFriend: [tx('so proud of you 🥹', 'bangga banget sama kamu 🥹'), tx('call me when you\'re done today?', 'telepon aku kalau sudah selesai ya?'), tx('loved your last post!!', 'suka banget post terakhirmu!!')],
  feud: [tx('some people really have no ideas of their own', 'ada ya orang yang nggak punya ide sendiri'), tx('i\'m not mad btw', 'nggak marah kok'), tx('people keep copying me lately', 'akhir-akhir ini banyak yang nyontek')],
  ally: [tx('ok your last post was good', 'oke yang terakhir itu bagus'), tx('we should film something sometime', 'kapan-kapan syuting bareng yuk'), tx('ignore the haters today ok', 'haters-nya cuekin aja ya')],
  danger: [tx('your comments are scary rn, you ok?', 'komennya lagi serem, aman?'), tx('maybe log off for a bit?', 'off dulu aja sebentar?'), tx('i\'m staying out of this, sorry', 'nggak ikut-ikutan ya, maaf')],
  hot: [tx('lots of comments on your page today', 'komennya lagi rame ya hari ini'), tx('hey, are you ok?', 'hei, aman?')],
  Enemy: [tx('please don\'t message me', 'nggak usah chat ya'), tx('no', 'nggak')],
  Disliked: [tx('i\'m still mad at you', 'masih kesel ya soal kemarin'), tx('i don\'t want to talk', 'lagi nggak mau ngobrol')],
  Stranger: [tx('sorry, do i know you?', 'maaf, kita kenal?'), tx('oh i think i\'ve seen your page', 'oh kayaknya pernah liat akun ini')],
  Acquainted: [tx('your last post was so good', 'post terakhirnya bagus banget'), tx('you\'re getting better at this', 'makin jago nih'), tx('you\'re always on my feed lol', 'muncul terus di beranda wkwk')],
  Friend: [tx('we should film something soon', 'kapan nih syuting bareng'), tx('i have an idea for a video, you in?', 'ada ide video nih, mau ikut nggak?'), tx('loved your last post 😭', 'suka banget post yang terakhir 😭')],
  'Close friend': [tx('coffee next week?', 'minggu depan ngopi yuk?'), tx('text me if you need anything', 'butuh apa-apa chat aja ya'), tx('so proud of you', 'bangga banget deh')],
};

/** The words for collab odds (never percentages): by the chance they say no. */
export const ODDS_WORDS = { yes: tx('Likely yes', 'Kemungkinan mau'), maybe: tx('Might say no', 'Mungkin menolak'), no: tx('Won\'t right now', 'Sedang tidak mau') };
/** The decline chance at or below which a collab reads "Likely yes", and above which it reads "Won't right now". */
export const ODDS_LINES = { yes: 0.15, no: 0.6 };

/** Archetype names by niche and reputation band (SD 4.7). Unnamed combinations show "niche · band". */
export const ARCHETYPES: Record<string, string> = {
  'Fashion|Beloved': tx('Style Sweetheart', 'Idola Fashion'),
  'Fashion|Controversial': tx('Trend Villain', 'Villain Tren'),
};
