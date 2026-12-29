// ─────────────────────────────────────────────────────────────
// HANGOUT TALKS (v0.9, ADR-104): something to talk about with anyone,
// for a hangout where the person has no new moment of their own
// (data/hangoutMoments.ts). So every hangout asks the player something.
//
// `choices` works like a moment's: three reactions, and the person's
// personality decides how each one lands. The answer depends on how it
// landed (`replies`), so one talk fits everybody.
// Three sets of reactions cover all eight personalities (a test checks
// that everyone always has a talk with one they love and one they don't).
// In Indonesian, write what THEY say (`say`, `replies`) with gue / lo: people who
// say aku / kamu get it that way by themselves (everyone outside SAYS_GUE in personalities.ts).
// So never write -ku or -mu here: only whole words can be swapped.
// SAFE TO EDIT: the words, poses and faces.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { StagePose } from './hangoutStaging';
import type { Reaction } from './personalities';

export type HangoutTalk = { id: string; them: StagePose; say: string; choices: [react: Reaction, label: string][]; replies: { love: string; ok: string; hate: string } };

export const HANGOUT_TALKS: HangoutTalk[] = [
  // ── Join in · Argue · Cheer ──
  {
    id: 'talk-challenge', them: ['fist_pump', 'happy'], say: tx('I want to post every day for a month. Do you think I can?', 'Gue mau posting tiap hari selama sebulan. Menurut lo, gue bisa?'),
    choices: [['join', tx('Let\'s do it together', 'Ayo, kita berdua')], ['argue', tx('That\'s too long', 'Sebulan itu terlalu lama')], ['cheer', tx('You can do it', 'Kamu pasti bisa')]],
    replies: { love: tx('That\'s exactly what I needed to hear.', 'Nah, itu yang perlu gue dengar.'), ok: tx('Okay, thanks. I\'ll think about it.', 'Oke, makasih. Gue pikirkan dulu, deh.'), hate: tx('That didn\'t help at all.', 'Itu nggak membantu sama sekali.') },
  },
  {
    id: 'talk-rude', them: ['arms_crossed', 'upset'], say: tx('Someone left a rude comment on my post. I want to answer it.', 'Ada yang menulis komentar kasar di post gue. Gue mau balas.'),
    choices: [['join', tx('I\'ll reply too', 'Aku ikut balas')], ['argue', tx('Don\'t, it\'ll get worse', 'Jangan, nanti makin parah')], ['cheer', tx('Your post was great', 'Post-mu bagus, kok')]],
    replies: { love: tx('I\'m glad I brought this up.', 'Untung gue cerita ke lo.'), ok: tx('Maybe. I\'ll look at it again later.', 'Mungkin. Nanti gue lihat lagi, deh.'), hate: tx('I don\'t think you understand why I\'m angry.', 'Kayaknya lo nggak paham kenapa gue marah.') },
  },
  {
    id: 'talk-hair', them: ['think', 'smile'], say: tx('I\'m going to cut my hair very short tomorrow.', 'Besok gue mau potong rambut. Pendek sekali.'),
    choices: [['join', tx('I\'ll cut mine too', 'Aku juga ikut potong')], ['argue', tx('Wait a week first', 'Tunggu seminggu dulu')], ['cheer', tx('It will look good', 'Pasti cocok untukmu')]],
    replies: { love: tx('See, this is why I tell you things.', 'Nah, makanya gue selalu cerita ke lo.'), ok: tx('We\'ll see tomorrow.', 'Kita lihat besok, deh.'), hate: tx('Never mind. I\'ll ask someone else.', 'Ya sudah. Gue tanya orang lain.') },
  },
  // ── Laugh · Listen · Cheer ──
  {
    id: 'talk-live', them: ['hand_on_neck', 'shocked'], say: tx('My camera was on for an hour and I didn\'t know. People watched me eat lunch.', 'Kamera gue nyala satu jam tanpa gue sadari. Orang-orang menonton gue makan siang.'),
    choices: [['laugh', tx('That\'s so funny', 'Lucu sekali!')], ['listen', tx('How do you feel?', 'Terus, bagaimana rasanya?')], ['cheer', tx('They probably loved it', 'Mereka pasti suka')]],
    replies: { love: tx('Okay, now I feel better.', 'Oke, sekarang gue lebih tenang.'), ok: tx('I guess it\'s not that bad.', 'Mungkin nggak separah itu, ya.'), hate: tx('That\'s not what I wanted to hear.', 'Bukan itu yang mau gue dengar.') },
  },
  {
    id: 'talk-family', them: ['weight_shift', 'calm'], say: tx('My family still asks when I will get a real job.', 'Keluarga gue masih bertanya kapan gue dapat kerja sungguhan.'),
    choices: [['laugh', tx('Mine ask that too', 'Keluargaku juga begitu')], ['listen', tx('What do you say?', 'Kamu jawab apa?')], ['cheer', tx('Your job is real', 'Itu juga kerja sungguhan')]],
    replies: { love: tx('Thank you. You get it.', 'Makasih. Lo paling mengerti.'), ok: tx('Yeah. It\'s fine, mostly.', 'Iya. Nggak apa-apa, sih.'), hate: tx('Let\'s talk about something else.', 'Kita bahas yang lain, yuk.') },
  },
  {
    id: 'talk-win', them: ['clap', 'delighted'], say: tx('A stranger asked me for a photo today. A stranger! I dropped my phone.', 'Tadi ada orang asing minta foto bareng gue. Orang asing! HP gue sampai jatuh.'),
    choices: [['laugh', tx('Of course you did', 'Sudah kuduga')], ['listen', tx('Tell me everything', 'Ceritakan semuanya!')], ['cheer', tx('You\'re famous now', 'Kamu sudah terkenal!')]],
    replies: { love: tx('I knew you were the right person to tell.', 'Memang paling pas cerita ke lo.'), ok: tx('It was a good day.', 'Hari ini menyenangkan.'), hate: tx('I thought you\'d be happier for me.', 'Gue kira lo bakal ikut senang.') },
  },
  // ── Listen · Tease · Join in ──
  {
    id: 'talk-crush', them: ['weight_shift', 'smile'], say: tx('I like someone, but I\'m scared to send the first message.', 'Gue suka sama seseorang, tapi takut kirim pesan duluan.'),
    choices: [['listen', tx('What are they like?', 'Orangnya seperti apa?')], ['tease', tx('You? Scared?', 'Kamu? Takut?')], ['join', tx('Let\'s write it now', 'Ayo tulis sekarang')]],
    replies: { love: tx('Okay. I\'ll send it, thanks to you.', 'Oke, gue kirim. Ini berkat lo.'), ok: tx('Maybe I\'ll do it next week.', 'Mungkin minggu depan, deh.'), hate: tx('Forget I said anything.', 'Lupakan. Anggap gue nggak bilang apa-apa.') },
  },
  {
    id: 'talk-gym', them: ['hips', 'bored'], say: tx('I paid for a gym for a year. I\'ve been there twice.', 'Gue bayar gym untuk setahun. Baru datang dua kali.'),
    choices: [['listen', tx('What stopped you?', 'Kenapa berhenti?')], ['tease', tx('Expensive showers', 'Mahal juga mandinya')], ['join', tx('I\'ll go with you', 'Ayo, kutemani')]],
    replies: { love: tx('That actually makes me want to go.', 'Wah, gue jadi semangat ke sana.'), ok: tx('We\'ll see. It\'s a long walk.', 'Lihat nanti. Jalan ke sananya jauh.'), hate: tx('I regret telling you this.', 'Gue menyesal cerita ini ke lo.') },
  },
  {
    id: 'talk-dream', them: ['think', 'happy'], say: tx('If I stop posting one day, I want to open a small bakery.', 'Kalau suatu hari berhenti posting, gue mau buka toko roti kecil.'),
    choices: [['listen', tx('What would you sell?', 'Mau jual apa?')], ['tease', tx('You burn toast', 'Roti bakarmu saja gosong')], ['join', tx('I\'ll work there', 'Aku mau kerja di situ')]],
    replies: { love: tx('Then you get free bread forever.', 'Berarti lo dapat roti gratis selamanya.'), ok: tx('It\'s only an idea for now.', 'Baru sebatas ide, sih.'), hate: tx('Fine, I\'ll keep my plans to myself.', 'Oke, rencananya gue simpan sendiri.') },
  },
];
