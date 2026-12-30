// ─────────────────────────────────────────────────────────────
// THE FLAUNTIES (v0.9, ADR-078): the planned story of Days 12 to 20.
// One card a day, so the stretch after the tutorial always has
// something coming. Your fall off the yacht is up for an award, and
// so is {rival}, for filming it.
//
//   12 nominated · 13 posters · (14 Valentine's Day) · 15 the rival's
//   cupcakes · 16 radio · 17 what to wear · 18 the poll closes ·
//   19 the ceremony · 20 the morning after
//
// Choices that win votes leave a "vote:" flag. On Day 19 the ceremony
// reads them: VOTES_TO_WIN or more and you win; fewer and {rival}
// does; buying votes from Yin wins too, but it comes back later.
// The dates are in data/events.ts SCHEDULE. PLACEHOLDER WRITING.
// SAFE TO EXPERIMENT with any text, size, or VOTES_TO_WIN.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { TroubleType } from '../config/gameConfig';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
/** Every card but the first needs the nomination, so an older save past Day 12 doesn't walk into the middle. */
const day = (e: Omit<GameEvent, 'category' | 'choices'>, choices: EventChoice[]): GameEvent => ({ category: 'scheduled', needsFlag: 'flaunties:in', ...e, choices });

/** Of the five days that can win votes, how many you need for the award. */
export const VOTES_TO_WIN = 3;

