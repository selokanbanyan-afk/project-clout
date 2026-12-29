// ─────────────────────────────────────────────────────────────
// SOCIAL LINES (M11 S2): the words the relationship panel uses.
// English first, then Indonesian. SAFE TO EDIT: any line.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { BondLevel } from '../config/socialConfig';
import type { Stance } from '../game/types';

/** What the next level brings, by the current level (the panel's line under the bond bar). */
export const NEXT_LEVEL: Record<BondLevel, string> = {
  Enemy: tx('Disliked at −29. Until then they work against you when they can.', 'Tidak Suka di −29. Sebelum itu, mereka akan menghalangimu kalau bisa.'),
  Disliked: tx('Stranger at −4, Enemy at −30. Another clash could push it there.', 'Orang Asing di −4, Musuh di −30. Satu keributan lagi bisa membawa kalian ke sana.'),
  Stranger: tx('Acquainted at +5. Like their posts on different days.', 'Kenal di +5. Like post mereka di hari yang berbeda.'),
  Acquainted: tx('Friend at +15, and friends do you favors. Do a collab, finish a request, or take their side.', 'Teman di +15, dan teman suka membantumu. Buat collab, penuhi permintaannya, atau bela mereka.'),
  Friend: tx('Close friend at +30, and their favors come back sooner. They\'ll usually say yes to collabs while your Heat is below Danger.', 'Teman Dekat di +30, dan kamu bisa minta tolong lebih sering. Biasanya mau diajak collab selama Heat-mu di bawah Danger.'),
  'Close friend': tx('This is as close as it gets. Their favors come back sooner.', 'Ini sudah paling dekat. Kamu bisa minta tolong lebih sering.'),
};

/** One line per stance. */
export const STANCE_LINE: Record<Stance, string> = {
  feud: tx('You\'re feuding. Every clash is public.', 'Kalian sedang berseteru. Semua orang menonton.'),
  ally: tx('You made peace. They defend you in the comments.', 'Kalian sudah berdamai. Mereka membelamu di komentar.'),
  frenemy: tx('Rivals in public, friends in private. Nobody would believe you.', 'Di depan umum rival, di belakang teman. Tidak akan ada yang percaya.'),
  nemesis: tx('They want you to fail, and they say so.', 'Mereka ingin kamu gagal, dan mereka mengatakannya terang-terangan.'),
};

/** "Right now": one line in their voice, picked by what's going on. The first match wins. */
export const RIGHT_NOW = {
  bestFriend: [tx('proud of you. have you eaten', 'bangga sama kamu. sudah makan belum?'), tx('call me when you\'re done shooting?', 'telepon aku kalau sudah selesai syuting ya?'), tx('saw your post, showed it to a customer', 'lihat post-mu, langsung aku tunjukin ke pembeli loh')],
  feud: [tx('some people should get their own ideas', 'ada orang yang perlu nyari ide sendiri'), tx('not mad. just noticing things 👀', 'nggak marah. cuma merhatiin aja 👀'), tx('check the dates. that\'s all i\'ll say', 'cek tanggalnya. udah, gitu aja')],
  ally: [tx('ok that last one was good. don\'t make it weird', 'oke yang terakhir itu bagus. biasa aja ya'), tx('we should shoot together sometime', 'kapan-kapan syuting bareng yuk'), tx('fought someone in your comments. you\'re welcome', 'abis ribut sama orang di kolom komenmu. sama-sama')],
  danger: [tx('your comments are scary rn, you ok?', 'komennya serem banget, semua aman?'), tx('maybe log off for a bit?', 'mending off dulu deh?'), tx('i\'m staying out of this one, sorry', 'yang ini nggak ikutan ya, maaf')],
  hot: [tx('getting loud over there huh', 'lagi rame ya di situ'), tx('you ok? your comments are a lot', 'aman? komennya banyak banget')],
  Enemy: [tx('i muted you and i still hear about you', 'udah di-mute, masih aja kedengeran'), tx('no', 'nggak')],
  Disliked: [tx('i remember what you said', 'masih inget ya kemarin ngomong apa'), tx('we\'re not doing this', 'nggak usah sok akrab')],
  Stranger: [tx('sorry, have we met?', 'maaf, kita kenal?'), tx('oh you\'re the yacht one', 'oh yang di yacht itu ya')],
  Acquainted: [tx('your last post?? yes', 'post yang terakhir?? iya banget'), tx('you\'re getting better at this', 'makin jago nih'), tx('you keep showing up on my page lol', 'muncul terus di beranda wkwk')],
  Friend: [tx('we should shoot something soon', 'kapan nih syuting bareng'), tx('saved an idea for us. don\'t steal it', 'ada ide disimpen buat kita. jangan dicolong'), tx('your last post made my whole day', 'post terakhirmu bikin seneng seharian')],
  'Close friend': [tx('coffee next week. i\'m not asking', 'minggu depan ngopi. ini bukan nanya'), tx('whatever you need, i\'m in', 'butuh apa aja, tinggal bilang'), tx('proud of you. i don\'t say it enough', 'bangga sama kamu. jarang diomongin sih ya')],
};

/** The words for collab odds (never percentages): by the chance they say no. */
export const ODDS_WORDS = { yes: tx('Likely yes', 'Kemungkinan mau'), maybe: tx('Might say no', 'Mungkin menolak'), no: tx('Won\'t right now', 'Sedang tidak mau') };
/** The decline chance at or below which a collab reads "Likely yes", and above which it reads "Won't right now". */
export const ODDS_LINES = { yes: 0.15, no: 0.6 };

/** Archetype names by niche and reputation band (SD 4.7). Unnamed combinations show "niche · band". */
export const ARCHETYPES: Record<string, string> = {
  'Fashion|Beloved': tx('Style Sweetheart', 'Kesayangan Fashion'),
  'Fashion|Controversial': tx('Trend Villain', 'Villain Tren'),
};
