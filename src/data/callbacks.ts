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
    id: 'shark-collects', trouble: 'Legal', title: tx('The Shark Collects', 'Si Lintah Darat Menagih'), cast: tx('A loan shark, a big man in a lovely suit', 'Rentenir, pria besar dengan jas yang bagus banget'), expression: 'Shocked', sticky: true,
    because: tx('You called a loan shark', 'Kamu pernah menelepon rentenir'), story: tx('He\'s waiting on your step with two coffees. One is for you. "Friends pay friends back," he says. "With interest."', 'Dia menunggu di depan pintumu dengan dua gelas kopi. Satu buat kamu. "Teman itu bayar utang ke teman," katanya. "Pakai bunga."'),
  }, [
    ch(tx('Pay him', 'Bayar dia'), tx('He counts it twice, thanks you, and compliments your curtains. You buy new locks.', 'Dia menghitungnya dua kali, bilang terima kasih, lalu memuji gordenmu. Kamu beli gembok baru.'), { change: { money: -120 }, share: { money: -0.2 } }),
    ch(tx('Ask for a week', 'Minta waktu seminggu'), tx('"Of course." He writes something in a very small book.', '"Boleh." Dia mencatat sesuatu di buku yang kecil sekali.'), { change: heat(6, 'Legal'), followUp: 'shark-returns', followUpDays: 7 }),
  ]),
  card({
    id: 'shark-returns', trouble: 'Legal', title: tx('One Week Later', 'Seminggu Kemudian'), cast: tx('A loan shark, a big man in a lovely suit', 'Rentenir, pria besar dengan jas yang bagus banget'), expression: 'Upset', sticky: true,
    because: tx('You asked the shark for a week', 'Kamu minta waktu seminggu ke rentenir'), story: tx('No coffee this time. The small book is open. The number in it has grown.', 'Kali ini nggak ada kopi. Buku kecilnya terbuka. Angka di dalamnya sudah tumbuh.'),
  }, [
    ch(tx('Pay the new number', 'Bayar angka barunya'), tx('It hurts. He closes the book. It\'s the nicest sound you\'ve heard all month.', 'Perih. Dia menutup bukunya. Itu suara paling merdu yang kamu dengar sebulan ini.'), { change: { money: -250 }, share: { money: -0.3 } }),
    ch(tx('Advertise his business', 'Iklankan bisnisnya'), tx('"Fast cash, no questions." Your fans have questions. So does a detective.', '"Dana cepat, tanpa banyak tanya." Fans-mu banyak tanya. Detektif juga.'), { change: heat(18, 'Legal'), size: { haters: 2 } }),
  ]),
  card({
    id: 'family-candles', title: tx('Family Wants a Favor', 'Keluarga Minta Tolong'), cast: tx('Two aunties with a box of candles', 'Dua tante dengan sekardus lilin'), expression: 'Shocked',
    because: tx('Your family paid your debts', 'Keluargamu melunasi utangmu'), story: tx('Your aunties have started a candle business. The scents are Soup, Grandpa and Tuesday. "You have all those followers, dear."', 'Tante-tantemu mulai bisnis lilin. Aromanya: Kuah Soto, Kakek, dan Hari Selasa. "Followers kamu kan banyak, Sayang."'),
  }, [
    ch(tx('Promote the candles', 'Promosikan lilinnya'), tx('You light Tuesday on camera. It sells out. Nobody can explain it.', 'Kamu menyalakan Hari Selasa di depan kamera. Ludes. Nggak ada yang bisa menjelaskan.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You light Grandpa on camera. Comments: "are they ok". The aunties are delighted anyway.', 'Kamu menyalakan Kakek di depan kamera. Komentar: "dia nggak apa-apa kan?" Tante-tantemu tetap senang.'), size: { fans: -1, haters: 1 } } } }),
    ch(tx('Buy the whole box', 'Borong sekardus'), tx('You\'re even with your family. Your home smells of Soup until spring.', 'Kamu dan keluargamu impas. Rumahmu bau kuah soto sampai musim semi.'), { change: { money: -80, heat: -4 } }),
  ]),
  card({
    id: 'yin-parcel', trouble: 'Legal', title: tx('Yin Wants His Favor', 'Yin Menagih Janji'), cast: tx('Yin, and a parcel that ticks', 'Yin, dan paket yang berdetak'), expression: 'Upset',
    because: tx('Yin cleared your debt', 'Yin melunasi utangmu'), story: tx('"Take this across town," says Yin. "Do not shake it. Do not film it. Definitely do not name it."', '"Antar ini ke seberang kota," kata Yin. "Jangan dikocok. Jangan direkam. Dan jangan sampai kamu kasih nama."'),
  }, [
    ch(tx('Carry the parcel', 'Antar paketnya'), tx('It was a clock. For his grandmother. She gives you a cookie.', 'Isinya jam. Buat neneknya. Kamu dikasih kue kering.'), { change: heat(4, 'Legal'), size: { fans: 1 }, rolled: { bad: { outcome: tx('It was forty fake handbags and a clock. A street camera gets your good side.', 'Isinya empat puluh tas palsu dan satu jam. Kamera jalanan menangkap sisi terbaikmu.'), change: heat(16, 'Legal'), size: { haters: 2 } } } }),
    ch(tx('Pay him off', 'Bayar saja dia'), tx('Yin weighs the envelope in one paw. "We never met," he says, waving goodbye.', 'Yin menimbang amplopnya dengan satu cakar. "Kita nggak pernah ketemu," katanya sambil melambai.'), { change: { money: -150 } }),
  ]),
  card({
    id: 'yin-unlucky-box', trouble: 'Burnout', title: tx('An Unlucky Box', 'Kotak Sial'), cast: tx('A box that hums', 'Kotak yang bersenandung'), expression: 'Shocked',
    because: tx('You turned Yin down', 'Kamu menolak Yin'), story: tx('Yin said your next box "might be unlucky". There\'s a box on your step. You didn\'t order one. It\'s humming.', 'Kata Yin, kotakmu berikutnya "mungkin agak sial". Ada kotak di depan pintumu. Kamu nggak pesan apa-apa. Kotaknya bersenandung.'),
  }, [
    ch(tx('Open it on camera', 'Buka di depan kamera'), tx('It\'s a tiny karaoke machine, already singing. The internet demands a full concert.', 'Isinya mesin karaoke mini yang sudah nyanyi duluan. Netizen minta konser penuh.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('Glitter. All of it. You will find some at your retirement party.', 'Glitter. Semuanya. Sisanya masih bakal ketemu di pesta pensiunmu.'), change: heat(8, 'Burnout'), size: { fans: 1 } } } }),
    ch(tx('Apologize to Yin', 'Minta maaf ke Yin'), tx('He accepts, along with $40. The humming stops at once. You don\'t ask.', 'Dia memaafkan, plus terima $40. Senandungnya langsung berhenti. Kamu nggak tanya-tanya.'), { change: { money: -40 } }),
  ]),
  card({
    id: 'pigeon-returns', title: tx('The Pigeon Is Back', 'Merpatinya Balik Lagi'), cast: tx('One extremely confident pigeon, and its flock', 'Seekor merpati yang pede banget, dan gerombolannya'), expression: 'Delighted',
    because: tx('You made a pigeon famous', 'Kamu bikin seekor merpati terkenal'), story: tx('Your mascot is on the windowsill. It brought eleven friends. They\'re standing in height order. They have clearly rehearsed.', 'Maskotmu nangkring di jendela. Dia bawa sebelas teman. Mereka baris urut tinggi badan. Jelas sudah latihan.'),
  }, [
    ch(tx('Film the whole flock', 'Rekam semuanya'), tx('Twelve pigeons, one catwalk, zero crumbs left. Your biggest post in weeks.', 'Dua belas merpati, satu catwalk, nol remah tersisa. Post terbesarmu dalam berminggu-minggu.'), { size: { fans: 3 }, feedPost: tx('they rehearsed. i did nothing. credit to the birds 🐦', 'mereka latihan sendiri. gue nggak ngapa-ngapain. kredit ke burungnya 🐦') }),
    ch(tx('Just feed them', 'Kasih makan saja'), tx('You put the phone away and sit with them. It\'s the calmest hour of your year.', 'Kamu simpan HP dan duduk bareng mereka. Satu jam paling tenang sepanjang tahunmu.'), { change: { heat: -10 } }),
  ]),
  card({
    id: 'editor-calls', title: tx('The Editor Calls', 'Editornya Menelepon'), cast: tx('A magazine editor, on her third espresso', 'Editor majalah, di gelas espresso ketiga'), expression: 'Delighted',
    because: tx('You met an editor', 'Kamu kenalan dengan editor'), story: tx('"I need a face for page nine by tonight," she says. "Somebody else\'s fell through. Don\'t ask."', '"Saya butuh wajah buat halaman sembilan, malam ini," katanya. "Wajah yang satunya batal. Jangan tanya."'),
  }, [
    ch(tx('Do the shoot', 'Ikut pemotretan'), tx('Page nine becomes page one when the cover star misses a flight. That\'s you. On a cover.', 'Halaman sembilan jadi halaman satu karena bintang sampulnya ketinggalan pesawat. Itu kamu. Di sampul.'), { change: heat(6, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('Page nine is an article called "People We Found". Your name is spelled three ways.', 'Halaman sembilan ternyata artikel berjudul "Orang yang Kami Temukan". Namamu dieja tiga versi.'), change: heat(6, 'Burnout'), size: { fans: 1 } } } }),
    ch(tx('Ask for a fee', 'Minta bayaran'), tx('"Finally, a professional." She pays, and prints a very small photo.', '"Akhirnya, ada yang profesional." Dia bayar, lalu mencetak fotomu kecil sekali.'), { change: { money: 180 }, size: { fans: 1 } }),
  ]),
  card({
    id: 'competitor-calls', trouble: 'Legal', title: tx('They Remembered Your Price', 'Mereka Ingat Hargamu'), cast: tx('A brand rep with a bigger budget', 'Perwakilan brand dengan anggaran lebih besar'), expression: 'Smug',
    because: tx('You told a competitor your price', 'Kamu kasih tahu hargamu ke kompetitor'), story: tx('The other brand is back, with your exact price on a check and a very innocent smile. "Your contract doesn\'t say anything about hats."', 'Brand yang satunya balik, bawa cek dengan angka persis hargamu dan senyum sok polos. "Kontrakmu kan nggak nyebut soal topi."'),
  }, [
    ch(tx('Wear their hat', 'Pakai topi mereka'), tx('Your contract does say something about hats. Page nineteen. The check had already cleared.', 'Kontrakmu ternyata nyebut soal topi. Halaman sembilan belas. Untung ceknya sudah cair.'), { change: { money: 260, ...heat(10, 'Legal') } }),
    ch(tx('Tell your sponsor', 'Lapor ke sponsormu'), tx('Loyalty! Your sponsor cries on the phone and posts about you twice.', 'Setia! Sponsormu nangis di telepon dan nge-post soal kamu dua kali.'), { change: { heat: -4 }, size: { fans: 2 } }),
  ]),
  card({
    id: 'face-on-a-bus', trouble: 'Legal', title: tx('Your Face Is on a Bus', 'Wajahmu Ada di Bus'), cast: tx('A tourist with a photo of a bus', 'Turis dengan foto sebuah bus'), expression: 'Shocked',
    because: tx('You signed away your face', 'Kamu menjual hak atas wajahmu'), story: tx('A tourist stops you, shaking. Back home your face is on every bus. Also a yogurt. Also, they think, a bank.', 'Seorang turis mencegatmu, gemetaran. Di negaranya, wajahmu ada di semua bus. Di yoghurt juga. Dan kalau nggak salah, di bank.'),
  }, [
    ch(tx('Greet your public', 'Sapa penggemarmu'), tx('You record a hello in a language you don\'t speak. A whole country follows you back.', 'Kamu merekam salam dalam bahasa yang nggak kamu kuasai. Satu negara follow kamu balik.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('Your hello turns out to be a very rude word. A whole country is laughing. Most of them kindly.', 'Salammu ternyata kata yang kasar banget. Satu negara ketawa. Kebanyakan sih baik-baik.'), size: { fans: 1, haters: 2 } } } }),
    ch(tx('Buy your face back', 'Tebus wajahmu'), tx('A lawyer, a stamp and a long call. Your face is yours again. The yogurt keeps the smile.', 'Satu pengacara, satu meterai, satu telepon panjang. Wajahmu jadi milikmu lagi. Senyumnya tetap punya si yoghurt.'), { change: { money: -140, heat: -8 } }),
  ]),
  card({
    id: 'tony-wedding', title: tx('Big Tony Has a Date', 'Bang Tony Mau Kondangan'), cast: tx('Big Tony, in a suit that is losing', 'Bang Tony, dengan jas yang mulai kalah'), expression: 'Happy',
    because: tx('You gave Tony a makeover', 'Kamu pernah me-makeover Bang Tony'), story: tx('Tony is a best man on Saturday. He has one suit, one tie and no idea. "You\'re the only stylist I trust," he says. You\'re not a stylist.', 'Sabtu ini Tony jadi pendamping pengantin. Dia punya satu jas, satu dasi, dan nol ide. "Cuma kamu stylist yang aku percaya," katanya. Kamu bukan stylist.'),
  }, [
    ch(tx('Style him properly', 'Dandani yang benar'), tx('Tony gives the speech of his life. Forty forklift drivers follow you before the cake.', 'Tony kasih pidato terbaik seumur hidupnya. Empat puluh sopir forklift follow kamu sebelum kuenya dipotong.'), { change: { money: -40 }, size: { fans: 3 } }),
    ch(tx('Just cheer him on', 'Semangati saja'), tx('He goes in the small suit. It splits during the first dance. He sends you the video himself, proud.', 'Dia berangkat dengan jas kekecilan. Jasnya robek pas dansa pertama. Dia sendiri yang kirim videonya ke kamu, bangga.'), { size: { fans: 1 } }),
  ]),
  card({
    id: 'noodle-special', title: tx('The Influencer, Extra Spicy', 'Si Influencer, Ekstra Pedas'), cast: tx('The noodle man, owner of a noodle shop', 'Bapak mi, pemilik warung mi'), expression: 'Delighted',
    because: tx('You found the noodle man', 'Kamu menemukan bapak mi'), story: tx('Your dish is his best seller, and he wants to make it hotter. You get the first bowl. He has put out a fire extinguisher.', 'Menu dengan namamu paling laris, dan dia mau bikin lebih pedas. Kamu dapat mangkuk pertama. Dia sudah menyiapkan alat pemadam api.'),
  }, [
    ch(tx('Eat it live', 'Makan sambil live'), tx('You cry, you sweat, you finish it. "INFLUENCER DOWN" trends for an hour.', 'Kamu nangis, keringatan, dan habis. "INFLUENCER TUMBANG" trending sejam.'), { change: heat(5, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('You last four seconds and drink from a vase. The clip is very short and very popular.', 'Kamu tahan empat detik, lalu minum dari vas bunga. Klipnya pendek banget dan laku banget.'), change: heat(5, 'Burnout'), size: { fans: 1, haters: 1 } } } }),
    ch(tx('Ask for the mild', 'Minta yang nggak pedas'), tx('He looks at you for a long time. He makes the mild. He cuts you in on the sales.', 'Dia menatapmu lama. Dia bikinkan yang nggak pedas. Dia juga kasih kamu bagian dari penjualannya.'), { change: { money: 90 } }),
  ]),
  card({
    id: 'designer-show', title: tx('The Zip Tie Show', 'Peragaan Kabel Ties'), cast: tx('A design student, now with an assistant', 'Mahasiswi desain, sekarang punya asisten'), expression: 'Delighted',
    because: tx('You modeled for a student', 'Kamu jadi model buat mahasiswi desain'), story: tx('The zip tie student has a real show, a real venue and one empty spot at the end. "It has to be you. The finale weighs twenty pounds."', 'Mahasiswi kabel ties itu punya acara beneran, gedung beneran, dan satu slot kosong di akhir. "Harus kamu. Baju penutupnya sembilan kilo."'),
  }, [
    ch(tx('Walk the finale', 'Jalan paling akhir'), tx('You clatter down the runway like a drawer full of forks. Standing ovation.', 'Kamu berkerincing di catwalk kayak laci penuh garpu. Semua berdiri tepuk tangan.'), { change: heat(5, 'Burnout'), size: { fans: 3 } }),
    ch(tx('Watch from the front', 'Nonton dari depan'), tx('You clap in all the right places and get photographed doing it.', 'Kamu tepuk tangan di momen yang pas, dan difoto pas lagi tepuk tangan.'), { size: { fans: 1 } }),
  ]),
  card({
    id: 'window-rival', title: tx('The Window Across the Street', 'Etalase Seberang Jalan'), cast: tx('A shop manager with binoculars', 'Manajer toko dengan teropong'), expression: 'Smug',
    because: tx('You became the window person', 'Kamu jadi orang etalase'), story: tx('The shop across the street has copied your window. Same pose, same scarf, better lighting. Your old manager calls you, breathing hard.', 'Toko seberang nyontek etalasemu. Pose sama, syal sama, lampunya lebih bagus. Manajer lamamu menelepon, napasnya memburu.'),
  }, [
    ch(tx('Restyle it tonight', 'Tata ulang malam ini'), tx('By morning yours has a moving part. There is a crowd. Someone brought a chair.', 'Paginya, etalasemu ada bagian yang bergerak. Orang berkerumun. Ada yang bawa kursi.'), { change: { money: 70, ...heat(4, 'Burnout') }, size: { fans: 2 } }),
    ch(tx('Style theirs too', 'Tata punya mereka juga'), tx('Both shops pay you. Neither knows. You wave at yourself across the street.', 'Dua toko bayar kamu. Dua-duanya nggak tahu. Kamu melambai ke dirimu sendiri di seberang jalan.'), { change: { money: 150, ...heat(6, 'Outrage') }, rolled: { bad: { outcome: tx('Both managers turn up to thank you. At the same time.', 'Dua manajer datang mau bilang terima kasih. Barengan.'), change: heat(10, 'Outrage'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'street-interview-again', title: tx('Rate My Fit, the Rematch', 'Rate My Fit, Babak Dua'), cast: tx('A street interviewer with a bigger microphone', 'Pewawancara jalanan dengan mikrofon lebih besar'), expression: 'Smug',
    because: tx('You\'re a regular on Rate My Fit', 'Kamu langganan di Rate My Fit'), story: tx('"Our favorite guest!" Today\'s question is harder: "Whose outfit on this street is the worst?" Everyone on the street has stopped walking.', '"Tamu favorit kita!" Pertanyaan hari ini lebih susah: "Outfit siapa yang paling parah di jalan ini?" Semua orang di jalan berhenti jalan.'),
  }, [
    ch(tx('Say your own', 'Bilang punyamu sendiri'), tx('The street applauds. An old man shakes your hand and won\'t let go.', 'Satu jalan tepuk tangan. Seorang bapak tua menyalamimu dan nggak mau lepas.'), { change: { heat: -4 }, size: { fans: 2 } }),
    ch(tx('Point at someone', 'Tunjuk seseorang'), tx('You point. It\'s a mannequin. Legendary.', 'Kamu menunjuk. Ternyata manekin. Legendaris.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You point. He\'s on his way to a funeral.', 'Kamu menunjuk. Dia lagi mau melayat.'), change: heat(12, 'Outrage'), size: { fans: -1, haters: 2 } } } }),
  ]),
  card({
    id: 'villain-booking', trouble: 'Outrage', title: tx('Booked as the Villain', 'Dipesan Jadi Penjahat'), cast: tx('A theater manager with a cape', 'Manajer teater dengan sehelai jubah'), expression: 'Smug',
    because: tx('You leaned into being the villain', 'Kamu sengaja jadi si jahat'), story: tx('The town play needs somebody the audience already boos. "No rehearsal needed," says the manager, holding up the cape.', 'Drama kota butuh orang yang memang sudah disoraki penonton. "Nggak perlu latihan," kata manajernya sambil angkat jubah.'),
  }, [
    ch(tx('Take the cape', 'Ambil jubahnya'), tx('Two hundred children boo you with real joy. Their parents ask for photos.', 'Dua ratus anak menyorakimu dengan bahagia. Orang tuanya minta foto.'), { change: { money: 120, ...heat(4, 'Outrage') }, size: { fans: 2, haters: 1 } }),
    ch(tx('Play the hero instead', 'Jadi pahlawannya saja'), tx('Nobody buys it for the first act. By the end, one kid is crying and three haters are clapping.', 'Sebabak penuh nggak ada yang percaya. Di akhir, satu anak nangis dan tiga haters tepuk tangan.'), { change: { heat: -8 }, size: { haters: -1 }, rolled: { bad: { outcome: tx('They boo the hero. They boo the horse. It\'s a long show.', 'Pahlawannya disoraki. Kudanya disoraki. Pertunjukannya panjang banget.'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'redemption-tested', trouble: 'Outrage', title: tx('Somebody Kept Screenshots', 'Ada yang Nyimpan Screenshot'), cast: tx('A podcaster with a folder', 'Podcaster dengan sebuah map'), expression: 'Upset',
    because: tx('You promised to do better', 'Kamu janji jadi lebih baik'), story: tx('A podcaster has every bad thing you ever posted, printed, in a folder, with tabs. "So. Have you changed?"', 'Seorang podcaster punya semua post jelekmu, dicetak, dalam map, lengkap dengan pembatas. "Jadi. Sudah berubah?"'),
  }, [
    ch(tx('Read them out yourself', 'Bacakan sendiri'), tx('You read all forty. By the ninth you\'re both laughing. People believe you this time.', 'Kamu bacakan semua, empat puluh. Di nomor sembilan kalian berdua sudah ketawa. Kali ini orang percaya.'), { change: { heat: -14 }, size: { fans: 2, haters: -1 } }),
    ch(tx('Walk out', 'Tinggalkan ruangan'), tx('The empty chair gets its own fan account.', 'Kursi kosongnya sekarang punya akun fans sendiri.'), { change: heat(8, 'Outrage'), size: { haters: 2 } }),
  ]),
  card({
    id: 'receipt-customer-back', title: tx('It WAS You', 'TUH KAN ITU KAMU'), cast: tx('The customer from your first shift', 'Pelanggan dari shift pertamamu'), expression: 'Shocked',
    because: tx('You told a customer it wasn\'t you', 'Kamu bilang ke pelanggan itu bukan kamu'), story: tx('The customer from day one walks up holding a phone and a printed photo of your ear. "I knew it. I KNEW it. The ears match."', 'Pelanggan hari pertama nyamperin, bawa HP dan foto telingamu yang dicetak. "Tuh kan. TUH KAN. Telinganya sama."'),
  }, [
    ch(tx('Fine, it was me', 'Iya deh, itu aku'), tx('They scream. They hug you. They tell everyone they were right, and that you\'re lovely.', 'Dia menjerit. Kamu dipeluk. Dia cerita ke semua orang bahwa dia benar, dan bahwa kamu baik banget.'), { size: { fans: 2 } }),
    ch(tx('Deny the ear', 'Bantah soal telinga'), tx('You have a twin now. The twin already has four hundred followers.', 'Sekarang kamu punya kembaran. Kembaranmu sudah punya empat ratus followers.'), { size: { fans: 1, haters: 1 } }),
  ]),
  card({
    id: 'receipt-for-sale', title: tx('The Receipt Is for Sale', 'Struknya Dijual'), cast: tx('The customer from your first shift', 'Pelanggan dari shift pertamamu'), expression: 'Shocked',
    because: tx('You signed a receipt "{yacht}"', 'Kamu tanda tangan struk "{yacht}"'), story: tx('The receipt you signed on day one is up for auction. One loaf, one milk, one "{yacht}". The bidding is at $90.', 'Struk yang kamu tanda tangani di hari pertama dilelang. Satu roti, satu susu, satu "{yacht}". Tawarannya sudah $90.'),
  }, [
    ch(tx('Sign fifty more', 'Tanda tangani lima puluh lagi'), tx('The price crashes, you sell all fifty, and a collector writes you a very angry poem.', 'Harganya anjlok, lima puluh-lima puluhnya laku, dan seorang kolektor kirim kamu puisi yang marah banget.'), { change: { money: 110 }, size: { haters: 1 } }),
    ch(tx('Bid on it yourself', 'Ikut nawar'), tx('You win. You frame it. "they bought their own receipt 😭" does better than most of your posts.', 'Kamu menang. Kamu bingkai. "dia beli struknya sendiri 😭" lebih ramai dari kebanyakan post-mu.'), { change: { money: -95 }, size: { fans: 3 } }),
  ]),
  // Booked by the choice itself (followUp), not by a flag.
  card({
    id: 'permit-letter', trouble: 'Legal', title: tx('The Letter Arrives', 'Suratnya Datang'), cast: tx('A courier holding one long envelope', 'Kurir dengan satu amplop panjang'), expression: 'Upset',
    because: tx('You filmed without a permit', 'Kamu merekam tanpa izin'), story: tx('The city has written. There are nine pages, a diagram of you, and an invoice.', 'Ada surat dari pemkot. Sembilan halaman, satu diagram dirimu, dan tagihan.'),
  }, [
    ch(tx('Pay the invoice', 'Bayar tagihannya'), tx('Paid, stamped, filed. The diagram is quite flattering. You keep it.', 'Dibayar, dicap, diarsipkan. Diagramnya lumayan bikin kamu cakep. Kamu simpan.'), { change: { money: -70 } }),
    ch(tx('Read it out loud', 'Bacakan keras-keras'), tx('You do all nine pages in a dramatic voice. The city would like you to stop. Your fans would not.', 'Kamu bacakan sembilan halaman dengan suara dramatis. Pemkot minta kamu berhenti. Fans-mu minta lanjut.'), { change: heat(9, 'Legal'), size: { fans: 2 } }),
  ]),
];
