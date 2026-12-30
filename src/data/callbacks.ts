// ─────────────────────────────────────────────────────────────
// CALLBACKS (v0.9, ADR-078): past choices come back. Some choices
// leave a flag behind ("loan:shark"). CALLBACKS says which card that
// flag brings back and how many days later. The card says why it is
// here (`because`), so the player sees that the choice mattered.
//
// To add one: give a choice a `flag`, write a card in CALLBACK_EVENTS,
// and add a line to CALLBACKS. Each comes back once.
// Rules: game/events.ts bookCallbacks. PLACEHOLDER WRITING.
// SAFE TO EXPERIMENT with any text, size or number of days.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { TroubleType } from '../config/gameConfig';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
const card = (e: Omit<GameEvent, 'category' | 'choices'>, choices: EventChoice[]): GameEvent => ({ category: 'stat', ...e, choices });

/** A flag, the card it brings back, and how many days after the choice. */
export type Callback = { flag: string; event: string; days: number };

export const CALLBACKS: Callback[] = [
  { flag: 'loan:shark', event: 'shark-collects', days: 5 },
  { flag: 'favour:family', event: 'family-candles', days: 7 },
  { flag: 'favour:yin', event: 'yin-parcel', days: 6 },
  { flag: 'yin:annoyed', event: 'yin-unlucky-box', days: 4 },
  { flag: 'mascot:pigeon', event: 'pigeon-returns', days: 5 },
  { flag: 'contact:editor', event: 'editor-calls', days: 4 },
  { flag: 'contact:competitor', event: 'competitor-calls', days: 4 },
  { flag: 'contract:face', event: 'face-on-a-bus', days: 6 },
  { flag: 'friend:tony', event: 'tony-wedding', days: 6 },
  { flag: 'friend:noodle-man', event: 'noodle-special', days: 5 },
  { flag: 'friend:designer', event: 'designer-show', days: 7 },
  { flag: 'job:window-stylist', event: 'window-rival', days: 5 },
  { flag: 'regular:street-interview', event: 'street-interview-again', days: 7 },
  { flag: 'arc:villain', event: 'villain-booking', days: 6 },
  { flag: 'arc:redemption', event: 'redemption-tested', days: 6 },
  // Day 1's receipt (flags starting "story:" are kept with the story).
  { flag: 'story:saidNo', event: 'receipt-customer-back', days: 9 },
  { flag: 'story:ownedTheMeme', event: 'receipt-for-sale', days: 9 },
];

/** The callback a flag brings, if any. */
export function callbackFor(flag: string | undefined): Callback | undefined {
  return flag ? CALLBACKS.find((c) => c.flag === flag) : undefined;
}

