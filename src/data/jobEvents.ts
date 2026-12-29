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
    story: tx('The store\'s slushie machine is broken and pouring blue slush all over the floor. A customer is already filming it.', 'Mesin es serut toko rusak dan ngucurin es biru ke seluruh lantai. Ada pelanggan yang sudah merekam.'),
    choices: [
      ch(tx('Film it yourself', 'Rekam sendiri'), tx('You post the mess as "pov: minimum wage" and it takes off. "the way you just STOOD there 😭"', 'Kamu posting kekacauannya dengan judul "pov: gaji UMR" dan langsung rame. "lo malah BERDIRI DOANG 😭"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Your manager sees the video first, makes you mop until closing, and doesn\'t pay you for the shift.', 'Manajermu lihat videonya duluan, menyuruhmu ngepel sampai tutup, dan nggak membayar shift ini.'), change: { money: -35 }, size: { fans: 1 } } } }),
      ch(tx('Mop it up quietly', 'Pel diam-diam'), tx('You mop for an hour, and your white sneakers turn blue.', 'Kamu ngepel satu jam, dan sepatu putihmu jadi biru.'), {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-famous-customer', mood: 'opportunity', title: tx('@nova.void Buys Gum', '@nova.void Beli Permen Karet'), cast: tx('@nova.void, sunglasses at 11 p.m.', '@nova.void, pakai kacamata hitam jam 11 malam'), expression: 'Shocked',
    story: tx('@nova.void, a famous creator, comes in wearing sunglasses at 11 p.m. to buy a pack of gum. You\'re the only one who recognizes her.', '@nova.void, kreator terkenal, masuk pakai kacamata hitam jam 11 malam buat beli permen karet. Cuma kamu yang mengenalinya.'),
    choices: [
      ch(tx('Ask for a selfie', 'Minta selfie'), tx('She agrees to a quick one. It\'s so blurry you can only make out her sunglasses, and it still takes off.', 'Dia mau, asal cepat. Fotonya blur, cuma kacamatanya yang kelihatan, tapi tetap rame.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('She says no, then posts that she can\'t even buy gum in peace. Her fans figure out which store it was.', 'Dia menolak, lalu posting kalau beli permen karet saja nggak bisa tenang. Fans-nya langsung tahu tokonya.'), size: { haters: 2 } } } }),
      ch(tx('Just sell the gum', 'Layani seperti biasa'), tx('You treat her like any other customer. She likes that and follows you on her way out.', 'Kamu layani dia seperti pelanggan lain. Dia suka, lalu follow kamu waktu keluar.'), { size: { fans: 1 } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-3am-philosopher', mood: 'comedy', title: tx('The 3 a.m. Philosopher', 'Filsuf Jam 3 Pagi'), cast: tx('A man holding one banana', 'Bapak-bapak dengan satu pisang'), expression: 'Smug',
    story: tx('At 3 a.m., a man buying one banana asks you: "Your followers. If you put the phone down, do they still exist?" He wants to debate it.', 'Jam 3 pagi, bapak yang beli satu pisang bertanya: "Followers kamu itu, kalau HP-nya ditaruh, mereka masih ada nggak?" Dia mau berdebat.'),
    choices: [
      ch(tx('Record the debate', 'Rekam debatnya'), tx('He wins easily, and the comments already have a slogan for him: "banana guy for president"', 'Dia menang telak, dan komentarnya sudah bikin slogan buat dia: "bapak pisang for presiden"'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Just sell the banana', 'Scan pisangnya saja'), tx('He pays, tells you to think about it, and leaves. You think about it for the rest of your shift.', 'Dia bayar, bilang "coba dipikirin ya, Dek", lalu pergi. Kamu kepikiran sampai shift selesai.'), {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-fan-shoplifter', mood: 'trouble', trouble: 'Obsession', title: tx('Your Fan Is Shoplifting', 'Fans-mu Mengutil'), cast: tx('A teen in a homemade shirt with your face on it', 'Remaja dengan kaus sablonan bergambar wajahmu'), expression: 'Upset',
    story: tx('You catch a teen stealing chips. "wait. you\'re {player.handle}??" Under their hoodie is a homemade shirt with your face on it.', 'Kamu memergoki remaja mencuri keripik. "bentar. lo {player.handle} kan??" Di balik hoodie-nya ada kaus sablonan bergambar wajahmu.'),
    choices: [
      ch(tx('Report them', 'Laporkan'), tx('You report them, and their friends start calling you a snitch online.', 'Kamu laporkan, dan teman-temannya menyebutmu "si cepu" di internet.'), { size: { haters: 1 } }),
      ch(tx('Let them go', 'Biarkan pergi'), tx('They post "my fave is SO nice irl", and you pay for the chips yourself.', 'Dia posting "idola gue aslinya baik BANGET", dan keripiknya kamu yang bayar.'), { hiddenCost: true, change: { money: -20 }, size: { fans: 1 }, rolled: { bad: { outcome: tx('Your manager finds it on the security camera and shares it with the staff, and someone leaks the video.', 'Manajermu melihatnya di CCTV dan mengirimnya ke grup karyawan, lalu ada yang membocorkan videonya.'), change: { money: -35, ...heat(6, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-scratch-card', mood: 'opportunity', title: tx('A Customer\'s Winning Ticket', 'Kupon Menang Punya Pelanggan'), cast: tx('A scratch card, already scratched', 'Kupon gosok yang sudah digosok'), expression: 'Delighted',
    story: tx('A customer left a scratch card on the counter, and it\'s a winner. It isn\'t a fortune, but it\'s decent money.', 'Pelanggan ketinggalan kupon gosok di kasir, dan ternyata menang. Nggak banyak banget, tapi lumayan.'),
    choices: [
      ch(tx('Run after them', 'Kejar orangnya'), tx('You catch them at the bus stop and they tip you. A stranger films it, and people praise you for being honest.', 'Kekejar di halte dan kamu dikasih tip. Ada yang merekam, dan orang memuji kejujuranmu.'), { change: { money: 15 }, size: { fans: 1 } }),
      ch(tx('Keep it', 'Simpan sendiri'), tx('You keep the money, but you feel guilty around customers all week.', 'Uangnya kamu simpan, tapi seminggu ini kamu merasa bersalah tiap ketemu pelanggan.'), { change: { money: 60 }, rolled: { bad: { outcome: tx('The customer comes back for it with a cousin who studies law. You return the card, apologize, and pay their bus fare.', 'Orangnya balik bawa sepupu anak hukum. Kuponnya kamu kembalikan, plus minta maaf dan ongkos pulang.'), change: { money: -10, ...heat(4, 'Legal') } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-tiktok-manager', mood: 'comedy', title: tx('Darren Wants to Go Viral', 'Pak Darren Mau Viral'), cast: tx('Darren, your manager, 52', 'Pak Darren, manajermu, 52 tahun'), expression: 'Upset',
    story: tx('Your manager, Darren, wants the store to go viral. He has printed out a dance and wants you to do it by the hot dog roller.', 'Pak Darren, manajermu, mau toko ini viral. Dia sudah print koreografi dan mau kamu joget di depan mesin sosis.'),
    choices: [
      ch(tx('Do the dance', 'Joget'), tx('You\'re stiff, but Darren dances behind you with all his heart, and the video spreads.', 'Kamu kaku, tapi Pak Darren joget sepenuh hati di belakangmu, dan videonya nyebar.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Politely refuse', 'Tolak baik-baik'), tx('Darren does the dance alone and makes you film it twice.', 'Pak Darren joget sendiri dan menyuruhmu merekam sampai dua kali.'), {}),
    ],
  }),
];

// ── Waiting tables ($40, anyone) ─────────────────────────────
const WAITER: GameEvent[] = [
  job('waiting-tables', {
    id: 'strange-customer', mood: 'comedy', title: tx('The Guy in the Cape', 'Pria Berjubah'), cast: tx('A customer in a full-length cape', 'Pelanggan dengan jubah sampai lantai'), expression: 'Shocked',
    story: tx('A customer in a cape orders "the usual" and won\'t explain, but you\'ve never seen him before.', 'Pelanggan berjubah pesan "yang biasa" dan nggak mau menjelaskan, padahal kamu belum pernah lihat dia.'),
    choices: [
      ch(tx('Ask your manager', 'Tanya manajer'), tx('Your manager knows him and brings him a plain omelet. He doesn\'t leave you a tip.', 'Manajermu kenal dia dan membawakan telur dadar polos. Kamu nggak dikasih tip.'), {}),
      ch(tx('Film him for content', 'Rekam buat konten'), tx('The man in the cape is a hit. Then he sees the video and sends you a handwritten letter asking you to take it down.', 'Pria berjubah itu langsung rame. Lalu dia lihat videonya dan minta dihapus lewat surat tulisan tangan.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('He turns out to have 400K followers and a lawyer, and he posts your face to complain about you.', 'Ternyata dia punya 400 ribu followers dan pengacara, dan dia posting wajahmu buat protes.'), change: heat(10, 'Legal'), size: { fans: -2, haters: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-proposal', mood: 'opportunity', title: tx('A Proposal at Table Six', 'Lamaran di Meja Enam'), cast: tx('A nervous man and a ring inside a soufflé', 'Pria gugup dan cincin di dalam soufflé'), expression: 'Happy',
    story: tx('A man at table six wants to propose, and the ring is hidden in a soufflé. The soufflé is starting to collapse, and he\'s panicking.', 'Pria di meja enam mau melamar, dan cincinnya disembunyikan di soufflé. Soufflé-nya mulai kempes, dan dia panik.'),
    choices: [
      ch(tx('Rush the soufflé over', 'Cepat antar soufflé-nya'), tx('The soufflé arrives in one piece and she says yes. He tips you double, and they tag you in their post.', 'Soufflé-nya sampai dengan selamat dan lamarannya diterima. Tip-mu dobel, dan mereka nge-tag kamu.'), { change: { money: 30 }, size: { fans: 1 } }),
      ch(tx('Film the proposal', 'Rekam lamarannya'), tx('She asks to talk outside instead of answering. The awkward video gets a lot of attention: "NOT IN FRONT OF THE SOUFFLÉ 💀"', 'Bukannya menjawab, dia ngajak bicara di luar. Video canggungnya jadi rame: "KASIAN SOUFFLÉ-NYA 💀"'), { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('She says no. They ask you to delete the video, you refuse, and people think that\'s cruel.', 'Dia ditolak. Mereka minta videonya dihapus, kamu menolak, dan orang menganggapmu tega.'), change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: tx('She says yes, loves the video, and pays you to film the wedding too.', 'Lamarannya diterima, dia suka videonya, dan kamu dibayar buat merekam nikahannya juga.'), change: { money: 80 }, size: { fans: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-exposure', mood: 'trouble', trouble: 'Outrage', title: tx('He Won\'t Pay the Bill', 'Nggak Mau Bayar'), cast: tx('A creator with 2,000 followers and a ring light', 'Kreator dengan 2.000 followers dan ring light'), expression: 'Upset',
    story: tx('A creator with 2,000 followers ate three courses and refuses to pay. He offers you a shout-out instead.', 'Kreator dengan 2.000 followers makan tiga menu dan nggak mau bayar. Dia menawarkan shout-out sebagai gantinya.'),
    choices: [
      ch(tx('Make him pay', 'Suruh bayar'), tx('He pays, then posts a complaint about your "hostile service". Only eleven people agree with him.', 'Dia bayar, lalu posting keluhan soal "pelayanan yang nggak ramah". Cuma sebelas orang yang setuju.'), { size: { haters: 1 } }),
      ch(tx('Post his unpaid bill', 'Posting tagihannya'), tx('People laugh at him: "PAY YOUR BILL KING". By dinner, his friends have found your page and are attacking you.', 'Orang ngetawain dia: "BAYAR DULU BOS". Menjelang malam, teman-temannya nemu akunmu dan menyerangmu.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-critic', mood: 'trouble', trouble: 'Burnout', title: tx('The Food Critic', 'Kritikus Makanan'), cast: tx('A critic who only orders beige food', 'Kritikus yang cuma pesan makanan warna krem'), expression: 'Shocked',
    story: tx('A famous food critic is at table two, and your manager is very nervous about how you\'ll serve her.', 'Kritikus makanan terkenal duduk di meja dua, dan manajermu gugup banget soal pelayananmu.'),
    choices: [
      ch(tx('Give your very best', 'Kerahkan semuanya'), tx('Your service is perfect and the review mentions you by name, but you\'re so tired that you sleep through two alarms.', 'Pelayananmu sempurna dan namamu disebut di ulasannya, tapi kamu capek banget sampai bablas dua alarm.'), { change: { money: 40, ...heat(6, 'Burnout') }, size: { fans: 1 } }),
      ch(tx('Serve her as usual', 'Layani seperti biasa'), tx('The review only says "a waiter was present", but your manager is happy enough to frame it.', 'Di ulasannya cuma tertulis "ada pelayan", tapi manajermu saking senangnya langsung membingkainya.'), {}),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-tray', mood: 'comedy', title: tx('The Tray Drop', 'Nampan Jatuh'), cast: tx('Eleven glasses, briefly airborne', 'Sebelas gelas, sempat terbang'), expression: 'Shocked',
    story: tx('You drop a tray of eleven glasses in a quiet restaurant. Everyone stares, and one small child claps.', 'Kamu menjatuhkan nampan berisi sebelas gelas di restoran yang hening. Semua menoleh, dan seorang anak tepuk tangan.'),
    choices: [
      ch(tx('Take a bow', 'Membungkuk'), tx('Everyone claps along with the kid, and someone posts the video. "the BOW 😭"', 'Semua ikut tepuk tangan, dan ada yang posting videonya. "SEMPET-SEMPETNYA NUNDUK 😭"'), { size: { fans: 1 } }),
      ch(tx('Blame a wet floor', 'Bilang lantainya basah'), tx('Your manager checks and the floor is dry, so the glasses come out of your pay.', 'Manajermu cek dan lantainya kering, jadi gelasnya dipotong dari gajimu.'), { hiddenCost: true, change: { money: -15 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-recognised', mood: 'trouble', trouble: 'Obsession', title: tx('Table Four Knows You', 'Meja Empat Kenal Kamu'), cast: tx('Four fans and a birthday cake', 'Empat fans dan kue ulang tahun'), expression: 'Shocked',
    story: tx('Four fans booked a table because you work here. They brought a cake with your face on it and want you to join them.', 'Empat fans reservasi karena kamu kerja di sini. Mereka bawa kue bergambar wajahmu dan ngajak kamu makan bareng.'),
    choices: [
      ch(tx('Eat the cake', 'Makan kuenya'), tx('You eat a slice of your own forehead while four phones film it, and they tag the restaurant.', 'Kamu makan sepotong jidatmu sendiri sambil direkam empat HP, lalu mereka nge-tag restorannya.'), { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch(tx('Keep working', 'Tetap kerja'), tx('They leave a good tip but only one star, because you wouldn\'t eat the cake.', 'Tip-nya gede tapi bintangnya cuma satu, karena kamu nggak mau makan kuenya.'), { size: { fans: -1 } }),
    ],
  }),
];

// ── Factory shift ($75, 2 slots, anyone) ─────────────────────
const FACTORY: GameEvent[] = [
  job('factory', {
    id: 'factory-asmr', mood: 'opportunity', title: tx('Conveyor Belt ASMR', 'ASMR Ban Berjalan'), cast: tx('A conveyor belt that sounds amazing', 'Ban berjalan yang suaranya enak banget'), expression: 'Delighted',
    story: tx('Your factory machine makes a very satisfying click-thunk sound that would do well online, but phones aren\'t allowed at work.', 'Mesin pabrikmu bunyinya klik-duk, enak banget didengar dan cocok buat konten, tapi HP dilarang di area produksi.'),
    choices: [
      ch(tx('Secretly record it', 'Rekam diam-diam'), tx('People find the sound relaxing and use it to fall asleep: "loop this for 10 hours pls"', 'Orang merasa rileks dan memakainya buat tidur: "bikin versi 10 jam dong kak"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You get caught with your phone, and you receive a written warning and an unpaid break.', 'Kamu ketahuan bawa HP, lalu dapat surat peringatan dan istirahatmu nggak dibayar.'), change: { money: -30, ...heat(4, 'Legal') } } } }),
      ch(tx('Follow the rules', 'Ikuti aturan'), tx('You put your phone away and enjoy the sound by yourself for the rest of the shift.', 'HP-mu tetap disimpan, dan kamu menikmati bunyinya sendiri sampai shift selesai.'), {}),
    ],
  }),
  job('factory', {
    id: 'factory-overtime', mood: 'trouble', trouble: 'Burnout', title: tx('Overtime Again', 'Lembur Lagi'), cast: tx('A supervisor with a clipboard', 'Supervisor dengan papan jalan'), expression: 'Upset',
    story: tx('Your supervisor asks you to stay for a second shift at one and a half times the pay. You\'re already exhausted.', 'Supervisormu minta kamu lanjut satu shift lagi dengan bayaran satu setengah kali. Kamu sudah capek banget.'),
    choices: [
      ch(tx('Take the overtime', 'Ambil lemburnya'), tx('You earn good money, but you\'re so tired that you fall asleep on the bus and miss your stop.', 'Uangnya lumayan, tapi saking capeknya kamu ketiduran di bus sampai terminal terakhir.'), { change: { money: 60, ...heat(8, 'Burnout') } }),
      ch(tx('Go home', 'Pulang'), tx('You sleep for twelve hours and feel much better.', 'Kamu tidur dua belas jam dan merasa jauh lebih segar.'), { change: { heat: -3 } }),
    ],
  }),
  job('factory', {
    id: 'factory-coworker-fan', mood: 'comedy', title: tx('Big Tony Is a Fan', 'Bang Tony Ternyata Fans'), cast: tx('Big Tony, forklift operator', 'Bang Tony, operator forklift'), expression: 'Happy',
    story: tx('Big Tony, a coworker who has never spoken to you, turns out to be a fan. He asks how you get your brows to look so good.', 'Bang Tony, rekan kerja yang belum pernah ngomong sama kamu, ternyata fans-mu. Dia tanya gimana caranya alismu bisa rapi.'),
    choices: [
      ch(tx('Give him a makeover', 'Dandani dia'), tx('You film Tony\'s makeover. He looks incredible, and people love him: "TONY WE LOVE YOU"', 'Kamu rekam makeover Bang Tony. Dia jadi ganteng banget, dan orang-orang suka: "BANG TONY WE LOVE YOU"'), { size: { fans: 2 }, flag: 'friend:tony' }),
      ch(tx('Give him tips privately', 'Kasih tips diam-diam'), tx('You write the steps on a note for him, and by Friday his brows look perfect.', 'Kamu tulis caranya di kertas kecil, dan hari Jumat alisnya sudah sempurna.'), {}),
    ],
  }),
  job('factory', {
    id: 'factory-safety', mood: 'trouble', trouble: 'Legal', title: tx('The Safety Inspector', 'Inspektur Keselamatan'), cast: tx('A safety inspector who follows you', 'Inspektur keselamatan yang follow kamu'), expression: 'Shocked',
    story: tx('A safety inspector saw your video about working at the factory. She found three safety violations in it, and two of them are yours.', 'Inspektur keselamatan nonton videomu soal kerja di pabrik. Dia menemukan tiga pelanggaran, dan dua di antaranya kamu.'),
    choices: [
      ch(tx('Delete the video', 'Hapus videonya'), tx('She closes the case, but your fans keep asking where the video went.', 'Kasusnya dia tutup, tapi fans-mu terus nanya videonya ke mana.'), { size: { fans: -1 } }),
      ch(tx('Say you were joking', 'Bilang itu bercanda'), tx('She doesn\'t believe you, reports the violations, and gives you a fine.', 'Dia nggak percaya, melaporkan pelanggarannya, dan memberimu denda.'), { hiddenCost: true, change: { money: -50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('factory', {
    id: 'factory-lunch', mood: 'comedy', title: tx('Someone Ate Your Lunch', 'Bekalmu Dimakan Orang'), cast: tx('A sticky note that says "SOME PEOPLE."', 'Catatan tempel bertuliskan "ADA AJA ORANG."'), expression: 'Smug',
    story: tx('Someone ate your lunch from the break-room fridge again. An angry note on the door shows that you\'re not the only victim.', 'Bekalmu di kulkas pantry dimakan orang lagi. Ada catatan marah di pintunya, berarti korbannya bukan cuma kamu.'),
    choices: [
      ch(tx('Post about the thief', 'Jadikan konten'), tx('You post "Who Ate My Lunch, part 1", and within an hour the comments have a list of suspects.', 'Kamu posting "Siapa yang Makan Bekal Gue, part 1", dan sejam kemudian komentarnya sudah punya daftar tersangka.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('The thief was your supervisor\'s nephew, and your working hours get cut because of the post.', 'Pelakunya keponakan supervisor, dan jam kerjamu dikurangi gara-gara post itu.'), change: { money: -40 } }, unique: { outcome: tx('The thief confesses on camera with an apology cake, and even the night shift gets teary.', 'Pelakunya ngaku di depan kamera sambil bawa kue permintaan maaf, sampai anak shift malam ikut terharu.'), size: { fans: 3 } } } }),
      ch(tx('Bring two lunches', 'Bawa dua bekal'), tx('Someone eats both lunches, and the note on the fridge now says "THANK YOU."', 'Dua-duanya dimakan orang, dan catatan di kulkas sekarang bertuliskan "MAKASIH."'), { change: { money: -10 } }),
    ],
  }),
  job('factory', {
    id: 'factory-defect', mood: 'opportunity', title: tx('The Defect Bin', 'Kotak Barang Cacat'), cast: tx('A bin of slightly wrong products', 'Satu kotak barang yang ada cacatnya dikit'), expression: 'Delighted',
    story: tx('The factory is throwing out a box of rejected products that look completely fine. Your supervisor says you can have them.', 'Pabrik mau membuang satu kotak barang reject yang kelihatannya baik-baik saja. Kata supervisormu boleh kamu ambil.'),
    choices: [
      ch(tx('Unbox them online', 'Unboxing di Flaunt'), tx('The comments zoom in on every inch looking for the defect, but nobody can find it.', 'Komentarnya sibuk zoom sana-sini mencari cacatnya, tapi nggak ada yang nemu.'), { size: { fans: 1 } }),
      ch(tx('Sell them', 'Jual'), tx('You make decent money. One buyer complains that the left one is slightly bigger than the right.', 'Uangnya lumayan. Satu pembeli protes karena yang kiri agak lebih besar dari yang kanan.'), { change: { money: 50 } }),
    ],
  }),
];

// ── Boutique shift ($30, Fashion) ────────────────────────────
const BOUTIQUE: GameEvent[] = [
  job('boutique-shift', {
    id: 'boutique-sasha', mood: 'trouble', trouble: 'Outrage', title: tx('{rival} Comes Shopping', '{rival} Datang Belanja'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'), expression: 'Smug',
    story: tx('{rival.handle} comes into the shop where you work, asks you to find something original, and hints that you wouldn\'t know what that is.', '{rival.handle} masuk ke toko tempatmu kerja, minta dicarikan yang original, dan menyindir kamu nggak tahu itu apa.'),
    choices: [
      ch(tx('Help {rival.him} politely', 'Layani dengan sopan'), tx('You find {rival.him} the perfect coat. {rival.She} can\'t find anything to complain about and leaves annoyed.', 'Kamu carikan mantel yang pas banget. Dia nggak bisa komplain apa-apa dan pergi sambil kesal.'), { change: { heat: -2 } }),
      ch(tx('Pick ugly clothes', 'Pilihkan yang jelek'), tx('{rival.She} posts the outfit, {rival.his} fans hate it, and by evening they know you chose it.', 'Dia posting outfit-nya, fans-nya nggak suka, dan sorenya mereka tahu kamu yang memilih.'), { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 }, flag: 'feud:sasha' }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-tags-on', mood: 'trouble', trouble: 'Legal', title: tx('The "Unworn" Dress', 'Gaun yang "Belum Dipakai"'), cast: tx('A customer, leaving a trail of glitter', 'Pelanggan yang meninggalkan jejak glitter'), expression: 'Upset',
    story: tx('A customer wants to return a dress she says she never wore. It\'s covered in glitter, and you saw her dancing in it on Flaunt.', 'Pelanggan mau retur gaun yang katanya belum pernah dipakai. Penuh glitter, dan kamu lihat dia joget pakai itu di Flaunt.'),
    choices: [
      ch(tx('Refuse the return', 'Tolak retur-nya'), tx('She asks for someone else, so you call your manager, who has seen the video too and also refuses.', 'Dia minta dilayani orang lain, jadi kamu panggil manajermu, yang juga sudah nonton videonya dan ikut menolak.'), { size: { haters: 1 } }),
      ch(tx('Post her video', 'Posting videonya'), tx('You post her dance next to her return slip. People laugh, but her lawyer sees it too.', 'Kamu posting video jogetnya bareng struk returnya. Orang-orang ketawa, tapi pengacaranya juga lihat.'), { change: heat(8, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-window', mood: 'opportunity', title: tx('Decorate the Shop Window', 'Tata Etalase'), cast: tx('Two bare mannequins and a deadline', 'Dua manekin polos dan satu tenggat'), expression: 'Delighted',
    story: tx('The person who decorates the shop window quit this morning. Your manager gives you one hour to do it instead.', 'Penata etalase toko resign tadi pagi. Manajermu memberimu waktu satu jam buat menggantikannya.'),
    choices: [
      ch(tx('Try something bold', 'Coba yang berani'), tx('People stop to take photos of your window, and one of them misses the bus for it.', 'Orang-orang berhenti buat memotret etalasemu, sampai ada yang ketinggalan bus.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The window worries people so much that a customer asks if everyone\'s okay, and your manager takes it down.', 'Etalasenya bikin orang khawatir sampai ada yang nanya apa semua baik-baik saja, jadi manajermu membongkarnya.'), change: { money: -15 } }, unique: { outcome: tx('A trend account names yours the window of the week, and your manager puts you in charge of it from now on.', 'Akun tren memilih etalasemu jadi yang terbaik minggu ini, dan mulai sekarang kamu yang mengurusnya.'), size: { fans: 3 }, flag: 'job:window-stylist' } } }),
      ch(tx('Keep it classic', 'Main aman'), tx('You use a simple beige coat and bag, and the coat sells that afternoon.', 'Kamu pasang mantel dan tas krem yang sederhana, dan sorenya mantelnya laku.'), { change: { money: 10 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-steal-fit', mood: 'comedy', title: tx('"I Want What You\'re Wearing"', '"Aku Mau yang Kamu Pakai"'), cast: tx('A customer pointing at all of you', 'Pelanggan yang menunjuk kamu dari atas ke bawah'), expression: 'Smug',
    story: tx('A customer wants to buy everything you\'re wearing. Half of it is from this shop, but you found the rest on a sidewalk.', 'Pelanggan mau beli semua yang kamu pakai. Setengahnya dari toko ini, tapi setengahnya lagi kamu nemu di pinggir jalan.'),
    choices: [
      ch(tx('Sell her similar clothes', 'Jual yang mirip'), tx('You put together a similar outfit from the shop, and she buys all of it.', 'Kamu susun outfit yang mirip dari toko, dan dia borong semuanya.'), { change: { money: 25 } }),
      ch(tx('Tell the truth', 'Jujur aja'), tx('You tell her you found half of it on a sidewalk. She posts that as a fashion tip, and people take it seriously.', 'Kamu bilang setengahnya nemu di pinggir jalan. Dia posting itu sebagai tips fashion, dan orang menganggapnya serius.'), { size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-dressing-room', mood: 'trouble', trouble: 'Obsession', title: tx('Fitting Room Three', 'Kamar Pas Nomor Tiga'), cast: tx('A fan behind a curtain', 'Seorang fans di balik tirai'), expression: 'Shocked',
    story: tx('A fan has been in the fitting room for two hours, trying on everything you\'ve ever worn in a post. Other customers are waiting.', 'Seorang fans sudah dua jam di kamar pas, nyobain semua yang pernah kamu pakai di post. Pelanggan lain menunggu.'),
    choices: [
      ch(tx('Ask them to leave', 'Minta dia keluar'), tx('They leave quietly, then give the shop a one-star review that\'s all about you.', 'Dia pergi baik-baik, lalu kasih toko ini ulasan satu bintang yang isinya soal kamu.'), { size: { fans: -1 } }),
      ch(tx('Take a photo together', 'Foto bareng'), tx('They\'re thrilled and post the photo, but the caption tells everyone when you work.', 'Dia senang banget dan posting fotonya, tapi caption-nya membocorkan jam kerjamu.'), { change: heat(8, 'Obsession'), size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-discount', mood: 'opportunity', title: tx('Staff Discount Day', 'Hari Diskon Karyawan'), cast: tx('A rail marked 70% off', 'Rak bertuliskan diskon 70%'), expression: 'Delighted',
    story: tx('Staff get 70% off today only, and the jacket you\'ve wanted for a month is included.', 'Hari ini saja karyawan dapat diskon 70%, dan jaket yang kamu incar sebulan ini termasuk.'),
    choices: [
      ch(tx('Buy the jacket', 'Beli jaketnya'), tx('The jacket fits perfectly, but it costs you most of today\'s pay.', 'Jaketnya pas banget, tapi menghabiskan hampir semua gajimu hari ini.'), { change: { money: -30 }, size: { fans: 1 } }),
      ch(tx('Don\'t buy it', 'Jangan beli'), tx('You try it on, put it back, and save your money. The next customer buys it.', 'Kamu coba, kamu balikin, dan uangmu aman. Pelanggan berikutnya yang beli.'), {}),
    ],
  }),
];

// ── Paid photoshoot ($400, Rising, Beloved/Relatable) ────────
const PHOTOSHOOT: GameEvent[] = [
  job('paid-photoshoot', {
    id: 'shoot-diva-photographer', mood: 'trouble', trouble: 'Burnout', title: tx('Marco Won\'t Stop Shooting', 'Marco Nggak Mau Berhenti'), cast: tx('Marco, photographer, one name only', 'Marco, fotografer, namanya cuma satu kata'), expression: 'Upset',
    story: tx('You\'ve been modeling for five hours, and Marco, the photographer, still wants more photos. You\'re exhausted.', 'Kamu sudah lima jam jadi model, dan Marco, fotografernya, masih mau foto lagi. Kamu capek banget.'),
    choices: [
      ch(tx('Keep going', 'Lanjut terus'), tx('One of the next photos is the best anyone has ever taken of you, but your feet are numb.', 'Salah satu foto berikutnya jadi foto terbaikmu sepanjang masa, tapi kakimu mati rasa.'), { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Ask for a break', 'Minta istirahat'), tx('Marco complains about losing the light, ends the day early, and pays you less.', 'Marco ngeluh cahayanya keburu hilang, mengakhiri hari lebih cepat, dan membayarmu lebih sedikit.'), { hiddenCost: true, change: { money: -50 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-retouch', mood: 'trouble', trouble: 'Outrage', title: tx('Where Did Your Ears Go?', 'Telingamu ke Mana?'), cast: tx('The final photos, missing two ears', 'Foto final, kurang dua telinga'), expression: 'Shocked',
    story: tx('The brand released your photos, but they edited them so much that your ears are gone. People are making fun of it.', 'Brand-nya merilis fotomu, tapi editannya kebangetan sampai telingamu hilang. Orang-orang ngetawain.'),
    choices: [
      ch(tx('Post the original', 'Posting foto aslinya'), tx('You post the real photo and the comments throw a party: "THE EARS ARE BACK". The brand isn\'t happy about it.', 'Kamu posting foto aslinya dan komentarnya langsung pesta: "TELINGANYA BALIK". Brand-nya nggak senang.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The brand says you broke the contract and keeps part of your fee.', 'Brand-nya bilang kamu melanggar kontrak dan menahan sebagian bayaranmu.'), change: { money: -150, ...heat(6, 'Legal') }, size: { fans: 1 } } } }),
      ch(tx('Say nothing', 'Diam saja'), tx('People assume you asked for the editing, so you get all the blame.', 'Orang mengira kamu yang minta diedit begitu, jadi kamu yang kena semprot.'), { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-bts', mood: 'opportunity', title: tx('Behind the Scenes', 'Di Balik Layar'), cast: tx('A bored intern with a phone', 'Anak magang yang bosan, pegang HP'), expression: 'Delighted',
    story: tx('An intern filmed you doing the worm between shots to keep warm. The clip is more fun than the brand\'s own campaign.', 'Anak magang merekam kamu joget ulat di sela foto biar nggak kedinginan. Videonya lebih seru dari kampanye brand-nya.'),
    choices: [
      ch(tx('Post the clip', 'Posting videonya'), tx('People like your dance more than the whole campaign, and even Marco likes the post.', 'Orang lebih suka jogetmu daripada seluruh kampanyenya, dan Marco pun kasih like.'), { size: { fans: 2 } }),
      ch(tx('Ask to delete it', 'Minta dihapus'), tx('The intern says it\'s deleted, but they never touched their phone.', 'Anak magangnya bilang sudah dihapus, padahal HP-nya nggak disentuh.'), {}),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-late-payment', mood: 'trouble', trouble: 'Legal', title: tx('You Haven\'t Been Paid', 'Bayaranmu Belum Masuk'), cast: tx('An accounts department with one reply', 'Bagian keuangan dengan satu jawaban'), expression: 'Upset',
    story: tx('You still haven\'t been paid for your last shoot. For a month, the accounts team has only said that it\'s being processed.', 'Bayaran foto yang lalu belum masuk juga. Sudah sebulan bagian keuangannya cuma bilang sedang diproses.'),
    choices: [
      ch(tx('Keep asking politely', 'Tagih baik-baik'), tx('After six friendly emails they pay you, but they take off a "processing fee".', 'Setelah enam email yang ramah, kamu dibayar, tapi dipotong "biaya proses".'), { hiddenCost: true, change: { money: -40 } }),
      ch(tx('Name them publicly', 'Sebut nama mereka'), tx('Other unpaid creators join in, and you get paid within an hour. Then their lawyer writes to you.', 'Kreator lain yang belum dibayar ikut bicara, dan sejam kemudian kamu dibayar. Lalu pengacaranya menyuratimu.'), { change: heat(10, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-wardrobe-fail', mood: 'comedy', title: tx('Your Zipper Broke', 'Ritsletingmu Rusak'), cast: tx('A zipper that has given up', 'Ritsleting yang sudah menyerah'), expression: 'Shocked',
    story: tx('The zipper on the main outfit breaks during the shoot, and the stylist is missing. All you can find is a stapler.', 'Ritsleting baju utamanya rusak pas pemotretan, dan stylist-nya entah ke mana. Yang ada cuma stapler.'),
    choices: [
      ch(tx('Staple it shut', 'Staples aja'), tx('The staples hold as long as you don\'t turn around, and you get a small bonus for saving the shoot.', 'Staplesnya kuat asal kamu nggak balik badan, dan kamu dapat bonus kecil karena menyelamatkan pemotretan.'), { change: { money: 40 } }),
      ch(tx('Wear it backward', 'Pakai terbalik'), tx('The client loves it that way and shoots the whole set with the outfit backward.', 'Kliennya malah suka, dan semuanya difoto dengan baju terbalik.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('The client doesn\'t like it, so you have to redo the shoot tomorrow without pay.', 'Kliennya nggak suka, jadi besok kamu harus foto ulang tanpa dibayar.'), change: { money: -100 } }, unique: { outcome: tx('The brand sells the backward version, names it after you, and pays you a small royalty.', 'Brand-nya menjual versi terbaliknya, menamainya pakai namamu, dan memberimu royalti kecil.'), change: { money: 100 }, size: { fans: 2 } } } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-landmark', mood: 'trouble', trouble: 'Legal', title: tx('Nobody Got a Permit', 'Nggak Ada yang Urus Izin'), cast: tx('A production manager, sweating', 'Manajer produksi yang keringatan'), expression: 'Upset',
    story: tx('You\'re shooting at a famous landmark, but nobody asked for permission, and security is walking over.', 'Kamu lagi pemotretan di tempat ikonik, tapi nggak ada yang urus izin, dan petugas mulai mendekat.'),
    choices: [
      ch(tx('Leave now', 'Pergi sekarang'), tx('You move the shoot to a parking garage. You\'re paid less, but nobody gets a fine.', 'Pemotretannya pindah ke gedung parkir. Bayaranmu turun, tapi nggak ada yang kena denda.'), { hiddenCost: true, change: { money: -50 } }),
      ch(tx('Keep shooting', 'Lanjut foto'), tx('The photos are stunning, but security writes down your name.', 'Fotonya luar biasa, tapi petugas mencatat namamu.'), { change: heat(10, 'Legal'), size: { fans: 2 } }),
    ],
  }),
];

// ── Lookbook shoot ($900, Influencer, Fashion) ───────────────
const LOOKBOOK: GameEvent[] = [
  job('lookbook-shoot', {
    id: 'lookbook-designer-tantrum', mood: 'trouble', trouble: 'Burnout', title: tx('The Designer Walked Out', 'Desainernya Kabur'), cast: tx('A designer, halfway to the parking lot', 'Desainer yang sudah setengah jalan ke parkiran'), expression: 'Shocked',
    story: tx('The designer got angry about the lighting and walked out of the shoot. Now thirty people are waiting for you to do something.', 'Desainernya marah soal lampu lalu pergi. Sekarang tiga puluh orang menunggu kamu melakukan sesuatu.'),
    choices: [
      ch(tx('Direct the shoot yourself', 'Ambil alih'), tx('You finish on time. The designer comes back, takes the credit, and pays you extra to stay quiet about it.', 'Selesai tepat waktu. Desainernya balik, mengaku itu karyanya, dan membayarmu lebih supaya diam.'), { change: { money: 150, ...heat(8, 'Burnout') }, size: { fans: 1 } }),
      ch(tx('Wait for the designer', 'Tunggu desainernya'), tx('The designer comes back four hours later, calm again, and the shoot finally starts.', 'Empat jam kemudian desainernya balik, sudah tenang, dan pemotretannya baru mulai.'), { change: heat(4, 'Burnout') }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-couture', mood: 'comedy', title: tx('The Dress Has a Bodyguard', 'Gaun yang Punya Bodyguard'), cast: tx('A dress with its own security', 'Gaun dengan pengamanan pribadi'), expression: 'Shocked',
    story: tx('You\'re wearing a dress that costs more than a house and has its own bodyguard. You feel a sneeze coming.', 'Kamu memakai gaun yang lebih mahal dari rumah dan punya bodyguard sendiri. Tiba-tiba kamu mau bersin.'),
    choices: [
      ch(tx('Hold it and pose', 'Tahan, lalu pose'), tx('You hold it in, and your watery eyes make the photos look emotional and beautiful.', 'Kamu tahan, dan matamu yang berkaca-kaca bikin fotonya kelihatan penuh perasaan.'), { size: { fans: 2 } }),
      ch(tx('Secretly post the dress', 'Bocorkan gaunnya'), tx('Everyone is talking about the dress by lunch, but your contract said not to show it.', 'Siangnya semua orang membahas gaunnya, padahal kontrakmu melarang menunjukkannya.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('The brand says you broke the contract, takes back your fee, and sends you legal letters.', 'Brand-nya bilang kamu melanggar kontrak, menarik bayaranmu, dan mengirim surat dari pengacara.'), change: { money: -400, ...heat(12, 'Legal') }, size: { fans: 1 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-editor', mood: 'opportunity', title: tx('An Editor on Set', 'Ada Editor di Lokasi'), cast: tx('A magazine editor who blinks very slowly', 'Editor majalah yang kedipnya pelan banget'), expression: 'Happy',
    story: tx('A powerful magazine editor is watching the shoot without saying a word, and the stylist thinks it\'s about you.', 'Editor majalah yang berpengaruh mengamati pemotretan tanpa bicara, dan kata stylist-nya itu soal kamu.'),
    choices: [
      ch(tx('Introduce yourself', 'Perkenalkan diri'), tx('She only says "We\'ll see", but the stylist tells you that means she loves you.', 'Dia cuma bilang "Kita lihat nanti", tapi kata stylist-nya itu artinya dia suka banget sama kamu.'), { size: { fans: 2 }, flag: 'contact:editor', rolled: { bad: { outcome: tx('She coldly says she already knows who you are, and the stylist starts avoiding you.', 'Dengan dingin dia bilang sudah tahu kamu siapa, dan stylist-nya mulai menjauhimu.'), size: { haters: 1 } } } }),
      ch(tx('Focus on your work', 'Fokus kerja'), tx('After the shoot, you find a card with her phone number on your chair.', 'Setelah pemotretan, ada kartu berisi nomor teleponnya di kursimu.'), { size: { fans: 1 }, flag: 'contact:editor' }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-real-fur', mood: 'trouble', trouble: 'Outrage', title: tx('That Fur Is Real', 'Itu Bulu Asli'), cast: tx('A coat that used to be several animals', 'Mantel yang dulunya beberapa ekor hewan'), expression: 'Upset',
    story: tx('The last outfit is a coat, and the label says it\'s real fur. Your name will be printed under the photo.', 'Outfit terakhirnya mantel, dan di labelnya tertulis bulu asli. Namamu bakal dicetak di bawah fotonya.'),
    choices: [
      ch(tx('Refuse to wear it', 'Tolak memakainya'), tx('They cut your fee, but an assistant tells people you refused, and fans send you thank-you drawings of foxes.', 'Bayaranmu dipotong, tapi seorang asisten cerita kalau kamu menolak, dan fans mengirimimu gambar rubah sebagai ucapan makasih.'), { hiddenCost: true, change: { money: -200 }, size: { fans: 2 } }),
      ch(tx('Wear it anyway', 'Tetap pakai'), tx('You\'re paid in full with a bonus, but people are angry and send you photos of foxes.', 'Kamu dibayar penuh plus bonus, tapi orang-orang marah dan mengirimimu foto rubah.'), { change: { money: 200, ...heat(12, 'Outrage') }, size: { fans: -1, haters: 3 } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-other-model', mood: 'trouble', trouble: 'Outrage', title: tx('The Other Model Blocks You', 'Model Lain Menghalangimu'), cast: tx('A model with 9M followers', 'Model dengan 9 juta followers'), expression: 'Smug',
    story: tx('The other model has nine million followers and keeps stepping into your light on purpose. She has done it five times.', 'Model yang satu lagi punya sembilan juta followers dan sengaja terus menghalangi cahayamu. Sudah lima kali.'),
    choices: [
      ch(tx('Pose better than her', 'Kalahkan posenya'), tx('The photographer uses your photos instead of hers, and she insults you in her story.', 'Fotografernya pakai fotomu, bukan fotonya, dan dia mengejekmu di story.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch(tx('Offer her a snack', 'Tawari camilan'), tx('She was just hungry. She cheers up and calls you her new best friend in front of nine million followers.', 'Ternyata dia cuma lapar. Dia jadi ceria dan menyebutmu bestie barunya di depan sembilan juta followers.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('She calls you "the only nice one" in a video that insults everyone else on set, and now they\'re angry at you too.', 'Dia menyebutmu "satu-satunya yang baik" di video yang menjelekkan semua orang di lokasi, dan mereka jadi ikut kesal sama kamu.'), size: { haters: 2 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-afterparty', mood: 'opportunity', title: tx('The Wrap Party', 'Pesta Penutupan'), cast: tx('Fashion people and very small food', 'Orang-orang fashion dan makanan mungil'), expression: 'Delighted',
    story: tx('Important fashion people are at the party after the shoot. You\'re tired, but it\'s a good chance to meet them.', 'Orang-orang penting dunia fashion ada di pesta setelah pemotretan. Kamu capek, tapi ini kesempatan kenalan.'),
    choices: [
      ch(tx('Talk to everyone', 'Ngobrol sama semua orang'), tx('You make three useful contacts, but you go home with sore feet.', 'Kamu dapat tiga kenalan penting, tapi pulang dengan kaki lecet.'), { change: heat(6, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Leave early', 'Pulang duluan'), tx('You go home, eat a proper meal, and rest.', 'Kamu pulang, makan yang benar, lalu istirahat.'), { size: { fans: 1 } }),
    ],
  }),
];


// ── Reputation jobs (Milestone 5) ────────────────────────────
const CHARITY: GameEvent[] = [
  job('charity-drive', {
    id: 'charity-mayor', mood: 'opportunity', title: tx('The Mayor Shows Up', 'Pak Wali Kota Datang'), cast: tx('The mayor and two photographers', 'Pak Wali Kota dan dua fotografer'), expression: 'Happy',
    story: tx('The mayor has come to the soup kitchen for a photo and wants to stand next to you.', 'Pak Wali Kota datang ke dapur umum buat foto dan mau berdiri di sebelahmu.'),
    choices: [
      ch(tx('Pose with the mayor', 'Foto bareng'), tx('The photo is in the local paper, and your aunt shares it four times.', 'Fotonya masuk koran lokal, dan tantemu nge-share empat kali.'), { size: { fans: 2 } }),
      ch(tx('Keep serving soup', 'Lanjut bagi-bagi sup'), tx('You keep working in the background of every photo, and people respect you for it. "priorities ✅"', 'Di semua foto kamu tetap kerja di belakang, dan orang menghargainya. "prioritasnya bener ✅"'), { size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-donation-box', mood: 'comedy', title: tx('Nobody Is Donating', 'Nggak Ada yang Nyumbang'), cast: tx('A donation box shaped like a sad dog', 'Kotak sumbangan berbentuk anjing sedih'), expression: 'Upset',
    story: tx('After three hours, your donation box, which is shaped like a sad dog, only has two coins and a button in it.', 'Setelah tiga jam, kotak sumbanganmu yang berbentuk anjing sedih cuma berisi dua koin dan satu kancing.'),
    choices: [
      ch(tx('Do the dog\'s voice', 'Isi suara anjingnya'), tx('You beg for coins in a sad dog voice. Kids drag their parents over, and the box is full by four.', 'Kamu minta sumbangan pakai suara anjing sedih. Anak-anak menyeret orang tuanya, dan jam empat kotaknya penuh.'), { size: { fans: 2 } }),
      ch(tx('Donate your own money', 'Isi pakai uangmu'), tx('You put in $20. A kid sees you and asks their mom to give something too.', 'Kamu masukkan $20. Seorang anak melihat dan minta mamanya ikut nyumbang.'), { change: { money: -20 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-clout-accusation', mood: 'trouble', trouble: 'Outrage', title: tx('"Doing Charity for Clout"', 'Dituduh Amal Demi Konten'), cast: tx('An anonymous account with a magnifying glass', 'Akun anonim berfoto kaca pembesar'), expression: 'Upset',
    story: tx('An anonymous account says you only volunteer to get attention, but you never even posted about it.', 'Akun anonim bilang kamu jadi relawan cuma demi konten, padahal kamu belum pernah posting soal ini.'),
    choices: [
      ch(tx('Stay quiet', 'Diam saja'), tx('People point out that you never posted about it, and the account goes private.', 'Orang-orang bilang kamu nggak pernah posting soal itu, dan akunnya langsung digembok.'), { size: { fans: 1 } }),
      ch(tx('Post a defense', 'Bela diri di post'), tx('Now you really have posted about volunteering, so people think the account was right.', 'Sekarang kamu beneran posting soal jadi relawan, jadi orang mengira akun itu benar.'), { change: heat(4, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-old-lady', mood: 'opportunity', title: tx('Three Hundred Scarves', 'Tiga Ratus Syal'), cast: tx('A 94-year-old who knits faster than you type', 'Nenek 94 tahun yang rajutannya lebih cepat dari ketikanmu'), expression: 'Delighted',
    story: tx('An old lady has knitted three hundred scarves for charity and asks if you can help them go viral.', 'Seorang nenek merajut tiga ratus syal buat amal dan minta kamu bantu bikin viral.'),
    choices: [
      ch(tx('Feature her scarves', 'Promosikan syalnya'), tx('The scarves sell out in an hour, strangers start calling her grandma, and she gives you a scarf.', 'Syalnya ludes dalam sejam, orang-orang ikut memanggil beliau nenek, dan kamu dikasih satu syal.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Resellers buy all the scarves and sell them for three times the price, and people blame you.', 'Syalnya diborong reseller dan dijual tiga kali lipat, dan orang menyalahkanmu.'), size: { haters: 1 } }, unique: { outcome: tx('A fashion brand wants her scarves. You negotiate a good price for her, and she insists on paying you.', 'Ada brand fashion yang mau syalnya. Kamu bantu nego harga bagus, dan beliau maksa memberimu bagian.'), change: { money: 200 }, size: { fans: 2 } } } }),
      ch(tx('Just buy one', 'Beli satu saja'), tx('It\'s itchy but very warm, and she puts it on you herself before you go.', 'Gatal tapi hangat banget, dan beliau sendiri yang memakaikannya ke kamu.'), { change: { money: -15 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-burnout', mood: 'trouble', trouble: 'Burnout', title: tx('Too Many Good Causes', 'Kebanyakan Acara Amal'), cast: tx('Your calendar, fully booked', 'Kalendermu yang penuh'), expression: 'Upset',
    story: tx('You agreed to help at every charity event in town, and two of them are at the same time tomorrow. You\'re worn out.', 'Kamu mengiyakan semua acara amal di kota, dan besok ada dua yang jamnya bareng. Kamu sudah kecapekan.'),
    choices: [
      ch(tx('Cancel some of them', 'Batalkan beberapa'), tx('You apologize to four organizers. Most of them understand, and you finally get some sleep.', 'Kamu minta maaf ke empat panitia. Kebanyakan maklum, dan akhirnya kamu bisa tidur.'), { change: { heat: -4 } }),
      ch(tx('Do all of them', 'Datangi semuanya'), tx('You make it to every event and the organizers cheer, but by the last one you can\'t stand up straight.', 'Semua acara kamu datangi dan panitianya bersorak, tapi di acara terakhir punggungmu sudah susah lurus.'), { change: heat(8, 'Burnout'), size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-sasha-shows-up', mood: 'comedy', title: tx('{rival} Volunteers Too', '{rival} Ikut Jadi Relawan'), cast: tx('{rival.handle} (rival), holding a ladle', '{rival.handle} (rival), memegang centong'), expression: 'Smug',
    story: tx('{rival} comes to the soup kitchen with a film crew and serves one man the same bowl eleven times to get a good shot.', '{rival} datang ke dapur umum bawa kru dan menyajikan sup yang sama ke satu bapak sebelas kali demi rekaman bagus.'),
    choices: [
      ch(tx('Just keep working', 'Lanjut kerja saja'), tx('In the background of {rival.his} video, people can see you serving sixty people, and they praise you instead.', 'Di latar belakang videonya kelihatan kamu melayani enam puluh orang, jadi malah kamu yang dipuji.'), { size: { fans: 2 } }),
      ch(tx('Film {rival.him} doing it', 'Rekam kelakuannya'), tx('Your video spreads and people make fun of {rival.him}: "let him EAT". {rival.She} knows you filmed it.', 'Videomu nyebar dan orang ngetawain dia: "kasian bapaknya LAPER". Dia tahu kamu yang merekam.'), { change: heat(4, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
];

const FESTIVAL: GameEvent[] = [
  job('festival-crew', {
    id: 'festival-backstage', mood: 'opportunity', title: tx('Backstage With the Headliner', 'Di Belakang Panggung'), cast: tx('A headliner who needs a sandwich', 'Bintang utama yang butuh roti lapis'), expression: 'Delighted',
    story: tx('You bring the festival\'s main singer a sandwich, and they ask for your name. Nearby, people are getting ready for a dance-off.', 'Kamu bawakan roti lapis ke penyanyi utama festival, dan dia tanya namamu. Di dekat situ, orang-orang siap-siap dance-off.'),
    choices: [
      ch(tx('Ask for a photo', 'Minta foto'), tx('They pose with their mouth full, and people are jealous of your job.', 'Dia berpose dengan mulut penuh, dan orang-orang iri sama kerjaanmu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Photos aren\'t allowed backstage, so security takes your phone and you aren\'t paid for the shift.', 'Di belakang panggung dilarang foto, jadi HP-mu disita petugas dan shift ini nggak dibayar.'), change: { money: -60 } } } }),
      ch(tx('Tell them your name', 'Sebutkan namamu'), tx('During the show, the singer dedicates a song to the person who brought the sandwich, and the crowd cheers.', 'Di atas panggung, dia mempersembahkan satu lagu buat yang ngasih roti lapis, dan penonton bersorak.'), { size: { fans: 1 } }),
      ch(tx('Enter the dance-off', 'Ikut dance-off'), tx('You\'re signed up for the dance-off. You\'ll find it in Action → Special.', 'Kamu sudah terdaftar di dance-off. Cek di Action → Spesial.'), { opensSpecial: 'dance-off' }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-mud', mood: 'comedy', title: tx('Your Shoe Is Lost in the Mud', 'Sepatumu Hilang di Lumpur'), cast: tx('Mud, in every direction', 'Lumpur, ke segala arah'), expression: 'Upset',
    story: tx('The rain turned the festival into a swamp. An hour ago your left shoe got stuck in the mud, and you can\'t find it.', 'Hujan bikin festivalnya jadi rawa. Sejam yang lalu sepatu kirimu tersangkut di lumpur dan belum ketemu.'),
    choices: [
      ch(tx('Film the search', 'Rekam pencariannya'), tx('By evening, a dozen strangers who saw your video are digging in the mud with you.', 'Sorenya, belasan orang nggak dikenal yang nonton videomu ikut menggali lumpur.'), { size: { fans: 2 } }),
      ch(tx('Buy new boots', 'Beli sepatu bot'), tx('Only one stall sells boots, so it charges you far too much.', 'Cuma ada satu kios yang jual bot, jadi harganya mahal banget.'), { change: { money: -45 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-lost-kid', mood: 'opportunity', title: tx('A Lost Kid', 'Anak Hilang'), cast: tx('A small kid with a very big balloon', 'Anak kecil dengan balon super besar'), expression: 'Happy',
    story: tx('A small kid with a huge balloon is alone at your gate and has lost their mom.', 'Ada anak kecil bawa balon besar sendirian di gerbangmu, terpisah dari mamanya.'),
    choices: [
      ch(tx('Help find their mom', 'Bantu cari mamanya'), tx('You find her in ten minutes. She recognizes you and posts a long thank-you.', 'Sepuluh menit kemudian mamanya ketemu. Dia kenal kamu dan posting ucapan terima kasih yang panjang.'), { size: { fans: 2 } }),
      ch(tx('Call security', 'Panggil petugas'), tx('Security finds the mom quickly, and the kid gives you the balloon as a thank-you.', 'Petugas cepat menemukan mamanya, dan anaknya memberimu balon sebagai tanda terima kasih.'), {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-fan-mob', mood: 'trouble', trouble: 'Obsession', title: tx('Recognized at the Gate', 'Ketahuan di Gerbang'), cast: tx('A crowd of your followers in glitter', 'Kerumunan followers-mu, penuh glitter'), expression: 'Shocked',
    story: tx('You\'re checking tickets at the festival gate when fans recognize you and start lining up to meet you.', 'Kamu lagi ngecek tiket di gerbang festival waktu fans mengenalimu dan mulai antre buat ketemu.'),
    choices: [
      ch(tx('Take quick selfies', 'Selfie cepat'), tx('You take forty selfies in ten minutes, but the people waiting to get in are angry.', 'Kamu selfie empat puluh kali dalam sepuluh menit, tapi yang antre masuk jadi marah.'), { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch(tx('Keep checking tickets', 'Tetap cek tiket'), tx('You keep the line moving, but one fan posts that you were cold.', 'Antreannya tetap lancar, tapi satu fans posting kalau kamu jutek.'), { size: { fans: -1 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-overtime', mood: 'trouble', trouble: 'Burnout', title: tx('The 18-Hour Shift', 'Shift 18 Jam'), cast: tx('A crew boss with a megaphone', 'Bos kru dengan toa'), expression: 'Upset',
    story: tx('The night crew didn\'t show up, so your boss offers you double pay to keep working until 4 a.m.', 'Kru malam nggak datang, jadi bosmu menawarkan bayaran dobel kalau kamu kerja sampai jam 4 pagi.'),
    choices: [
      ch(tx('Stay until four', 'Tetap sampai jam empat'), tx('You earn double, but you\'re exhausted and your ears are ringing.', 'Kamu dibayar dobel, tapi capek banget dan telingamu berdenging.'), { change: { money: 110, ...heat(8, 'Burnout') } }),
      ch(tx('Go home', 'Pulang'), tx('Your boss understands, and you\'re asleep by midnight.', 'Bosmu maklum, dan tengah malam kamu sudah tidur.'), {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-stage-dive', mood: 'comedy', title: tx('A Singer Jumps at You', 'Penyanyi Loncat ke Arahmu'), cast: tx('A singer, already in the air', 'Penyanyi yang sudah telanjur melayang'), expression: 'Shocked',
    story: tx('A singer jumps off the stage expecting the crowd to catch them, but they jumped the wrong way and only you are there.', 'Penyanyinya loncat dari panggung supaya ditangkap penonton, tapi salah arah dan di situ cuma ada kamu.'),
    choices: [
      ch(tx('Catch the singer', 'Tangkap'), tx('You catch them mid-chorus, they keep singing, and people say you deserve a raise.', 'Ketangkap, dia lanjut nyanyi, dan kata orang kamu harus naik gaji.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You both fall over, but nobody is hurt. All week, people ask if you\'ve dropped anyone lately.', 'Kalian jatuh bareng, tapi nggak ada yang luka. Seminggu penuh orang nanya, "hari ini jatuhin siapa?"'), size: { fans: 1, haters: 2 } } } }),
      ch(tx('Dodge', 'Menghindar'), tx('The singer lands safely on a pile of bean bags and finishes the song.', 'Dia mendarat dengan aman di tumpukan bean bag, lalu menyelesaikan lagunya.'), {}),
    ],
  }),
];

const FLYER: GameEvent[] = [
  job('flyer-promo', {
    id: 'flyer-what-app', mood: 'comedy', title: tx('What Does the App Do?', 'Ini Aplikasi Apa?'), cast: tx('A curious grandmother', 'Nenek yang penasaran'), expression: 'Shocked',
    story: tx('A grandmother asks what the app on your flyer does. The flyer only says WIN BIG, and you don\'t know either.', 'Seorang nenek nanya aplikasi di brosurmu buat apa. Di brosurnya cuma tertulis MENANG BESAR, dan kamu juga nggak tahu.'),
    choices: [
      ch(tx('Make something up', 'Ngarang jawaban'), tx('You say it\'s for recipes, so she downloads it and asks you where to find the soups.', 'Kamu bilang buat resep, jadi beliau langsung download dan nanya bagian sup di mana.'), { change: heat(3, 'Legal') }),
      ch(tx('Admit you don\'t know', 'Ngaku nggak tahu'), tx('She likes your honesty, gives you some candy, and uses the flyer for her shopping list.', 'Beliau suka kejujuranmu, ngasih kamu permen, dan memakai brosurnya buat daftar belanja.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-police', mood: 'trouble', trouble: 'Legal', title: tx('An Officer Reads the Flyer', 'Polisi Membaca Brosurnya'), cast: tx('A police officer, reading slowly', 'Polisi yang bacanya pelan-pelan'), expression: 'Upset',
    story: tx('A police officer reads your flyer carefully and asks who you work for. The app may not be legal.', 'Seorang polisi membaca brosurmu dengan teliti dan nanya kamu kerja buat siapa. Aplikasinya mungkin nggak legal.'),
    choices: [
      ch(tx('Hand over the flyers', 'Serahkan brosurnya'), tx('The officer takes all your flyers. You don\'t get a fine, but you don\'t get paid either.', 'Polisinya menyita semua brosurmu. Kamu nggak kena denda, tapi juga nggak dibayar.'), { hiddenCost: true, change: { money: -60 } }),
      ch(tx('Talk your way out', 'Ngeles'), tx('The officer lets you go, but writes down your full name.', 'Kamu dilepas, tapi nama lengkapmu dicatat.'), { change: heat(8, 'Legal'), rolled: { bad: { outcome: tx('You talk too much, and what you say gets you a fine.', 'Kamu kebanyakan ngomong, dan omonganmu malah bikin kamu kena denda.'), change: { money: -150, ...heat(10, 'Legal') } } } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-fan-spots', mood: 'trouble', trouble: 'Outrage', title: tx('A Follower Spots You', 'Ketahuan Followers'), cast: tx('A follower who is already filming', 'Followers yang sudah mulai merekam'), expression: 'Shocked',
    story: tx('One of your followers is filming you hand out flyers for a gambling app and making fun of you for needing the money.', 'Ada followers yang merekam kamu bagi-bagi brosur aplikasi judi dan ngeledek kamu lagi butuh uang.'),
    choices: [
      ch(tx('Admit needing the money', 'Akui butuh uang'), tx('You say you have rent to pay. Some people respect that, but more dislike what you\'re advertising.', 'Kamu bilang harus bayar kosan. Ada yang salut, tapi lebih banyak yang nggak suka isi brosurnya.'), { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch(tx('Ask to delete it', 'Minta dihapus'), tx('They post a second video about how you asked them to delete the first one.', 'Dia posting video kedua soal kamu yang minta video pertamanya dihapus.'), { size: { haters: 2 } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-boss-bonus', mood: 'opportunity', title: tx('The Boss Has a Bonus', 'Bonus dari Bos'), cast: tx('A man in sunglasses, indoors', 'Pria berkacamata hitam di dalam ruangan'), expression: 'Smug',
    story: tx('Your boss offers you extra cash if you also advertise the gambling app on your own page.', 'Bosmu menawarkan uang tambahan kalau kamu juga promosikan aplikasi judinya di akunmu.'),
    choices: [
      ch(tx('Post the app', 'Posting aplikasinya'), tx('You get the money, but your followers think you were hacked, and some report you.', 'Uangnya kamu dapat, tapi followers mengira akunmu kena hack, dan ada yang me-report.'), { change: { money: 150, ...heat(8, 'Legal') }, size: { haters: 2 } }),
      ch(tx('Only hand out flyers', 'Brosur saja'), tx('He\'s disappointed, but he pays you the normal rate.', 'Dia kecewa, tapi kamu tetap dibayar seperti biasa.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rain', mood: 'comedy', title: tx('Flyers in the Rain', 'Brosur Kehujanan'), cast: tx('Two hundred flyers, now one flyer', 'Dua ratus brosur, sekarang jadi satu'), expression: 'Upset',
    story: tx('The rain has soaked your two hundred flyers and stuck them together, but your boss still wants them handed out today.', 'Hujan bikin dua ratus brosurmu basah dan lengket, tapi bosmu tetap mau semuanya habis hari ini.'),
    choices: [
      ch(tx('Make a sculpture', 'Bikin patung'), tx('You build a small horse from the wet flyers, and an art account shares it as a statement about advertising.', 'Kamu bikin kuda kecil dari brosur basah, dan akun seni membagikannya sebagai kritik soal iklan.'), { size: { fans: 1 } }),
      ch(tx('Toss them, go home', 'Buang, lalu pulang'), tx('You still get paid, because your boss never finds out.', 'Kamu tetap dibayar, karena bosmu nggak pernah tahu.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rival-gang', mood: 'trouble', trouble: 'Obsession', title: tx('The Other Flyer Crew', 'Tim Brosur Sebelah'), cast: tx('A flyer crew in matching jackets', 'Tim brosur dengan jaket seragam'), expression: 'Shocked',
    story: tx('Four people from another flyer crew say this is their corner and tell you to leave.', 'Empat orang dari tim brosur lain bilang ini tempat mereka dan menyuruhmu pergi.'),
    choices: [
      ch(tx('Move corners', 'Pindah tempat'), tx('Your new corner turns out to be better, with a roof and a coffee stand.', 'Tempat barumu ternyata lebih enak, ada atap dan tukang kopi.'), {}),
      ch(tx('Refuse to move', 'Tetap di sini'), tx('You stare at each other for ten minutes while someone films it. Afterward, one of them starts following you around.', 'Kalian tatap-tatapan sepuluh menit sambil direkam orang. Setelah itu, salah satu dari mereka mulai membuntutimu.'), { change: heat(6, 'Obsession'), size: { fans: 1, haters: 1 } }),
    ],
  }),
];

const CASINO: GameEvent[] = [
  job('casino-promo', {
    id: 'casino-big-win', mood: 'opportunity', title: tx('A Fake Casino Win', 'Menang Kasino Settingan'), cast: tx('A casino marketer with a script', 'Marketing kasino dengan naskah'), expression: 'Smug',
    story: tx('A casino wants to film you pretending to win a lot of money. If you post the video, you can keep the money.', 'Sebuah kasino mau merekam kamu pura-pura menang besar. Kalau videonya kamu posting, uangnya buat kamu.'),
    choices: [
      ch(tx('Film the fake win', 'Rekam kemenangan palsu'), tx('You act surprised and keep the money, and your viewers really believe you won.', 'Kamu pura-pura kaget dan mengantongi uangnya. Penontonmu beneran percaya kamu menang.'), { change: { money: 300, ...heat(10, 'Legal') }, size: { haters: 1 }, rolled: { bad: { outcome: tx('A watchdog account spots the script in your video and shows everyone that the win was fake.', 'Akun pengawas melihat naskahnya di videomu dan menunjukkan ke semua orang kalau itu settingan.'), change: { money: 300, ...heat(16, 'Legal') }, size: { fans: -2, haters: 3 } } } }),
      ch(tx('Refuse to fake it', 'Tolak pura-pura'), tx('You only get the basic pay, but you didn\'t lie to your viewers.', 'Kamu cuma dapat tarif dasar, tapi nggak membohongi penontonmu.'), {}),
    ],
  }),
  job('casino-promo', {
    id: 'casino-young-fans', mood: 'trouble', trouble: 'Outrage', title: tx('"Kids Follow You"', '"Yang Follow Kamu Anak-anak"'), cast: tx('A parents\' group with a petition', 'Grup orang tua dengan petisi'), expression: 'Upset',
    story: tx('A parents\' group started a petition against you, because half your followers are teenagers and you just advertised a casino app.', 'Grup orang tua bikin petisi soal kamu, karena separuh followers-mu remaja dan kamu baru mengiklankan aplikasi kasino.'),
    choices: [
      ch(tx('Add age warnings', 'Tambah peringatan umur'), tx('It calms things down a little, but many people say you should have done it sooner.', 'Suasananya agak mereda, tapi banyak yang bilang harusnya dari dulu.'), { change: { heat: -3 }, size: { fans: -1 } }),
      ch(tx('Ignore the petition', 'Abaikan petisinya'), tx('Twice as many people sign it overnight, and then a journalist calls you.', 'Semalam yang tanda tangan jadi dua kali lipat, lalu seorang wartawan meneleponmu.'), { change: heat(10, 'Outrage'), size: { haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-vip', mood: 'opportunity', title: tx('The VIP Invitation', 'Undangan VIP'), cast: tx('A velvet rope and a man with a list', 'Tali beludru dan pria dengan daftar tamu'), expression: 'Delighted',
    story: tx('The casino invites you to a VIP night with free chips and free food.', 'Kasinonya mengundangmu ke malam VIP dengan koin gratis dan makanan gratis.'),
    choices: [
      ch(tx('Go and gamble', 'Datang dan main'), tx('You lose all the free chips, then keep playing with your own money and lose some of that too.', 'Koin gratisnya habis, lalu kamu lanjut main pakai uang sendiri dan ikut kalah.'), { moneyRange: [-500, 1_500], change: heat(6, 'Legal') }),
      ch(tx('Just eat the food', 'Datang demi makanan'), tx('You eat a lot of shrimp, meet some people, and go home without losing any money.', 'Kamu makan banyak udang, kenalan dengan beberapa orang, dan pulang tanpa kehilangan uang.'), { size: { fans: 1 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-regulator', mood: 'trouble', trouble: 'Legal', title: tx('A Letter From the Regulator', 'Surat dari Pengawas'), cast: tx('A very official envelope', 'Amplop yang resmi banget'), expression: 'Shocked',
    story: tx('The gambling regulator has sent you an official letter about your casino posts, and you have to reply by a deadline.', 'Lembaga pengawas perjudian mengirimimu surat resmi soal post kasinomu, dan harus dibalas sebelum tenggat.'),
    choices: [
      ch(tx('Hire a lawyer', 'Sewa pengacara'), tx('The lawyer is expensive, but the regulator is satisfied with the reply and leaves you alone.', 'Pengacaranya mahal, tapi lembaganya puas dengan jawabanmu dan masalahnya selesai.'), { change: { money: -400, heat: -6 } }),
      ch(tx('Post the letter online', 'Posting suratnya'), tx('Your fans cheer you on, but the regulator adds your post to the case against you.', 'Fans-mu mendukung, tapi lembaganya menambahkan post-mu ke berkas kasusmu.'), { change: heat(14, 'Legal'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-fan-lost-money', mood: 'trouble', trouble: 'Outrage', title: tx('A Fan Lost Their Rent', 'Uang Kos Fans-mu Habis'), cast: tx('A long message from a fan', 'Pesan panjang dari seorang fans'), expression: 'Upset',
    story: tx('A fan writes to you: "i used your code and lost my rent. not mad at you. just thought you should know."', 'Seorang fans mengirim pesan: "aku pakai kode kakak dan uang kosku habis. aku nggak marah kok. cuma pengin kakak tahu aja."'),
    choices: [
      ch(tx('Pay their rent', 'Bayarkan uang kosnya'), tx('You quietly send them the money, and they write back to thank you.', 'Diam-diam kamu transfer uangnya, dan dia membalas buat berterima kasih.'), { change: { money: -250, heat: -4 } }),
      ch(tx('Call it their choice', 'Bilang itu pilihannya'), tx('The next day, a screenshot of your reply is everywhere and people are angry.', 'Besoknya, screenshot balasanmu ada di mana-mana dan orang-orang marah.'), { change: heat(10, 'Outrage'), size: { fans: -2, haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-slot-machine', mood: 'comedy', title: tx('You Really Won', 'Kamu Beneran Menang'), cast: tx('A slot machine with too many lights', 'Mesin slot dengan terlalu banyak lampu'), expression: 'Shocked',
    story: tx('You were only pretending to play for a casino video, but the slot machine paid out a real jackpot.', 'Kamu cuma pura-pura main buat video kasino, tapi mesin slotnya beneran keluar jackpot.'),
    choices: [
      ch(tx('Keep the jackpot', 'Ambil jackpot-nya'), tx('You keep the money, but most people think the win was staged.', 'Uangnya kamu ambil, tapi kebanyakan orang mengira itu settingan.'), { moneyRange: [200, 2_000], change: heat(8, 'Legal') }),
      ch(tx('Donate the jackpot', 'Sumbangkan'), tx('You give all of it to the soup kitchen, and people are moved: "this is an ad and i\'m crying??"', 'Semuanya kamu kasih ke dapur umum, dan orang-orang terharu: "ini iklan tapi kok gue nangis??"'), { change: { heat: -4 }, size: { fans: 2 } }),
    ],
  }),
];

// ── Milestone 6: the four new niche jobs (PLACEHOLDER writing, six cards each, as M4 asks) ──
const OPEN_MIC: GameEvent[] = [
  job('open-mic', {
    id: 'openmic-crowd-work', mood: 'opportunity', title: tx('Talk to the Audience', 'Ngobrol Sama Penonton'), cast: tx('A couple in the front row, first date', 'Pasangan di baris depan, kencan pertama'), expression: 'Delighted',
    story: tx('During your comedy set, you ask a couple how long they\'ve been together. They say they only met forty minutes ago.', 'Pas stand-up, kamu nanya satu pasangan sudah berapa lama jadian. Ternyata mereka baru kenal empat puluh menit.'),
    choices: [
      ch(tx('Keep joking with them', 'Lanjut bercandain mereka'), tx('You interview them on stage. By the end they\'re holding hands, and someone in the back row is crying.', 'Kamu wawancarai mereka. Di akhir mereka gandengan tangan, dan ada penonton belakang yang nangis.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You find out one of them still lives with an ex, and the date ends right there. People say you ruined it for a joke.', 'Ternyata salah satunya masih serumah sama mantannya, dan kencannya langsung bubar. Kata orang, kamu merusaknya demi lawakan.'), size: { haters: 1 } } } }),
      ch(tx('Leave them alone', 'Jangan diganggu'), tx('You move on to other jokes. Later they thank you for that and say they have a second date.', 'Kamu lanjut ke materi lain. Malamnya mereka berterima kasih dan bilang mau kencan lagi.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-bomb', mood: 'trouble', trouble: 'Burnout', title: tx('Nobody Is Laughing', 'Nggak Ada yang Ketawa'), cast: tx('Forty people and one cough', 'Empat puluh orang dan satu batuk'), expression: 'Upset',
    story: tx('Nobody laughs at your jokes this time. When someone in the audience coughs, the cough gets a bigger laugh than you did.', 'Kali ini nggak ada yang ketawa sama leluconmu. Waktu ada penonton batuk, malah batuknya yang diketawain.'),
    choices: [
      ch(tx('Joke about the cough', 'Bercandain batuknya'), tx('You offer the cougher your spot on stage. People finally laugh, and the rest of your set goes well.', 'Kamu tawarkan panggungmu ke yang batuk. Akhirnya penonton ketawa, dan sisanya lancar.'), { size: { fans: 1 } }),
      ch(tx('Finish early', 'Selesai lebih cepat'), tx('You leave the stage early and spend the night thinking about what went wrong.', 'Kamu turun lebih cepat dan semalaman memikirkan apa yang salah.'), { change: heat(4, 'Burnout') }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-heckler', mood: 'trouble', trouble: 'Outrage', title: tx('Someone Interrupts Your Show', 'Penonton Menyela'), cast: tx('A man on his fourth drink', 'Bapak yang lagi di gelas keempat'), expression: 'Smug',
    story: tx('A drunk man in the front row interrupts your best joke by yelling "SAY SOMETHING FUNNY". Someone is filming.', 'Penonton mabuk di depan menyela lelucon terbaikmu dengan teriak "MANA LUCUNYA". Ada yang merekam.'),
    choices: [
      ch(tx('Make fun of him', 'Ejek balik'), tx('You say his friends moved to another table an hour ago. Everyone laughs, and the clip spreads.', 'Kamu bilang temannya sudah pindah meja dari sejam yang lalu. Semua ketawa, dan klipnya nyebar.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('You go too far, and the clip that spreads makes you look like a bully.', 'Kamu kebablasan, dan klip yang nyebar bikin kamu kelihatan nge-bully.'), change: heat(10, 'Outrage'), size: { haters: 2 } } } }),
      ch(tx('Bring him on stage', 'Ajak naik panggung'), tx('You give him the mic, but he can\'t think of anything to say. People clap kindly, and he stops interrupting.', 'Kamu kasih mic-nya, tapi dia bingung mau ngomong apa. Penonton tepuk tangan, dan dia berhenti menyela.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-scout', mood: 'opportunity', title: tx('A Scout Is Watching', 'Ada Pencari Bakat'), cast: tx('Someone in a blazer, taking notes', 'Orang berblazer yang sedang mencatat'), expression: 'Delighted',
    story: tx('Right before your comedy set, the host tells you that a festival scout is in the room looking for acts.', 'Tepat sebelum kamu tampil stand-up, host-nya bilang di ruangan ini ada pencari bakat dari festival.'),
    choices: [
      ch(tx('Try your new jokes', 'Pakai materi baru'), tx('You\'re nervous, but the jokes are your own. The scout laughs and writes something down.', 'Kamu gugup, tapi itu materimu sendiri. Pencari bakatnya ketawa dan mencatat sesuatu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Nobody laughs at the new jokes, and the scout stops taking notes.', 'Materi barunya nggak lucu, dan pencari bakatnya berhenti mencatat.'), size: { haters: 1 } }, unique: { outcome: tx('The scout loves the new jokes and books you for a paid showcase.', 'Pencari bakatnya suka banget dan mengundangmu tampil di showcase berbayar.'), change: { money: 120 }, size: { fans: 3 } } } }),
      ch(tx('Do your usual jokes', 'Pakai materi biasa'), tx('The jokes work as well as they always do, and the scout nods.', 'Materinya berhasil seperti biasa, dan pencari bakatnya mengangguk.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-stolen', mood: 'trouble', trouble: 'Legal', title: tx('Someone Stole Your Joke', 'Materimu Dicuri'), cast: tx('The comic before you, telling your joke', 'Komika sebelum kamu, membawakan materimu'), expression: 'Shocked',
    story: tx('The comedian on before you is telling your joke word for word, and it\'s getting bigger laughs than when you tell it.', 'Komika sebelum kamu membawakan leluconmu kata per kata, dan yang ketawa lebih banyak daripada waktu kamu yang cerita.'),
    choices: [
      ch(tx('Accuse them online', 'Bongkar di Flaunt'), tx('People argue about who wrote the joke, and some ask you for proof.', 'Orang-orang ribut soal siapa yang nulis leluconnya, dan ada yang minta bukti.'), { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch(tx('Write a better joke', 'Tulis yang lebih bagus'), tx('You open with "you already heard my first joke", and it gets a bigger laugh than the thief did.', 'Kamu buka dengan "materi pertama saya tadi sudah kalian dengar", dan ketawanya ngalahin si pencuri.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-mic', mood: 'comedy', title: tx('Your Mic Stopped Working', 'Mic-mu Mati'), cast: tx('One very old microphone', 'Satu mic yang sudah tua banget'), expression: 'Upset',
    story: tx('Your microphone stops working right before the punchline, and forty people are waiting to hear the end.', 'Mic-mu mati persis sebelum punchline, dan empat puluh orang menunggu akhirnya.'),
    choices: [
      ch(tx('Act it out silently', 'Peragakan tanpa suara'), tx('You act out the ending without words, and people say it\'s even funnier that way.', 'Kamu peragakan akhirnya tanpa kata-kata, dan kata orang malah lebih lucu.'), { size: { fans: 2 } }),
      ch(tx('Shout the punchline', 'Teriakkan punchline-nya'), tx('Everyone in the room hears it and laughs, and so does the dentist upstairs.', 'Seisi ruangan dengar dan ketawa, termasuk klinik gigi di lantai atas.'), {}),
    ],
  }),
];

const NET_CAFE: GameEvent[] = [
  job('internet-cafe', {
    id: 'netcafe-lan', mood: 'opportunity', title: tx('Gaming Tournament Night', 'Malam Turnamen Game'), cast: tx('Thirty players and too many energy drinks', 'Tiga puluh pemain dan kebanyakan minuman energi'), expression: 'Happy',
    story: tx('You\'re hosting a tournament at the internet café. Thirty players are competing for a $20 gift card and taking it very seriously.', 'Kamu jadi host turnamen di warnet. Tiga puluh pemain rebutan voucher $20, dan mereka serius banget.'),
    choices: [
      ch(tx('Stream the finals', 'Siarkan finalnya'), tx('You comment on the final as if it were a world cup, lose your voice, and gain some fans.', 'Kamu mengomentari finalnya serasa piala dunia. Suaramu habis, tapi fans-mu nambah.'), { size: { fans: 2 } }),
      ch(tx('Play in it yourself', 'Ikut main'), tx('You lose in the first round to a twelve-year-old, who pats you on the back on camera.', 'Kamu kalah di babak pertama dari bocah dua belas tahun, dan dia menepuk-nepuk punggungmu di depan kamera.'), { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-rage', mood: 'trouble', trouble: 'Outrage', title: tx('A Customer Threw a Keyboard', 'Pelanggan Melempar Keyboard'), cast: tx('A regular who just lost a ranked match', 'Pelanggan tetap yang baru kalah ranked'), expression: 'Shocked',
    story: tx('A regular at the internet café lost a match and threw his keyboard across the room. The keys went everywhere, and you have it on video.', 'Pelanggan tetap warnet kalah main lalu melempar keyboard sampai tuts-nya berhamburan. Kejadiannya terekam.'),
    choices: [
      ch(tx('Post the clip', 'Posting videonya'), tx('People find it hilarious: "the spacebar had a family 😭". He sees the video and he\'s angry.', 'Orang-orang ketawa: "spasi juga punya keluarga woi 😭". Dia lihat videonya dan marah.'), { change: heat(5, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch(tx('Sweep up the keys', 'Sapu tuts-nya'), tx('He feels bad and quietly helps you pick up the keys.', 'Dia merasa bersalah dan diam-diam ikut bantu memungut tuts-nya.'), {}),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-pro', mood: 'opportunity', title: tx('A Pro on PC 7', 'Pro Player di PC 7'), cast: tx('A pro player on a losing streak', 'Pro player yang lagi kalah terus'), expression: 'Upset',
    story: tx('A professional gamer is practicing at your café, but he keeps losing and blames the mouse. The mouse is fine.', 'Pro player lagi latihan di warnetmu, tapi dia kalah terus dan menyalahkan mouse-nya. Padahal mouse-nya baik-baik saja.'),
    choices: [
      ch(tx('Give him a tip', 'Kasih saran'), tx('You tell him he\'s moving out of cover too early. He tries it, wins, and follows you.', 'Kamu bilang dia kecepetan keluar dari tempat sembunyi. Dia coba, menang, lalu follow kamu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('He\'s rude about your tip while he\'s live, and his viewers come to insult you.', 'Dia ngomel soal saranmu waktu lagi live, dan penontonnya datang mengejekmu.'), size: { haters: 2 } } } }),
      ch(tx('Give him another mouse', 'Ganti mouse-nya'), tx('You give him the same kind of mouse and call it a tournament model. He feels better and wins four games in a row.', 'Kamu kasih mouse yang sama tapi bilang itu khusus turnamen. Dia jadi pede dan menang empat kali berturut-turut.'), { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-outage', mood: 'trouble', trouble: 'Burnout', title: tx('The Wi-Fi Goes Down', 'Wi-Fi Mati'), cast: tx('Twenty-two angry regulars', 'Dua puluh dua pelanggan yang ngamuk'), expression: 'Shocked',
    story: tx('The Wi-Fi goes down in the middle of a tournament, and twenty-two players are angry at you.', 'Wi-Fi mati di tengah turnamen, dan dua puluh dua pemain marah ke kamu.'),
    choices: [
      ch(tx('Fix it while live', 'Perbaiki sambil live'), tx('You stream yourself restarting the router as if it were a rocket launch, and everyone cheers when it works.', 'Kamu live proses restart router kayak peluncuran roket, dan semua bersorak waktu berhasil.'), { change: heat(4, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Give out free snacks', 'Bagi camilan gratis'), tx('The snacks keep everyone calm for nine minutes, until the Wi-Fi is back.', 'Camilannya bikin semua tenang selama sembilan menit, sampai Wi-Fi nyala lagi.'), { change: { money: -25 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-cheater', mood: 'trouble', trouble: 'Legal', title: tx('A Cheater', 'Ada yang Nge-cheat'), cast: tx('A kid with suspicious software', 'Bocah dengan program mencurigakan'), expression: 'Smug',
    story: tx('You catch a player cheating in the tournament. He offers you half the prize if you say nothing.', 'Kamu memergoki peserta turnamen yang nge-cheat. Dia menawarkan setengah hadiahnya kalau kamu diam.'),
    choices: [
      ch(tx('Report him', 'Laporkan'), tx('He\'s removed from the tournament, and the organizers thank you on their stream.', 'Dia didiskualifikasi, dan panitia berterima kasih padamu di siaran mereka.'), { size: { fans: 1 } }),
      ch(tx('Take half the prize', 'Terima bagiannya'), tx('You say nothing and keep your half of the money.', 'Kamu diam saja dan mengantongi bagianmu.'), { change: { money: 60, ...heat(8, 'Legal') }, rolled: { bad: { outcome: tx('The tournament stream had a camera on you, so everyone saw you take the bribe.', 'Kamera turnamen ternyata mengarah ke kamu, jadi semua orang lihat kamu menerima suap.'), change: heat(14, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-retro', mood: 'comedy', title: tx('An Old Arcade Machine', 'Mesin Dingdong Tua'), cast: tx('An arcade machine older than you', 'Mesin dingdong yang lebih tua darimu'), expression: 'Happy',
    story: tx('The café owner found an old arcade machine that still works, but it takes coins without giving any back.', 'Pemilik warnet nemu mesin dingdong tua yang masih nyala, tapi koin yang masuk nggak pernah keluar lagi.'),
    choices: [
      ch(tx('Try for a record', 'Coba cetak rekor'), tx('You set the café\'s record, and your name goes at the top of a handwritten scoreboard.', 'Kamu cetak rekor warnet, dan namamu paling atas di papan skor tulisan tangan.'), { size: { fans: 1 } }),
      ch(tx('Film it eating coins', 'Rekam mesinnya'), tx('The machine becomes famous for its appetite, and people come to the café just to feed it coins.', 'Mesinnya jadi terkenal doyan makan, dan orang datang ke warnet cuma buat menyuapinya koin.'), { size: { fans: 2 } }),
    ],
  }),
];

const STREET_FOOD: GameEvent[] = [
  job('street-food-stall', {
    id: 'streetfood-rain', mood: 'trouble', trouble: 'Burnout', title: tx('Rain All Day', 'Hujan Seharian'), cast: tx('The sky, not letting up', 'Langit yang nggak ada jedanya'), expression: 'Upset',
    story: tx('It has rained all day at your food stall. Only two people came, and one of them just wanted directions.', 'Seharian hujan di lapak makananmu. Cuma dua orang yang datang, dan yang satu cuma nanya jalan.'),
    choices: [
      ch(tx('Film the rain', 'Rekam hujannya'), tx('You post a quiet video of rain and steaming soup, and people play it for hours to relax.', 'Kamu posting video hujan dan sup yang mengepul, dan orang memutarnya berjam-jam buat rileks.'), { size: { fans: 1 } }),
      ch(tx('Close early', 'Tutup lebih awal'), tx('You lose the afternoon\'s sales, and the sun comes out just as you lock up.', 'Kamu kehilangan omzet sore, dan matahari keluar pas kamu mengunci gerobak.'), { hiddenCost: true, change: { money: -20 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-recipe', mood: 'opportunity', title: tx('Grandma Knows Better', 'Nenek Lebih Tahu'), cast: tx('A grandmother watching your hands', 'Nenek yang memperhatikan tanganmu'), expression: 'Smug',
    story: tx('An old woman is watching you cook at your stall. She says you\'re doing it all wrong and wants to take over.', 'Seorang nenek memperhatikan kamu masak di lapak. Katanya caramu salah semua dan beliau mau mengambil alih.'),
    choices: [
      ch(tx('Let her cook', 'Biarkan beliau masak'), tx('She runs the stall for two hours, the line doubles, and people want her as the manager.', 'Dua jam lapaknya beliau pegang, antreannya dobel, dan orang mau beliau jadi manajer.'), { size: { fans: 2 } }),
      ch(tx('Politely say no', 'Tolak dengan sopan'), tx('She buys two portions anyway and eats them in front of you, shaking her head.', 'Beliau tetap beli dua porsi dan makan di depanmu sambil geleng-geleng.'), { change: { money: 10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-critic', mood: 'trouble', trouble: 'Outrage', title: tx('The Critic Orders', 'Kritikus Pesan Makanan'), cast: tx('A food critic who types while chewing', 'Kritikus yang ngetik sambil ngunyah'), expression: 'Smug',
    story: tx('A food critic orders at your stall. After one bite, she starts typing her review and doesn\'t stop.', 'Seorang kritikus makanan pesan di lapakmu. Setelah satu gigitan, dia mulai ngetik ulasan dan nggak berhenti.'),
    choices: [
      ch(tx('Ask what she thinks', 'Tanya pendapatnya'), tx('She tells you on camera for nine minutes. It\'s honest, and half the comments agree with her.', 'Dia menjawab di depan kamera selama sembilan menit. Jawabannya jujur, dan separuh komentar setuju.'), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx('Her review says that eating at your stall takes courage, and some people stay away.', 'Di ulasannya, makan di lapakmu disebut butuh nyali, dan sebagian orang jadi nggak mau datang.'), change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: tx('She calls it the best food in the city, and by evening the line goes around the corner.', 'Dia menyebutnya makanan terenak di kota, dan sorenya antrean sampai tikungan.'), change: { money: 80 }, size: { fans: 3 } } } }),
      ch(tx('Give her free dessert', 'Kasih pencuci mulut gratis'), tx('She eats it, but her review mentions that you gave her free food.', 'Pencuci mulutnya habis, tapi di ulasannya tertulis kalau kamu ngasih makanan gratis.'), { hiddenCost: true, change: { money: -10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-tourists', mood: 'opportunity', title: tx('A Busload of Tourists', 'Satu Bus Turis'), cast: tx('Forty tourists and one flag', 'Empat puluh turis dan satu bendera'), expression: 'Delighted',
    story: tx('A tour bus stops at your food stall, and forty hungry tourists want to eat at the same time.', 'Bus wisata berhenti di lapakmu, dan empat puluh turis lapar mau makan bersamaan.'),
    choices: [
      ch(tx('Serve everyone', 'Layani semuanya'), tx('You sell everything you have, and forty tourists post about your stall.', 'Semua jualanmu ludes, dan empat puluh turis posting soal lapakmu.'), { change: { money: 70 }, size: { fans: 2 } }),
      ch(tx('Do tricks while cooking', 'Masak sambil atraksi'), tx('You throw and flip the food for them, and the guide adds your stall to the tour.', 'Kamu masak sambil lempar-lempar bahan, dan pemandunya memasukkan lapakmu ke rute tur.'), { size: { fans: 2 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-inspector', mood: 'trouble', trouble: 'Legal', title: tx('The Health Inspector', 'Petugas Kesehatan'), cast: tx('A health inspector with a clipboard', 'Petugas dinas kesehatan dengan papan jalan'), expression: 'Shocked',
    story: tx('A health inspector makes a surprise visit to your stall, and the thermometer in your fridge is broken.', 'Petugas dinas kesehatan datang mendadak ke lapakmu, dan termometer kulkasmu rusak.'),
    choices: [
      ch(tx('Show her everything', 'Tunjukkan semuanya'), tx('She gives you a small fine for the broken thermometer, but your stall passes.', 'Kamu kena denda kecil karena termometernya rusak, tapi lapakmu lolos.'), { hiddenCost: true, change: { money: -30 } }),
      ch(tx('Offer her free food', 'Tawari makanan gratis'), tx('She doesn\'t take it and writes in her report that you offered.', 'Dia menolak dan mencatat tawaranmu di laporannya.'), { change: heat(8, 'Legal'), rolled: { bad: { outcome: tx('She thinks it\'s a bribe and puts a warning notice on your stall for everyone to see.', 'Dia menganggapnya suap dan menempel surat peringatan di lapakmu, jadi semua orang lihat.'), change: heat(12, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-gull', mood: 'comedy', title: tx('A Seagull Steals Food', 'Camar Mencuri Makanan'), cast: tx('One seagull with no fear', 'Seekor camar yang nggak kenal takut'), expression: 'Shocked',
    story: tx('A seagull lands on the counter of your stall and steals a whole wrap in front of you.', 'Seekor camar mendarat di meja lapakmu dan mencuri satu kebab utuh di depan matamu.'),
    choices: [
      ch(tx('Film the seagull', 'Rekam camarnya'), tx('By evening the seagull has its own fan page, and it\'s growing faster than yours.', 'Sorenya si camar sudah punya fan page sendiri, dan followers-nya nambah lebih cepat dari kamu.'), { size: { fans: 2 } }),
      ch(tx('Chase it', 'Kejar'), tx('You run after it, but it flies up to a lamppost and eats the wrap there.', 'Kamu kejar, tapi dia terbang ke tiang lampu dan makan di sana.'), {}),
    ],
  }),
];

const GYM: GameEvent[] = [
  job('gym-front-desk', {
    id: 'gym-transformation', mood: 'opportunity', title: tx('A Member\'s Big Change', 'Member yang Berubah Total'), cast: tx('A member with an old photo', 'Member dengan foto lama'), expression: 'Delighted',
    story: tx('A year ago, a member of your gym couldn\'t climb the stairs. Now she\'s fit and wants you to share her story to help others.', 'Setahun lalu, seorang member gym nggak kuat naik tangga. Sekarang dia bugar dan mau kamu ceritakan kisahnya biar menginspirasi.'),
    choices: [
      ch(tx('Make the video', 'Bikin videonya'), tx('You film her running up the stairs, and by the weekend your gym has nineteen new members.', 'Kamu rekam dia lari naik tangga, dan sebelum akhir pekan gym-mu dapat sembilan belas member baru.'), { size: { fans: 2 } }),
      ch(tx('Suggest keeping it private', 'Sarankan disimpan sendiri'), tx('You warn her that comments can be mean. She decides to keep it to herself and hugs you.', 'Kamu ingatkan komentar orang bisa jahat. Dia memutuskan menyimpannya sendiri, lalu memelukmu.'), { change: { heat: -2 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-influencer-clash', mood: 'trouble', trouble: 'Obsession', title: tx('Two Creators, One Rack', 'Rebutan Rak Squat'), cast: tx('Two gym creators and one squat rack', 'Dua kreator gym dan satu rak squat'), expression: 'Shocked',
    story: tx('Two creators at your gym are arguing over who gets to film at the squat rack, and nobody can use it.', 'Dua kreator di gym-mu ribut soal siapa yang boleh rekaman di rak squat, dan nggak ada yang bisa memakainya.'),
    choices: [
      ch(tx('Make a filming schedule', 'Bikin jadwal rekaman'), tx('You give them ten minutes each and it works, though one of them complains about you online.', 'Kamu kasih sepuluh menit seorang dan berhasil, walaupun salah satunya ngeluh soal kamu di internet.'), { size: { fans: 1, haters: 1 } }),
      ch(tx('Film the argument', 'Rekam ributnya'), tx('The video spreads, and both creators make up with each other and turn on you.', 'Videonya nyebar, lalu kedua kreator itu baikan dan sama-sama memusuhimu.'), { change: heat(5, 'Obsession'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-mirror-filmer', mood: 'trouble', trouble: 'Obsession', title: tx('Filming in the Locker Room', 'Ngerekam di Ruang Ganti'), cast: tx('A man with a phone and no shame', 'Orang yang bawa HP dan nggak tahu malu'), expression: 'Upset',
    story: tx('Members tell you that a man is filming people in the locker room, and they want you to stop him.', 'Para member bilang ada orang merekam di ruang ganti, dan mereka mau kamu menghentikannya.'),
    choices: [
      ch(tx('Ban him', 'Keluarkan dia'), tx('You make him delete the video and cancel his membership. He\'s furious, but the members clap.', 'Kamu suruh dia hapus videonya dan mencabut keanggotaannya. Dia marah, tapi para member tepuk tangan.'), { size: { fans: 1, haters: 1 } }),
      ch(tx('Pretend to be busy', 'Pura-pura sibuk'), tx('A member posts that you did nothing about it, and mentions your name.', 'Seorang member posting kalau kamu diam saja, lengkap dengan namamu.'), { change: heat(6, 'Obsession'), size: { haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-6am', mood: 'comedy', title: tx('The 6 a.m. Regular', 'Langganan Jam 6 Pagi'), cast: tx('Gary, 71, there before the lights are on', 'Pak Gary, 71, datang sebelum lampu nyala'), expression: 'Delighted',
    story: tx('Gary, 71, comes to your gym every morning at 6. He shyly asks if he could be in one of your videos.', 'Pak Gary, 71, datang ke gym-mu tiap jam 6 pagi. Dengan malu-malu beliau nanya boleh ikut di videomu nggak.'),
    choices: [
      ch(tx('Make him the star', 'Bikin video soal beliau'), tx('The comments all want Gary\'s routine, and he reads every single one out loud at the front desk.', 'Komentarnya ramai menanyakan rutinitas Pak Gary, dan beliau membacakan semuanya keras-keras di meja resepsionis.'), { size: { fans: 2 } }),
      ch(tx('Say maybe next time', 'Bilang lain kali'), tx('Gary says there\'s no rush, and the next day he brings you a protein bar.', 'Kata Pak Gary nggak usah buru-buru, dan besoknya beliau bawakan kamu protein bar.'), {}),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-guru', mood: 'trouble', trouble: 'Legal', title: tx('The Shake Salesman', 'Penjual Shake'), cast: tx('A man with a cooler full of unlabeled bottles', 'Orang dengan kotak es berisi botol tanpa label'), expression: 'Smug',
    story: tx('A man is selling unlabeled shakes in your gym. He offers you 10% of the money if you don\'t tell anyone.', 'Ada orang jualan shake tanpa label di gym-mu. Dia menawarkan 10% uangnya kalau kamu nggak bilang siapa-siapa.'),
    choices: [
      ch(tx('Make him leave', 'Suruh dia pergi'), tx('You walk him out with his cooler. A member films it, and the other members hold the door for you.', 'Kamu antar dia keluar bareng kotak esnya. Seorang member merekam, dan yang lain membukakan pintu buatmu.'), { size: { fans: 1 } }),
      ch(tx('Take the 10%', 'Ambil 10%-nya'), tx('You take the cash, but someone will ask what was in those shakes sooner or later.', 'Uangnya kamu terima, tapi cepat atau lambat bakal ada yang nanya isi shake-nya apa.'), { change: { money: 50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-burnout', mood: 'trouble', trouble: 'Burnout', title: tx('Double Shift', 'Shift Dobel'), cast: tx('Your manager, apologizing in advance', 'Manajermu, minta maaf duluan'), expression: 'Upset',
    story: tx('The person working the evening shift is sick, and your manager asks if you can stay and work it too.', 'Yang jaga sore sakit, dan manajermu nanya kamu bisa lanjut kerja nggak.'),
    choices: [
      ch(tx('Work the extra shift', 'Ambil shift-nya'), tx('You get extra pay, but you\'re so tired that you clean the same treadmill twice.', 'Kamu dapat bayaran tambahan, tapi saking capeknya treadmill yang sama kamu lap dua kali.'), { change: { money: 30, ...heat(5, 'Burnout') } }),
      ch(tx('Go home', 'Pulang'), tx('You go home and fall asleep with one shoe still on.', 'Kamu pulang dan ketiduran, sepatunya masih nempel sebelah.'), { change: { heat: -2 } }),
    ],
  }),
];

export const JOB_EVENTS: GameEvent[] = [...STORE, ...WAITER, ...FACTORY, ...BOUTIQUE, ...PHOTOSHOOT, ...LOOKBOOK, ...CHARITY, ...FESTIVAL, ...FLYER, ...CASINO, ...OPEN_MIC, ...NET_CAFE, ...STREET_FOOD, ...GYM];
