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
    id: 'store-slushie', mood: 'comedy', title: tx('The Slushie Machine Won\'t Stop', 'Mesin Es yang Nggak Mau Berhenti'), cast: tx('A slushie machine with a will of its own', 'Mesin es serut yang punya kemauan sendiri'), expression: 'Shocked',
    story: tx('The slushie machine starts pouring by itself. Blue raspberry, all over the floor. A customer already has their phone out.', 'Mesin es serut mendadak ngucur sendiri. Rasa blueberry, ke seluruh lantai. Ada pelanggan yang sudah mengeluarkan HP.'),
    choices: [
      ch(tx('Film it yourself', 'Rekam sendiri'), tx('You post it as "pov: minimum wage" and it takes off. Top comment: "the way you just STOOD there 😭"', 'Kamu posting dengan judul "pov: gaji UMR" dan langsung rame. Komentar teratas: "lo malah BERDIRI DOANG 😭"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Your manager sees it before anyone else does. You mop until closing and lose the shift\'s pay.', 'Manajermu yang pertama kali lihat. Kamu ngepel sampai tutup, dan bayaran shift ini hangus.'), change: { money: -35 }, size: { fans: 1 } } } }),
      ch(tx('Mop it up quietly', 'Pel diam-diam'), tx('It takes an hour. Your white sneakers are now blue sneakers.', 'Butuh satu jam. Sepatu putihmu sekarang jadi sepatu biru.'), {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-famous-customer', mood: 'opportunity', title: tx('@nova.void Buys Gum', '@nova.void Beli Permen Karet'), cast: tx('@nova.void, sunglasses at 11 p.m.', '@nova.void, pakai kacamata hitam jam 11 malam'), expression: 'Shocked',
    story: tx('@nova.void walks in wearing sunglasses at 11 p.m. and puts one pack of gum on the counter. Nobody else has noticed.', '@nova.void masuk pakai kacamata hitam jam 11 malam, lalu menaruh satu bungkus permen karet di kasir. Belum ada yang sadar.'),
    choices: [
      ch(tx('Ask for a selfie', 'Minta selfie'), tx('"Sure, quick." It\'s blurry and it does numbers anyway. "HOW is this your shift 😭"', '"Boleh, cepet ya." Fotonya blur, tapi tetap rame. "shift lo kok gini amat hokinya 😭"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('"Not tonight." An hour later she posts "can i buy gum in peace". Her fans work out which store.', '"Jangan malam ini, ya." Sejam kemudian dia posting "beli permen karet doang nggak bisa tenang". Fans-nya langsung tahu tokonya.'), size: { haters: 2 } } } }),
      ch(tx('Ring up the gum', 'Layani seperti biasa'), tx('She waits for you to ask. You don\'t. She follows you from the parking lot.', 'Dia nungguin kamu minta foto. Kamu nggak minta. Dari parkiran, dia follow kamu.'), { size: { fans: 1 } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-3am-philosopher', mood: 'comedy', title: tx('The 3 a.m. Philosopher', 'Filsuf Jam 3 Pagi'), cast: tx('A man holding one banana', 'Bapak-bapak dengan satu pisang'), expression: 'Smug',
    story: tx('A man buying a single banana leans on the counter. "Your followers. If you put the phone down, do they still exist?" He has nowhere to be.', 'Seorang bapak beli satu pisang, lalu bersandar di kasir. "Followers kamu itu, kalau HP-nya ditaruh, mereka masih ada nggak?" Kelihatannya dia nggak buru-buru.'),
    choices: [
      ch(tx('Record the debate', 'Rekam debatnya'), tx('You lose, badly, to a man waving a banana. "banana guy for president"', 'Kamu kalah telak dari bapak yang debat sambil ngacungin pisang. "bapak pisang for presiden"'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Ring up the banana', 'Scan pisangnya'), tx('He pays in coins and says, "Think about it." You do, until the end of your shift.', 'Dia bayar pakai receh. "Coba dipikirin, ya." Kamu beneran mikirin, sampai shift selesai.'), {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-fan-shoplifter', mood: 'trouble', trouble: 'Obsession', title: tx('Your Fan Is Shoplifting', 'Fans-mu Mengutil'), cast: tx('A teen in a homemade shirt with your face on it', 'Remaja dengan kaus sablonan bergambar wajahmu'), expression: 'Upset',
    story: tx('A teen stuffing chips into a hoodie freezes. "wait. WAIT. you\'re {player.handle}??" Under the hoodie is a homemade shirt with your face on it.', 'Seorang remaja lagi masukin keripik ke hoodie, lalu membeku. "bentar. BENTAR. lo {player.handle} kan??" Di balik hoodie-nya ada kaus sablonan bergambar wajahmu.'),
    choices: [
      ch(tx('Report it', 'Laporkan'), tx('You do your job. By evening their group chat has renamed you "the snitch".', 'Kamu kerjain tugasmu. Sorenya, di grup chat mereka, namamu sudah jadi "si cepu".'), { size: { haters: 1 } }),
      ch(tx('Let them go', 'Biarkan pergi'), tx('They post "my fave is SO nice irl". You pay for the chips.', 'Dia posting "idola gue aslinya baik BANGET". Keripiknya kamu yang bayar.'), { change: { money: -20 }, size: { fans: 1 }, rolled: { bad: { outcome: tx('Your manager checks the cameras and drops the clip in the staff chat: "Thoughts?" Somebody leaks it.', 'Manajermu cek CCTV, lalu kirim videonya ke grup karyawan: "Ada yang mau jelasin?" Entah siapa yang bocorin.'), change: { money: -35, ...heat(6, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-scratch-card', mood: 'opportunity', title: tx('Somebody\'s Winning Ticket', 'Kupon Menang Punya Orang'), cast: tx('A scratch card, already scratched', 'Kupon gosok yang sudah digosok'), expression: 'Delighted',
    story: tx('A customer left a scratch card on the counter. You look. It\'s a winner: not enough to quit, enough to notice.', 'Ada kupon gosok ketinggalan di kasir. Kamu lihat. Menang. Nggak cukup buat resign, tapi lumayan.'),
    choices: [
      ch(tx('Run after them', 'Kejar orangnya'), tx('You catch them at the bus stop. They tip you, and a stranger films it. "ok my faith in people is back"', 'Kekejar di halte. Kamu dikasih tip, dan ada yang merekam. "ternyata masih ada orang baik"'), { change: { money: 15 }, size: { fans: 1 } }),
      ch(tx('Keep it', 'Simpan sendiri'), tx('Easy money. You avoid eye contact with every customer for a week.', 'Uang gampang. Seminggu ini kamu nggak berani tatap mata pelanggan.'), { change: { money: 60 }, rolled: { bad: { outcome: tx('The customer comes back with a cousin who studies law. You hand it over, plus an apology and bus fare.', 'Orangnya balik bawa sepupu anak hukum. Kuponnya kamu kembalikan, plus minta maaf dan ongkos pulang.'), change: { money: -10, ...heat(4, 'Legal') } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-tiktok-manager', mood: 'comedy', title: tx('Darren Wants to Go Viral', 'Pak Darren Mau Viral'), cast: tx('Darren, your manager, 52', 'Pak Darren, manajermu, 52 tahun'), expression: 'Upset',
    story: tx('Darren wants the store "on the Flaunts", with you dancing by the hot dog roller. He has printed out the choreography.', 'Pak Darren mau toko ini "masuk Flaunt-Flaunt itu", dengan kamu joget di depan mesin sosis. Koreografinya sudah dia print.'),
    choices: [
      ch(tx('Do the dance', 'Joget'), tx('You\'re stiff, Darren isn\'t, and it spreads. "darren in the back is giving EVERYTHING 💀"', 'Kamu kaku, Pak Darren enggak, dan videonya nyebar. "bapak yang di belakang TOTALITAS bgt 💀"'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Politely refuse', 'Tolak baik-baik'), tx('Darren does it alone. He asks you to film, then to film it again.', 'Pak Darren joget sendiri. Kamu disuruh ngerekam, terus disuruh ngulang.'), {}),
    ],
  }),
];

// ── Waiting tables ($40, anyone) ─────────────────────────────
const WAITER: GameEvent[] = [
  job('waiting-tables', {
    id: 'strange-customer', mood: 'comedy', title: tx('The Guy in the Cape', 'Pria Berjubah'), cast: tx('A customer in a full-length cape', 'Pelanggan dengan jubah sampai lantai'), expression: 'Shocked',
    story: tx('A customer in a cape sits down and orders "the usual". You\'ve never seen him before. "You know what I mean," he says. You don\'t.', 'Pelanggan berjubah duduk dan pesan "yang biasa". Kamu belum pernah lihat dia. "Kamu tahu lah maksud saya." Kamu nggak tahu.'),
    choices: [
      ch(tx('Get the manager', 'Panggil manajer'), tx('Your manager nods and brings him a plain omelet. So there is a usual. No tip.', 'Manajermu mengangguk, lalu membawakan telur dadar polos. Ternyata memang ada "yang biasa". Tip-nya nol.'), {}),
      ch(tx('Film him for content', 'Rekam buat konten'), tx('"cape guy is HIM". Cape guy sees it and asks you, in writing, to take it down.', '"abang jubah KEREN PARAH". Abang jubahnya lihat, lalu minta videonya dihapus. Secara tertulis.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('Cape guy has 400K followers and a lawyer. He posts your face: "this is who serves you".', 'Ternyata dia punya 400 ribu followers dan pengacara. Dia posting wajahmu: "ini orang yang melayani kalian".'), change: heat(10, 'Legal'), size: { fans: -2, haters: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-proposal', mood: 'opportunity', title: tx('A Proposal at Table Six', 'Lamaran di Meja Enam'), cast: tx('A nervous man and a ring inside a soufflé', 'Pria gugup dan cincin di dalam soufflé'), expression: 'Happy',
    story: tx('Table six is about to propose. The ring is in the soufflé. The soufflé is sinking, and so is his face.', 'Meja enam mau melamar. Cincinnya di dalam soufflé. Soufflé-nya mulai kempes, muka orangnya juga.'),
    choices: [
      ch(tx('Save the soufflé', 'Selamatkan soufflé-nya'), tx('You get it there in one piece. She says yes, he tips you twice, and they tag you.', 'Sampai di meja dengan selamat. Dia bilang iya, tip-nya dobel, dan mereka nge-tag kamu.'), { change: { money: 30 }, size: { fans: 1 } }),
      ch(tx('Film the moment', 'Rekam momennya'), tx('Beautiful footage of a man hearing "can we talk outside?" "NOT IN FRONT OF THE SOUFFLÉ 💀"', 'Rekaman indah seorang pria yang dijawab "kita ngomong di luar, yuk?" "KASIAN SOUFFLÉ-NYA 💀"'), { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('She says no. They ask you to delete it and you don\'t. "filming a man\'s worst day is crazy"', 'Dia ditolak. Mereka minta videonya dihapus, kamu nggak mau. "ngonten dari hari terburuk orang, gila sih"'), change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: tx('She says yes, then asks if you do weddings. You do now. It\'s paid.', 'Dia bilang iya, lalu tanya kamu terima job nikahan nggak. Mulai sekarang terima. Dibayar.'), change: { money: 80 }, size: { fans: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-exposure', mood: 'trouble', trouble: 'Outrage', title: tx('"I\'ll Pay in Exposure"', '"Aku Bayar Pakai Promosi, Ya"'), cast: tx('A creator with 2,000 followers and a ring light', 'Kreator dengan 2.000 followers dan ring light'), expression: 'Upset',
    story: tx('A creator finishes three courses and slides the bill back. "I could give you a shout-out instead?" He has 2,000 followers.', 'Seorang kreator habis makan tiga menu, lalu mendorong balik tagihannya. "Gimana kalau aku shout-out aja?" Followers-nya 2.000.'),
    choices: [
      ch(tx('Make him pay', 'Suruh bayar'), tx('He pays in coins and posts a rant about "hostile service". Eleven people agree with him.', 'Dia bayar pakai koin, lalu posting soal "pelayanan yang nggak ramah". Ada sebelas orang yang setuju.'), { size: { haters: 1 } }),
      ch(tx('Post the receipt', 'Posting struknya'), tx('"PAY YOUR BILL KING" wins the day. His friends find your page by dinner.', '"BAYAR DULU BOS" jadi komentar paling rame. Menjelang malam, teman-temannya sudah nemu akunmu.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-critic', mood: 'trouble', trouble: 'Burnout', title: tx('The Food Critic', 'Kritikus Makanan'), cast: tx('A critic who only orders beige food', 'Kritikus yang cuma pesan makanan warna krem'), expression: 'Shocked',
    story: tx('A famous critic is at table two. "No pressure," your manager whispers, holding your sleeve very tightly.', 'Kritikus terkenal duduk di meja dua. "Santai aja," bisik manajermu, sambil mencengkeram lengan bajumu.'),
    choices: [
      ch(tx('Give it everything', 'Kerahkan semuanya'), tx('Flawless. The review mentions you by name. You sleep through your alarm, and the next one.', 'Tanpa cela. Namamu disebut di ulasannya. Besoknya kamu bablas dua alarm.'), { change: { money: 40, ...heat(6, 'Burnout') }, size: { fans: 1 } }),
      ch(tx('Normal service', 'Layani seperti biasa'), tx('The review says "a waiter was present". Your manager frames it.', 'Di ulasannya tertulis "ada pelayan". Manajermu membingkainya.'), {}),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-tray', mood: 'comedy', title: tx('The Tray Drop', 'Nampan Jatuh'), cast: tx('Eleven glasses, briefly airborne', 'Sebelas gelas, sempat terbang'), expression: 'Shocked',
    story: tx('You drop a full tray in a quiet restaurant. Every head turns. One small child claps.', 'Nampan penuh jatuh dari tanganmu di restoran yang hening. Semua menoleh. Seorang anak kecil tepuk tangan.'),
    choices: [
      ch(tx('Take a bow', 'Membungkuk'), tx('The room claps with the kid. Someone uploads it with opera music. "the BOW 😭"', 'Seisi ruangan ikut tepuk tangan. Ada yang upload pakai musik opera. "SEMPET-SEMPETNYA NUNDUK 😭"'), { size: { fans: 1 } }),
      ch(tx('Blame the floor', 'Salahkan lantainya'), tx('Your manager checks the floor. It\'s dry. The glasses come out of your pay.', 'Manajermu cek lantainya. Kering. Gelasnya dipotong dari gajimu.'), { change: { money: -15 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-recognised', mood: 'trouble', trouble: 'Obsession', title: tx('Table Four Knows You', 'Meja Empat Kenal Kamu'), cast: tx('Four fans and a birthday cake', 'Empat fans dan kue ulang tahun'), expression: 'Shocked',
    story: tx('Table four booked because you work here. They brought a cake with your face on it. It isn\'t anyone\'s birthday.', 'Meja empat reservasi karena kamu kerja di sini. Mereka bawa kue bergambar wajahmu. Nggak ada yang ulang tahun.'),
    choices: [
      ch(tx('Eat the cake', 'Makan kuenya'), tx('You start with the ear. They film every bite and tag the restaurant.', 'Kamu mulai dari telinga. Mereka rekam tiap gigitan, lalu nge-tag restorannya.'), { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch(tx('Keep it professional', 'Tetap profesional'), tx('They tip well and leave one star: "wouldn\'t eat own face".', 'Tip-nya gede, bintangnya satu: "nggak mau makan muka sendiri".'), { size: { fans: -1 } }),
    ],
  }),
];

// ── Factory shift ($75, 2 slots, anyone) ─────────────────────
const FACTORY: GameEvent[] = [
  job('factory', {
    id: 'factory-asmr', mood: 'opportunity', title: tx('Conveyor Belt ASMR', 'ASMR Ban Berjalan'), cast: tx('A conveyor belt that sounds amazing', 'Ban berjalan yang suaranya enak banget'), expression: 'Delighted',
    story: tx('Your machine goes click-thunk, click-thunk, and it\'s the best sound you\'ve ever heard. Phones aren\'t allowed on the floor.', 'Mesinmu bunyinya klik-duk, klik-duk, dan itu suara terenak yang pernah kamu dengar. HP dilarang di area produksi.'),
    choices: [
      ch(tx('Record ten seconds', 'Rekam sepuluh detik'), tx('"i\'ve been asleep since second 4" "loop this for 10 hours pls"', '"detik ke-4 gue udah tidur" "bikin versi 10 jam dong kak"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('"Quick chat about phones?" It isn\'t quick. A written warning and an unpaid break.', '"Bisa ngobrol sebentar soal HP?" Nggak sebentar. Surat peringatan, dan istirahatmu nggak dibayar.'), change: { money: -30, ...heat(4, 'Legal') } } } }),
      ch(tx('Follow the rules', 'Ikuti aturan'), tx('Click-thunk. Four thousand times. Just for you.', 'Klik-duk. Empat ribu kali. Buat kamu sendiri.'), {}),
    ],
  }),
  job('factory', {
    id: 'factory-overtime', mood: 'trouble', trouble: 'Burnout', title: tx('Overtime Again', 'Lembur Lagi'), cast: tx('A supervisor with a clipboard', 'Supervisor dengan papan jalan'), expression: 'Upset',
    story: tx('"Quick favor. Could you stay for a double? Time and a half." Your eyes have already gone home.', '"Minta tolong dong. Bisa lanjut shift dobel? Bayarannya satu setengah kali." Matamu sudah pulang duluan.'),
    choices: [
      ch(tx('Take the double', 'Ambil lemburnya'), tx('Good money. You fall asleep on the bus and wake up at the depot.', 'Uangnya lumayan. Kamu ketiduran di bus dan bangun di terminal terakhir.'), { change: { money: 60, ...heat(8, 'Burnout') } }),
      ch(tx('Go home', 'Pulang'), tx('You sleep twelve hours and wake up liking people again.', 'Kamu tidur dua belas jam, dan bangun-bangun suka sama manusia lagi.'), { change: { heat: -3 } }),
    ],
  }),
  job('factory', {
    id: 'factory-coworker-fan', mood: 'comedy', title: tx('Big Tony Is a Fan', 'Bang Tony Ternyata Fans'), cast: tx('Big Tony, forklift operator', 'Bang Tony, operator forklift'), expression: 'Happy',
    story: tx('Big Tony, who has never said a word to you, holds up his phone. He\'s liked every single post. "How do you get your brows like that?"', 'Bang Tony, yang belum pernah ngomong sama kamu, menunjukkan HP-nya. Semua post-mu dia like. "Itu alis bisa rapi gitu gimana caranya?"'),
    choices: [
      ch(tx('Give him a makeover', 'Dandani dia'), tx('Tony looks incredible and knows it. "TONY WE LOVE YOU" "drop the forklift routine"', 'Bang Tony jadi ganteng maksimal, dan dia sadar. "BANG TONY WE LOVE YOU" "spill skincare forklift dong bang"'), { size: { fans: 2 }, flag: 'friend:tony' }),
      ch(tx('Tell him later, quietly', 'Kasih tahu diam-diam'), tx('You write it on a sticky note. Tony nods once. His brows are perfect by Friday.', 'Kamu tulis di kertas kecil. Bang Tony mengangguk sekali. Hari Jumat, alisnya sempurna.'), {}),
    ],
  }),
  job('factory', {
    id: 'factory-safety', mood: 'trouble', trouble: 'Legal', title: tx('The Safety Inspector', 'Inspektur Keselamatan'), cast: tx('A safety inspector who follows you', 'Inspektur keselamatan yang follow kamu'), expression: 'Shocked',
    story: tx('The inspector has seen your "day in my life: factory edition". She counted three safety violations. You\'re two of them.', 'Inspekturnya sudah nonton "day in my life: edisi pabrik"-mu. Dia hitung ada tiga pelanggaran. Dua di antaranya kamu.'),
    choices: [
      ch(tx('Delete the video', 'Hapus videonya'), tx('She thanks you and closes the file. Your fans keep asking where the factory vlog went.', 'Dia berterima kasih dan menutup berkasnya. Fans-mu terus nanya vlog pabriknya ke mana.'), { size: { fans: -1 } }),
      ch(tx('Say it was satire', 'Bilang itu satire'), tx('She writes "satire" in her report, in quotation marks, next to the fine.', 'Dia menulis "satire" di laporannya, pakai tanda kutip, persis di sebelah angka dendanya.'), { change: { money: -50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('factory', {
    id: 'factory-lunch', mood: 'comedy', title: tx('The Break-Room Fridge War', 'Perang Kulkas Pantry'), cast: tx('A sticky note that says "SOME PEOPLE."', 'Catatan tempel bertuliskan "ADA AJA ORANG."'), expression: 'Smug',
    story: tx('Someone ate your lunch again. There\'s a new note on the fridge: "SOME PEOPLE." It isn\'t yours, so there are at least two victims.', 'Bekalmu dimakan orang lagi. Di kulkas ada catatan baru: "ADA AJA ORANG." Bukan kamu yang nulis, berarti korbannya minimal dua.'),
    choices: [
      ch(tx('Post the saga', 'Jadikan konten'), tx('"Who Ate My Lunch, part 1". "it\'s the note person. it\'s always the note person"', '"Siapa yang Makan Bekal Gue, part 1". "pasti yang nulis catatan. selalu yang nulis catatan"'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('It was the supervisor\'s nephew. Your hours get "restructured".', 'Pelakunya keponakan supervisor. Jam kerjamu "disesuaikan".'), change: { money: -40 } }, unique: { outcome: tx('The thief confesses on camera, holding an apology cake. Two people cry. One is Tony.', 'Pelakunya ngaku di depan kamera sambil bawa kue permintaan maaf. Dua orang nangis. Salah satunya Bang Tony.'), size: { fans: 3 } } } }),
      ch(tx('Bring two lunches', 'Bawa dua bekal'), tx('Both are gone by eleven. The note now says "THANK YOU."', 'Jam sebelas dua-duanya habis. Catatannya sekarang bilang "MAKASIH."'), { change: { money: -10 } }),
    ],
  }),
  job('factory', {
    id: 'factory-defect', mood: 'opportunity', title: tx('The Defect Bin', 'Kotak Barang Cacat'), cast: tx('A bin of slightly wrong products', 'Satu kotak barang yang agak salah'), expression: 'Delighted',
    story: tx('The factory is throwing out a bin of rejects. They look completely fine. Your supervisor shrugs. "Take whatever."', 'Pabrik mau membuang satu kotak barang reject. Kelihatannya baik-baik aja. Supervisormu angkat bahu. "Ambil aja."'),
    choices: [
      ch(tx('Unbox them online', 'Unboxing di Flaunt'), tx('"factory rejects haul". Everyone tries to find the flaw. Nobody can.', '"haul barang reject pabrik". Semua orang nyari cacatnya di mana. Nggak ada yang nemu.'), { size: { fans: 1 } }),
      ch(tx('Sell them', 'Jual'), tx('Decent cash. One buyer messages that the left one is slightly bigger. So that\'s the flaw.', 'Lumayan. Satu pembeli chat, katanya yang kiri agak lebih besar. Oh, itu cacatnya.'), { change: { money: 50 } }),
    ],
  }),
];

// ── Boutique shift ($30, Fashion) ────────────────────────────
const BOUTIQUE: GameEvent[] = [
  job('boutique-shift', {
    id: 'boutique-sasha', mood: 'trouble', trouble: 'Outrage', title: tx('{rival} Comes Shopping', '{rival} Datang Belanja'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'), expression: 'Smug',
    story: tx('{rival.handle} walks in and doesn\'t take off the sunglasses. "Help me find something original? If you know what that looks like, babe."', '{rival.handle} masuk tanpa melepas kacamata hitamnya. "Cariin yang original dong. Itu pun kalau lo tahu bentuknya kayak apa, beb."'),
    choices: [
      ch(tx('Be perfectly nice', 'Layani dengan sempurna'), tx('You find {rival.him} exactly the right coat. {rival.She} can\'t find one thing to complain about and leaves annoyed.', 'Kamu carikan mantel yang pas banget. Dia nggak nemu satu pun yang bisa dikomplain, lalu pergi sambil kesal.'), { change: { heat: -2 } }),
      ch(tx('Dress {rival.him} badly', 'Dandani asal-asalan'), tx('{rival.She} posts the look. {rival.His} fans: "who did this to you 💀" By evening they know who.', 'Dia posting outfit-nya. Fans-nya: "siapa yang tega giniin kamu 💀" Sorenya mereka sudah tahu siapa.'), { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 }, flag: 'feud:sasha' }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-tags-on', mood: 'trouble', trouble: 'Legal', title: tx('The "Unworn" Dress', 'Gaun yang "Belum Dipakai"'), cast: tx('A customer, leaving a trail of glitter', 'Pelanggan yang meninggalkan jejak glitter'), expression: 'Upset',
    story: tx('"It\'s unworn." The dress is shedding glitter on the counter. You saw it on Flaunt on Saturday, on a table, dancing.', '"Belum pernah dipakai." Gaunnya merontokkan glitter di meja kasir. Hari Sabtu kamu lihat gaun itu di Flaunt, lagi joget di atas meja.'),
    choices: [
      ch(tx('Refuse the return', 'Tolak retur-nya'), tx('"Get me someone ELSE." You get your manager, who has also seen the video.', '"Panggilin yang LAIN." Kamu panggil manajermu, yang ternyata juga sudah nonton videonya.'), { size: { haters: 1 } }),
      ch(tx('Post her video', 'Posting videonya'), tx('Her dance, then the return slip. "not the glitter testifying 😭" Her lawyer sees it too.', 'Video jogetnya, disusul struk retur. "glitternya jadi saksi 😭" Pengacaranya juga ikut nonton.'), { change: heat(8, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-window', mood: 'opportunity', title: tx('Style the Window', 'Tata Etalase'), cast: tx('Two bare mannequins and a deadline', 'Dua manekin polos dan satu tenggat'), expression: 'Delighted',
    story: tx('The window stylist quit this morning. "You\'re into fashion, right?" says your manager. "Great. You have an hour."', 'Penata etalasenya resign tadi pagi. "Kamu suka fashion, kan?" kata manajermu. "Bagus. Waktumu satu jam."'),
    choices: [
      ch(tx('Go bold', 'Tampil berani'), tx('People stop on the sidewalk to take photos. "whoever did this window needs a raise"', 'Orang-orang berhenti di trotoar buat motret. "yang bikin etalase ini harus naik gaji"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('An older lady comes in to ask if everyone\'s okay. Your manager takes it down.', 'Seorang ibu masuk, nanya apa semua baik-baik saja. Manajermu langsung membongkarnya.'), change: { money: -15 } }, unique: { outcome: tx('A trend account picks it as window of the week. From now on the window is your job.', 'Akun tren memilihnya jadi etalase minggu ini. Mulai sekarang, etalase urusanmu.'), size: { fans: 3 }, flag: 'job:window-stylist' } } }),
      ch(tx('Keep it classic', 'Main aman'), tx('Beige coat, beige bag. Your manager sells the coat by five.', 'Mantel krem, tas krem. Jam lima mantelnya sudah laku.'), { change: { money: 10 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-steal-fit', mood: 'comedy', title: tx('"I Want What You\'re Wearing"', '"Aku Mau yang Kamu Pakai"'), cast: tx('A customer pointing at all of you', 'Pelanggan yang menunjuk kamu dari atas ke bawah'), expression: 'Smug',
    story: tx('"That. All of that. Where\'s it from?" Half of it is from this shop. The other half you found on a sidewalk.', '"Itu. Semuanya. Beli di mana?" Setengahnya dari toko ini. Setengahnya lagi kamu nemu di pinggir jalan.'),
    choices: [
      ch(tx('Sell her the look', 'Jual outfit-nya'), tx('You rebuild it from the rail, piece by piece. She buys all of it.', 'Kamu rakit ulang dari rak, satu per satu. Dia borong semuanya.'), { change: { money: 25 } }),
      ch(tx('Tell the truth', 'Jujur aja'), tx('"The skirt was next to a couch." She posts it as styling advice. People take it seriously.', '"Bawahannya nemu di sebelah sofa bekas." Dia posting itu sebagai tips fashion. Orang-orang menganggapnya serius.'), { size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-dressing-room', mood: 'trouble', trouble: 'Obsession', title: tx('Fitting Room Three', 'Kamar Pas Nomor Tiga'), cast: tx('A fan behind a curtain', 'Seorang fans di balik tirai'), expression: 'Shocked',
    story: tx('Someone has been in fitting room three for two hours, trying on everything you\'ve ever worn in a post. They have a list.', 'Ada yang sudah dua jam di kamar pas nomor tiga, nyobain semua yang pernah kamu pakai di post. Dia bawa daftar.'),
    choices: [
      ch(tx('Ask them to leave', 'Minta keluar'), tx('They go quietly, then leave the shop one star. The review is only about you.', 'Dia pergi baik-baik, lalu kasih toko ini satu bintang. Ulasannya cuma soal kamu.'), { size: { fans: -1 } }),
      ch(tx('Take a photo together', 'Foto bareng'), tx('They\'re thrilled. The caption includes your shift times.', 'Dia senang banget. Di caption-nya ada jam kerjamu.'), { change: heat(8, 'Obsession'), size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-discount', mood: 'opportunity', title: tx('Staff Discount Day', 'Hari Diskon Karyawan'), cast: tx('A rail marked 70% off', 'Rak bertuliskan diskon 70%'), expression: 'Delighted',
    story: tx('Staff discount, 70% off, today only. The jacket you\'ve visited every shift for a month is on the rail.', 'Diskon karyawan 70%, hari ini saja. Jaket yang kamu jenguk tiap shift selama sebulan ada di rak itu.'),
    choices: [
      ch(tx('Buy the jacket', 'Beli jaketnya'), tx('It fits like it was waiting. You work the rest of the day for free, more or less.', 'Pas banget, kayak memang nungguin kamu. Sisa hari ini kamu kerja kurang lebih gratis.'), { change: { money: -30 }, size: { fans: 1 } }),
      ch(tx('Just look', 'Lihat aja'), tx('You try it on, put it back, and go home. The next customer is your size.', 'Kamu coba, kamu balikin, kamu pulang. Pelanggan berikutnya ukurannya sama denganmu.'), {}),
    ],
  }),
];

// ── Paid photoshoot ($400, Rising, Beloved/Relatable) ────────
const PHOTOSHOOT: GameEvent[] = [
  job('paid-photoshoot', {
    id: 'shoot-diva-photographer', mood: 'trouble', trouble: 'Burnout', title: tx('Marco Needs One More', 'Marco Mau Satu Lagi'), cast: tx('Marco, photographer, one name only', 'Marco, fotografer, satu kata saja'), expression: 'Upset',
    story: tx('"Give me sad, but expensive. Like you lost a yacht." It\'s hour five. This is shot 400.', '"Kasih aku sedih, tapi mahal. Kayak abis kehilangan yacht." Ini jam kelima. Ini foto ke-400.'),
    choices: [
      ch(tx('Push through', 'Lanjut terus'), tx('Shot 412 is the best photo anyone has ever taken of you. You can\'t feel your feet.', 'Foto ke-412 adalah foto terbaikmu sepanjang masa. Kakimu sudah nggak kerasa.'), { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Call a break', 'Minta istirahat'), tx('Marco mourns the light out loud. The day ends early and so does the pay.', 'Marco meratapi cahayanya keras-keras. Hari selesai lebih cepat, bayarannya juga.'), { change: { money: -50 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-retouch', mood: 'trouble', trouble: 'Outrage', title: tx('Where Did Your Ears Go?', 'Telingamu ke Mana?'), cast: tx('The final photos, missing two ears', 'Foto final, kurang dua telinga'), expression: 'Shocked',
    story: tx('The brand\'s photos are out. They smoothed everything, including your ears, which are gone. "bestie can you hear us"', 'Foto dari brand-nya sudah keluar. Semuanya dihaluskan, termasuk telingamu, yang sekarang hilang. "bestie, kedengeran nggak?"'),
    choices: [
      ch(tx('Post the original', 'Posting foto aslinya'), tx('"THE EARS ARE BACK" People love it. The brand is less thrilled.', '"TELINGANYA BALIK" Orang-orang suka. Brand-nya kurang suka.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('"Per our agreement…" The brand keeps part of your fee. The ears stay up.', '"Sesuai perjanjian…" Sebagian bayaranmu ditahan. Telingamu tetap tayang.'), change: { money: -150, ...heat(6, 'Legal') }, size: { fans: 1 } } } }),
      ch(tx('Say nothing', 'Diam saja'), tx('"so they APPROVED this??" By night people assume you asked for it.', '"jadi ini dia yang ACC??" Malamnya, orang-orang mengira kamu yang minta.'), { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-bts', mood: 'opportunity', title: tx('Behind the Scenes', 'Di Balik Layar'), cast: tx('A bored intern with a phone', 'Anak magang yang bosan, pegang HP'), expression: 'Delighted',
    story: tx('The intern has been filming between shots. There\'s a clip of you doing the worm to keep warm. It\'s better than the campaign.', 'Anak magangnya merekam di sela-sela foto. Ada video kamu joget ulat biar nggak kedinginan. Lebih bagus dari kampanyenya.'),
    choices: [
      ch(tx('Post the clip', 'Posting videonya'), tx('"the worm > the entire campaign" Even Marco likes it.', '"joget ulat > seluruh kampanye" Marco pun kasih like.'), { size: { fans: 2 } }),
      ch(tx('Ask for deletion', 'Minta dihapus'), tx('"Deleted!" says the intern, without touching the phone.', '"Udah dihapus!" kata si anak magang, tanpa menyentuh HP-nya.'), {}),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-late-payment', mood: 'trouble', trouble: 'Legal', title: tx('The Invoice Is "Processing"', 'Invoice-nya "Sedang Diproses"'), cast: tx('An accounts department with one reply', 'Bagian keuangan dengan satu jawaban'), expression: 'Upset',
    story: tx('Last shoot\'s fee still hasn\'t arrived. Accounts: "It\'s in the system! :)" It has been in the system for a month.', 'Bayaran foto yang lalu belum masuk juga. Bagian keuangan: "Sudah di sistem ya kak :)" Sudah sebulan di sistem.'),
    choices: [
      ch(tx('Chase it politely', 'Tagih baik-baik'), tx('After six friendly emails it lands, minus a "processing fee".', 'Setelah enam email yang ramah, uangnya masuk. Dipotong "biaya proses".'), { change: { money: -40 } }),
      ch(tx('Name them publicly', 'Sebut nama mereka'), tx('"wait, THEM TOO??" Other unpaid creators pile in. You\'re paid within the hour. Their lawyer writes within two.', '"LHO GUE JUGA BELUM DIBAYAR" Kreator lain ikut buka suara. Sejam kemudian uangmu masuk. Dua jam kemudian, surat pengacaranya.'), { change: heat(10, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-wardrobe-fail', mood: 'comedy', title: tx('Wardrobe Emergency', 'Darurat Kostum'), cast: tx('A zipper that has given up', 'Ritsleting yang sudah menyerah'), expression: 'Shocked',
    story: tx('The zipper on the main outfit snaps. The stylist is nowhere. On the table there\'s a stapler.', 'Ritsleting baju utamanya putus. Stylist-nya entah ke mana. Di meja ada stapler.'),
    choices: [
      ch(tx('Staple it', 'Staples aja'), tx('It holds. You\'re told not to turn around, and paid a little extra for not turning around.', 'Aman. Kamu dilarang balik badan, dan dibayar lebih karena nggak balik badan.'), { change: { money: 40 } }),
      ch(tx('Wear it backward', 'Pakai terbalik'), tx('The client tilts their head. "Oh. That\'s the look." They shoot the whole set that way.', 'Kliennya memiringkan kepala. "Oh. Ini dia." Semuanya difoto begitu.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('The client "isn\'t feeling it". You reshoot tomorrow, unpaid.', 'Kliennya "kurang dapet feel-nya". Besok foto ulang, nggak dibayar.'), change: { money: -100 } }, unique: { outcome: tx('The brand releases it backward and names it after you. A small royalty, forever.', 'Brand-nya merilis versi terbalik itu dan menamainya pakai namamu. Ada royalti kecil, seterusnya.'), change: { money: 100 }, size: { fans: 2 } } } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-landmark', mood: 'trouble', trouble: 'Legal', title: tx('Nobody Got a Permit', 'Nggak Ada yang Urus Izin'), cast: tx('A production manager, sweating', 'Manajer produksi yang keringatan'), expression: 'Upset',
    story: tx('The client wanted a famous landmark. Nobody asked the landmark. Security is walking over. "Don\'t look at them," says Marco. "Look sad."', 'Kliennya mau foto di tempat ikonik. Nggak ada yang izin ke tempatnya. Petugas mulai mendekat. "Jangan lihat mereka," kata Marco. "Tetap sedih."'),
    choices: [
      ch(tx('Walk away', 'Pergi'), tx('You leave before they reach you. The shoot moves to a parking garage. Less money, no fine.', 'Kamu pergi sebelum mereka sampai. Fotonya pindah ke gedung parkir. Bayarannya turun, tapi nggak ada denda.'), { change: { money: -50 } }),
      ch(tx('Keep shooting', 'Lanjut foto'), tx('The photos are stunning. In the last one you can see the officer writing your name.', 'Fotonya luar biasa. Di foto terakhir, kelihatan petugasnya lagi nulis namamu.'), { change: heat(10, 'Legal'), size: { fans: 2 } }),
    ],
  }),
];

// ── Lookbook shoot ($900, Influencer, Fashion) ───────────────
const LOOKBOOK: GameEvent[] = [
  job('lookbook-shoot', {
    id: 'lookbook-designer-tantrum', mood: 'trouble', trouble: 'Burnout', title: tx('The Designer Has Left the Building', 'Desainernya Kabur'), cast: tx('A designer, halfway to the parking lot', 'Desainer yang sudah setengah jalan ke parkiran'), expression: 'Shocked',
    story: tx('"The lighting is LYING to me," says the designer, and leaves. Thirty people turn to look at you.', '"Lampunya BOHONG sama aku," kata desainernya, lalu pergi. Tiga puluh orang menoleh ke arahmu.'),
    choices: [
      ch(tx('Direct the shoot', 'Ambil alih'), tx('You finish it on time. The designer comes back, posts "my vision 🙏", and pays you extra to agree.', 'Selesai tepat waktu. Desainernya balik, posting "my vision 🙏", dan membayarmu lebih supaya kamu setuju.'), { change: { money: 150, ...heat(8, 'Burnout') }, size: { fans: 1 } }),
      ch(tx('Wait it out', 'Tunggu saja'), tx('Four hours later the designer returns with a smoothie, calm. The shoot starts.', 'Empat jam kemudian desainernya balik bawa smoothie, sudah tenang. Baru fotonya mulai.'), { change: heat(4, 'Burnout') }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-couture', mood: 'comedy', title: tx('The Dress Has a Bodyguard', 'Gaun yang Punya Bodyguard'), cast: tx('A dress with its own security', 'Gaun dengan pengamanan pribadi'), expression: 'Shocked',
    story: tx('The dress costs more than a house. It has a bodyguard. You\'re wearing it, and you\'re about to sneeze.', 'Harga gaun ini lebih mahal dari rumah. Gaunnya punya bodyguard. Kamu lagi memakainya, dan kamu mau bersin.'),
    choices: [
      ch(tx('Hold it and pose', 'Tahan, lalu pose'), tx('Watery eyes read as emotion. The photos are gorgeous. The bodyguard hands you a tissue.', 'Mata berkaca-kacamu dikira penghayatan. Fotonya cantik banget. Bodyguard-nya ngasih tisu.'), { size: { fans: 2 } }),
      ch(tx('Post a sneak peek', 'Posting bocorannya'), tx('"WHAT IS THAT DRESS" It\'s everywhere by lunch, which the contract asked you not to do.', '"ITU GAUN APAAN SUMPAH" Siangnya sudah ke mana-mana. Padahal di kontrak dilarang.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('"Per section 4.2…" The brand takes your fee and sends a second letter about the first letter.', '"Mengacu pada pasal 4.2…" Bayaranmu ditarik, lalu datang surat kedua soal surat pertama.'), change: { money: -400, ...heat(12, 'Legal') }, size: { fans: 1 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-editor', mood: 'opportunity', title: tx('An Editor on Set', 'Ada Editor di Lokasi'), cast: tx('A magazine editor who blinks very slowly', 'Editor majalah yang kedipnya pelan banget'), expression: 'Happy',
    story: tx('A magazine editor is watching from the back. She hasn\'t said a word. She has blinked twice, and the stylist is whispering about it.', 'Seorang editor majalah mengamati dari belakang. Belum ngomong sepatah kata pun. Dia baru kedip dua kali, dan stylist-nya bisik-bisik soal itu.'),
    choices: [
      ch(tx('Introduce yourself', 'Perkenalkan diri'), tx('"We\'ll see," she says. The stylist grabs your arm. "She LOVES you."', '"Kita lihat nanti," katanya. Stylist-nya menarik lenganmu. "Dia SUKA banget sama kamu."'), { size: { fans: 2 }, flag: 'contact:editor', rolled: { bad: { outcome: tx('"I know who you are," she says. The stylist stops making eye contact with you.', '"Saya tahu kamu siapa," katanya. Stylist-nya langsung nggak berani menatapmu.'), size: { haters: 1 } } } }),
      ch(tx('Let the work talk', 'Biar hasil yang bicara'), tx('When you\'re done there\'s a card on your chair. No name, just a number.', 'Begitu selesai, ada kartu di kursimu. Tanpa nama, cuma nomor telepon.'), { size: { fans: 1 }, flag: 'contact:editor' }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-real-fur', mood: 'trouble', trouble: 'Outrage', title: tx('That Fur Is Real', 'Itu Bulu Asli'), cast: tx('A coat that used to be several animals', 'Mantel yang dulunya beberapa ekor hewan'), expression: 'Upset',
    story: tx('The last look is a coat. You check the label, then check it again. It\'s real fur, and your name will be under the photo.', 'Outfit terakhir adalah mantel. Kamu cek labelnya, lalu cek lagi. Bulunya asli, dan namamu bakal ada di bawah fotonya.'),
    choices: [
      ch(tx('Refuse the look', 'Tolak memakainya'), tx('They cut your fee. An assistant leaks that you said no, and people are proud of you.', 'Bayaranmu dipotong. Seorang asisten membocorkan kalau kamu menolak, dan orang-orang bangga.'), { change: { money: -200 }, size: { fans: 2 } }),
      ch(tx('Wear it anyway', 'Tetap pakai'), tx('Paid in full, plus a bonus. The replies are mostly photos of foxes.', 'Dibayar penuh, plus bonus. Isi balasannya kebanyakan foto rubah.'), { change: { money: 200, ...heat(12, 'Outrage') }, size: { fans: -1, haters: 3 } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-other-model', mood: 'trouble', trouble: 'Outrage', title: tx('The Other Model', 'Model yang Satu Lagi'), cast: tx('A model with 9M followers', 'Model dengan 9 juta followers'), expression: 'Smug',
    story: tx('The other model keeps stepping into your light. "Oops, sorry babe!" That\'s five times. She\'s filming the sixth.', 'Model yang satu lagi terus menghalangi cahayamu. "Ups, sori beb!" Sudah lima kali. Yang keenam dia rekam.'),
    choices: [
      ch(tx('Out-pose her', 'Kalahkan posenya'), tx('The photographer uses your shots. Her story: "some people are SO desperate lol"', 'Fotografernya pakai fotomu. Story-nya dia: "ada ya orang yang caper BANGET wkwk"'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch(tx('Offer her a snack', 'Tawari camilan'), tx('She hasn\'t eaten since six. "my new bestie 🫶" goes out to nine million people.', 'Ternyata dia belum makan dari jam enam. "bestie baruku 🫶" sampai ke sembilan juta orang.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('She calls you "the only nice one" in a video insulting everyone else on set.', 'Dia menyebutmu "satu-satunya yang baik" di video yang isinya menjelekkan semua orang di lokasi.'), size: { haters: 2 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-afterparty', mood: 'opportunity', title: tx('The Wrap Party', 'Pesta Penutupan'), cast: tx('Fashion people and very small food', 'Orang-orang fashion dan makanan mungil'), expression: 'Delighted',
    story: tx('The wrap party has everyone who matters, very small food, and a DJ on his third play of the same song.', 'Di pesta penutupan ada semua orang penting, makanan super mungil, dan DJ yang sudah tiga kali memutar lagu yang sama.'),
    choices: [
      ch(tx('Talk to everyone', 'Ngobrol sama semua orang'), tx('Three real contacts, two blisters, and eleven tiny sandwiches.', 'Tiga kontak beneran, dua kaki lecet, dan sebelas roti lapis mini.'), { change: heat(6, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Leave early', 'Pulang duluan'), tx('You go home for real food. The next day two people ask where you were "after".', 'Kamu pulang cari makanan beneran. Besoknya dua orang nanya kamu "lanjut ke mana".'), { size: { fans: 1 } }),
    ],
  }),
];


// ── Reputation jobs (Milestone 5) ────────────────────────────
const CHARITY: GameEvent[] = [
  job('charity-drive', {
    id: 'charity-mayor', mood: 'opportunity', title: tx('The Mayor Shows Up', 'Pak Wali Kota Datang'), cast: tx('The mayor and two photographers', 'Pak Wali Kota dan dua fotografer'), expression: 'Happy',
    story: tx('The mayor arrives for a photo and stands next to you, because you clearly know where the camera is.', 'Pak Wali Kota datang buat foto, lalu berdiri di sebelahmu, karena kamu kelihatan paling tahu posisi kamera.'),
    choices: [
      ch(tx('Pose with the mayor', 'Foto bareng'), tx('It\'s in the local paper. Your aunt shares it four times.', 'Masuk koran lokal. Tantemu nge-share empat kali.'), { size: { fans: 2 } }),
      ch(tx('Keep serving soup', 'Lanjut bagi-bagi sup'), tx('In every photo you\'re looking at the soup. "priorities ✅"', 'Di semua foto, kamu lagi ngelihatin sup. "prioritasnya bener ✅"'), { size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-donation-box', mood: 'comedy', title: tx('Nobody Is Donating', 'Nggak Ada yang Nyumbang'), cast: tx('A donation box shaped like a sad dog', 'Kotak sumbangan berbentuk anjing sedih'), expression: 'Upset',
    story: tx('Three hours, two coins and a button. The donation box is shaped like a sad dog. It could use a voice.', 'Tiga jam, dua koin, dan satu kancing. Kotak sumbangannya berbentuk anjing sedih. Tinggal butuh suara.'),
    choices: [
      ch(tx('Do the dog\'s voice', 'Isi suara anjingnya'), tx('"spare change? i have never known a treat." The box is full by four, and people ask for the dog by name.', '"recehnya, kak? aku belum pernah makan enak." Jam empat kotaknya penuh, dan orang-orang mulai nanya nama anjingnya.'), { size: { fans: 2 } }),
      ch(tx('Pay in yourself', 'Isi pakai uangmu'), tx('You put in $20. A kid sees you do it and goes to find their mom.', 'Kamu masukkan $20. Seorang anak melihat, lalu lari memanggil mamanya.'), { change: { money: -20 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-clout-accusation', mood: 'trouble', trouble: 'Outrage', title: tx('"Doing Charity for Clout"', '"Amal Demi Konten"'), cast: tx('An anonymous account with a magnifying glass', 'Akun anonim berfoto kaca pembesar'), expression: 'Upset',
    story: tx('An anonymous account posts: "not them volunteering for content 🙄". You haven\'t posted about it at all.', 'Akun anonim posting: "volunteer demi konten, basi 🙄". Padahal kamu sama sekali belum posting soal ini.'),
    choices: [
      ch(tx('Stay quiet', 'Diam saja'), tx('"they literally never posted this. YOU did" The account goes private.', '"dia nggak pernah posting ini lho. malah LO yang posting" Akunnya langsung digembok.'), { size: { fans: 1 } }),
      ch(tx('Post a defense', 'Bela diri'), tx('Now you\'ve posted about it. "thank you for proving my point" gets more likes than you do.', 'Sekarang kamu jadi posting soal ini. "makasih udah ngebuktiin omongan gue" dapat like lebih banyak darimu.'), { change: heat(4, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-old-lady', mood: 'opportunity', title: tx('Three Hundred Scarves', 'Tiga Ratus Syal'), cast: tx('A 94-year-old who knits faster than you type', 'Nenek 94 tahun yang rajutannya lebih cepat dari ketikanmu'), expression: 'Delighted',
    story: tx('An old lady has knitted three hundred scarves. "Could you make them go viral? Is that the word?" It is.', 'Seorang nenek sudah merajut tiga ratus syal. "Bisa dibikin viral nggak, Nak? Bener ya, istilahnya viral?" Bener, Nek.'),
    choices: [
      ch(tx('Feature her scarves', 'Promosikan syalnya'), tx('Gone in an hour. "protect her" "ma\'am do you take orders" She sends you a scarf.', 'Ludes dalam sejam. "jagain nenek ini" "nek, open PO nggak?" Kamu dikirimi satu syal.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Resellers buy the lot and triple the price. She asks you what happened. So do the comments.', 'Diborong reseller, lalu dijual tiga kali lipat. Neneknya nanya ini kenapa. Komentarnya juga.'), size: { haters: 1 } }, unique: { outcome: tx('A fashion brand wants them. She asks you to do the talking. You get her a good price and she insists on paying you.', 'Ada brand fashion yang minat. Neneknya minta kamu yang nego. Harganya bagus, dan beliau maksa ngasih kamu bagian.'), change: { money: 200 }, size: { fans: 2 } } } }),
      ch(tx('Buy one', 'Beli satu'), tx('It\'s itchy and very warm. She adjusts it for you before you go.', 'Gatal, tapi hangat banget. Sebelum kamu pergi, beliau betulkan letaknya di lehermu.'), { change: { money: -15 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-burnout', mood: 'trouble', trouble: 'Burnout', title: tx('Too Many Good Causes', 'Kebanyakan Acara Amal'), cast: tx('Your calendar, fully booked', 'Kalendermu yang penuh'), expression: 'Upset',
    story: tx('You said yes to every cause in town. Two of them are at the same time tomorrow. One is a fun run.', 'Kamu bilang iya ke semua acara amal di kota. Besok ada dua yang jamnya bareng. Salah satunya lari santai.'),
    choices: [
      ch(tx('Say no to some', 'Tolak beberapa'), tx('You send four apologies. Three say "of course!" You sleep eight hours.', 'Kamu kirim empat permintaan maaf. Tiga membalas "santai aja!" Malam itu kamu tidur delapan jam.'), { change: { heat: -4 } }),
      ch(tx('Keep saying yes', 'Iyakan semuanya'), tx('You do the fun run holding a soup ladle. People love you. Your back doesn\'t.', 'Kamu ikut lari santai sambil pegang centong sup. Orang-orang sayang kamu. Punggungmu tidak.'), { change: heat(8, 'Burnout'), size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-sasha-shows-up', mood: 'comedy', title: tx('{rival} Volunteers Too', '{rival} Ikut Jadi Relawan'), cast: tx('{rival.handle} (rival), holding a ladle', '{rival.handle} (rival), memegang centong'), expression: 'Smug',
    story: tx('{rival} turns up with a film crew and serves one bowl of soup eleven times. "Again. From my left." The man would like his soup.', '{rival} datang bawa kru, lalu menyajikan satu mangkuk sup sebelas kali. "Ulang. Dari kiri gue." Bapaknya cuma pengin makan.'),
    choices: [
      ch(tx('Just keep working', 'Lanjut kerja saja'), tx('In the background of {rival.his} video, you serve sixty people. Everyone notices the background.', 'Di latar belakang videonya, kamu melayani enam puluh orang. Yang diperhatikan orang justru latar belakangnya.'), { size: { fans: 2 } }),
      ch(tx('Film the filming', 'Rekam yang lagi ngerekam'), tx('"take 11 of ONE SOUP" "let him EAT" It spreads, and {rival.she} knows who filmed it.', '"take 11 buat SATU SUP" "kasian bapaknya LAPER" Videonya nyebar, dan dia tahu siapa yang ngerekam.'), { change: heat(4, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
];

const FESTIVAL: GameEvent[] = [
  job('festival-crew', {
    id: 'festival-backstage', mood: 'opportunity', title: tx('Backstage With the Headliner', 'Di Belakang Panggung'), cast: tx('A headliner who needs a sandwich', 'Bintang utama yang butuh roti lapis'), expression: 'Delighted',
    story: tx('You hand the headliner a sandwich. "You\'re saving my life. What\'s your name?" Behind you, someone is chanting for a dance-off.', 'Kamu ngasih roti lapis ke bintang utamanya. "Kamu penyelamatku. Namamu siapa?" Di belakangmu, ada yang teriak-teriak minta dance-off.'),
    choices: [
      ch(tx('Ask for a photo', 'Minta foto'), tx('Mouth full, thumbs up. "HOW is this your job"', 'Mulutnya penuh, jempolnya naik. "enak bgt kerjaan lo WOI"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Security takes your phone. "No photos. It was in the briefing." The shift is unpaid.', 'HP-mu disita petugas. "Dilarang foto. Kan sudah di-briefing." Shift ini nggak dibayar.'), change: { money: -60 } } } }),
      ch(tx('Tell them your name', 'Sebutkan namamu'), tx('Two songs in, from the stage: "This one\'s for the sandwich person." The crowd screams it back.', 'Di lagu ketiga, dari atas panggung: "Lagu ini buat yang ngasih roti lapis." Penonton ikut teriak.'), { size: { fans: 1 } }),
      ch(tx('Enter the dance-off', 'Ikut dance-off'), tx('You\'re on the list. Find it in Action → Special.', 'Namamu sudah terdaftar. Cek di Action → Spesial.'), { opensSpecial: 'dance-off' }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-mud', mood: 'comedy', title: tx('The Mud', 'Lumpur'), cast: tx('Mud, in every direction', 'Lumpur, ke segala arah'), expression: 'Upset',
    story: tx('It rained. The festival is a swamp. Your left shoe went down an hour ago and hasn\'t come back up.', 'Semalam hujan. Festivalnya jadi rawa. Sepatu kirimu tenggelam sejam yang lalu dan belum muncul lagi.'),
    choices: [
      ch(tx('Film the search', 'Rekam pencariannya'), tx('"it belongs to the mud now 🙏" By evening strangers are helping you dig.', '"udah ikhlasin aja kak 🙏" Sorenya, orang-orang nggak dikenal ikut bantu gali.'), { size: { fans: 2 } }),
      ch(tx('Buy new boots', 'Beli sepatu bot'), tx('The only stall selling boots knows it\'s the only stall selling boots.', 'Cuma ada satu kios yang jual bot. Penjualnya tahu itu.'), { change: { money: -45 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-lost-kid', mood: 'opportunity', title: tx('A Lost Kid', 'Anak Hilang'), cast: tx('A small kid with a very big balloon', 'Anak kecil dengan balon super besar'), expression: 'Happy',
    story: tx('A kid is alone by your gate, holding a balloon bigger than they are. "I\'m not lost. My mom is."', 'Ada anak sendirian di dekat gerbangmu, pegang balon yang lebih besar dari badannya. "Aku nggak ilang. Mama yang ilang."'),
    choices: [
      ch(tx('Help find Mom', 'Bantu cari mamanya'), tx('Ten minutes, following the balloon in reverse. Mom recognizes you and posts a very long thank-you.', 'Sepuluh menit saja, karena balonnya kelihatan dari jauh. Mamanya kenal kamu, lalu posting ucapan terima kasih yang panjang.'), { size: { fans: 2 } }),
      ch(tx('Call security', 'Panggil petugas'), tx('They find her fast. The kid pays you with the balloon. You work the gate with a balloon.', 'Cepat ketemu. Anaknya membayarmu pakai balon. Sisa shift kamu jaga gerbang sambil pegang balon.'), {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-fan-mob', mood: 'trouble', trouble: 'Obsession', title: tx('Recognized at the Gate', 'Ketahuan di Gerbang'), cast: tx('A crowd of your followers in glitter', 'Kerumunan followers-mu, penuh glitter'), expression: 'Shocked',
    story: tx('"OH MY GOD, IT\'S YOU." Someone spots you checking wristbands. A line forms. It isn\'t for the festival.', '"YA AMPUN, INI KAMU." Ada yang mengenalimu waktu ngecek gelang tiket. Antrean terbentuk. Bukan antre masuk festival.'),
    choices: [
      ch(tx('Do quick selfies', 'Selfie cepat'), tx('Forty selfies in ten minutes. Behind them, the real line is chanting "MOVE".', 'Empat puluh selfie dalam sepuluh menit. Di belakang, antrean yang asli teriak "WOI MAJU".'), { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch(tx('Stay on the job', 'Tetap kerja'), tx('You scan the wristband and say "enjoy the show". One fan posts "they were kinda cold ngl".', 'Kamu scan gelangnya dan bilang "selamat menikmati". Satu fans posting "aslinya agak jutek ya ternyata".'), { size: { fans: -1 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-overtime', mood: 'trouble', trouble: 'Burnout', title: tx('The 18-Hour Shift', 'Shift 18 Jam'), cast: tx('A crew boss with a megaphone', 'Bos kru dengan toa'), expression: 'Upset',
    story: tx('The night crew never showed. The boss is standing right in front of you, using the megaphone anyway. "DOUBLE PAY. UNTIL FOUR."', 'Kru malam nggak ada yang datang. Bosnya berdiri tepat di depanmu, tapi tetap pakai toa. "BAYARAN DOBEL. SAMPAI JAM EMPAT."'),
    choices: [
      ch(tx('Stay until four', 'Tetap sampai jam empat'), tx('Double pay. Your ears ring all the way home.', 'Dibayar dobel. Telingamu berdenging sampai rumah.'), { change: { money: 110, ...heat(8, 'Burnout') } }),
      ch(tx('Go home', 'Pulang'), tx('"UNDERSTOOD," says the megaphone. You\'re asleep by midnight.', '"OKE, DIMENGERTI," kata toanya. Tengah malam kamu sudah tidur.'), {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-stage-dive', mood: 'comedy', title: tx('The Stage Dive', 'Loncat dari Panggung'), cast: tx('A singer, already in the air', 'Penyanyi yang sudah telanjur melayang'), expression: 'Shocked',
    story: tx('A singer takes a running jump off the stage, toward the crowd. The crowd is over there. Here, it\'s you and a clipboard.', 'Penyanyinya lari dan loncat dari panggung ke arah penonton. Penontonnya di sebelah sana. Di sini cuma ada kamu dan papan jalan.'),
    choices: [
      ch(tx('Catch them', 'Tangkap'), tx('You catch them. Nobody is more surprised than you. "clipboard person deserves a RAISE"', 'Ketangkap. Yang paling kaget kamu sendiri. "yang pegang papan jalan HARUS naik gaji"'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You both go down. Everyone\'s fine. "the clipboard was not enough 💀" follows you all week.', 'Kalian jatuh bareng. Semua aman. "papan jalannya kurang gede 💀" ngikutin kamu seminggu.'), size: { fans: 1, haters: 2 } } } }),
      ch(tx('Dodge', 'Menghindar'), tx('They land on a pile of bean bags, get up, and finish the chorus.', 'Dia mendarat di tumpukan bean bag, bangun, lalu menyelesaikan reff-nya.'), {}),
    ],
  }),
];

const FLYER: GameEvent[] = [
  job('flyer-promo', {
    id: 'flyer-what-app', mood: 'comedy', title: tx('What Does the App Do?', 'Ini Aplikasi Apa?'), cast: tx('A curious grandmother', 'Nenek yang penasaran'), expression: 'Shocked',
    story: tx('"What does it do, dear, this app?" You turn the flyer over. The back also says WIN BIG.', '"Ini aplikasi buat apa, Nak?" Kamu balik brosurnya. Di belakangnya juga cuma tertulis MENANG BESAR.'),
    choices: [
      ch(tx('Make something up', 'Ngarang'), tx('"It\'s for… recipes?" She downloads it right there and asks where the soups are.', '"Buat… resep masakan, Nek?" Dia langsung download, lalu nanya bagian sup di mana.'), { change: heat(3, 'Legal') }),
      ch(tx('Admit you don\'t know', 'Ngaku nggak tahu'), tx('She gives you a piece of candy and keeps the flyer for her shopping list.', 'Dia ngasih kamu permen, dan brosurnya dipakai buat nulis daftar belanja.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-police', mood: 'trouble', trouble: 'Legal', title: tx('An Officer Reads the Flyer', 'Polisi Membaca Brosurnya'), cast: tx('A police officer, reading slowly', 'Polisi yang bacanya pelan-pelan'), expression: 'Upset',
    story: tx('An officer takes a flyer. Reads it. Turns it over. Reads that too. "So who do you work for?"', 'Seorang polisi mengambil brosurmu. Dibaca. Dibalik. Dibaca lagi. "Jadi, kamu kerja buat siapa?"'),
    choices: [
      ch(tx('Hand over the flyers', 'Serahkan brosurnya'), tx('Confiscated, all of them. No fine. No pay either.', 'Disita semua. Nggak ada denda. Nggak ada bayaran juga.'), { change: { money: -60 } }),
      ch(tx('Talk your way out', 'Ngeles'), tx('You talk for four minutes. "Good. And your full name?" It goes in the notebook.', 'Kamu ngomong empat menit nonstop. "Oke. Nama lengkapnya?" Dicatat di buku.'), { change: heat(8, 'Legal'), rolled: { bad: { outcome: tx('You talk for four minutes. It becomes a statement. There\'s a fine at the bottom.', 'Kamu ngomong empat menit nonstop. Ternyata itu jadi keterangan resmi. Di bawahnya ada denda.'), change: { money: -150, ...heat(10, 'Legal') } } } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-fan-spots', mood: 'trouble', trouble: 'Outrage', title: tx('A Follower Spots You', 'Ketahuan Followers'), cast: tx('A follower who is already filming', 'Followers yang sudah mulai merekam'), expression: 'Shocked',
    story: tx('A follower films you handing out WIN BIG flyers. "so THIS is how they pay rent 😭"', 'Ada followers yang merekam kamu bagi-bagi brosur MENANG BESAR. "ooh jadi INI cara dia bayar kosan 😭"'),
    choices: [
      ch(tx('Own it', 'Akui saja'), tx('"rent won\'t pay itself, take a flyer." A few people respect it. Plenty don\'t like what\'s on the flyer.', '"kosan nggak bayar sendiri, nih brosurnya." Ada yang salut. Lebih banyak yang nggak suka isi brosurnya.'), { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch(tx('Ask for deletion', 'Minta dihapus'), tx('Part two goes up within minutes: "they asked me to delete part one".', 'Beberapa menit kemudian part dua naik: "gue disuruh hapus part satu".'), { size: { haters: 2 } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-boss-bonus', mood: 'opportunity', title: tx('The Boss Has a Bonus', 'Bonus dari Bos'), cast: tx('A man in sunglasses, indoors', 'Pria berkacamata hitam di dalam ruangan'), expression: 'Smug',
    story: tx('"You\'re a natural, kid. Post the app on your page and there\'s something extra in it for you." He pats an envelope.', '"Kamu berbakat, Dek. Posting aplikasinya di akunmu, nanti ada tambahan." Dia menepuk-nepuk amplop.'),
    choices: [
      ch(tx('Post the app', 'Posting aplikasinya'), tx('The envelope is real. "were you hacked" "blink twice" "reported"', 'Amplopnya beneran ada isinya. "akunnya kena hack ya" "kalau diculik kedip dua kali" "report"'), { change: { money: 150, ...heat(8, 'Legal') }, size: { haters: 2 } }),
      ch(tx('Just the flyers', 'Brosur saja'), tx('"Shame," he says, and puts the envelope away. You get the normal rate.', '"Sayang banget," katanya, lalu menyimpan amplopnya. Kamu dibayar seperti biasa.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rain', mood: 'comedy', title: tx('Flyers in the Rain', 'Brosur Kehujanan'), cast: tx('Two hundred flyers, now one flyer', 'Dua ratus brosur, sekarang jadi satu'), expression: 'Upset',
    story: tx('It pours. Your two hundred flyers are now one large flyer. The boss texts: "still need those out today 👍"', 'Hujan deras. Dua ratus brosurmu sekarang nempel jadi satu brosur besar. Bosnya chat: "hari ini harus habis ya 👍"'),
    choices: [
      ch(tx('Make a sculpture', 'Bikin patung'), tx('You build a small wet horse. A gallery account calls it "a comment on advertising".', 'Kamu bikin kuda basah kecil. Akun galeri menyebutnya "kritik terhadap dunia periklanan".'), { size: { fans: 1 } }),
      ch(tx('Bin them, go home', 'Buang, lalu pulang'), tx('You get paid anyway. The boss never asks who took two hundred flyers at once.', 'Tetap dibayar. Bosnya nggak pernah nanya siapa yang ambil dua ratus brosur sekaligus.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rival-gang', mood: 'trouble', trouble: 'Obsession', title: tx('The Other Flyer Crew', 'Tim Brosur Sebelah'), cast: tx('A flyer crew in matching jackets', 'Tim brosur dengan jaket seragam'), expression: 'Shocked',
    story: tx('"This is OUR corner." There are four of them, in matching jackets. The jackets say CREW.', '"Ini tempat KITA." Mereka berempat, jaketnya seragam. Tulisannya KRU.'),
    choices: [
      ch(tx('Move corners', 'Pindah tempat'), tx('The next corner has a roof and a coffee stand. You don\'t tell them.', 'Di tempat baru ada atap dan tukang kopi. Kamu nggak bilang-bilang ke mereka.'), {}),
      ch(tx('Stand your ground', 'Bertahan'), tx('Ten minutes of staring. Someone films it: "turf war but it\'s coupons". One of them follows you home, on Flaunt and then a bit in real life.', 'Sepuluh menit tatap-tatapan. Ada yang merekam: "tawuran tapi rebutan lapak brosur". Salah satu dari mereka mulai ngikutin kamu, di Flaunt, lalu agak di dunia nyata.'), { change: heat(6, 'Obsession'), size: { fans: 1, haters: 1 } }),
    ],
  }),
];

const CASINO: GameEvent[] = [
  job('casino-promo', {
    id: 'casino-big-win', mood: 'opportunity', title: tx('The Big Win (Staged)', 'Menang Besar (Settingan)'), cast: tx('A casino marketer with a script', 'Marketing kasino dengan naskah'), expression: 'Smug',
    story: tx('"You win big, on camera, with our money. Post it and you keep it." She slides over a script. Page one says "[gasp]".', '"Kamu menang besar, di depan kamera, pakai uang kami. Kalau di-posting, uangnya buat kamu." Dia menyodorkan naskah. Halaman pertama tertulis "[kaget]".'),
    choices: [
      ch(tx('Film the fake win', 'Rekam kemenangan palsu'), tx('You gasp. You keep the money. "HOW do you always win??" They really believe it.', 'Kamu kaget sesuai naskah. Uangnya buat kamu. "kok lo menang TERUS sih??" Mereka beneran percaya.'), { change: { money: 300, ...heat(10, 'Legal') }, size: { haters: 1 }, rolled: { bad: { outcome: tx('A watchdog account goes through it frame by frame. The script is visible in frame 40.', 'Akun pengawas membedahnya frame demi frame. Di frame ke-40, naskahnya kelihatan.'), change: { money: 300, ...heat(16, 'Legal') }, size: { fans: -2, haters: 3 } } } }),
      ch(tx('Refuse the script', 'Tolak naskahnya'), tx('You get the base rate, and she takes the script back like it\'s a library book.', 'Kamu dibayar tarif dasar, dan dia mengambil lagi naskahnya kayak buku perpustakaan.'), {}),
    ],
  }),
  job('casino-promo', {
    id: 'casino-young-fans', mood: 'trouble', trouble: 'Outrage', title: tx('"Kids Follow You"', '"Yang Follow Kamu Anak-anak"'), cast: tx('A parents\' group with a petition', 'Grup orang tua dengan petisi'), expression: 'Upset',
    story: tx('A parents\' group has noticed that half your followers are teenagers, and that your last post was for a casino app.', 'Grup orang tua menyadari separuh followers-mu remaja, dan post terakhirmu iklan aplikasi kasino.'),
    choices: [
      ch(tx('Add age warnings', 'Tambah peringatan umur'), tx('It helps. "bit late for that" is the top reply, and it isn\'t wrong.', 'Lumayan membantu. "telat nggak sih?" jadi balasan teratas, dan memang ada benarnya.'), { change: { heat: -3 }, size: { fans: -1 } }),
      ch(tx('Ignore the petition', 'Abaikan petisinya'), tx('It doubles overnight. The next person to call is a journalist.', 'Semalam langsung dua kali lipat. Yang menelepon berikutnya wartawan.'), { change: heat(10, 'Outrage'), size: { haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-vip', mood: 'opportunity', title: tx('The VIP Invitation', 'Undangan VIP'), cast: tx('A velvet rope and a man with a list', 'Tali beludru dan pria dengan daftar tamu'), expression: 'Delighted',
    story: tx('The casino invites you to a VIP night: free chips, free shrimp, and a clock that doesn\'t work.', 'Kasinonya mengundangmu ke malam VIP: koin gratis, udang gratis, dan jam dinding yang mati.'),
    choices: [
      ch(tx('Go and play', 'Datang dan main'), tx('The chips run out faster than the night does. After that it\'s your own money.', 'Koin gratisnya habis lebih cepat dari malamnya. Setelah itu, pakai uangmu sendiri.'), { moneyRange: [-500, 1_500], change: heat(6, 'Legal') }),
      ch(tx('Go for the shrimp', 'Datang demi udang'), tx('You meet some people, eat a lot of shrimp, and go home with everything you came with.', 'Kamu kenalan dengan beberapa orang, makan banyak udang, dan pulang tanpa kurang sepeser pun.'), { size: { fans: 1 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-regulator', mood: 'trouble', trouble: 'Legal', title: tx('A Letter From the Regulator', 'Surat dari Pengawas'), cast: tx('A very official envelope', 'Amplop yang resmi banget'), expression: 'Shocked',
    story: tx('The gambling regulator has written to you, by name. There are three appendices and a deadline.', 'Lembaga pengawas perjudian menyuratimu, lengkap dengan nama. Ada tiga lampiran dan satu tenggat.'),
    choices: [
      ch(tx('Hire a lawyer', 'Sewa pengacara'), tx('Expensive and very boring. The next letter is one page, and it says thank you.', 'Mahal dan membosankan. Surat berikutnya cuma satu halaman, isinya terima kasih.'), { change: { money: -400, heat: -6 } }),
      ch(tx('Post the letter', 'Posting suratnya'), tx('"they\'re SCARED of you" The regulator prints your post and adds it as appendix four.', '"mereka TAKUT sama lo" Lembaganya nge-print post-mu dan menjadikannya lampiran keempat.'), { change: heat(14, 'Legal'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-fan-lost-money', mood: 'trouble', trouble: 'Outrage', title: tx('A Fan Lost Their Rent', 'Uang Kos Fans-mu Habis'), cast: tx('A long message from a fan', 'Pesan panjang dari seorang fans'), expression: 'Upset',
    story: tx('"i used your code and lost my rent. not mad at you. just thought you should know."', '"aku pakai kode kakak dan uang kosku habis. aku nggak marah kok. cuma pengin kakak tahu aja."'),
    choices: [
      ch(tx('Cover their rent', 'Bayarkan uang kosnya'), tx('You send it without posting about it. They write back once: "thank you."', 'Kamu transfer tanpa posting apa-apa. Dia membalas sekali: "makasih ya kak."'), { change: { money: -250, heat: -4 } }),
      ch(tx('Call it their choice', 'Bilang itu pilihannya'), tx('They don\'t answer. The next day the screenshot is everywhere.', 'Dia nggak membalas. Besoknya screenshot-nya sudah ke mana-mana.'), { change: heat(10, 'Outrage'), size: { fans: -2, haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-slot-machine', mood: 'comedy', title: tx('The Machine Likes You', 'Mesinnya Suka Sama Kamu'), cast: tx('A slot machine with too many lights', 'Mesin slot dengan terlalu banyak lampu'), expression: 'Shocked',
    story: tx('You\'re filming a pretend spin when the machine pays out a real jackpot. Marketing is cheering. Legal has sat down.', 'Kamu lagi rekaman pura-pura main, lalu mesinnya beneran keluar jackpot. Tim marketing bersorak. Tim legal langsung duduk.'),
    choices: [
      ch(tx('Keep the jackpot', 'Ambil jackpot-nya'), tx('It\'s real and it\'s yours. "yeah ok 🙄" is the top reply. The paperwork takes a month.', 'Asli, dan itu milikmu. "iya deh percaya 🙄" jadi balasan teratas. Urusan dokumennya sebulan.'), { moneyRange: [200, 2_000], change: heat(8, 'Legal') }),
      ch(tx('Donate it', 'Sumbangkan'), tx('You hand it all to the soup kitchen. "this is an ad and i\'m crying??"', 'Semuanya kamu kasih ke dapur umum. "ini iklan tapi kok gue nangis??"'), { change: { heat: -4 }, size: { fans: 2 } }),
    ],
  }),
];

// ── Milestone 6: the four new niche jobs (PLACEHOLDER writing, six cards each, as M4 asks) ──
const OPEN_MIC: GameEvent[] = [
  job('open-mic', {
    id: 'openmic-crowd-work', mood: 'opportunity', title: tx('Crowd Work', 'Ngobrol Sama Penonton'), cast: tx('A couple in the front row, first date', 'Pasangan di baris depan, kencan pertama'), expression: 'Delighted',
    story: tx('"So how long have you two been together?" "…About forty minutes." The whole room leans in.', '"Kalian udah berapa lama jadian?" "…Sekitar empat puluh menit." Seisi ruangan mendekat.'),
    choices: [
      ch(tx('Work with it', 'Olah terus'), tx('You interview them both. By the end they\'re holding hands and the room is on its feet.', 'Dua-duanya kamu wawancarai. Di akhir, mereka gandengan tangan dan penonton berdiri.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You find out he still lives with his ex. So does she. "you ended a relationship for a BIT"', 'Ternyata si cowok masih serumah sama mantannya. Si cewek baru tahu. "lo bubarin orang demi BAHAN LAWAKAN"'), size: { haters: 1 } } } }),
      ch(tx('Leave them alone', 'Jangan diganggu'), tx('You move on. A message arrives later: "thanks for not. second date\'s friday."', 'Kamu lanjut ke materi lain. Malamnya ada pesan: "makasih nggak diterusin. jumat kencan kedua."'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-bomb', mood: 'trouble', trouble: 'Burnout', title: tx('Total Silence', 'Hening Total'), cast: tx('Forty people and one cough', 'Empat puluh orang dan satu batuk'), expression: 'Upset',
    story: tx('Nothing lands. In minute three somebody coughs, and it gets a bigger laugh than you did.', 'Nggak ada yang ketawa. Di menit ketiga ada yang batuk, dan batuknya lebih lucu darimu.'),
    choices: [
      ch(tx('Joke about it', 'Jadikan bahan'), tx('"Can the cough do five minutes? I\'ll wait." They laugh. You\'re back in it.', '"Yang batuk mau naik nggak? Saya gantian duduk." Akhirnya ketawa. Kamu selamat.'), { size: { fans: 1 } }),
      ch(tx('Finish early', 'Selesai lebih cepat'), tx('You eat fries in the parking lot and go over every line in your head.', 'Kamu makan kentang goreng di parkiran sambil mengulang tiap kalimat di kepala.'), { change: heat(4, 'Burnout') }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-heckler', mood: 'trouble', trouble: 'Outrage', title: tx('The Heckler', 'Tukang Celetuk'), cast: tx('A man on his fourth drink', 'Penonton di gelas keempat'), expression: 'Smug',
    story: tx('In the middle of your best bit, a man up front yells "SAY SOMETHING FUNNY". Someone starts filming.', 'Pas materi terbaikmu, ada penonton depan yang teriak "MANA LUCUNYA". Seseorang mulai merekam.'),
    choices: [
      ch(tx('Roast him', 'Roasting balik'), tx('"Sir, your friends moved tables an hour ago." The room explodes. So does the clip.', '"Mas, temen-temennya udah pindah meja dari sejam yang lalu." Seisi ruangan pecah. Videonya juga.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('You go one line too far. The clip starts at that line. "comedian bullies fan"', 'Kamu kebablasan satu kalimat. Videonya mulai dari kalimat itu. "komika nge-bully penonton"'), change: heat(10, 'Outrage'), size: { haters: 2 } } } }),
      ch(tx('Bring him on stage', 'Ajak naik panggung'), tx('You hand him the mic. He says "um" for forty seconds and gets a kind round of applause.', 'Kamu kasih mic-nya. Dia bilang "eee" selama empat puluh detik, lalu ditepuki dengan tulus.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-scout', mood: 'opportunity', title: tx('A Scout in the Back', 'Ada Pencari Bakat'), cast: tx('Someone in a blazer, taking notes', 'Orang berblazer yang sedang mencatat'), expression: 'Delighted',
    story: tx('"Festival scout\'s here tonight," the host whispers. "You\'re next." He could have told you after.', '"Malam ini ada pencari bakat dari festival," bisik host-nya. "Habis ini kamu." Kenapa nggak nanti aja ngomongnya.'),
    choices: [
      ch(tx('Do the new material', 'Pakai materi baru'), tx('It\'s shaky and it\'s yours. The scout laughs once, out loud, and writes something down.', 'Masih goyah, tapi itu suaramu sendiri. Pencari bakatnya ketawa sekali, lepas, lalu mencatat.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The new joke dies. The scout caps the pen.', 'Materi barunya garing. Pencari bakatnya menutup pulpen.'), size: { haters: 1 } }, unique: { outcome: tx('"Have you got ten more minutes of that?" You\'re booked for a showcase, paid.', '"Yang kayak tadi, ada sepuluh menit lagi?" Kamu diundang tampil di showcase. Dibayar.'), change: { money: 120 }, size: { fans: 3 } } } }),
      ch(tx('Do the safe bit', 'Pakai materi aman'), tx('It works, because it always works. The scout nods.', 'Berhasil, karena memang selalu berhasil. Pencari bakatnya mengangguk.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-stolen', mood: 'trouble', trouble: 'Legal', title: tx('They Did Your Bit', 'Materimu Diambil'), cast: tx('The comic before you, telling your joke', 'Komika sebelum kamu, membawakan materimu'), expression: 'Shocked',
    story: tx('The comic before you is doing your joke, word for word. It\'s getting a bigger laugh than it ever got you.', 'Komika sebelum kamu membawakan materimu, kata per kata. Ketawanya lebih gede daripada waktu kamu yang bawain.'),
    choices: [
      ch(tx('Call it out online', 'Bongkar di Flaunt'), tx('Everyone who\'s ever told a joke picks a side. "receipts or it didn\'t happen"', 'Semua yang pernah ngelawak ikut milih kubu. "mana buktinya"'), { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch(tx('Write a better one', 'Tulis yang lebih bagus'), tx('You go up and open with "you\'ve all heard my first joke". It kills.', 'Kamu naik dan buka dengan "materi pertama saya tadi udah kalian dengar". Pecah.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-mic', mood: 'comedy', title: tx('The Mic Dies', 'Mic-nya Mati'), cast: tx('One very old microphone', 'Satu mic yang sudah tua banget'), expression: 'Upset',
    story: tx('The mic cuts out right before the punchline. Forty people watch your mouth move.', 'Mic-nya mati persis sebelum punchline. Empat puluh orang ngelihatin mulutmu gerak.'),
    choices: [
      ch(tx('Mime the rest', 'Pantomim sisanya'), tx('You act out the ending, including the horse. "funnier on mute" and they mean it nicely.', 'Kamu peragakan sampai habis, termasuk bagian kudanya. "lebih lucu di-mute", dan itu pujian.'), { size: { fans: 2 } }),
      ch(tx('Shout it', 'Teriak saja'), tx('The back row hears it. So does the dentist upstairs.', 'Baris belakang kedengaran. Klinik gigi di lantai atas juga.'), {}),
    ],
  }),
];

const NET_CAFE: GameEvent[] = [
  job('internet-cafe', {
    id: 'netcafe-lan', mood: 'opportunity', title: tx('LAN Night', 'Malam Mabar'), cast: tx('Thirty players and too many energy drinks', 'Tiga puluh pemain dan kebanyakan minuman energi'), expression: 'Happy',
    story: tx('The owner lets you host Friday\'s tournament. Thirty players, one $20 gift card. Two of them have stopped speaking.', 'Kamu dipercaya jadi host turnamen Jumat. Tiga puluh pemain, hadiahnya satu voucher $20. Dua di antaranya sudah nggak saling sapa.'),
    choices: [
      ch(tx('Stream the finals', 'Siarkan finalnya'), tx('You commentate like it\'s a world cup. "caster of the year" "why am i crying over a gift card"', 'Kamu jadi komentator serasa final piala dunia. "caster terbaik tahun ini" "kok gue deg-degan demi voucher"'), { size: { fans: 2 } }),
      ch(tx('Play in it', 'Ikut main'), tx('Out in round one, to a twelve-year-old who types "ez" with one finger. People enjoy that a lot.', 'Kalah di babak pertama dari bocah dua belas tahun yang ngetik "ez" pakai satu jari. Penonton suka banget.'), { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-rage', mood: 'trouble', trouble: 'Outrage', title: tx('Keyboard Thrown', 'Keyboard Melayang'), cast: tx('A regular who just lost a ranked match', 'Pelanggan tetap yang baru kalah ranked'), expression: 'Shocked',
    story: tx('A regular loses a ranked match and throws his keyboard across the room. The last key takes a while to land.', 'Pelanggan tetapmu kalah ranked, lalu melempar keyboard ke seberang ruangan. Tuts terakhirnya lama baru jatuh.'),
    choices: [
      ch(tx('Post the clip', 'Posting videonya'), tx('"the spacebar had a family 😭" He sees it. He\'s not laughing.', '"spasi juga punya keluarga woi 😭" Dia lihat. Dia nggak ketawa.'), { change: heat(5, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch(tx('Sweep up the keys', 'Sapu tuts-nya'), tx('He helps, very quietly. You find the W under a chair a week later.', 'Dia ikut bantu, diam seribu bahasa. Seminggu kemudian kamu nemu huruf W di bawah kursi.'), {}),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-pro', mood: 'opportunity', title: tx('A Pro on PC 7', 'Pro Player di PC 7'), cast: tx('A pro player on a losing streak', 'Pro player yang lagi kalah terus'), expression: 'Upset',
    story: tx('There\'s a pro practicing on PC 7, and he\'s losing. "Is this mouse broken?" It isn\'t.', 'Ada pro player latihan di PC 7, dan dia kalah terus. "Ini mouse-nya rusak ya?" Enggak.'),
    choices: [
      ch(tx('Offer a tip', 'Kasih saran'), tx('"You\'re peeking too early." He tries it. He wins. He follows you.', '"Kamu kecepetan nge-peek." Dia coba. Dia menang. Dia follow kamu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('"Who asked?" He\'s live. His chat finds your page within the hour.', '"Emang ada yang nanya?" Dia lagi live. Dalam sejam chat-nya sudah nemu akunmu.'), size: { haters: 2 } } } }),
      ch(tx('Swap his mouse', 'Ganti mouse-nya'), tx('You bring him the "tournament" mouse. It\'s the same mouse. He wins four in a row.', 'Kamu bawakan mouse "khusus turnamen". Padahal sama aja. Dia menang empat kali berturut-turut.'), { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-outage', mood: 'trouble', trouble: 'Burnout', title: tx('The Wi-Fi Goes Down', 'Wi-Fi Mati'), cast: tx('Twenty-two angry regulars', 'Dua puluh dua pelanggan yang ngamuk'), expression: 'Shocked',
    story: tx('The whole café drops offline in the middle of a tournament. Twenty-two people say "BRO" at once.', 'Satu warnet mendadak offline di tengah turnamen. Dua puluh dua orang kompak bilang "WOI".'),
    choices: [
      ch(tx('Fix it on stream', 'Perbaiki sambil live'), tx('You narrate the router reboot like a rocket launch, from your phone. When the light turns green people cheer.', 'Kamu ceritakan proses restart router kayak peluncuran roket, live dari HP. Pas lampunya hijau, semua bersorak.'), { change: heat(4, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Give out free snacks', 'Bagi camilan gratis'), tx('It buys you nine quiet minutes, which is how long the router needs.', 'Kamu dapat sembilan menit tenang. Pas dengan waktu yang dibutuhkan router-nya.'), { change: { money: -25 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-cheater', mood: 'trouble', trouble: 'Legal', title: tx('A Cheater', 'Ada yang Nge-cheat'), cast: tx('A kid with suspicious software', 'Bocah dengan program mencurigakan'), expression: 'Smug',
    story: tx('A kid in the tournament is running cheats. He sees you see it. "Fifty-fifty on the prize if you look over there."', 'Ada peserta turnamen yang pakai cheat. Dia sadar kamu lihat. "Hadiahnya bagi dua, asal Kakak lihat ke sana."'),
    choices: [
      ch(tx('Report him', 'Laporkan'), tx('He\'s out. The organizers thank you on the main stream.', 'Dia didiskualifikasi. Panitia berterima kasih padamu di siaran utama.'), { size: { fans: 1 } }),
      ch(tx('Take the split', 'Terima bagiannya'), tx('You look over there. There\'s a nice poster. The money\'s in your pocket.', 'Kamu lihat ke sana. Ada poster bagus. Uangnya sudah di kantongmu.'), { change: { money: 60, ...heat(8, 'Legal') }, rolled: { bad: { outcome: tx('The tournament stream had a camera on you. "the staff took a BRIBE??"', 'Ternyata kamera turnamen mengarah ke kamu. "karyawannya DISUAP??"'), change: heat(14, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-retro', mood: 'comedy', title: tx('The Retro Corner', 'Pojok Retro'), cast: tx('An arcade machine older than you', 'Mesin dingdong yang lebih tua darimu'), expression: 'Happy',
    story: tx('The owner finds an old arcade machine behind the coats. It works. It also eats coins and gives nothing back.', 'Pemiliknya nemu mesin dingdong tua di gudang. Masih nyala. Koin masuk, nggak ada yang keluar.'),
    choices: [
      ch(tx('Speedrun it', 'Speedrun'), tx('You set the café record. The leaderboard is a sticky note, and you\'re at the top of it.', 'Kamu cetak rekor warnet. Papan skornya kertas tempel, dan namamu paling atas.'), { size: { fans: 1 } }),
      ch(tx('Film the coin-eater', 'Rekam si pemakan koin'), tx('"it ate $40 and played a little song" People come in just to feed it.', '"nelen $40 terus nyanyi dikit" Orang-orang datang cuma buat ngasih makan mesinnya.'), { size: { fans: 2 } }),
    ],
  }),
];

const STREET_FOOD: GameEvent[] = [
  job('street-food-stall', {
    id: 'streetfood-rain', mood: 'trouble', trouble: 'Burnout', title: tx('Rain All Day', 'Hujan Seharian'), cast: tx('The sky, not letting up', 'Langit yang nggak ada jedanya'), expression: 'Upset',
    story: tx('It has rained all shift. You\'ve had two customers, and one of them wanted directions.', 'Hujan nggak berhenti sepanjang shift. Pembelimu dua orang, yang satu cuma nanya jalan.'),
    choices: [
      ch(tx('Film the rain', 'Rekam hujannya'), tx('Steam, rain, a pot of soup. "i\'ve had this on for three hours, please never sell anything"', 'Uap, hujan, sepanci sup. "udah gue puter tiga jam, tolong jangan ada yang beli"'), { size: { fans: 1 } }),
      ch(tx('Close early', 'Tutup lebih awal'), tx('You pack up and lose the afternoon. The sun comes out while you\'re locking the cart.', 'Kamu beres-beres, hilang omzet sesiang. Pas gerobaknya digembok, mataharinya keluar.'), { change: { money: -20 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-recipe', mood: 'opportunity', title: tx('Grandma Knows Better', 'Nenek Lebih Tahu'), cast: tx('A grandmother watching your hands', 'Nenek yang memperhatikan tanganmu'), expression: 'Smug',
    story: tx('An old woman has been watching you cook. "No. No, no. Move over. Who taught you this?"', 'Seorang nenek dari tadi memperhatikan kamu masak. "Bukan gitu. Aduh. Minggir. Siapa sih yang ngajarin?"'),
    choices: [
      ch(tx('Let her cook', 'Biarkan beliau masak'), tx('She runs the stall for two hours. The line doubles. "GRANDMA FOR MANAGER"', 'Dua jam lapaknya beliau pegang. Antreannya dobel. "NENEK JADI MANAJER AJA"'), { size: { fans: 2 } }),
      ch(tx('Politely say no', 'Tolak dengan sopan'), tx('She sighs, buys two, and eats them in front of you, shaking her head.', 'Beliau menghela napas, beli dua, lalu makan di depanmu sambil geleng-geleng.'), { change: { money: 10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-critic', mood: 'trouble', trouble: 'Outrage', title: tx('The Critic Orders', 'Kritikus Pesan Makanan'), cast: tx('A food critic who types while chewing', 'Kritikus yang ngetik sambil ngunyah'), expression: 'Smug',
    story: tx('A food critic orders the special. One bite, and she starts typing. She\'s still typing.', 'Seorang kritikus makanan pesan menu spesial. Satu gigitan, lalu dia mulai ngetik. Sampai sekarang belum berhenti.'),
    choices: [
      ch(tx('Ask what she thinks', 'Tanya pendapatnya'), tx('She tells you, on camera, for nine minutes. Half the comments agree with her.', 'Dia jawab, di depan kamera, sembilan menit. Setengah komentar setuju sama dia.'), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx('The review calls your stall "a dare". "i\'d still eat there tbh"', 'Di ulasannya, lapakmu disebut "uji nyali". "gue sih tetep mau makan di situ"'), change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: tx('"The best thing I\'ve eaten in this city." By six, the line goes around the corner.', '"Makanan terenak di kota ini." Jam enam, antreannya sudah sampai tikungan.'), change: { money: 80 }, size: { fans: 3 } } } }),
      ch(tx('Give her free dessert', 'Kasih pencuci mulut gratis'), tx('She accepts it, finishes it, and writes that the dessert was free.', 'Dia terima, dia habiskan, lalu dia tulis bahwa pencuci mulutnya gratis.'), { change: { money: -10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-tourists', mood: 'opportunity', title: tx('A Busload of Tourists', 'Satu Bus Turis'), cast: tx('Forty tourists and one flag', 'Empat puluh turis dan satu bendera'), expression: 'Delighted',
    story: tx('A tour bus stops right in front of the stall. Forty hungry people get off, already filming.', 'Bus wisata berhenti persis di depan lapak. Empat puluh orang lapar turun, semuanya sudah merekam.'),
    choices: [
      ch(tx('Serve everyone', 'Layani semuanya'), tx('You sell out, down to the napkins. Forty phones post your stall.', 'Ludes, sampai ke tisunya. Lapakmu masuk ke empat puluh HP.'), { change: { money: 70 }, size: { fans: 2 } }),
      ch(tx('Put on a show', 'Bikin pertunjukan'), tx('You flip things that don\'t need flipping. The guide adds you to the route.', 'Kamu lempar-lempar bahan yang nggak perlu dilempar. Pemandunya memasukkanmu ke rute tur.'), { size: { fans: 2 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-inspector', mood: 'trouble', trouble: 'Legal', title: tx('The Health Inspector', 'Petugas Kesehatan'), cast: tx('A health inspector with a clipboard', 'Petugas dinas kesehatan dengan papan jalan'), expression: 'Shocked',
    story: tx('A health inspector shows up unannounced. The fridge thermometer says it\'s Tuesday.', 'Petugas dinas kesehatan datang mendadak. Termometer kulkasnya menunjukkan angka yang nggak mungkin.'),
    choices: [
      ch(tx('Show her everything', 'Tunjukkan semuanya'), tx('You open every lid. She finds the thermometer, fines you a little, and passes you.', 'Semua tutup kamu buka. Dia nemu termometernya, kasih denda kecil, lalu kamu lolos.'), { change: { money: -30 } }),
      ch(tx('Offer a sample', 'Tawari cicip'), tx('"Noted," she says, and notes it. You can hear the pen.', '"Dicatat," katanya, dan beneran dicatat. Suara pulpennya kedengaran.'), { change: heat(8, 'Legal'), rolled: { bad: { outcome: tx('There\'s a warning notice on the stall by noon. Customers take photos with it.', 'Siangnya ada surat peringatan nempel di lapak. Pembeli pada foto di depannya.'), change: heat(12, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-gull', mood: 'comedy', title: tx('The Seagull', 'Burung Camar'), cast: tx('One seagull with no fear', 'Seekor camar yang nggak kenal takut'), expression: 'Shocked',
    story: tx('A seagull lands on the counter, looks you in the eye, and takes a whole wrap.', 'Seekor camar mendarat di meja, menatap matamu, lalu mengambil satu porsi utuh.'),
    choices: [
      ch(tx('Film the thief', 'Rekam pencurinya'), tx('"he had a reservation" The gull gets more followers from it than you do.', '"dia udah reservasi kak" Followers baru si camar lebih banyak dari kamu.'), { size: { fans: 2 } }),
      ch(tx('Chase it', 'Kejar'), tx('You run half a block. It eats the wrap on a lamppost, watching you.', 'Kamu lari setengah blok. Dia makan di atas tiang lampu sambil ngelihatin kamu.'), {}),
    ],
  }),
];

const GYM: GameEvent[] = [
  job('gym-front-desk', {
    id: 'gym-transformation', mood: 'opportunity', title: tx('One Year Later', 'Setahun Kemudian'), cast: tx('A member with an old photo', 'Member dengan foto lama'), expression: 'Delighted',
    story: tx('A member shows you a photo. A year ago she couldn\'t manage the stairs up here. "Could you tell people about it? It might help someone."', 'Seorang member menunjukkan foto. Setahun lalu, naik tangga ke sini saja dia nggak kuat. "Bisa diceritain ke orang-orang nggak? Siapa tahu ada yang terbantu."'),
    choices: [
      ch(tx('Make the video', 'Bikin videonya'), tx('You film her taking the stairs two at a time. "crying at my desk, signing up tomorrow"', 'Kamu rekam dia naik tangga dua-dua. "nangis di meja kantor, besok gue daftar gym"'), { size: { fans: 2 } }),
      ch(tx('Suggest she keeps it', 'Sarankan disimpan sendiri'), tx('You tell her what comment sections are like. She thinks, then hugs you. "Just for me, then."', 'Kamu ceritakan kolom komentar itu kayak apa. Dia mikir, lalu memelukmu. "Ya udah, buat aku aja."'), { change: { heat: -2 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-influencer-clash', mood: 'trouble', trouble: 'Obsession', title: tx('Tripod Wars', 'Perang Tripod'), cast: tx('Two gym creators and one squat rack', 'Dua kreator gym dan satu rak squat'), expression: 'Shocked',
    story: tx('Two creators have set up tripods at the same squat rack. "I was here first." "I tagged it first." Neither is squatting.', 'Dua kreator pasang tripod di rak squat yang sama. "Gue duluan di sini." "Gue duluan nge-tag." Nggak ada yang squat.'),
    choices: [
      ch(tx('Make a filming schedule', 'Bikin jadwal rekaman'), tx('Ten minutes each. It works. One of them posts that you\'re "literally the gym police".', 'Sepuluh menit seorang. Berhasil. Salah satunya posting kalau kamu "polisi gym".'), { size: { fans: 1, haters: 1 } }),
      ch(tx('Film the standoff', 'Rekam ributnya'), tx('"tripods at dawn" It goes around. Now you have two enemies and they\'ve made up.', '"duel tripod" Videonya nyebar. Sekarang musuhmu dua, dan mereka sudah baikan.'), { change: heat(5, 'Obsession'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-mirror-filmer', mood: 'trouble', trouble: 'Obsession', title: tx('Filming in the Locker Room', 'Ngerekam di Ruang Ganti'), cast: tx('A man with a phone and no shame', 'Orang dengan HP dan tanpa rasa malu'), expression: 'Upset',
    story: tx('"Someone\'s filming in the locker room. Are you going to do something?" Everyone at the desk is looking at you.', '"Ada yang ngerekam di ruang ganti. Kok didiemin?" Semua orang di meja depan ngelihatin kamu.'),
    choices: [
      ch(tx('Ban him, calmly', 'Keluarkan dia, tenang'), tx('You delete the video and cancel his card. He rants about you from the parking lot. The members clap.', 'Videonya kamu suruh hapus, kartunya kamu cabut. Dia ngomel soal kamu dari parkiran. Para member tepuk tangan.'), { size: { fans: 1, haters: 1 } }),
      ch(tx('Look busy', 'Pura-pura sibuk'), tx('A member posts about it, by name. Yours, not his.', 'Seorang member posting soal ini, lengkap dengan nama. Namamu, bukan nama dia.'), { change: heat(6, 'Obsession'), size: { haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-6am', mood: 'comedy', title: tx('The 6 a.m. Regular', 'Langganan Jam 6 Pagi'), cast: tx('Gary, 71, there before the lights are on', 'Pak Gary, 71, datang sebelum lampu nyala'), expression: 'Delighted',
    story: tx('Gary, 71, has never missed a 6 a.m. Today he puts a protein bar on your desk. "Could I be in one of your videos? Just the once."', 'Pak Gary, 71, nggak pernah absen jam 6 pagi. Hari ini dia taruh protein bar di mejamu. "Saya boleh ikut di videomu nggak? Sekali aja."'),
    choices: [
      ch(tx('Make him the star', 'Jadikan bintangnya'), tx('"Meet Gary. He opens the gym." "GARY WHAT\'S YOUR ROUTINE" He reads every comment out loud.', '"Kenalin, Pak Gary. Beliau yang buka gym." "PAK GARY SPILL RUTINITASNYA" Semua komentarnya beliau baca keras-keras.'), { size: { fans: 2 } }),
      ch(tx('Say maybe next time', 'Bilang lain kali'), tx('"No rush," says Gary, and goes to warm up. There\'s another protein bar tomorrow.', '"Santai," kata Pak Gary, lalu pemanasan. Besoknya ada protein bar lagi.'), {}),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-guru', mood: 'trouble', trouble: 'Legal', title: tx('The Shake Salesman', 'Penjual Shake'), cast: tx('A man with a cooler full of unlabeled bottles', 'Orang dengan kotak es berisi botol tanpa label'), expression: 'Smug',
    story: tx('A man is selling shakes by the lockers. The bottles have no labels. "Ten percent for you if you were never here."', 'Ada orang jualan shake di dekat loker. Botolnya tanpa label. "Sepuluh persen buat kamu, asal kamu nggak lihat apa-apa."'),
    choices: [
      ch(tx('Show him the door', 'Antar ke pintu'), tx('You carry the cooler out for him. A member films it and says finally.', 'Kotak esnya kamu bawakan sampai luar. Seorang member merekam sambil bilang "akhirnya".'), { size: { fans: 1 } }),
      ch(tx('Take the ten percent', 'Ambil sepuluh persennya'), tx('It\'s cash, in a shaker cup. Somebody\'s going to ask what was in those.', 'Uang tunai, ditaruh di botol shaker. Cepat atau lambat bakal ada yang nanya isinya apa.'), { change: { money: 50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-burnout', mood: 'trouble', trouble: 'Burnout', title: tx('Double Shift', 'Shift Dobel'), cast: tx('Your manager, apologizing in advance', 'Manajermu, minta maaf duluan'), expression: 'Upset',
    story: tx('"The evening person\'s sick. Any chance you could stay?" Your manager is already making you a coffee.', '"Yang jaga sore sakit. Bisa lanjut nggak?" Manajermu sudah mulai bikinin kamu kopi.'),
    choices: [
      ch(tx('Stay', 'Lanjut'), tx('Extra pay. You wipe down the same treadmill twice and don\'t notice.', 'Bayaran tambahan. Kamu mengelap treadmill yang sama dua kali tanpa sadar.'), { change: { money: 30, ...heat(5, 'Burnout') } }),
      ch(tx('Go home', 'Pulang'), tx('You take the coffee with you. You\'re asleep before it\'s cold.', 'Kopinya kamu bawa pulang. Belum dingin, kamu sudah tidur.'), { change: { heat: -2 } }),
    ],
  }),
];

export const JOB_EVENTS: GameEvent[] = [...STORE, ...WAITER, ...FACTORY, ...BOUTIQUE, ...PHOTOSHOOT, ...LOOKBOOK, ...CHARITY, ...FESTIVAL, ...FLYER, ...CASINO, ...OPEN_MIC, ...NET_CAFE, ...STREET_FOOD, ...GYM];
