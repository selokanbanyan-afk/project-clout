// ─────────────────────────────────────────────────────────────
// LIFE AT EACH TIER (ADR-118): chance cards that show what every size
// of fame is like, ten for each step from Nobody to Icon. Each group
// has 4 opportunities, 2 comedies and 4 troubles (one of each type).
// The same card can come back after a year (repeat: 112).
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ─────────────────────────────────────────────────────────────

import type { TierName } from '../config/gameConfig';
import { tx } from '../text/language';
import { ch, heat } from './calendar/kit';
import type { GameEvent } from './events';

/** A life card for these tiers; no maxTier means "and everything above". */
const life = (minTier: TierName, maxTier?: TierName) => (e: Omit<GameEvent, 'category' | 'minTier' | 'maxTier'>): GameEvent => ({
  category: 'chance', weight: 3, repeat: 112, minTier, ...(maxTier ? { maxTier } : {}), ...e,
});
const unknown = life('Nobody', 'Micro');
const local = life('Micro', 'Rising');
const small = life('Rising', 'Influencer');
const famous = life('Influencer', 'Celebrity');
const star = life('Celebrity');

export const TIER_LIFE: GameEvent[] = [
  // ── Nobody to Micro: nobody knows you ──────────────────────
  unknown({
    id: 'life-neighbor-asks', mood: 'opportunity', title: tx('What Do You Do All Day?', 'Kerjamu Apa, Sih?'), cast: tx('A curious neighbor at the garden fence', 'Tetangga yang penasaran di pagar taman'), expression: 'Neutral', stage: { place: 'garden', kind: 'person' },
    story: tx('Your neighbor sees you filming yourself every week and finally asks what your job is.', 'Tetanggamu sering melihatmu merekam diri sendiri, dan akhirnya dia bertanya apa pekerjaanmu.'),
    choices: [
      ch(tx('Explain what you do', 'Jelaskan pekerjaanmu'), tx('They don\'t really understand it, but they follow you and tell the whole street to do the same.', 'Dia tidak terlalu paham, tapi dia mengikutimu dan mengajak tetangga lain ikut juga.'), { size: { fans: 1 } }),
      ch(tx('Say you\'re job hunting', 'Bilang sedang cari kerja'), tx('They feel sorry for you and pay you to water their plants.', 'Dia kasihan padamu dan membayarmu untuk menyiram tanamannya.'), { pay: 0.6 }),
    ],
  }),
  unknown({
    id: 'life-first-meetup', mood: 'comedy', title: tx('Your First Fan Meetup', 'Jumpa Fans Pertamamu'), cast: tx('A stranger with a yoga mat', 'Orang asing yang membawa matras yoga'), expression: 'Shocked', stage: { place: 'city-park' },
    story: tx('You invite your followers to meet you in the park. One person comes, and they think it\'s a yoga class.', 'Kamu mengajak followers-mu bertemu di taman. Yang datang cuma satu orang, dan dia mengira ini kelas yoga.'),
    choices: [
      ch(tx('Charge for the class', 'Minta bayaran kelas'), tx('They copy everything you do and pay you at the end.', 'Dia menirukan semua gerakanmu dan membayarmu di akhir kelas.'), { pay: 0.6, rolled: { bad: { outcome: tx('They notice that you don\'t know any yoga, and they want everyone to know it.', 'Dia sadar kamu tidak bisa yoga, lalu menceritakannya ke semua orang.'), size: { haters: 1 } } } }),
      ch(tx('Tell the truth', 'Katakan yang sebenarnya'), tx('They feel bad for you, so they follow you before they go.', 'Dia kasihan padamu, jadi dia mengikuti akunmu sebelum pergi.'), { size: { fans: 1 } }),
      ch(tx('Do yoga together', 'Yoga bersama'), tx('Neither of you knows how, but you both feel much calmer after two hours.', 'Kalian berdua tidak bisa yoga, tapi setelah dua jam rasanya jauh lebih tenang.'), { costSlots: 1, change: { heat: -7 } }),
    ],
  }),
  unknown({
    id: 'life-dentist-hater', mood: 'trouble', trouble: 'Outrage', title: tx('Your Dentist Is a Hater', 'Dokter Gigimu Ternyata Hater'), cast: tx('A dentist holding a drill', 'Dokter gigi yang memegang bor'), expression: 'Upset', stage: { place: 'office', kind: 'person' },
    story: tx('Your dentist says your posts are terrible. They\'re still working on your tooth.', 'Dokter gigimu bilang post-mu jelek sekali. Padahal gigimu belum selesai dirawat.'),
    choices: [
      ch(tx('Stay quiet', 'Diam saja'), tx('The dentist finishes your tooth, and neither of you mentions it again.', 'Gigimu selesai dirawat, dan kalian tidak membahasnya lagi.'), { change: { heat: -4 } }),
      ch(tx('Argue with your dentist', 'Debat dokter gigimu'), tx('The waiting room hears everything. One patient takes your side, and the rest take the dentist\'s.', 'Semua orang di ruang tunggu mendengarnya. Satu pasien membelamu, sisanya membela dokter.'), { size: { fans: 1, haters: 1 }, change: heat(5, 'Outrage') }),
      ch(tx('Ask how to improve', 'Minta saran'), tx('The dentist talks for an hour, and the advice makes your next post better.', 'Dia bicara selama satu jam, dan sarannya membuat post-mu berikutnya lebih bagus.'), { size: { fans: 1 }, costSlots: 1 }),
    ],
  }),
  unknown({
    id: 'life-bakery-samples', mood: 'opportunity', title: tx('A Bakery With No Customers', 'Toko Roti yang Sepi'), cast: tx('A bakery owner with a tray of bread', 'Pemilik toko roti dengan senampan roti'), expression: 'Happy', stage: { place: 'bakery' },
    story: tx('Nobody comes to the new bakery. The owner hopes you can help because you have a few followers.', 'Belum ada yang datang ke toko roti baru ini. Pemiliknya berharap kamu bisa membantu karena punya beberapa followers.'),
    choices: [
      ch(tx('Hand out free samples', 'Bagikan roti gratis'), tx('You stand at the door for hours, and the owner pays you for it.', 'Kamu berdiri di depan pintu berjam-jam, dan pemiliknya membayarmu.'), { pay: 1, costSlots: 1 }),
      ch(tx('Film the bakery', 'Rekam toko rotinya'), tx('A few neighbors come to buy bread, and some of them follow you.', 'Beberapa tetangga datang membeli roti, dan sebagian mengikutimu.'), { size: { fans: 1 }, feedPost: tx('new bakery on my street, the bread is still warm', 'ada toko roti baru deket rumahku, rotinya masih anget') }),
    ],
  }),
  unknown({
    id: 'life-seniors-class', mood: 'opportunity', title: tx('Six Students, All Over Seventy', 'Enam Murid di Atas 70 Tahun'), cast: tx('Two old people with new phones', 'Dua orang tua dengan ponsel baru'), expression: 'Happy', stage: { place: 'library', kind: 'person' },
    story: tx('The library asks you to teach six people over seventy how to use Flaunt.', 'Perpustakaan memintamu mengajari enam orang berusia di atas tujuh puluh tahun cara memakai Flaunt.'),
    choices: [
      ch(tx('Write them a guide', 'Tuliskan panduan'), tx('The library pays you a little and prints it in very large letters.', 'Perpustakaan membayarmu sedikit dan mencetaknya dengan huruf besar-besar.'), { pay: 0.3 }),
      ch(tx('Teach the class', 'Ajari mereka'), tx('By the end, all six can post, and they like everything you make.', 'Akhirnya keenam muridmu bisa memposting, dan mereka menyukai semua post-mu.'), { size: { fans: 1 }, pay: 0.4, costSlots: 1 }),
      ch(tx('Sell private lessons', 'Jual les pribadi'), tx('Two of them pay you well, but the library is annoyed that you charged them.', 'Dua orang membayarmu dengan baik, tapi perpustakaannya kesal karena kamu menarik bayaran.'), { pay: 1, size: { haters: 1 } }),
    ],
  }),
  unknown({
    id: 'life-homemade-badges', mood: 'opportunity', title: tx('Badges With Your Face', 'Pin Bergambar Wajahmu'), cast: tx('A kid with a box of homemade badges', 'Anak kecil dengan sekotak pin buatan sendiri'), expression: 'Delighted', stage: { place: 'city-street' },
    story: tx('A kid on your street is selling homemade badges with your face on them. Three are already sold.', 'Seorang anak di dekat rumahmu menjual pin buatan sendiri bergambar wajahmu. Sudah laku tiga.'),
    choices: [
      ch(tx('Buy the rest', 'Beli sisanya'), tx('You give the badges to your friends, and people ask who the face belongs to.', 'Kamu membagikan pinnya ke teman-temanmu, dan orang-orang bertanya itu wajah siapa.'), { pay: -0.3, size: { fans: 1 } }),
      ch(tx('Help the kid sell', 'Bantu berjualan'), tx('You sell the whole box together, and some buyers look you up later.', 'Kalian menjual semuanya sampai habis, dan beberapa pembeli mencari akunmu.'), { costSlots: 1, size: { fans: 1 } }),
      ch(tx('Ask for a share', 'Minta bagian'), tx('The kid pays you in coins, and the parents think you\'re awful.', 'Anak itu membayarmu dengan uang receh, dan orang tuanya kesal padamu.'), { pay: 0.3, size: { haters: 1 } }),
    ],
  }),
  unknown({
    id: 'life-aunt-brags', mood: 'comedy', title: tx('Your Aunt Says You\'re Famous', 'Kata Bibimu, Kamu Terkenal'), cast: tx('Your aunt and a waiter', 'Bibimu dan seorang pelayan'), expression: 'Shocked', stage: { place: 'restaurant', kind: 'person', count: 2 },
    story: tx('At a family dinner, your aunt tells the waiter that you\'re famous. The waiter asks what for.', 'Saat makan malam keluarga, bibimu bilang ke pelayan bahwa kamu terkenal. Pelayannya bertanya terkenal karena apa.'),
    choices: [
      ch(tx('Show your best post', 'Tunjukkan post terbaikmu'), tx('The waiter likes it and shows it to the whole kitchen.', 'Pelayannya suka dan menunjukkannya ke semua orang di dapur.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('The waiter watches it without smiling, then asks if you want dessert.', 'Pelayannya menonton tanpa tersenyum, lalu bertanya apakah kamu mau pesan pencuci mulut.'), size: { haters: 1 } } } }),
      ch(tx('Change the subject', 'Ganti topik'), tx('You ask about the soup, and the rest of the dinner is peaceful.', 'Kamu bertanya soal supnya, dan makan malamnya lanjut dengan tenang.'), { change: { heat: -4 } }),
    ],
  }),
  unknown({
    id: 'life-plumber-logo', mood: 'trouble', trouble: 'Legal', title: tx('Your Picture Is Their Logo', 'Fotomu Mirip Logo Mereka'), cast: tx('The owner of a plumbing company', 'Pemilik usaha ledeng'), expression: 'Shocked', stage: { place: 'city-street' },
    story: tx('A local plumber says your profile picture looks exactly like their company logo.', 'Seorang tukang ledeng bilang foto profilmu sama persis dengan logo usahanya.'),
    choices: [
      ch(tx('Change your picture', 'Ganti fotomu'), tx('The plumber is happy, but some followers don\'t recognize you and leave.', 'Tukang ledengnya senang, tapi beberapa followers tidak mengenalimu lagi dan pergi.'), { size: { fans: -1 }, change: { heat: -4 } }),
      ch(tx('Refuse to change it', 'Tolak menggantinya'), tx('The plumber threatens to sue, and a few people follow you to see what happens.', 'Dia mengancam akan menuntutmu, dan beberapa orang mengikutimu untuk melihat kelanjutannya.'), { size: { fans: 1 }, change: heat(7, 'Legal') }),
      ch(tx('Offer to advertise them', 'Tawarkan promosi'), tx('The plumber pays you a little, but your followers complain about the ads for pipes.', 'Dia membayarmu sedikit, tapi followers-mu mengeluh soal iklan pipa.'), { pay: 0.5, size: { haters: 1 } }),
    ],
  }),
  unknown({
    id: 'life-bus-stop-fan', mood: 'trouble', trouble: 'Obsession', title: tx('They Like Everything You Post', 'Selalu Menyukai Semua Post-mu'), cast: tx('A smiling follower at a bus stop', 'Seorang follower yang tersenyum di halte'), expression: 'Shocked', stage: { place: 'city-street', kind: 'person' },
    story: tx('The person who likes all your posts within a minute is waiting at your bus stop.', 'Orang yang selalu menyukai post-mu dalam satu menit sedang menunggu di halte tempatmu naik bus.'),
    choices: [
      ch(tx('Call a taxi', 'Naik taksi saja'), tx('The ride costs more than the bus, but you get home alone.', 'Ongkosnya lebih mahal dari bus, tapi kamu sampai rumah sendirian.'), { pay: -0.3, change: { heat: -3 } }),
      ch(tx('Sit and talk', 'Duduk dan mengobrol'), tx('They\'re friendly and tell others about you, but now they take your bus every day.', 'Dia ramah dan menceritakanmu ke orang lain, tapi sekarang dia naik bus yang sama denganmu setiap hari.'), { size: { fans: 1 }, change: heat(6, 'Obsession') }),
    ],
  }),
  unknown({
    id: 'life-forgot-groceries', mood: 'trouble', trouble: 'Burnout', title: tx('You Forgot Your Groceries', 'Belanjaanmu Ketinggalan'), cast: tx('A cashier with your shopping bags', 'Kasir yang membawa kantong belanjaanmu'), expression: 'Upset', stage: { place: 'convenience-store' },
    story: tx('You edited all night, so you pay for your groceries and leave without them. The cashier runs after you.', 'Kamu mengedit semalaman, jadi kamu membayar belanjaan lalu pergi tanpa membawanya. Kasirnya mengejarmu.'),
    choices: [
      ch(tx('Go home and sleep', 'Pulang dan tidur'), tx('You sleep until the afternoon and feel like yourself again.', 'Kamu tidur sampai sore dan merasa segar lagi.'), { costSlots: 1, change: { heat: -7 } }),
      ch(tx('Buy an energy drink', 'Beli minuman energi'), tx('You finish your edit and get some new followers, but your hands won\'t stop shaking.', 'Editanmu selesai dan kamu dapat followers baru, tapi tanganmu gemetar terus.'), { pay: -0.1, size: { fans: 1 }, change: heat(6, 'Burnout') }),
    ],
  }),

  // ── Micro to Rising: known in town ─────────────────────────
  local({
    id: 'life-window-coffee', mood: 'opportunity', title: tx('Free Coffee, One Condition', 'Kopi Gratis, Satu Syarat'), cast: tx('A cafe owner pointing at a window seat', 'Pemilik kafe yang menunjuk kursi dekat jendela'), expression: 'Delighted', stage: { place: 'cafe' },
    story: tx('A cafe owner offers you free coffee, as long as you always sit by the window.', 'Pemilik kafe menawarimu kopi gratis, asalkan kamu selalu duduk di dekat jendela.'),
    choices: [
      ch(tx('Pay for your coffee', 'Bayar kopimu sendiri'), tx('You sit in the back corner, and nobody bothers you.', 'Kamu duduk di pojok belakang, dan tidak ada yang mengganggumu.'), { pay: -0.1, change: { heat: -4 } }),
      ch(tx('Take the window seat', 'Duduk di dekat jendela'), tx('The cafe fills up and you save money, but people take pictures of you drinking.', 'Kafenya ramai dan kamu jadi hemat, tapi orang-orang memotretmu saat minum.'), { size: { fans: 1 }, pay: 0.4, change: heat(5, 'Obsession') }),
    ],
  }),
  local({
    id: 'life-parade-leader', mood: 'opportunity', title: tx('Lead the Town Parade', 'Pimpin Pawai Kota'), cast: tx('A parade organizer with a tall flag', 'Panitia pawai dengan bendera tinggi'), expression: 'Shocked', stage: { place: 'city-street' },
    story: tx('The person who leads the town parade is sick. The organizer asks you to walk in front, but you don\'t know the route.', 'Orang yang biasa memimpin pawai kota sedang sakit. Panitia memintamu berjalan paling depan, tapi kamu tidak tahu rutenya.'),
    choices: [
      ch(tx('Follow a map', 'Ikuti peta'), tx('You walk slowly and check the map at every corner. The town pays you for the day.', 'Kamu berjalan pelan dan melihat peta di setiap belokan. Kota membayarmu untuk hari itu.'), { pay: 1, costSlots: 1 }),
      ch(tx('Dance and guess', 'Joget sambil menebak jalan'), tx('You guess every turn right, and people film you dancing in front of the band.', 'Kamu menebak semua belokan dengan benar, dan orang-orang merekammu berjoget di depan marching band.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You lead the whole parade into a parking lot, and it takes an hour to turn around.', 'Kamu membawa seluruh pawai masuk ke tempat parkir, dan butuh satu jam untuk memutar balik.'), size: { fans: 1, haters: 2 } } } }),
    ],
  }),
  local({
    id: 'life-quiz-question', mood: 'comedy', title: tx('You\'re a Quiz Question', 'Kamu Jadi Soal Kuis'), cast: tx('A quiz host and a team with no answer', 'Pembawa acara kuis dan satu tim yang tidak bisa menjawab'), expression: 'Shocked', stage: { place: 'restaurant', kind: 'person', count: 2 },
    story: tx('You\'re eating out on quiz night when your photo comes up as a question. No team knows your name.', 'Kamu sedang makan di restoran saat ada kuis, dan fotomu muncul jadi soal. Tidak ada tim yang tahu namamu.'),
    choices: [
      ch(tx('Keep eating quietly', 'Lanjut makan diam-diam'), tx('Nobody notices you, and you finish your dinner in peace.', 'Tidak ada yang menyadarimu, dan kamu makan dengan tenang.'), { change: { heat: -4 } }),
      ch(tx('Stand up and wave', 'Berdiri dan melambai'), tx('Everyone laughs and claps, and all the teams look you up.', 'Semua tertawa dan bertepuk tangan, lalu semua tim mencari akunmu.'), { size: { fans: 2 }, feedPost: tx('i was a quiz question tonight and nobody knew the answer', 'aku jadi soal kuis malam ini dan gak ada yang bisa jawab'), rolled: { bad: { outcome: tx('The teams say you ruined the quiz by giving away the answer.', 'Semua tim bilang kamu merusak kuisnya karena membocorkan jawaban.'), size: { haters: 1 } } } }),
    ],
  }),
  local({
    id: 'life-team-luck', mood: 'opportunity', title: tx('The Team Needs Your Luck', 'Tim Ini Butuh Keberuntunganmu'), cast: tx('A soccer coach with a whistle', 'Pelatih sepak bola dengan peluit'), expression: 'Smug', stage: { place: 'public-park', kind: 'person' },
    story: tx('The town\'s soccer team always loses. The coach thinks you bring good luck and wants you at today\'s game.', 'Tim sepak bola kotamu selalu kalah. Pelatihnya percaya kamu membawa keberuntungan dan memintamu datang ke pertandingan hari ini.'),
    choices: [
      ch(tx('Ask to be paid', 'Minta bayaran'), tx('The team collects money for you, and the players think you\'re greedy.', 'Para pemain mengumpulkan uang untukmu, tapi mereka menganggapmu mata duitan.'), { pay: 1, size: { haters: 1 } }),
      ch(tx('Cheer for the team', 'Dukung timnya'), tx('They win for the first time in years, and they carry you around the field.', 'Mereka menang untuk pertama kalinya setelah bertahun-tahun, lalu menggendongmu keliling lapangan.'), { costSlots: 1, size: { fans: 2 }, rolled: { bad: { outcome: tx('They lose nine to zero, and the whole town says you brought bad luck.', 'Mereka kalah sembilan nol, dan seisi kota bilang kamu pembawa sial.'), size: { haters: 1 } } } }),
      ch(tx('Stay home', 'Diam di rumah'), tx('They win without you, and nobody asks you for luck again.', 'Mereka menang tanpamu, dan tidak ada lagi yang meminta keberuntungan darimu.'), { change: { heat: -4 } }),
    ],
  }),
  local({
    id: 'life-bus-waits', mood: 'comedy', title: tx('The Bus Waits for You', 'Busnya Menunggumu'), cast: tx('A smiling bus driver', 'Sopir bus yang tersenyum'), expression: 'Shocked', stage: { place: 'city-street', kind: 'person' },
    story: tx('The bus driver is a fan and waits ten minutes for you every morning. The passengers are all late for work.', 'Sopir bus ini fans-mu dan selalu menunggumu sepuluh menit setiap pagi. Semua penumpangnya jadi terlambat kerja.'),
    choices: [
      ch(tx('Thank the driver', 'Ucapkan terima kasih'), tx('The driver tells every passenger to follow you. Some do, and others complain.', 'Dia menyuruh semua penumpang mengikutimu. Ada yang mau, ada juga yang mengeluh.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Apologize to the passengers', 'Minta maaf ke penumpang'), tx('They forgive you, and you promise to come to the stop earlier.', 'Mereka memaafkanmu, dan kamu berjanji datang ke halte lebih awal.'), { change: { heat: -5 } }),
    ],
  }),
  local({
    id: 'life-old-teacher', mood: 'opportunity', title: tx('Your Old Teacher Calls', 'Guru Lamamu Menghubungimu'), cast: tx('Your old teacher, in front of two students', 'Guru lamamu, di depan dua murid'), expression: 'Happy', stage: { place: 'library', kind: 'person', count: 2 },
    story: tx('A teacher who once said you would never succeed asks you to speak to their class.', 'Guru yang dulu bilang kamu tidak akan sukses memintamu bicara di depan kelasnya.'),
    choices: [
      ch(tx('Politely say no', 'Tolak dengan sopan'), tx('Your teacher understands, and you spend a calm day at home.', 'Gurumu mengerti, dan kamu menikmati hari yang tenang di rumah.'), { change: { heat: -4 } }),
      ch(tx('Give a kind talk', 'Beri semangat untuk muridnya'), tx('The students have a hundred questions, and the school pays you a small fee.', 'Murid-muridnya punya banyak sekali pertanyaan, dan sekolahnya memberimu sedikit honor.'), { size: { fans: 1 }, pay: 0.4, costSlots: 1 }),
      ch(tx('Repeat their old words', 'Ulangi kata-katanya dulu'), tx('The students love the story, but your teacher leaves the room.', 'Murid-muridnya suka ceritamu, tapi gurumu keluar dari kelas.'), { size: { fans: 2, haters: 1 }, costSlots: 1 }),
    ],
  }),
  local({
    id: 'life-pizza-number', mood: 'trouble', trouble: 'Outrage', title: tx('Everyone Calls You for Pizza', 'Semua Orang Memesan Pizza Kepadamu'), cast: tx('A pizza shop owner with a flyer', 'Pemilik toko pizza dengan selebaran'), expression: 'Shocked', stage: { place: 'pizza-place' },
    story: tx('A pizza shop printed your phone number on its flyers by mistake. People call you all day to order.', 'Sebuah toko pizza salah mencetak nomor HP-mu di selebarannya. Seharian orang meneleponmu untuk memesan.'),
    choices: [
      ch(tx('Post a call', 'Posting satu teleponnya'), tx('The call makes people laugh, but the caller is angry that you posted it.', 'Orang-orang tertawa mendengarnya, tapi si penelepon marah karena kamu mempostingnya.'), { size: { fans: 2 }, change: heat(6, 'Outrage') }),
      ch(tx('Take the orders', 'Terima pesanannya'), tx('You write down every order until the evening, and the owner pays you for the work.', 'Kamu mencatat semua pesanan sampai sore, dan pemiliknya membayar kerjamu.'), { pay: 0.8, costSlots: 1 }),
      ch(tx('Turn off your phone', 'Matikan HP-mu'), tx('The owner prints new flyers, and you have a quiet day.', 'Pemiliknya mencetak selebaran baru, dan harimu jadi tenang.'), { change: { heat: -4 } }),
    ],
  }),
  local({
    id: 'life-name-on-ticket', mood: 'trouble', trouble: 'Legal', title: tx('Your Name Is on the Ticket', 'Namamu Ada di Tiket'), cast: tx('A nervous show organizer with tickets', 'Panitia acara yang gugup, membawa tiket'), expression: 'Shocked', stage: { place: 'cinema' },
    story: tx('A local show sold tickets with your name on them. Nobody asked you, and it starts tonight.', 'Sebuah acara lokal menjual tiket dengan namamu. Kamu tidak pernah dihubungi, dan acaranya mulai malam ini.'),
    choices: [
      ch(tx('Perform anyway', 'Tetap tampil'), tx('You talk about your week, the audience enjoys it, and the organizer pays you.', 'Kamu bercerita tentang kegiatanmu minggu ini, penonton suka, dan panitianya membayarmu.'), { costSlots: 1, pay: 1, size: { fans: 1 }, rolled: { bad: { outcome: tx('You have nothing prepared, and the audience asks for a refund.', 'Kamu tidak punya persiapan, dan penonton minta uangnya kembali.'), pay: 0.3, size: { haters: 1 } } } }),
      ch(tx('Report the organizer', 'Laporkan panitianya'), tx('The show is canceled. People respect you for it, but you have to give a long statement.', 'Acaranya batal. Orang-orang menghargaimu, tapi kamu harus memberi keterangan panjang.'), { size: { fans: 1 }, change: heat(6, 'Legal') }),
      ch(tx('Stay home', 'Diam di rumah'), tx('The audience waits for you, and some of them blame you instead of the organizer.', 'Penonton menunggumu, dan sebagian menyalahkanmu, bukan panitianya.'), { size: { haters: 1 }, change: { heat: -4 } }),
    ],
  }),
  local({
    id: 'life-trash-collection', mood: 'trouble', trouble: 'Obsession', title: tx('A Fan Collects Your Trash', 'Fans Mengoleksi Sampahmu'), cast: tx('A fan with a box of used cups', 'Fans dengan sekotak gelas bekas'), expression: 'Shocked', stage: { place: 'city-park', count: 1 },
    story: tx('A fan proudly shows you a box of cups and straws. You threw all of them away.', 'Seorang fans dengan bangga menunjukkan sekotak gelas dan sedotan. Semuanya sudah pernah kamu buang.'),
    choices: [
      ch(tx('Ask for the box', 'Minta kotaknya'), tx('The fan gives it to you, goes home upset, and stops following you.', 'Dia menyerahkannya, pulang dengan sedih, dan berhenti mengikutimu.'), { size: { fans: -1 }, change: { heat: -5 } }),
      ch(tx('Sign a cup', 'Tanda tangani gelasnya'), tx('The fan shows it to everyone, and now other people are looking through your trash.', 'Dia memamerkannya ke semua orang, dan sekarang orang lain ikut mencari sampahmu.'), { size: { fans: 1 }, change: heat(7, 'Obsession') }),
    ],
  }),
  local({
    id: 'life-five-shops', mood: 'trouble', trouble: 'Burnout', title: tx('Just One Quick Favor', 'Cuma Minta Tolong Sebentar'), cast: tx('Shop owners on a busy street', 'Para pemilik toko di jalan yang ramai'), expression: 'Upset', stage: { place: 'city-street', count: 2 },
    story: tx('Five shop owners stop you on the same street, and each of them wants a quick video.', 'Lima pemilik toko menghentikanmu di jalan yang sama, dan semuanya minta dibuatkan video singkat.'),
    choices: [
      ch(tx('Film all five', 'Rekam kelimanya'), tx('All five pay you, but it takes until dark and you lose your voice.', 'Kelimanya membayarmu, tapi selesainya sampai malam dan suaramu habis.'), { pay: 1.5, costSlots: 1, change: heat(7, 'Burnout') }),
      ch(tx('Film only one', 'Rekam satu saja'), tx('One owner pays you, and the other four are offended.', 'Satu pemilik toko membayarmu, dan empat lainnya tersinggung.'), { pay: 0.5, size: { haters: 1 } }),
      ch(tx('Walk away', 'Pergi dari sana'), tx('You take the back street from now on, and it\'s much quieter.', 'Mulai sekarang kamu lewat jalan belakang, dan di sana jauh lebih tenang.'), { change: { heat: -4 } }),
    ],
  }),

  // ── Rising to Influencer: small fame ───────────────────────
  small({
    id: 'life-no-soup', mood: 'opportunity', title: tx('The No Soup Contract', 'Kontrak Dilarang Makan Sup'), cast: tx('An agency manager with a thick contract', 'Manajer agensi dengan kontrak tebal'), expression: 'Shocked', stage: { place: 'office' },
    story: tx('An agency offers you a good contract, but it says you can never be seen eating soup.', 'Sebuah agensi menawarimu kontrak bagus, tapi isinya melarangmu terlihat makan sup.'),
    choices: [
      ch(tx('Sign the contract', 'Tanda tangani kontraknya'), tx('You get paid right away, and now you have to be careful around soup.', 'Kamu langsung dibayar, dan sekarang kamu harus hati-hati dengan sup.'), { pay: 1.5, change: heat(4, 'Legal') }),
      ch(tx('Negotiate the soup rule', 'Nego aturan supnya'), tx('They drop the soup rule and lower your pay a little.', 'Mereka menghapus aturan itu dan menurunkan sedikit bayaranmu.'), { pay: 1.2, rolled: { bad: { outcome: tx('They say the soup rule is the most important part and cancel the offer.', 'Mereka bilang aturan sup itu bagian terpenting, lalu membatalkan tawarannya.') } } }),
      ch(tx('Refuse and tell everyone', 'Tolak dan ceritakan'), tx('People love the story and send you pictures of their soup.', 'Orang-orang suka ceritanya dan mengirimimu foto sup mereka.'), { size: { fans: 1 }, feedPost: tx('turned down a contract today because i like soup', 'hari ini aku nolak kontrak karena aku suka sup') }),
    ],
  }),
  small({
    id: 'life-school-project', mood: 'comedy', title: tx('A School Project About You', 'Tugas Sekolah Tentang Kamu'), cast: tx('A student with a big sheet of cardboard', 'Seorang murid dengan karton besar'), expression: 'Smug', stage: { place: 'library', count: 1 },
    story: tx('A student shows you a school project about your life. It says you were born on a ship.', 'Seorang murid menunjukkan tugas sekolah tentang hidupmu. Di situ tertulis kamu lahir di kapal.'),
    choices: [
      ch(tx('Correct the whole project', 'Perbaiki semuanya'), tx('You fix it together all afternoon, and the class learns the true story.', 'Kalian memperbaikinya sepanjang siang, dan seisi kelas tahu cerita yang benar.'), { costSlots: 1, size: { fans: 1 }, change: { heat: -5 } }),
      ch(tx('Say it\'s all true', 'Bilang semuanya benar'), tx('The student gets a top grade, and now many people believe you were born on a ship.', 'Dia dapat nilai tertinggi, dan sekarang banyak orang percaya kamu lahir di kapal.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('The teacher checks the facts, and the student fails because of you.', 'Gurunya memeriksa faktanya, dan murid itu dapat nilai jelek gara-gara kamu.'), size: { haters: 1 } } } }),
    ],
  }),
  small({
    id: 'life-old-sweater', mood: 'opportunity', title: tx('Your Old Sweater Is for Sale', 'Sweater Lamamu Dijual'), cast: tx('A thrift shop owner holding a sweater', 'Pemilik toko barang bekas yang memegang sweater'), expression: 'Shocked', stage: { place: 'thrift-shop' },
    story: tx('You gave away an old sweater. Now a shop is selling it for a lot of money because you wore it.', 'Kamu pernah menyumbangkan sweater lama. Sekarang sebuah toko menjualnya mahal karena pernah kamu pakai.'),
    choices: [
      ch(tx('Leave it there', 'Biarkan saja'), tx('A fan saves up and buys it, and you never have to talk about it.', 'Seorang fans menabung untuk membelinya, dan kamu tidak perlu membahasnya lagi.'), { change: { heat: -3 } }),
      ch(tx('Buy it back', 'Beli kembali'), tx('You pay far too much, but people love the story of the sweater.', 'Harganya kemahalan, tapi orang-orang suka cerita sweater itu.'), { pay: -0.6, size: { fans: 2 }, feedPost: tx('just paid way too much for my own sweater', 'barusan beli sweater sendiri, mahal bgt lagi') }),
      ch(tx('Sign it for money', 'Tanda tangani, minta bagian'), tx('It sells within an hour and you get half, but some people say you should have given the money away.', 'Sweaternya laku dalam satu jam dan kamu dapat setengahnya, tapi ada yang bilang uangnya seharusnya kamu sumbangkan.'), { pay: 1.2, size: { haters: 1 } }),
    ],
  }),
  small({
    id: 'life-tour-stop', mood: 'comedy', title: tx('You\'re Part of the Tour', 'Kamu Masuk Rute Tur'), cast: tx('A tour guide with a group of tourists', 'Pemandu wisata dengan rombongan turis'), expression: 'Shocked', stage: { place: 'city-street' },
    story: tx('A tour guide stops in front of you with twelve tourists and tells them that you\'re the next sight.', 'Seorang pemandu wisata berhenti di depanmu bersama dua belas turis dan bilang kamu objek wisata berikutnya.'),
    choices: [
      ch(tx('Stand completely still', 'Diam seperti patung'), tx('The tourists decide you\'re a statue and walk on to the fountain.', 'Para turis mengira kamu patung, lalu lanjut berjalan ke air mancur.'), { change: { heat: -4 } }),
      ch(tx('Ask for a share', 'Minta bagian'), tx('The guide pays you and raises the ticket price, and the tourists complain about you.', 'Pemandunya membayarmu dan menaikkan harga tiket, dan para turis mengeluhkanmu.'), { pay: 1, size: { haters: 1 } }),
      ch(tx('Lead the tour yourself', 'Pimpin turnya sendiri'), tx('You show them your favorite places. Now a tour group waits for you every morning.', 'Kamu menunjukkan tempat-tempat favoritmu. Sekarang ada rombongan turis yang menunggumu setiap pagi.'), { size: { fans: 2 }, change: heat(5, 'Obsession'), feedPost: tx('i\'m a tourist attraction now i guess', 'kayaknya sekarang aku objek wisata deh') }),
    ],
  }),
  small({
    id: 'life-laundry-reporter', mood: 'opportunity', title: tx('A Reporter Follows You Around', 'Seharian Diikuti Wartawan'), cast: tx('A newspaper reporter with a notebook', 'Wartawan koran dengan buku catatan'), expression: 'Neutral', stage: { place: 'home', kind: 'person' },
    story: tx('A reporter wants to write about a day in your life. All you planned for today is laundry.', 'Seorang wartawan mau menulis tentang keseharianmu. Rencanamu hari ini cuma mencuci baju.'),
    choices: [
      ch(tx('Do your laundry', 'Cuci bajumu'), tx('The article is short, but readers like how normal you are.', 'Artikelnya pendek, tapi pembacanya suka karena kamu orang biasa.'), { size: { fans: 1 }, feedPost: tx('a reporter watched me do laundry today', 'hari ini ada wartawan nontonin aku nyuci baju') }),
      ch(tx('Invent an exciting day', 'Karang hari yang seru'), tx('You hire a boat and a band, and the article fills a whole page.', 'Kamu menyewa perahu dan grup musik, dan artikelnya dimuat satu halaman penuh.'), { pay: -0.5, size: { fans: 2 }, rolled: { bad: { outcome: tx('The reporter finds out you rented everything and writes about that instead.', 'Wartawannya tahu kamu menyewa semuanya, dan justru itu yang ditulis.'), pay: -0.5, size: { haters: 2 } } } }),
    ],
  }),
  small({
    id: 'life-elevator-voice', mood: 'opportunity', title: tx('The Voice of the Elevator', 'Suara di Lift'), cast: tx('A shopping mall manager by an elevator', 'Manajer mal di depan lift'), expression: 'Happy', stage: { place: 'shopping-mall' },
    story: tx('A shopping mall wants your voice in its elevators, saying the number of every floor.', 'Sebuah mal ingin memakai suaramu di lift untuk menyebutkan nomor setiap lantai.'),
    choices: [
      ch(tx('Record it properly', 'Rekam dengan serius'), tx('It takes all afternoon to say twelve numbers, but the pay is good.', 'Butuh sepanjang siang untuk menyebut dua belas angka, tapi bayarannya bagus.'), { pay: 1.5, costSlots: 1 }),
      ch(tx('Record it dramatically', 'Rekam dengan dramatis'), tx('People ride the elevator just to hear you, and the mall pays you.', 'Orang-orang naik lift cuma untuk mendengar suaramu, dan malnya membayarmu.'), { pay: 0.6, size: { fans: 1 }, rolled: { bad: { outcome: tx('Shoppers complain that the elevator scares them, and you get half the pay.', 'Pengunjung mengeluh liftnya menakutkan, dan bayaranmu dipotong setengah.'), pay: 0.3, size: { haters: 1 } } } }),
    ],
  }),
  small({
    id: 'life-refused-photo', mood: 'trouble', trouble: 'Outrage', title: tx('You Said No to a Photo', 'Kamu Menolak Foto Bersama'), cast: tx('An angry parent with a sad child', 'Orang tua yang marah bersama anaknya yang sedih'), expression: 'Upset', stage: { place: 'shopping-mall', count: 2 },
    story: tx('You ran past a child who wanted a photo because you were late. Now the parent is telling everyone you\'re rude.', 'Kamu melewati anak yang mau foto bersama karena sedang terlambat. Sekarang orang tuanya bilang ke semua orang kamu sombong.'),
    choices: [
      ch(tx('Buy them ice cream', 'Belikan mereka es krim'), tx('The child forgives you at once, and the parent starts saying nice things about you.', 'Anaknya langsung memaafkanmu, dan orang tuanya mulai memujimu.'), { pay: -0.3, size: { fans: 1 } }),
      ch(tx('Argue with the parent', 'Debat orang tuanya'), tx('Some people agree that you don\'t owe anyone a photo, but many more are angry.', 'Ada yang setuju kamu tidak wajib melayani foto, tapi lebih banyak yang marah.'), { size: { fans: 2, haters: 2 }, change: heat(7, 'Outrage') }),
      ch(tx('Walk away quietly', 'Pergi diam-diam'), tx('The parent tells the story for a week, and then people forget it.', 'Orang tuanya bercerita selama seminggu, lalu orang-orang melupakannya.'), { size: { haters: 1 }, change: { heat: -3 } }),
    ],
  }),
  small({
    id: 'life-tax-visit', mood: 'trouble', trouble: 'Legal', title: tx('The Tax Officer Is Here', 'Petugas Pajak Datang'), cast: tx('A tax official in a suit', 'Petugas pajak berjas'), expression: 'Shocked', stage: { place: 'office', kind: 'person' },
    story: tx('A tax officer asks if brands have ever sent you free things, and if you reported them.', 'Petugas pajak bertanya apakah brand pernah mengirimimu barang gratis, dan apakah kamu melaporkannya.'),
    choices: [
      ch(tx('Say they were presents', 'Bilang itu kado'), tx('The officer writes it down and promises to come back.', 'Petugasnya mencatat jawabanmu dan berjanji akan datang lagi.'), { change: heat(4, 'Legal'), rolled: { bad: { outcome: tx('The officer has a list of everything you got, and you have to pay a fine.', 'Petugasnya punya daftar semua barang yang kamu terima, dan kamu kena denda.'), pay: -1.5, change: heat(8, 'Legal') } } }),
      ch(tx('Sort your receipts', 'Rapikan semua notamu'), tx('You spend hours on the floor with paper, and in the end you owe only a little.', 'Kamu berjam-jam duduk di lantai bersama tumpukan kertas, dan ternyata kekuranganmu cuma sedikit.'), { costSlots: 1, pay: -0.3, change: { heat: -3 } }),
      ch(tx('Pay what you owe', 'Bayar kekuranganmu'), tx('It\'s expensive, but the officer closes your folder and leaves.', 'Biayanya mahal, tapi petugasnya menutup berkasmu dan pergi.'), { pay: -1, change: { heat: -6 } }),
    ],
  }),
  small({
    id: 'life-gym-hour', mood: 'trouble', trouble: 'Obsession', title: tx('Your Gym Is Suddenly Full', 'Gym-mu Mendadak Penuh'), cast: tx('Strangers in brand-new gym clothes', 'Orang-orang asing dengan baju olahraga baru'), expression: 'Shocked', stage: { place: 'gym' },
    story: tx('Ten strangers joined your gym this week. They all come at the same time as you, and none of them exercise.', 'Sepuluh orang asing mendaftar di gym-mu minggu ini. Mereka datang di jam yang sama denganmu, tapi tidak ada yang olahraga.'),
    choices: [
      ch(tx('Exercise at home', 'Olahraga di rumah'), tx('You cancel your membership and lose the fee, but nobody watches you anymore.', 'Kamu berhenti jadi anggota dan uang iurannya hangus, tapi tidak ada lagi yang memperhatikanmu.'), { pay: -0.2, change: { heat: -4 } }),
      ch(tx('Train with them', 'Latihan bersama mereka'), tx('They love it, and next week there are thirty of them.', 'Mereka senang sekali, dan minggu depannya jumlah mereka jadi tiga puluh.'), { size: { fans: 2 }, change: heat(7, 'Obsession') }),
      ch(tx('Ask for a commission', 'Minta komisi ke gym'), tx('The gym pays you for the new members, and the old members blame you for the crowd.', 'Gym membayarmu untuk anggota baru, dan anggota lama menyalahkanmu karena jadi ramai.'), { pay: 1, size: { haters: 1 } }),
    ],
  }),
  small({
    id: 'life-asleep', mood: 'trouble', trouble: 'Burnout', title: tx('You Fell Asleep in a Meeting', 'Kamu Ketiduran Saat Rapat'), cast: tx('A brand rep and a manager at a table', 'Perwakilan brand dan manajer di meja rapat'), expression: 'Shocked', stage: { place: 'office', count: 2 },
    story: tx('You fall asleep in a meeting with a brand. When you wake up, everyone is waiting for your answer.', 'Kamu ketiduran saat rapat dengan sebuah brand. Waktu kamu bangun, semua orang sedang menunggu jawabanmu.'),
    choices: [
      ch(tx('Just say yes', 'Jawab iya saja'), tx('They pay you well, and you find out that you promised ten videos this week.', 'Mereka membayarmu mahal, dan ternyata kamu baru saja berjanji membuat sepuluh video minggu ini.'), { pay: 1.5, change: heat(7, 'Burnout') }),
      ch(tx('Ask them to repeat', 'Minta diulangi'), tx('They explain everything again for two hours, and you agree to a smaller deal.', 'Mereka menjelaskan semuanya lagi selama dua jam, dan kamu setuju dengan kerja sama yang lebih kecil.'), { pay: 1, costSlots: 1 }),
      ch(tx('Admit you were asleep', 'Akui kamu ketiduran'), tx('They cancel the deal and send you home, where you sleep for ten hours.', 'Mereka membatalkan kerja samanya dan menyuruhmu pulang, lalu kamu tidur sepuluh jam.'), { change: { heat: -7 } }),
    ],
  }),

  // ── Influencer to Celebrity: real fame ─────────────────────
  famous({
    id: 'life-tv-omelet', mood: 'opportunity', title: tx('Cook an Omelet on TV', 'Masak Telur Dadar di TV'), cast: tx('A TV presenter in an apron', 'Pembawa acara TV yang memakai celemek'), expression: 'Shocked', stage: { place: 'restaurant', kind: 'person' },
    story: tx('You\'re a guest on a morning show. Right before it starts, they tell you that you\'re cooking, live.', 'Kamu jadi tamu acara TV pagi. Tepat sebelum mulai, mereka bilang kamu akan memasak secara langsung.'),
    choices: [
      ch(tx('Cook it yourself', 'Masak sendiri'), tx('Your omelet falls apart, but you make the whole studio laugh.', 'Telur dadarmu hancur, tapi kamu membuat seisi studio tertawa.'), { size: { fans: 2 }, feedPost: tx('please don\'t ask me to cook', 'jangan pernah suruh aku masak ya'), rolled: { bad: { outcome: tx('The smoke alarm goes off and the show is stopped. People blame you.', 'Alarm asapnya berbunyi dan acaranya dihentikan. Orang-orang menyalahkanmu.'), size: { haters: 1 } } } }),
      ch(tx('Let the presenter cook', 'Biarkan pembawa acara memasak'), tx('The presenter does the work, and you get paid to eat.', 'Pembawa acaranya yang bekerja, dan kamu dibayar untuk makan.'), { pay: 1 }),
    ],
  }),
  famous({
    id: 'life-unknown-cousin', mood: 'comedy', title: tx('A Cousin You Never Met', 'Sepupu yang Tidak Kamu Kenal'), cast: tx('A stranger with a big bag at the door', 'Orang asing dengan tas besar di depan pintu'), expression: 'Shocked', stage: { place: 'home' },
    story: tx('A stranger at your door says you\'re cousins. Nobody in your family has heard of them.', 'Seseorang di depan pintumu mengaku sepupumu. Tidak ada keluargamu yang mengenalnya.'),
    choices: [
      ch(tx('Ask for proof', 'Minta bukti'), tx('They show you a family tree with your name added in pencil, then leave.', 'Dia menunjukkan silsilah keluarga dengan namamu ditulis pakai pensil, lalu pergi.'), { change: { heat: -4 } }),
      ch(tx('Let them in', 'Persilakan masuk'), tx('It turns out to be true, and people love the story of your new cousin.', 'Ternyata benar, dan orang-orang suka cerita tentang sepupu barumu.'), { size: { fans: 2 }, feedPost: tx('i have a new cousin, long story', 'ternyata aku punya sepupu baru, ceritanya panjang'), rolled: { bad: { outcome: tx('They stay for dinner, then sell photos of your living room.', 'Dia ikut makan malam, lalu menjual foto-foto ruang tamumu.'), size: { haters: 1 }, change: heat(6, 'Obsession') } } }),
    ],
  }),
  famous({
    id: 'life-fans-wedding', mood: 'opportunity', title: tx('Two Fans Are Getting Married', 'Dua Fans-mu Akan Menikah'), cast: tx('A happy couple with an invitation', 'Pasangan bahagia dengan undangan'), expression: 'Delighted', stage: { place: 'florist' },
    story: tx('Two fans met because of you, and now they want you at their wedding.', 'Dua fans-mu bertemu karena kamu, dan sekarang mereka mengundangmu ke pernikahan mereka.'),
    choices: [
      ch(tx('Send a nice gift', 'Kirim kado bagus'), tx('They put your gift on the main table and tell every guest about you.', 'Mereka memajang kadomu di meja utama dan bercerita tentangmu ke semua tamu.'), { pay: -0.4, size: { fans: 1 } }),
      ch(tx('Ask for a fee', 'Minta bayaran'), tx('Their parents pay you to come for ten minutes, and the guests find out.', 'Orang tua mereka membayarmu untuk datang sepuluh menit, dan para tamu mengetahuinya.'), { pay: 1.5, size: { haters: 1 }, change: heat(4, 'Outrage') }),
      ch(tx('Go to the wedding', 'Datang ke pernikahannya'), tx('The couple cries with joy, but all the guests look at you instead of them.', 'Pasangannya menangis bahagia, tapi semua tamu malah melihatmu, bukan mereka.'), { costSlots: 1, size: { fans: 2 } }),
    ],
  }),
  famous({
    id: 'life-your-perfume', mood: 'opportunity', title: tx('What Do You Smell Like?', 'Wangimu Seperti Apa?'), cast: tx('A perfume designer with tiny bottles', 'Perancang parfum dengan botol-botol kecil'), expression: 'Smug', stage: { place: 'boutique' },
    story: tx('A perfume company wants to sell a perfume that smells like you. They ask you to describe your smell.', 'Sebuah perusahaan parfum mau menjual parfum dengan wangi khasmu. Mereka bertanya wangimu seperti apa.'),
    choices: [
      ch(tx('Say fresh soap', 'Jawab wangi sabun'), tx('It smells like many other perfumes, but it sells well.', 'Wanginya mirip banyak parfum lain, tapi laku.'), { pay: 1.5 }),
      ch(tx('Say fried onions', 'Jawab wangi bawang goreng'), tx('People buy it as a joke gift, and the company asks for a second one.', 'Orang-orang membelinya untuk kado lucu, dan perusahaannya minta dibuatkan satu lagi.'), { pay: 1, size: { fans: 2 }, rolled: { bad: { outcome: tx('Nobody wants to smell like onions, and the company blames you.', 'Tidak ada yang mau wangi bawang, dan perusahaannya menyalahkanmu.'), pay: 0.2, size: { haters: 1 } } } }),
    ],
  }),
  famous({
    id: 'life-empty-restaurant', mood: 'opportunity', title: tx('They Emptied the Restaurant', 'Restorannya Dikosongkan'), cast: tx('A restaurant owner by empty tables', 'Pemilik restoran di dekat meja-meja kosong'), expression: 'Shocked', stage: { place: 'restaurant' },
    story: tx('You sit down to eat, and the owner sends all the other guests away so you can have some peace.', 'Kamu baru duduk untuk makan, dan pemiliknya menyuruh semua tamu lain pulang supaya kamu bisa tenang.'),
    choices: [
      ch(tx('Enjoy the quiet', 'Nikmati suasananya'), tx('You have your calmest meal in months, and the other guests don\'t forgive you.', 'Kamu makan dengan tenang setelah sekian lama, tapi para tamu tadi tidak memaafkanmu.'), { size: { haters: 1 }, change: { heat: -6 } }),
      ch(tx('Invite them back', 'Ajak mereka kembali'), tx('They all come back happy, and every one of them sits at your table.', 'Mereka semua kembali dengan senang, dan semuanya duduk di mejamu.'), { size: { fans: 2 }, change: heat(5, 'Obsession') }),
      ch(tx('Pay for their dinners', 'Bayar makan malam mereka'), tx('The guests go home with free food and tell everyone how kind you are.', 'Para tamu pulang membawa makanan gratis dan memuji kebaikanmu ke semua orang.'), { pay: -1, size: { fans: 2 } }),
    ],
  }),
  famous({
    id: 'life-premiere-yawn', mood: 'comedy', title: tx('You Yawned at the Premiere', 'Kamu Menguap di Gala Premiere'), cast: tx('A movie director in the next seat', 'Sutradara film di kursi sebelah'), expression: 'Shocked', stage: { place: 'cinema', kind: 'person' },
    story: tx('You yawn loudly at a movie premiere. The director is sitting next to you.', 'Kamu menguap keras-keras saat pemutaran perdana sebuah film. Sutradaranya duduk di sebelahmu.'),
    choices: [
      ch(tx('Say you slept badly', 'Bilang kurang tidur'), tx('The director hasn\'t slept either, and pays you to promote the movie.', 'Sutradaranya juga kurang tidur, dan dia membayarmu untuk mempromosikan filmnya.'), { pay: 1 }),
      ch(tx('Say it\'s boring', 'Bilang filmnya membosankan'), tx('Half the audience agrees with you. The director and the actors don\'t.', 'Separuh penonton setuju denganmu. Sutradara dan para aktornya tidak.'), { size: { fans: 2, haters: 1 }, change: heat(5, 'Outrage') }),
    ],
  }),
  famous({
    id: 'life-bridge-opinion', mood: 'trouble', trouble: 'Outrage', title: tx('What About the Bridge?', 'Bagaimana Soal Jembatannya?'), cast: tx('Two reporters with microphones', 'Dua wartawan dengan mikrofon'), expression: 'Shocked', stage: { place: 'waterfront', kind: 'person', count: 2 },
    story: tx('Reporters stop you to ask what you think of the city\'s new bridge. You didn\'t know there was one.', 'Wartawan menghentikanmu dan bertanya pendapatmu soal jembatan baru kota. Kamu bahkan tidak tahu ada jembatan baru.'),
    choices: [
      ch(tx('Admit you don\'t know', 'Akui kamu tidak tahu'), tx('They write that you don\'t care about the city, and then they leave you alone.', 'Mereka menulis bahwa kamu tidak peduli pada kotamu, lalu berhenti mengganggumu.'), { size: { haters: 1 }, change: { heat: -4 } }),
      ch(tx('Give a strong opinion', 'Beri pendapat tegas'), tx('You say it\'s ugly. Half the city agrees, and the other half is furious.', 'Kamu bilang jembatan itu jelek. Separuh kota mendukungmu, separuhnya lagi marah.'), { size: { fans: 2, haters: 2 }, change: heat(7, 'Outrage') }),
      ch(tx('Go see the bridge', 'Pergi lihat jembatannya'), tx('You talk to the workers for hours, and people like that you took the time.', 'Kamu mengobrol berjam-jam dengan para pekerjanya, dan orang-orang senang kamu mau meluangkan waktu.'), { costSlots: 1, size: { fans: 1 } }),
    ],
  }),
  famous({
    id: 'life-name-taken', mood: 'trouble', trouble: 'Legal', title: tx('Somebody Owns Your Name', 'Namamu Milik Orang Lain'), cast: tx('A lawyer for a shampoo company, a man in a suit', 'Pengacara perusahaan sampo, seorang pria berjas'), expression: 'Upset', stage: { place: 'office', kind: 'person', count: 1 },
    story: tx('A shampoo company has registered your name as its brand. Its lawyer says you need permission to use it.', 'Sebuah perusahaan sampo mendaftarkan namamu sebagai mereknya. Pengacaranya bilang kamu harus minta izin untuk memakainya.'),
    choices: [
      ch(tx('Sue the company', 'Tuntut perusahaannya'), tx('The case will take months, but people are on your side.', 'Kasusnya akan makan waktu berbulan-bulan, tapi orang-orang mendukungmu.'), { pay: -0.5, size: { fans: 2 }, change: heat(8, 'Legal') }),
      ch(tx('Buy your name back', 'Beli kembali namamu'), tx('It costs a lot, and your name belongs to you again.', 'Harganya mahal, dan namamu jadi milikmu lagi.'), { pay: -1.5, change: { heat: -3 } }),
      ch(tx('Agree to sell shampoo', 'Setuju menjual sampo'), tx('They pay you well, and people make fun of you for selling shampoo.', 'Mereka membayarmu dengan baik, dan orang-orang mulai mengejekmu karena menjual sampo.'), { pay: 1.5, size: { haters: 2 } }),
    ],
  }),
  famous({
    id: 'life-dinner-leak', mood: 'trouble', trouble: 'Obsession', title: tx('Who Told the Newspaper?', 'Siapa yang Bilang ke Koran?'), cast: tx('Friends around a cafe table', 'Teman-temanmu di meja kafe'), expression: 'Upset', stage: { place: 'cafe', count: 2 },
    story: tx('A newspaper printed what you said at dinner last night. Only three friends were at the table.', 'Sebuah koran memuat ucapanmu saat makan malam kemarin. Yang ada di meja cuma tiga temanmu.'),
    choices: [
      ch(tx('Confront all three', 'Tanyai ketiganya'), tx('One of them admits it after a long evening. You have one friend fewer and no more leaks.', 'Salah satu akhirnya mengaku malam itu. Temanmu berkurang satu, tapi tidak ada lagi yang bocor.'), { costSlots: 1, change: { heat: -6 } }),
      ch(tx('Tell three different lies', 'Beri tiga cerita palsu'), tx('One of the lies is in the paper the next day, so now you know who it was.', 'Besoknya salah satu cerita palsu itu dimuat di koran, jadi kamu tahu siapa pelakunya.'), { change: { heat: -4 }, rolled: { bad: { outcome: tx('All three lies are printed, and people believe them.', 'Ketiga cerita palsu itu dimuat, dan orang-orang percaya.'), size: { haters: 1 }, change: heat(7, 'Obsession') } } }),
      ch(tx('Laugh about it', 'Tertawakan saja'), tx('Readers enjoy the story, so the newspaper keeps asking your friends for more.', 'Pembacanya suka ceritamu, jadi koran itu terus mencari cerita baru dari teman-temanmu.'), { size: { fans: 1 }, change: heat(6, 'Obsession') }),
    ],
  }),
  famous({
    id: 'life-favor-line', mood: 'trouble', trouble: 'Burnout', title: tx('A Line Outside Your Door', 'Antrean di Depan Pintumu'), cast: tx('A line of people waiting for you', 'Antrean orang yang menunggumu'), expression: 'Upset', stage: { place: 'home' },
    story: tx('People from your past are waiting outside your door this morning. Each of them needs a favor.', 'Pagi ini orang-orang dari masa lalumu menunggu di depan pintu. Semuanya butuh bantuanmu.'),
    choices: [
      ch(tx('Help just one', 'Bantu satu orang saja'), tx('You lend an old classmate some money. They praise you to everyone, and the others go home disappointed.', 'Kamu meminjamkan uang ke teman sekolah lama. Dia memujimu ke semua orang, dan yang lain pulang dengan kecewa.'), { pay: -0.3, size: { fans: 1 } }),
      ch(tx('Help every one', 'Bantu semuanya'), tx('They praise you all over town. The next day the line is longer, and you\'re exhausted.', 'Mereka memujimu ke mana-mana. Besoknya antreannya lebih panjang, dan kamu kelelahan.'), { pay: -0.5, size: { fans: 2 }, change: heat(8, 'Burnout') }),
      ch(tx('Leave through the back', 'Keluar lewat belakang'), tx('You spend the day alone, and they tell people you\'ve forgotten your old friends.', 'Kamu menikmati hari sendirian, dan mereka bilang kamu lupa teman lama.'), { size: { haters: 1 }, change: { heat: -6 } }),
    ],
  }),

  // ── Celebrity and Icon: everybody knows you ────────────────
  star({
    id: 'life-statue-goal', mood: 'comedy', title: tx('Your Statue Is in the Way', 'Patungmu Menghalangi Lapangan'), cast: tx('A proud mayor beside a statue', 'Wali kota yang bangga di samping patung'), expression: 'Shocked', stage: { place: 'landmark' },
    story: tx('A small town built a huge statue of you in the middle of its only soccer field. The mayor is very proud of it.', 'Sebuah kota kecil membangun patung raksasamu di tengah satu-satunya lapangan bola mereka. Wali kotanya bangga sekali.'),
    choices: [
      ch(tx('Pay to move it', 'Bayar untuk memindahkannya'), tx('A crane takes it to the town square, and the children invite you to their next game.', 'Patungnya dipindahkan ke alun-alun dengan derek, dan anak-anak mengundangmu ke pertandingan mereka.'), { pay: -1, size: { fans: 2 } }),
      ch(tx('Pose beside it', 'Bergaya di sampingnya'), tx('The picture is in every newspaper, and the town\'s soccer players are furious.', 'Fotonya dimuat di semua koran, dan para pemain bola di kota itu marah besar.'), { size: { fans: 2, haters: 1 }, feedPost: tx('they made a statue of me. it\'s also the best defender in town', 'aku dibikinin patung. sekalian jadi bek terbaik di kota ini') }),
      ch(tx('Play soccer around it', 'Main bola di sekitarnya'), tx('You play with the children until evening, and your statue stops four goals.', 'Kamu main bersama anak-anak sampai sore, dan patungmu menahan empat gol.'), { costSlots: 1, change: { heat: -7 } }),
    ],
  }),
  star({
    id: 'life-minister-advice', mood: 'opportunity', title: tx('The Minister Needs Your Help', 'Menteri Butuh Bantuanmu'), cast: tx('A government minister in a suit', 'Seorang menteri berjas'), expression: 'Shocked', stage: { place: 'office', kind: 'person' },
    story: tx('A minister asks you to explain to the government what young people want.', 'Seorang menteri memintamu menjelaskan kepada pemerintah apa yang diinginkan anak muda.'),
    choices: [
      ch(tx('Praise the minister', 'Puji menterinya'), tx('You\'re hired as an adviser, and young people stop believing you.', 'Kamu diangkat jadi penasihat, dan anak muda tidak percaya padamu lagi.'), { pay: 1.5, size: { haters: 2 } }),
      ch(tx('Speak honestly', 'Bicara jujur'), tx('You say they want cheaper rent. Young people cheer, and the minister\'s supporters are furious.', 'Kamu bilang mereka mau harga sewa lebih murah. Anak muda mendukungmu, tapi pendukung menteri marah.'), { size: { fans: 2, haters: 1 }, change: heat(6, 'Outrage') }),
      ch(tx('Bring a real student', 'Ajak seorang mahasiswa'), tx('The student talks for two hours, and you get thanked for listening.', 'Mahasiswa itu bicara dua jam, dan kamu dipuji karena mau mendengarkan.'), { costSlots: 1, size: { fans: 1 } }),
    ],
  }),
  star({
    id: 'life-fishing-village', mood: 'opportunity', title: tx('Nobody Knows You Here', 'Di Sini Tidak Ada yang Mengenalmu'), cast: tx('A woman with a bucket of fish', 'Seorang ibu dengan seember ikan'), expression: 'Happy', stage: { place: 'waterfront' },
    story: tx('You stop in a fishing village where nobody knows who you are. A woman hands you a bucket.', 'Kamu mampir di desa nelayan, dan tidak ada yang tahu siapa kamu. Seorang ibu menyodorkan ember kepadamu.'),
    choices: [
      ch(tx('Carry the fish', 'Angkat ikannya'), tx('You carry fish until evening, and it\'s your best day in a long time.', 'Kamu mengangkat ikan sampai sore, dan itu hari terbaikmu setelah sekian lama.'), { costSlots: 1, change: { heat: -9 } }),
      ch(tx('Film the village', 'Rekam desanya'), tx('People love the place so much that it\'s full of visitors by the weekend.', 'Orang-orang suka sekali tempat itu, sampai akhir pekannya desa itu penuh pengunjung.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Say who you are', 'Katakan siapa dirimu'), tx('She has never heard of you, but her daughter has, and soon the whole village wants a photo.', 'Dia tidak mengenalmu, tapi anaknya kenal, dan tidak lama kemudian satu desa minta foto.'), { size: { fans: 1 } }),
    ],
  }),
  star({
    id: 'life-airport-stops', mood: 'comedy', title: tx('You Stopped the Airport', 'Kamu Menghentikan Bandara'), cast: tx('A pilot and a guard in a crowd', 'Pilot dan petugas bandara di tengah kerumunan'), expression: 'Shocked', stage: { place: 'hotel-lobby' },
    story: tx('No planes are leaving the airport because the pilots are all in line to meet you.', 'Tidak ada pesawat yang berangkat karena semua pilotnya sedang antre untuk bertemu denganmu.'),
    choices: [
      ch(tx('Hide until it\'s over', 'Sembunyi sampai selesai'), tx('You wait in a storage room with the lost suitcases, and the pilots go back to work.', 'Kamu menunggu di gudang koper hilang, dan para pilotnya kembali bekerja.'), { change: { heat: -4 } }),
      ch(tx('Meet every pilot', 'Temui semua pilot'), tx('The pilots are delighted, and you miss half of your day.', 'Para pilotnya senang sekali, dan setengah harimu habis di sana.'), { costSlots: 1, size: { fans: 2 } }),
      ch(tx('Take one group photo', 'Foto bersama sekali saja'), tx('The planes leave an hour late, and some passengers blame you.', 'Pesawat-pesawatnya terlambat satu jam, dan beberapa penumpang menyalahkanmu.'), { size: { fans: 2, haters: 1 }, feedPost: tx('sorry to everyone whose flight is late', 'maaf ya buat yang pesawatnya telat hari ini') }),
    ],
  }),
  star({
    id: 'life-school-of-you', mood: 'opportunity', title: tx('A School for Being You', 'Sekolah Menjadi Kamu'), cast: tx('A strict teacher with two students', 'Guru galak dengan dua murid'), expression: 'Smug', stage: { place: 'library', kind: 'person', count: 2 },
    story: tx('A school teaches people to walk and talk like you. You visit, and the teacher corrects your walk.', 'Ada sekolah yang mengajari orang berjalan dan bicara sepertimu. Kamu datang, dan gurunya mengoreksi cara jalanmu.'),
    choices: [
      ch(tx('Leave them alone', 'Biarkan saja'), tx('You go home, and for one day the photographers follow the wrong people.', 'Kamu pulang, dan seharian para fotografer mengikuti orang yang salah.'), { change: { heat: -5 } }),
      ch(tx('Join the class', 'Ikut kelasnya'), tx('You finish third in the final test, and people love it.', 'Kamu dapat peringkat tiga di ujian akhirnya, dan orang-orang suka sekali.'), { costSlots: 1, size: { fans: 2 }, feedPost: tx('got third place at being me', 'juara 3 lomba jadi diri sendiri') }),
      ch(tx('Demand a share', 'Minta bagian'), tx('The school pays you and raises its prices, so the students are angry with you.', 'Sekolahnya membayarmu lalu menaikkan harga, jadi murid-muridnya marah padamu.'), { pay: 1.5, size: { haters: 1 } }),
    ],
  }),
  star({
    id: 'life-last-dream', mood: 'opportunity', title: tx('The Last Thing on Your List', 'Impian Terakhir di Daftarmu'), cast: tx('A patient piano teacher, an old woman', 'Guru piano yang sabar, seorang nenek'), expression: 'Neutral', stage: { place: 'hotel-lobby', kind: 'person', count: 1 },
    story: tx('You\'re bored, because you\'ve done everything you once dreamed of except play the piano. A teacher offers to help.', 'Kamu bosan karena semua impianmu sudah tercapai, kecuali bermain piano. Seorang guru menawarkan bantuan.'),
    choices: [
      ch(tx('Take a lesson', 'Ikut les'), tx('You\'re terrible at it, and it feels good to be a beginner again.', 'Permainanmu jelek sekali, dan rasanya menyenangkan jadi pemula lagi.'), { costSlots: 1, pay: -0.1, change: { heat: -8 } }),
      ch(tx('Give a concert tonight', 'Gelar konser malam ini'), tx('You know three notes, and people pay to hear all of them.', 'Kamu cuma bisa memainkan tiga nada, dan orang-orang membayar untuk mendengarnya.'), { pay: 2, rolled: { bad: { outcome: tx('You know three notes, and the audience wants its money back.', 'Kamu cuma bisa memainkan tiga nada, dan penonton minta uangnya kembali.'), size: { haters: 2 } } } }),
    ],
  }),
  star({
    id: 'life-empty-shelves', mood: 'trouble', trouble: 'Outrage', title: tx('You Emptied the Shops', 'Semua Toko Jadi Kosong'), cast: tx('An angry customer with an empty basket', 'Pelanggan yang marah dengan keranjang kosong'), expression: 'Shocked', stage: { place: 'convenience-store' },
    story: tx('You said you like plain crackers, and now there are none left in the country. People are angry with you.', 'Kamu bilang suka biskuit tawar, dan sekarang biskuit itu habis di seluruh negeri. Orang-orang marah padamu.'),
    choices: [
      ch(tx('Sell your own crackers', 'Jual biskuitmu sendiri'), tx('You sell every box at a high price, and people say you planned the whole thing.', 'Semua biskuitmu laku dengan harga mahal, dan orang-orang bilang kamu sudah merencanakannya.'), { pay: 2, size: { haters: 2 }, change: heat(7, 'Outrage') }),
      ch(tx('Give away crackers', 'Bagikan biskuit gratis'), tx('You pay a factory to work all night, and people forgive you.', 'Kamu membayar pabrik untuk bekerja semalaman, dan orang-orang memaafkanmu.'), { pay: -1, size: { fans: 2 } }),
      ch(tx('Say you hate them', 'Bilang kamu tidak suka'), tx('The shelves are full again within a day, and the cracker makers are furious.', 'Besoknya rak-raknya penuh lagi, dan para pembuat biskuit marah besar.'), { size: { haters: 1 }, change: { heat: -4 } }),
    ],
  }),
  star({
    id: 'life-law-named-you', mood: 'trouble', trouble: 'Legal', title: tx('A Law With Your Name', 'Peraturan dengan Namamu'), cast: tx('A city official, a woman with a thick document', 'Pejabat kota, seorang wanita dengan dokumen tebal'), expression: 'Upset', stage: { place: 'office' },
    story: tx('Every time you go out, the streets are blocked. The city wants to ban crowds and name the law after you.', 'Setiap kali kamu keluar, jalanan macet. Pemerintah kota mau melarang kerumunan dan menamai aturannya dengan namamu.'),
    choices: [
      ch(tx('Pay for more guards', 'Bayar petugas tambahan'), tx('The guards keep the streets open, so the city drops the law and leaves you in peace.', 'Para petugas menjaga jalanan tetap lancar, jadi aturannya dibatalkan dan kamu bisa tenang.'), { pay: -1, change: { heat: -5 } }),
      ch(tx('Fight it in court', 'Lawan di pengadilan'), tx('Your fans fill the street outside the court, and the city uses that as evidence.', 'Fans-mu memenuhi jalan di depan pengadilan, dan pemerintah kota memakainya sebagai bukti.'), { pay: -0.5, size: { fans: 2 }, change: heat(8, 'Legal') }),
      ch(tx('Support the law', 'Dukung aturannya'), tx('The streets are calm again, but some fans feel you don\'t want them near you.', 'Jalanan tenang lagi, tapi sebagian fans merasa kamu tidak mau didekati.'), { size: { fans: -1 }, change: { heat: -7 } }),
    ],
  }),
  star({
    id: 'life-friend-book', mood: 'trouble', trouble: 'Obsession', title: tx('Your Friend Is Taking Notes', 'Temanmu Mencatat Semuanya'), cast: tx('A new friend with a full notebook', 'Teman baru dengan buku catatan yang penuh'), expression: 'Upset', stage: { place: 'cafe', count: 1 },
    story: tx('You finally made a friend who doesn\'t care that you\'re famous. Then you learn they\'re writing a book about you.', 'Akhirnya kamu punya teman yang tidak peduli kamu terkenal. Ternyata dia sedang menulis buku tentangmu.'),
    choices: [
      ch(tx('End the friendship', 'Akhiri pertemanannya'), tx('The book never comes out, and you eat lunch alone again.', 'Bukunya tidak pernah terbit, dan kamu makan siang sendirian lagi.'), { change: { heat: -5 } }),
      ch(tx('Let them publish it', 'Biarkan bukunya terbit'), tx('The book is kind, and readers feel they know you better.', 'Isi bukunya baik, dan pembacanya merasa lebih mengenalmu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The book has every secret you told them, and strangers now know your whole life.', 'Semua rahasia yang kamu ceritakan ada di bukunya, dan sekarang orang asing tahu seluruh hidupmu.'), size: { haters: 1 }, change: heat(9, 'Obsession') } } }),
      ch(tx('Ask for half', 'Minta setengah hasilnya'), tx('You sign a contract together, and now every talk you have is for the book.', 'Kalian menandatangani kontrak, dan sekarang setiap obrolan kalian masuk ke buku.'), { pay: 1.5, change: heat(6, 'Obsession') }),
    ],
  }),
  star({
    id: 'life-sleepless-hotel', mood: 'trouble', trouble: 'Burnout', title: tx('You Can\'t Sleep', 'Kamu Tidak Bisa Tidur'), cast: tx('A night manager at a hotel desk', 'Manajer malam di meja hotel'), expression: 'Upset', stage: { place: 'hotel-lobby' },
    story: tx('It\'s four in the morning and you can\'t sleep. The hotel manager asks what they can do for you.', 'Sudah jam empat pagi dan kamu tidak bisa tidur. Manajer hotelnya bertanya apa yang bisa dibantu.'),
    choices: [
      ch(tx('Demand total silence', 'Minta hotelnya sunyi'), tx('You sleep well, because the hotel moved all the other guests in the middle of the night.', 'Kamu tidur nyenyak karena semua tamu lain dipindahkan tengah malam itu juga.'), { size: { haters: 2 }, change: { heat: -6 } }),
      ch(tx('Ask them to talk', 'Minta ditemani mengobrol'), tx('You talk about their garden until sunrise, then sleep through the morning.', 'Kalian mengobrol soal kebunnya sampai matahari terbit, lalu kamu tidur sepanjang pagi.'), { costSlots: 1, change: { heat: -7 } }),
      ch(tx('Ask for a desk', 'Minta meja kerja'), tx('You finish a week of work by breakfast, and then you can\'t remember your room number.', 'Pekerjaan seminggu selesai sebelum sarapan, lalu kamu lupa nomor kamarmu sendiri.'), { pay: 1.5, change: heat(8, 'Burnout') }),
    ],
  }),
];
