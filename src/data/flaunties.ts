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
    story: tx('You\'re nominated for Best Moment at the Flaunties, an online awards show, for falling off a yacht. {rival} is nominated for filming it.', 'Kamu masuk nominasi Momen Terbaik di The Flaunties, penghargaan buat kreator, karena jatuh dari yacht. {rival} masuk nominasi karena merekamnya.'),
  }, [
    ch(tx('Accept proudly', 'Terima dengan bangga'), tx('The ceremony is on Day 19, and voting closes the night before. Brian has already voted for you.', 'Acaranya Hari 19, dan voting tutup malam sebelumnya. Brian sudah memilih kamu.'), { size: { fans: 1 }, flag: 'flaunties:in', feedPost: tx('nominated for falling off a boat. i\'d like to thank the boat 🏆', 'masuk nominasi gara-gara jatuh dari kapal. makasih buat kapalnya 🏆') }),
    ch(tx('Ask about prize money', 'Tanya soal hadiah uang'), tx('You learn that there\'s no prize money, only a buffet. You\'re still taking part, and voting ends on Day 18.', 'Ternyata nggak ada hadiah uang, adanya prasmanan. Kamu tetap ikut, dan voting tutup Hari 18.'), { flag: 'flaunties:in' }),
  ]),
  day({
    id: 'flaunties-posters', title: tx('Brian Made Posters', 'Brian Bikin Poster'), cast: tx('Your best friend, Brian, with a stack of posters', 'Sahabatmu, Brian, dengan setumpuk poster'), expression: 'Shocked',
    story: tx('Brian made two hundred posters of you falling to help you get votes. He\'s very proud, but he spent the rent on them.', 'Brian bikin dua ratus poster kamu lagi jatuh supaya kamu dapat suara. Dia bangga banget, tapi uang kosnya habis buat itu.'),
  }, [
    ch(tx('Put them all up', 'Tempel semuanya'), tx('You buy tape and cover the whole street in posters. Strangers start pointing at you, and your votes climb.', 'Kamu beli lakban dan menempel poster di sepanjang jalan. Orang-orang mulai menunjuk kamu, dan suaramu naik.'), { change: { money: -25 }, size: { fans: 1 }, flag: 'vote:posters' }),
    ch(tx('Recycle them quietly', 'Daur ulang diam-diam'), tx('Brian finds one of the posters in the trash. He says it\'s fine, but he\'s clearly hurt.', 'Brian menemukan satu posternya di tong sampah. Katanya nggak apa-apa, tapi kelihatan dia sedih.'), {}),
  ]),
  day({
    id: 'flaunties-cupcakes', title: tx('{rival} Gives Out Cupcakes', '{rival} Bagi-Bagi Cupcake'), cast: tx('A superfan with a tray of cupcakes', 'Superfan dengan nampan penuh cupcake'), expression: 'Smug',
    story: tx('To win votes, {rival} is giving out free cupcakes with a picture of you falling on them. They\'re delicious.', 'Demi suara, {rival} bagi-bagi cupcake gratis bergambar kamu lagi jatuh. Rasanya enak pula.'),
  }, [
    ch(tx('Review one on camera', 'Review di depan kamera'), tx('You give the cupcake nine out of ten on camera: "one point off, i fell better than that". Even {rival.his} voters laugh, and your votes climb.', 'Kamu kasih nilai sembilan dari sepuluh di depan kamera: "kurang satu poin, jatuh gue lebih bagus dari ini". Pendukung {rival} saja ikut ketawa, dan suaramu naik.'), { size: { fans: 2 }, flag: 'vote:cupcakes', rolled: { bad: { outcome: tx('You bite the picture of your own head off on camera. People watch it, but it doesn\'t get you votes.', 'Kamu menggigit gambar kepalamu sendiri di depan kamera. Banyak yang nonton, tapi suaramu nggak nambah.'), size: { fans: 1, haters: 1 } } } }),
    ch(tx('Call it bribery', 'Sebut itu suap'), tx('You call it bribery in front of people with frosting on their faces. Nobody takes your side, and some of them boo.', 'Kamu bilang itu suap di depan orang-orang yang mulutnya belepotan krim. Nggak ada yang membelamu, malah ada yang nyorakin.'), { change: heat(7, 'Outrage'), size: { haters: 2 } }),
  ]),
  day({
    id: 'flaunties-radio', title: tx('Live at 7am', 'Siaran Jam 7 Pagi'), cast: tx('A radio presenter and a very big microphone', 'Penyiar radio dan mikrofon yang besar banget'), expression: 'Upset',
    story: tx('You\'re a guest on local radio because of the nomination. The presenter asks what it felt like to fall off the yacht.', 'Kamu diundang radio lokal karena masuk nominasi. Penyiarnya nanya gimana rasanya jatuh dari yacht.'),
  }, [
    ch(tx('Tell the truth', 'Jawab jujur'), tx('You say it was cold and quiet, and all you could think about was rent. Listeners are touched, and your votes climb.', 'Kamu bilang rasanya dingin dan sunyi, dan yang kepikiran cuma uang kos. Pendengar tersentuh, dan suaramu naik.'), { change: heat(4, 'Burnout'), size: { fans: 1 }, flag: 'vote:radio' }),
    ch(tx('Blame a loose cable', 'Salahkan kabelnya'), tx('You say which brand of cable you tripped on, and the company that makes it is listening.', 'Kamu sebut merek kabel yang bikin kamu jatuh, dan perusahaan pembuatnya lagi dengerin.'), { change: heat(7, 'Legal'), size: { fans: 2 } }),
  ]),
  day({
    id: 'flaunties-outfit', title: tx('Dress Code: Splash', 'Dress Code: Byur'), cast: tx('A tailor with pins in their mouth', 'Penjahit dengan jarum pentul di mulut'), expression: 'Shocked',
    story: tx('The awards dress code is "Splash". You can rent the tailor\'s last good outfit or wear the waiter uniform you fell off the yacht in.', 'Dress code acaranya "Byur". Kamu bisa sewa baju bagus terakhir di penjahit, atau pakai seragam pelayan waktu kamu jatuh.'),
  }, [
    ch(tx('Rent the good outfit', 'Sewa yang bagus'), tx('The tailor pins you in for an hour, and it\'s worth it. The photo does great, and your votes climb.', 'Penjahitnya mengepas bajumu sampai sejam, dan hasilnya sepadan. Fotonya ramai, dan suaramu naik.'), { change: { money: -60 }, size: { fans: 1 }, flag: 'vote:outfit' }),
    ch(tx('Wear the waiter uniform', 'Pakai seragamnya'), tx('People recognize the uniform before they recognize you, and they cheer. Your votes climb.', 'Orang-orang lebih dulu mengenali seragamnya daripada kamu, lalu mereka bersorak. Suaramu naik.'), { size: { fans: 2 }, flag: 'vote:outfit', rolled: { bad: { outcome: tx('A stinky, two-week-old shrimp falls out of your pocket.', 'Udang bau berumur dua minggu jatuh dari sakumu.'), size: { haters: 1 } } } }),
  ]),
  day({
    id: 'flaunties-poll', title: tx('Voting Closes Tonight', 'Voting Tutup Malam Ini'), cast: tx('Yin and Yang', 'Yin dan Yang'), expression: 'Smug',
    story: tx('The vote is very close. Yin says he can get you four thousand fake votes, but Yang says you could simply thank your voters.', 'Skornya tipis banget. Yin bilang bisa kasih kamu empat ribu suara palsu, tapi kata Yang cukup ucapkan makasih ke pemilihmu.'),
  }, [
    ch(tx('Thank every voter', 'Ucapkan makasih satu-satu'), tx('You write to every voter until midnight. Your thumbs hurt, but your votes keep going up.', 'Kamu kirim pesan ke semua pemilih sampai tengah malam. Jempolmu sakit, tapi suaramu terus naik.'), { change: heat(6, 'Burnout'), size: { fans: 1 }, flag: 'vote:thanks' }),
    ch(tx('Buy Yin\'s fake votes', 'Beli suara dari Yin'), tx('You get four thousand votes in four minutes. Yin is pleased, but Yang leaves the room.', 'Kamu dapat empat ribu suara dalam empat menit. Yin senang, tapi Yang keluar ruangan.'), { change: { money: -80, ...heat(8, 'Legal') }, flag: 'flaunties:bought' }),
    ch(tx('Just go to bed', 'Tidur saja'), tx('You\'re asleep by nine, and the voting closes without you.', 'Jam sembilan kamu sudah tidur, dan voting-nya tutup tanpa kamu.'), { change: { heat: -5 } }),
  ]),
  // Day 19: one of these three (their flags decide which).
  day({
    id: 'flaunties-won', notFlag: 'flaunties:bought', needsVotes: { atLeast: VOTES_TO_WIN }, title: tx('And the Flaunty Goes To...', 'Dan Pemenangnya...'), cast: tx('An awards organizer with a gold envelope', 'Panitia penghargaan dengan amplop emas'), expression: 'Delighted',
    story: tx('You win! The trophy is a small gold person falling off a gold boat. Everyone stands up for you, and {rival} claps just twice.', 'Kamu menang! Pialanya orang emas kecil yang jatuh dari kapal emas. Semua orang berdiri buat kamu, dan {rival} cuma tepuk tangan dua kali.'),
  }, [
    ch(tx('Thank {rival}', 'Berterima kasih ke {rival}'), tx('You say you couldn\'t have fallen without {rival}, and {rival.she} has to smile for the camera.', 'Kamu bilang nggak mungkin jatuh tanpa {rival}, dan dia terpaksa senyum ke kamera.'), { change: { heat: -6 }, size: { fans: 3 }, flag: 'trophy:flaunty', feedPost: tx('WE FELL. WE WON. 🏆 thank you, all of you, i mean it', 'KITA JATUH. KITA MENANG. 🏆 makasih semuanya, serius ini') }),
    ch(tx('Fall off the stage', 'Sengaja jatuh lagi'), tx('You fall off the stage on purpose, and the whole room cheers.', 'Kamu sengaja jatuh dari panggung, dan satu gedung bersorak.'), { size: { fans: 3 }, flag: 'trophy:flaunty', rolled: { bad: { outcome: tx('You planned a small fall but fall much harder than you meant to. The trophy is fine.', 'Rencananya jatuh kecil, tapi ternyata jatuhnya parah. Pialanya aman.'), change: heat(8, 'Burnout'), size: { fans: 2 }, flag: 'trophy:flaunty' } } }),
  ]),
  day({
    id: 'flaunties-lost', notFlag: 'flaunties:bought', needsVotes: { below: VOTES_TO_WIN }, title: tx('{rival} Wins the Flaunty', '{rival} yang Menang'), cast: tx('An awards organizer with a gold envelope', 'Panitia penghargaan dengan amplop emas'), expression: 'Upset',
    story: tx('You didn\'t get enough votes, so {rival} wins for filming your fall. The camera is on your face, waiting for your reaction.', 'Suaramu kurang, jadi {rival} menang karena merekam jatuhmu. Kamera menyorot wajahmu, menunggu reaksimu.'),
  }, [
    ch(tx('Clap for {rival.him}', 'Tepuk tangan tulus'), tx('You clap like you mean it, and the clip of you clapping gets more views than the speech.', 'Kamu tepuk tangan dengan tulus, dan klipnya lebih banyak ditonton daripada pidato pemenangnya.'), { change: { heat: -6 }, size: { fans: 2 } }),
    ch(tx('Go to the buffet', 'Ke prasmanan'), tx('You eat eleven shrimp instead of clapping, and a photographer takes a picture of it.', 'Kamu makan sebelas udang, bukannya tepuk tangan, dan ada fotografer yang memotretmu.'), { size: { fans: 1, haters: 1 } }),
  ]),
  day({
    id: 'flaunties-bought', needsFlag: 'flaunties:bought', trouble: 'Legal', title: tx('Your Fake Votes Were Noticed', 'Suara Palsumu Ketahuan'), cast: tx('An awards organizer with a clipboard', 'Panitia penghargaan dengan papan jalan'), expression: 'Shocked',
    story: tx('You won by four thousand votes, but they all came from one apartment. The organizer asks you to explain it.', 'Kamu menang empat ribu suara, tapi semuanya dari satu kamar kos. Panitianya minta penjelasan.'),
  }, [
    ch(tx('Give the trophy back', 'Kembalikan pialanya'), tx('You say you\'d rather win fairly. The room is surprised, then everyone claps.', 'Kamu bilang lebih baik menang dengan jujur. Semua orang kaget, lalu tepuk tangan.'), { change: { heat: -4 }, size: { fans: 1 } }),
    ch(tx('Keep the trophy', 'Simpan pialanya'), tx('You take the trophy home, and the organizer writes that down to look into it later.', 'Pialanya kamu bawa pulang, dan panitianya mencatat itu buat diselidiki.'), { change: heat(8, 'Legal'), size: { fans: 3 }, flag: 'trophy:flaunty', followUp: 'flaunties-recount', followUpDays: 6 }),
  ]),
  day({
    id: 'flaunties-after', title: tx('The Morning After', 'Pagi Setelahnya'), cast: tx('Your best friend, Brian, and his dog', 'Sahabatmu, Brian, dan anjingnya'), expression: 'Happy',
    story: tx('It\'s the morning after the awards. Brian made pancakes, but everyone online is messaging you and your phone is at 4%.', 'Pagi setelah acara penghargaan. Brian bikin pancake, tapi semua orang di internet mengirimimu pesan dan HP-mu tinggal 4%.'),
  }, [
    ch(tx('Answer everyone', 'Balas semua orang'), tx('You reply until your phone dies. Your fans are happy, but you\'re exhausted.', 'Kamu balas sampai HP-mu mati. Fans-mu senang, tapi kamu capek banget.'), { change: heat(7, 'Burnout'), size: { fans: 2 } }),
    ch(tx('Eat the pancakes', 'Makan pancake-nya'), tx('You have a quiet breakfast with Brian. His dog gets the last pancake, and you feel rested.', 'Kamu sarapan dengan tenang bareng Brian. Pancake terakhir buat anjingnya, dan badanmu segar lagi.'), { change: { heat: -10 } }),
  ]),
  // Booked by keeping a bought trophy.
  {
    id: 'flaunties-recount', category: 'stat', trouble: 'Legal', title: tx('They Checked Your Votes', 'Suaramu Diperiksa'), cast: tx('An awards organizer with a clipboard', 'Panitia penghargaan dengan papan jalan'), expression: 'Upset', because: tx('You bought four thousand votes', 'Kamu beli empat ribu suara'),
    story: tx('The awards organizer called all four thousand of your voters, and the same person answered every time. They know you bought the votes.', 'Panitianya menelepon keempat ribu pemilihmu, dan yang angkat orangnya sama terus. Mereka tahu suaranya kamu beli.'),
    choices: [
      ch(tx('Give the trophy back', 'Kembalikan pialanya'), tx('You mail the trophy to {rival} with an apology.', 'Kamu kirim pialanya ke {rival} lewat pos, plus permintaan maaf.'), { change: heat(4, 'Legal'), size: { fans: -1, haters: 1 } }),
      ch(tx('Blame Yin', 'Salahkan Yin'), tx('Yin denies everything, and people believe him instead of you.', 'Yin membantah semuanya, dan orang lebih percaya dia daripada kamu.'), { change: heat(14, 'Legal'), size: { haters: 2 }, flag: 'yin:annoyed' }),
    ],
  },
];
