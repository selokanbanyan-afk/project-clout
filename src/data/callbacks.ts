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
    id: 'shark-collects', trouble: 'Legal', title: tx('The Loan Shark Wants His Money', 'Rentenir Menagih Utang'), cast: tx('A loan shark, a big man in a lovely suit', 'Rentenir, pria besar dengan jas yang bagus banget'), expression: 'Shocked', sticky: true,
    because: tx('You called a loan shark', 'Kamu pernah menelepon rentenir'), story: tx('The loan shark you borrowed from is waiting at your door with two coffees. He\'s friendly, but he wants his money back, with interest.', 'Rentenir yang meminjamimu uang menunggu di depan pintumu dengan dua gelas kopi. Dia ramah, tapi mau uangnya kembali, plus bunga.'),
  }, [
    ch(tx('Pay him', 'Bayar dia'), tx('He counts the money twice and thanks you, so the debt is paid. You buy new locks anyway.', 'Dia menghitung uangnya dua kali dan berterima kasih, jadi utangmu lunas. Kamu tetap beli gembok baru.'), { change: { money: -120 }, share: { money: -0.2 } }),
    ch(tx('Ask for another week', 'Minta waktu seminggu'), tx('He agrees and writes it down in his little book. He\'ll be back in a week.', 'Dia setuju dan mencatatnya di buku kecil. Seminggu lagi dia balik.'), { change: heat(6, 'Legal'), followUp: 'shark-returns', followUpDays: 7 }),
  ]),
  card({
    id: 'shark-returns', trouble: 'Legal', title: tx('The Loan Shark Is Back', 'Rentenirnya Balik Lagi'), cast: tx('A loan shark, a big man in a lovely suit', 'Rentenir, pria besar dengan jas yang bagus banget'), expression: 'Upset', sticky: true,
    because: tx('You asked the shark for a week', 'Kamu minta waktu seminggu ke rentenir'), story: tx('The week is over and the loan shark is back. Because you made him wait, you now owe him more.', 'Sudah seminggu dan rentenirnya balik lagi. Karena kamu menunda, utangmu sekarang lebih besar.'),
  }, [
    ch(tx('Pay the higher amount', 'Bayar lebih mahal'), tx('It hurts to hand the money over, but he crosses your name out of his little book and the debt is paid.', 'Berat banget melepas uangnya, tapi namamu dicoret dari buku kecilnya dan utangmu lunas.'), { change: { money: -250 }, share: { money: -0.3 } }),
    ch(tx('Advertise his business', 'Iklankan bisnisnya'), tx('You advertise his loans to your fans to clear the debt. They\'re unhappy about it, and a detective starts asking questions.', 'Kamu iklankan pinjamannya ke fans-mu supaya lunas. Mereka nggak senang, dan seorang detektif mulai bertanya-tanya.'), { change: heat(18, 'Legal'), size: { haters: 2 } }),
  ]),
  card({
    id: 'family-candles', title: tx('Family Wants a Favor', 'Keluarga Minta Tolong'), cast: tx('Two aunties with a box of candles', 'Dua tante dengan sekardus lilin'), expression: 'Shocked',
    because: tx('Your family paid your debts', 'Keluargamu melunasi utangmu'), story: tx('Your aunties, who helped pay your debts, now sell candles that smell like soup and Grandpa. They want you to promote them.', 'Tante-tantemu, yang dulu melunasi utangmu, sekarang jualan lilin aroma kuah soto dan Kakek. Mereka mau kamu promosikan.'),
  }, [
    ch(tx('Promote the candles', 'Promosikan lilinnya'), tx('You light the soup candle on camera, everyone gets hungry, and the whole box sells out.', 'Kamu menyalakan lilin kuah soto di depan kamera, semua jadi lapar, dan lilinnya ludes.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You light the Grandpa candle on camera and people worry about you, but your aunties are delighted.', 'Kamu menyalakan lilin aroma Kakek di depan kamera dan orang jadi khawatir, tapi tante-tantemu senang.'), size: { fans: -1, haters: 1 } } } }),
    ch(tx('Buy the whole box', 'Borong sekardus'), tx('You don\'t owe your family anything now, but your home smells of soup until spring.', 'Kamu nggak punya utang budi lagi ke keluarga, tapi rumahmu bau kuah soto sampai musim semi.'), { change: { money: -80, heat: -4 } }),
  ]),
  card({
    id: 'yin-parcel', trouble: 'Legal', title: tx('Yin Wants His Favor', 'Yin Menagih Janji'), cast: tx('Yin, and a parcel that ticks', 'Yin, dan paket yang berdetak'), expression: 'Upset',
    because: tx('Yin cleared your debt', 'Yin melunasi utangmu'), story: tx('Yin paid off your debt, and now he wants something back. He asks you to carry a ticking parcel across town without filming it.', 'Yin dulu melunasi utangmu, dan sekarang dia menagih balasannya. Kamu diminta mengantar paket berdetak ke seberang kota tanpa merekamnya.'),
  }, [
    ch(tx('Carry the parcel', 'Antar paketnya'), tx('The parcel was just a clock for his grandmother. She gives you a cookie.', 'Paketnya ternyata cuma jam buat neneknya. Kamu dikasih kue kering.'), { change: heat(4, 'Legal'), size: { fans: 1 }, rolled: { bad: { outcome: tx('The parcel was full of fake handbags, and a street camera filmed you carrying it.', 'Paketnya ternyata penuh tas palsu, dan kamera jalanan merekam kamu membawanya.'), change: heat(16, 'Legal'), size: { haters: 2 } } } }),
    ch(tx('Pay him instead', 'Bayar saja dia'), tx('Yin takes the money, so you\'re even, and he carries off the parcel very carefully.', 'Yin menerima uangnya, jadi kalian impas, lalu dia membawa paketnya pelan-pelan banget.'), { change: { money: -150 } }),
  ]),
  card({
    id: 'yin-unlucky-box', trouble: 'Burnout', title: tx('An Unlucky Box', 'Kotak Sial'), cast: tx('A box that hums', 'Kotak yang bersenandung'), expression: 'Shocked',
    because: tx('You turned Yin down', 'Kamu menolak Yin'), story: tx('When you turned Yin down, he said your next box might be unlucky. Now a humming box you never ordered is at your door.', 'Waktu kamu menolak Yin, katanya kotakmu berikutnya mungkin sial. Sekarang ada kotak bersenandung di depan pintumu, padahal kamu nggak pesan.'),
  }, [
    ch(tx('Open it on camera', 'Buka di depan kamera'), tx('It\'s a small karaoke machine that\'s already singing, and your viewers want you to do a full concert.', 'Isinya mesin karaoke mini yang sudah nyanyi sendiri, dan penontonmu minta kamu konser.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('The box is full of glitter. It goes everywhere, and you\'ll be finding it for years.', 'Kotaknya penuh glitter. Berhamburan ke mana-mana, dan sisanya bakal ketemu terus bertahun-tahun.'), change: heat(8, 'Burnout'), size: { fans: 1 } } } }),
    ch(tx('Apologize to Yin', 'Minta maaf ke Yin'), tx('You pay him $40, he forgives you, and the humming stops at once.', 'Kamu bayar $40, dia memaafkanmu, dan senandungnya langsung berhenti.'), { hiddenCost: true, change: { money: -40 } }),
  ]),
  card({
    id: 'pigeon-returns', title: tx('The Pigeon Is Back', 'Merpatinya Balik Lagi'), cast: tx('One extremely confident pigeon, and its flock', 'Seekor merpati yang pede banget, dan gerombolannya'), expression: 'Delighted',
    because: tx('You made a pigeon famous', 'Kamu bikin seekor merpati terkenal'), story: tx('The pigeon you made famous is back at your window with eleven friends, all lined up as if they had practiced.', 'Merpati yang kamu bikin terkenal balik ke jendelamu bawa sebelas teman, baris rapi seolah sudah latihan.'),
  }, [
    ch(tx('Film the whole flock', 'Rekam semuanya'), tx('You film twelve pigeons walking like runway models, and it\'s your biggest post in weeks.', 'Kamu rekam dua belas merpati jalan kayak model, dan itu post terbesarmu dalam berminggu-minggu.'), { size: { fans: 3 }, feedPost: tx('they rehearsed. i did nothing. credit to the birds 🐦', 'mereka latihan sendiri. gue nggak ngapa-ngapain. semua berkat burungnya 🐦') }),
    ch(tx('Just feed them', 'Kasih makan saja'), tx('You put your phone away and feed them, and it\'s the calmest hour you\'ve had in a long time.', 'Kamu simpan HP dan memberi mereka makan, dan sudah lama kamu nggak setenang ini.'), { change: { heat: -10 } }),
  ]),
  card({
    id: 'editor-calls', title: tx('The Editor Calls', 'Editornya Menelepon'), cast: tx('A magazine editor, on her third espresso', 'Editor majalah, di gelas espresso ketiga'), expression: 'Delighted',
    because: tx('You met an editor', 'Kamu kenalan dengan editor'), story: tx('The magazine editor you met needs someone for page nine by tonight, because her model canceled.', 'Editor majalah yang kamu kenal butuh orang buat halaman sembilan malam ini, karena modelnya batal datang.'),
  }, [
    ch(tx('Do the shoot', 'Ikut pemotretan'), tx('The cover star misses a flight, so you end up on the magazine\'s cover.', 'Bintang sampulnya ketinggalan pesawat, jadi kamu yang masuk sampul majalah.'), { change: heat(6, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('Page nine turns out to be an article called "People We Found", and your name is spelled wrong three times.', 'Halaman sembilan ternyata artikel berjudul "Orang yang Kami Temukan", dan namamu salah eja tiga kali.'), change: heat(6, 'Burnout'), size: { fans: 1 } } } }),
    ch(tx('Ask to be paid', 'Minta bayaran'), tx('She respects that and pays you, then prints your photo the size of a stamp.', 'Dia salut dan membayarmu, lalu fotomu dicetak sekecil prangko.'), { change: { money: 180 }, size: { fans: 1 } }),
  ]),
  card({
    id: 'competitor-calls', trouble: 'Legal', title: tx('The Other Brand Is Back', 'Brand Saingan Balik Lagi'), cast: tx('A brand rep with a bigger budget', 'Perwakilan brand dengan anggaran lebih besar'), expression: 'Smug',
    because: tx('You told a competitor your price', 'Kamu kasih tahu hargamu ke kompetitor'), story: tx('Your sponsor\'s competitor is back with a check for the exact price you told them. They say wearing their hat won\'t break your contract.', 'Kompetitor sponsormu balik bawa cek dengan harga yang dulu kamu sebut. Katanya pakai topi mereka nggak melanggar kontrakmu.'),
  }, [
    ch(tx('Wear their hat', 'Pakai topi mereka'), tx('You get the money, but it turns out your contract does forbid it, and your sponsor finds out.', 'Uangnya masuk, tapi ternyata kontrakmu melarangnya, dan sponsormu tahu.'), { change: { money: 260, ...heat(10, 'Legal') } }),
    ch(tx('Tell your sponsor', 'Lapor ke sponsormu'), tx('Your sponsor is so touched by your loyalty that they post about you twice.', 'Sponsormu terharu sama kesetiaanmu sampai nge-post soal kamu dua kali.'), { change: { heat: -4 }, size: { fans: 2 } }),
  ]),
  card({
    id: 'face-on-a-bus', trouble: 'Legal', title: tx('Your Face Is on a Bus', 'Wajahmu Ada di Bus'), cast: tx('A tourist with a photo of a bus', 'Turis dengan foto sebuah bus'), expression: 'Shocked',
    because: tx('You signed away your face', 'Kamu menjual hak atas wajahmu'), story: tx('You sold the rights to your face. A tourist recognizes you, because in their country your face is on every bus and even on a yogurt.', 'Kamu pernah menjual hak atas wajahmu. Seorang turis mengenalimu karena di negaranya wajahmu ada di semua bus, bahkan di yoghurt.'),
  }, [
    ch(tx('Greet your fans there', 'Sapa fans di sana'), tx('You record a hello in their language, and even the bus drivers there follow you.', 'Kamu merekam salam dalam bahasa mereka, dan sopir bus di sana pun ikut follow kamu.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('Your hello turns out to be a very rude word there, and the whole country is laughing at you.', 'Salammu ternyata kata yang kasar banget di sana, dan satu negara ngetawain kamu.'), size: { fans: 1, haters: 2 } } } }),
    ch(tx('Buy your face back', 'Tebus hak wajahmu'), tx('You pay a lawyer to get the rights back, and a cow takes your place on the yogurt.', 'Kamu bayar pengacara buat menebus haknya, dan di yoghurt itu kamu digantikan gambar sapi.'), { change: { money: -140, heat: -8 } }),
  ]),
  card({
    id: 'tony-wedding', title: tx('Big Tony Needs a Stylist', 'Bang Tony Butuh Stylist'), cast: tx('Big Tony, in a suit that\'s about to give up', 'Bang Tony, dengan jas yang hampir menyerah'), expression: 'Happy',
    because: tx('You gave Tony a makeover', 'Kamu pernah me-makeover Bang Tony'), story: tx('Tony is the best man at a wedding on Saturday, but his only suit is too small. After your makeover, he trusts only you to dress him.', 'Sabtu ini Tony jadi pendamping pengantin, tapi satu-satunya jasnya kekecilan. Sejak makeover itu, dia cuma percaya kamu.'),
  }, [
    ch(tx('Find him an outfit', 'Dandani yang benar'), tx('Tony looks great and gives a wonderful speech, and forty of his coworkers follow you.', 'Tony kelihatan keren dan pidatonya bagus banget, dan empat puluh rekan kerjanya follow kamu.'), { change: { money: -40 }, size: { fans: 3 } }),
    ch(tx('Just encourage him', 'Semangati saja'), tx('He wears the small suit and it rips while he\'s dancing. He thinks it\'s funny and sends you the video.', 'Dia pakai jas kekecilan itu dan robek pas dansa. Menurutnya lucu, jadi dia kirim videonya ke kamu.'), { size: { fans: 1 } }),
  ]),
  card({
    id: 'noodle-special', title: tx('A Spicier Noodle Dish', 'Mi yang Lebih Pedas'), cast: tx('The noodle man, owner of a noodle shop', 'Bapak mi, pemilik warung mi'), expression: 'Delighted',
    because: tx('You found the noodle man', 'Kamu menemukan bapak mi'), story: tx('The dish named after you is the noodle man\'s best seller. He made a much spicier version and wants you to try it first.', 'Menu dengan namamu paling laris di warung bapak mi. Dia bikin versi yang jauh lebih pedas dan mau kamu coba duluan.'),
  }, [
    ch(tx('Eat it live', 'Makan sambil live'), tx('You cry and sweat, but you finish the bowl while your viewers cheer in capital letters.', 'Kamu nangis dan keringatan, tapi mangkuknya habis sementara chat-mu heboh pakai huruf besar.'), { change: heat(5, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('You give up after four seconds and drink water from a flower vase, and that\'s the part everyone shares.', 'Kamu menyerah setelah empat detik dan minum dari vas bunga. Justru bagian itu yang disebar orang.'), change: heat(5, 'Burnout'), size: { fans: 1, haters: 1 } } } }),
    ch(tx('Ask for less spice', 'Minta yang nggak pedas'), tx('He\'s disappointed, but he makes you a mild bowl and gives you a share of the sales.', 'Dia kecewa, tapi tetap membuatkan yang nggak pedas dan memberimu bagian dari penjualannya.'), { change: { money: 90 } }),
  ]),
  card({
    id: 'designer-show', title: tx('The Student\'s First Real Show', 'Peragaan Pertama Si Mahasiswi'), cast: tx('A design student, now with an assistant', 'Mahasiswi desain, sekarang punya asisten'), expression: 'Delighted',
    because: tx('You modeled for a student', 'Kamu jadi model buat mahasiswi desain'), story: tx('The design student you modeled for now has a real fashion show. She wants you to wear the final outfit, which weighs twenty pounds.', 'Mahasiswi desain yang dulu kamu bantu sekarang punya peragaan sungguhan. Dia mau kamu memakai baju penutupnya, yang beratnya sembilan kilo.'),
  }, [
    ch(tx('Wear the final outfit', 'Pakai baju penutupnya'), tx('You clank down the runway like a kitchen drawer, and the whole audience stands up to clap.', 'Kamu berjalan gemerincing kayak laci dapur, dan semua penonton berdiri tepuk tangan.'), { change: heat(5, 'Burnout'), size: { fans: 3 } }),
    ch(tx('Watch from the front', 'Nonton dari depan'), tx('You cheer from the front row, and photographers catch you tearing up at the final outfit.', 'Kamu bersorak di barisan depan, dan fotografer memotretmu pas terharu lihat baju penutupnya.'), { size: { fans: 1 } }),
  ]),
  card({
    id: 'window-rival', title: tx('They Copied Your Window', 'Etalasemu Ditiru'), cast: tx('A shop manager with binoculars', 'Manajer toko dengan teropong'), expression: 'Smug',
    because: tx('You designed a shop window', 'Kamu pernah menata etalase toko'), story: tx('The shop across the street copied the window you designed, and theirs looks better. Your old manager calls you for help.', 'Toko seberang meniru etalase rancanganmu, dan punya mereka lebih bagus. Manajer lamamu menelepon minta bantuan.'),
  }, [
    ch(tx('Redo your window tonight', 'Tata ulang malam ini'), tx('You add moving parts to the window, and by morning a crowd has gathered to look at it.', 'Kamu tambahkan bagian yang bergerak, dan paginya orang berkerumun buat melihatnya.'), { change: { money: 70, ...heat(4, 'Burnout') }, size: { fans: 2 } }),
    ch(tx('Design theirs too', 'Tata punya mereka juga'), tx('Both shops pay you, and neither knows that you work for the other.', 'Dua toko membayarmu, dan dua-duanya nggak tahu kamu kerja buat yang satunya.'), { change: { money: 150, ...heat(6, 'Outrage') }, rolled: { bad: { outcome: tx('Both managers come to thank you at the same time and find out that you worked for both of them.', 'Kedua manajer datang berterima kasih di waktu yang sama dan jadi tahu kamu kerja buat dua-duanya.'), change: heat(10, 'Outrage'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'street-interview-again', title: tx('Another Street Interview', 'Wawancara Jalanan Lagi'), cast: tx('A street interviewer with a bigger microphone', 'Pewawancara jalanan dengan mikrofon lebih besar'), expression: 'Smug',
    because: tx('You\'re a regular on Rate My Fit', 'Kamu langganan di Rate My Fit'), story: tx('The street-style interviewer you know asks you a harder question this time: whose outfit on this street is the worst? People are listening.', 'Pewawancara street style langgananmu kasih pertanyaan yang lebih susah: outfit siapa yang paling parah di jalan ini? Orang-orang mendengarkan.'),
  }, [
    ch(tx('Say it\'s your own', 'Bilang punyamu sendiri'), tx('You list everything wrong with your own outfit, and the crowd claps.', 'Kamu sebutkan semua yang salah dari outfit-mu sendiri, dan orang-orang tepuk tangan.'), { change: { heat: -4 }, size: { fans: 2 } }),
    ch(tx('Point at someone', 'Tunjuk seseorang'), tx('You point at someone who turns out to be a mannequin, and the interviewer laughs until the microphone falls.', 'Yang kamu tunjuk ternyata manekin, dan pewawancaranya ngakak sampai mikrofonnya jatuh.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You point at a man who turns out to be on his way to a funeral, and the whole street boos you.', 'Kamu menunjuk bapak yang ternyata mau melayat, dan satu jalan menyorakimu.'), change: heat(12, 'Outrage'), size: { fans: -1, haters: 2 } } } }),
  ]),
  card({
    id: 'villain-booking', trouble: 'Outrage', title: tx('Play a Villain on Stage', 'Jadi Penjahat di Panggung'), cast: tx('A theater manager with a cape', 'Manajer teater dengan sehelai jubah'), expression: 'Smug',
    because: tx('You leaned into being the villain', 'Kamu sengaja jadi si jahat'), story: tx('The town theater needs a villain for its play, and the manager wants you because people already boo you.', 'Teater kota butuh pemeran penjahat, dan manajernya mau kamu karena orang memang sudah suka menyorakimu.'),
  }, [
    ch(tx('Play the villain', 'Jadi penjahatnya'), tx('Two hundred children have a great time booing you, and their parents ask for photos.', 'Dua ratus anak senang banget menyorakimu, dan orang tuanya minta foto.'), { change: { money: 120, ...heat(4, 'Outrage') }, size: { fans: 2, haters: 1 } }),
    ch(tx('Ask to be hero', 'Minta jadi pahlawannya'), tx('At first nobody believes you as the hero, but by the end even some of your haters are clapping.', 'Awalnya nggak ada yang percaya kamu jadi pahlawan, tapi di akhir haters-mu pun ada yang tepuk tangan.'), { change: { heat: -8 }, size: { haters: -1 }, rolled: { bad: { outcome: tx('The audience boos you through the whole play, even when you rescue the dog.', 'Penonton menyorakimu sepanjang acara, bahkan pas kamu menyelamatkan anjingnya.'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'redemption-tested', trouble: 'Outrage', title: tx('Your Old Posts Are Back', 'Post Lamamu Dibahas Lagi'), cast: tx('A podcaster with a folder', 'Podcaster dengan sebuah map'), expression: 'Upset',
    because: tx('You promised to do better', 'Kamu janji jadi lebih baik'), story: tx('You promised to do better. Now a podcaster has printed every bad thing you ever posted and asks if you\'ve really changed.', 'Kamu sudah janji jadi lebih baik. Sekarang seorang podcaster mencetak semua post jelekmu dan bertanya apa kamu benar sudah berubah.'),
  }, [
    ch(tx('Read them out yourself', 'Bacakan sendiri'), tx('You read all forty posts out loud and cringe at the worst ones yourself, so people believe you\'ve changed.', 'Kamu bacakan keempat puluh post itu dan meringis sendiri di bagian terparah, jadi orang percaya kamu berubah.'), { change: { heat: -14 }, size: { fans: 2, haters: -1 } }),
    ch(tx('Leave the interview', 'Tinggalkan wawancara'), tx('People laugh at you for leaving, and your empty chair even gets its own fan account.', 'Orang ngetawain kamu karena pergi, dan kursi kosongmu sampai punya akun fans sendiri.'), { change: heat(8, 'Outrage'), size: { haters: 2 } }),
  ]),
  card({
    id: 'receipt-customer-back', title: tx('The Customer Recognized You', 'Pelanggan Itu Mengenalimu'), cast: tx('The customer from your first shift', 'Pelanggan dari shift pertamamu'), expression: 'Shocked',
    because: tx('You told a customer it wasn\'t you', 'Kamu bilang ke pelanggan itu bukan kamu'), story: tx('The customer from your first shift is back. You said it wasn\'t you in the yacht video, but they compared your ears and know it was.', 'Pelanggan dari shift pertamamu balik lagi. Dulu kamu bilang yang di video yacht itu bukan kamu, tapi dia cocokkan telingamu dan sekarang yakin.'),
  }, [
    ch(tx('Admit it was you', 'Akui itu kamu'), tx('They scream, hug you, and tell everyone how nice you are.', 'Dia menjerit, memelukmu, dan cerita ke semua orang kalau kamu baik.'), { size: { fans: 2 } }),
    ch(tx('Deny it again', 'Tetap bilang bukan'), tx('They decide you must have a twin, and your made-up twin already has four hundred followers.', 'Dia menyimpulkan kamu punya kembaran, dan kembaran khayalanmu itu sudah punya empat ratus followers.'), { size: { fans: 1, haters: 1 } }),
  ]),
  card({
    id: 'receipt-for-sale', title: tx('Your Signed Receipt Is for Sale', 'Struk Tanda Tanganmu Dijual'), cast: tx('The customer from your first shift', 'Pelanggan dari shift pertamamu'), expression: 'Shocked',
    because: tx('You signed a receipt "{yacht}"', 'Kamu tanda tangan struk "{yacht}"'), story: tx('The receipt you signed "{yacht}" on your first day is being auctioned, and the bidding is already at $90.', 'Struk yang kamu tanda tangani "{yacht}" di hari pertama sedang dilelang, dan tawarannya sudah $90.'),
  }, [
    ch(tx('Sell fifty more', 'Jual lima puluh lagi'), tx('You sell all fifty, but the first receipt is now worth much less and its collector is furious.', 'Lima puluh-lima puluhnya laku, tapi harga struk pertama anjlok dan kolektornya marah besar.'), { change: { money: 110 }, size: { haters: 1 } }),
    ch(tx('Buy it yourself', 'Beli sendiri'), tx('You win the auction, and people find it funny: "they bought their own receipt 😭"', 'Kamu menang lelangnya, dan orang-orang ketawa: "dia beli struknya sendiri 😭"'), { change: { money: -95 }, size: { fans: 3 } }),
  ]),
  // Booked by the choice itself (followUp), not by a flag.
  card({
    id: 'permit-letter', trouble: 'Legal', title: tx('A Letter From the City', 'Surat dari Pemkot'), cast: tx('A courier holding one long envelope', 'Kurir dengan satu amplop panjang'), expression: 'Upset',
    because: tx('You filmed without a permit', 'Kamu merekam tanpa izin'), story: tx('You filmed without a permit, so the city sent you a nine-page letter and an invoice.', 'Kamu merekam tanpa izin, jadi pemkot mengirimimu surat sembilan halaman dan tagihan.'),
  }, [
    ch(tx('Pay the invoice', 'Bayar tagihannya'), tx('You pay the invoice and the case is closed. The receipt is nine pages too.', 'Kamu bayar tagihannya dan kasusnya ditutup. Kuitansinya juga sembilan halaman.'), { change: { money: -70 } }),
    ch(tx('Read it on camera', 'Bacakan di video'), tx('You read the letter in a dramatic voice, and your fans beg for a page ten. The city wants you to stop.', 'Kamu bacakan suratnya dengan suara dramatis, dan fans-mu minta halaman sepuluh. Pemkot minta kamu berhenti.'), { change: heat(9, 'Legal'), size: { fans: 2 } }),
  ]),
];
