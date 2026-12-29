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
    id: 'shark-collects', trouble: 'Legal', title: tx('The Loan Shark Wants His Money', 'Rentenir Menagih Utang'), cast: tx('A loan shark, a big man in a lovely suit', 'Rentenir, pria besar dengan jas bagus sekali'), expression: 'Shocked', sticky: true,
    because: tx('You called a loan shark', 'Kamu pernah menelepon rentenir'), story: tx('Your loan shark is at your door with two coffees. He asks how your day is going, then asks for his money, with interest.', 'Rentenirmu berdiri di depan pintu membawa dua gelas kopi. Dia menanyakan kabarmu, lalu menanyakan uangnya, plus bunganya.'),
  }, [
    ch(tx('Pay him', 'Bayar utangmu'), tx('He counts the money twice and thanks you, and your debt is paid. You buy new locks anyway.', 'Rentenirnya menghitung uang itu dua kali, lalu berterima kasih. Utangmu lunas. Kamu tetap membeli gembok baru.'), { change: { money: -120 }, share: { money: -0.2 } }),
    ch(tx('I need another week', 'Beri aku seminggu lagi'), tx('He says of course. He writes "one week" in his little book and underlines it.', '"Tentu saja," katanya. Dia menulis "satu minggu" di buku kecilnya, lalu menggarisbawahinya.'), { change: heat(6, 'Legal'), followUp: 'shark-returns', followUpDays: 7 }),
  ]),
  card({
    id: 'shark-returns', trouble: 'Legal', title: tx('The Loan Shark Is Back', 'Rentenirnya Kembali'), cast: tx('A loan shark, a big man in a lovely suit', 'Rentenir, pria besar dengan jas bagus sekali'), expression: 'Upset', sticky: true,
    because: tx('You asked the shark for a week', 'Kamu minta waktu seminggu ke rentenir'), story: tx('The week is up and the loan shark is back. You owe him more now, and this time he didn\'t bring coffee.', 'Seminggu sudah lewat, dan rentenirnya datang lagi. Utangmu sekarang lebih besar, dan kali ini dia tidak membawa kopi.'),
  }, [
    ch(tx('Pay the higher amount', 'Bayar semuanya'), tx('You hand it all over, and your debt is paid. He crosses your name out of his little book with a ruler.', 'Kamu membayar semuanya, dan utangmu lunas. Dia mencoret namamu dari buku kecilnya, dengan penggaris.'), { change: { money: -250 }, share: { money: -0.3 } }),
    ch(tx('Advertise his business', 'Iklankan bisnisnya'), tx('You advertise his loans and your debt is gone. Your fans hate it, and one of the comments is from a detective.', 'Kamu mengiklankan pinjamannya, dan utangmu dihapus. Fans-mu tidak suka, dan salah satu yang berkomentar ternyata detektif.'), { change: heat(18, 'Legal'), size: { haters: 2 } }),
  ]),
  card({
    id: 'family-candles', title: tx('Family Wants a Favor', 'Keluarga Minta Bantuan'), cast: tx('Two aunties with a box of candles', 'Dua tante dengan sekardus lilin'), expression: 'Shocked',
    because: tx('Your family paid your debts', 'Keluargamu pernah melunasi utangmu'), story: tx('Your aunties helped pay your debts. Now they sell candles that smell like soup and Grandpa. They\'d like you to promote them.', 'Tante-tantemu pernah membantu melunasi utangmu. Sekarang mereka menjual lilin aroma kuah soto dan aroma Kakek, dan kamu diminta mempromosikannya.'),
  }, [
    ch(tx('Promote the candles', 'Promosikan lilinnya'), tx('You light the soup candle on camera. Everyone gets hungry, and the whole box sells out.', 'Kamu menyalakan lilin kuah soto di depan kamera. Semua orang jadi lapar, dan lilinnya habis terjual sekardus.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You light the Grandpa candle on camera, and your fans ask if you\'re okay. Your aunties order more wax.', 'Kamu menyalakan lilin aroma Kakek di depan kamera, dan fans bertanya apa kamu baik-baik saja. Tante-tantemu malah menambah stok.'), size: { fans: -1, haters: 1 } } } }),
    ch(tx('I\'ll buy them all', 'Kubeli semua lilinnya'), tx('You buy every candle, and now you owe your family nothing. Your home smells of soup until spring.', 'Kamu membeli semua lilinnya, dan utang budimu lunas. Berbulan-bulan rumahmu beraroma kuah soto.'), { change: { money: -80, heat: -4 } }),
  ]),
  card({
    id: 'yin-parcel', trouble: 'Legal', title: tx('Yin Wants His Favor', 'Yin Menagih Balas Budi'), cast: tx('Yin, and a parcel that ticks', 'Yin, dan paket yang berdetak'), expression: 'Upset',
    because: tx('Yin cleared your debt', 'Yin pernah melunasi utangmu'), story: tx('Yin paid off your debt. Now he wants a favor: carry a parcel across town, and don\'t film it. The parcel is ticking.', 'Yin pernah melunasi utangmu. Sekarang dia minta balas budi: antarkan paket ke seberang kota, dan jangan direkam. Paketnya berdetak.'),
  }, [
    ch(tx('Carry the parcel', 'Antar paketnya'), tx('You carry it all the way to Yin\'s grandmother. It\'s just a clock, and she gives you a cookie.', 'Kamu mengantarnya sampai ke rumah nenek Yin. Ternyata isinya cuma jam, dan kamu diberi kue kering oleh neneknya.'), { change: heat(4, 'Legal'), size: { fans: 1 }, rolled: { bad: { outcome: tx('The parcel rips open under a street camera. It\'s full of fake handbags, and you\'re the one holding it.', 'Paketnya robek tepat di bawah kamera jalan. Isinya tas palsu semua, dan yang memegangnya kamu.'), change: heat(16, 'Legal'), size: { haters: 2 } } } }),
    ch(tx('I\'d rather pay you', 'Kubayar dengan uang saja'), tx('Yin takes the money and you\'re even. He carries the parcel away himself, very, very slowly.', 'Yin menerima uangnya, dan kalian impas. Paketnya dia bawa sendiri, jalannya pelan sekali.'), { change: { money: -150 } }),
  ]),
  card({
    id: 'yin-unlucky-box', trouble: 'Burnout', title: tx('An Unlucky Box', 'Kotak Sial'), cast: tx('A box that hums', 'Kotak yang bisa bersenandung'), expression: 'Shocked',
    because: tx('You turned Yin down', 'Kamu pernah menolak Yin'), story: tx('You turned Yin down, and he said your next box might be unlucky. Today a box you didn\'t order is at your door. It\'s humming.', 'Waktu kamu menolak Yin, katanya kotakmu berikutnya bisa saja sial. Hari ini ada kotak di depan pintumu, padahal kamu tidak memesan apa-apa. Kotaknya bersenandung.'),
  }, [
    ch(tx('Open it on camera', 'Buka di depan kamera'), tx('You open it and find a tiny karaoke machine, already singing. Your viewers demand a full concert.', 'Kamu membukanya, dan isinya mesin karaoke mini yang sudah bernyanyi duluan. Penontonmu menuntut konser penuh.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You open it, and glitter goes everywhere. You\'ll be finding it for years.', 'Kamu membukanya, dan glitter menyembur ke mana-mana. Bertahun-tahun lagi pun kamu masih akan menemukannya.'), change: heat(8, 'Burnout'), size: { fans: 1 } } } }),
    ch(tx('Apologize to Yin', 'Minta maaf ke Yin'), tx('You say sorry and pay him $40. He forgives you, and the humming stops at once.', 'Kamu minta maaf dan membayar Yin $40. Dia memaafkanmu, dan kotaknya langsung berhenti bersenandung.'), { hiddenCost: true, change: { money: -40 } }),
  ]),
  card({
    id: 'pigeon-returns', title: tx('The Pigeon Is Back', 'Merpatinya Kembali'), cast: tx('One extremely confident pigeon, and its flock', 'Seekor merpati yang percaya diri sekali, dan kawanannya'), expression: 'Delighted',
    because: tx('You made a pigeon famous', 'Kamu pernah membuat seekor merpati terkenal'), story: tx('The pigeon you made famous is back at your window with eleven friends. They\'re standing in a perfect line.', 'Merpati yang kamu buat terkenal kembali ke jendelamu, kali ini membawa sebelas teman. Mereka berbaris rapi sekali.'),
  }, [
    ch(tx('Film the whole flock', 'Rekam semua merpatinya'), tx('You film twelve pigeons walking like runway models. It\'s your biggest post in weeks.', 'Kamu merekam dua belas merpati berjalan seperti model di panggung. Ini post-mu yang paling ramai dalam beberapa minggu.'), { size: { fans: 3 }, feedPost: tx('they rehearsed. i did nothing. credit to the birds 🐦', 'mereka latihan sendiri. aku nggak ngapa-ngapain. semua berkat burungnya 🐦') }),
    ch(tx('Just feed them', 'Beri makan saja'), tx('You put your phone away and feed them. It\'s your calmest hour in weeks, and one of them falls asleep on your shoe.', 'Kamu menyimpan ponselmu dan memberi mereka makan. Sudah berminggu-minggu kamu tidak setenang ini. Salah satunya tertidur di atas sepatumu.'), { change: { heat: -10 } }),
  ]),
  card({
    id: 'editor-calls', title: tx('The Editor Calls', 'Editornya Menelepon'), cast: tx('A magazine editor, on her third espresso', 'Editor majalah, sudah espresso ketiga'), expression: 'Delighted',
    because: tx('You met an editor', 'Kamu pernah berkenalan dengan seorang editor'), story: tx('The magazine editor you met is on the phone, talking fast. Her model canceled, and she needs a face for page nine tonight.', 'Editor majalah kenalanmu menelepon, bicaranya cepat sekali. Modelnya batal datang, dan malam ini juga dia butuh pengganti untuk halaman sembilan.'),
  }, [
    ch(tx('Do the shoot', 'Ikut pemotretan'), tx('You\'re ready for page nine. Then the cover star misses a flight, and they put you on the cover.', 'Kamu sudah siap untuk halaman sembilan. Lalu bintang sampulnya ketinggalan pesawat, dan malah kamu yang jadi sampul.'), { change: heat(6, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('You make page nine. The article is called "People We Found", and they spell your name wrong three times.', 'Kamu masuk halaman sembilan. Judul artikelnya "Orang yang Kami Temukan", dan namamu salah tulis tiga kali.'), change: heat(6, 'Burnout'), size: { fans: 1 } } } }),
    ch(tx('What does it pay?', 'Bayarannya berapa?'), tx('She respects that and pays you. Then she prints your photo the size of a stamp.', 'Editornya menghargai pertanyaanmu dan membayarmu. Lalu fotomu dicetak sekecil prangko.'), { change: { money: 180 }, size: { fans: 1 } }),
  ]),
  card({
    id: 'competitor-calls', trouble: 'Legal', title: tx('The Other Brand Is Back', 'Brand Saingan Kembali'), cast: tx('A brand rep with a bigger budget', 'Perwakilan brand yang anggarannya lebih besar'), expression: 'Smug',
    because: tx('You told a competitor your price', 'Kamu pernah menyebut hargamu ke kompetitor'), story: tx('Your sponsor\'s competitor is back with a check for the exact price you told them. You only have to wear their hat, and they say your contract allows it.', 'Kompetitor sponsormu datang lagi membawa cek, persis sebesar harga yang dulu kamu sebut. Kamu cuma perlu memakai topi mereka. Kata mereka, kontrakmu membolehkannya.'),
  }, [
    ch(tx('Wear their hat', 'Pakai topi mereka'), tx('You wear the hat and get paid. Your contract doesn\'t allow it, and your sponsor sends you the exact page.', 'Kamu memakai topinya dan dibayar. Ternyata itu melanggar kontrak, dan sponsormu mengirim halaman buktinya.'), { change: { money: 260, ...heat(10, 'Legal') } }),
    ch(tx('Tell your sponsor', 'Beri tahu sponsormu sekarang'), tx('You tell your sponsor everything. They post about your loyalty twice, once with violin music.', 'Kamu menceritakan semuanya ke sponsormu. Mereka dua kali memposting betapa setianya kamu, salah satunya diiringi musik biola.'), { change: { heat: -4 }, size: { fans: 2 } }),
  ]),
  card({
    id: 'face-on-a-bus', trouble: 'Legal', title: tx('Your Face Is on a Bus', 'Wajahmu Ada di Bus'), cast: tx('A tourist with a photo of a bus', 'Turis dengan foto sebuah bus'), expression: 'Shocked',
    because: tx('You signed away your face', 'Kamu pernah menjual hak atas wajahmu'), story: tx('You sold the rights to your face. Now a tourist shows you a bus from back home with you on it. You\'re on the yogurt there too.', 'Kamu pernah menjual hak atas wajahmu. Sekarang seorang turis menunjukkan foto bus di negaranya, dan di situ ada wajahmu. Di yoghurt mereka juga ada.'),
  }, [
    ch(tx('Greet your fans there', 'Sapa fans di sana'), tx('You record a hello in their language. New fans pour in, and many of them drive buses.', 'Kamu merekam salam dalam bahasa mereka. Fans baru berdatangan, dan banyak di antaranya sopir bus.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You record a hello in their language. It turns out to be a very rude word, and it\'s on their evening news.', 'Kamu merekam salam dalam bahasa mereka. Ternyata artinya kasar sekali, dan salammu masuk berita malam di sana.'), size: { fans: 1, haters: 2 } } } }),
    ch(tx('Buy your face back', 'Tebus hak wajahmu'), tx('You pay a lawyer, and your face is yours again. On the yogurt, they replace you with a cow.', 'Kamu membayar pengacara, dan wajahmu jadi milikmu lagi. Di kemasan yoghurt itu, kamu digantikan seekor sapi.'), { change: { money: -140, heat: -8 } }),
  ]),
  card({
    id: 'tony-wedding', title: tx('Big Tony Needs a Stylist', 'Bang Tony Butuh Stylist'), cast: tx('Big Tony, in a suit that\'s about to give up', 'Bang Tony, dengan jas yang sudah hampir menyerah'), expression: 'Happy',
    because: tx('You gave Tony a makeover', 'Kamu pernah mengubah penampilan Bang Tony'), story: tx('Tony is the best man at a wedding on Saturday. His only suit is too small. Since your makeover, he trusts nobody else with his clothes.', 'Hari Sabtu Bang Tony jadi pendamping pengantin, padahal satu-satunya jasnya kekecilan. Sejak kamu mengubah penampilannya, soal baju dia cuma percaya kamu.'),
  }, [
    ch(tx('Find him an outfit', 'Carikan jas untuknya'), tx('You find him a suit that closes. His speech makes the room cry, and forty of his coworkers follow you.', 'Kamu mencarikan jas yang bisa dikancingkan. Pidatonya membuat seisi ruangan menangis, dan empat puluh rekan kerjanya mengikuti akunmu.'), { change: { money: -40 }, size: { fans: 3 } }),
    ch(tx('You look fine, Tony!', 'Sudah keren kok, Bang!'), tx('He believes you. The suit rips while he\'s dancing, and he sends you the video himself.', 'Bang Tony percaya padamu. Jasnya robek waktu dia berjoget, dan dia sendiri yang mengirimkan videonya kepadamu.'), { size: { fans: 1 } }),
  ]),
  card({
    id: 'noodle-special', title: tx('A Spicier Noodle Dish', 'Mi yang Lebih Pedas'), cast: tx('The noodle man, owner of a noodle shop', 'Bapak mi, pemilik warung mi'), expression: 'Delighted',
    because: tx('You found the noodle man', 'Kamu yang menemukan bapak mi'), story: tx('The noodle man\'s best seller is named after you. Now he\'s made a much spicier one, and he wants you to try it first. He\'s wearing gloves.', 'Menu terlaris di warung bapak mi memakai namamu. Sekarang ada versi yang jauh lebih pedas, dan kamu diminta mencicipinya duluan. Bapaknya sampai memakai sarung tangan.'),
  }, [
    ch(tx('Eat it live', 'Makan sambil live'), tx('You cry, you sweat, and you finish the bowl. Your viewers cheer in capital letters.', 'Kamu menangis, berkeringat, dan menghabiskan semangkuk penuh. Penontonmu menyemangati dengan huruf kapital semua.'), { change: heat(5, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('You last four seconds, then drink the water from a flower vase. That\'s the part everyone shares.', 'Kamu bertahan empat detik, lalu meminum air dari vas bunga. Justru bagian itu yang dibagikan semua orang.'), change: heat(5, 'Burnout'), size: { fans: 1, haters: 1 } } } }),
    ch(tx('Got anything milder?', 'Ada yang tidak pedas?'), tx('He sighs and serves you the kids\' version. He still gives you a share of the sales.', 'Bapak mi menghela napas dan menyajikan versi anak-anak. Kamu tetap diberi bagian dari hasil penjualannya.'), { change: { money: 90 } }),
  ]),
  card({
    id: 'designer-show', title: tx('The Student\'s First Real Show', 'Peragaan Pertama Sang Mahasiswi'), cast: tx('A design student, now with an assistant', 'Mahasiswi desain, sekarang punya asisten'), expression: 'Delighted',
    because: tx('You modeled for a student', 'Kamu pernah jadi model mahasiswi desain'), story: tx('The design student you modeled for has a real fashion show now. She wants you in the final outfit, which weighs twenty pounds.', 'Mahasiswi desain yang dulu kamu bantu sekarang punya peragaan busana sungguhan. Dia ingin kamu memakai baju penutupnya. Beratnya sembilan kilo.'),
  }, [
    ch(tx('Wear the final outfit', 'Pakai baju penutupnya'), tx('You clank down the runway like a kitchen drawer. The whole audience stands up to clap.', 'Kamu berjalan di panggung sambil bergemerincing seperti laci dapur. Semua penonton berdiri dan bertepuk tangan.'), { change: heat(5, 'Burnout'), size: { fans: 3 } }),
    ch(tx('I\'ll just watch', 'Aku jadi penonton saja'), tx('You clap from the front row. The final outfit makes you cry, and three photographers catch it.', 'Kamu bertepuk tangan di barisan depan. Baju penutupnya membuatmu menangis, dan tiga fotografer mengabadikan tangisanmu.'), { size: { fans: 1 } }),
  ]),
  card({
    id: 'window-rival', title: tx('They Copied Your Window', 'Etalasemu Ditiru'), cast: tx('A shop manager with binoculars', 'Manajer toko dengan teropong'), expression: 'Smug',
    because: tx('You designed a shop window', 'Kamu pernah menata etalase toko'), story: tx('The shop across the street copied the window you designed, and theirs looks better. Your old manager calls for help, whispering.', 'Toko seberang meniru etalase rancanganmu, dan hasilnya malah lebih bagus. Manajer lamamu menelepon minta bantuan, sambil berbisik.'),
  }, [
    ch(tx('Redo your window tonight', 'Tata ulang malam ini'), tx('You work all night and add moving parts. By morning there\'s a crowd outside, and the rival manager is in it.', 'Kamu bekerja semalaman dan menambahkan bagian yang bisa bergerak. Paginya orang berkerumun di depan toko, termasuk manajer toko seberang.'), { change: { money: 70, ...heat(4, 'Burnout') }, size: { fans: 2 } }),
    ch(tx('Design theirs too', 'Tata etalase mereka juga'), tx('You design both windows, and both shops pay you. Neither one knows about the other.', 'Kamu menata kedua etalase, dan kedua toko membayarmu. Dua-duanya tidak tahu kamu juga bekerja untuk yang satu lagi.'), { change: { money: 150, ...heat(6, 'Outrage') }, rolled: { bad: { outcome: tx('You design both windows. Then both managers come to thank you at the same time.', 'Kamu menata kedua etalase. Lalu kedua manajernya datang untuk berterima kasih, di saat yang sama.'), change: heat(10, 'Outrage'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'street-interview-again', title: tx('Another Street Interview', 'Wawancara Jalanan Lagi'), cast: tx('A street interviewer with a bigger microphone', 'Pewawancara jalanan dengan mikrofon yang lebih besar'), expression: 'Smug',
    because: tx('You\'re a regular on Rate My Fit', 'Kamu langganan di Rate My Fit'), story: tx('The street-style interviewer stops you again with a harder question: "Whose outfit on this street is the worst?" The whole street goes quiet.', 'Pewawancara street style itu mencegatmu lagi, dan pertanyaannya makin sulit: "Outfit siapa yang paling parah di jalan ini?" Seisi jalan mendadak hening.'),
  }, [
    ch(tx('Mine, obviously', 'Punyaku, jelas!'), tx('You list everything wrong with your own outfit for four minutes. The crowd claps.', 'Selama empat menit kamu menyebutkan semua yang salah dari outfit-mu sendiri. Orang-orang bertepuk tangan.'), { change: { heat: -4 }, size: { fans: 2 } }),
    ch(tx('Point at someone', 'Tunjuk orang lain'), tx('You point at someone standing very still. It\'s a mannequin, and the interviewer laughs until the microphone falls.', 'Kamu menunjuk orang yang berdiri diam sekali. Ternyata itu manekin, dan pewawancaranya tertawa sampai mikrofonnya jatuh.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You point at a man in black. He\'s on his way to a funeral, and the whole street boos you.', 'Kamu menunjuk seorang bapak berbaju hitam. Ternyata beliau sedang dalam perjalanan melayat, dan seisi jalan meneriakimu "huuu".'), change: heat(12, 'Outrage'), size: { fans: -1, haters: 2 } } } }),
  ]),
  card({
    id: 'villain-booking', trouble: 'Outrage', title: tx('Play a Villain on Stage', 'Jadi Penjahat di Panggung'), cast: tx('A theater manager with a cape', 'Manajer teater dengan jubah di tangan'), expression: 'Smug',
    because: tx('You leaned into being the villain', 'Kamu pernah sengaja jadi si jahat'), story: tx('The town theater needs a villain for its play, and the manager wants you. People already boo you for free.', 'Teater kota butuh pemeran penjahat, dan manajernya memilihmu. Selama ini orang-orang memang sudah menyorakimu, gratis pula.'),
  }, [
    ch(tx('Play the villain', 'Jadi penjahatnya'), tx('Two hundred children boo you with all their heart. Their parents ask for photos.', 'Dua ratus anak meneriakimu "huuu" sepenuh hati. Orang tua mereka malah minta foto denganmu.'), { change: { money: 120, ...heat(4, 'Outrage') }, size: { fans: 2, haters: 1 } }),
    ch(tx('Make me the hero', 'Aku mau jadi pahlawannya'), tx('At first nobody believes you\'re the hero. Then you rescue the dog, and some of your haters clap.', 'Awalnya tidak ada yang percaya kamu pahlawannya. Lalu di atas panggung kamu menyelamatkan anjing, dan beberapa haters-mu bertepuk tangan.'), { change: { heat: -8 }, size: { haters: -1 }, rolled: { bad: { outcome: tx('You play the hero, and they boo you the whole time, even while you rescue the dog.', 'Kamu jadi pahlawannya, tapi penonton menyorakimu terus, bahkan saat kamu menyelamatkan anjing.'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'redemption-tested', trouble: 'Outrage', title: tx('Your Old Posts Are Back', 'Post Lamamu Muncul Lagi'), cast: tx('A podcaster with a folder', 'Podcaster dengan sebuah map'), expression: 'Upset',
    because: tx('You promised to do better', 'Kamu pernah berjanji jadi lebih baik'), story: tx('You promised to do better. Now a podcaster puts down a thick folder with every bad thing you ever posted. "Have you really changed?"', 'Kamu sudah berjanji jadi lebih baik. Sekarang seorang podcaster meletakkan map tebal berisi semua post burukmu. "Benar kamu sudah berubah?"'),
  }, [
    ch(tx('Read them out yourself', 'Bacakan semuanya sendiri'), tx('You read all forty posts out loud. At number six, you cover your face. People start to believe you\'ve changed.', 'Kamu membacakan keempat puluh post itu. Di nomor enam, kamu sampai menutup muka. Orang-orang mulai percaya kamu sudah berubah.'), { change: { heat: -14 }, size: { fans: 2, haters: -1 } }),
    ch(tx('Leave the interview', 'Pergi dari wawancara'), tx('You walk out in the middle of a question, and people laugh at you for days. Your empty chair gets a fan account.', 'Kamu pergi di tengah pertanyaan, dan berhari-hari orang menertawakanmu. Kursi kosongmu sekarang punya akun fans.'), { change: heat(8, 'Outrage'), size: { haters: 2 } }),
  ]),
  card({
    id: 'receipt-customer-back', title: tx('The Customer Recognized You', 'Pelanggan Itu Datang Lagi'), cast: tx('The customer from your first shift', 'Pelanggan dari shift pertamamu'), expression: 'Shocked',
    because: tx('You told a customer it wasn\'t you', 'Kamu bilang ke pelanggan bahwa itu bukan kamu'), story: tx('The customer from your first shift is back. You told them it wasn\'t you in the yacht video. They\'ve compared the ears.', 'Pelanggan dari shift pertamamu datang lagi. Dulu kamu bilang orang di video yacht itu bukan kamu. Sekarang dia sudah membandingkan bentuk telingamu.'),
  }, [
    ch(tx('Fine, it was me', 'Iya, itu aku'), tx('They scream, hug you, and tell the whole line how nice you are.', 'Dia menjerit, memelukmu, lalu memberi tahu seluruh antrean betapa baiknya kamu.'), { size: { fans: 2 } }),
    ch(tx('Still not me', 'Sumpah, bukan aku'), tx('They decide you have a twin. By evening, your twin has four hundred followers.', 'Dia menyimpulkan bahwa kamu punya kembaran. Malamnya, kembaranmu sudah punya empat ratus followers.'), { size: { fans: 1, haters: 1 } }),
  ]),
  card({
    id: 'receipt-for-sale', title: tx('Your Signed Receipt Is for Sale', 'Struk Bertanda Tanganmu Dijual'), cast: tx('The customer from your first shift', 'Pelanggan dari shift pertamamu'), expression: 'Shocked',
    because: tx('You signed a receipt "{yacht}"', 'Kamu menandatangani struk "{yacht}"'), story: tx('On your first day, you signed a receipt "{yacht}". Now it\'s up for auction, and the bidding is at $90.', 'Di hari pertama kerja, kamu menandatangani struk dengan nama "{yacht}". Sekarang struk itu dilelang, dan tawarannya sudah $90.'),
  }, [
    ch(tx('Sell fifty more', 'Jual lima puluh lagi'), tx('You sign fifty more and sell them all. The first one is worth $2 now, and its collector is furious.', 'Kamu menandatangani lima puluh struk lagi, dan semuanya laku. Struk yang pertama sekarang cuma seharga $2, dan kolektornya marah besar.'), { change: { money: 110 }, size: { haters: 1 } }),
    ch(tx('Buy it yourself', 'Beli struknya sendiri'), tx('You win the auction for your own signature. The top comment: "they bought their own receipt 😭"', 'Kamu memenangkan lelang tanda tanganmu sendiri. Komentar teratasnya: "dia beli struknya sendiri 😭"'), { change: { money: -95 }, size: { fans: 3 } }),
  ]),
  // Booked by the choice itself (followUp), not by a flag.
  card({
    id: 'permit-letter', trouble: 'Legal', title: tx('A Letter From the City', 'Surat dari Pemerintah Kota'), cast: tx('A courier holding one long envelope', 'Kurir dengan satu amplop panjang'), expression: 'Upset',
    because: tx('You filmed without a permit', 'Kamu pernah merekam tanpa izin'), story: tx('You filmed without a permit, and the city noticed. They send you a nine-page letter. The last page is an invoice.', 'Kamu merekam tanpa izin, dan ketahuan pemerintah kota. Mereka mengirimimu surat sembilan halaman. Halaman terakhirnya tagihan.'),
  }, [
    ch(tx('Pay the invoice', 'Bayar tagihannya'), tx('You pay, and the case is closed. The receipt is nine pages too.', 'Kamu membayar, dan kasusnya ditutup. Kuitansinya sembilan halaman juga.'), { change: { money: -70 } }),
    ch(tx('Read it on camera', 'Bacakan di depan kamera'), tx('You read it all in a dramatic voice. Your fans beg for a page ten, and the city begs you to stop.', 'Kamu membacakan semuanya dengan suara dramatis. Fans-mu memohon ada halaman sepuluh, pemerintah kota memohon kamu berhenti.'), { change: heat(9, 'Legal'), size: { fans: 2 } }),
  ]),
];
