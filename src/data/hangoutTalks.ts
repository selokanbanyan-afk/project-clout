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
// say aku / kamu get it that way by themselves (SAYS_AKU in personalities.ts).
// SAFE TO EDIT: the words, poses and faces.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { StagePose } from './hangoutStaging';
import type { Reaction } from './personalities';

export type HangoutTalk = { id: string; them: StagePose; say: string; choices: [react: Reaction, label: string][]; replies: { love: string; ok: string; hate: string } };

export const HANGOUT_TALKS: HangoutTalk[] = [
  // ── Join in · Argue · Cheer ──
  {
    id: 'talk-challenge', them: ['fist_pump', 'happy'], say: tx('I want to post every day for a month. Do you think I can?', 'Gue pengin posting tiap hari sebulan penuh. Menurut lo gue bisa?'),
    choices: [['join', tx('Let\'s do it together', 'Ayo bareng')], ['argue', tx('A month is too long', 'Sebulan kelamaan')], ['cheer', tx('You can do it', 'Pasti bisa')]],
    replies: { love: tx('That\'s exactly what I needed to hear.', 'Nah, itu yang pengin gue dengar.'), ok: tx('Okay, thanks. I\'ll think about it.', 'Oke, makasih. Gue pikirin dulu deh.'), hate: tx('That didn\'t help at all.', 'Itu nggak ngebantu sama sekali.') },
  },
  {
    id: 'talk-rude', them: ['arms_crossed', 'upset'], say: tx('Someone left a rude comment on my post. I want to answer it.', 'Ada yang komen kasar di post gue. Gue mau balas.'),
    choices: [['join', tx('I\'ll reply too', 'Ikut balas juga')], ['argue', tx('Don\'t, it makes it worse', 'Jangan, makin parah')], ['cheer', tx('Your post was great', 'Post-nya bagus kok')]],
    replies: { love: tx('I\'m glad I brought this up.', 'Untung gue cerita ke lo.'), ok: tx('Maybe. I\'ll look at it again later.', 'Mungkin. Nanti gue lihat lagi deh.'), hate: tx('I don\'t think you understand why I\'m angry.', 'Kayaknya lo nggak ngerti kenapa gue marah.') },
  },
  {
    id: 'talk-hair', them: ['think', 'smile'], say: tx('I\'m going to cut my hair very short tomorrow.', 'Besok gue mau potong rambut pendek banget.'),
    choices: [['join', tx('I\'ll cut mine too', 'Ikut potong juga')], ['argue', tx('Wait a week first', 'Tunggu seminggu dulu')], ['cheer', tx('It will look good', 'Pasti cocok')]],
    replies: { love: tx('See, this is why I tell you things.', 'Nah, makanya gue ceritanya ke lo.'), ok: tx('We\'ll see tomorrow.', 'Lihat besok aja deh.'), hate: tx('Never mind. I\'ll ask someone else.', 'Ya udah. Gue tanya orang lain aja.') },
  },
  // ── Laugh · Listen · Cheer ──
  {
    id: 'talk-live', them: ['hand_on_neck', 'shocked'], say: tx('My camera was on for an hour and I didn\'t know. People saw me eat lunch.', 'Kamera gue nyala sejam dan gue nggak sadar. Orang-orang jadi nonton gue makan siang.'),
    choices: [['laugh', tx('That\'s so funny', 'Lucu banget')], ['listen', tx('How do you feel?', 'Terus gimana rasanya?')], ['cheer', tx('They probably loved it', 'Mereka pasti suka')]],
    replies: { love: tx('Okay, now I feel better about it.', 'Oke, sekarang gue lega.'), ok: tx('I guess it\'s not that bad.', 'Kayaknya nggak separah itu, ya.'), hate: tx('That\'s not what I wanted to hear.', 'Bukan itu yang pengin gue dengar.') },
  },
  {
    id: 'talk-family', them: ['weight_shift', 'calm'], say: tx('My family still asks when I will get a real job.', 'Orang rumah masih nanya kapan gue kerja beneran.'),
    choices: [['laugh', tx('Mine ask that too', 'Sama, di rumah juga gitu')], ['listen', tx('What do you tell them?', 'Terus dijawab apa?')], ['cheer', tx('Your job is real', 'Ini kerja beneran kok')]],
    replies: { love: tx('Thank you. You get it.', 'Makasih. Lo ngerti banget.'), ok: tx('Yeah. It\'s fine, mostly.', 'Iya. Nggak apa-apa sih.'), hate: tx('Let\'s talk about something else.', 'Kita ngobrol yang lain aja.') },
  },
  {
    id: 'talk-win', them: ['clap', 'delighted'], say: tx('A stranger asked me for a photo today. A stranger! I dropped my phone.', 'Tadi ada orang asing minta foto bareng gue. Orang asing! HP gue sampai jatuh.'),
    choices: [['laugh', tx('Of course you did', 'Udah ketebak sih')], ['listen', tx('Tell me everything', 'Ceritain semuanya')], ['cheer', tx('You\'re famous now', 'Udah terkenal, nih')]],
    replies: { love: tx('I knew you were the right person to tell.', 'Emang paling pas cerita ke lo.'), ok: tx('It was a good day.', 'Hari ini menyenangkan.'), hate: tx('I thought you\'d be happier for me.', 'Kirain lo bakal ikut senang.') },
  },
  // ── Listen · Tease · Join in ──
  {
    id: 'talk-crush', them: ['weight_shift', 'smile'], say: tx('I like someone, but I\'m scared to send the first message.', 'Gue suka sama seseorang, tapi takut chat duluan.'),
    choices: [['listen', tx('What are they like?', 'Orangnya gimana?')], ['tease', tx('You? Scared?', 'Hah? Takut?')], ['join', tx('Let\'s write it now', 'Ayo kita tulis')]],
    replies: { love: tx('Okay. I\'ll send it, thanks to you.', 'Oke. Gue kirim nih, berkat lo.'), ok: tx('Maybe I\'ll do it next week.', 'Mungkin minggu depan deh.'), hate: tx('Forget I said anything.', 'Lupain aja deh.') },
  },
  {
    id: 'talk-gym', them: ['hips', 'bored'], say: tx('I paid for a gym for a year and I\'ve been there twice.', 'Gue udah bayar gym setahun, baru datang dua kali.'),
    choices: [['listen', tx('What stopped you?', 'Kenapa berhenti?')], ['tease', tx('Expensive showers', 'Mandi mahal dong')], ['join', tx('I\'ll go with you', 'Ayo, datang bareng')]],
    replies: { love: tx('That actually makes me want to go.', 'Wah, gue jadi pengin datang beneran.'), ok: tx('We\'ll see. It\'s a long way to walk.', 'Lihat nanti. Jalannya jauh.'), hate: tx('I regret telling you this.', 'Nyesel gue cerita.') },
  },
  {
    id: 'talk-dream', them: ['think', 'happy'], say: tx('If I stop posting one day, I want to open a small bakery.', 'Kalau suatu hari berhenti posting, gue mau buka toko roti kecil.'),
    choices: [['listen', tx('What would you sell?', 'Mau jual apa?')], ['tease', tx('You burn toast', 'Roti bakar aja gosong')], ['join', tx('I\'ll work there', 'Mau dong kerja di situ')]],
    replies: { love: tx('Then you get free bread forever.', 'Kalau gitu lo dapat roti gratis selamanya.'), ok: tx('It\'s only an idea for now.', 'Baru ide aja sih.'), hate: tx('Fine, I\'ll keep my plans to myself.', 'Ya udah, rencananya gue simpan sendiri aja.') },
  },
];
