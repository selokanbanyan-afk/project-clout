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
    id: 'talk-challenge', them: ['fist_pump', 'happy'], say: tx('I want to post every day for a month. Do you think I can?', 'Gue pengin posting tiap hari selama sebulan. Menurut lo gue bisa?'),
    choices: [['join', tx('Let\'s do it together', 'Ayo, bareng aja')], ['argue', tx('That\'s too long', 'Sebulan kelamaan')], ['cheer', tx('You can do it', 'Pasti bisa')]],
    replies: { love: tx('Thanks, I really needed to hear that.', 'Makasih, gue emang butuh dengar itu.'), ok: tx('Okay, thanks. I\'ll think about it.', 'Oke, makasih. Gue pikirin dulu, ya.'), hate: tx('Okay. I was hoping you\'d say something else.', 'Oke. Gue berharap lo bilang yang lain, sih.') },
  },
  {
    id: 'talk-rude', them: ['arms_crossed', 'upset'], say: tx('Someone left a rude comment on my post. I want to reply.', 'Ada yang komen kasar di post gue. Gue mau balas.'),
    choices: [['join', tx('I\'ll reply too', 'Aku ikut balas juga')], ['argue', tx('Don\'t, it\'ll get worse', 'Jangan, nanti makin parah')], ['cheer', tx('Your post was great', 'Post-nya bagus, kok')]],
    replies: { love: tx('I\'m glad I told you.', 'Untung gue cerita ke lo.'), ok: tx('Maybe. I\'ll look at it again later.', 'Mungkin. Nanti gue lihat lagi, deh.'), hate: tx('You don\'t get it. That comment really hurt me.', 'Lo nggak ngerti. Komentar itu bikin gue sakit hati.') },
  },
  {
    id: 'talk-hair', them: ['think', 'smile'], say: tx('I\'m going to cut my hair really short tomorrow. What do you think?', 'Besok gue mau potong rambut pendek banget. Menurut lo gimana?'),
    choices: [['join', tx('I\'ll cut mine too', 'Aku ikut potong juga')], ['argue', tx('Wait a week first', 'Tunggu seminggu dulu')], ['cheer', tx('It will look good', 'Pasti cocok')]],
    replies: { love: tx('Okay, that helps. Thanks!', 'Oke, gue jadi lebih tenang. Makasih!'), ok: tx('Yeah, maybe. I\'ll think about it tonight.', 'Iya, mungkin. Nanti malam gue pikirin lagi.'), hate: tx('Never mind. I\'ll ask someone else.', 'Ya udah. Gue tanya orang lain aja.') },
  },
  // ── Laugh · Listen · Cheer ──
  {
    id: 'talk-live', them: ['hand_on_neck', 'shocked'], say: tx('I forgot to turn off my camera, and people watched me eat lunch.', 'Gue lupa matiin kamera, jadi orang-orang nonton gue makan siang.'),
    choices: [['laugh', tx('That\'s so funny', 'Lucu banget!')], ['listen', tx('How do you feel?', 'Terus gimana rasanya?')], ['cheer', tx('They probably loved it', 'Mereka pasti suka')]],
    replies: { love: tx('Thanks, I feel better now.', 'Makasih, sekarang gue lebih lega.'), ok: tx('Yeah, I guess it\'s not that bad.', 'Iya, kayaknya nggak separah itu, sih.'), hate: tx('I don\'t want to think about it. It was so embarrassing.', 'Gue nggak mau ingat-ingat lagi, deh. Malu banget.') },
  },
  {
    id: 'talk-family', them: ['weight_shift', 'calm'], say: tx('My family still asks when I\'ll get a real job.', 'Orang rumah masih nanya kapan gue kerja beneran.'),
    choices: [['laugh', tx('Mine ask that too', 'Keluargaku juga gitu')], ['listen', tx('What do you say?', 'Terus dijawab apa?')], ['cheer', tx('Your job is real', 'Ini kerja beneran, kok')]],
    replies: { love: tx('Thanks. It\'s nice to talk about it with you.', 'Makasih. Enak ya cerita soal ini ke lo.'), ok: tx('Yeah. I\'m used to it by now.', 'Iya. Gue udah biasa, sih.'), hate: tx('Let\'s talk about something else.', 'Kita ngobrol yang lain aja, ya.') },
  },
  {
    id: 'talk-win', them: ['clap', 'delighted'], say: tx('A stranger asked me for a photo today! I was so nervous.', 'Tadi ada orang nggak dikenal minta foto sama gue! Gue gugup banget.'),
    choices: [['laugh', tx('Ha, I can imagine', 'Haha, kebayang')], ['listen', tx('Tell me everything', 'Ceritain semuanya!')], ['cheer', tx('You\'re famous now', 'Udah terkenal, nih!')]],
    replies: { love: tx('I knew you\'d be happy for me!', 'Gue tahu lo pasti ikut senang!'), ok: tx('Yeah, it was a good day.', 'Iya, hari ini menyenangkan.'), hate: tx('Never mind, it\'s not a big deal.', 'Udah, lupain aja. Biasa aja, kok.') },
  },
  // ── Listen · Tease · Join in ──
  {
    id: 'talk-crush', them: ['weight_shift', 'smile'], say: tx('I like someone, but I\'m too scared to text them first.', 'Gue suka sama seseorang, tapi takut chat duluan.'),
    choices: [['listen', tx('What are they like?', 'Orangnya gimana?')], ['tease', tx('You? Scared?', 'Kamu? Takut?')], ['join', tx('Let\'s write it now', 'Ayo tulis sekarang')]],
    replies: { love: tx('Okay, I\'ll text them now. Thanks!', 'Oke, gue chat sekarang. Makasih, ya!'), ok: tx('Maybe next week. I need to think about it.', 'Mungkin minggu depan. Gue pikirin dulu.'), hate: tx('Never mind. Forget I said that.', 'Udah, lupain aja.') },
  },
  {
    id: 'talk-gym', them: ['hips', 'bored'], say: tx('I paid for a year at the gym, but I\'ve only been there twice.', 'Gue bayar gym buat setahun, tapi baru datang dua kali.'),
    choices: [['listen', tx('Why don\'t you go?', 'Kenapa nggak datang?')], ['tease', tx('Only twice? Really?', 'Cuma dua kali? Serius?')], ['join', tx('I\'ll go with you', 'Ayo, aku temenin')]],
    replies: { love: tx('Okay, I\'ll go this week. Thanks!', 'Oke, minggu ini gue datang. Makasih!'), ok: tx('Yeah, I\'ll try to go next week.', 'Iya, minggu depan gue coba datang.'), hate: tx('Okay, let\'s not talk about it anymore.', 'Udah, nggak usah dibahas lagi, deh.') },
  },
  {
    id: 'talk-dream', them: ['think', 'happy'], say: tx('If I stop posting one day, I want to open a small bakery.', 'Kalau suatu hari gue berhenti posting, gue pengin buka toko roti kecil.'),
    choices: [['listen', tx('Tell me more', 'Ceritain, dong')], ['tease', tx('You? Baking?', 'Kamu? Bikin roti?')], ['join', tx('I\'ll work there', 'Mau dong kerja di situ')]],
    replies: { love: tx('I\'ve thought about it a lot. You can be my first customer!', 'Gue udah lama mikirin ini. Nanti lo jadi pelanggan pertama gue, ya!'), ok: tx('I still need to save money first, though.', 'Tapi gue harus nabung dulu, sih.'), hate: tx('Forget it. It\'s just an idea anyway.', 'Udah, lupain aja. Cuma ide, kok.') },
  },
];