export const CALLBACK_EVENTS: GameEvent[] = [
  card({
    id: 'shark-collects', trouble: 'Legal', title: tx('The Loan Shark Wants His Money', 'Rentenir Menagih Utang'), cast: tx('A loan shark, a big man in a lovely suit', 'Rentenir, pria besar dengan jas yang bagus'), expression: 'Shocked', sticky: true,
    because: tx('You called a loan shark', 'Kamu pernah menelepon rentenir'), story: tx('The loan shark you borrowed from is at your door. He\'s friendly, but he wants his money back, with interest.', 'Rentenir yang meminjamimu uang datang ke rumahmu. Dia ramah, tapi mau uangnya kembali, plus bunga.'),
  }, [
    ch(tx('Pay him', 'Bayar dia'), tx('He counts the money and thanks you. Your debt is paid.', 'Dia menghitung uangnya dan berterima kasih. Utangmu lunas.'), { change: { money: -120 }, share: { money: -0.2 } }),
    ch(tx('Ask for another week', 'Minta waktu seminggu'), tx('He agrees and writes it down. He\'ll be back in a week.', 'Dia setuju dan mencatatnya. Seminggu lagi dia kembali.'), { change: heat(6, 'Legal'), followUp: 'shark-returns', followUpDays: 7 }),
  ]),
  card({
    id: 'shark-returns', trouble: 'Legal', title: tx('The Loan Shark Is Back', 'Rentenirnya Kembali'), cast: tx('A loan shark, a big man in a lovely suit', 'Rentenir, pria besar dengan jas yang bagus'), expression: 'Upset', sticky: true,
    because: tx('You asked the shark for a week', 'Kamu minta waktu seminggu ke rentenir'), story: tx('The week is over and the loan shark is back. You made him wait, so now you owe him more.', 'Sudah seminggu, dan rentenirnya datang lagi. Karena kamu menunda, utangmu sekarang lebih besar.'),
  }, [
    ch(tx('Pay the higher amount', 'Bayar jumlah barunya'), tx('It\'s a lot of money, but your debt is paid.', 'Uangnya banyak sekali, tapi utangmu lunas.'), { change: { money: -250 }, share: { money: -0.3 } }),
    ch(tx('Advertise his business', 'Iklankan bisnisnya'), tx('Your debt is gone, but your fans hate the ad and a detective starts asking questions.', 'Utangmu lunas, tapi fans-mu tidak suka iklannya dan seorang detektif mulai menyelidikimu.'), { change: heat(18, 'Legal'), size: { haters: 2 } }),
  ]),
  card({
    id: 'family-candles', title: tx('Family Wants a Favor', 'Keluarga Minta Bantuan'), cast: tx('Two aunties with a box of candles', 'Dua tante dengan sekardus lilin'), expression: 'Shocked',
    because: tx('Your family paid your debts', 'Keluargamu pernah melunasi utangmu'), story: tx('Your aunties helped pay your debts. Now they want you to promote their candles, which smell like soup and Grandpa.', 'Tante-tantemu pernah membantu melunasi utangmu. Sekarang mereka mau kamu mempromosikan lilin mereka, yang beraroma kuah soto dan Kakek.'),
  }, [
    ch(tx('Promote the candles', 'Promosikan lilinnya'), tx('You light the soup candle on camera. Everyone gets hungry, and the candles sell out.', 'Kamu menyalakan lilin kuah soto di depan kamera. Semua orang jadi lapar, dan lilinnya habis terjual.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You light the Grandpa candle on camera, and people think it\'s creepy.', 'Kamu menyalakan lilin aroma Kakek di depan kamera, dan orang-orang jadi ngeri.'), size: { fans: -1, haters: 1 } } } }),
    ch(tx('Buy the whole box', 'Beli semua lilinnya'), tx('You don\'t owe your family anything now, but your home smells of soup for months.', 'Kamu tidak punya utang budi lagi ke keluargamu, tapi rumahmu bau kuah soto berbulan-bulan.'), { change: { money: -80, heat: -4 } }),
  ]),
  card({
    id: 'yin-parcel', trouble: 'Legal', title: tx('Yin Wants His Favor', 'Yin Menagih Balas Budi'), cast: tx('Yin, and a parcel that ticks', 'Yin, dan paket yang berdetak'), expression: 'Upset',
    because: tx('Yin cleared your debt', 'Yin pernah melunasi utangmu'), story: tx('Yin paid off your debt, and now he wants a favor. Carry a ticking parcel across town, and don\'t film it.', 'Yin pernah melunasi utangmu, dan sekarang dia minta balas budi. Antarkan paket yang berdetak ke seberang kota, dan jangan direkam.'),
  }, [
    ch(tx('Carry the parcel', 'Antar paketnya'), tx('The parcel was just a clock for his grandmother. She gives you a cookie.', 'Paketnya ternyata cuma jam untuk neneknya. Kamu diberi kue kering.'), { change: heat(4, 'Legal'), size: { fans: 1 }, rolled: { bad: { outcome: tx('The parcel was full of fake handbags, and a street camera filmed you carrying it.', 'Paketnya ternyata penuh tas palsu, dan CCTV jalan merekam kamu membawanya.'), change: heat(16, 'Legal'), size: { haters: 2 } } } }),
    ch(tx('Pay him instead', 'Bayar dia saja'), tx('Yin takes the money, and you don\'t owe him anything now.', 'Yin menerima uangnya, dan sekarang kamu tidak berutang apa-apa lagi kepadanya.'), { change: { money: -150 } }),
  ]),
  card({
    id: 'yin-unlucky-box', trouble: 'Burnout', title: tx('An Unlucky Box', 'Kotak Sial'), cast: tx('A box that hums', 'Kotak yang bersenandung'), expression: 'Shocked',
    because: tx('You turned Yin down', 'Kamu pernah menolak Yin'), story: tx('You turned Yin down, and he said your next box might be unlucky. Now there\'s a humming box at your door.', 'Waktu kamu menolak Yin, katanya kotakmu berikutnya mungkin sial. Sekarang ada kotak bersenandung di depan pintumu.'),
  }, [
    ch(tx('Open it on camera', 'Buka di depan kamera'), tx('It\'s a small karaoke machine that sings by itself, and your viewers love it.', 'Isinya mesin karaoke kecil yang bernyanyi sendiri, dan penontonmu suka sekali.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('The box is full of glitter, and you spend hours cleaning it up.', 'Kotaknya penuh glitter, dan kamu bersih-bersih berjam-jam.'), change: heat(8, 'Burnout'), size: { fans: 1 } } } }),
    ch(tx('Apologize to Yin', 'Minta maaf ke Yin'), tx('You pay him $40, he forgives you, and the humming stops at once.', 'Kamu membayar $40, Yin memaafkanmu, dan kotaknya langsung berhenti bersenandung.'), { hiddenCost: true, change: { money: -40 } }),
  ]),
  card({
    id: 'pigeon-returns', title: tx('The Pigeon Is Back', 'Merpatinya Kembali'), cast: tx('One extremely confident pigeon, and its flock', 'Seekor merpati yang percaya diri sekali dan kawanannya'), expression: 'Delighted',
    because: tx('You made a pigeon famous', 'Kamu pernah membuat seekor merpati terkenal'), story: tx('The pigeon you made famous is back at your window with eleven friends.', 'Merpati yang kamu buat terkenal kembali ke jendelamu bersama sebelas temannya.'),
  }, [
    ch(tx('Film the whole flock', 'Rekam semuanya'), tx('You film twelve pigeons walking like models, and it\'s your biggest post in weeks.', 'Kamu merekam dua belas merpati berjalan seperti model, dan itu post-mu yang paling ramai dalam beberapa minggu.'), { size: { fans: 3 }, feedPost: tx('it was all the birds 🐦', 'semua berkat burungnya 🐦') }),
    ch(tx('Just feed them', 'Beri makan saja'), tx('You put your phone away and feed them, and you feel much calmer.', 'Kamu menyimpan HP dan memberi mereka makan, dan kamu jadi jauh lebih tenang.'), { change: { heat: -10 } }),
  ]),
  card({
    id: 'editor-calls', title: tx('The Editor Calls', 'Editornya Menelepon'), cast: tx('A magazine editor, on her third espresso', 'Editor majalah yang sedang minum espresso ketiganya'), expression: 'Delighted',
    because: tx('You met an editor', 'Kamu pernah berkenalan dengan seorang editor'), story: tx('The magazine editor you met needs a new model tonight, because hers canceled.', 'Editor majalah yang kamu kenal butuh model pengganti malam ini, karena modelnya batal datang.'),
  }, [
    ch(tx('Do the shoot', 'Ikut pemotretan'), tx('The cover star doesn\'t show up, so you end up on the magazine\'s cover.', 'Bintang sampulnya tidak datang, jadi kamu yang masuk sampul majalah.'), { change: heat(6, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('You\'re in the magazine, but your name is spelled wrong.', 'Kamu masuk majalah, tapi namamu salah tulis.'), change: heat(6, 'Burnout'), size: { fans: 1 } } } }),
    ch(tx('Ask to be paid', 'Minta bayaran'), tx('She pays you, but she prints your photo very small.', 'Dia membayarmu, tapi fotomu dicetak kecil sekali.'), { change: { money: 180 }, size: { fans: 1 } }),
  ]),
  card({
    id: 'competitor-calls', trouble: 'Legal', title: tx('The Other Brand Is Back', 'Brand Saingan Kembali'), cast: tx('A brand rep with a bigger budget', 'Perwakilan brand dengan anggaran lebih besar'), expression: 'Smug',
    because: tx('You told a competitor your price', 'Kamu pernah menyebut hargamu ke kompetitor'), story: tx('A rival of your sponsor will pay your price if you wear their hat. They say your contract allows it.', 'Saingan sponsormu mau membayar sesuai hargamu kalau kamu memakai topi mereka. Katanya kontrakmu membolehkannya.'),
  }, [
    ch(tx('Wear their hat', 'Pakai topi mereka'), tx('You get the money, but your contract doesn\'t allow it, and your sponsor finds out.', 'Kamu dapat uangnya, tapi ternyata kontrakmu melarangnya, dan sponsormu tahu.'), { change: { money: 260, ...heat(10, 'Legal') } }),
    ch(tx('Tell your sponsor', 'Beri tahu sponsormu'), tx('Your sponsor is so happy that they post about you twice.', 'Sponsormu senang sekali sampai memposting soal kamu dua kali.'), { change: { heat: -4 }, size: { fans: 2 } }),
  ]),
  card({
    id: 'face-on-a-bus', trouble: 'Legal', title: tx('Your Face Is on a Bus', 'Wajahmu Ada di Bus'), cast: tx('A tourist with a photo of a bus', 'Turis dengan foto sebuah bus'), expression: 'Shocked',
    because: tx('You signed away your face', 'Kamu pernah menjual hak atas wajahmu'), story: tx('You sold the rights to your face. Now a tourist recognizes you, because your face is on every bus in their country.', 'Kamu pernah menjual hak atas wajahmu. Sekarang seorang turis mengenalimu, karena wajahmu ada di semua bus di negaranya.'),
  }, [
    ch(tx('Greet your fans there', 'Sapa fans di sana'), tx('You record a hello in their language, and many people there follow you.', 'Kamu merekam salam dalam bahasa mereka, dan banyak orang di sana mengikuti akunmu.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You record a hello, but it\'s a very rude word there. The whole country laughs at you.', 'Kamu merekam salam, tapi di sana artinya kasar sekali. Satu negara menertawakanmu.'), size: { fans: 1, haters: 2 } } } }),
    ch(tx('Buy your face back', 'Tebus hak wajahmu'), tx('You pay a lawyer, and your face is yours again.', 'Kamu membayar pengacara, dan wajahmu jadi milikmu lagi.'), { change: { money: -140, heat: -8 } }),
  ]),
  card({
    id: 'tony-wedding', title: tx('Big Tony Needs a Stylist', 'Bang Tony Butuh Stylist'), cast: tx('Big Tony, in a suit that\'s too small', 'Bang Tony, dengan jas yang kekecilan'), expression: 'Happy',
    because: tx('You gave Tony a makeover', 'Kamu pernah mengubah penampilan Bang Tony'), story: tx('Tony is the best man at a wedding, but his only suit is too small. He wants your help again.', 'Bang Tony jadi pendamping pengantin, tapi satu-satunya jasnya kekecilan. Dia minta bantuanmu lagi.'),
  }, [
    ch(tx('Find him an outfit', 'Carikan jas untuknya'), tx('Tony looks great and gives a wonderful speech, and forty of his coworkers follow you.', 'Bang Tony kelihatan keren dan pidatonya bagus sekali. Empat puluh rekan kerjanya follow kamu.'), { change: { money: -40 }, size: { fans: 3 } }),
    ch(tx('Just encourage him', 'Semangati saja'), tx('His suit rips while he\'s dancing. He thinks it\'s funny and sends you the video.', 'Jasnya robek waktu dia berjoget. Dia malah tertawa dan mengirimkan videonya kepadamu.'), { size: { fans: 1 } }),
  ]),
  card({
    id: 'noodle-special', title: tx('A Spicier Noodle Dish', 'Mi yang Lebih Pedas'), cast: tx('The noodle man, owner of a noodle shop', 'Bapak mi, pemilik warung mi'), expression: 'Delighted',
    because: tx('You found the noodle man', 'Kamu menemukan bapak mi'), story: tx('The noodle man made a much spicier version of the dish named after you. He wants you to try it first.', 'Bapak mi membuat versi yang jauh lebih pedas dari menu dengan namamu. Dia mau kamu mencobanya duluan.'),
  }, [
    ch(tx('Eat it live', 'Makan sambil live'), tx('You cry and sweat, but you finish the bowl, and your viewers cheer.', 'Kamu menangis dan berkeringat, tapi mangkuknya habis, dan penontonmu bersorak.'), { change: heat(5, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('You give up after four seconds, and everyone shares that part.', 'Kamu menyerah setelah empat detik, dan bagian itu yang dibagikan semua orang.'), change: heat(5, 'Burnout'), size: { fans: 1, haters: 1 } } } }),
    ch(tx('Ask for less spice', 'Minta yang tidak pedas'), tx('He\'s disappointed, but he makes you a mild bowl and gives you a share of the sales.', 'Dia kecewa, tapi tetap membuatkanmu yang tidak pedas dan memberimu bagian dari penjualannya.'), { change: { money: 90 } }),
  ]),
  card({
    id: 'designer-show', title: tx('The Student\'s First Real Show', 'Peragaan Pertama Sang Mahasiswi'), cast: tx('A design student, now with an assistant', 'Mahasiswi desain, sekarang punya asisten'), expression: 'Delighted',
    because: tx('You modeled for a student', 'Kamu pernah jadi model mahasiswi desain'), story: tx('The design student you modeled for has a real fashion show now. She wants you to wear the final outfit.', 'Mahasiswi desain yang dulu kamu bantu sekarang punya peragaan busana sungguhan. Dia mau kamu memakai baju penutupnya.'),
  }, [
    ch(tx('Wear the final outfit', 'Pakai baju penutupnya'), tx('The outfit is very heavy, but the whole audience stands up to clap.', 'Bajunya berat sekali, tapi semua penonton berdiri dan bertepuk tangan.'), { change: heat(5, 'Burnout'), size: { fans: 3 } }),
    ch(tx('Watch from the front', 'Tonton dari depan'), tx('You cheer from the front row, and photographers catch you crying happy tears.', 'Kamu bersorak di barisan depan, dan fotografer memotretmu waktu menangis terharu.'), { size: { fans: 1 } }),
  ]),
  card({
    id: 'window-rival', title: tx('They Copied Your Window', 'Etalasemu Ditiru'), cast: tx('A shop manager with binoculars', 'Manajer toko dengan teropong'), expression: 'Smug',
    because: tx('You designed a shop window', 'Kamu pernah menata etalase toko'), story: tx('The shop across the street copied the window you designed, and theirs looks better. Your old manager calls you for help.', 'Toko seberang meniru etalase rancanganmu, dan punya mereka lebih bagus. Manajer lamamu menelepon minta bantuan.'),
  }, [
    ch(tx('Redo your window tonight', 'Tata ulang malam ini'), tx('You work all night. By morning, a crowd has gathered to look at your window.', 'Kamu bekerja semalaman. Paginya, orang berkerumun untuk melihat etalasemu.'), { change: { money: 70, ...heat(4, 'Burnout') }, size: { fans: 2 } }),
    ch(tx('Design theirs too', 'Tata etalase mereka juga'), tx('Both shops pay you, and neither knows that you worked for the other.', 'Kedua toko membayarmu, dan dua-duanya tidak tahu kamu juga bekerja untuk toko yang lain.'), { change: { money: 150, ...heat(6, 'Outrage') }, rolled: { bad: { outcome: tx('The two managers find out that you worked for both shops, and neither of them pays you.', 'Kedua manajernya tahu kamu bekerja untuk dua toko, dan dua-duanya tidak mau membayarmu.'), change: heat(10, 'Outrage'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'street-interview-again', title: tx('Another Street Interview', 'Wawancara Jalanan Lagi'), cast: tx('A street interviewer with a bigger microphone', 'Pewawancara jalanan dengan mikrofon lebih besar'), expression: 'Smug',
    because: tx('You\'re a regular on Rate My Fit', 'Kamu langganan di Rate My Fit'), story: tx('The street-style interviewer is back with a harder question: whose outfit on this street is the worst?', 'Pewawancara street style itu datang lagi dengan pertanyaan yang lebih sulit: outfit siapa yang paling parah di jalan ini?'),
  }, [
    ch(tx('Say it\'s your own', 'Bilang punyamu sendiri'), tx('You list everything wrong with your own outfit, and the crowd claps.', 'Kamu menyebutkan semua yang salah dari outfit-mu sendiri, dan orang-orang bertepuk tangan.'), { change: { heat: -4 }, size: { fans: 2 } }),
    ch(tx('Point at someone', 'Tunjuk seseorang'), tx('You point at someone who turns out to be a mannequin, and everyone laughs.', 'Yang kamu tunjuk ternyata manekin, dan semua orang tertawa.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You point at a man who is on his way to a funeral, and the whole street boos you.', 'Kamu menunjuk seorang bapak yang ternyata mau melayat, dan seisi jalan menyorakimu.'), change: heat(12, 'Outrage'), size: { fans: -1, haters: 2 } } } }),
  ]),
  card({
    id: 'villain-booking', trouble: 'Outrage', title: tx('Play a Villain on Stage', 'Jadi Penjahat di Panggung'), cast: tx('A theater manager with a cape', 'Manajer teater dengan jubah'), expression: 'Smug',
    because: tx('You chose to be the villain', 'Kamu pernah memilih jadi si jahat'), story: tx('The town theater needs a villain for its play, and the manager wants you because people already boo you.', 'Teater kota butuh pemeran penjahat, dan manajernya mau kamu karena orang-orang memang sudah suka menyorakimu.'),
  }, [
    ch(tx('Play the villain', 'Jadi penjahatnya'), tx('Two hundred children have a great time booing you, and their parents ask for photos.', 'Dua ratus anak senang sekali menyorakimu, dan orang tua mereka minta foto.'), { change: { money: 120, ...heat(4, 'Outrage') }, size: { fans: 2, haters: 1 } }),
    ch(tx('Ask to be hero', 'Minta jadi pahlawannya'), tx('At first nobody likes you as the hero, but by the end even some haters are clapping.', 'Awalnya tidak ada yang suka kamu jadi pahlawan, tapi akhirnya beberapa haters-mu pun ikut bertepuk tangan.'), { change: { heat: -8 }, size: { haters: -1 }, rolled: { bad: { outcome: tx('The audience boos you through the whole play, even when you rescue the dog.', 'Penonton menyorakimu sepanjang acara, bahkan waktu kamu menyelamatkan anjing.'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'redemption-tested', trouble: 'Outrage', title: tx('Your Old Posts Are Back', 'Post Lamamu Muncul Lagi'), cast: tx('A podcaster with a folder', 'Podcaster dengan sebuah map'), expression: 'Upset',
    because: tx('You promised to do better', 'Kamu pernah berjanji jadi lebih baik'), story: tx('A podcaster has printed all your old bad posts and asks if you\'ve really changed.', 'Seorang podcaster mencetak semua post lamamu yang buruk dan bertanya apa kamu sudah benar-benar berubah.'),
  }, [
    ch(tx('Read them out yourself', 'Bacakan sendiri'), tx('You read all forty posts out loud and say sorry. People believe you\'ve changed.', 'Kamu membacakan keempat puluh post itu dan minta maaf. Orang-orang percaya kamu sudah berubah.'), { change: { heat: -14 }, size: { fans: 2, haters: -1 } }),
    ch(tx('Leave the interview', 'Tinggalkan wawancaranya'), tx('People laugh at you for walking out of the interview.', 'Orang-orang menertawakanmu karena kabur dari wawancara.'), { change: heat(8, 'Outrage'), size: { haters: 2 } }),
  ]),
  card({
    id: 'receipt-customer-back', title: tx('The Customer Recognized You', 'Pelanggan Itu Datang Lagi'), cast: tx('The customer from your first shift', 'Pelanggan dari shift pertamamu'), expression: 'Shocked',
    because: tx('You told a customer it wasn\'t you', 'Kamu bilang ke pelanggan bahwa itu bukan kamu'), story: tx('The customer from your first shift is back, and now they know it was you in the yacht video.', 'Pelanggan dari shift pertamamu datang lagi, dan sekarang dia tahu orang di video yacht itu memang kamu.'),
  }, [
    ch(tx('Admit it was you', 'Akui itu kamu'), tx('They scream, hug you, and tell everyone how nice you are.', 'Dia menjerit, memelukmu, dan bilang ke semua orang kalau kamu baik.'), { size: { fans: 2 } }),
    ch(tx('Deny it again', 'Tetap bilang bukan kamu'), tx('They think you have a twin and tell everyone, but some people don\'t believe it.', 'Dia mengira kamu punya kembaran dan cerita ke semua orang, tapi ada yang tidak percaya.'), { size: { fans: 1, haters: 1 } }),
  ]),
  card({
    id: 'receipt-for-sale', title: tx('Your Signed Receipt Is for Sale', 'Struk Bertanda Tanganmu Dijual'), cast: tx('The customer from your first shift', 'Pelanggan dari shift pertamamu'), expression: 'Shocked',
    because: tx('You signed a receipt "{yacht}"', 'Kamu pernah menandatangani struk "{yacht}"'), story: tx('The receipt you signed "{yacht}" on your first day is being auctioned, and the price is already $90.', 'Struk yang kamu tanda tangani "{yacht}" di hari pertama sedang dilelang, dan harganya sudah $90.'),
  }, [
    ch(tx('Sell fifty more', 'Jual lima puluh lagi'), tx('You sell all fifty, but the owner of the first one is angry because it\'s worth less now.', 'Semuanya laku, tapi pemilik struk pertama marah karena harganya jadi turun.'), { change: { money: 110 }, size: { haters: 1 } }),
    ch(tx('Buy it yourself', 'Beli sendiri'), tx('You win the auction, and people love it: "they bought their own receipt 😭"', 'Kamu memenangkan lelangnya, dan orang-orang suka: "dia beli struknya sendiri 😭"'), { change: { money: -95 }, size: { fans: 3 } }),
  ]),
  // Booked by the choice itself (followUp), not by a flag.
  card({
    id: 'permit-letter', trouble: 'Legal', title: tx('A Letter From the City', 'Surat dari Pemerintah Kota'), cast: tx('A courier holding one long envelope', 'Kurir dengan satu amplop panjang'), expression: 'Upset',
    because: tx('You filmed without a permit', 'Kamu pernah merekam tanpa izin'), story: tx('You filmed without a permit, so the city sent you a nine-page letter and an invoice.', 'Kamu merekam tanpa izin, jadi pemerintah kota mengirimimu surat sembilan halaman dan tagihan.'),
  }, [
    ch(tx('Pay the invoice', 'Bayar tagihannya'), tx('You pay the invoice, and the case is closed.', 'Kamu membayar tagihannya, dan kasusnya ditutup.'), { change: { money: -70 } }),
    ch(tx('Read it on camera', 'Bacakan di depan kamera'), tx('You read the letter in a dramatic voice. Your fans love it, but the city wants you to stop.', 'Kamu membacakan suratnya dengan suara dramatis. Fans-mu suka sekali, tapi pemerintah kota mau kamu berhenti.'), { change: heat(9, 'Legal'), size: { fans: 2 } }),
  ]),
];
