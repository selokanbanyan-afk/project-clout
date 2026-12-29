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
    story: tx('You\'re nominated at the Flaunties, an online awards show. Best Moment: you, falling off a yacht. {rival} is nominated too, for filming it.', 'Kamu masuk nominasi The Flaunties, ajang penghargaan kreator. Momen Terbaik: kamu, jatuh dari yacht. {rival} juga masuk nominasi, karena dia yang merekamnya.'),
  }, [
    ch(tx('Accept proudly', 'Terima dengan bangga'), tx('The ceremony is on Day 19, and voting closes the night before. Brian has already voted for you.', 'Acaranya Hari 19, dan voting ditutup malam sebelumnya. Brian sudah memilihmu duluan.'), { size: { fans: 1 }, flag: 'flaunties:in', feedPost: tx('nominated for falling off a boat. i\'d like to thank the boat 🏆', 'masuk nominasi gara-gara jatuh dari kapal. makasih buat kapalnya 🏆') }),
    ch(tx('Is there prize money?', 'Ada hadiah uangnya?'), tx('There\'s no prize money, but there is a buffet. You\'re in, and voting closes on Day 18.', 'Hadiah uang tidak ada, tapi ada prasmanan. Kamu ikut, dan voting ditutup Hari 18.'), { flag: 'flaunties:in' }),
  ]),
  day({
    id: 'flaunties-posters', title: tx('Brian Made Posters', 'Brian Membuat Poster'), cast: tx('Your best friend, Brian, with a stack of posters', 'Sahabatmu, Brian, dengan setumpuk poster'), expression: 'Shocked',
    story: tx('Brian made two hundred posters to get you votes, and every one shows you falling. He\'s very proud. He spent the rent on them.', 'Brian mencetak dua ratus poster supaya orang memilihmu, dan semuanya bergambar kamu jatuh. Dia bangga sekali. Uang kosnya habis untuk itu.'),
  }, [
    ch(tx('Put them all up', 'Tempel semuanya'), tx('You buy tape and cover the whole street. Strangers look at a poster, then at you. Your votes climb.', 'Kamu membeli lakban dan menempel poster di sepanjang jalan. Orang-orang melihat posternya, lalu melihatmu. Perolehan suaramu naik.'), { change: { money: -25 }, size: { fans: 1 }, flag: 'vote:posters' }),
    ch(tx('Recycle them quietly', 'Daur ulang diam-diam'), tx('Brian finds one of the posters in the trash. He says it\'s fine. It\'s not fine.', 'Brian menemukan satu posternya di tempat sampah. Katanya tidak apa-apa. Jelas apa-apa.'), {}),
  ]),
  day({
    id: 'flaunties-cupcakes', title: tx('{rival} Gives Out Cupcakes', '{rival} Membagikan Cupcake'), cast: tx('A superfan with a tray of cupcakes', 'Superfan dengan senampan cupcake'), expression: 'Smug',
    story: tx('{rival} is giving out free cupcakes to win votes. Each one has a picture of you, falling. They\'re delicious.', '{rival} membagikan cupcake gratis supaya dipilih. Di setiap cupcake ada gambar kamu jatuh. Rasanya enak sekali.'),
  }, [
    ch(tx('Review one on camera', 'Review cupcake-nya'), tx('You give it nine out of ten: "one point off, i fell better than that". {rival}\'s own voters laugh, and your votes climb.', 'Kamu memberinya nilai sembilan dari sepuluh: "kurang satu poin, jatuhku lebih bagus dari ini". Pendukung {rival} pun tertawa, dan perolehan suaramu naik.'), { size: { fans: 2 }, flag: 'vote:cupcakes', rolled: { bad: { outcome: tx('You take a big bite on camera, right through your own head. People watch it twice and forget to vote.', 'Di depan kamera, kamu menggigit cupcake-nya tepat di gambar kepalamu. Orang-orang menontonnya dua kali, lalu lupa memilih.'), size: { fans: 1, haters: 1 } } } }),
    ch(tx('That\'s bribery!', 'Ini namanya suap!'), tx('You say it to a crowd with frosting on their faces. Some of them boo, but nobody stops eating.', 'Kamu meneriakkannya ke kerumunan yang mulutnya belepotan krim. Ada yang menyorakimu, tapi tidak ada yang berhenti makan.'), { change: heat(7, 'Outrage'), size: { haters: 2 } }),
  ]),
  day({
    id: 'flaunties-radio', title: tx('Live at 7am', 'Siaran Jam 7 Pagi'), cast: tx('A radio presenter and a very big microphone', 'Penyiar radio dan mikrofon yang besar sekali'), expression: 'Upset',
    story: tx('You\'re on local radio because of the nomination. The presenter leans in. "What does it feel like to fall off a yacht?"', 'Karena masuk nominasi, kamu diundang ke radio lokal. Penyiarnya mencondongkan badan. "Bagaimana rasanya jatuh dari yacht?"'),
  }, [
    ch(tx('Tell the truth', 'Jawab jujur'), tx('You say it was cold and quiet and you thought about rent. A truck driver calls in, crying. Your votes climb.', 'Kamu bilang rasanya dingin, sunyi, dan yang terpikir cuma uang kos. Seorang sopir truk menelepon sambil menangis. Perolehan suaramu naik.'), { change: heat(4, 'Burnout'), size: { fans: 1 }, flag: 'vote:radio' }),
    ch(tx('Blame a loose cable', 'Salahkan kabelnya'), tx('You blame the cable you tripped on, and you name the brand. The next caller is the company that makes it.', 'Kamu menyalahkan kabel yang membuatmu tersandung, dan mereknya kamu sebut. Penelepon berikutnya dari pabrik kabel itu.'), { change: heat(7, 'Legal'), size: { fans: 2 } }),
  ]),
  day({
    id: 'flaunties-outfit', title: tx('Dress Code: Splash', 'Dress Code: Byur'), cast: tx('A tailor with pins in their mouth', 'Penjahit dengan jarum pentul di mulut'), expression: 'Shocked',
    story: tx('The dress code for the awards is "Splash". You can rent the tailor\'s last good outfit, or wear the waiter uniform you fell in.', 'Dress code acaranya "Byur". Kamu bisa menyewa baju bagus terakhir di penjahit, atau memakai seragam pelayan yang basah waktu itu.'),
  }, [
    ch(tx('Rent the good outfit', 'Sewa baju yang bagus'), tx('The tailor pins you in for an hour. You can\'t sit down, but the photo does great. Your votes climb.', 'Penjahitnya mengepas bajumu selama satu jam. Kamu sampai tidak bisa duduk, tapi fotonya ramai. Perolehan suaramu naik.'), { change: { money: -60 }, size: { fans: 1 }, flag: 'vote:outfit' }),
    ch(tx('Wear the waiter uniform', 'Pakai seragam pelayannya'), tx('People recognize the uniform before they recognize you, and they cheer for it. Your votes climb.', 'Orang-orang lebih dulu mengenali seragamnya daripada kamu, dan yang mereka soraki seragamnya. Perolehan suaramu naik.'), { size: { fans: 2 }, flag: 'vote:outfit', rolled: { bad: { outcome: tx('You put your hand in the pocket and find a two-week-old shrimp. Everyone can smell it.', 'Kamu merogoh saku seragam itu dan menemukan udang berumur dua minggu. Baunya tercium oleh semua orang.'), size: { haters: 1 } } } }),
  ]),
  day({
    id: 'flaunties-poll', title: tx('Voting Closes Tonight', 'Voting Ditutup Malam Ini'), cast: tx('Yin and Yang', 'Yin dan Yang'), expression: 'Smug',
    story: tx('The vote is very close. Yin can get you four thousand fake votes tonight. Yang says you could just say thank you.', 'Selisih suaranya tipis sekali. Yin bisa mencarikanmu empat ribu suara palsu malam ini. Kata Yang, ucapkan terima kasih saja sudah cukup.'),
  }, [
    ch(tx('Thank every voter', 'Berterima kasih satu-satu'), tx('You write to every voter until midnight. Your thumbs hurt, but your votes keep going up.', 'Sampai tengah malam kamu menulis pesan ke setiap pemilih. Jempolmu pegal, tapi perolehan suaramu naik terus.'), { change: heat(6, 'Burnout'), size: { fans: 1 }, flag: 'vote:thanks' }),
    ch(tx('Buy Yin\'s fake votes', 'Beli suara palsu Yin'), tx('You get four thousand votes in four minutes. Yin is pleased. Yang leaves the room.', 'Kamu dapat empat ribu suara dalam empat menit. Yin senang. Yang keluar dari ruangan.'), { change: { money: -80, ...heat(8, 'Legal') }, flag: 'flaunties:bought' }),
    ch(tx('I\'m going to bed', 'Aku mau tidur'), tx('You\'re asleep by nine. The voting closes without you.', 'Jam sembilan kamu sudah tidur. Voting-nya ditutup tanpa kamu.'), { change: { heat: -5 } }),
  ]),
  // Day 19: one of these three (their flags decide which).
  day({
    id: 'flaunties-won', notFlag: 'flaunties:bought', needsVotes: { atLeast: VOTES_TO_WIN }, title: tx('And the Flaunty Goes To...', 'Dan Pemenangnya...'), cast: tx('An awards organizer with a gold envelope', 'Panitia penghargaan dengan amplop emas'), expression: 'Delighted',
    story: tx('You win! The trophy is a small gold person falling off a gold boat. Everyone stands up for you. {rival} claps twice.', 'Kamu menang! Pialanya berbentuk orang emas kecil yang jatuh dari kapal emas. Semua orang berdiri untukmu. {rival} bertepuk tangan dua kali.'),
  }, [
    ch(tx('Thank {rival}', 'Berterima kasih pada {rival}'), tx('You say you couldn\'t have fallen without {rival}. The camera finds {rival.him}, and {rival.she} has to smile.', 'Kamu bilang tanpa {rival}, kamu tidak mungkin bisa jatuh. Kamera menyorotnya, dan dia terpaksa tersenyum.'), { change: { heat: -6 }, size: { fans: 3 }, flag: 'trophy:flaunty', feedPost: tx('WE FELL. WE WON. 🏆 thank you, all of you, i mean it', 'KITA JATUH. KITA MENANG. 🏆 makasih semuanya, serius ini') }),
    ch(tx('Fall off the stage', 'Jatuh dari panggung'), tx('You take one step back and fall off the stage on purpose. The whole room cheers.', 'Kamu mundur selangkah dan sengaja jatuh dari panggung. Seisi gedung bersorak.'), { size: { fans: 3 }, flag: 'trophy:flaunty', rolled: { bad: { outcome: tx('You plan a small fall. It isn\'t a small fall. The trophy is fine.', 'Rencananya cuma jatuh kecil. Ternyata jatuhnya sama sekali tidak kecil. Pialanya baik-baik saja.'), change: heat(8, 'Burnout'), size: { fans: 2 }, flag: 'trophy:flaunty' } } }),
  ]),
  day({
    id: 'flaunties-lost', notFlag: 'flaunties:bought', needsVotes: { below: VOTES_TO_WIN }, title: tx('{rival} Wins the Flaunty', '{rival} Memenangkan Flaunty'), cast: tx('An awards organizer with a gold envelope', 'Panitia penghargaan dengan amplop emas'), expression: 'Upset',
    story: tx('You didn\'t get enough votes. {rival} wins for filming your fall. Now a camera is filming your face.', 'Suaramu kurang. {rival} yang menang, karena merekam kamu jatuh. Sekarang ada kamera yang menyorot wajahmu.'),
  }, [
    ch(tx('Clap for {rival.him}', 'Beri {rival} tepuk tangan'), tx('You clap like you mean it. The clip of you clapping gets more views than the speech.', 'Kamu bertepuk tangan dengan tulus. Klip kamu bertepuk tangan lebih banyak ditonton daripada pidatonya.'), { change: { heat: -6 }, size: { fans: 2 } }),
    ch(tx('Go to the buffet', 'Pergi ke prasmanan saja'), tx('You eat eleven shrimp during the speech. A photographer gets a picture of every one.', 'Kamu makan sebelas udang selama {rival} berpidato. Seorang fotografer memotret kesebelas-sebelasnya.'), { size: { fans: 1, haters: 1 } }),
  ]),
  day({
    id: 'flaunties-bought', needsFlag: 'flaunties:bought', trouble: 'Legal', title: tx('Your Fake Votes Were Noticed', 'Suara Palsumu Ketahuan'), cast: tx('An awards organizer with a clipboard', 'Panitia penghargaan dengan papan jalan'), expression: 'Shocked',
    story: tx('You won by four thousand votes, and they all came from one apartment. The organizer would like you to explain that.', 'Kamu menang dengan selisih empat ribu suara, dan semuanya berasal dari satu kamar kos. Panitianya minta penjelasan.'),
  }, [
    ch(tx('Give the trophy back', 'Kembalikan pialanya'), tx('You hand it over and say you\'d rather win fairly. The room goes quiet, then everyone claps.', 'Kamu menyerahkan pialanya dan bilang lebih baik menang dengan jujur. Ruangan hening, lalu semua orang bertepuk tangan.'), { change: { heat: -4 }, size: { fans: 1 } }),
    ch(tx('I\'m keeping it', 'Pialanya tetap punyaku'), tx('You take the trophy home, and your fans cheer. The organizer writes your name down.', 'Kamu membawa pulang pialanya, dan fans-mu bersorak. Panitianya mencatat namamu.'), { change: heat(8, 'Legal'), size: { fans: 3 }, flag: 'trophy:flaunty', followUp: 'flaunties-recount', followUpDays: 6 }),
  ]),
  day({
    id: 'flaunties-after', title: tx('The Morning After', 'Pagi Setelahnya'), cast: tx('Your best friend, Brian, and his dog', 'Sahabatmu, Brian, dan anjingnya'), expression: 'Happy',
    story: tx('It\'s the morning after the awards. Brian made pancakes. Everyone online is messaging you, and your phone is at 4%.', 'Pagi setelah acara penghargaan, Brian membuat pancake. Semua orang di internet mengirimimu pesan, dan baterai ponselmu tinggal 4%.'),
  }, [
    ch(tx('Answer everyone', 'Balas semua pesan'), tx('You reply until your phone dies. Your fans are happy, and you fall asleep next to the pancakes.', 'Kamu membalas pesan sampai ponselmu mati. Fans-mu senang, dan kamu tertidur di sebelah pancake.'), { change: heat(7, 'Burnout'), size: { fans: 2 } }),
    ch(tx('Eat the pancakes', 'Makan pancake-nya'), tx('You leave the phone and have a quiet breakfast with Brian. His dog gets the last pancake.', 'Kamu membiarkan ponselmu dan sarapan dengan tenang bersama Brian. Pancake terakhir jatah anjingnya.'), { change: { heat: -10 } }),
  ]),
  // Booked by keeping a bought trophy.
  {
    id: 'flaunties-recount', category: 'stat', trouble: 'Legal', title: tx('They Checked Your Votes', 'Suaramu Diperiksa'), cast: tx('An awards organizer with a clipboard', 'Panitia penghargaan dengan papan jalan'), expression: 'Upset', because: tx('You bought four thousand votes', 'Kamu pernah membeli empat ribu suara'),
    story: tx('The awards organizer called all four thousand of your voters, and the same person answered every time. They know you bought the votes.', 'Panitia penghargaan menelepon keempat ribu pemilihmu, dan yang mengangkat orangnya itu-itu saja. Ketahuan sudah kamu membeli suara.'),
    choices: [
      ch(tx('Give the trophy back', 'Kembalikan pialanya'), tx('You mail the trophy to {rival} with an apology. Some of your fans want their votes back.', 'Kamu mengirim pialanya ke {rival}, lengkap dengan permintaan maaf. Sebagian fans-mu minta suaranya dikembalikan.'), { change: heat(4, 'Legal'), size: { fans: -1, haters: 1 } }),
      ch(tx('It was Yin!', 'Itu ulah Yin!'), tx('Yin says he has never voted for anything in his life, and people believe him.', 'Yin bilang seumur hidup dia belum pernah ikut voting apa pun. Orang-orang malah percaya.'), { change: heat(14, 'Legal'), size: { haters: 2 }, flag: 'yin:annoyed' }),
    ],
  },
];
