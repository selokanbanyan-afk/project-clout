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
    story: tx('The Flaunties, the awards for small screens, want you for Best Moment. The moment is you falling off a yacht. {rival} is nominated too. For filming it.', 'The Flaunties, penghargaan buat layar kecil, mau kamu untuk Momen Terbaik. Momennya: kamu jatuh dari yacht. {rival} juga masuk nominasi. Karena merekamnya.'),
  }, [
    ch(tx('Accept proudly', 'Terima dengan bangga'), tx('The ceremony is on Day 19. Until then, people vote. You already have one. It\'s Brian.', 'Acaranya Hari 19. Sampai saat itu, orang-orang voting. Kamu sudah punya satu suara. Dari Brian.'), { size: { fans: 1 }, flag: 'flaunties:in', feedPost: tx('nominated for falling off a boat. i\'d like to thank the boat 🏆', 'masuk nominasi gara-gara jatuh dari kapal. makasih buat kapalnya 🏆') }),
    ch(tx('Ask about prize money', 'Tanya soal hadiah uang'), tx('There\'s no prize money. There\'s a buffet. Voting ends on Day 18, and you\'re in.', 'Nggak ada hadiah uang. Adanya prasmanan. Voting tutup Hari 18, dan kamu ikut.'), { flag: 'flaunties:in' }),
  ]),
  day({
    id: 'flaunties-posters', title: tx('Brian Made Posters', 'Brian Bikin Poster'), cast: tx('Your best friend, Brian, with a stack of posters', 'Sahabatmu, Brian, dengan setumpuk poster'), expression: 'Shocked',
    story: tx('Two hundred posters of your face, mid-fall. Brian is very proud. Brian has also spent the rent.', 'Dua ratus poster wajahmu, pas lagi jatuh. Brian bangga banget. Uang kosnya juga sudah habis buat ini.'),
  }, [
    ch(tx('Put them all up', 'Tempel semuanya'), tx('By lunch the whole street knows your face, upside down. Your votes climb.', 'Siangnya, satu jalan sudah hafal wajahmu, dalam posisi terbalik. Suaramu naik.'), { change: { money: -25 }, size: { fans: 1 }, flag: 'vote:posters' }),
    ch(tx('Recycle them quietly', 'Daur ulang diam-diam'), tx('Brian finds one in the trash. He says it\'s fine. He says it four times.', 'Brian menemukan satu di tong sampah. Katanya nggak apa-apa. Dia bilang begitu empat kali.'), {}),
  ]),
  day({
    id: 'flaunties-cupcakes', title: tx('{rival} Has Cupcakes', '{rival} Punya Cupcake'), cast: tx('A superfan with a tray of cupcakes', 'Superfan dengan nampan penuh cupcake'), expression: 'Smug',
    story: tx('{rival} is giving out free cupcakes with your falling body on them, in icing. They\'re delicious, which makes it worse.', '{rival} bagi-bagi cupcake gratis bergambar kamu lagi jatuh, dari krim. Enak pula. Makin nyebelin.'),
  }, [
    ch(tx('Review one on camera', 'Review di depan kamera'), tx('"Nine out of ten. My legs are a bit dry." Even {rival.his} voters find this charming. Your votes climb.', '"Sembilan dari sepuluh. Kakiku agak kering." Pendukungnya {rival} saja gemas. Suaramu naik.'), { size: { fans: 2 }, flag: 'vote:cupcakes', rolled: { bad: { outcome: tx('You bite your own head off, on camera, in slow motion. It gets views. It doesn\'t get votes.', 'Kamu menggigit kepalamu sendiri, di depan kamera, slow motion. Dapat views. Nggak dapat suara.'), size: { fans: 1, haters: 1 } } } }),
    ch(tx('Call it bribery', 'Sebut itu suap'), tx('You\'re now against cupcakes. Nobody has ever won a vote against cupcakes.', 'Sekarang kamu anti cupcake. Belum pernah ada yang menang pemilihan melawan cupcake.'), { change: heat(7, 'Outrage'), size: { haters: 2 } }),
  ]),
  day({
    id: 'flaunties-radio', title: tx('Live at 7am', 'Siaran Jam 7 Pagi'), cast: tx('A radio presenter and a very big microphone', 'Penyiar radio dan mikrofon yang besar banget'), expression: 'Upset',
    story: tx('Local radio wants the nominee. "So," says the presenter, with four seconds until the news, "what does falling feel like?"', 'Radio lokal mengundang sang nominator. "Jadi," kata penyiarnya, empat detik sebelum berita, "jatuh itu rasanya gimana?"'),
  }, [
    ch(tx('Tell the truth', 'Jawab jujur'), tx('"Cold. Then quiet. Then I thought: rent." The studio goes silent. Then the phones start. Your votes climb.', '"Dingin. Terus sunyi. Terus aku kepikiran: uang kos." Studio hening. Lalu teleponnya bunyi semua. Suaramu naik.'), { change: heat(4, 'Burnout'), size: { fans: 1 }, flag: 'vote:radio' }),
    ch(tx('Blame the cable', 'Salahkan kabelnya'), tx('You name the cable. The people who make the cable are listening.', 'Kamu sebut merek kabelnya. Yang bikin kabel lagi dengerin.'), { change: heat(7, 'Legal'), size: { fans: 2 } }),
  ]),
  day({
    id: 'flaunties-outfit', title: tx('Dress Code: Splash', 'Dress Code: Byur'), cast: tx('A tailor with pins in their mouth', 'Penjahit dengan jarum pentul di mulut'), expression: 'Shocked',
    story: tx('The invitation says "Dress code: Splash". The tailor has one good outfit left. You also still own the waiter uniform. It never fully dried.', 'Di undangan tertulis "Dress code: Byur". Penjahitnya tinggal punya satu baju bagus. Seragam pelayanmu juga masih ada. Nggak pernah kering betul.'),
  }, [
    ch(tx('Rent the good one', 'Sewa yang bagus'), tx('The fitting photo beats your last three posts. Your votes climb.', 'Foto fitting-nya ngalahin tiga post terakhirmu. Suaramu naik.'), { change: { money: -60 }, size: { fans: 1 }, flag: 'vote:outfit' }),
    ch(tx('Wear the uniform', 'Pakai seragamnya'), tx('"THE uniform??" People send crying emojis, the good kind. Your votes climb.', '"SERAGAM ITU??" Orang-orang kirim emoji nangis, yang artinya bagus. Suaramu naik.'), { size: { fans: 2 }, flag: 'vote:outfit', rolled: { bad: { outcome: tx('Something falls out of the pocket. It\'s a shrimp. It has been two weeks.', 'Ada yang jatuh dari sakunya. Udang. Sudah dua minggu.'), size: { haters: 1 } } } }),
  ]),
  day({
    id: 'flaunties-poll', title: tx('The Poll Closes Tonight', 'Voting Tutup Malam Ini'), cast: tx('Yin and Yang', 'Yin dan Yang'), expression: 'Smug',
    story: tx('It\'s close. Yin leans in: "I know somebody with four thousand phones." Yang leans in from the other side: "You could also just thank people."', 'Skornya tipis. Yin mendekat: "Aku kenal orang yang punya empat ribu HP." Yang mendekat dari sisi satunya: "Bisa juga kamu bilang makasih aja ke orang-orang."'),
  }, [
    ch(tx('Thank every voter', 'Ucapkan makasih satu-satu'), tx('You write to every single one. Your thumbs give up at midnight. The votes don\'t.', 'Kamu balas semuanya, satu per satu. Jempolmu menyerah tengah malam. Suaranya nggak.'), { change: heat(6, 'Burnout'), size: { fans: 1 }, flag: 'vote:thanks' }),
    ch(tx('Buy the phones', 'Beli HP-nya'), tx('Four thousand votes in four minutes. Yin winks. Yang has left the room.', 'Empat ribu suara dalam empat menit. Yin mengedip. Yang sudah keluar ruangan.'), { change: { money: -80, ...heat(8, 'Legal') }, flag: 'flaunties:bought' }),
    ch(tx('Leave it to fate', 'Serahkan ke nasib'), tx('You go to bed early. Fate works through the night.', 'Kamu tidur cepat. Nasib lembur semalaman.'), { change: { heat: -5 } }),
  ]),
  // Day 19: one of these three (their flags decide which).
  day({
    id: 'flaunties-won', notFlag: 'flaunties:bought', needsVotes: { atLeast: VOTES_TO_WIN }, title: tx('And the Flaunty Goes To...', 'Dan Pemenangnya...'), cast: tx('An awards organizer with a gold envelope', 'Panitia penghargaan dengan amplop emas'), expression: 'Delighted',
    story: tx('...you! The trophy is a small gold person falling off a small gold boat. The room is standing. {rival} claps exactly twice.', '...kamu! Pialanya orang emas kecil yang jatuh dari kapal emas kecil. Satu ruangan berdiri. {rival} tepuk tangan persis dua kali.'),
  }, [
    ch(tx('Thank {rival}', 'Berterima kasih ke {rival}'), tx('"I couldn\'t have fallen without you." {rival.She} has to smile on camera for nine whole seconds.', '"Aku nggak mungkin jatuh tanpa kamu." {rival} terpaksa senyum ke kamera sembilan detik penuh.'), { change: { heat: -6 }, size: { fans: 3 }, flag: 'trophy:flaunty', feedPost: tx('WE FELL. WE WON. 🏆 thank you, all of you, i mean it', 'KITA JATUH. KITA MENANG. 🏆 makasih semuanya, serius ini') }),
    ch(tx('Fall off the stage', 'Jatuh dari panggung'), tx('On purpose. Mostly. The roof comes off.', 'Sengaja. Sebagian besar. Satu gedung pecah.'), { size: { fans: 3 }, flag: 'trophy:flaunty', rolled: { bad: { outcome: tx('You planned a small fall. The stage had other plans. The trophy is fine.', 'Rencananya jatuh kecil. Panggungnya punya rencana lain. Pialanya aman.'), change: heat(8, 'Burnout'), size: { fans: 2 }, flag: 'trophy:flaunty' } } }),
  ]),
  day({
    id: 'flaunties-lost', notFlag: 'flaunties:bought', needsVotes: { below: VOTES_TO_WIN }, title: tx('And the Flaunty Goes To...', 'Dan Pemenangnya...'), cast: tx('An awards organizer with a gold envelope', 'Panitia penghargaan dengan amplop emas'), expression: 'Upset',
    story: tx('...{rival}. For filming. There weren\'t enough votes for the falling. The camera cuts to your face and stays there.', '...{rival}. Karena merekam. Suara buat yang jatuh kurang. Kamera pindah ke wajahmu, dan nggak pindah lagi.'),
  }, [
    ch(tx('Clap and mean it', 'Tepuk tangan tulus'), tx('The clip of you clapping gets more views than the speech.', 'Klip kamu tepuk tangan lebih banyak ditonton dari pidatonya.'), { change: { heat: -6 }, size: { fans: 2 } }),
    ch(tx('Head for the buffet', 'Ke prasmanan'), tx('You eat eleven shrimp with great dignity. A photographer gets the ninth.', 'Kamu makan sebelas udang dengan penuh wibawa. Fotografer dapat yang kesembilan.'), { size: { fans: 1, haters: 1 } }),
  ]),
  day({
    id: 'flaunties-bought', needsFlag: 'flaunties:bought', trouble: 'Legal', title: tx('Four Thousand Votes', 'Empat Ribu Suara'), cast: tx('An awards organizer with a clipboard', 'Panitia penghargaan dengan papan klip'), expression: 'Shocked',
    story: tx('You win by four thousand votes. They all came from one apartment above a laundromat. The organizer has a clipboard and one question.', 'Kamu menang empat ribu suara. Semuanya dari satu kamar kos di atas laundry. Panitianya punya papan klip dan satu pertanyaan.'),
  }, [
    ch(tx('Hand it back', 'Kembalikan'), tx('"I\'d like to win it properly." The room doesn\'t know what to do. Then it claps.', '"Aku mau menang yang bener." Ruangan bingung harus gimana. Lalu tepuk tangan.'), { change: { heat: -4 }, size: { fans: 1 } }),
    ch(tx('Keep the trophy', 'Simpan pialanya'), tx('You hug it all the way home. The clipboard writes something down.', 'Kamu peluk sepanjang jalan pulang. Papan klip itu mencatat sesuatu.'), { change: heat(8, 'Legal'), size: { fans: 3 }, flag: 'trophy:flaunty', followUp: 'flaunties-recount', followUpDays: 6 }),
  ]),
  day({
    id: 'flaunties-after', title: tx('The Morning After', 'Pagi Setelahnya'), cast: tx('Your best friend, Brian, and his dog', 'Sahabatmu, Brian, dan anjingnya'), expression: 'Happy',
    story: tx('Your phone is at 4%. Brian made pancakes. The dog is wearing a small bow tie. Everybody online wants a word with you.', 'HP-mu tinggal 4%. Brian bikin pancake. Anjingnya pakai dasi kupu-kupu kecil. Semua orang di internet mau ngomong sama kamu.'),
  }, [
    ch(tx('Answer everyone', 'Balas semua orang'), tx('You reply until the phone dies. They feel seen. You feel like a flat battery.', 'Kamu balas sampai HP-nya mati. Mereka merasa didengar. Kamu merasa lowbat.'), { change: heat(7, 'Burnout'), size: { fans: 2 } }),
    ch(tx('Eat the pancakes', 'Makan pancake-nya'), tx('You eat nine. The dog eats one. Nobody posts about it. Perfect.', 'Kamu makan sembilan. Anjingnya satu. Nggak ada yang nge-post. Sempurna.'), { change: { heat: -10 } }),
  ]),
  // Booked by keeping a bought trophy.
  {
    id: 'flaunties-recount', category: 'stat', trouble: 'Legal', title: tx('The Recount', 'Hitung Ulang'), cast: tx('An awards organizer with a clipboard', 'Panitia penghargaan dengan papan klip'), expression: 'Upset', because: tx('You bought four thousand votes', 'Kamu beli empat ribu suara'),
    story: tx('The clipboard is back. "We called all four thousand. The same person answered. He says hello."', 'Papan klipnya balik. "Kami telepon empat ribu-empat ribunya. Yang angkat orangnya sama. Dia titip salam."'),
    choices: [
      ch(tx('Give it back now', 'Kembalikan sekarang'), tx('It goes to {rival}, in the mail, with your apology and some bubble wrap.', 'Dikirim ke {rival} lewat pos, dengan permintaan maafmu dan bubble wrap.'), { change: heat(4, 'Legal'), size: { fans: -1, haters: 1 } }),
      ch(tx('Blame Yin', 'Salahkan Yin'), tx('Yin denies everything, in a very good suit. The internet picks a side. It isn\'t yours.', 'Yin membantah semuanya, pakai jas yang bagus banget. Netizen pilih kubu. Bukan kubumu.'), { change: heat(14, 'Legal'), size: { haters: 2 }, flag: 'yin:annoyed' }),
    ],
  },
];