export const FLAUNTIES_EVENTS: GameEvent[] = [
  day({
    id: 'flaunties-nominated', needsFlag: undefined, title: tx('You\'re Nominated', 'Kamu Masuk Nominasi'), cast: tx('An awards organizer with a gold envelope', 'Panitia penghargaan dengan amplop emas'), expression: 'Shocked',
    story: tx('You\'re nominated at the Flaunties, an online awards show, for falling off a yacht. {rival} is nominated for filming it.', 'Kamu masuk nominasi di The Flaunties, acara penghargaan kreator, karena jatuh dari yacht. {rival} masuk nominasi karena merekamnya.'),
  }, [
    ch(tx('Accept proudly', 'Terima dengan bangga'), tx('The ceremony is on Day 19, and voting closes the night before. Brian has already voted for you.', 'Acaranya Hari 19, dan voting ditutup malam sebelumnya. Brian sudah memilih kamu.'), { size: { fans: 1 }, flag: 'flaunties:in', feedPost: tx('nominated for falling off a boat. i\'d like to thank the boat 🏆', 'masuk nominasi gara-gara jatuh dari kapal. makasih buat kapalnya 🏆') }),
    ch(tx('Ask about prize money', 'Tanya soal hadiah uang'), tx('There\'s no prize money, only a buffet. You still take part, and voting closes on Day 18.', 'Tidak ada hadiah uang, cuma ada prasmanan. Kamu tetap ikut, dan voting ditutup Hari 18.'), { flag: 'flaunties:in' }),
  ]),
  day({
    id: 'flaunties-posters', title: tx('Brian Made Posters', 'Brian Membuat Poster'), cast: tx('Your best friend, Brian, with a stack of posters', 'Sahabatmu, Brian, dengan setumpuk poster'), expression: 'Shocked',
    story: tx('Brian spent his rent on two hundred posters of you falling, to help you get votes.', 'Brian menghabiskan uang kosnya untuk mencetak dua ratus poster kamu jatuh, supaya kamu dapat suara.'),
  }, [
    ch(tx('Put them all up', 'Tempel semuanya'), tx('You cover the whole street in posters. Strangers recognize you, and your votes climb.', 'Kamu menempel poster di sepanjang jalan. Orang-orang mengenalimu, dan jumlah suaramu naik.'), { change: { money: -25 }, size: { fans: 1 }, flag: 'vote:posters' }),
    ch(tx('Recycle them quietly', 'Daur ulang diam-diam'), tx('Brian finds one of the posters in the trash. He says it\'s fine, but he\'s clearly hurt.', 'Brian menemukan satu posternya di tempat sampah. Katanya tidak apa-apa, tapi dia kelihatan sedih.'), {}),
  ]),
  day({
    id: 'flaunties-cupcakes', title: tx('{rival} Gives Out Cupcakes', '{rival} Membagikan Cupcake'), cast: tx('A superfan with a tray of cupcakes', 'Superfan dengan senampan cupcake'), expression: 'Smug',
    story: tx('{rival} is giving out free cupcakes to get votes, and each one has a picture of your fall.', '{rival} membagikan cupcake gratis supaya dapat suara, dan di setiap cupcake ada gambar kamu jatuh.'),
  }, [
    ch(tx('Review one on camera', 'Review cupcake-nya'), tx('You give the cupcake nine out of ten. Even {rival.his} voters laugh, and your votes climb.', 'Kamu memberi cupcake-nya nilai sembilan dari sepuluh. Pendukung {rival} pun tertawa, dan jumlah suaramu naik.'), { size: { fans: 2 }, flag: 'vote:cupcakes', rolled: { bad: { outcome: tx('You eat the picture of yourself on camera. People watch it, but it doesn\'t get you votes.', 'Kamu memakan gambar dirimu sendiri di depan kamera. Banyak yang menonton, tapi jumlah suaramu tidak bertambah.'), size: { fans: 1, haters: 1 } } } }),
    ch(tx('Call it bribery', 'Bilang itu suap'), tx('You say the cupcakes are bribery, but people like them, so they boo you.', 'Kamu bilang cupcake itu suap, tapi orang-orang sudah telanjur suka, jadi kamu disoraki.'), { change: heat(7, 'Outrage'), size: { haters: 2 } }),
  ]),
  day({
    id: 'flaunties-radio', title: tx('Live at 7am', 'Siaran Jam 7 Pagi'), cast: tx('A radio presenter and a very big microphone', 'Penyiar radio dan mikrofon yang besar sekali'), expression: 'Upset',
    story: tx('You\'re a guest on local radio because of the nomination. The presenter asks what it felt like to fall off the yacht.', 'Kamu diundang ke radio lokal karena masuk nominasi. Penyiarnya bertanya bagaimana rasanya jatuh dari yacht.'),
  }, [
    ch(tx('Tell the truth', 'Jawab jujur'), tx('You say it was cold and you were worried about rent. Listeners are touched, and your votes climb.', 'Kamu bilang rasanya dingin dan kamu memikirkan uang kos. Pendengar tersentuh, dan jumlah suaramu naik.'), { change: heat(4, 'Burnout'), size: { fans: 1 }, flag: 'vote:radio' }),
    ch(tx('Blame a loose cable', 'Salahkan kabelnya'), tx('You say which brand of cable you tripped on, and the company is angry.', 'Kamu menyebut merek kabel yang membuatmu tersandung, dan perusahaannya marah.'), { change: heat(7, 'Legal'), size: { fans: 2 } }),
  ]),
  day({
    id: 'flaunties-outfit', title: tx('Dress Code: Splash', 'Dress Code: Byur'), cast: tx('A tailor with pins in their mouth', 'Penjahit dengan jarum pentul di mulut'), expression: 'Shocked',
    story: tx('The awards dress code is "Splash". You can rent a good outfit or wear your waiter uniform from the yacht.', 'Dress code acaranya "Byur". Kamu bisa menyewa baju bagus atau memakai seragam pelayanmu dari yacht.'),
  }, [
    ch(tx('Rent the good outfit', 'Sewa baju yang bagus'), tx('The outfit looks great in photos, and your votes climb.', 'Bajunya bagus sekali di foto, dan jumlah suaramu naik.'), { change: { money: -60 }, size: { fans: 1 }, flag: 'vote:outfit' }),
    ch(tx('Wear the waiter uniform', 'Pakai seragamnya'), tx('People recognize the uniform and cheer. Your votes climb.', 'Orang-orang mengenali seragamnya dan bersorak. Jumlah suaramu naik.'), { size: { fans: 2 }, flag: 'vote:outfit', rolled: { bad: { outcome: tx('An old shrimp falls out of your pocket, and people are grossed out.', 'Udang lama jatuh dari sakumu, dan orang-orang jijik.'), size: { haters: 1 } } } }),
  ]),
  day({
    id: 'flaunties-poll', title: tx('Voting Closes Tonight', 'Voting Ditutup Malam Ini'), cast: tx('Yin and Yang', 'Yin dan Yang'), expression: 'Smug',
    story: tx('The vote is very close. Yin can sell you four thousand fake votes, but Yang says you should just thank your voters.', 'Selisih suaranya tipis sekali. Yin bisa menjual empat ribu suara palsu, tapi kata Yang cukup berterima kasih ke pemilihmu.'),
  }, [
    ch(tx('Thank every voter', 'Berterima kasih satu-satu'), tx('You write to every voter until midnight. Your thumbs hurt, but your votes keep going up.', 'Kamu mengirim pesan ke semua pemilih sampai tengah malam. Jempolmu sakit, tapi jumlah suaramu terus naik.'), { change: heat(6, 'Burnout'), size: { fans: 1 }, flag: 'vote:thanks' }),
    ch(tx('Buy Yin\'s fake votes', 'Beli suara dari Yin'), tx('You get four thousand votes in four minutes. Yin is pleased, but Yang leaves the room.', 'Kamu dapat empat ribu suara dalam empat menit. Yin senang, tapi Yang pergi dari ruangan.'), { change: { money: -80, ...heat(8, 'Legal') }, flag: 'flaunties:bought' }),
    ch(tx('Go to bed', 'Tidur saja'), tx('You go to sleep, and the voting closes.', 'Kamu tidur, dan voting-nya ditutup.'), { change: { heat: -5 } }),
  ]),
  // Day 19: one of these three (their flags decide which).
  day({
    id: 'flaunties-won', notFlag: 'flaunties:bought', needsVotes: { atLeast: VOTES_TO_WIN }, title: tx('And the Flaunty Goes To...', 'Dan Pemenangnya...'), cast: tx('An awards organizer with a gold envelope', 'Panitia penghargaan dengan amplop emas'), expression: 'Delighted',
    story: tx('You win! Everyone stands up for you. The trophy is a small gold person falling off a boat.', 'Kamu menang! Semua orang berdiri untukmu. Pialanya berbentuk orang emas kecil yang jatuh dari kapal.'),
  }, [
    ch(tx('Thank {rival}', 'Berterima kasih pada {rival}'), tx('You thank {rival} for filming your fall, and {rival.she} has to smile for the camera.', 'Kamu berterima kasih pada {rival} karena merekam kamu jatuh, dan dia terpaksa tersenyum ke kamera.'), { change: { heat: -6 }, size: { fans: 3 }, flag: 'trophy:flaunty', feedPost: tx('WE WON 🏆 thank you so much everyone!!', 'KITA MENANG 🏆 makasih banyak semuanya!!') }),
    ch(tx('Fall off the stage', 'Jatuh dari panggung'), tx('You fall off the stage on purpose, and the whole room cheers.', 'Kamu sengaja jatuh dari panggung, dan seisi gedung bersorak.'), { size: { fans: 3 }, flag: 'trophy:flaunty', rolled: { bad: { outcome: tx('You fall much harder than you planned, but the trophy is fine.', 'Jatuhmu jauh lebih keras dari rencana, tapi pialanya aman.'), change: heat(8, 'Burnout'), size: { fans: 2 }, flag: 'trophy:flaunty' } } }),
  ]),
  day({
    id: 'flaunties-lost', notFlag: 'flaunties:bought', needsVotes: { below: VOTES_TO_WIN }, title: tx('{rival} Wins the Flaunty', '{rival} Memenangkan Flaunty'), cast: tx('An awards organizer with a gold envelope', 'Panitia penghargaan dengan amplop emas'), expression: 'Upset',
    story: tx('You didn\'t get enough votes, so {rival} wins for filming your fall. A camera is waiting for your reaction.', 'Jumlah suaramu kurang, jadi {rival} menang karena merekam kamu jatuh. Sebuah kamera menunggu reaksimu.'),
  }, [
    ch(tx('Clap for {rival.him}', 'Beri {rival} tepuk tangan'), tx('You clap for {rival.him}, and people like you for it.', 'Kamu bertepuk tangan untuknya, dan orang-orang jadi suka padamu.'), { change: { heat: -6 }, size: { fans: 2 } }),
    ch(tx('Go to the buffet', 'Pergi ke prasmanan'), tx('You eat shrimp during the speech, and a photographer takes a picture of it.', 'Kamu makan udang waktu {rival} berpidato, dan seorang fotografer memotretmu.'), { size: { fans: 1, haters: 1 } }),
  ]),
  day({
    id: 'flaunties-bought', needsFlag: 'flaunties:bought', trouble: 'Legal', title: tx('Your Fake Votes Were Noticed', 'Suara Palsumu Ketahuan'), cast: tx('An awards organizer with a clipboard', 'Panitia penghargaan dengan papan jalan'), expression: 'Shocked',
    story: tx('You won by four thousand votes, but they all came from one apartment. The organizer asks you to explain it.', 'Kamu menang dengan selisih empat ribu suara, tapi semuanya dari satu kamar kos. Panitianya minta penjelasan.'),
  }, [
    ch(tx('Give the trophy back', 'Kembalikan pialanya'), tx('You say you\'d rather win fairly, and everyone claps.', 'Kamu bilang lebih baik menang dengan jujur, dan semua orang bertepuk tangan.'), { change: { heat: -4 }, size: { fans: 1 } }),
    ch(tx('Keep the trophy', 'Simpan pialanya'), tx('You keep the trophy and your fans cheer, but the organizer will check your votes.', 'Pialanya kamu simpan dan fans-mu bersorak, tapi panitia akan memeriksa hasil voting-mu.'), { change: heat(8, 'Legal'), size: { fans: 3 }, flag: 'trophy:flaunty', followUp: 'flaunties-recount', followUpDays: 6 }),
  ]),
  day({
    id: 'flaunties-after', title: tx('The Morning After', 'Pagi Setelahnya'), cast: tx('Your best friend, Brian, and his dog', 'Sahabatmu, Brian, dan anjingnya'), expression: 'Happy',
    story: tx('It\'s the morning after the awards. Brian made pancakes, but everyone online is messaging you.', 'Ini pagi setelah acara penghargaan. Brian membuat pancake, tapi semua orang di internet mengirimimu pesan.'),
  }, [
    ch(tx('Answer everyone', 'Balas semua pesan'), tx('You reply until your phone dies. Your fans are happy, but you\'re exhausted.', 'Kamu membalas pesan sampai HP-mu mati. Fans-mu senang, tapi kamu capek sekali.'), { change: heat(7, 'Burnout'), size: { fans: 2 } }),
    ch(tx('Eat the pancakes', 'Makan pancake-nya'), tx('You have a quiet breakfast with Brian, and you feel rested.', 'Kamu sarapan dengan tenang bersama Brian, dan badanmu segar lagi.'), { change: { heat: -10 } }),
  ]),
  // Booked by keeping a bought trophy.
  {
    id: 'flaunties-recount', category: 'stat', trouble: 'Legal', title: tx('They Checked Your Votes', 'Hasil Voting-mu Diperiksa'), cast: tx('An awards organizer with a clipboard', 'Panitia penghargaan dengan papan jalan'), expression: 'Upset', because: tx('You bought four thousand votes', 'Kamu pernah membeli empat ribu suara'),
    story: tx('The awards organizer called your four thousand voters, and the same person answered every time. They know you bought the votes.', 'Panitianya menelepon keempat ribu pemilihmu, dan yang mengangkat selalu orang yang sama. Mereka tahu kamu membeli suaranya.'),
    choices: [
      ch(tx('Give the trophy back', 'Kembalikan pialanya'), tx('You mail the trophy to {rival} with an apology.', 'Kamu mengirim pialanya ke {rival} dengan permintaan maaf.'), { change: heat(4, 'Legal'), size: { fans: -1, haters: 1 } }),
      ch(tx('Blame Yin', 'Salahkan Yin'), tx('Yin denies everything, and people believe him instead of you.', 'Yin membantah semuanya, dan orang-orang lebih percaya dia daripada kamu.'), { change: heat(14, 'Legal'), size: { haters: 2 }, flag: 'yin:annoyed' }),
    ],
  },
];
