// ─────────────────────────────────────────────────────────────
// JOB EVENTS (Milestone 4 addition, Dec 14: "each job should have
// its own collection and variety"). Each card belongs to one job
// (`job`) and can only play after a shift of that job, through the
// job check in game/events.ts (jobCheck), not the general chance pool.
// Money is scaled to the job's pay. Text: English, then Indonesian (docs/WRITING_GUIDE.md).
// SAFE TO EXPERIMENT with any text, size, amount or weight.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';
import { tx } from '../text/language';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
const job = (j: string, e: Omit<GameEvent, 'category' | 'job'>): GameEvent => ({ ...e, category: 'chance', job: j });

// ── Convenience-store shift ($35, anyone) ────────────────────
const STORE: GameEvent[] = [
  job('convenience-store', {
    id: 'store-slushie', mood: 'comedy', title: tx('The Slushie Machine Won\'t Stop', 'Mesin Es yang Tidak Mau Berhenti'), cast: tx('A slushie machine with a will of its own', 'Mesin es serut yang tidak bisa diatur'), expression: 'Shocked',
    story: tx('The store\'s slushie machine breaks and pours blue slush all over the floor. A customer is already filming.', 'Mesin es serut di toko rusak dan memuntahkan es biru ke seluruh lantai. Seorang pelanggan sudah mulai merekam.'),
    choices: [
      ch(tx('Film it yourself', 'Rekam juga'), tx('You post the mess as "pov: minimum wage" and it takes off. Top comment: "the way you just STOOD there 😭"', 'Kamu memposting kekacauan itu dengan judul "pov: gaji UMR", dan langsung ramai. Komentar teratas: "lo malah BERDIRI DOANG 😭"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You post it, and your manager is the first to watch. You mop until closing and don\'t get paid for the shift.', 'Kamu memposting kekacauan itu, dan penonton pertamanya manajermu. Kamu harus mengepel sampai toko tutup, dan shift ini tidak dibayar.'), change: { money: -35 }, size: { fans: 1 } } } }),
      ch(tx('Mop it up quietly', 'Pel diam-diam'), tx('It takes an hour, and your white sneakers are blue now.', 'Mengepelnya butuh satu jam, dan sepatu putihmu sekarang jadi biru.'), {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-famous-customer', mood: 'opportunity', title: tx('@nova.void Buys Gum', '@nova.void Membeli Permen Karet'), cast: tx('@nova.void, sunglasses at 11 p.m.', '@nova.void, berkacamata hitam jam 11 malam'), expression: 'Shocked',
    story: tx('@nova.void, a famous creator, walks in wearing sunglasses at 11 p.m. and buys one pack of gum. Only you recognize her.', '@nova.void, kreator terkenal, datang jam 11 malam berkacamata hitam untuk membeli permen karet. Cuma kamu yang mengenalinya.'),
    choices: [
      ch(tx('Ask for a selfie', 'Minta selfie'), tx('She gives you one second. The photo is a blur with sunglasses, and it takes off anyway.', 'Nova memberimu waktu satu detik. Fotonya buram dan cuma kacamatanya yang kelihatan, tapi tetap ramai.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('She says no and posts that she can\'t even buy gum in peace. Her fans find the store, then they find you.', 'Nova menolak, lalu memposting bahwa beli permen karet saja tidak bisa tenang. Fans-nya menemukan tokonya, lalu menemukanmu.'), size: { haters: 2 } } } }),
      ch(tx('That\'s $2, please', 'Semuanya dua dolar, Kak'), tx('You ring her up like anyone else. She follows you on her way out.', 'Kamu melayani Nova seperti pelanggan lain. Belum keluar pintu, dia sudah mengikuti akunmu.'), { size: { fans: 1 } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-3am-philosopher', mood: 'comedy', title: tx('The 3 a.m. Philosopher', 'Filsuf Jam 3 Pagi'), cast: tx('A man holding one banana', 'Pria dengan satu pisang'), expression: 'Smug',
    story: tx('It\'s 3 a.m. A man buying one banana asks, "Your followers. If you put the phone down, do they still exist?" He\'ll wait.', 'Jam 3 pagi, seorang pria pembeli satu pisang bertanya, "Kalau HP-mu kamu taruh, followers-mu masih ada, tidak?" Dia menunggu jawabanmu.'),
    choices: [
      ch(tx('Record the debate', 'Rekam debatnya'), tx('You film the debate and lose badly. The comments want "banana guy for president".', 'Kamu merekam debatnya dan kalah telak. Komentarnya penuh dengan "bapak pisang for presiden".'), { size: { fans: 2, haters: 1 } }),
      ch(tx('That\'s 30 cents, sir', 'Satu pisang ya, Pak'), tx('He pays and tells you to think about it. You think about it for the rest of your shift.', 'Bapak itu membayar dan berkata, "Coba dipikirkan ya, Nak." Kamu memikirkannya sampai shift selesai.'), {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-fan-shoplifter', mood: 'trouble', trouble: 'Obsession', title: tx('Your Fan Is Shoplifting', 'Fans-mu Mengutil'), cast: tx('A teen in a homemade shirt with your face on it', 'Remaja dengan kaus buatan sendiri bergambar wajahmu'), expression: 'Upset',
    story: tx('You catch a teen stealing chips. "Wait. You\'re {player.handle}??" Under the hoodie is a homemade shirt with your face on it.', 'Kamu memergoki seorang remaja mencuri keripik. "Sebentar. Kamu {player.handle}, kan??" Di balik hoodie-nya, dia memakai kaus bergambar wajahmu.'),
    choices: [
      ch(tx('Report them', 'Laporkan anak itu'), tx('You report your own fan. By evening, their whole friend group is calling you a snitch.', 'Kamu melaporkan fans-mu sendiri. Malamnya, seluruh gengnya menyebutmu "si cepu" di internet.'), { size: { haters: 1 } }),
      ch(tx('I didn\'t see anything', 'Aku tidak lihat apa-apa'), tx('You let them go, and they post "my fave is SO nice irl". You pay for the chips.', 'Kamu membiarkannya pergi, dan dia memposting "idola gue aslinya baik BANGET". Akhirnya kamu yang membayar keripiknya.'), { hiddenCost: true, change: { money: -20 }, size: { fans: 1 }, rolled: { bad: { outcome: tx('You let them go, right under the security camera. Your manager docks your pay, and someone on staff leaks the video.', 'Kamu membiarkannya pergi, tepat di bawah CCTV. Gajimu dipotong, lalu ada karyawan yang membocorkan rekamannya.'), change: { money: -35, ...heat(6, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-scratch-card', mood: 'opportunity', title: tx('A Customer\'s Winning Ticket', 'Kupon Menang Milik Pelanggan'), cast: tx('A scratch card, already scratched', 'Kupon gosok yang sudah digosok'), expression: 'Delighted',
    story: tx('A customer leaves a scratch card on the counter, and it\'s a winner. It won\'t buy a car, but it\'ll buy groceries.', 'Seorang pelanggan meninggalkan kupon gosok di kasir, dan ternyata kuponnya menang. Hadiahnya tidak cukup untuk mobil, tapi cukup untuk belanja.'),
    choices: [
      ch(tx('Run after them', 'Kejar pemiliknya'), tx('You catch them at the bus stop and get a $15 tip. A stranger films it: "the last honest person"', 'Kamu menyusul pemiliknya di halte dan diberi tip $15. Ada yang merekamnya: "orang jujur terakhir di bumi"'), { change: { money: 15 }, size: { fans: 1 } }),
      ch(tx('Finders keepers', 'Rezeki tidak boleh ditolak'), tx('You cash it in for $60. All week, every customer looks like the one who lost it.', 'Kamu mencairkan kuponnya dan mendapat $60. Seminggu penuh, semua pelanggan terlihat seperti pemilik kupon itu.'), { change: { money: 60 }, rolled: { bad: { outcome: tx('You keep it until the customer returns with a cousin who studies law. You give it back and pay their bus fare.', 'Kamu menyimpan kuponnya, sampai pemiliknya kembali membawa sepupu yang kuliah hukum. Kamu mengembalikannya, plus membayar ongkos bus mereka.'), change: { money: -10, ...heat(4, 'Legal') } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-tiktok-manager', mood: 'comedy', title: tx('Darren Wants to Go Viral', 'Pak Darren Ingin Viral'), cast: tx('Darren, your manager, 52', 'Pak Darren, manajermu, 52 tahun'), expression: 'Upset',
    story: tx('Your manager, Darren, wants the store to go viral. He has printed out a dance, and you\'re doing it by the hot dog roller.', 'Pak Darren, manajermu, ingin toko ini viral. Dia sudah mencetak koreografinya, dan kamu harus joget di dekat mesin sosis.'),
    choices: [
      ch(tx('Do the dance', 'Ikut joget'), tx('You dance like a folding chair. Behind you, Darren gives it everything, and the video spreads.', 'Jogetmu sekaku kursi lipat. Di belakangmu, Pak Darren joget sepenuh hati, dan videonya menyebar.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('I refuse, Darren', 'Maaf, Pak, saya menolak'), tx('Darren does the dance alone while you film. He asks for a second take.', 'Pak Darren joget sendirian, dan kamu yang merekam. Beliau minta diulang sekali lagi.'), {}),
    ],
  }),
];

// ── Waiting tables ($40, anyone) ─────────────────────────────
const WAITER: GameEvent[] = [
  job('waiting-tables', {
    id: 'strange-customer', mood: 'comedy', title: tx('The Guy in the Cape', 'Pria Berjubah'), cast: tx('A customer in a full-length cape', 'Pelanggan dengan jubah sampai lantai'), expression: 'Shocked',
    story: tx('A customer in a cape sits down and orders "the usual". You\'ve never seen him before, and he won\'t explain.', 'Seorang pelanggan berjubah duduk dan memesan "yang biasa". Kamu belum pernah melihatnya, dan dia tidak mau menjelaskan.'),
    choices: [
      ch(tx('Ask your manager', 'Tanya manajer'), tx('Your manager nods and brings him a plain omelet. He eats it in silence and leaves no tip.', 'Manajermu mengangguk dan membawakan telur dadar polos. Pria itu makan tanpa bicara, lalu pergi tanpa memberi tip.'), {}),
      ch(tx('Film him for content', 'Rekam untuk konten'), tx('Your video of him is a hit. Three days later, you get a handwritten letter asking you to take it down.', 'Videomu tentang pria itu ramai sekali. Tiga hari kemudian, datang surat tulisan tangan yang memintamu menghapusnya.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('You post it, and it turns out he has 400K followers and a lawyer. Now he posts you.', 'Kamu memposting videonya, dan ternyata dia punya 400 ribu followers dan seorang pengacara. Sekarang giliran dia yang memposting videomu.'), change: heat(10, 'Legal'), size: { fans: -2, haters: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-proposal', mood: 'opportunity', title: tx('A Proposal at Table Six', 'Lamaran di Meja Enam'), cast: tx('A nervous man and a ring inside a soufflé', 'Pria gugup dan cincin di dalam soufflé'), expression: 'Happy',
    story: tx('A man at table six has hidden a ring in a soufflé. The soufflé is starting to collapse. He is too.', 'Pria di meja enam menyembunyikan cincin lamaran di dalam soufflé. Soufflé-nya mulai kempes. Nyalinya juga.'),
    choices: [
      ch(tx('Soufflé coming through!', 'Awas, soufflé mau lewat!'), tx('You get the soufflé there in one piece and she says yes. He doubles your tip and tags you in the post.', 'Kamu mengantar soufflé-nya dengan selamat, dan lamarannya diterima. Pria itu memberimu tip dobel dan men-tag kamu di post-nya.'), { change: { money: 30 }, size: { fans: 1 } }),
      ch(tx('Film the proposal', 'Rekam lamarannya'), tx('You film her asking to "talk outside". Your video takes off: "NOT IN FRONT OF THE SOUFFLÉ 💀"', 'Kamu merekam saat pasangannya mengajak pria itu "bicara di luar". Videomu ramai: "KASIAN SOUFFLÉ-NYA 💀"'), { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('She says no, and they ask you to delete the video. You keep it up. The comments ask what\'s wrong with you.', 'Lamarannya ditolak, dan mereka memintamu menghapus videonya. Kamu tidak mau, dan komentarnya bertanya di mana hati nuranimu.'), change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: tx('You film the whole thing and she says yes. They love the video and pay you $80 to film the wedding.', 'Kamu merekam semuanya, dan lamarannya diterima. Mereka suka videonya dan membayarmu $80 untuk merekam pernikahan mereka.'), change: { money: 80 }, size: { fans: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-exposure', mood: 'trouble', trouble: 'Outrage', title: tx('He Won\'t Pay the Bill', 'Tidak Mau Bayar'), cast: tx('A creator with 2,000 followers and a ring light', 'Kreator dengan 2.000 followers dan ring light'), expression: 'Upset',
    story: tx('A creator with 2,000 followers finishes three courses and won\'t pay. He offers you a shout-out instead.', 'Kreator dengan 2.000 followers menghabiskan tiga hidangan, lalu tidak mau bayar. Dia menawarimu shout-out sebagai gantinya.'),
    choices: [
      ch(tx('You have to pay', 'Tetap harus bayar, Kak'), tx('He pays, then posts about your "hostile service". It gets eleven likes.', 'Dia akhirnya membayar, lalu memposting keluhan soal "pelayanan yang nggak ramah". Post-nya cuma mendapat sebelas like.'), { size: { haters: 1 } }),
      ch(tx('Post his unpaid bill', 'Posting tagihannya'), tx('You post his bill, and every comment says "PAY YOUR BILL KING". By dinner, his friends have found your page.', 'Kamu memposting tagihannya, dan komentarnya kompak: "BAYAR DULU BOS". Menjelang malam, teman-temannya sudah menemukan akunmu.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-critic', mood: 'trouble', trouble: 'Burnout', title: tx('The Food Critic', 'Kritikus Makanan'), cast: tx('A critic who only orders beige food', 'Kritikus yang cuma memesan makanan warna krem'), expression: 'Shocked',
    story: tx('A famous food critic sits down at table two. Your manager has wiped the same glass nine times.', 'Seorang kritikus makanan terkenal duduk di meja dua. Manajermu sudah mengelap gelas yang sama sembilan kali.'),
    choices: [
      ch(tx('Give your very best', 'Layani sebaik mungkin'), tx('You fold her napkin into a swan, and the review names you. You take your $40 bonus and sleep through two alarms.', 'Kamu melipat serbetnya menjadi angsa, dan namamu disebut di ulasannya. Kamu mendapat bonus $40, lalu besoknya ketiduran melewati dua alarm.'), { change: { money: 40, ...heat(6, 'Burnout') }, size: { fans: 1 } }),
      ch(tx('Serve her as usual', 'Layani seperti biasa'), tx('The review says "a waiter was present". Your manager frames it.', 'Di ulasannya tertulis: "ada pelayan". Manajermu membingkainya.'), {}),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-tray', mood: 'comedy', title: tx('The Tray Drop', 'Nampan Jatuh'), cast: tx('Eleven glasses, briefly airborne', 'Sebelas gelas yang sempat terbang'), expression: 'Shocked',
    story: tx('You drop a tray of eleven glasses in a quiet restaurant. Everyone stares. One small child claps.', 'Kamu menjatuhkan nampan berisi sebelas gelas di restoran yang sedang hening. Semua orang menoleh. Seorang anak kecil bertepuk tangan.'),
    choices: [
      ch(tx('Take a bow', 'Membungkuk hormat'), tx('You bow, and now the whole restaurant is clapping. Someone posts it: "the BOW 😭"', 'Kamu membungkuk bak pemain teater, dan seisi restoran ikut bertepuk tangan. Ada yang mempostingnya: "SEMPET-SEMPETNYA NUNDUK 😭"'), { size: { fans: 1 } }),
      ch(tx('The floor was wet!', 'Lantainya licin!'), tx('Your manager touches the floor, and it\'s dry. The glasses come out of your pay.', 'Manajermu meraba lantainya, dan ternyata kering. Harga gelasnya dipotong dari gajimu.'), { hiddenCost: true, change: { money: -15 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-recognised', mood: 'trouble', trouble: 'Obsession', title: tx('Table Four Knows You', 'Meja Empat Mengenalmu'), cast: tx('Four fans and a birthday cake', 'Empat fans dan kue ulang tahun'), expression: 'Shocked',
    story: tx('Four fans book a table because you work here. They\'ve brought a cake with your face on it, and there\'s a chair for you.', 'Empat fans memesan meja karena kamu bekerja di sini. Mereka membawa kue bergambar wajahmu dan menyiapkan satu kursi untukmu.'),
    choices: [
      ch(tx('Eat the cake', 'Ikut makan kuenya'), tx('You eat a slice of your own forehead while four phones film. They tag the restaurant and the exact table.', 'Kamu makan sepotong kue bagian dahimu sambil direkam empat HP. Mereka men-tag restorannya, lengkap dengan nomor mejanya.'), { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch(tx('I\'m on the clock', 'Maaf, aku sedang kerja'), tx('You go back to work. They leave a big tip and a one-star review: "waiter refused cake".', 'Kamu kembali bekerja. Mereka meninggalkan tip besar dan ulasan bintang satu: "kuenya nggak dimakan".'), { size: { fans: -1 } }),
    ],
  }),
];

// ── Factory shift ($75, 2 slots, anyone) ─────────────────────
const FACTORY: GameEvent[] = [
  job('factory', {
    id: 'factory-asmr', mood: 'opportunity', title: tx('Conveyor Belt ASMR', 'ASMR Ban Berjalan'), cast: tx('A conveyor belt that sounds amazing', 'Ban berjalan yang suaranya merdu'), expression: 'Delighted',
    story: tx('Your machine at the factory goes click-thunk, click-thunk. It\'s the best sound you\'ve ever heard, but phones aren\'t allowed.', 'Mesinmu di pabrik berbunyi klik-duk, klik-duk. Kamu belum pernah mendengar suara seenak itu. Sayangnya, HP dilarang di sini.'),
    choices: [
      ch(tx('Secretly record it', 'Rekam diam-diam'), tx('You post twenty seconds of click-thunk. People fall asleep to it: "loop this for 10 hours pls"', 'Kamu memposting dua puluh detik suara klik-duk. Orang-orang memutarnya sebagai pengantar tidur: "bikin versi 10 jam dong kak"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Your supervisor catches you with your phone against the machine. You get a written warning and an unpaid break.', 'Supervisor memergokimu menempelkan HP ke mesin. Kamu mendapat surat peringatan, dan istirahatmu tidak dibayar.'), change: { money: -30, ...heat(4, 'Legal') } } } }),
      ch(tx('Follow the rules', 'Ikuti aturan'), tx('Your phone stays in the locker. You listen to the best sound in the world, alone, until the shift ends.', 'HP-mu tetap di loker. Sampai shift selesai, suara terindah di dunia itu cuma kamu yang menikmati.'), {}),
    ],
  }),
  job('factory', {
    id: 'factory-overtime', mood: 'trouble', trouble: 'Burnout', title: tx('Overtime Again', 'Lembur Lagi'), cast: tx('A supervisor with a clipboard', 'Supervisor dengan papan jalan'), expression: 'Upset',
    story: tx('Your supervisor offers you a second shift at one and a half times the pay. You\'ve been yawning since the first one.', 'Supervisor menawarimu satu shift lagi dengan bayaran satu setengah kali lipat. Padahal kamu sudah menguap sejak shift pertama.'),
    choices: [
      ch(tx('Take the overtime', 'Ambil lemburnya'), tx('You make an extra $60 and fall asleep on the bus. You wake up at the last stop.', 'Kamu mendapat $60 tambahan, lalu ketiduran di bus. Kamu baru bangun di terminal terakhir.'), { change: { money: 60, ...heat(8, 'Burnout') } }),
      ch(tx('I\'m going home', 'Tidak, aku mau pulang'), tx('You sleep for twelve hours and wake up not knowing what day it is. It\'s great.', 'Kamu tidur dua belas jam dan bangun tanpa tahu ini hari apa. Rasanya luar biasa.'), { change: { heat: -3 } }),
    ],
  }),
  job('factory', {
    id: 'factory-coworker-fan', mood: 'comedy', title: tx('Big Tony Is a Fan', 'Bang Tony Ternyata Fans-mu'), cast: tx('Big Tony, forklift operator', 'Bang Tony, operator forklift'), expression: 'Happy',
    story: tx('Big Tony has never said a word to you. Today he puts down his coffee and asks, "How do you get your brows like that?"', 'Bang Tony belum pernah bicara sepatah kata pun denganmu. Hari ini dia meletakkan kopinya dan bertanya, "Alismu kok bisa rapi begitu?"'),
    choices: [
      ch(tx('Give him a makeover', 'Dandani Bang Tony'), tx('You film the makeover. Tony looks incredible, and the comments agree: "TONY WE LOVE YOU"', 'Kamu merekam makeover-nya. Bang Tony jadi keren sekali, dan kolom komentar setuju: "BANG TONY WE LOVE YOU"'), { size: { fans: 2 }, flag: 'friend:tony' }),
      ch(tx('Give him tips privately', 'Beri tips diam-diam'), tx('You slip him a note with four steps. By Friday his brows are perfect. You never speak of it again.', 'Kamu menyelipkan catatan berisi empat langkah. Hari Jumat, alis Bang Tony sudah sempurna. Kalian tidak pernah membahasnya lagi.'), {}),
    ],
  }),
  job('factory', {
    id: 'factory-safety', mood: 'trouble', trouble: 'Legal', title: tx('The Safety Inspector', 'Inspektur Keselamatan'), cast: tx('A safety inspector who follows you', 'Inspektur keselamatan yang mengikuti akunmu'), expression: 'Shocked',
    story: tx('A safety inspector watched your factory video and found three violations. Two of them are you.', 'Inspektur keselamatan menonton video pabrikmu dan menemukan tiga pelanggaran. Dua di antaranya kamu.'),
    choices: [
      ch(tx('Delete the video', 'Hapus videonya'), tx('You delete it and she closes the case. Your fans keep asking where the video went.', 'Kamu menghapusnya, dan inspektur itu menutup kasusnya. Fans-mu terus bertanya videonya ke mana.'), { size: { fans: -1 } }),
      ch(tx('It was a joke!', 'Itu cuma bercanda!'), tx('She writes down "joke". Then she writes down a $50 fine.', 'Inspektur itu mencatat "bercanda". Lalu dia mencatat denda $50.'), { hiddenCost: true, change: { money: -50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('factory', {
    id: 'factory-lunch', mood: 'comedy', title: tx('Someone Ate Your Lunch', 'Bekalmu Dimakan Orang'), cast: tx('A sticky note that says "SOME PEOPLE."', 'Catatan tempel bertuliskan "ADA SAJA ORANG."'), expression: 'Smug',
    story: tx('Your lunch is gone from the break-room fridge again. There\'s an angry note on the door, and it isn\'t yours.', 'Bekalmu hilang lagi dari kulkas ruang istirahat. Di pintunya ada catatan marah-marah, dan bukan kamu yang menulisnya.'),
    choices: [
      ch(tx('Post about the thief', 'Jadikan pencurinya konten'), tx('You post "Who Ate My Lunch, part 1". Within an hour, the comments have six suspects and a map.', 'Kamu memposting "Siapa yang Makan Bekalku, part 1". Belum sejam, kolom komentar sudah punya enam tersangka dan sebuah denah.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('You post about it, and the comments find the thief. It\'s your supervisor\'s nephew, and your hours get cut.', 'Kamu memposting soal bekalmu, dan kolom komentar menemukan pencurinya. Ternyata keponakan supervisormu. Jam kerjamu dikurangi.'), change: { money: -40 } }, unique: { outcome: tx('You post about it, and the thief confesses on camera with an apology cake. The night shift cries.', 'Kamu memposting soal bekalmu, lalu pencurinya mengaku di depan kamera sambil membawa kue permintaan maaf. Seluruh shift malam menangis.'), size: { fans: 3 } } } }),
      ch(tx('Bring two lunches', 'Bawa dua bekal'), tx('Someone eats both. The note on the fridge now says "THANK YOU."', 'Dua-duanya dimakan orang. Catatan di kulkas sekarang berbunyi "MAKASIH."'), { change: { money: -10 } }),
    ],
  }),
  job('factory', {
    id: 'factory-defect', mood: 'opportunity', title: tx('The Defect Bin', 'Kotak Barang Cacat'), cast: tx('A bin of slightly wrong products', 'Sekotak barang yang agak salah'), expression: 'Delighted',
    story: tx('The factory is throwing out a box of rejects that look completely fine. "All yours," says your supervisor.', 'Pabrik mau membuang sekotak barang cacat yang kelihatannya baik-baik saja. "Ambil saja semua," kata supervisormu.'),
    choices: [
      ch(tx('Unbox them online', 'Unboxing di Flaunt'), tx('You unbox them on camera. The comments zoom in on every inch, but nobody finds the defect.', 'Kamu membukanya di depan kamera. Penonton memperbesar setiap sudut, tapi tidak ada yang menemukan di mana cacatnya.'), { size: { fans: 1 } }),
      ch(tx('Sell them', 'Jual semuanya'), tx('You make $50. One buyer complains that the left one is slightly bigger than the right one.', 'Kamu mendapat $50. Seorang pembeli protes karena yang kiri sedikit lebih besar daripada yang kanan.'), { change: { money: 50 } }),
    ],
  }),
];

// ── Boutique shift ($30, Fashion) ────────────────────────────
const BOUTIQUE: GameEvent[] = [
  job('boutique-shift', {
    id: 'boutique-sasha', mood: 'trouble', trouble: 'Outrage', title: tx('{rival} Comes Shopping', '{rival} Datang Berbelanja'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'), expression: 'Smug',
    story: tx('{rival.handle} walks into your shop and asks for something original. "If you know what that is."', '{rival.handle} masuk ke toko tempatmu bekerja dan minta dicarikan baju yang original. "Itu pun kalau kamu tahu artinya."'),
    choices: [
      ch(tx('Help {rival.him} politely', 'Layani dengan sopan'), tx('You find {rival.him} the perfect coat. {rival.She} checks every seam for something to complain about, then leaves without a word.', 'Kamu mencarikan mantel yang sempurna. Dia memeriksa setiap jahitan untuk mencari cacatnya, lalu pergi tanpa sepatah kata pun.'), { change: { heat: -2 } }),
      ch(tx('Pick ugly clothes', 'Pilihkan yang jelek'), tx('You put {rival.him} in the ugliest outfit in the shop, and {rival.she} posts it. By evening, {rival.his} fans know who picked it.', 'Kamu memilihkan baju terjelek di toko, dan dia malah mempostingnya. Malamnya, fans-nya sudah tahu siapa yang memilihkan.'), { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 }, flag: 'feud:sasha' }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-tags-on', mood: 'trouble', trouble: 'Legal', title: tx('The "Unworn" Dress', 'Gaun yang "Belum Dipakai"'), cast: tx('A customer, leaving a trail of glitter', 'Pelanggan yang meninggalkan jejak glitter'), expression: 'Upset',
    story: tx('A customer returns a dress she "never wore". It\'s covered in glitter, and you watched her dance in it on Flaunt last night.', 'Seorang pelanggan mengembalikan gaun yang "belum pernah dipakai". Gaunnya penuh glitter, padahal semalam kamu melihatnya joget dengan gaun itu di Flaunt.'),
    choices: [
      ch(tx('Refuse the return', 'Tolak pengembaliannya'), tx('You refuse, so she asks for the manager. The manager has seen the dance too.', 'Kamu menolak, jadi pelanggan itu minta bertemu manajer. Ternyata manajermu juga sudah menonton jogetnya.'), { size: { haters: 1 } }),
      ch(tx('Post her video', 'Posting video jogetnya'), tx('You post her dance next to the return slip. Everyone laughs except her lawyer.', 'Kamu memposting video jogetnya bersama struk pengembaliannya. Semua orang tertawa, kecuali pengacaranya.'), { change: heat(8, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-window', mood: 'opportunity', title: tx('Decorate the Shop Window', 'Tata Etalase Toko'), cast: tx('Two bare mannequins and a deadline', 'Dua manekin polos dan satu tenggat'), expression: 'Delighted',
    story: tx('The person who dresses the shop window quit this morning. Your manager hands you a mannequin arm. "You have one hour."', 'Penata etalase toko mengundurkan diri tadi pagi. Manajermu menyodorkan sebuah lengan manekin. "Waktumu satu jam."'),
    choices: [
      ch(tx('Try something bold', 'Coba gaya yang berani'), tx('You hang both mannequins upside down. People stop to take photos, and one of them misses a bus for it.', 'Kamu menggantung kedua manekinnya terbalik. Orang-orang berhenti untuk memotret. Salah satunya sampai ketinggalan bus.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You hang both mannequins upside down. A customer asks if everyone\'s okay, and your manager takes $15 off your pay.', 'Kamu menggantung kedua manekinnya terbalik. Seorang pelanggan bertanya apakah semuanya baik-baik saja, dan manajermu memotong gajimu $15.'), change: { money: -15 } }, unique: { outcome: tx('You hang both mannequins upside down. A trend account calls it "window of the week", and now the window is your job.', 'Kamu menggantung kedua manekinnya terbalik. Sebuah akun tren menobatkannya "etalase terbaik minggu ini", dan sekarang etalase jadi tugasmu.'), size: { fans: 3 }, flag: 'job:window-stylist' } } }),
      ch(tx('Keep it classic', 'Pilih yang klasik'), tx('You put out one beige coat and one beige bag. The coat sells that afternoon.', 'Kamu memajang satu mantel krem dan satu tas krem. Sorenya, mantelnya laku.'), { change: { money: 10 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-steal-fit', mood: 'comedy', title: tx('"I Want What You\'re Wearing"', '"Aku Mau yang Kamu Pakai"'), cast: tx('A customer pointing at all of you', 'Pelanggan yang menunjukmu dari atas sampai bawah'), expression: 'Smug',
    story: tx('A customer wants to buy everything you\'re wearing. Half of it is from this shop. The other half is from a sidewalk.', 'Seorang pelanggan ingin membeli semua yang kamu pakai. Setengahnya dari toko ini. Setengahnya lagi kamu temukan di pinggir jalan.'),
    choices: [
      ch(tx('Sell her similar clothes', 'Jual baju yang mirip'), tx('You put together the same look from the racks. She buys all of it and wears it out of the store.', 'Kamu menyusun gaya yang sama dari baju-baju di toko. Pelanggan itu memborong semuanya dan langsung memakainya pulang.'), { change: { money: 25 } }),
      ch(tx('Half\'s from a sidewalk', 'Separuhnya nemu di jalan'), tx('She posts it as a fashion tip: "sidewalks are the new vintage". People take notes.', 'Pelanggan itu mempostingnya sebagai tips fashion: "pinggir jalan is the new vintage". Orang-orang mencatatnya.'), { size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-dressing-room', mood: 'trouble', trouble: 'Obsession', title: tx('Fitting Room Three', 'Kamar Pas Nomor Tiga'), cast: tx('A fan behind a curtain', 'Seorang fans di balik tirai'), expression: 'Shocked',
    story: tx('A fan has been in fitting room three for two hours, trying on everything you\'ve ever worn in a post. There\'s a line.', 'Seorang fans sudah dua jam di kamar pas nomor tiga, mencoba semua baju yang pernah kamu pakai di post. Antreannya sudah panjang.'),
    choices: [
      ch(tx('Time\'s up in there!', 'Waktunya habis, Kak!'), tx('They leave quietly. Then the shop gets a one-star review, and every word is about you.', 'Fans itu pergi baik-baik. Lalu toko mendapat ulasan bintang satu, dan isinya semua tentang kamu.'), { size: { fans: -1 } }),
      ch(tx('Take a photo together', 'Foto bersama'), tx('You take the photo and they post it right away. The caption is your work schedule.', 'Kalian berfoto, dan fans itu langsung mempostingnya. Caption-nya jadwal kerjamu.'), { change: heat(8, 'Obsession'), size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-discount', mood: 'opportunity', title: tx('Staff Discount Day', 'Hari Diskon Karyawan'), cast: tx('A rail marked 70% off', 'Rak bertuliskan diskon 70%'), expression: 'Delighted',
    story: tx('Staff get 70% off, today only. The jacket you\'ve visited every day for a month is on the rail.', 'Hari ini saja, karyawan mendapat diskon 70%. Jaket yang kamu tengok setiap hari selama sebulan ada di rak itu.'),
    choices: [
      ch(tx('Buy the jacket', 'Beli jaketnya'), tx('The jacket fits perfectly. It costs you most of today\'s pay.', 'Jaketnya pas sekali. Hampir seluruh gajimu hari ini habis untuk itu.'), { change: { money: -30 }, size: { fans: 1 } }),
      ch(tx('Not today', 'Lain kali saja'), tx('You try it on, say goodbye, and put it back. The next customer buys it.', 'Kamu mencobanya, berpamitan, lalu menggantungnya lagi. Pelanggan berikutnya langsung membelinya.'), {}),
    ],
  }),
];

// ── Paid photoshoot ($400, Rising, Beloved/Relatable) ────────
const PHOTOSHOOT: GameEvent[] = [
  job('paid-photoshoot', {
    id: 'shoot-diva-photographer', mood: 'trouble', trouble: 'Burnout', title: tx('Marco Won\'t Stop Shooting', 'Marco Tidak Mau Berhenti'), cast: tx('Marco, photographer, one name only', 'Marco, fotografer yang namanya cuma satu kata'), expression: 'Upset',
    story: tx('You\'ve been modeling for five hours. Marco, the photographer, says "last one" for the ninth time.', 'Kamu sudah lima jam difoto. Marco, fotografernya, bilang "ini yang terakhir" untuk kesembilan kalinya.'),
    choices: [
      ch(tx('Keep going', 'Lanjut difoto'), tx('You keep going and get the best photo anyone has ever taken of you. You can\'t feel your feet.', 'Kamu lanjut dan mendapat foto terbaikmu sepanjang masa. Kakimu sudah mati rasa.'), { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch(tx('I\'m sitting down', 'Aku perlu duduk dulu'), tx('You sit down. Marco says you\'ve ruined the light, ends the day, and takes $50 off your pay.', 'Kamu duduk. Kata Marco, kamu merusak cahayanya. Pemotretan langsung bubar, dan bayaranmu dipotong $50.'), { hiddenCost: true, change: { money: -50 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-retouch', mood: 'trouble', trouble: 'Outrage', title: tx('Where Did Your Ears Go?', 'Telingamu ke Mana?'), cast: tx('The final photos, missing two ears', 'Foto final, kurang dua telinga'), expression: 'Shocked',
    story: tx('The brand releases your photos, and they\'ve been edited a lot. You don\'t have ears anymore, and the internet has noticed.', 'Sebuah brand merilis fotomu yang editannya kelewatan. Telingamu hilang dua-duanya, dan warganet menyadarinya.'),
    choices: [
      ch(tx('Post the original', 'Posting foto aslinya'), tx('You post the real photo and the comments throw a party: "THE EARS ARE BACK". The brand doesn\'t comment.', 'Kamu memposting foto aslinya, dan kolom komentar berpesta: "TELINGANYA BALIK". Brand-nya tidak berkomentar.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You post the real photo. The brand says your ears are confidential and keeps $150 of your fee.', 'Kamu memposting foto aslinya. Kata brand-nya, telingamu termasuk rahasia kontrak, jadi bayaranmu ditahan $150.'), change: { money: -150, ...heat(6, 'Legal') }, size: { fans: 1 } } } }),
      ch(tx('Say nothing', 'Diam saja'), tx('You say nothing, and people decide you asked for it. "who told you to delete your EARS"', 'Kamu diam, dan orang-orang mengira itu permintaanmu sendiri: "siapa yang nyuruh ngapus KUPING"'), { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-bts', mood: 'opportunity', title: tx('Behind the Scenes', 'Di Balik Layar'), cast: tx('A bored intern with a phone', 'Anak magang yang bosan sambil memegang HP'), expression: 'Delighted',
    story: tx('You do the worm between shots to stay warm, and an intern films it. It\'s better than the whole campaign.', 'Kamu joget ulat di sela pemotretan supaya tidak kedinginan, dan anak magang merekamnya. Hasilnya lebih bagus daripada seluruh kampanyenya.'),
    choices: [
      ch(tx('Post the clip', 'Posting videonya'), tx('You post the worm, and it beats the campaign by lunch. Marco the photographer likes it, and he likes nothing.', 'Kamu memposting joget ulatmu, dan siangnya videomu sudah lebih ramai dari kampanyenya. Marco si fotografer memberi like, padahal dia tidak suka apa pun.'), { size: { fans: 2 } }),
      ch(tx('Delete that. Now', 'Hapus sekarang juga'), tx('"Deleted," says the intern. They haven\'t touched the phone.', '"Sudah dihapus," kata anak magang itu, padahal HP-nya tidak dia sentuh.'), {}),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-late-payment', mood: 'trouble', trouble: 'Legal', title: tx('You Haven\'t Been Paid', 'Bayaranmu Belum Masuk'), cast: tx('An accounts department with one reply', 'Bagian keuangan dengan satu jawaban'), expression: 'Upset',
    story: tx('You still haven\'t been paid for your last shoot. For a month, every email gets the same reply: "It\'s being processed."', 'Bayaran pemotretanmu yang terakhir belum masuk juga. Sudah sebulan, semua email-mu dijawab sama: "Sedang diproses."'),
    choices: [
      ch(tx('Keep asking politely', 'Tagih baik-baik'), tx('You send six emails, each with a smiley. They pay you, minus a $40 "processing fee".', 'Kamu mengirim enam email, semuanya dengan emoji senyum. Akhirnya kamu dibayar, dipotong $40 untuk "biaya proses".'), { hiddenCost: true, change: { money: -40 } }),
      ch(tx('Name them publicly', 'Sebut namanya di publik'), tx('You name them, and other unpaid creators join in. The money arrives within an hour, with a letter from their lawyer.', 'Kamu menyebut nama mereka, dan kreator lain yang belum dibayar ikut bersuara. Belum sejam uangnya masuk, bersama surat dari pengacara mereka.'), { change: heat(10, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-wardrobe-fail', mood: 'comedy', title: tx('Your Zipper Broke', 'Ritsletingmu Rusak'), cast: tx('A zipper that has given up', 'Ritsleting yang sudah menyerah'), expression: 'Shocked',
    story: tx('The zipper on the main outfit breaks in the middle of the shoot. The stylist is missing, but you find a stapler.', 'Ritsleting baju utama rusak di tengah pemotretan. Stylist-nya entah ke mana, tapi kamu menemukan stapler.'),
    choices: [
      ch(tx('Staple it shut', 'Staples saja'), tx('You staple yourself in, and it holds as long as you never turn around. You get a $40 bonus.', 'Kamu menstaplesnya sampai rapat, dan aman asalkan kamu tidak berbalik badan. Kamu mendapat bonus $40.'), { change: { money: 40 } }),
      ch(tx('Wear it backward', 'Balik depan-belakang'), tx('You put it on backward. The client gasps and says, "Finally, an idea." They shoot the whole set that way.', 'Kamu memakainya terbalik. Klien terperangah dan berkata, "Nah, ini baru ide." Semua fotonya diambil seperti itu.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('You put it on backward, and the client notices. You reshoot everything tomorrow, and it costs you $100.', 'Kamu memakainya terbalik, dan kliennya sadar. Besok semuanya difoto ulang, dan bayaranmu dipotong $100.'), change: { money: -100 } }, unique: { outcome: tx('You put it on backward. The brand sells it that way, names it after you, and pays you a $100 royalty.', 'Kamu memakainya terbalik. Brand-nya malah menjual versi itu, menamainya dengan namamu, dan memberimu royalti $100.'), change: { money: 100 }, size: { fans: 2 } } } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-landmark', mood: 'trouble', trouble: 'Legal', title: tx('Nobody Got a Permit', 'Tidak Ada yang Mengurus Izin'), cast: tx('A production manager, sweating', 'Manajer produksi yang berkeringat'), expression: 'Upset',
    story: tx('You\'re mid-pose at a famous landmark, and nobody asked for a permit. Security is walking over.', 'Kamu sedang berpose di tempat ikonik, padahal tidak ada yang mengurus izinnya. Petugas keamanan berjalan ke arah kalian.'),
    choices: [
      ch(tx('Everybody run!', 'Semuanya, kabur!'), tx('You all run and finish the shoot in a parking garage. You\'re paid $50 less, but nobody gets a fine.', 'Kalian kabur dan menyelesaikan pemotretan di gedung parkir. Bayaranmu dipotong $50, tapi tidak ada yang kena denda.'), { hiddenCost: true, change: { money: -50 } }),
      ch(tx('Keep shooting', 'Lanjut foto'), tx('You hold the pose and the photos are stunning. Security writes your name in a report.', 'Kamu tetap berpose, dan fotonya luar biasa. Petugas keamanan mencatat namamu di laporan.'), { change: heat(10, 'Legal'), size: { fans: 2 } }),
    ],
  }),
];

// ── Lookbook shoot ($900, Influencer, Fashion) ───────────────
const LOOKBOOK: GameEvent[] = [
  job('lookbook-shoot', {
    id: 'lookbook-designer-tantrum', mood: 'trouble', trouble: 'Burnout', title: tx('The Designer Walked Out', 'Desainernya Kabur'), cast: tx('A designer, halfway to the parking lot', 'Desainer yang sudah separuh jalan ke parkiran'), expression: 'Shocked',
    story: tx('The designer hates the lighting and walks out. Thirty people turn around and look at you.', 'Desainernya tidak suka pencahayaannya, lalu pergi begitu saja. Tiga puluh orang menoleh ke arahmu.'),
    choices: [
      ch(tx('Direct the shoot yourself', 'Ambil alih pemotretannya'), tx('You take over and finish on time. The designer returns, takes the credit, and pays you $150 to forget it.', 'Kamu mengambil alih dan selesai tepat waktu. Desainernya kembali, mengaku itu karyanya, dan memberimu $150 untuk tutup mulut.'), { change: { money: 150, ...heat(8, 'Burnout') }, size: { fans: 1 } }),
      ch(tx('Wait for the designer', 'Tunggu desainernya'), tx('Thirty people wait four hours. The designer comes back calm, holding a smoothie, and the shoot finally starts.', 'Tiga puluh orang menunggu empat jam. Desainernya kembali dengan santai sambil membawa smoothie, dan pemotretan akhirnya dimulai.'), { change: heat(4, 'Burnout') }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-couture', mood: 'comedy', title: tx('The Dress Has a Bodyguard', 'Gaun yang Punya Bodyguard'), cast: tx('A dress with its own security', 'Gaun dengan pengawal pribadi'), expression: 'Shocked',
    story: tx('You\'re wearing a dress that costs more than a house and has its own bodyguard. You feel a sneeze coming.', 'Kamu memakai gaun yang lebih mahal dari rumah dan punya bodyguard sendiri. Tiba-tiba hidungmu gatal ingin bersin.'),
    choices: [
      ch(tx('Hold it and pose', 'Tahan bersinnya, lalu pose'), tx('You hold it in until your eyes water. The photographer whispers, "Such emotion."', 'Kamu menahan bersin sampai matamu berair. Fotografernya berbisik, "Ekspresinya dapat sekali."'), { size: { fans: 2 } }),
      ch(tx('Secretly post the dress', 'Bocorkan gaunnya'), tx('You post the dress from the bathroom, and by lunch everyone\'s talking about it. Your contract calls it a secret.', 'Kamu memposting gaunnya dari toilet, dan siangnya semua orang sudah membahasnya. Padahal menurut kontrakmu, gaun itu masih rahasia.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You post the dress from the bathroom. The brand recognizes the tiles, takes $400 back and sends a lawyer.', 'Kamu memposting gaunnya dari toilet. Brand-nya mengenali ubin toiletnya, menarik kembali $400, dan mengirim pengacara.'), change: { money: -400, ...heat(12, 'Legal') }, size: { fans: 1 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-editor', mood: 'opportunity', title: tx('An Editor on Set', 'Ada Editor di Lokasi'), cast: tx('A magazine editor who blinks very slowly', 'Editor majalah yang berkedip sangat pelan'), expression: 'Happy',
    story: tx('A powerful magazine editor watches the shoot in total silence. The stylist whispers, "That\'s about you."', 'Seorang editor majalah berpengaruh mengamati pemotretan tanpa sepatah kata pun. Stylist-nya berbisik, "Itu gara-gara kamu."'),
    choices: [
      ch(tx('Introduce yourself', 'Perkenalkan diri'), tx('You introduce yourself, and she says, "We\'ll see." The stylist grabs your arm. "She loves you."', 'Kamu memperkenalkan diri. "Kita lihat nanti," kata editor itu. Stylist-nya mencengkeram lenganmu. "Dia suka sekali padamu!"'), { size: { fans: 2 }, flag: 'contact:editor', rolled: { bad: { outcome: tx('You introduce yourself. "I know who you are," she says. The stylist takes two steps away from you.', 'Kamu memperkenalkan diri. "Saya tahu siapa kamu," kata editor itu. Stylist-nya langsung mundur dua langkah darimu.'), size: { haters: 1 } } } }),
      ch(tx('Focus on your work', 'Fokus bekerja'), tx('You never look her way. After the shoot, there\'s a card with her phone number on your chair.', 'Kamu tidak melirik editor itu sama sekali. Setelah pemotretan, ada kartu berisi nomor teleponnya di kursimu.'), { size: { fans: 1 }, flag: 'contact:editor' }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-real-fur', mood: 'trouble', trouble: 'Outrage', title: tx('That Fur Is Real', 'Itu Bulu Asli'), cast: tx('A coat that used to be several animals', 'Mantel yang dulunya beberapa ekor hewan'), expression: 'Upset',
    story: tx('The last outfit is a coat, and the label says it\'s real fur. Your name goes under the photo.', 'Baju terakhirnya sebuah mantel, dan menurut labelnya itu bulu asli. Namamu akan tertulis di bawah fotonya.'),
    choices: [
      ch(tx('I\'m not wearing that', 'Aku tidak mau pakai itu'), tx('You refuse and lose $200 of your fee. An assistant tells everyone, and fans send you thank-you drawings of foxes.', 'Kamu menolak, dan bayaranmu dipotong $200. Seorang asisten menyebarkan ceritanya, dan fans mengirimimu gambar rubah sebagai tanda terima kasih.'), { hiddenCost: true, change: { money: -200 }, size: { fans: 2 } }),
      ch(tx('Wear it anyway', 'Tetap pakai mantelnya'), tx('You wear it and get your full fee plus a $200 bonus. For weeks, strangers silently send you photos of foxes.', 'Kamu memakainya dan dibayar penuh, plus bonus $200. Berminggu-minggu, orang asing mengirimimu foto rubah tanpa pesan apa pun.'), { change: { money: 200, ...heat(12, 'Outrage') }, size: { fans: -1, haters: 3 } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-other-model', mood: 'trouble', trouble: 'Outrage', title: tx('The Other Model Blocks You', 'Model Lain Menghalangimu'), cast: tx('A model with 9M followers', 'Model dengan 9 juta followers'), expression: 'Smug',
    story: tx('The other model has nine million followers and keeps stepping into your light. After the fifth time, she waves.', 'Model yang satu lagi punya sembilan juta followers dan terus menghalangi cahayamu. Yang kelima kalinya, dia melambaikan tangan.'),
    choices: [
      ch(tx('Pose better than her', 'Kalahkan posenya'), tx('You climb on a chair and outpose her, and they print your photo. She posts a story about "chair people".', 'Kamu naik ke kursi, posemu menang, dan fotomulah yang dicetak. Model itu membuat story menyindir "orang-orang kursi".'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch(tx('Want a granola bar?', 'Mau camilan?'), tx('She was just hungry. She introduces you to nine million followers as her new best friend.', 'Ternyata model itu cuma lapar. Dia mengenalkanmu ke sembilan juta followers-nya sebagai sahabat barunya.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('She eats it and calls you "the only nice one here" in a video. Everyone else on set sees it.', 'Model itu memakannya dan menyebutmu "satu-satunya yang baik di sini" dalam sebuah video. Semua orang di lokasi ikut menontonnya.'), size: { haters: 2 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-afterparty', mood: 'opportunity', title: tx('The Wrap Party', 'Pesta Penutupan'), cast: tx('Fashion people and very small food', 'Orang-orang fashion dan makanan mungil'), expression: 'Delighted',
    story: tx('The shoot is over and the party is full of important fashion people. Your feet hurt, and the food is tiny.', 'Pemotretan selesai, dan pestanya penuh orang penting dunia fashion. Kakimu pegal, dan makanannya mungil-mungil.'),
    choices: [
      ch(tx('Talk to everyone', 'Sapa semua orang'), tx('You talk to everyone and get three useful contacts. You walk home holding your shoes.', 'Kamu menyapa semua orang dan mendapat tiga kenalan penting. Kamu pulang jalan kaki sambil menenteng sepatu.'), { change: heat(6, 'Burnout'), size: { fans: 2 } }),
      ch(tx('I\'d better leave', 'Aku pulang duluan, ya'), tx('You go home and eat a sandwich in bed. It\'s bigger than all the party food put together.', 'Kamu pulang dan makan roti lapis di kasur. Roti lapisnya lebih besar dari semua makanan pesta digabung.'), { size: { fans: 1 } }),
    ],
  }),
];


// ── Reputation jobs (Milestone 5) ────────────────────────────
const CHARITY: GameEvent[] = [
  job('charity-drive', {
    id: 'charity-mayor', mood: 'opportunity', title: tx('The Mayor Shows Up', 'Pak Wali Kota Datang'), cast: tx('The mayor and two photographers', 'Pak Wali Kota dan dua fotografer'), expression: 'Happy',
    story: tx('The mayor visits the soup kitchen for a photo, stands right next to you, and leaves without serving any soup.', 'Pak Wali Kota datang ke dapur umum untuk berfoto dan berdiri tepat di sebelahmu. Supnya tidak beliau sentuh sama sekali.'),
    choices: [
      ch(tx('Pose with the mayor', 'Foto bersama'), tx('You\'re in the local paper, holding a ladle next to the mayor. Your aunt shares it four times.', 'Kamu masuk koran lokal, memegang centong di sebelah Pak Wali Kota. Bibimu membagikan beritanya empat kali.'), { size: { fans: 2 } }),
      ch(tx('Soup\'s getting cold', 'Maaf, supnya keburu dingin'), tx('You keep serving. In every photo of the mayor, you\'re behind him holding a bowl. "priorities ✅"', 'Kamu lanjut membagikan sup. Di semua foto Pak Wali Kota, kamu terlihat di belakang memegang mangkuk: "prioritasnya bener ✅"'), { size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-donation-box', mood: 'comedy', title: tx('Nobody Is Donating', 'Belum Ada yang Menyumbang'), cast: tx('A donation box shaped like a sad dog', 'Kotak sumbangan berbentuk anjing sedih'), expression: 'Upset',
    story: tx('Your donation box is shaped like a sad dog. After three hours, it holds two coins and a button.', 'Kotak sumbanganmu berbentuk anjing sedih. Setelah tiga jam, isinya dua koin dan satu kancing.'),
    choices: [
      ch(tx('Do the dog\'s voice', 'Tirukan suara anjing'), tx('You beg for coins in a sad dog voice. Kids drag their parents over, and by four the dog is full.', 'Kamu meminta koin dengan suara anjing sedih. Anak-anak menyeret orang tuanya, dan jam empat kotak anjingnya sudah penuh.'), { size: { fans: 2 } }),
      ch(tx('Donate your own money', 'Sumbang pakai uangmu'), tx('You put in $20. A kid sees it and stares at their mom until she gives something too.', 'Kamu memasukkan $20. Seorang anak melihatnya, lalu menatap ibunya terus sampai sang ibu ikut menyumbang.'), { change: { money: -20 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-clout-accusation', mood: 'trouble', trouble: 'Outrage', title: tx('"Doing Charity for Clout"', 'Dituduh Amal Demi Konten'), cast: tx('An anonymous account with a magnifying glass', 'Akun anonim dengan foto kaca pembesar'), expression: 'Upset',
    story: tx('An anonymous account says you only volunteer for attention. You\'ve never posted about it, and you haven\'t even told your mom.', 'Sebuah akun anonim bilang kamu jadi relawan cuma demi konten. Padahal kamu belum pernah mempostingnya, bahkan ibumu saja tidak tahu.'),
    choices: [
      ch(tx('Stay quiet', 'Diam saja'), tx('You say nothing. Someone asks the account for one post as proof, and the account goes private.', 'Kamu diam. Lalu ada yang meminta akun itu menunjukkan satu post sebagai bukti, dan akunnya langsung dikunci.'), { size: { fans: 1 } }),
      ch(tx('Post a defense', 'Posting pembelaan'), tx('You post a long defense, and it\'s your first post ever about volunteering. The top comment: "there it is"', 'Kamu memposting pembelaan panjang. Itu jadi post pertamamu soal jadi relawan. Komentar teratas: "nah kan bener"'), { change: heat(4, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-old-lady', mood: 'opportunity', title: tx('Three Hundred Scarves', 'Tiga Ratus Syal'), cast: tx('A 94-year-old who knits faster than you type', 'Nenek 94 tahun yang merajut lebih cepat dari ketikanmu'), expression: 'Delighted',
    story: tx('A 94-year-old lady has knitted three hundred scarves for charity. She asks you to "do the viral" for her.', 'Seorang nenek 94 tahun merajut tiga ratus syal untuk amal. Beliau bertanya, "Nak, bisa tolong diviralkan?"'),
    choices: [
      ch(tx('Feature her scarves', 'Promosikan syalnya'), tx('You post her scarves and they sell out in an hour. Strangers call her Grandma now, and she gives you a scarf.', 'Kamu memposting syalnya, dan semuanya habis dalam sejam. Sekarang semua orang memanggil beliau Nenek, dan kamu diberi satu syal.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You post her scarves, and resellers buy all three hundred and triple the price. The comments blame you.', 'Kamu memposting syalnya, lalu reseller memborong semuanya dan menjualnya tiga kali lipat. Kolom komentar menyalahkanmu.'), size: { haters: 1 } }, unique: { outcome: tx('You post her scarves and a fashion brand calls. You get her a great price, and she presses $200 into your hand.', 'Kamu memposting syalnya, dan sebuah brand fashion menelepon. Kamu menawar sampai harganya bagus, dan beliau menyelipkan $200 ke tanganmu.'), change: { money: 200 }, size: { fans: 2 } } } }),
      ch(tx('Just buy one', 'Beli satu syal saja'), tx('You pay $15 and she wraps it around you herself. It\'s very warm and very itchy.', 'Kamu membayar $15, dan beliau sendiri yang mengalungkan syalnya. Hangat sekali, dan gatal sekali.'), { change: { money: -15 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-burnout', mood: 'trouble', trouble: 'Burnout', title: tx('Too Many Good Causes', 'Terlalu Banyak Acara Amal'), cast: tx('Your calendar, fully booked', 'Kalendermu yang sudah penuh'), expression: 'Upset',
    story: tx('You said yes to every charity event in town. Two of them are tomorrow at 9 a.m. You haven\'t slept since Tuesday.', 'Kamu mengiyakan semua acara amal di kota. Ternyata dua di antaranya besok jam 9 pagi, dan kamu belum tidur sejak Selasa.'),
    choices: [
      ch(tx('Cancel some of them', 'Batalkan beberapa acara'), tx('You apologize to four organizers. Three understand, and you sleep through the fourth one\'s reply.', 'Kamu meminta maaf kepada empat panitia. Tiga memaklumi, dan saat balasan yang keempat masuk, kamu sudah tidur.'), { change: { heat: -4 } }),
      ch(tx('I\'ll do them all', 'Aku datang ke semuanya!'), tx('You make it to every event and the organizers cheer. At the last one, you thank a coat rack for coming.', 'Kamu datang ke semua acara, dan panitianya bersorak. Di acara terakhir, kamu berterima kasih kepada gantungan mantel karena sudah hadir.'), { change: heat(8, 'Burnout'), size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-sasha-shows-up', mood: 'comedy', title: tx('{rival} Volunteers Too', '{rival} Ikut Jadi Relawan'), cast: tx('{rival.handle} (rival), holding a ladle', '{rival.handle} (rival), memegang centong'), expression: 'Smug',
    story: tx('{rival} comes to the soup kitchen with a film crew. {rival.She} serves one man the same bowl eleven times to get the shot.', '{rival} datang ke dapur umum membawa kru film. Demi satu adegan, dia menyajikan mangkuk yang sama kepada seorang bapak sebelas kali.'),
    choices: [
      ch(tx('Just keep working', 'Lanjut bekerja saja'), tx('You feed sixty people in the background of {rival.his} video. The comments only talk about the background.', 'Kamu melayani enam puluh orang di latar belakang videonya. Komentarnya malah cuma membahas kamu.'), { size: { fans: 2 } }),
      ch(tx('Film {rival.him} doing it', 'Rekam kelakuannya'), tx('You post take eleven and it spreads: "let him EAT". {rival.She} knows it was you. Your ladle is in the shot.', 'Kamu memposting adegan yang kesebelas, dan videonya menyebar: "kasian bapaknya LAPER". Dia tahu itu ulahmu, karena centongmu ikut terekam.'), { change: heat(4, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
];

const FESTIVAL: GameEvent[] = [
  job('festival-crew', {
    id: 'festival-backstage', mood: 'opportunity', title: tx('Backstage With the Headliner', 'Di Belakang Panggung'), cast: tx('A headliner who needs a sandwich', 'Bintang utama yang butuh roti lapis'), expression: 'Delighted',
    story: tx('You bring the headliner a sandwich, and they ask for your name. Behind you, the crew is warming up for a dance-off.', 'Kamu mengantar roti lapis untuk bintang utama festival, dan dia menanyakan namamu. Di belakangmu, para kru sedang pemanasan untuk dance-off.'),
    choices: [
      ch(tx('Ask for a photo', 'Minta foto'), tx('They pose with their mouth full. Under your post, everyone asks how to get your job.', 'Penyanyinya berpose dengan mulut penuh. Di post-mu, semua orang bertanya cara dapat pekerjaan seperti itu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Photos aren\'t allowed backstage. Security takes your phone, and you don\'t get paid for the shift.', 'Ternyata di belakang panggung dilarang memotret. Petugas menyita HP-mu, dan shift ini tidak dibayar.'), change: { money: -60 } } } }),
      ch(tx('Tell them your name', 'Sebutkan namamu'), tx('Mid-show, the singer dedicates a song to you by name. It\'s a breakup song.', 'Di tengah konser, penyanyinya menyebut namamu dan mempersembahkan satu lagu untukmu. Lagu putus cinta.'), { size: { fans: 1 } }),
      ch(tx('Enter the dance-off', 'Ikut dance-off'), tx('You\'re in the dance-off. Find it in Action → Special.', 'Kamu sudah terdaftar di dance-off. Cek di Action → Spesial.'), { opensSpecial: 'dance-off' }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-mud', mood: 'comedy', title: tx('The Mud Took Your Shoe', 'Sepatumu Ditelan Lumpur'), cast: tx('Mud, in every direction', 'Lumpur, sejauh mata memandang'), expression: 'Upset',
    story: tx('Rain has turned the festival into a swamp. The mud took your left shoe an hour ago and hasn\'t given it back.', 'Hujan mengubah festival jadi rawa. Sejam lalu sepatu kirimu ditelan lumpur, dan sampai sekarang belum dikembalikan.'),
    choices: [
      ch(tx('Film the search', 'Rekam pencarian sepatumu'), tx('A dozen strangers see your video and help you dig. By evening you\'ve found three shoes, none of them yours.', 'Belasan orang melihat videomu dan datang membantu menggali. Sorenya ketemu tiga sepatu, tapi tidak satu pun punyamu.'), { size: { fans: 2 } }),
      ch(tx('Buy new boots', 'Beli sepatu bot baru'), tx('Only one stall sells boots, and the owner looks at your sock before naming the price.', 'Cuma satu kios yang menjual sepatu bot. Penjualnya melirik kaus kakimu dulu, baru menyebut harga.'), { change: { money: -45 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-lost-kid', mood: 'opportunity', title: tx('A Lost Kid', 'Anak Hilang'), cast: tx('A small kid with a very big balloon', 'Anak kecil dengan balon besar sekali'), expression: 'Happy',
    story: tx('A small kid with a huge balloon is standing alone at your gate. "I lost my mom," the kid says.', 'Seorang anak kecil dengan balon besar berdiri sendirian di gerbang yang kamu jaga. "Ibuku hilang," katanya.'),
    choices: [
      ch(tx('Help find their mom', 'Bantu cari ibunya'), tx('You find her in ten minutes. She recognizes you and posts a very long thank-you.', 'Sepuluh menit kemudian ibunya ketemu. Ternyata dia mengenalimu, lalu mengunggah ucapan terima kasih yang panjang sekali.'), { size: { fans: 2 } }),
      ch(tx('Call security', 'Panggil petugas'), tx('Security finds the mom in minutes. The kid gives you the balloon, and you finish your shift holding it.', 'Petugas cepat menemukan ibunya. Anak itu memberimu balonnya, dan kamu berjaga sambil memegang balon sampai shift selesai.'), {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-fan-mob', mood: 'trouble', trouble: 'Obsession', title: tx('Recognized at the Gate', 'Dikenali di Gerbang'), cast: tx('A crowd of your followers in glitter', 'Kerumunan followers-mu, penuh glitter'), expression: 'Shocked',
    story: tx('You\'re checking tickets at the festival gate when a fan screams your name. Now there are two lines, and one is for you.', 'Kamu sedang memeriksa tiket di gerbang festival saat seorang fans meneriakkan namamu. Sekarang antreannya ada dua, dan yang satu untuk bertemu kamu.'),
    choices: [
      ch(tx('Take quick selfies', 'Layani selfie sebentar'), tx('You take forty selfies in ten minutes. The people with actual tickets start booing.', 'Kamu berselfie empat puluh kali dalam sepuluh menit. Orang-orang yang sudah punya tiket mulai protes.'), { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch(tx('Tickets, please', 'Tolong tiketnya, Kak'), tx('You keep the line moving. One fan posts that you asked for their ticket "like a stranger".', 'Antrean tetap lancar. Seorang fans memposting keluhan: kamu menagih tiketnya seolah tidak kenal.'), { size: { fans: -1 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-overtime', mood: 'trouble', trouble: 'Burnout', title: tx('The 18-Hour Shift', 'Shift 18 Jam'), cast: tx('A crew boss with a megaphone', 'Bos kru dengan toa'), expression: 'Upset',
    story: tx('The night crew didn\'t show up. Your boss offers you double pay to stay until 4 a.m.', 'Kru malam tidak datang. Bosmu menawarkan bayaran dobel kalau kamu mau lanjut sampai jam 4 pagi.'),
    choices: [
      ch(tx('Stay until four', 'Lanjut sampai jam empat'), tx('You earn double. Your ears are still ringing when you get home.', 'Kamu dibayar dobel. Sampai di rumah, telingamu masih berdenging.'), { change: { money: 110, ...heat(8, 'Burnout') } }),
      ch(tx('I\'m going to bed', 'Aku mau tidur'), tx('Your boss gets it. You\'re asleep by midnight.', 'Bosmu maklum. Sebelum tengah malam kamu sudah tidur pulas.'), {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-stage-dive', mood: 'comedy', title: tx('A Singer Jumps at You', 'Penyanyi Melompat ke Arahmu'), cast: tx('A singer, already in the air', 'Penyanyi yang sudah telanjur melompat'), expression: 'Shocked',
    story: tx('The singer jumps off the stage for the crowd to catch them, but they jumped the wrong way. There\'s only you.', 'Penyanyinya melompat dari panggung supaya ditangkap penonton, tapi salah arah. Di situ cuma ada kamu.'),
    choices: [
      ch(tx('Catch the singer', 'Tangkap penyanyinya'), tx('You catch them mid-chorus, and they don\'t miss a note. Fans say you deserve a raise.', 'Kamu menangkapnya di tengah reff, dan suaranya tidak fals sedikit pun. Kata para fans, gajimu harus naik.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You both go down, but nobody\'s hurt. All week, people ask who you\'ve dropped lately.', 'Kalian berdua jatuh, tapi untung tidak ada yang terluka. Seminggu penuh orang bertanya, "hari ini jatuhin siapa?"'), size: { fans: 1, haters: 2 } } } }),
      ch(tx('Dodge', 'Menghindar'), tx('The singer lands on a pile of bean bags and finishes the song lying down.', 'Penyanyinya mendarat di tumpukan bean bag dan menyelesaikan lagunya sambil tiduran.'), {}),
    ],
  }),
];

const FLYER: GameEvent[] = [
  job('flyer-promo', {
    id: 'flyer-what-app', mood: 'comedy', title: tx('What Does the App Do?', 'Ini Aplikasi Apa, Nak?'), cast: tx('A curious grandmother', 'Nenek yang penasaran'), expression: 'Shocked',
    story: tx('A grandmother asks what the app on your flyer does. The flyer only says WIN BIG. Nobody told you either.', 'Seorang nenek bertanya aplikasi di brosurmu itu untuk apa. Di brosurnya cuma tertulis MENANG BESAR. Kamu sendiri juga tidak pernah diberi tahu.'),
    choices: [
      ch(tx('Make something up', 'Karang jawabannya'), tx('You tell her it\'s for recipes. She downloads it on the spot and asks you where the soups are.', 'Kamu bilang itu aplikasi resep. Beliau langsung mengunduhnya, lalu bertanya resep sup ada di sebelah mana.'), { change: heat(3, 'Legal') }),
      ch(tx('Honestly? No idea', 'Jujur, saya tidak tahu'), tx('She gives you a candy for being honest. Then she writes her shopping list on your flyer.', 'Beliau memberimu permen karena kamu jujur. Lalu brosurmu dipakainya untuk mencatat belanjaan.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-police', mood: 'trouble', trouble: 'Legal', title: tx('An Officer Reads the Flyer', 'Polisi Membaca Brosurnya'), cast: tx('A police officer, reading slowly', 'Polisi yang membaca pelan-pelan'), expression: 'Upset',
    story: tx('A police officer reads your flyer twice and asks who you work for. You\'re not sure the app is legal.', 'Seorang polisi membaca brosurmu dua kali, lalu bertanya kamu bekerja untuk siapa. Kamu sendiri tidak yakin aplikasinya legal.'),
    choices: [
      ch(tx('Hand over the flyers', 'Serahkan semua brosurnya'), tx('The officer takes the whole stack and lets you go without a fine. No flyers, no pay.', 'Polisinya menyita semua brosur dan melepasmu tanpa denda. Brosur tidak ada, bayaran pun tidak ada.'), { hiddenCost: true, change: { money: -60 } }),
      ch(tx('Talk your way out', 'Cari-cari alasan'), tx('You talk until the officer lets you go. They write down your full name first.', 'Kamu bicara terus sampai polisinya menyerah dan melepasmu. Tapi nama lengkapmu sempat dicatat.'), { change: heat(8, 'Legal'), rolled: { bad: { outcome: tx('The officer asks one question, and you answer it for eleven minutes. Now you have a fine.', 'Polisinya cuma bertanya satu hal, dan kamu menjawabnya selama sebelas menit. Akhirnya kamu kena denda.'), change: { money: -150, ...heat(10, 'Legal') } } } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-fan-spots', mood: 'trouble', trouble: 'Outrage', title: tx('A Follower Spots You', 'Ketahuan Followers-mu'), cast: tx('A follower who is already filming', 'Followers yang sudah merekam duluan'), expression: 'Shocked',
    story: tx('You\'re handing out flyers for a gambling app when one of your followers starts filming. "Guys, look who needs money."', 'Kamu sedang membagikan brosur aplikasi judi saat salah satu followers-mu mulai merekam. "Lihat nih, siapa yang lagi butuh uang."'),
    choices: [
      ch(tx('I need rent money', 'Aku butuh uang kos'), tx('You say it straight to the camera. A few people respect it, but more of them ask what\'s on the flyer.', 'Kamu mengatakannya langsung ke kamera. Ada yang salut, tapi lebih banyak yang bertanya itu brosur apa.'), { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch(tx('Please delete that', 'Tolong hapus videonya, ya'), tx('They post a second video. It\'s you, asking them to delete the first one.', 'Dia malah mengunggah video kedua. Isinya kamu, sedang memohon supaya video pertama dihapus.'), { size: { haters: 2 } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-boss-bonus', mood: 'opportunity', title: tx('The Boss Has a Bonus', 'Bonus dari Bos'), cast: tx('A man in sunglasses, indoors', 'Pria yang berkacamata hitam di dalam ruangan'), expression: 'Smug',
    story: tx('Your boss offers you extra cash to advertise the gambling app on your own page too.', 'Bosmu menawarkan uang tambahan kalau kamu mau mengiklankan aplikasi judinya di akunmu sendiri juga.'),
    choices: [
      ch(tx('Post the app', 'Unggah iklannya'), tx('You get the money, but your followers think you\'ve been hacked. A few report the post to help you.', 'Kamu dapat uangnya, tapi followers-mu mengira akunmu diretas. Beberapa melaporkan post-mu, maksudnya mau membantu.'), { change: { money: 150, ...heat(8, 'Legal') }, size: { haters: 2 } }),
      ch(tx('Just the flyers, thanks', 'Bagi brosur saja, Bos'), tx('He sighs and pays you the normal rate. He still hasn\'t taken off the sunglasses.', 'Bosmu menghela napas dan membayarmu seperti biasa. Kacamata hitamnya tetap tidak dilepas.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rain', mood: 'comedy', title: tx('Flyers in the Rain', 'Brosur Kehujanan'), cast: tx('Two hundred flyers, now one flyer', 'Dua ratus brosur, sekarang menempel jadi satu'), expression: 'Upset',
    story: tx('The rain glued your two hundred flyers into one brick. Your boss still wants them all gone today.', 'Hujan membuat dua ratus brosurmu menempel jadi satu bongkahan. Bosmu tetap mau semuanya habis hari ini.'),
    choices: [
      ch(tx('Make a sculpture', 'Jadikan patung'), tx('You build a small horse out of wet flyers. An art account calls it "a statement about advertising".', 'Kamu membuat kuda kecil dari brosur basah. Sebuah akun seni menyebutnya "kritik terhadap dunia iklan".'), { size: { fans: 1 } }),
      ch(tx('Toss them, go home', 'Buang, lalu pulang saja'), tx('You get full pay for handing out two hundred flyers. Your boss never asks the trash can.', 'Kamu dibayar penuh untuk dua ratus brosur. Bosmu tidak pernah mengecek tempat sampah.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rival-gang', mood: 'trouble', trouble: 'Obsession', title: tx('The Other Flyer Crew', 'Tim Brosur Lain'), cast: tx('A flyer crew in matching jackets', 'Tim brosur dengan jaket seragam'), expression: 'Shocked',
    story: tx('Four people in matching jackets walk up with their own flyers. They say this is their corner and tell you to leave.', 'Empat orang berjaket seragam datang membawa brosur mereka sendiri. Katanya ini wilayah mereka, dan kamu disuruh pergi.'),
    choices: [
      ch(tx('Move corners', 'Pindah tempat'), tx('You move one street over, to a corner with a roof and a coffee stand. You don\'t tell the other crew.', 'Kamu pindah ke jalan sebelah, yang ada atapnya dan ada penjual kopinya. Tim tadi tidak kamu beri tahu.'), {}),
      ch(tx('I was here first', 'Aku duluan di sini'), tx('You stare at each other for ten minutes while someone films. One of them has followed you around ever since.', 'Kalian adu tatap selama sepuluh menit sambil direkam orang. Sejak itu, salah satu dari mereka membuntutimu terus.'), { change: heat(6, 'Obsession'), size: { fans: 1, haters: 1 } }),
    ],
  }),
];

const CASINO: GameEvent[] = [
  job('casino-promo', {
    id: 'casino-big-win', mood: 'opportunity', title: tx('A Fake Casino Win', 'Kemenangan Kasino Palsu'), cast: tx('A casino marketer with a script', 'Orang pemasaran kasino dengan naskah'), expression: 'Smug',
    story: tx('A casino wants to film you winning big. The win is fake, but if you post the video, the money is real.', 'Sebuah kasino mau merekam kamu menang besar. Kemenangannya palsu, tapi kalau kamu unggah videonya, bayarannya asli.'),
    choices: [
      ch(tx('Film the fake win', 'Rekam menang bohongan'), tx('You practice your shocked face twice and keep the money. Your viewers ask which machine it was.', 'Kamu berlatih wajah kaget dua kali, lalu mengantongi bayarannya. Penontonmu bertanya kamu main di mesin yang mana.'), { change: { money: 300, ...heat(10, 'Legal') }, size: { haters: 1 }, rolled: { bad: { outcome: tx('You keep the money. Then a watchdog account zooms in on the table behind you and finds the script.', 'Kamu mengantongi bayarannya. Lalu sebuah akun pengawas nge-zoom meja di belakangmu, dan ketahuanlah naskahnya.'), change: { money: 300, ...heat(16, 'Legal') }, size: { fans: -2, haters: 3 } } } }),
      ch(tx('I don\'t fake wins', 'Aku tidak mau menipu'), tx('You get the basic pay and nothing else. Your viewers never find out how honest you were.', 'Kamu cuma dapat bayaran dasar. Penontonmu tidak akan pernah tahu betapa jujurnya kamu hari ini.'), {}),
    ],
  }),
  job('casino-promo', {
    id: 'casino-young-fans', mood: 'trouble', trouble: 'Outrage', title: tx('"Kids Follow You"', '"Followers-mu Itu Anak-anak"'), cast: tx('A parents\' group with a petition', 'Grup orang tua dengan petisi'), expression: 'Upset',
    story: tx('A parents\' group starts a petition against you. Half your followers are teenagers, and you just advertised a casino app.', 'Grup orang tua membuat petisi untuk memprotesmu. Separuh followers-mu masih remaja, dan kamu baru saja mengiklankan aplikasi kasino.'),
    choices: [
      ch(tx('Add age warnings', 'Tambah peringatan umur'), tx('You add an age warning to the casino post, and it calms down a little. The top comment is "bit late".', 'Kamu menambahkan peringatan umur di iklan kasinonya, dan suasana agak mereda. Komentar teratas: "telat woi".'), { change: { heat: -3 }, size: { fans: -1 } }),
      ch(tx('Ignore the petition', 'Abaikan petisinya'), tx('The signatures double overnight. In the morning, a journalist has your phone number.', 'Dalam semalam tanda tangannya jadi dua kali lipat. Paginya, seorang wartawan sudah punya nomormu.'), { change: heat(10, 'Outrage'), size: { haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-vip', mood: 'opportunity', title: tx('The VIP Invitation', 'Undangan VIP'), cast: tx('A velvet rope and a man with a list', 'Tali beludru dan pria dengan daftar tamu'), expression: 'Delighted',
    story: tx('The casino invites you to a VIP night. The chips are free and the food is free. The exit is harder to find.', 'Kasino mengundangmu ke malam VIP. Koinnya gratis, makanannya juga gratis. Yang susah dicari cuma pintu keluarnya.'),
    choices: [
      ch(tx('Go and gamble', 'Datang dan ikut berjudi'), tx('You burn through the free chips, then keep going with your own money. There are no clocks in here.', 'Koin gratismu habis, lalu kamu lanjut dengan uang sendiri. Di sini tidak ada jam dinding.'), { moneyRange: [-500, 1_500], change: heat(6, 'Legal') }),
      ch(tx('I came to eat', 'Aku cuma mau makan'), tx('You eat a heroic amount of shrimp and meet two fans at the buffet. You don\'t gamble a cent.', 'Kamu makan udang banyak sekali dan bertemu dua fans di prasmanan. Uangmu tidak keluar sepeser pun.'), { size: { fans: 1 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-regulator', mood: 'trouble', trouble: 'Legal', title: tx('A Letter From the Regulator', 'Surat dari Lembaga Pengawas'), cast: tx('A very official envelope', 'Amplop yang sangat resmi'), expression: 'Shocked',
    story: tx('The gambling regulator sends you a letter about your casino posts. It has a deadline in bold.', 'Lembaga pengawas perjudian mengirimimu surat soal post kasinomu. Tenggat waktunya dicetak tebal.'),
    choices: [
      ch(tx('Hire a lawyer', 'Sewa pengacara'), tx('You pay a lawyer a painful amount to write one page. The regulator reads it and leaves you alone.', 'Kamu membayar mahal seorang pengacara untuk menulis satu halaman. Lembaga itu membacanya, dan urusanmu selesai.'), { change: { money: -400, heat: -6 } }),
      ch(tx('Post the letter online', 'Unggah suratnya ke Flaunt'), tx('Your fans cheer. The regulator adds your post to your file.', 'Fans-mu bersorak. Lembaga itu juga melihatnya, lalu menambahkan post-mu ke berkas kasusmu.'), { change: heat(14, 'Legal'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-fan-lost-money', mood: 'trouble', trouble: 'Outrage', title: tx('A Fan Lost Their Rent', 'Uang Kos Fans-mu Habis'), cast: tx('A long message from a fan', 'Pesan panjang dari seorang fans'), expression: 'Upset',
    story: tx('A fan writes: "i used your code and lost my rent. not mad at you. just thought you should know."', 'Seorang fans menulis: "aku pakai kode kakak dan uang kosku habis. aku nggak marah kok. cuma pengin kakak tahu aja."'),
    choices: [
      ch(tx('Pay their rent', 'Bayarkan uang kosnya'), tx('You send the rent and tell nobody. At 3 a.m. you get a reply: "thank you thank you thank you".', 'Kamu mengirim uang kosnya tanpa memberi tahu siapa-siapa. Jam 3 pagi dia membalas: "makasih kak makasih makasih".'), { change: { money: -250, heat: -4 } }),
      ch(tx('That was your choice', 'Itu kan pilihanmu sendiri'), tx('You hit send. By morning, a screenshot of your reply is everywhere, and your fans are leaving.', 'Kamu mengirim balasan itu. Paginya, screenshot-nya sudah ada di mana-mana, dan fans-mu mulai pergi.'), { change: heat(10, 'Outrage'), size: { fans: -2, haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-slot-machine', mood: 'comedy', title: tx('You Really Won', 'Loh, Menang Sungguhan'), cast: tx('A slot machine with too many lights', 'Mesin slot yang lampunya terlalu banyak'), expression: 'Shocked',
    story: tx('You\'re only pretending to play for a casino video, but the slot machine isn\'t. It pays out a real jackpot.', 'Kamu cuma pura-pura bermain untuk video kasino, tapi mesin slotnya tidak ikut pura-pura. Jackpot-nya sungguhan.'),
    choices: [
      ch(tx('Keep the jackpot', 'Ambil jackpot-nya'), tx('You keep the money. It\'s the first real win you\'ve ever filmed, and nobody believes it.', 'Kamu menyimpan uangnya. Ini kemenangan asli pertama yang pernah kamu rekam, dan tidak ada yang percaya.'), { moneyRange: [200, 2_000], change: heat(8, 'Legal') }),
      ch(tx('Donate the jackpot', 'Sumbangkan jackpot-nya'), tx('You give all of it to the soup kitchen. The top comment: "this is an ad and i\'m crying??"', 'Kamu menyumbangkan semuanya ke dapur umum. Komentar teratas: "ini iklan tapi kok gue nangis??"'), { change: { heat: -4 }, size: { fans: 2 } }),
    ],
  }),
];

// ── Milestone 6: the four new niche jobs (PLACEHOLDER writing, six cards each, as M4 asks) ──
const OPEN_MIC: GameEvent[] = [
  job('open-mic', {
    id: 'openmic-crowd-work', mood: 'opportunity', title: tx('Talk to the Audience', 'Mengajak Penonton Mengobrol'), cast: tx('A couple in the front row, first date', 'Pasangan di baris depan, baru kencan pertama'), expression: 'Delighted',
    story: tx('During your comedy set, you ask a couple how long they\'ve been together. "Forty minutes," they say.', 'Di tengah stand-up, kamu bertanya ke satu pasangan sudah berapa lama mereka bersama. "Empat puluh menit," jawab mereka.'),
    choices: [
      ch(tx('Keep joking with them', 'Lanjut godain mereka'), tx('You interview them from the stage. By the end they\'re holding hands, and someone in the back row is crying.', 'Kamu mewawancarai mereka dari panggung. Di akhir acara mereka sudah bergandengan tangan, dan seorang penonton di baris belakang menangis.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You ask about roommates, and one of them still lives with an ex. The date ends before your set does.', 'Kamu bertanya soal teman serumah, dan ternyata salah satunya masih serumah dengan mantan. Kencannya bubar sebelum acaramu selesai.'), size: { haters: 1 } } } }),
      ch(tx('Leave them alone', 'Jangan ganggu mereka'), tx('You pick on the bartender instead. After the show, the couple thanks you and says they have a second date.', 'Kamu ganti menggoda bartendernya. Selesai acara, pasangan itu berterima kasih dan bilang akan ada kencan kedua.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-bomb', mood: 'trouble', trouble: 'Burnout', title: tx('Nobody Is Laughing', 'Tidak Ada yang Tertawa'), cast: tx('Forty people and one cough', 'Empat puluh orang dan satu batuk'), expression: 'Upset',
    story: tx('Nobody laughs at your best joke. Then someone coughs, and the cough gets a laugh.', 'Lelucon terbaikmu tidak ditertawakan siapa pun. Lalu ada yang batuk, dan malah batuknya yang ditertawakan.'),
    choices: [
      ch(tx('Joke about the cough', 'Jadikan batuknya bahan lelucon'), tx('You offer the cougher the rest of your set. People finally laugh, and it goes fine from there.', 'Kamu menawari orang yang batuk itu untuk menggantikanmu. Penonton akhirnya tertawa, dan setelah itu semuanya lancar.'), { size: { fans: 1 } }),
      ch(tx('Good night, everybody!', 'Sekian, selamat malam!'), tx('You leave the stage early. At 3 a.m. you\'re still lying awake, fixing the joke that flopped.', 'Kamu turun panggung lebih awal. Jam 3 pagi kamu masih belum tidur, memperbaiki lelucon yang gagal tadi.'), { change: heat(4, 'Burnout') }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-heckler', mood: 'trouble', trouble: 'Outrage', title: tx('"SAY SOMETHING FUNNY"', '"MANA LUCUNYA"'), cast: tx('A man on his fourth drink', 'Bapak dengan gelas keempatnya'), expression: 'Smug',
    story: tx('You\'re one word from your best punchline when a drunk man yells "SAY SOMETHING FUNNY". Someone is filming.', 'Tinggal satu kata lagi sebelum bagian terlucu, seorang bapak mabuk berteriak "MANA LUCUNYA". Dan ada yang merekam.'),
    choices: [
      ch(tx('Make fun of him', 'Ejek bapak itu'), tx('You point out that his friends moved to another table an hour ago. The room explodes, and the clip spreads.', 'Kamu bilang teman-temannya sudah pindah meja dari sejam yang lalu. Seisi ruangan tertawa keras, dan klipnya menyebar.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('You go one joke too far and bring up his marriage. The clip everyone shares starts right there.', 'Kamu kebablasan sampai membawa-bawa pernikahannya. Klip yang menyebar dimulai tepat dari situ.'), change: heat(10, 'Outrage'), size: { haters: 2 } } } }),
      ch(tx('Come up here, then', 'Sini, naik ke panggung!'), tx('You hand him the mic, and he can\'t think of a word. People clap, and he goes quietly back to his seat.', 'Kamu memberinya mic, dan dia mendadak kehabisan kata-kata. Penonton bertepuk tangan, lalu dia kembali duduk diam-diam.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-scout', mood: 'opportunity', title: tx('A Scout Is Watching', 'Ada Pencari Bakat'), cast: tx('Someone in a blazer, taking notes', 'Orang berblazer yang sedang mencatat'), expression: 'Delighted',
    story: tx('You\'re about to go on when the host whispers that a festival scout is in the room.', 'Kamu baru mau naik panggung saat pembawa acara berbisik: ada pencari bakat festival di ruangan ini.'),
    choices: [
      ch(tx('Try your new jokes', 'Coba materi baru'), tx('Your hands shake through every new joke. The scout laughs once and writes something down.', 'Tanganmu gemetar sepanjang materi baru. Pencari bakatnya tertawa sekali, lalu menulis sesuatu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Nobody laughs at the new jokes. The scout puts the cap back on the pen.', 'Materi barumu tidak ditertawakan siapa pun. Pencari bakatnya menutup pulpennya.'), size: { haters: 1 } }, unique: { outcome: tx('The scout laughs hard enough to drop the pen and books you for a paid showcase.', 'Pencari bakatnya tertawa sampai pulpennya jatuh, lalu mengundangmu tampil di showcase berbayar.'), change: { money: 120 }, size: { fans: 3 } } } }),
      ch(tx('Do your usual jokes', 'Bawakan materi andalan'), tx('The jokes land exactly where they always land. The scout gives you a very small nod.', 'Penonton tertawa di bagian yang sama seperti biasanya. Pencari bakatnya mengangguk, sedikit sekali.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-stolen', mood: 'trouble', trouble: 'Legal', title: tx('Someone Stole Your Joke', 'Materimu Dicuri'), cast: tx('The comic before you, telling your joke', 'Komika sebelum kamu, sedang membawakan materimu'), expression: 'Shocked',
    story: tx('The comedian before you is telling your joke, word for word. It\'s getting a bigger laugh than it ever gets for you.', 'Komika sebelum kamu membawakan leluconmu, sama persis kata demi kata. Yang tertawa malah lebih banyak daripada waktu kamu yang membawakannya.'),
    choices: [
      ch(tx('Accuse them online', 'Bongkar di Flaunt'), tx('You post that the joke is yours. Half the comments pick a side, and the other half want proof.', 'Kamu memposting bahwa lelucon itu buatanmu. Separuh komentar sudah saling serang, separuhnya lagi minta bukti.'), { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch(tx('Write a better joke', 'Tulis lelucon lebih bagus'), tx('You open with "you already heard my first joke". It gets a bigger laugh than the thief did.', 'Kamu membuka penampilanmu dengan "lelucon pertama saya tadi sudah kalian dengar". Tawanya lebih keras daripada tawa untuk si pencuri.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-mic', mood: 'comedy', title: tx('Your Mic Stopped Working', 'Mic-mu Mati'), cast: tx('One very old microphone', 'Satu mic yang sudah tua sekali'), expression: 'Upset',
    story: tx('Your mic dies one second before the punchline. Forty people lean forward.', 'Mic-mu mati sedetik sebelum bagian terlucu. Empat puluh penonton mencondongkan badan ke arahmu.'),
    choices: [
      ch(tx('Act it out silently', 'Peragakan tanpa suara'), tx('You act out the ending without a word. People say it\'s funnier than your voice.', 'Kamu memperagakan bagian lucunya tanpa sepatah kata pun. Kata penonton, malah lebih lucu daripada kalau kamu bicara.'), { size: { fans: 2 } }),
      ch(tx('Shout the punchline', 'Teriakkan bagian lucunya'), tx('The whole room laughs. So does the dentist upstairs.', 'Seisi ruangan tertawa. Dokter gigi di lantai atas juga ikut tertawa.'), {}),
    ],
  }),
];

const NET_CAFE: GameEvent[] = [
  job('internet-cafe', {
    id: 'netcafe-lan', mood: 'opportunity', title: tx('Gaming Tournament Night', 'Malam Turnamen Game'), cast: tx('Thirty players and too many energy drinks', 'Tiga puluh pemain dan minuman energi yang kebanyakan'), expression: 'Happy',
    story: tx('You\'re hosting tournament night at the internet café. The prize is a $20 gift card, and two of the thirty players brought coaches.', 'Kamu memandu malam turnamen di warnet. Hadiahnya cuma voucher $20, tapi dua dari tiga puluh pemainnya membawa pelatih.'),
    choices: [
      ch(tx('Stream the finals', 'Siarkan finalnya'), tx('You call the final like it\'s a world cup. You lose your voice and gain some fans.', 'Kamu mengomentari finalnya seperti final piala dunia. Suaramu habis, fans-mu bertambah.'), { size: { fans: 2 } }),
      ch(tx('Play in it yourself', 'Ikut main juga'), tx('You lose in the first round to a twelve-year-old. They pat you on the back, on camera.', 'Kamu kalah di babak pertama dari anak umur dua belas tahun. Dia menepuk-nepuk punggungmu di depan kamera.'), { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-rage', mood: 'trouble', trouble: 'Outrage', title: tx('A Customer Threw a Keyboard', 'Pelanggan Melempar Keyboard'), cast: tx('A regular who just lost a ranked match', 'Pelanggan tetap yang baru kalah main ranked'), expression: 'Shocked',
    story: tx('A regular loses his match and throws his keyboard across the café. You have it on video, and you\'re still finding keys.', 'Seorang pelanggan tetap kalah main dan melempar keyboard-nya ke seberang warnet. Kamu sempat merekamnya. Tombolnya masih berceceran di mana-mana.'),
    choices: [
      ch(tx('Post the clip', 'Unggah videonya'), tx('The top comment is "the spacebar had a family 😭". The regular sees the video too, and he isn\'t laughing.', 'Komentar teratas: "spasi juga punya keluarga woi 😭". Pelanggan itu ikut menonton videonya, dan dia tidak tertawa.'), { change: heat(5, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch(tx('Sweep up the keys', 'Sapu tombol yang berceceran'), tx('He watches you sweep for a minute. Then he gets down on the floor and looks for the F key.', 'Pelanggan itu memperhatikanmu menyapu selama semenit. Lalu dia ikut jongkok, mencari tombol F.'), {}),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-pro', mood: 'opportunity', title: tx('A Pro on PC 7', 'Pro Player di PC 7'), cast: tx('A pro player on a losing streak', 'Pro player yang kalah terus'), expression: 'Upset',
    story: tx('A pro player is practicing at your café. He\'s lost six games in a row and blames the mouse. The mouse is fine.', 'Seorang pro player sedang berlatih di warnetmu. Dia kalah enam kali berturut-turut dan menyalahkan mouse-nya. Mouse-nya baik-baik saja.'),
    choices: [
      ch(tx('It\'s not the mouse', 'Yang salah bukan mouse-nya'), tx('You tell him he leaves cover too early. He tries it your way, wins, and follows you without a word.', 'Kamu bilang dia terlalu cepat keluar dari persembunyian. Dia mencoba saranmu, menang, lalu mengikuti akunmu tanpa berkata apa-apa.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You tell him he leaves cover too early. It turns out he\'s live, and his viewers all make fun of you.', 'Kamu bilang dia terlalu cepat keluar dari persembunyian. Ternyata dia sedang live, dan penontonnya ramai-ramai mengejekmu.'), size: { haters: 2 } } } }),
      ch(tx('Give him another mouse', 'Ganti mouse-nya'), tx('You hand him the exact same mouse and call it the tournament model. He wins four in a row.', 'Kamu memberinya mouse yang sama persis, tapi kamu bilang itu edisi turnamen. Dia menang empat kali berturut-turut.'), { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-outage', mood: 'trouble', trouble: 'Burnout', title: tx('The Wi-Fi Goes Down', 'Wi-Fi Mati'), cast: tx('Twenty-two angry regulars', 'Dua puluh dua pelanggan yang marah'), expression: 'Shocked',
    story: tx('The Wi-Fi dies in the middle of a tournament. Twenty-two players turn their chairs to face you.', 'Wi-Fi mati di tengah turnamen. Dua puluh dua pemain memutar kursi ke arahmu.'),
    choices: [
      ch(tx('Fix it while live', 'Perbaiki sambil live'), tx('You count down the router restart like a rocket launch. It works, and the players hug.', 'Kamu me-restart router sambil menghitung mundur seperti peluncuran roket. Berhasil, dan para pemain berpelukan.'), { change: heat(4, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Give out free snacks', 'Bagikan camilan gratis'), tx('You pay for the snacks. They buy you nine minutes of peace, and then the Wi-Fi comes back.', 'Kamu yang membayar camilannya. Semua tenang selama sembilan menit, lalu Wi-Fi menyala lagi.'), { change: { money: -25 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-cheater', mood: 'trouble', trouble: 'Legal', title: tx('A Cheater', 'Ada yang Curang'), cast: tx('A kid with suspicious software', 'Anak dengan program yang mencurigakan'), expression: 'Smug',
    story: tx('You catch a player cheating in the tournament. "Half the prize if you didn\'t see this," he says.', 'Kamu memergoki seorang peserta turnamen bermain curang. "Pura-pura tidak lihat saja, nanti hadiahnya kita bagi dua," katanya.'),
    choices: [
      ch(tx('Report him', 'Laporkan dia'), tx('He\'s out of the tournament. The organizers thank you on stream and say your name almost right.', 'Anak itu didiskualifikasi. Panitia berterima kasih kepadamu di siaran mereka, dan namamu disebut hampir benar.'), { size: { fans: 1 } }),
      ch(tx('Take half the prize', 'Ambil setengah hadiahnya'), tx('You look at the ceiling for the rest of the match. He wins, and you get your half.', 'Kamu menatap langit-langit sampai pertandingan selesai. Anak itu menang, dan kamu dapat setengah hadiahnya.'), { change: { money: 60, ...heat(8, 'Legal') }, rolled: { bad: { outcome: tx('You pocket the money. The tournament stream has a second camera, and it was on you the whole time.', 'Kamu mengantongi uangnya. Ternyata siaran turnamennya punya kamera kedua, dan dari tadi kamera itu merekammu.'), change: heat(14, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-retro', mood: 'comedy', title: tx('An Old Arcade Machine', 'Mesin Dingdong Tua'), cast: tx('An arcade machine older than you', 'Mesin dingdong yang lebih tua dari kamu'), expression: 'Happy',
    story: tx('The café owner drags an old arcade machine out of the storage room. It still works, but it doesn\'t give change.', 'Pemilik warnet menyeret mesin dingdong tua dari gudang. Mesinnya masih menyala, cuma tidak mau memberi kembalian.'),
    choices: [
      ch(tx('Try for a record', 'Coba pecahkan rekor'), tx('You beat the café record. The owner writes your name at the top of the scoreboard, in marker.', 'Kamu memecahkan rekor warnet. Pemiliknya menulis namamu di urutan teratas papan skor, dengan spidol.'), { size: { fans: 1 } }),
      ch(tx('Film it eating coins', 'Rekam mesinnya menelan koin'), tx('The video takes off. People now cross town just to feed the machine.', 'Videonya ramai ditonton. Sekarang orang datang dari ujung kota cuma untuk memberi makan mesin itu.'), { size: { fans: 2 } }),
    ],
  }),
];

const STREET_FOOD: GameEvent[] = [
  job('street-food-stall', {
    id: 'streetfood-rain', mood: 'trouble', trouble: 'Burnout', title: tx('Rain All Day', 'Hujan Seharian'), cast: tx('The sky, not letting up', 'Langit yang belum mau berhenti'), expression: 'Upset',
    story: tx('It\'s rained on your food stall all day. You\'ve had two customers, and one of them only wanted directions.', 'Lapak makananmu diguyur hujan seharian. Cuma dua orang yang mampir, dan yang satu ternyata cuma mau bertanya jalan.'),
    choices: [
      ch(tx('Film the rain', 'Rekam hujannya'), tx('You post one quiet minute of rain and steaming soup. People play it on repeat to fall asleep.', 'Kamu mengunggah semenit suara hujan dan sup yang mengepul. Orang-orang memutarnya berulang-ulang supaya bisa tidur.'), { size: { fans: 1 } }),
      ch(tx('Close early', 'Tutup lebih awal'), tx('You give up on the afternoon\'s sales and lock the stall. The sun comes out.', 'Kamu merelakan jualan sore dan mengunci lapak. Matahari langsung muncul.'), { hiddenCost: true, change: { money: -20 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-recipe', mood: 'opportunity', title: tx('Grandma Knows Better', 'Nenek Lebih Tahu'), cast: tx('A grandmother watching your hands', 'Nenek yang memperhatikan caramu memasak'), expression: 'Smug',
    story: tx('An old woman has watched you cook for ten minutes. "All wrong," she says, and rolls up her sleeves.', 'Seorang nenek sudah sepuluh menit memperhatikanmu memasak. "Salah semua," katanya, lalu menggulung lengan bajunya.'),
    choices: [
      ch(tx('Let her cook', 'Biarkan Nenek yang memasak'), tx('She runs your stall for two hours, and the line doubles. Your customers ask if she\'s hiring.', 'Beliau mengambil alih lapakmu selama dua jam, dan antreannya jadi dua kali lipat. Pelangganmu bertanya apa beliau buka lowongan.'), { size: { fans: 2 } }),
      ch(tx('I\'ve got this, ma\'am', 'Saya bisa sendiri, Nek'), tx('She buys two portions and eats both in front of you, shaking her head the whole time.', 'Beliau membeli dua porsi dan menghabiskan dua-duanya di depanmu, sambil geleng-geleng kepala terus.'), { change: { money: 10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-critic', mood: 'trouble', trouble: 'Outrage', title: tx('The Critic Orders', 'Kritikus Makanan Datang'), cast: tx('A food critic who types while chewing', 'Kritikus yang mengetik sambil mengunyah'), expression: 'Smug',
    story: tx('A food critic orders at your stall. She takes one bite and starts typing. She hasn\'t stopped.', 'Seorang kritikus makanan memesan di lapakmu. Baru satu gigitan, dia langsung mengetik, dan sampai sekarang belum berhenti.'),
    choices: [
      ch(tx('How is it?', 'Bagaimana, enak?'), tx('She answers on camera for nine minutes. Half the comments agree with her, and the other half are hungry.', 'Dia menjawab di depan kamera selama sembilan menit. Separuh komentar setuju dengannya, separuhnya lagi jadi lapar.'), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx('"You\'ll see," she says. Her review says that eating at your stall "takes courage".', '"Nanti baca saja ulasannya," katanya. Di ulasannya tertulis bahwa makan di lapakmu "butuh nyali".'), change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: tx('"Best in the city," she says, and she prints it. By evening your line goes around the corner.', '"Terenak di kota ini," katanya, dan di ulasannya juga tertulis begitu. Sorenya, antreanmu sampai ke tikungan.'), change: { money: 80 }, size: { fans: 3 } } } }),
      ch(tx('Give her free dessert', 'Beri pencuci mulut gratis'), tx('She finishes the dessert. Her review gives it one line: "I was offered free food."', 'Dia menghabiskan pencuci mulutnya. Di ulasannya, soal itu cuma ada satu kalimat: "Saya ditawari makanan gratis."'), { hiddenCost: true, change: { money: -10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-tourists', mood: 'opportunity', title: tx('A Busload of Tourists', 'Turis Satu Bus'), cast: tx('Forty tourists and one flag', 'Empat puluh turis dan satu bendera'), expression: 'Delighted',
    story: tx('A tour bus stops at your food stall. Forty tourists get off, and all of them are hungry right now.', 'Sebuah bus wisata berhenti di depan lapakmu. Empat puluh turis turun, dan semuanya sudah kelaparan.'),
    choices: [
      ch(tx('Serve everyone', 'Layani semuanya'), tx('You sell everything, including the plate that was only for display. Forty tourists post about your stall.', 'Semua jualanmu ludes, termasuk piring yang cuma untuk pajangan. Empat puluh turis memposting lapakmu.'), { change: { money: 70 }, size: { fans: 2 } }),
      ch(tx('Do tricks while cooking', 'Masak sambil atraksi'), tx('You flip a pancake behind your back, and forty phones go up. The guide adds you to the tour.', 'Kamu melempar panekuk lewat belakang punggung, dan empat puluh HP langsung terangkat. Pemandunya memasukkan lapakmu ke rute tur.'), { size: { fans: 2 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-inspector', mood: 'trouble', trouble: 'Legal', title: tx('The Health Inspector', 'Petugas Kesehatan'), cast: tx('A health inspector with a clipboard', 'Petugas dinas kesehatan dengan papan jalan'), expression: 'Shocked',
    story: tx('A health inspector makes a surprise visit to your stall. Your fridge thermometer picked today to break.', 'Petugas dinas kesehatan datang mendadak ke lapakmu. Termometer kulkasmu rusak, dan rusaknya harus hari ini.'),
    choices: [
      ch(tx('Show her everything', 'Tunjukkan semuanya'), tx('You show her everything, broken thermometer included. You get a small fine, and your stall passes.', 'Kamu menunjukkan semuanya, termasuk termometer yang rusak. Kamu kena denda kecil, tapi lapakmu lolos pemeriksaan.'), { hiddenCost: true, change: { money: -30 } }),
      ch(tx('Offer her free food', 'Tawari makanan gratis'), tx('She says no and writes "offered food" on her form. You can read it upside down.', 'Petugasnya menolak, lalu mencatat sesuatu. Dari seberang meja pun terbaca: "menawarkan makanan".'), { change: heat(8, 'Legal'), rolled: { bad: { outcome: tx('She calls it a bribe. There\'s a bright yellow warning on your stall now, at eye level.', 'Kata petugasnya, itu suap. Sekarang di lapakmu ada surat peringatan kuning terang, tepat setinggi mata pembeli.'), change: heat(12, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-gull', mood: 'comedy', title: tx('A Seagull Steals Food', 'Camar Mencuri Makanan'), cast: tx('One seagull with no fear', 'Seekor camar yang tidak takut apa-apa'), expression: 'Shocked',
    story: tx('A seagull lands on your counter, looks you in the eye, and leaves with a whole wrap.', 'Seekor camar mendarat di meja lapakmu, menatap matamu, lalu terbang membawa satu kebab utuh.'),
    choices: [
      ch(tx('Film the seagull', 'Rekam camarnya'), tx('By evening the seagull has its own fan page. It\'s growing faster than yours.', 'Sorenya, camar itu sudah punya akun fans sendiri. Followers-nya bertambah lebih cepat daripada punyamu.'), { size: { fans: 2 } }),
      ch(tx('Give that back!', 'Hei, kembalikan kebabnya!'), tx('You chase it down the street. It lands on a lamppost and eats the wrap slowly.', 'Kamu mengejar camar itu sepanjang jalan. Dia hinggap di tiang lampu dan memakan kebabnya pelan-pelan.'), {}),
    ],
  }),
];

const GYM: GameEvent[] = [
  job('gym-front-desk', {
    id: 'gym-transformation', mood: 'opportunity', title: tx('A Member\'s Big Change', 'Perubahan Besar Seorang Member'), cast: tx('A member with an old photo', 'Member dengan foto lama'), expression: 'Delighted',
    story: tx('A year ago, this member of your gym couldn\'t climb the stairs. Now she runs up them, and she wants you to tell her story.', 'Setahun lalu, member gym-mu ini tidak kuat naik tangga. Sekarang dia naik sambil berlari, dan dia ingin kamu membagikan ceritanya.'),
    choices: [
      ch(tx('Make the video', 'Buatkan videonya'), tx('You film her running up the stairs. By the weekend, the gym has nineteen new members and an empty elevator.', 'Kamu merekamnya berlari naik tangga. Belum sampai akhir pekan, gym-mu dapat sembilan belas member baru, dan tidak ada lagi yang naik lift.'), { size: { fans: 2 } }),
      ch(tx('Suggest keeping it private', 'Sarankan jangan diposting'), tx('You tell her what comments can be like. She puts the old photo back in her bag and hugs you.', 'Kamu menceritakan betapa jahatnya komentar orang nanti. Dia memasukkan lagi foto lamanya ke tas, lalu memelukmu.'), { change: { heat: -2 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-influencer-clash', mood: 'trouble', trouble: 'Obsession', title: tx('Two Creators, One Rack', 'Rebutan Rak Squat'), cast: tx('Two gym creators and one squat rack', 'Dua kreator gym dan satu rak squat'), expression: 'Shocked',
    story: tx('Two creators at your gym both need the squat rack for a video. They\'ve argued for an hour, and nobody has squatted.', 'Dua kreator di gym-mu sama-sama butuh rak squat untuk video. Sudah sejam mereka ribut, dan belum ada satu pun yang squat.'),
    choices: [
      ch(tx('Make a filming schedule', 'Buatkan jadwal rekaman'), tx('You give them ten minutes each, and it works. One of them posts an eleven-minute complaint.', 'Kamu memberi mereka jatah sepuluh menit masing-masing, dan berhasil. Salah satunya mengunggah video keluhan sepanjang sebelas menit.'), { size: { fans: 1, haters: 1 } }),
      ch(tx('Film the argument', 'Rekam keributannya'), tx('Your video spreads. The two creators make up, and now they both hate you.', 'Videomu menyebar. Kedua kreator itu akhirnya berbaikan, dan sekarang mereka kompak membencimu.'), { change: heat(5, 'Obsession'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-mirror-filmer', mood: 'trouble', trouble: 'Obsession', title: tx('Filming in the Locker Room', 'Merekam di Ruang Ganti'), cast: tx('A man with a phone and no shame', 'Pria dengan HP dan tanpa rasa malu'), expression: 'Upset',
    story: tx('A man is filming in the locker room. Three members come to you about it, one still in a towel.', 'Ada pria yang merekam di ruang ganti. Tiga member melapor kepadamu, salah satunya masih berbalut handuk.'),
    choices: [
      ch(tx('Ban him', 'Keluarkan dia'), tx('You make him delete the video and cut up his card. He storms out, and the members clap.', 'Kamu menyuruhnya menghapus video itu, lalu menggunting kartu member-nya. Dia pergi sambil marah-marah, dan para member bertepuk tangan.'), { size: { fans: 1, haters: 1 } }),
      ch(tx('Pretend to be busy', 'Pura-pura sibuk'), tx('You wipe down a very clean bench. A member posts about it, with your full name.', 'Kamu mengelap bangku yang sudah bersih sekali. Seorang member memposting kejadian itu, lengkap dengan namamu, tanpa salah ketik.'), { change: heat(6, 'Obsession'), size: { haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-6am', mood: 'comedy', title: tx('The 6 a.m. Regular', 'Langganan Jam 6 Pagi'), cast: tx('Gary, 71, there before the lights are on', 'Pak Gary, 71, sudah datang sebelum lampu menyala'), expression: 'Delighted',
    story: tx('Gary, 71, is at your gym every morning at 6. Today he asks, very quietly, if he could be in a video.', 'Pak Gary, 71, datang ke gym-mu setiap jam 6 pagi. Hari ini beliau bertanya, pelan sekali, apa beliau boleh ikut masuk video.'),
    choices: [
      ch(tx('Make him the star', 'Jadikan Pak Gary bintangnya'), tx('Everyone in the comments wants Gary\'s routine. He reads every comment out loud at the front desk.', 'Semua orang di komentar menanyakan rutinitas Pak Gary. Beliau membacakan setiap komentar keras-keras di meja resepsionis.'), { size: { fans: 2 } }),
      ch(tx('Maybe next time, Gary', 'Lain kali ya, Pak'), tx('"No rush," says Gary. The next morning he brings you a protein bar.', '"Santai saja," kata Pak Gary. Besok paginya beliau membawakanmu protein bar.'), {}),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-guru', mood: 'trouble', trouble: 'Legal', title: tx('The Shake Salesman', 'Penjual Shake'), cast: tx('A man with a cooler full of unlabeled bottles', 'Pria dengan kotak es penuh botol tanpa label'), expression: 'Smug',
    story: tx('A man is selling shakes in your gym out of unlabeled bottles. He offers you 10% of the money to keep quiet.', 'Ada pria yang berjualan shake di gym-mu, botolnya tanpa label semua. Dia menawarimu 10% hasilnya asal kamu tutup mulut.'),
    choices: [
      ch(tx('Out. Take the cooler', 'Keluar, bawa kotak esmu'), tx('You walk him to the door with his cooler. A member films it, and two more hold the door.', 'Kamu mengantarnya sampai ke pintu, lengkap dengan kotak esnya. Seorang member merekam, dan dua lainnya membukakan pintu.'), { size: { fans: 1 } }),
      ch(tx('Take the 10%', 'Terima 10%-nya'), tx('You take the cash and don\'t ask what\'s in the bottles. Sooner or later, someone will.', 'Kamu menerima uangnya dan tidak bertanya apa isi botolnya. Cepat atau lambat, pasti ada orang lain yang bertanya.'), { change: { money: 50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-burnout', mood: 'trouble', trouble: 'Burnout', title: tx('Double Shift', 'Shift Dobel'), cast: tx('Your manager, apologizing in advance', 'Manajermu, yang sudah minta maaf duluan'), expression: 'Upset',
    story: tx('The evening person is sick. Your manager asks if you can stay for a second shift and is already holding out the mop.', 'Petugas malam ini sakit. Manajermu bertanya apa kamu bisa lanjut satu shift lagi, tapi kain pelnya sudah disodorkan kepadamu.'),
    choices: [
      ch(tx('Work the extra shift', 'Ambil shift tambahan'), tx('You get extra pay. You also clean the same treadmill twice, and say hello to it both times.', 'Kamu dapat bayaran tambahan. Saking lelahnya, kamu mengelap treadmill yang sama dua kali, dan menyapanya dua kali juga.'), { change: { money: 30, ...heat(5, 'Burnout') } }),
      ch(tx('My shift is over', 'Shift-ku sudah selesai'), tx('You fall asleep on the couch at 8 p.m. with one shoe on.', 'Jam 8 malam kamu sudah ketiduran di sofa, dan sepatumu baru dilepas sebelah.'), { change: { heat: -2 } }),
    ],
  }),
];

export const JOB_EVENTS: GameEvent[] = [...STORE, ...WAITER, ...FACTORY, ...BOUTIQUE, ...PHOTOSHOOT, ...LOOKBOOK, ...CHARITY, ...FESTIVAL, ...FLYER, ...CASINO, ...OPEN_MIC, ...NET_CAFE, ...STREET_FOOD, ...GYM];
