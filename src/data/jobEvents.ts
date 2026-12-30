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
    story: tx('The store\'s slushie machine breaks and pours blue slush all over the floor. A customer is filming it.', 'Mesin es serut di toko rusak dan menumpahkan es biru ke seluruh lantai. Seorang pelanggan merekamnya.'),
    choices: [
      ch(tx('Film it yourself', 'Rekam juga'), tx('You post the mess as "pov: minimum wage", and lots of people watch it.', 'Kamu memposting kekacauannya dengan caption "pov: gaji UMR", dan banyak yang menonton.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Your manager sees the video, makes you mop until closing, and doesn\'t pay you for the shift.', 'Manajermu melihat videonya, menyuruhmu mengepel sampai tutup, dan tidak membayar shift ini.'), change: { money: -35 }, size: { fans: 1 } } } }),
      ch(tx('Mop it up quietly', 'Pel diam-diam'), tx('You mop for an hour, and your white sneakers turn blue.', 'Kamu mengepel satu jam, dan sepatu putihmu jadi biru.'), {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-famous-customer', mood: 'opportunity', title: tx('@nova.void Buys Gum', '@nova.void Membeli Permen Karet'), cast: tx('@nova.void, sunglasses at 11 p.m.', '@nova.void, berkacamata hitam jam 11 malam'), expression: 'Shocked',
    story: tx('@nova.void, a famous creator, comes in to buy a pack of gum. You\'re the only one who recognizes her.', '@nova.void, kreator terkenal, datang untuk membeli permen karet. Cuma kamu yang mengenalinya.'),
    choices: [
      ch(tx('Ask for a selfie', 'Minta selfie'), tx('She says yes. The photo is blurry, but people still love it.', 'Dia mau. Fotonya buram, tapi orang-orang tetap suka.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('She says no and complains about you online. Now her fans are angry at you.', 'Dia menolak, lalu mengeluh tentangmu di internet. Sekarang fans-nya marah padamu.'), size: { haters: 2 } } } }),
      ch(tx('Just sell the gum', 'Layani seperti biasa'), tx('You treat her like any other customer, and she follows you on her way out.', 'Kamu melayaninya seperti pelanggan lain, dan dia mengikuti akunmu sebelum pergi.'), { size: { fans: 1 } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-3am-philosopher', mood: 'comedy', title: tx('The 3 a.m. Philosopher', 'Filsuf Jam 3 Pagi'), cast: tx('A man holding one banana', 'Pria dengan satu pisang'), expression: 'Smug',
    story: tx('At 3 a.m., a man buying one banana asks you, "If you put your phone down, do your followers still exist?"', 'Jam 3 pagi, seorang bapak yang membeli satu pisang bertanya, "Kalau HP-mu ditaruh, followers-mu masih ada tidak?"'),
    choices: [
      ch(tx('Record the debate', 'Rekam debatnya'), tx('He wins easily, and the comments love him: "banana guy for president"', 'Dia menang telak, dan komentarnya suka sekali padanya: "bapak pisang for presiden"'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Just sell the banana', 'Jual saja pisangnya'), tx('He pays and leaves. You think about his question for the rest of your shift.', 'Dia membayar, lalu pergi. Kamu memikirkan pertanyaannya sampai shift selesai.'), {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-fan-shoplifter', mood: 'trouble', trouble: 'Obsession', title: tx('Your Fan Is Shoplifting', 'Fans-mu Mengutil'), cast: tx('A teen in a homemade shirt with your face on it', 'Remaja dengan kaus buatan sendiri bergambar wajahmu'), expression: 'Upset',
    story: tx('You catch a teen stealing chips. "Wait. You\'re {player.handle}??" They\'re wearing a shirt with your face on it.', 'Kamu memergoki seorang remaja mencuri keripik. "Sebentar. Kamu {player.handle}, kan??" Dia memakai kaus bergambar wajahmu.'),
    choices: [
      ch(tx('Report them', 'Laporkan'), tx('You report them, and their friends start calling you a snitch online.', 'Kamu melaporkannya, dan teman-temannya menyebutmu "si cepu" di internet.'), { size: { haters: 1 } }),
      ch(tx('Let them go', 'Biarkan pergi'), tx('They post "my fave is SO nice irl", and you pay for the chips yourself.', 'Dia memposting "idolaku aslinya baik BANGET", dan kamu yang membayar keripiknya.'), { hiddenCost: true, change: { money: -20 }, size: { fans: 1 }, rolled: { bad: { outcome: tx('Your manager sees it on the security camera and cuts your pay. Then someone leaks the video.', 'Manajermu melihatnya di CCTV dan memotong gajimu. Lalu ada yang membocorkan videonya.'), change: { money: -35, ...heat(6, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-scratch-card', mood: 'opportunity', title: tx('A Customer\'s Winning Ticket', 'Kupon Menang Milik Pelanggan'), cast: tx('A scratch card, already scratched', 'Kupon gosok yang sudah digosok'), expression: 'Delighted',
    story: tx('A customer left a scratch card on the counter, and it\'s a winner.', 'Seorang pelanggan meninggalkan kupon gosok di kasir, dan ternyata kuponnya menang.'),
    choices: [
      ch(tx('Run after them', 'Kejar pemiliknya'), tx('You catch them at the bus stop and get a $15 tip. People online praise you for being honest.', 'Kamu menyusulnya di halte dan diberi tip $15. Orang-orang di internet memuji kejujuranmu.'), { change: { money: 15 }, size: { fans: 1 } }),
      ch(tx('Keep it', 'Simpan sendiri'), tx('You get $60 for the card, but you feel guilty around customers all week.', 'Kamu mendapat $60 dari kupon itu, tapi seminggu ini kamu merasa bersalah setiap bertemu pelanggan.'), { change: { money: 60 }, rolled: { bad: { outcome: tx('The customer comes back with a cousin who studies law. You return the card and pay their bus fare.', 'Pelanggan itu kembali dengan sepupunya yang kuliah hukum. Kamu mengembalikan kuponnya dan membayar ongkos bus mereka.'), change: { money: -10, ...heat(4, 'Legal') } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-tiktok-manager', mood: 'comedy', title: tx('Darren Wants to Go Viral', 'Pak Darren Ingin Viral'), cast: tx('Darren, your manager, 52', 'Pak Darren, manajermu, 52 tahun'), expression: 'Upset',
    story: tx('Your manager, Darren, wants the store to go viral. He wants you to dance by the hot dog roller.', 'Pak Darren, manajermu, ingin toko ini viral. Dia mau kamu joget di depan mesin sosis.'),
    choices: [
      ch(tx('Do the dance', 'Ikut joget'), tx('You dance badly, but Darren is great at it, and the video spreads.', 'Jogetmu kaku, tapi Pak Darren ternyata jago, dan videonya menyebar.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Politely refuse', 'Tolak baik-baik'), tx('Darren does the dance alone and makes you film it twice.', 'Pak Darren joget sendiri dan menyuruhmu merekamnya dua kali.'), {}),
    ],
  }),
];

// ── Waiting tables ($40, anyone) ─────────────────────────────
const WAITER: GameEvent[] = [
  job('waiting-tables', {
    id: 'strange-customer', mood: 'comedy', title: tx('The Guy in the Cape', 'Pria Berjubah'), cast: tx('A customer in a full-length cape', 'Pelanggan dengan jubah sampai lantai'), expression: 'Shocked',
    story: tx('A customer in a cape orders "the usual", but you\'ve never seen him before.', 'Seorang pelanggan berjubah memesan "yang biasa", padahal kamu belum pernah melihatnya.'),
    choices: [
      ch(tx('Ask your manager', 'Tanya manajer'), tx('Your manager knows him and brings him a plain omelet. He doesn\'t leave you a tip.', 'Manajermu mengenalnya dan membawakan telur dadar polos. Kamu tidak diberi tip.'), {}),
      ch(tx('Film him for content', 'Rekam untuk konten'), tx('Your video of him is a hit, but he sends you a letter asking you to take it down.', 'Videomu tentang dia ramai, tapi dia mengirim surat yang memintamu menghapusnya.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('It turns out he has 400K followers and a lawyer, and he posts your face to complain about you.', 'Ternyata dia punya 400 ribu followers dan pengacara, dan dia memposting wajahmu untuk protes.'), change: heat(10, 'Legal'), size: { fans: -2, haters: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-proposal', mood: 'opportunity', title: tx('A Proposal at Table Six', 'Lamaran di Meja Enam'), cast: tx('A nervous man and a ring inside a soufflé', 'Pria gugup dan cincin di dalam soufflé'), expression: 'Happy',
    story: tx('A man at table six has hidden a ring in a soufflé. It\'s starting to collapse, and he\'s panicking.', 'Pria di meja enam menyembunyikan cincin lamaran di dalam soufflé. Soufflé-nya mulai kempes, dan dia panik.'),
    choices: [
      ch(tx('Rush the soufflé over', 'Cepat antar soufflé-nya'), tx('The soufflé arrives in one piece, and she says yes. He tips you double, and they tag you.', 'Soufflé-nya sampai dengan selamat, dan lamarannya diterima. Kamu dapat tip dobel, dan mereka men-tag kamu.'), { change: { money: 30 }, size: { fans: 1 } }),
      ch(tx('Film the proposal', 'Rekam lamarannya'), tx('She asks to talk outside instead of answering, and your awkward video gets a lot of views.', 'Bukannya menjawab, pasangannya mengajak bicara di luar. Video canggung itu ditonton banyak orang.'), { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('She says no. You refuse to delete the video, and people think that\'s cruel.', 'Lamarannya ditolak. Kamu tidak mau menghapus videonya, dan orang menganggapmu tega.'), change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: tx('She says yes, and they pay you $80 to film the wedding too.', 'Lamarannya diterima, dan mereka membayarmu $80 untuk merekam pernikahannya juga.'), change: { money: 80 }, size: { fans: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-exposure', mood: 'trouble', trouble: 'Outrage', title: tx('He Won\'t Pay the Bill', 'Tidak Mau Bayar'), cast: tx('A creator with 2,000 followers and a ring light', 'Kreator dengan 2.000 followers dan ring light'), expression: 'Upset',
    story: tx('A creator with 2,000 followers ate three courses and refuses to pay. He offers you a shout-out instead.', 'Kreator dengan 2.000 followers makan tiga hidangan dan tidak mau bayar. Dia menawarkan shout-out sebagai gantinya.'),
    choices: [
      ch(tx('Make him pay', 'Suruh bayar'), tx('He pays, then posts a complaint about you. It only gets eleven likes.', 'Dia membayar, lalu memposting keluhan tentangmu. Post-nya cuma dapat sebelas like.'), { size: { haters: 1 } }),
      ch(tx('Post his unpaid bill', 'Posting tagihannya'), tx('People laugh at him, but his friends find your page and attack you.', 'Orang-orang menertawakannya, tapi teman-temannya menemukan akunmu dan menyerangmu.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-critic', mood: 'trouble', trouble: 'Burnout', title: tx('The Food Critic', 'Kritikus Makanan'), cast: tx('A critic who only orders beige food', 'Kritikus yang cuma memesan makanan warna krem'), expression: 'Shocked',
    story: tx('A famous food critic is at table two, and your manager is very nervous.', 'Kritikus makanan terkenal duduk di meja dua, dan manajermu gugup sekali.'),
    choices: [
      ch(tx('Give your very best', 'Layani sebaik mungkin'), tx('The review mentions you by name, and you get a $40 bonus, but you\'re exhausted.', 'Namamu disebut di ulasannya dan kamu dapat bonus $40, tapi kamu capek sekali.'), { change: { money: 40, ...heat(6, 'Burnout') }, size: { fans: 1 } }),
      ch(tx('Serve her as usual', 'Layani seperti biasa'), tx('The review only says "a waiter was present", but your manager is happy with that.', 'Di ulasannya cuma tertulis "ada pelayan", tapi manajermu sudah senang.'), {}),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-tray', mood: 'comedy', title: tx('The Tray Drop', 'Nampan Jatuh'), cast: tx('Eleven glasses, briefly airborne', 'Sebelas gelas yang sempat terbang'), expression: 'Shocked',
    story: tx('You drop a tray of eleven glasses in a quiet restaurant, and everyone stares.', 'Kamu menjatuhkan nampan berisi sebelas gelas di restoran yang hening, dan semua orang menoleh.'),
    choices: [
      ch(tx('Take a bow', 'Membungkuk hormat'), tx('You bow, everyone claps, and someone posts the video.', 'Kamu membungkuk, semua orang bertepuk tangan, dan ada yang memposting videonya.'), { size: { fans: 1 } }),
      ch(tx('Blame a wet floor', 'Bilang lantainya basah'), tx('Your manager checks and the floor is dry, so the glasses come out of your pay.', 'Manajermu mengecek dan lantainya kering, jadi harga gelasnya dipotong dari gajimu.'), { hiddenCost: true, change: { money: -15 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-recognised', mood: 'trouble', trouble: 'Obsession', title: tx('Table Four Knows You', 'Meja Empat Mengenalmu'), cast: tx('Four fans and a birthday cake', 'Empat fans dan kue ulang tahun'), expression: 'Shocked',
    story: tx('Four fans come to the restaurant because you work here. They want you to eat cake with them.', 'Empat fans datang ke restoran karena kamu kerja di sini. Mereka mengajakmu makan kue bersama.'),
    choices: [
      ch(tx('Eat the cake', 'Ikut makan kuenya'), tx('You eat cake together, and they post a video that shows where you work.', 'Kalian makan kue bersama, dan mereka memposting video yang menunjukkan tempat kerjamu.'), { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch(tx('Keep working', 'Tetap kerja'), tx('They leave a one-star review because you wouldn\'t eat the cake.', 'Mereka memberi bintang satu karena kamu tidak mau makan kuenya.'), { size: { fans: -1 } }),
    ],
  }),
];

// ── Factory shift ($75, 2 slots, anyone) ─────────────────────
const FACTORY: GameEvent[] = [
  job('factory', {
    id: 'factory-asmr', mood: 'opportunity', title: tx('Conveyor Belt ASMR', 'ASMR Ban Berjalan'), cast: tx('A conveyor belt that sounds amazing', 'Ban berjalan yang suaranya merdu'), expression: 'Delighted',
    story: tx('Your factory machine makes a relaxing sound that would do well online, but phones aren\'t allowed at work.', 'Mesin pabrikmu bunyinya enak didengar dan cocok untuk konten, tapi HP dilarang di tempat kerja.'),
    choices: [
      ch(tx('Secretly record it', 'Rekam diam-diam'), tx('People use the sound to fall asleep: "loop this for 10 hours pls"', 'Orang-orang memutar suaranya supaya bisa tidur: "bikin versi 10 jam dong kak"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You get caught with your phone, so you get a written warning and an unpaid break.', 'Kamu ketahuan membawa HP, jadi kamu dapat surat peringatan dan istirahatmu tidak dibayar.'), change: { money: -30, ...heat(4, 'Legal') } } } }),
      ch(tx('Follow the rules', 'Ikuti aturan'), tx('You put your phone away and enjoy the sound by yourself for the rest of the shift.', 'HP-mu tetap disimpan, dan kamu menikmati suaranya sendiri sampai shift selesai.'), {}),
    ],
  }),
  job('factory', {
    id: 'factory-overtime', mood: 'trouble', trouble: 'Burnout', title: tx('Overtime Again', 'Lembur Lagi'), cast: tx('A supervisor with a clipboard', 'Supervisor dengan papan jalan'), expression: 'Upset',
    story: tx('Your supervisor offers you a second shift at one and a half times the pay, but you\'re already exhausted.', 'Supervisormu menawarimu satu shift lagi dengan bayaran satu setengah kali lipat, tapi kamu sudah capek sekali.'),
    choices: [
      ch(tx('Take the overtime', 'Ambil lemburnya'), tx('You make an extra $60, but you fall asleep on the bus and miss your stop.', 'Kamu mendapat $60 tambahan, tapi kamu ketiduran di bus dan haltemu terlewat.'), { change: { money: 60, ...heat(8, 'Burnout') } }),
      ch(tx('Go home', 'Pulang'), tx('You sleep for twelve hours and feel much better.', 'Kamu tidur dua belas jam dan merasa jauh lebih segar.'), { change: { heat: -3 } }),
    ],
  }),
  job('factory', {
    id: 'factory-coworker-fan', mood: 'comedy', title: tx('Big Tony Is a Fan', 'Bang Tony Ternyata Fans-mu'), cast: tx('Big Tony, forklift operator', 'Bang Tony, operator forklift'), expression: 'Happy',
    story: tx('Big Tony has never talked to you before. Today he asks how you get your brows to look so good.', 'Bang Tony belum pernah bicara denganmu. Hari ini dia bertanya bagaimana caranya alismu bisa rapi.'),
    choices: [
      ch(tx('Give him a makeover', 'Dandani Bang Tony'), tx('Tony looks incredible, and people love him: "TONY WE LOVE YOU"', 'Bang Tony jadi keren sekali, dan orang-orang suka: "BANG TONY WE LOVE YOU"'), { size: { fans: 2 }, flag: 'friend:tony' }),
      ch(tx('Give him tips privately', 'Beri tips diam-diam'), tx('You write the steps on a note for him, and by Friday his brows look perfect.', 'Kamu menulis caranya di kertas kecil, dan hari Jumat alisnya sudah sempurna.'), {}),
    ],
  }),
  job('factory', {
    id: 'factory-safety', mood: 'trouble', trouble: 'Legal', title: tx('The Safety Inspector', 'Inspektur Keselamatan'), cast: tx('A safety inspector who follows you', 'Inspektur keselamatan yang mengikuti akunmu'), expression: 'Shocked',
    story: tx('A safety inspector saw your factory video and found three violations. Two of them are yours.', 'Inspektur keselamatan menonton video pabrikmu dan menemukan tiga pelanggaran. Dua di antaranya kesalahanmu.'),
    choices: [
      ch(tx('Delete the video', 'Hapus videonya'), tx('She closes the case, but your fans keep asking where the video went.', 'Dia menutup kasusnya, tapi fans-mu terus bertanya videonya ke mana.'), { size: { fans: -1 } }),
      ch(tx('Say you were joking', 'Bilang itu bercanda'), tx('She doesn\'t believe you and gives you a $50 fine.', 'Dia tidak percaya dan memberimu denda $50.'), { hiddenCost: true, change: { money: -50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('factory', {
    id: 'factory-lunch', mood: 'comedy', title: tx('Someone Ate Your Lunch', 'Bekalmu Dimakan Orang'), cast: tx('A sticky note that says "SOME PEOPLE."', 'Catatan tempel bertuliskan "ADA SAJA KELAKUAN ORANG."'), expression: 'Smug',
    story: tx('Someone ate your lunch from the break-room fridge again.', 'Bekalmu di kulkas ruang istirahat dimakan orang lagi.'),
    choices: [
      ch(tx('Post about the thief', 'Jadikan pencurinya konten'), tx('You post "Who Ate My Lunch, part 1", and within an hour the comments have a list of suspects.', 'Kamu memposting "Siapa yang Makan Bekalku, part 1", dan sejam kemudian komentarnya sudah punya daftar tersangka.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('The thief is your supervisor\'s nephew, and your hours get cut because of the post.', 'Pencurinya ternyata keponakan supervisormu, dan jam kerjamu dikurangi gara-gara post itu.'), change: { money: -40 } }, unique: { outcome: tx('The thief says sorry on camera with a cake, and people love the video.', 'Pencurinya minta maaf di depan kamera sambil membawa kue, dan orang-orang suka videonya.'), size: { fans: 3 } } } }),
      ch(tx('Bring two lunches', 'Bawa dua bekal'), tx('Someone eats both lunches and leaves a note that says "THANK YOU."', 'Dua-duanya dimakan orang, dan dia meninggalkan catatan: "MAKASIH."'), { change: { money: -10 } }),
    ],
  }),
  job('factory', {
    id: 'factory-defect', mood: 'opportunity', title: tx('The Defect Bin', 'Kotak Barang Cacat'), cast: tx('A bin of slightly wrong products', 'Sekotak barang yang agak salah'), expression: 'Delighted',
    story: tx('The factory is throwing out a box of rejected products that look fine. Your supervisor says you can have them.', 'Pabrik mau membuang sekotak barang cacat yang kelihatannya baik-baik saja. Kata supervisormu, boleh kamu ambil.'),
    choices: [
      ch(tx('Unbox them online', 'Unboxing di Flaunt'), tx('The comments look for the defect, but nobody can find it.', 'Penonton mencari cacatnya, tapi tidak ada yang menemukannya.'), { size: { fans: 1 } }),
      ch(tx('Sell them', 'Jual'), tx('You make $50, but one buyer complains that the two sides don\'t match.', 'Kamu mendapat $50, tapi satu pembeli protes karena kiri dan kanannya tidak sama.'), { change: { money: 50 } }),
    ],
  }),
];

// ── Boutique shift ($30, Fashion) ────────────────────────────
const BOUTIQUE: GameEvent[] = [
  job('boutique-shift', {
    id: 'boutique-sasha', mood: 'trouble', trouble: 'Outrage', title: tx('{rival} Comes Shopping', '{rival} Datang Berbelanja'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'), expression: 'Smug',
    story: tx('{rival.handle} comes into the shop where you work and asks for something original, "if you know what that is".', '{rival.handle} masuk ke toko tempatmu bekerja dan minta baju yang original, "kalau kamu tahu itu apa".'),
    choices: [
      ch(tx('Help {rival.him} politely', 'Layani dengan sopan'), tx('You find {rival.him} the perfect coat. {rival.She} can\'t find anything to complain about and leaves annoyed.', 'Kamu mencarikan mantel yang pas sekali. Dia tidak bisa komplain apa-apa dan pergi sambil kesal.'), { change: { heat: -2 } }),
      ch(tx('Pick ugly clothes', 'Pilihkan yang jelek'), tx('{rival.She} posts the outfit, {rival.his} fans hate it, and they find out you chose it.', 'Dia memposting outfit-nya, fans-nya tidak suka, dan mereka tahu kamu yang memilihnya.'), { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 }, flag: 'feud:sasha' }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-tags-on', mood: 'trouble', trouble: 'Legal', title: tx('The "Unworn" Dress', 'Gaun yang "Belum Dipakai"'), cast: tx('A customer, leaving a trail of glitter', 'Pelanggan yang meninggalkan jejak glitter'), expression: 'Upset',
    story: tx('A customer wants to return a dress she says she never wore, but you saw her dance in it on Flaunt.', 'Seorang pelanggan mau mengembalikan gaun yang katanya belum pernah dipakai, padahal kamu melihatnya joget pakai gaun itu di Flaunt.'),
    choices: [
      ch(tx('Refuse the return', 'Tolak pengembaliannya'), tx('She asks for your manager, who has seen the video too and also refuses.', 'Dia minta bertemu manajermu, yang juga sudah menonton videonya dan ikut menolak.'), { size: { haters: 1 } }),
      ch(tx('Post her video', 'Posting video jogetnya'), tx('You post her video and people laugh, but her lawyer sees it too.', 'Kamu memposting videonya dan orang-orang tertawa, tapi pengacaranya juga melihatnya.'), { change: heat(8, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-window', mood: 'opportunity', title: tx('Decorate the Shop Window', 'Tata Etalase Toko'), cast: tx('Two bare mannequins and a deadline', 'Dua manekin polos dan waktu yang mepet'), expression: 'Delighted',
    story: tx('The person who decorates the shop window quit this morning. Your manager gives you one hour to do it.', 'Penata etalase toko berhenti kerja tadi pagi. Manajermu memberimu waktu satu jam untuk menggantikannya.'),
    choices: [
      ch(tx('Try something bold', 'Coba gaya yang berani'), tx('People love your window and stop to take photos of it.', 'Orang-orang suka etalasemu dan berhenti untuk memotretnya.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Your window scares the customers, so your manager takes it down and cuts your pay by $15.', 'Etalasemu membuat pelanggan takut, jadi manajermu membongkarnya dan memotong gajimu $15.'), change: { money: -15 } }, unique: { outcome: tx('A trend account picks your window as the best of the week, and now you\'re in charge of it.', 'Sebuah akun tren memilih etalasemu jadi yang terbaik minggu ini, dan sekarang kamu yang mengurusnya.'), size: { fans: 3 }, flag: 'job:window-stylist' } } }),
      ch(tx('Keep it classic', 'Pilih yang klasik'), tx('You use a simple beige coat and bag, and the coat sells that afternoon.', 'Kamu memajang mantel dan tas krem yang sederhana, dan sorenya mantelnya laku.'), { change: { money: 10 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-steal-fit', mood: 'comedy', title: tx('"I Want What You\'re Wearing"', '"Aku Mau yang Kamu Pakai"'), cast: tx('A customer pointing at all of you', 'Pelanggan yang menunjukmu dari atas sampai bawah'), expression: 'Smug',
    story: tx('A customer wants to buy everything you\'re wearing. Half of it is from this shop, but you found the rest on a sidewalk.', 'Seorang pelanggan ingin membeli semua yang kamu pakai. Setengahnya dari toko ini, tapi setengahnya lagi kamu temukan di pinggir jalan.'),
    choices: [
      ch(tx('Sell her similar clothes', 'Jual baju yang mirip'), tx('You put together a similar outfit from the shop, and she buys all of it.', 'Kamu menyusun outfit yang mirip dari toko, dan dia membeli semuanya.'), { change: { money: 25 } }),
      ch(tx('Tell the truth', 'Jujur saja'), tx('You tell her you found half of it on a sidewalk, and she posts that as a fashion tip.', 'Kamu bilang setengahnya kamu temukan di pinggir jalan, dan dia mempostingnya sebagai tips fashion.'), { size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-dressing-room', mood: 'trouble', trouble: 'Obsession', title: tx('Fitting Room Three', 'Kamar Pas Nomor Tiga'), cast: tx('A fan behind a curtain', 'Seorang fans di balik tirai'), expression: 'Shocked',
    story: tx('A fan has been in the fitting room for two hours, trying on your outfits. Other customers are waiting.', 'Seorang fans sudah dua jam di kamar pas, mencoba semua outfit-mu. Pelanggan lain menunggu.'),
    choices: [
      ch(tx('Ask them to leave', 'Minta dia keluar'), tx('They leave quietly, then give the shop a one-star review about you.', 'Dia pergi baik-baik, lalu memberi toko ini bintang satu gara-gara kamu.'), { size: { fans: -1 } }),
      ch(tx('Take a photo together', 'Foto bersama'), tx('They post the photo, but the caption tells everyone when you work.', 'Dia memposting fotonya, tapi caption-nya memberi tahu semua orang jam kerjamu.'), { change: heat(8, 'Obsession'), size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-discount', mood: 'opportunity', title: tx('Staff Discount Day', 'Hari Diskon Karyawan'), cast: tx('A rail marked 70% off', 'Rak bertuliskan diskon 70%'), expression: 'Delighted',
    story: tx('Staff get 70% off today only, and the jacket you\'ve wanted for a month is included.', 'Hari ini saja karyawan dapat diskon 70%, dan jaket yang kamu incar sebulan ini termasuk.'),
    choices: [
      ch(tx('Buy the jacket', 'Beli jaketnya'), tx('The jacket fits perfectly, but it costs you most of today\'s pay.', 'Jaketnya pas sekali, tapi menghabiskan hampir semua gajimu hari ini.'), { change: { money: -30 }, size: { fans: 1 } }),
      ch(tx('Don\'t buy it', 'Jangan beli'), tx('You put it back and save your money. The next customer buys it.', 'Kamu mengembalikannya, dan uangmu aman. Pelanggan berikutnya membelinya.'), {}),
    ],
  }),
];

// ── Paid photoshoot ($400, Rising, Beloved/Relatable) ────────
const PHOTOSHOOT: GameEvent[] = [
  job('paid-photoshoot', {
    id: 'shoot-diva-photographer', mood: 'trouble', trouble: 'Burnout', title: tx('Marco Won\'t Stop Shooting', 'Marco Tidak Mau Berhenti'), cast: tx('Marco, photographer, one name only', 'Marco, fotografer yang namanya cuma satu kata'), expression: 'Upset',
    story: tx('You\'ve been modeling for five hours, and Marco, the photographer, still wants more photos.', 'Kamu sudah lima jam jadi model, dan Marco, fotografernya, masih mau foto lagi.'),
    choices: [
      ch(tx('Keep going', 'Lanjut difoto'), tx('You get the best photo anyone has ever taken of you, but your feet hurt.', 'Kamu mendapat foto terbaikmu selama ini, tapi kakimu pegal sekali.'), { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Ask for a break', 'Minta istirahat'), tx('Marco is annoyed, ends the day early, and pays you $50 less.', 'Marco kesal, mengakhiri pemotretan lebih cepat, dan memotong bayaranmu $50.'), { hiddenCost: true, change: { money: -50 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-retouch', mood: 'trouble', trouble: 'Outrage', title: tx('Where Did Your Ears Go?', 'Telingamu ke Mana?'), cast: tx('The final photos, missing two ears', 'Foto final, kurang dua telinga'), expression: 'Shocked',
    story: tx('The brand edited your photos so much that your ears are gone, and people are making fun of it.', 'Brand-nya mengedit fotomu sampai telingamu hilang, dan orang-orang menertawakannya.'),
    choices: [
      ch(tx('Post the original', 'Posting foto aslinya'), tx('You post the real photo, and people celebrate: "THE EARS ARE BACK". The brand isn\'t happy about it.', 'Kamu memposting foto aslinya, dan orang-orang senang: "TELINGANYA BALIK". Brand-nya tidak suka.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The brand says you broke the contract and keeps $150 of your fee.', 'Kata brand-nya kamu melanggar kontrak, jadi bayaranmu dipotong $150.'), change: { money: -150, ...heat(6, 'Legal') }, size: { fans: 1 } } } }),
      ch(tx('Say nothing', 'Diam saja'), tx('People think you asked for the editing, so they blame you.', 'Orang mengira kamu yang minta diedit begitu, jadi mereka menyalahkanmu.'), { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-bts', mood: 'opportunity', title: tx('Behind the Scenes', 'Di Balik Layar'), cast: tx('A bored intern with a phone', 'Anak magang yang bosan sambil memegang HP'), expression: 'Delighted',
    story: tx('An intern filmed you doing a silly dance between shots. It\'s more fun than the brand\'s own campaign.', 'Anak magang merekammu joget konyol di sela pemotretan. Videonya lebih seru dari kampanye brand-nya.'),
    choices: [
      ch(tx('Post the clip', 'Posting videonya'), tx('The clip spreads, and even Marco likes it.', 'Videonya menyebar, dan Marco pun memberi like.'), { size: { fans: 2 } }),
      ch(tx('Ask to delete it', 'Minta dihapus'), tx('The intern says it\'s deleted, but it isn\'t.', 'Anak magang itu bilang sudah dihapus, padahal belum.'), {}),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-late-payment', mood: 'trouble', trouble: 'Legal', title: tx('You Haven\'t Been Paid', 'Bayaranmu Belum Masuk'), cast: tx('An accounts department with one reply', 'Bagian keuangan dengan satu jawaban'), expression: 'Upset',
    story: tx('You still haven\'t been paid for your last shoot. For a month, they\'ve only said it\'s being processed.', 'Bayaran pemotretanmu yang terakhir belum masuk. Sudah sebulan mereka cuma bilang sedang diproses.'),
    choices: [
      ch(tx('Keep asking politely', 'Tagih baik-baik'), tx('After six friendly emails they pay you, but they take off a $40 "processing fee".', 'Setelah enam email yang ramah, kamu dibayar, tapi dipotong $40 untuk "biaya proses".'), { hiddenCost: true, change: { money: -40 } }),
      ch(tx('Name them publicly', 'Sebut namanya di publik'), tx('Other unpaid creators join in, and you get paid within an hour. Then the company\'s lawyer writes to you.', 'Kreator lain yang belum dibayar ikut bicara, dan sejam kemudian kamu dibayar. Lalu pengacara mereka mengirimimu surat.'), { change: heat(10, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-wardrobe-fail', mood: 'comedy', title: tx('Your Zipper Broke', 'Ritsletingmu Rusak'), cast: tx('A zipper that has given up', 'Ritsleting yang sudah menyerah'), expression: 'Shocked',
    story: tx('The zipper on the main outfit breaks during the shoot, and all you can find is a stapler.', 'Ritsleting baju utamanya rusak saat pemotretan, dan yang ada cuma stapler.'),
    choices: [
      ch(tx('Staple it shut', 'Staples saja'), tx('The staples hold, and you get a $40 bonus for saving the shoot.', 'Staplesnya kuat, dan kamu dapat bonus $40 karena menyelamatkan pemotretan.'), { change: { money: 40 } }),
      ch(tx('Wear it backward', 'Pakai terbalik'), tx('The client loves it and shoots all the photos that way.', 'Kliennya suka, dan semua fotonya diambil dengan baju terbalik.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('The client doesn\'t like it, so you have to redo the shoot tomorrow and you lose $100.', 'Kliennya tidak suka, jadi besok kamu harus foto ulang dan kehilangan $100.'), change: { money: -100 } }, unique: { outcome: tx('The brand sells the backward version, names it after you, and pays you $100.', 'Brand-nya menjual versi terbalik itu, menamainya dengan namamu, dan membayarmu $100.'), change: { money: 100 }, size: { fans: 2 } } } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-landmark', mood: 'trouble', trouble: 'Legal', title: tx('Nobody Got a Permit', 'Tidak Ada yang Mengurus Izin'), cast: tx('A production manager, sweating', 'Manajer produksi yang berkeringat'), expression: 'Upset',
    story: tx('You\'re shooting at a famous landmark, but nobody asked for permission, and security is walking over.', 'Kamu sedang pemotretan di tempat terkenal, tapi tidak ada yang mengurus izin, dan petugas keamanan mendekat.'),
    choices: [
      ch(tx('Leave now', 'Pergi sekarang'), tx('You move the shoot to a parking garage. You\'re paid $50 less, but nobody gets a fine.', 'Pemotretannya pindah ke gedung parkir. Bayaranmu dipotong $50, tapi tidak ada yang kena denda.'), { hiddenCost: true, change: { money: -50 } }),
      ch(tx('Keep shooting', 'Lanjut foto'), tx('The photos are stunning, but security writes down your name.', 'Fotonya luar biasa, tapi petugas keamanan mencatat namamu.'), { change: heat(10, 'Legal'), size: { fans: 2 } }),
    ],
  }),
];

// ── Lookbook shoot ($900, Influencer, Fashion) ───────────────
const LOOKBOOK: GameEvent[] = [
  job('lookbook-shoot', {
    id: 'lookbook-designer-tantrum', mood: 'trouble', trouble: 'Burnout', title: tx('The Designer Walked Out', 'Desainernya Kabur'), cast: tx('A designer, halfway to the parking lot', 'Desainer yang sudah separuh jalan ke parkiran'), expression: 'Shocked',
    story: tx('The designer got angry and walked out of the shoot. Now thirty people are waiting for you to do something.', 'Desainernya marah lalu pergi. Sekarang tiga puluh orang menunggumu melakukan sesuatu.'),
    choices: [
      ch(tx('Direct the shoot yourself', 'Ambil alih pemotretannya'), tx('You finish on time. The designer comes back, takes the credit, and pays you $150 to stay quiet.', 'Kamu selesai tepat waktu. Desainernya kembali, mengaku itu karyanya, dan membayarmu $150 supaya diam.'), { change: { money: 150, ...heat(8, 'Burnout') }, size: { fans: 1 } }),
      ch(tx('Wait for the designer', 'Tunggu desainernya'), tx('The designer comes back four hours later, and the shoot finally starts.', 'Empat jam kemudian desainernya kembali, dan pemotretannya baru dimulai.'), { change: heat(4, 'Burnout') }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-couture', mood: 'comedy', title: tx('The Dress Has a Bodyguard', 'Gaun yang Punya Bodyguard'), cast: tx('A dress with its own security', 'Gaun dengan pengawal pribadi'), expression: 'Shocked',
    story: tx('You\'re wearing a dress that costs more than a house and has its own bodyguard. You\'re about to sneeze.', 'Kamu memakai gaun yang lebih mahal dari rumah dan punya bodyguard sendiri. Tiba-tiba kamu mau bersin.'),
    choices: [
      ch(tx('Hold it and pose', 'Tahan, lalu pose'), tx('You hold it in, and your watery eyes make the photos look beautiful.', 'Kamu menahannya, dan matamu yang berair membuat fotonya kelihatan indah.'), { size: { fans: 2 } }),
      ch(tx('Secretly post the dress', 'Bocorkan gaunnya'), tx('Everyone is talking about the dress by lunch, but your contract said not to show it.', 'Siangnya semua orang membahas gaunnya, padahal kontrakmu melarangmu menunjukkannya.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('The brand says you broke the contract, takes back $400, and sends you a letter from a lawyer.', 'Kata brand-nya kamu melanggar kontrak. Mereka menarik kembali $400 dan mengirim surat dari pengacara.'), change: { money: -400, ...heat(12, 'Legal') }, size: { fans: 1 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-editor', mood: 'opportunity', title: tx('An Editor on Set', 'Ada Editor di Lokasi'), cast: tx('A magazine editor who blinks very slowly', 'Editor majalah yang berkedip sangat pelan'), expression: 'Happy',
    story: tx('A powerful magazine editor is watching the shoot, and the stylist thinks she\'s here for you.', 'Seorang editor majalah berpengaruh mengamati pemotretan, dan kata stylist-nya dia datang karena kamu.'),
    choices: [
      ch(tx('Introduce yourself', 'Perkenalkan diri'), tx('She only says "We\'ll see", but the stylist tells you that means she loves you.', 'Dia cuma bilang "Kita lihat nanti", tapi kata stylist-nya itu artinya dia suka sekali padamu.'), { size: { fans: 2 }, flag: 'contact:editor', rolled: { bad: { outcome: tx('She already knows who you are, and she doesn\'t like you.', 'Dia sudah tahu kamu siapa, dan dia tidak suka padamu.'), size: { haters: 1 } } } }),
      ch(tx('Focus on your work', 'Fokus bekerja'), tx('After the shoot, you find a card with her phone number on your chair.', 'Setelah pemotretan, ada kartu berisi nomor teleponnya di kursimu.'), { size: { fans: 1 }, flag: 'contact:editor' }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-real-fur', mood: 'trouble', trouble: 'Outrage', title: tx('That Fur Is Real', 'Itu Bulu Asli'), cast: tx('A coat that used to be several animals', 'Mantel yang dulunya beberapa ekor hewan'), expression: 'Upset',
    story: tx('The last outfit is a coat, and the label says it\'s real fur. Your name will be under the photo.', 'Baju terakhirnya mantel, dan di labelnya tertulis bulu asli. Namamu akan ada di bawah fotonya.'),
    choices: [
      ch(tx('Refuse to wear it', 'Tolak memakainya'), tx('They cut your fee by $200, but fans hear that you refused and thank you.', 'Bayaranmu dipotong $200, tapi fans mendengar kamu menolak dan berterima kasih padamu.'), { hiddenCost: true, change: { money: -200 }, size: { fans: 2 } }),
      ch(tx('Wear it anyway', 'Tetap pakai mantelnya'), tx('You\'re paid in full plus a $200 bonus, but people are angry with you.', 'Kamu dibayar penuh plus bonus $200, tapi orang-orang marah padamu.'), { change: { money: 200, ...heat(12, 'Outrage') }, size: { fans: -1, haters: 3 } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-other-model', mood: 'trouble', trouble: 'Outrage', title: tx('The Other Model Blocks You', 'Model Lain Menghalangimu'), cast: tx('A model with 9M followers', 'Model dengan 9 juta followers'), expression: 'Smug',
    story: tx('The other model has nine million followers and keeps blocking your light on purpose.', 'Model yang satu lagi punya sembilan juta followers dan sengaja terus menghalangi cahayamu.'),
    choices: [
      ch(tx('Pose better than her', 'Kalahkan posenya'), tx('The photographer uses your photos instead of hers, and she insults you in her story.', 'Fotografernya memilih fotomu, bukan foto dia, dan dia mengejekmu di story.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch(tx('Offer her a snack', 'Tawari camilan'), tx('She was just hungry. She calls you her new best friend in front of nine million followers.', 'Ternyata dia cuma lapar. Dia menyebutmu sahabat barunya di depan sembilan juta followers.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('She calls you "the only nice one" in a video, and now everyone else on set is angry at you.', 'Dia menyebutmu "satu-satunya yang baik" di sebuah video, dan sekarang semua orang di lokasi kesal padamu.'), size: { haters: 2 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-afterparty', mood: 'opportunity', title: tx('The Wrap Party', 'Pesta Penutupan'), cast: tx('Fashion people and very small food', 'Orang-orang fashion dan makanan mungil'), expression: 'Delighted',
    story: tx('Important fashion people are at the party after the shoot. You\'re tired, but it\'s a good chance to meet them.', 'Orang-orang penting dunia fashion ada di pesta setelah pemotretan. Kamu capek, tapi ini kesempatan bagus untuk kenalan.'),
    choices: [
      ch(tx('Talk to everyone', 'Sapa semua orang'), tx('You make three useful contacts, but you go home with sore feet.', 'Kamu dapat tiga kenalan penting, tapi pulang dengan kaki pegal.'), { change: heat(6, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Leave early', 'Pulang duluan'), tx('You go home to eat and rest, and your fans are glad you\'re taking care of yourself.', 'Kamu pulang untuk makan dan istirahat, dan fans-mu senang kamu menjaga diri.'), { size: { fans: 1 } }),
    ],
  }),
];


// ── Reputation jobs (Milestone 5) ────────────────────────────
const CHARITY: GameEvent[] = [
  job('charity-drive', {
    id: 'charity-mayor', mood: 'opportunity', title: tx('The Mayor Shows Up', 'Pak Wali Kota Datang'), cast: tx('The mayor and two photographers', 'Pak Wali Kota dan dua fotografer'), expression: 'Happy',
    story: tx('The mayor has come to the soup kitchen for a photo and wants to stand next to you.', 'Pak Wali Kota datang ke dapur umum untuk foto dan mau berdiri di sebelahmu.'),
    choices: [
      ch(tx('Pose with the mayor', 'Foto bersama'), tx('The photo is in the local paper, and new people start following you.', 'Fotonya masuk koran lokal, dan kamu dapat followers baru.'), { size: { fans: 2 } }),
      ch(tx('Keep serving soup', 'Lanjut membagikan sup'), tx('You keep working in the background of every photo, and people respect you for it.', 'Di semua foto kamu tetap bekerja di belakang, dan orang-orang menghargainya.'), { size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-donation-box', mood: 'comedy', title: tx('Nobody Is Donating', 'Belum Ada yang Menyumbang'), cast: tx('A donation box shaped like a sad dog', 'Kotak sumbangan berbentuk anjing sedih'), expression: 'Upset',
    story: tx('Your donation box looks like a sad dog. After three hours, it only has two coins and a button in it.', 'Kotak sumbanganmu berbentuk anjing sedih. Setelah tiga jam, isinya cuma dua koin dan satu kancing.'),
    choices: [
      ch(tx('Do the dog\'s voice', 'Tirukan suara anjing'), tx('You ask for coins in a sad dog voice. Kids bring their parents over, and the box is full by four.', 'Kamu minta sumbangan dengan suara anjing sedih. Anak-anak mengajak orang tuanya, dan jam empat kotaknya penuh.'), { size: { fans: 2 } }),
      ch(tx('Donate your own money', 'Sumbang pakai uangmu'), tx('You put in $20. A kid sees you and asks their mom to give something too.', 'Kamu memasukkan $20. Seorang anak melihatmu dan meminta ibunya ikut menyumbang.'), { change: { money: -20 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-clout-accusation', mood: 'trouble', trouble: 'Outrage', title: tx('"Doing Charity for Clout"', 'Dituduh Amal Demi Konten'), cast: tx('An anonymous account with a magnifying glass', 'Akun anonim dengan foto kaca pembesar'), expression: 'Upset',
    story: tx('An anonymous account says you only volunteer to get attention, but you never even posted about it.', 'Sebuah akun anonim bilang kamu jadi relawan cuma demi konten, padahal kamu belum pernah mempostingnya.'),
    choices: [
      ch(tx('Stay quiet', 'Diam saja'), tx('People point out that you never posted about it, and the account goes private.', 'Orang-orang bilang kamu tidak pernah memposting soal itu, dan akunnya langsung dikunci.'), { size: { fans: 1 } }),
      ch(tx('Post a defense', 'Posting pembelaan'), tx('Now you\'ve posted about volunteering, so people think the account was right.', 'Sekarang kamu benar-benar memposting soal jadi relawan, jadi orang mengira akun itu benar.'), { change: heat(4, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-old-lady', mood: 'opportunity', title: tx('Three Hundred Scarves', 'Tiga Ratus Syal'), cast: tx('A 94-year-old who knits faster than you type', 'Nenek 94 tahun yang merajut lebih cepat dari ketikanmu'), expression: 'Delighted',
    story: tx('An old lady has knitted three hundred scarves for charity and asks if you can help them go viral.', 'Seorang nenek merajut tiga ratus syal untuk amal dan meminta bantuanmu supaya syalnya viral.'),
    choices: [
      ch(tx('Feature her scarves', 'Promosikan syalnya'), tx('The scarves sell out in an hour, and she gives you one too.', 'Syalnya habis dalam sejam, dan beliau memberimu satu juga.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Resellers buy all the scarves and sell them for three times the price, and people blame you.', 'Reseller memborong syalnya dan menjualnya tiga kali lipat, dan orang-orang menyalahkanmu.'), size: { haters: 1 } }, unique: { outcome: tx('You get a fashion brand to pay a good price for her scarves, and she gives you $200.', 'Kamu membuat sebuah brand fashion membeli syalnya dengan harga bagus, dan beliau memberimu $200.'), change: { money: 200 }, size: { fans: 2 } } } }),
      ch(tx('Just buy one', 'Beli satu syal saja'), tx('It\'s itchy but very warm, and she puts it on you herself.', 'Syalnya gatal tapi hangat sekali, dan beliau sendiri yang memakaikannya.'), { change: { money: -15 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-burnout', mood: 'trouble', trouble: 'Burnout', title: tx('Too Many Good Causes', 'Terlalu Banyak Acara Amal'), cast: tx('Your calendar, fully booked', 'Kalendermu yang sudah penuh'), expression: 'Upset',
    story: tx('You agreed to help at every charity event in town, but two of them are at the same time tomorrow.', 'Kamu mengiyakan semua acara amal di kota, tapi besok ada dua yang jamnya sama.'),
    choices: [
      ch(tx('Cancel some of them', 'Batalkan beberapa acara'), tx('You apologize to four organizers, and you finally get some sleep.', 'Kamu minta maaf ke empat panitia, dan akhirnya kamu bisa tidur.'), { change: { heat: -4 } }),
      ch(tx('Do all of them', 'Datangi semuanya'), tx('You make it to every event and the organizers cheer, but you\'re exhausted.', 'Kamu datang ke semua acara dan panitianya bersorak, tapi kamu capek sekali.'), { change: heat(8, 'Burnout'), size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-sasha-shows-up', mood: 'comedy', title: tx('{rival} Volunteers Too', '{rival} Ikut Jadi Relawan'), cast: tx('{rival.handle} (rival), holding a ladle', '{rival.handle} (rival), memegang centong'), expression: 'Smug',
    story: tx('{rival} comes to the soup kitchen with a film crew and serves one man eleven times to get a good shot.', '{rival} datang ke dapur umum membawa kru dan melayani satu bapak sebelas kali demi rekaman yang bagus.'),
    choices: [
      ch(tx('Just keep working', 'Lanjut bekerja saja'), tx('You serve sixty people in the background of {rival.his} video, and people praise you instead.', 'Kamu melayani enam puluh orang di latar belakang videonya, jadi malah kamu yang dipuji.'), { size: { fans: 2 } }),
      ch(tx('Film {rival.him} doing it', 'Rekam kelakuannya'), tx('Your video spreads and people make fun of {rival.him}. {rival.She} knows you filmed it.', 'Videomu menyebar dan orang-orang menertawakannya. Dia tahu kamu yang merekam.'), { change: heat(4, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
];

const FESTIVAL: GameEvent[] = [
  job('festival-crew', {
    id: 'festival-backstage', mood: 'opportunity', title: tx('Backstage With the Headliner', 'Di Belakang Panggung'), cast: tx('A headliner who needs a sandwich', 'Bintang utama yang butuh roti lapis'), expression: 'Delighted',
    story: tx('You bring the festival\'s main singer a sandwich, and they ask for your name.', 'Kamu membawakan roti lapis untuk penyanyi utama festival, dan dia menanyakan namamu.'),
    choices: [
      ch(tx('Ask for a photo', 'Minta foto'), tx('They pose with their mouth full, and people are jealous of your job.', 'Dia berpose dengan mulut penuh, dan orang-orang iri dengan pekerjaanmu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Photos aren\'t allowed backstage, so security takes your phone and you aren\'t paid for the shift.', 'Di belakang panggung dilarang foto, jadi HP-mu disita petugas dan shift ini tidak dibayar.'), change: { money: -60 } } } }),
      ch(tx('Tell them your name', 'Sebutkan namamu'), tx('During the show, the singer dedicates a song to you, and the crowd cheers.', 'Di atas panggung, dia mempersembahkan satu lagu untukmu, dan penonton bersorak.'), { size: { fans: 1 } }),
      ch(tx('Enter the dance-off', 'Ikut dance-off'), tx('You\'re signed up for the dance-off. You\'ll find it in Action → Special.', 'Kamu sudah terdaftar di dance-off. Cek di Action → Spesial.'), { opensSpecial: 'dance-off' }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-mud', mood: 'comedy', title: tx('Your Shoe Is Lost in the Mud', 'Sepatumu Hilang di Lumpur'), cast: tx('Mud, in every direction', 'Lumpur, ke segala arah'), expression: 'Upset',
    story: tx('After the rain, you lost your left shoe in the festival mud.', 'Setelah hujan, sepatu kirimu hilang di lumpur festival.'),
    choices: [
      ch(tx('Film the search', 'Rekam pencariannya'), tx('A dozen strangers see your video and come to help you dig.', 'Belasan orang melihat videomu dan datang membantu menggali.'), { size: { fans: 2 } }),
      ch(tx('Buy new boots', 'Beli sepatu bot'), tx('Only one stall sells boots, and they\'re very expensive.', 'Cuma ada satu kios yang menjual sepatu bot, dan harganya mahal sekali.'), { change: { money: -45 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-lost-kid', mood: 'opportunity', title: tx('A Lost Kid', 'Anak Hilang'), cast: tx('A small kid with a very big balloon', 'Anak kecil dengan balon besar sekali'), expression: 'Happy',
    story: tx('A small kid is alone at your gate. They\'ve lost their mom.', 'Seorang anak kecil sendirian di gerbangmu. Dia terpisah dari ibunya.'),
    choices: [
      ch(tx('Help find their mom', 'Bantu cari ibunya'), tx('You find her in ten minutes. She recognizes you and posts a long thank-you.', 'Sepuluh menit kemudian ibunya ketemu. Dia mengenalimu dan memposting ucapan terima kasih yang panjang.'), { size: { fans: 2 } }),
      ch(tx('Call security', 'Panggil petugas'), tx('Security finds the mom quickly, and the kid gives you the balloon as a thank-you.', 'Petugas cepat menemukan ibunya, dan anak itu memberimu balonnya sebagai tanda terima kasih.'), {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-fan-mob', mood: 'trouble', trouble: 'Obsession', title: tx('Recognized at the Gate', 'Dikenali di Gerbang'), cast: tx('A crowd of your followers in glitter', 'Kerumunan followers-mu, penuh glitter'), expression: 'Shocked',
    story: tx('You\'re checking tickets at the festival gate when fans recognize you and start lining up to meet you.', 'Kamu sedang memeriksa tiket di gerbang festival saat fans mengenalimu dan mulai antre untuk bertemu.'),
    choices: [
      ch(tx('Take quick selfies', 'Selfie cepat'), tx('You take forty selfies in ten minutes, but the people waiting to get in are angry.', 'Kamu selfie empat puluh kali dalam sepuluh menit, tapi orang yang antre masuk jadi marah.'), { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch(tx('Keep checking tickets', 'Tetap periksa tiket'), tx('You keep the line moving, but one fan posts that you were rude.', 'Antreannya tetap lancar, tapi seorang fans memposting bahwa kamu jutek.'), { size: { fans: -1 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-overtime', mood: 'trouble', trouble: 'Burnout', title: tx('The 18-Hour Shift', 'Shift 18 Jam'), cast: tx('A crew boss with a megaphone', 'Bos kru dengan toa'), expression: 'Upset',
    story: tx('The night crew didn\'t show up. Your boss offers you double pay to stay until 4 a.m.', 'Kru malam tidak datang. Bosmu menawarkan bayaran dobel kalau kamu kerja sampai jam 4 pagi.'),
    choices: [
      ch(tx('Stay until four', 'Tetap sampai jam empat'), tx('You earn double, but you\'re exhausted and your ears are ringing.', 'Kamu dibayar dobel, tapi capek sekali dan telingamu berdenging.'), { change: { money: 110, ...heat(8, 'Burnout') } }),
      ch(tx('Go home', 'Pulang'), tx('Your boss understands, and you\'re asleep by midnight.', 'Bosmu maklum, dan tengah malam kamu sudah tidur.'), {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-stage-dive', mood: 'comedy', title: tx('A Singer Jumps at You', 'Penyanyi Melompat ke Arahmu'), cast: tx('A singer, already in the air', 'Penyanyi yang sudah melompat'), expression: 'Shocked',
    story: tx('A singer jumps off the stage for the crowd to catch them, but only you are standing there.', 'Seorang penyanyi melompat dari panggung supaya ditangkap penonton, tapi di situ cuma ada kamu.'),
    choices: [
      ch(tx('Catch the singer', 'Tangkap'), tx('You catch them, they keep singing, and people say you deserve a raise.', 'Kamu berhasil menangkapnya, dia lanjut bernyanyi, dan kata orang gajimu harus naik.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You both fall over, but nobody is hurt. People make fun of you all week.', 'Kalian berdua jatuh, tapi tidak ada yang terluka. Orang mengejekmu seminggu penuh.'), size: { fans: 1, haters: 2 } } } }),
      ch(tx('Dodge', 'Menghindar'), tx('The singer lands safely on a pile of bean bags and finishes the song.', 'Penyanyinya mendarat dengan aman di tumpukan bean bag, lalu menyelesaikan lagunya.'), {}),
    ],
  }),
];

const FLYER: GameEvent[] = [
  job('flyer-promo', {
    id: 'flyer-what-app', mood: 'comedy', title: tx('What Does the App Do?', 'Ini Aplikasi Apa?'), cast: tx('A curious grandmother', 'Nenek yang penasaran'), expression: 'Shocked',
    story: tx('A grandmother asks what the app on your flyer does. The flyer only says WIN BIG, and you don\'t know either.', 'Seorang nenek bertanya aplikasi di brosurmu itu untuk apa. Di brosurnya cuma tertulis MENANG BESAR, dan kamu juga tidak tahu.'),
    choices: [
      ch(tx('Make something up', 'Karang jawabannya'), tx('You say it\'s for recipes, so she downloads it and asks you where to find the soups.', 'Kamu bilang itu aplikasi resep, jadi dia langsung men-download-nya dan bertanya resep sup ada di mana.'), { change: heat(3, 'Legal') }),
      ch(tx('Admit you don\'t know', 'Akui kamu tidak tahu'), tx('She likes your honesty and gives you some candy.', 'Dia suka kejujuranmu dan memberimu permen.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-police', mood: 'trouble', trouble: 'Legal', title: tx('An Officer Reads the Flyer', 'Polisi Membaca Brosurnya'), cast: tx('A police officer, reading slowly', 'Polisi yang bacanya pelan-pelan'), expression: 'Upset',
    story: tx('A police officer reads your flyer carefully and asks who you work for. The app may not be legal.', 'Seorang polisi membaca brosurmu dengan teliti dan bertanya kamu kerja untuk siapa. Aplikasinya mungkin tidak legal.'),
    choices: [
      ch(tx('Hand over the flyers', 'Serahkan brosurnya'), tx('The officer takes all your flyers. You don\'t get a fine, but you don\'t get paid either.', 'Polisinya menyita semua brosurmu. Kamu tidak kena denda, tapi juga tidak dibayar.'), { hiddenCost: true, change: { money: -60 } }),
      ch(tx('Talk your way out', 'Cari alasan'), tx('The officer lets you go, but writes down your full name.', 'Polisinya melepasmu, tapi nama lengkapmu dicatat.'), { change: heat(8, 'Legal'), rolled: { bad: { outcome: tx('You talk too much, and you get a fine.', 'Kamu terlalu banyak bicara, dan akhirnya kena denda.'), change: { money: -150, ...heat(10, 'Legal') } } } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-fan-spots', mood: 'trouble', trouble: 'Outrage', title: tx('A Follower Spots You', 'Ketahuan Followers-mu'), cast: tx('A follower who is already filming', 'Followers yang sudah mulai merekam'), expression: 'Shocked',
    story: tx('You\'re handing out flyers for a gambling app. One of your followers films you and laughs at you for needing the money.', 'Kamu sedang membagikan brosur aplikasi judi. Seorang followers merekammu dan mengejekmu karena butuh uang.'),
    choices: [
      ch(tx('Admit needing the money', 'Akui butuh uang'), tx('You say you have rent to pay. Some people respect that, but more are angry about the gambling app.', 'Kamu bilang harus bayar kos. Ada yang salut, tapi lebih banyak yang marah soal aplikasi judinya.'), { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch(tx('Ask to delete it', 'Minta videonya dihapus'), tx('They post a second video about you asking them to delete the first one.', 'Dia memposting video kedua soal kamu yang minta video pertamanya dihapus.'), { size: { haters: 2 } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-boss-bonus', mood: 'opportunity', title: tx('The Boss Has a Bonus', 'Bonus dari Bos'), cast: tx('A man in sunglasses, indoors', 'Pria berkacamata hitam di dalam ruangan'), expression: 'Smug',
    story: tx('Your boss offers you extra cash if you also advertise the gambling app on your own page.', 'Bosmu menawarkan uang tambahan kalau kamu juga mempromosikan aplikasi judinya di akunmu.'),
    choices: [
      ch(tx('Post the app', 'Posting aplikasinya'), tx('You get the money, but your followers think you were hacked and report the post.', 'Kamu dapat uangnya, tapi followers-mu mengira akunmu kena hack dan melaporkan post-nya.'), { change: { money: 150, ...heat(8, 'Legal') }, size: { haters: 2 } }),
      ch(tx('Only hand out flyers', 'Bagikan brosur saja'), tx('He\'s disappointed, but he pays you the normal rate.', 'Dia kecewa, tapi kamu tetap dibayar seperti biasa.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rain', mood: 'comedy', title: tx('Flyers in the Rain', 'Brosur Kehujanan'), cast: tx('Two hundred flyers, now one flyer', 'Dua ratus brosur, sekarang jadi satu'), expression: 'Upset',
    story: tx('The rain made your two hundred flyers stick together, but your boss still wants them all handed out today.', 'Hujan membuat dua ratus brosurmu lengket jadi satu, tapi bosmu tetap mau semuanya habis hari ini.'),
    choices: [
      ch(tx('Make a sculpture', 'Jadikan patung'), tx('You build a small horse from the wet flyers, and an art account shares it.', 'Kamu membuat kuda kecil dari brosur basah, dan sebuah akun seni membagikannya.'), { size: { fans: 1 } }),
      ch(tx('Toss them, go home', 'Buang, lalu pulang'), tx('You still get paid, because your boss never finds out.', 'Kamu tetap dibayar, karena bosmu tidak pernah tahu.'), {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rival-gang', mood: 'trouble', trouble: 'Obsession', title: tx('The Other Flyer Crew', 'Tim Brosur Sebelah'), cast: tx('A flyer crew in matching jackets', 'Tim brosur dengan jaket seragam'), expression: 'Shocked',
    story: tx('Four people from another flyer crew say this is their corner and tell you to leave.', 'Empat orang dari tim brosur lain bilang ini tempat mereka dan menyuruhmu pergi.'),
    choices: [
      ch(tx('Move corners', 'Pindah tempat'), tx('Your new corner is even better, because it has a roof.', 'Tempat barumu malah lebih enak, karena ada atapnya.'), {}),
      ch(tx('Refuse to move', 'Tetap di sini'), tx('You argue for ten minutes while someone films it. Now one of them keeps following you around.', 'Kalian ribut sepuluh menit sambil direkam orang. Sekarang salah satu dari mereka terus membuntutimu.'), { change: heat(6, 'Obsession'), size: { fans: 1, haters: 1 } }),
    ],
  }),
];

const CASINO: GameEvent[] = [
  job('casino-promo', {
    id: 'casino-big-win', mood: 'opportunity', title: tx('A Fake Casino Win', 'Kemenangan Kasino Palsu'), cast: tx('A casino marketer with a script', 'Orang kasino dengan naskah'), expression: 'Smug',
    story: tx('A casino wants to film you pretending to win big. They\'ll pay you if you post the video.', 'Sebuah kasino mau merekam kamu pura-pura menang besar. Kamu dibayar kalau videonya kamu posting.'),
    choices: [
      ch(tx('Film the fake win', 'Rekam kemenangan palsu'), tx('You act surprised and keep the money. Most of your viewers believe you won.', 'Kamu pura-pura kaget dan menyimpan uangnya. Kebanyakan penontonmu percaya kamu menang.'), { change: { money: 300, ...heat(10, 'Legal') }, size: { haters: 1 }, rolled: { bad: { outcome: tx('You keep the money, but people spot the script in your video and know the win was fake.', 'Uangnya kamu simpan, tapi orang-orang melihat naskahnya di videomu dan tahu kemenangannya palsu.'), change: { money: 300, ...heat(16, 'Legal') }, size: { fans: -2, haters: 3 } } } }),
      ch(tx('Refuse to fake it', 'Tolak pura-pura menang'), tx('You only get the basic pay, but you didn\'t lie to your viewers.', 'Kamu cuma dapat bayaran dasar, tapi kamu tidak membohongi penontonmu.'), {}),
    ],
  }),
  job('casino-promo', {
    id: 'casino-young-fans', mood: 'trouble', trouble: 'Outrage', title: tx('"Kids Follow You"', '"Yang Follow Kamu Anak-anak"'), cast: tx('A parents\' group with a petition', 'Grup orang tua dengan petisi'), expression: 'Upset',
    story: tx('Parents start a petition against you for advertising a casino app, because many of your followers are teenagers.', 'Para orang tua membuat petisi karena kamu mengiklankan aplikasi kasino, padahal banyak followers-mu masih remaja.'),
    choices: [
      ch(tx('Add age warnings', 'Tambah peringatan umur'), tx('It calms things down a little, but many people say you should have done it sooner.', 'Suasananya agak mereda, tapi banyak yang bilang harusnya dari dulu.'), { change: { heat: -3 }, size: { fans: -1 } }),
      ch(tx('Ignore the petition', 'Abaikan petisinya'), tx('Twice as many people sign it overnight, and then a journalist calls you.', 'Dalam semalam tanda tangannya jadi dua kali lipat, lalu seorang wartawan meneleponmu.'), { change: heat(10, 'Outrage'), size: { haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-vip', mood: 'opportunity', title: tx('The VIP Invitation', 'Undangan VIP'), cast: tx('A velvet rope and a man with a list', 'Tali beludru dan pria dengan daftar tamu'), expression: 'Delighted',
    story: tx('The casino invites you to a VIP night with free chips and free food.', 'Kasino mengundangmu ke malam VIP dengan koin gratis dan makanan gratis.'),
    choices: [
      ch(tx('Go and gamble', 'Datang dan berjudi'), tx('You use up the free chips, then keep playing with your own money.', 'Koin gratismu habis, lalu kamu lanjut main dengan uang sendiri.'), { moneyRange: [-500, 1_500], change: heat(6, 'Legal') }),
      ch(tx('Just eat the food', 'Makan saja'), tx('You eat a lot of shrimp, meet some fans, and go home without losing any money.', 'Kamu makan banyak udang, bertemu beberapa fans, dan pulang tanpa kehilangan uang.'), { size: { fans: 1 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-regulator', mood: 'trouble', trouble: 'Legal', title: tx('A Letter From the Regulator', 'Surat dari Pengawas'), cast: tx('A very official envelope', 'Amplop yang sangat resmi'), expression: 'Shocked',
    story: tx('The gambling regulator sends you an official letter about your casino posts, and you have to reply soon.', 'Lembaga pengawas perjudian mengirimimu surat resmi soal post kasinomu, dan kamu harus segera membalasnya.'),
    choices: [
      ch(tx('Hire a lawyer', 'Sewa pengacara'), tx('The lawyer is expensive, but the regulator accepts the reply and leaves you alone.', 'Pengacaranya mahal, tapi lembaganya menerima jawabanmu dan masalahnya selesai.'), { change: { money: -400, heat: -6 } }),
      ch(tx('Post the letter online', 'Posting suratnya'), tx('Some fans support you, but the regulator adds your post to the case against you.', 'Sebagian fans mendukungmu, tapi lembaganya menambahkan post-mu ke berkas kasusmu.'), { change: heat(14, 'Legal'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-fan-lost-money', mood: 'trouble', trouble: 'Outrage', title: tx('A Fan Lost Their Rent', 'Uang Kos Fans-mu Habis'), cast: tx('A long message from a fan', 'Pesan panjang dari seorang fans'), expression: 'Upset',
    story: tx('A fan writes to you: "i used your code and lost my rent. not mad at you. just thought you should know."', 'Seorang fans menulis: "aku pakai kode kakak dan uang kosku habis. aku nggak marah kok. cuma pengin kakak tahu aja."'),
    choices: [
      ch(tx('Pay their rent', 'Bayarkan uang kosnya'), tx('You quietly send them the money, and they write back to thank you.', 'Kamu diam-diam mengirim uangnya, dan dia membalas untuk berterima kasih.'), { change: { money: -250, heat: -4 } }),
      ch(tx('Say it\'s their choice', 'Bilang itu pilihannya'), tx('The next day, a screenshot of your reply is everywhere and people are angry.', 'Besoknya, screenshot balasanmu ada di mana-mana dan orang-orang marah.'), { change: heat(10, 'Outrage'), size: { fans: -2, haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-slot-machine', mood: 'comedy', title: tx('You Really Won', 'Kamu Benar-benar Menang'), cast: tx('A slot machine with too many lights', 'Mesin slot dengan terlalu banyak lampu'), expression: 'Shocked',
    story: tx('You only pretend to play for a casino video, but the slot machine pays out a real jackpot.', 'Kamu cuma pura-pura main untuk video kasino, tapi mesin slotnya mengeluarkan jackpot sungguhan.'),
    choices: [
      ch(tx('Keep the jackpot', 'Ambil jackpot-nya'), tx('You keep the money, but most people think the win was fake.', 'Uangnya kamu ambil, tapi kebanyakan orang mengira itu palsu.'), { moneyRange: [200, 2_000], change: heat(8, 'Legal') }),
      ch(tx('Donate the jackpot', 'Sumbangkan'), tx('You give all of it to the soup kitchen, and people are moved: "this is an ad and i\'m crying??"', 'Semuanya kamu sumbangkan ke dapur umum, dan orang-orang terharu: "ini iklan tapi kok gue nangis??"'), { change: { heat: -4 }, size: { fans: 2 } }),
    ],
  }),
];

// ── Milestone 6: the four new niche jobs (PLACEHOLDER writing, six cards each, as M4 asks) ──
const OPEN_MIC: GameEvent[] = [
  job('open-mic', {
    id: 'openmic-crowd-work', mood: 'opportunity', title: tx('Talk to the Audience', 'Mengobrol dengan Penonton'), cast: tx('A couple in the front row, first date', 'Pasangan di baris depan, kencan pertama'), expression: 'Delighted',
    story: tx('During your comedy set, you ask a couple how long they\'ve been together. They met forty minutes ago.', 'Di tengah stand-up, kamu bertanya ke satu pasangan sudah berapa lama jadian. Ternyata mereka baru kenal empat puluh menit.'),
    choices: [
      ch(tx('Keep joking with them', 'Lanjut ledekin mereka'), tx('You interview them from the stage. By the end, they\'re holding hands.', 'Kamu mewawancarai mereka dari panggung. Di akhir acara, mereka sudah bergandengan tangan.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('One of them admits they still live with an ex. The date ends, and people blame you.', 'Salah satunya mengaku masih serumah dengan mantan. Kencannya bubar, dan orang menyalahkanmu.'), size: { haters: 1 } } } }),
      ch(tx('Leave them alone', 'Jangan diganggu'), tx('You move on to other jokes. After the show, the couple thanks you.', 'Kamu lanjut ke materi lain. Selesai acara, pasangan itu berterima kasih.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-bomb', mood: 'trouble', trouble: 'Burnout', title: tx('Nobody Is Laughing', 'Tidak Ada yang Tertawa'), cast: tx('Forty people and one cough', 'Empat puluh orang dan satu batuk'), expression: 'Upset',
    story: tx('Nobody laughs at your jokes. Then someone coughs, and people laugh at the cough.', 'Tidak ada yang tertawa mendengar leluconmu. Lalu ada yang batuk, dan orang-orang menertawakan batuknya.'),
    choices: [
      ch(tx('Joke about the cough', 'Jadikan batuknya bahan lelucon'), tx('You offer the cougher your spot on stage. People finally laugh, and the rest goes well.', 'Kamu menawarkan panggungmu ke orang yang batuk itu. Penonton akhirnya tertawa, dan sisanya lancar.'), { size: { fans: 1 } }),
      ch(tx('Finish early', 'Selesai lebih cepat'), tx('You leave the stage early and spend the night thinking about what went wrong.', 'Kamu turun panggung lebih awal dan semalaman memikirkan apa yang salah.'), { change: heat(4, 'Burnout') }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-heckler', mood: 'trouble', trouble: 'Outrage', title: tx('Someone Interrupts Your Show', 'Penonton Menyela'), cast: tx('A man on his fourth drink', 'Bapak yang sedang minum gelas keempat'), expression: 'Smug',
    story: tx('A drunk man interrupts your best joke by yelling "SAY SOMETHING FUNNY". Someone is filming.', 'Seorang bapak mabuk menyela lelucon terbaikmu dengan teriakan "MANA LUCUNYA". Ada yang merekam.'),
    choices: [
      ch(tx('Make fun of him', 'Ejek balik'), tx('You say even his friends left an hour ago. Everyone laughs, and the clip spreads.', 'Kamu bilang teman-temannya saja sudah pulang dari sejam yang lalu. Semua tertawa, dan klipnya menyebar.'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('You go too far, and the clip that spreads makes you look like a bully.', 'Kamu kebablasan, dan di klip yang menyebar kamu kelihatan seperti tukang bully.'), change: heat(10, 'Outrage'), size: { haters: 2 } } } }),
      ch(tx('Bring him on stage', 'Ajak naik panggung'), tx('You give him the mic, but he can\'t think of anything to say. He stops interrupting.', 'Kamu memberinya mic, tapi dia bingung mau bicara apa. Dia berhenti menyela.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-scout', mood: 'opportunity', title: tx('A Scout Is Watching', 'Ada Pencari Bakat'), cast: tx('Someone in a blazer, taking notes', 'Orang berblazer yang sedang mencatat'), expression: 'Delighted',
    story: tx('Right before your comedy set, the host tells you that a festival scout is in the room.', 'Tepat sebelum kamu tampil stand-up, pembawa acaranya bilang ada pencari bakat festival di ruangan ini.'),
    choices: [
      ch(tx('Try your new jokes', 'Pakai materi baru'), tx('You\'re nervous, but the scout laughs and writes something down.', 'Kamu gugup, tapi pencari bakatnya tertawa dan mencatat sesuatu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Nobody laughs at the new jokes, and the scout stops taking notes.', 'Tidak ada yang tertawa mendengar materi barumu, dan pencari bakatnya berhenti mencatat.'), size: { haters: 1 } }, unique: { outcome: tx('The scout loves the new jokes and books you for a paid showcase.', 'Pencari bakatnya suka materi barumu dan mengundangmu tampil di showcase berbayar.'), change: { money: 120 }, size: { fans: 3 } } } }),
      ch(tx('Do your usual jokes', 'Pakai materi biasa'), tx('People laugh as much as usual, and the scout nods.', 'Penonton tertawa seperti biasa, dan pencari bakatnya mengangguk.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-stolen', mood: 'trouble', trouble: 'Legal', title: tx('Someone Stole Your Joke', 'Materimu Dicuri'), cast: tx('The comic before you, telling your joke', 'Komika sebelum kamu, sedang membawakan materimu'), expression: 'Shocked',
    story: tx('The comedian before you tells your joke word for word, and it gets more laughs than when you tell it.', 'Komika sebelum kamu membawakan leluconmu kata demi kata, dan penonton tertawa lebih keras daripada waktu kamu yang membawakannya.'),
    choices: [
      ch(tx('Accuse them online', 'Bongkar di Flaunt'), tx('People argue about who wrote the joke, and some ask you for proof.', 'Orang-orang ribut soal siapa yang menulis leluconnya, dan ada yang minta bukti.'), { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch(tx('Write a better joke', 'Tulis yang lebih bagus'), tx('You tell your new joke, and it gets more laughs than the stolen one.', 'Kamu membawakan lelucon baru, dan penonton tertawa lebih keras daripada waktu mendengar lelucon yang dicuri.'), { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-mic', mood: 'comedy', title: tx('Your Mic Stopped Working', 'Mic-mu Mati'), cast: tx('One very old microphone', 'Satu mic yang sudah tua sekali'), expression: 'Upset',
    story: tx('Your mic stops working right before the funny part, and forty people are waiting to hear it.', 'Mic-mu mati tepat sebelum bagian lucunya, padahal empat puluh orang sedang menunggu.'),
    choices: [
      ch(tx('Act it out silently', 'Peragakan tanpa suara'), tx('You act out the funny part without words, and people say it\'s even funnier that way.', 'Kamu memperagakan bagian lucunya tanpa kata-kata, dan kata orang malah lebih lucu.'), { size: { fans: 2 } }),
      ch(tx('Shout the punchline', 'Teriakkan bagian lucunya'), tx('Everyone in the room hears it and laughs.', 'Seisi ruangan mendengarnya dan tertawa.'), {}),
    ],
  }),
];

const NET_CAFE: GameEvent[] = [
  job('internet-cafe', {
    id: 'netcafe-lan', mood: 'opportunity', title: tx('Gaming Tournament Night', 'Malam Turnamen Game'), cast: tx('Thirty players and too many energy drinks', 'Tiga puluh pemain dan terlalu banyak minuman energi'), expression: 'Happy',
    story: tx('You\'re hosting a tournament at the internet café. The prize is only $20, but the thirty players are very serious.', 'Kamu memandu turnamen di warnet. Hadiahnya cuma $20, tapi ketiga puluh pemainnya serius sekali.'),
    choices: [
      ch(tx('Stream the finals', 'Siarkan finalnya'), tx('You shout through the whole final. You lose your voice, but you gain some fans.', 'Kamu berteriak sepanjang final. Suaramu habis, tapi fans-mu bertambah.'), { size: { fans: 2 } }),
      ch(tx('Play in it yourself', 'Ikut main'), tx('You lose in the first round to a twelve-year-old, and it\'s all on camera.', 'Kamu kalah di babak pertama dari anak umur dua belas tahun, dan semuanya terekam kamera.'), { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-rage', mood: 'trouble', trouble: 'Outrage', title: tx('A Customer Threw a Keyboard', 'Pelanggan Melempar Keyboard'), cast: tx('A regular who just lost a ranked match', 'Pelanggan tetap yang baru kalah main'), expression: 'Shocked',
    story: tx('A regular at the internet café lost a match and threw his keyboard across the room. You have it on video.', 'Pelanggan tetap warnet kalah main lalu melempar keyboard-nya ke seberang ruangan. Kamu sempat merekamnya.'),
    choices: [
      ch(tx('Post the clip', 'Posting videonya'), tx('People find it hilarious, but he sees the video and he\'s angry.', 'Orang-orang tertawa menontonnya, tapi dia melihat videonya dan marah.'), { change: heat(5, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch(tx('Pick up the keys', 'Pungut tombolnya'), tx('He feels bad and quietly helps you pick up the keys.', 'Dia merasa bersalah dan diam-diam ikut memungut tombolnya.'), {}),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-pro', mood: 'opportunity', title: tx('A Pro on PC 7', 'Pro Player di PC 7'), cast: tx('A pro player on a losing streak', 'Pro player yang terus kalah'), expression: 'Upset',
    story: tx('A professional gamer is practicing at your café, but he keeps losing and blames the mouse. The mouse is fine.', 'Seorang pro player berlatih di warnetmu, tapi dia kalah terus dan menyalahkan mouse-nya. Padahal mouse-nya baik-baik saja.'),
    choices: [
      ch(tx('Give him advice', 'Beri dia saran'), tx('You tell him what he\'s doing wrong. He tries your advice, wins, and follows you.', 'Kamu memberi tahu kesalahannya. Dia mencoba saranmu, menang, lalu follow kamu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('He laughs at your advice on his livestream, and his viewers insult you.', 'Dia menertawakan saranmu waktu Livestream, dan penontonnya mengejekmu.'), size: { haters: 2 } } } }),
      ch(tx('Give him another mouse', 'Ganti mouse-nya'), tx('You give him the same kind of mouse and say it\'s better. He wins four games in a row.', 'Kamu memberinya mouse yang sama dan bilang itu lebih bagus. Dia menang empat kali berturut-turut.'), { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-outage', mood: 'trouble', trouble: 'Burnout', title: tx('The Wi-Fi Goes Down', 'Wi-Fi Mati'), cast: tx('Twenty-two angry regulars', 'Dua puluh dua pelanggan yang marah'), expression: 'Shocked',
    story: tx('The Wi-Fi goes down in the middle of a tournament, and twenty-two players are angry at you.', 'Wi-Fi mati di tengah turnamen, dan dua puluh dua pemain marah kepadamu.'),
    choices: [
      ch(tx('Fix it while live', 'Perbaiki sambil live'), tx('You restart the router on your livestream, and everyone cheers when it works.', 'Kamu me-restart router sambil Livestream, dan semua bersorak waktu berhasil.'), { change: heat(4, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Give out free snacks', 'Bagi camilan gratis'), tx('The snacks keep everyone calm until the Wi-Fi is back.', 'Camilannya membuat semua tenang sampai Wi-Fi menyala lagi.'), { change: { money: -25 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-cheater', mood: 'trouble', trouble: 'Legal', title: tx('A Cheater', 'Ada yang Curang'), cast: tx('A kid with suspicious software', 'Anak dengan program mencurigakan'), expression: 'Smug',
    story: tx('You catch a player cheating in the tournament. He offers you half the prize if you say nothing.', 'Kamu memergoki peserta turnamen yang curang. Dia menawarkan setengah hadiahnya kalau kamu diam.'),
    choices: [
      ch(tx('Report him', 'Laporkan'), tx('He\'s removed from the tournament, and the organizers thank you on their stream.', 'Dia didiskualifikasi, dan panitia berterima kasih kepadamu di siaran mereka.'), { size: { fans: 1 } }),
      ch(tx('Take half the prize', 'Ambil setengah hadiahnya'), tx('You say nothing and get half of the prize.', 'Kamu diam saja dan dapat setengah hadiahnya.'), { change: { money: 60, ...heat(8, 'Legal') }, rolled: { bad: { outcome: tx('A tournament camera filmed you taking the bribe, so you have to give the money back.', 'Kamera turnamen merekammu menerima suap, jadi uangnya harus kamu kembalikan.'), change: heat(14, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-retro', mood: 'comedy', title: tx('An Old Arcade Machine', 'Mesin Dingdong Tua'), cast: tx('An arcade machine older than you', 'Mesin dingdong yang lebih tua darimu'), expression: 'Happy',
    story: tx('The café owner found an old arcade machine in the storage room, and it still works.', 'Pemilik warnet menemukan mesin dingdong tua di gudang, dan mesinnya masih menyala.'),
    choices: [
      ch(tx('Try for a record', 'Coba pecahkan rekor'), tx('You set a new café record, and the owner puts your name at the top of the scoreboard.', 'Kamu mencetak rekor baru di warnet, dan pemiliknya menulis namamu paling atas di papan skor.'), { size: { fans: 1 } }),
      ch(tx('Film the machine', 'Rekam mesinnya'), tx('Your video spreads, and people come to the café just to play on the machine.', 'Videomu menyebar, dan orang datang ke warnet cuma untuk main di mesin itu.'), { size: { fans: 2 } }),
    ],
  }),
];

const STREET_FOOD: GameEvent[] = [
  job('street-food-stall', {
    id: 'streetfood-rain', mood: 'trouble', trouble: 'Burnout', title: tx('Rain All Day', 'Hujan Seharian'), cast: tx('The sky, not letting up', 'Langit yang belum mau berhenti'), expression: 'Upset',
    story: tx('It has rained all day at your food stall. Only two people came, and one of them just wanted directions.', 'Seharian hujan di lapak makananmu. Cuma dua orang yang datang, dan yang satu cuma bertanya jalan.'),
    choices: [
      ch(tx('Film the rain', 'Rekam hujannya'), tx('You post a quiet video of rain and hot soup, and people play it to relax.', 'Kamu memposting video hujan dan sup hangat, dan orang memutarnya untuk bersantai.'), { size: { fans: 1 } }),
      ch(tx('Close early', 'Tutup lebih awal'), tx('You lose the afternoon\'s sales, and the sun comes out as soon as you close.', 'Kamu tidak dapat pemasukan sore itu, dan matahari muncul begitu kamu tutup.'), { hiddenCost: true, change: { money: -20 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-recipe', mood: 'opportunity', title: tx('Grandma Knows Better', 'Nenek Lebih Tahu'), cast: tx('A grandmother watching your hands', 'Nenek yang memperhatikan tanganmu'), expression: 'Smug',
    story: tx('An old woman watches you cook. She says you\'re doing it all wrong and wants to take over.', 'Seorang nenek memperhatikanmu memasak. Katanya caramu salah semua, dan dia mau menggantikanmu.'),
    choices: [
      ch(tx('Let her cook', 'Biarkan dia memasak'), tx('She runs your stall for two hours, and the line gets twice as long.', 'Dia menjaga lapakmu selama dua jam, dan antreannya jadi dua kali lebih panjang.'), { size: { fans: 2 } }),
      ch(tx('Politely say no', 'Tolak dengan sopan'), tx('She buys two portions anyway and eats them in front of you, shaking her head.', 'Dia tetap membeli dua porsi dan memakannya di depanmu sambil geleng-geleng kepala.'), { change: { money: 10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-critic', mood: 'trouble', trouble: 'Outrage', title: tx('The Critic Orders', 'Kritikus Pesan Makanan'), cast: tx('A food critic who types while chewing', 'Kritikus yang mengetik sambil mengunyah'), expression: 'Smug',
    story: tx('A food critic orders at your stall. After one bite, she starts typing her review.', 'Seorang kritikus makanan memesan di lapakmu. Setelah satu gigitan, dia mulai mengetik ulasannya.'),
    choices: [
      ch(tx('Ask what she thinks', 'Tanya pendapatnya'), tx('She tells you honestly on camera, and half the comments agree with her.', 'Dia menjawab jujur di depan kamera, dan separuh komentar setuju dengannya.'), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx('She says she didn\'t like it. Her review is bad, and some people stay away.', 'Dia bilang tidak suka. Ulasannya jelek, dan sebagian orang jadi tidak mau datang.'), change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: tx('She calls it the best food in the city, and by evening your line is very long.', 'Katanya ini makanan terenak di kota, dan sorenya antreanmu panjang sekali.'), change: { money: 80 }, size: { fans: 3 } } } }),
      ch(tx('Give her free dessert', 'Beri hidangan penutup gratis'), tx('She eats it, but her review mentions that you gave her free food.', 'Dia memakannya, tapi di ulasannya tertulis bahwa kamu memberinya makanan gratis.'), { hiddenCost: true, change: { money: -10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-tourists', mood: 'opportunity', title: tx('A Busload of Tourists', 'Satu Bus Turis'), cast: tx('Forty tourists and one flag', 'Empat puluh turis dan satu bendera'), expression: 'Delighted',
    story: tx('A tour bus stops at your food stall, and forty hungry tourists want to eat at the same time.', 'Sebuah bus wisata berhenti di lapakmu, dan empat puluh turis lapar mau makan bersamaan.'),
    choices: [
      ch(tx('Serve everyone', 'Layani semuanya'), tx('You sell everything you have, and forty tourists post about your stall.', 'Semua jualanmu habis, dan empat puluh turis memposting lapakmu.'), { change: { money: 70 }, size: { fans: 2 } }),
      ch(tx('Do tricks while cooking', 'Masak sambil atraksi'), tx('You throw and flip the food, and the guide adds your stall to the tour.', 'Kamu memasak sambil melempar-lempar makanan, dan pemandunya memasukkan lapakmu ke rute tur.'), { size: { fans: 2 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-inspector', mood: 'trouble', trouble: 'Legal', title: tx('The Health Inspector', 'Petugas Kesehatan'), cast: tx('A health inspector with a clipboard', 'Petugas dinas kesehatan dengan papan jalan'), expression: 'Shocked',
    story: tx('A health inspector makes a surprise visit to your stall, and the thermometer in your fridge is broken.', 'Petugas dinas kesehatan datang mendadak ke lapakmu, dan termometer kulkasmu rusak.'),
    choices: [
      ch(tx('Show her everything', 'Tunjukkan semuanya'), tx('She gives you a small fine for the broken thermometer, but your stall passes.', 'Kamu kena denda kecil karena termometernya rusak, tapi lapakmu lolos.'), { hiddenCost: true, change: { money: -30 } }),
      ch(tx('Offer her free food', 'Tawari makanan gratis'), tx('She says no and writes it in her report.', 'Dia menolak dan mencatatnya di laporan.'), { change: heat(8, 'Legal'), rolled: { bad: { outcome: tx('She says it\'s a bribe and puts a warning on your stall for everyone to see.', 'Katanya itu suap, dan dia menempel surat peringatan di lapakmu supaya semua orang lihat.'), change: heat(12, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-gull', mood: 'comedy', title: tx('A Seagull Steals Food', 'Camar Mencuri Makanan'), cast: tx('One seagull with no fear', 'Seekor camar yang tidak kenal takut'), expression: 'Shocked',
    story: tx('A seagull lands on the counter of your stall and steals a whole wrap in front of you.', 'Seekor camar mendarat di meja lapakmu dan mencuri satu kebab utuh di depan matamu.'),
    choices: [
      ch(tx('Film the seagull', 'Rekam camarnya'), tx('By evening the seagull has its own fan page, and it\'s growing faster than yours.', 'Sorenya camar itu sudah punya akun fans sendiri, dan followers-nya bertambah lebih cepat daripada punyamu.'), { size: { fans: 2 } }),
      ch(tx('Chase it', 'Kejar camarnya'), tx('You run after it, but it flies up to a lamppost and eats the wrap there.', 'Kamu mengejarnya, tapi dia terbang ke tiang lampu dan memakan kebabnya di sana.'), {}),
    ],
  }),
];

const GYM: GameEvent[] = [
  job('gym-front-desk', {
    id: 'gym-transformation', mood: 'opportunity', title: tx('A Member\'s Big Change', 'Member yang Berubah Total'), cast: tx('A member with an old photo', 'Member dengan foto lama'), expression: 'Delighted',
    story: tx('A year ago, a member of your gym couldn\'t climb the stairs. Now she\'s fit and wants you to share her story.', 'Setahun lalu, seorang member gym-mu tidak kuat naik tangga. Sekarang dia bugar dan mau kamu membagikan ceritanya.'),
    choices: [
      ch(tx('Make the video', 'Buatkan videonya'), tx('You film her running up the stairs, and by the weekend your gym has nineteen new members.', 'Kamu merekamnya berlari naik tangga, dan sebelum akhir pekan gym-mu dapat sembilan belas member baru.'), { size: { fans: 2 } }),
      ch(tx('Suggest not sharing it', 'Sarankan disimpan sendiri'), tx('You warn her that comments can be mean. She decides not to share it and hugs you.', 'Kamu mengingatkan bahwa komentar orang bisa jahat. Dia memutuskan tidak membagikannya, lalu memelukmu.'), { change: { heat: -2 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-influencer-clash', mood: 'trouble', trouble: 'Obsession', title: tx('Two Creators, One Rack', 'Rebutan Rak Squat'), cast: tx('Two gym creators and one squat rack', 'Dua kreator gym dan satu rak squat'), expression: 'Shocked',
    story: tx('Two creators at your gym are arguing over who gets to film at the squat rack.', 'Dua kreator di gym-mu ribut soal siapa yang boleh rekaman di rak squat.'),
    choices: [
      ch(tx('Make a filming schedule', 'Buat jadwal rekaman'), tx('You give them ten minutes each. It works, but one of them complains about you online.', 'Kamu memberi mereka sepuluh menit masing-masing. Cara itu berhasil, tapi salah satunya mengeluh soal kamu di internet.'), { size: { fans: 1, haters: 1 } }),
      ch(tx('Film the argument', 'Rekam keributannya'), tx('The two creators make up, and now they\'re both angry at you.', 'Kedua kreator itu berbaikan, dan sekarang dua-duanya marah kepadamu.'), { change: heat(5, 'Obsession'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-mirror-filmer', mood: 'trouble', trouble: 'Obsession', title: tx('Filming in the Locker Room', 'Merekam di Ruang Ganti'), cast: tx('A man with a phone and no shame', 'Pria dengan HP yang tidak tahu malu'), expression: 'Upset',
    story: tx('A man is filming people in the locker room, and your members want you to stop him.', 'Ada pria yang merekam orang di ruang ganti, dan para member mau kamu menghentikannya.'),
    choices: [
      ch(tx('Ban him', 'Keluarkan dia'), tx('You make him delete the video and leave. He\'s furious, but the members clap.', 'Kamu menyuruhnya menghapus videonya dan pergi. Dia marah, tapi para member bertepuk tangan.'), { size: { fans: 1, haters: 1 } }),
      ch(tx('Pretend to be busy', 'Pura-pura sibuk'), tx('A member posts that you did nothing, and they mention your name.', 'Seorang member memposting bahwa kamu diam saja, lengkap dengan namamu.'), { change: heat(6, 'Obsession'), size: { haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-6am', mood: 'comedy', title: tx('The 6 a.m. Regular', 'Langganan Jam 6 Pagi'), cast: tx('Gary, 71, there before the lights are on', 'Pak Gary, 71, datang sebelum lampu menyala'), expression: 'Delighted',
    story: tx('Gary, 71, comes to your gym every morning at 6. He shyly asks if he could be in one of your videos.', 'Pak Gary, 71, datang ke gym-mu setiap jam 6 pagi. Dengan malu-malu dia bertanya apa boleh ikut di videomu.'),
    choices: [
      ch(tx('Make him the star', 'Jadikan Pak Gary bintang'), tx('Everyone wants to know Gary\'s routine, and he proudly reads every comment out loud.', 'Semua orang bertanya soal rutinitas Pak Gary, dan dia bangga membacakan semua komentarnya.'), { size: { fans: 2 } }),
      ch(tx('Say maybe next time', 'Bilang lain kali saja'), tx('Gary says there\'s no rush, and the next day he brings you a protein bar.', 'Kata Pak Gary tidak usah buru-buru, dan besoknya dia membawakanmu protein bar.'), {}),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-guru', mood: 'trouble', trouble: 'Legal', title: tx('The Shake Salesman', 'Penjual Shake'), cast: tx('A man with a cooler full of unlabeled bottles', 'Orang dengan kotak es berisi botol tanpa label'), expression: 'Smug',
    story: tx('A man is selling unlabeled shakes in your gym. He offers you 10% of the money if you don\'t tell anyone.', 'Ada orang yang menjual shake tanpa label di gym-mu. Dia menawarkan 10% uangnya kalau kamu tidak bilang siapa-siapa.'),
    choices: [
      ch(tx('Make him leave', 'Suruh dia pergi'), tx('You walk him out, and the other members help you.', 'Kamu mengantarnya keluar, dan para member lain membantumu.'), { size: { fans: 1 } }),
      ch(tx('Take the 10%', 'Ambil 10%-nya'), tx('You take the cash, but you don\'t know what\'s in the shakes.', 'Uangnya kamu terima, tapi kamu tidak tahu isi shake-nya apa.'), { change: { money: 50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-burnout', mood: 'trouble', trouble: 'Burnout', title: tx('Double Shift', 'Shift Dobel'), cast: tx('Your manager, apologizing in advance', 'Manajermu, yang sudah minta maaf duluan'), expression: 'Upset',
    story: tx('The person on the evening shift is sick, and your manager asks if you can work it too.', 'Petugas shift malam sakit, dan manajermu bertanya apa kamu bisa menggantikannya juga.'),
    choices: [
      ch(tx('Work the extra shift', 'Ambil shift-nya'), tx('You get extra pay, but you\'re so tired that you clean the same treadmill twice.', 'Kamu dapat bayaran tambahan, tapi saking capeknya, kamu membersihkan treadmill yang sama dua kali.'), { change: { money: 30, ...heat(5, 'Burnout') } }),
      ch(tx('Go home', 'Pulang'), tx('You go home and fall asleep with one shoe still on.', 'Kamu pulang dan ketiduran dengan sebelah sepatu masih terpasang.'), { change: { heat: -2 } }),
    ],
  }),
];

export const JOB_EVENTS: GameEvent[] = [...STORE, ...WAITER, ...FACTORY, ...BOUTIQUE, ...PHOTOSHOOT, ...LOOKBOOK, ...CHARITY, ...FESTIVAL, ...FLYER, ...CASINO, ...OPEN_MIC, ...NET_CAFE, ...STREET_FOOD, ...GYM];
