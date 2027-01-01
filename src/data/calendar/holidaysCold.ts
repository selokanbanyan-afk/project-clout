// ─────────────────────────────────────────────────────────────
// AUTUMN AND WINTER HOLIDAYS (ADR-118): one card a year on each.
//
//   school · harvest · halloween · mega-sale · gift-season ·
//   new-years-eve
//
// The dates, and the older card that plays first on some of them, are
// in config/calendarConfig.ts. In each pool: one card for small
// accounts (maxTier), one for famous ones (minTier), the rest for all.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import type { GameEvent } from '../events';
import { ch, dated, heat } from './kit';

const SCHOOL: GameEvent[] = [
  dated({
    id: 'school-speech', title: tx('A Speech for New Students', 'Pidato untuk Murid Baru'), cast: tx('A school principal in a suit, with a microphone', 'Kepala sekolah berjas dengan mikrofon'), expression: 'Shocked', stage: { place: 'library', kind: 'person' },
    story: tx('It\'s the first day of school, and the principal of your old school asks you to give the new students some advice.', 'Ini hari pertama sekolah. Kepala sekolah lamamu memintamu memberi nasihat untuk para murid baru.'),
    choices: [
      ch(tx('Just wish them luck', 'Ucapkan semoga sukses'), tx('Your speech takes ten seconds. The students clap because they can sit down again.', 'Pidatomu cuma sepuluh detik. Para murid bertepuk tangan karena boleh duduk lagi.'), { change: { heat: -4 } }),
      ch(tx('Share your worst grades', 'Ceritakan nilai terjelekmu'), tx('The students laugh and feel less nervous. Several of them start following you.', 'Para murid tertawa dan tidak gugup lagi. Beberapa dari mereka mulai follow kamu.'), { size: { fans: 1 }, costSlots: 1 }),
      ch(tx('Say homework is useless', 'Bilang PR tidak berguna'), tx('The students cheer, but the teachers and parents are furious with you.', 'Para murid bersorak, tapi guru dan orang tua marah besar kepadamu.'), { size: { fans: 2, haters: 2 }, change: heat(5, 'Outrage') }),
    ],
  }),
  dated({
    id: 'school-stationery', maxTier: 'Rising', title: tx('The Little Stationery Shop', 'Toko Alat Tulis Kecil'), cast: tx('A shop owner with a box of notebooks', 'Pemilik toko dengan sekardus buku tulis'), expression: 'Neutral', stage: { place: 'convenience-store' },
    story: tx('It\'s the first day of school, but everyone is buying supplies at the big mall. The owner of a small stationery shop asks for your help.', 'Ini hari pertama sekolah, tapi semua orang membeli alat tulis di mal besar. Pemilik toko alat tulis kecil meminta bantuanmu.'),
    choices: [
      ch(tx('Hand out flyers', 'Bagikan brosur'), tx('You hand out flyers at the school gate, and the owner pays you for your work.', 'Kamu membagikan brosur di gerbang sekolah, dan pemilik toko membayarmu.'), { pay: 0.6, costSlots: 1 }),
      ch(tx('Post about the shop', 'Posting soal tokonya'), tx('Parents come and buy everything. A few arrive too late and blame you.', 'Para orang tua datang dan memborong semuanya. Beberapa yang terlambat menyalahkanmu.'), { size: { fans: 1, haters: 1 }, feedPost: tx('the little stationery shop near the school has everything and there\'s no line', 'toko alat tulis kecil deket sekolah lengkap bgt loh, ga ngantri juga') }),
      ch(tx('Buy some notebooks', 'Beli beberapa buku tulis'), tx('The owner is grateful, and you enjoy writing in a new notebook that evening.', 'Pemilik toko berterima kasih, dan malamnya kamu senang menulis di buku baru.'), { pay: -0.2, change: { heat: -6 } }),
    ],
  }),
  dated({
    id: 'school-dressed-like-you', minTier: 'Influencer', title: tx('The Whole School Copied You', 'Satu Sekolah Menirumu'), cast: tx('A tired school principal in a suit', 'Kepala sekolah berjas yang kelelahan'), expression: 'Shocked', stage: { place: 'city-street', kind: 'person' },
    story: tx('On the first day of school, every student came dressed as you. The principal can\'t tell them apart and wants you to fix it.', 'Di hari pertama sekolah, semua murid datang dengan gaya persis sepertimu. Kepala sekolah tidak bisa membedakan mereka dan memintamu membereskannya.'),
    choices: [
      ch(tx('Ask them to stop', 'Minta mereka berhenti'), tx('The students go back to their own clothes. The principal is relieved, but some students are disappointed in you.', 'Para murid kembali memakai baju mereka sendiri. Kepala sekolah lega, tapi beberapa murid kecewa kepadamu.'), { size: { fans: -1 }, change: { heat: -7 } }),
      ch(tx('Take a class photo', 'Foto bersama murid'), tx('The photo is everywhere by lunchtime, and parents complain that you encouraged it.', 'Siang itu fotonya sudah tersebar di mana-mana, dan para orang tua protes karena kamu mendukungnya.'), { size: { fans: 2, haters: 1 }, change: heat(4, 'Outrage') }),
      ch(tx('Buy them name badges', 'Belikan mereka tanda nama'), tx('The teachers can finally tell the students apart, and the students keep their outfits.', 'Guru akhirnya bisa membedakan para murid, dan mereka tetap boleh memakai gaya itu.'), { pay: -0.8, size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'school-gate', title: tx('Crying at the School Gate', 'Menangis di Gerbang Sekolah'), cast: tx('A crying child with a big backpack', 'Anak yang menangis dengan tas besar'), expression: 'Upset', stage: { place: 'city-street' },
    story: tx('It\'s the first day of school, and your neighbor\'s child refuses to go in. Your neighbor asks you to try.', 'Ini hari pertama sekolah, dan anak tetanggamu tidak mau masuk. Tetanggamu meminta kamu membujuknya.'),
    choices: [
      ch(tx('Walk in together', 'Masuk bersama'), tx('You sit in a tiny chair until the child makes a friend. It\'s a calm morning.', 'Kamu duduk di kursi kecil sampai anak itu punya teman. Pagimu terasa tenang.'), { costSlots: 1, change: { heat: -8 } }),
      ch(tx('Film some kind words', 'Rekam kata semangat'), tx('The child smiles and walks in, and your video helps other nervous children too.', 'Anak itu tersenyum lalu masuk, dan videomu membantu anak-anak lain yang juga gugup.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The child cries louder, and people ask why you were filming.', 'Anak itu menangis makin keras, dan orang-orang bertanya kenapa kamu malah merekam.'), size: { haters: 2 }, change: heat(5, 'Outrage') } } }),
      ch(tx('Offer some candy', 'Tawari permen'), tx('The child runs inside. You buy candy for the other crying children too, and their parents thank you.', 'Anak itu langsung masuk. Kamu juga membelikan permen untuk anak lain yang menangis, dan orang tua mereka berterima kasih.'), { pay: -0.3, size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'school-quit', title: tx('"I Want to Be You"', '"Aku Mau Jadi Kamu"'), cast: tx('An angry parent and a young creator', 'Orang tua yang marah dan calon kreator muda'), expression: 'Shocked', stage: { place: 'city-park', kind: 'person', count: 2 },
    story: tx('School starts today, but a teenager won\'t go because they want to make videos like you. Their parent is angry with you.', 'Hari ini sekolah dimulai, tapi seorang remaja tidak mau masuk karena ingin membuat video sepertimu. Orang tuanya marah kepadamu.'),
    choices: [
      ch(tx('Send them to school', 'Suruh anaknya sekolah'), tx('The teenager goes to class, and the parent shakes your hand.', 'Remaja itu berangkat ke sekolah, dan orang tuanya menjabat tanganmu.'), { change: { heat: -5 } }),
      ch(tx('Support their dream', 'Dukung mimpinya'), tx('The teenager tells everyone you believed in them. The parent tells everyone too, but angrily.', 'Remaja itu bercerita ke semua orang bahwa kamu mendukungnya. Orang tuanya juga bercerita, tapi sambil marah.'), { size: { fans: 2, haters: 2 } }),
      ch(tx('Offer weekend lessons', 'Tawarkan les akhir pekan'), tx('The parent agrees and pays you, as long as the teenager goes to school first.', 'Orang tuanya setuju dan membayarmu, asalkan anaknya tetap sekolah.'), { pay: 0.6, costSlots: 1 }),
    ],
  }),
  dated({
    id: 'school-photo-day', title: tx('Nobody Will Smile', 'Tidak Ada yang Mau Senyum'), cast: tx('A school photographer with a camera', 'Fotografer sekolah dengan kamera'), expression: 'Neutral', stage: { place: 'public-park' },
    story: tx('It\'s the first day of school, and the children won\'t smile for the class photo. The photographer sees you passing by and asks for help.', 'Ini hari pertama sekolah, dan anak-anak tidak mau tersenyum untuk foto kelas. Fotografernya melihatmu lewat dan meminta bantuan.'),
    choices: [
      ch(tx('Make silly faces', 'Pasang muka lucu'), tx('The children laugh so much that you start laughing too, and the photo turns out well.', 'Anak-anak tertawa sampai kamu ikut tertawa, dan fotonya jadi bagus.'), { change: { heat: -5 } }),
      ch(tx('Tell them to frown', 'Suruh mereka cemberut'), tx('The children love their angry class photo and show it to everyone. Their parents wanted a normal one.', 'Anak-anak suka sekali foto kelas yang cemberut itu dan memamerkannya. Orang tua mereka ingin foto yang biasa.'), { size: { fans: 1, haters: 1 } }),
      ch(tx('Take over the camera', 'Ambil alih kameranya'), tx('You photograph every class until the afternoon, and the photographer shares the pay with you.', 'Kamu memotret semua kelas sampai sore, dan fotografernya membagi bayarannya denganmu.'), { pay: 0.5, costSlots: 1 }),
    ],
  }),
  dated({
    id: 'school-night-class', title: tx('Back to School for Adults', 'Orang Dewasa Kembali Sekolah'), cast: tx('A pottery teacher, a friendly woman in an apron', 'Guru tembikar, seorang perempuan ramah bercelemek'), expression: 'Happy', stage: { place: 'library', body: 'feminine' },
    story: tx('It\'s the first day of school, and a pottery class for adults starts tonight. The teacher has one seat left and offers it to you.', 'Ini hari pertama sekolah, dan malam ini kelas tembikar untuk orang dewasa juga dimulai. Gurunya menawarimu kursi terakhir.'),
    choices: [
      ch(tx('Be her assistant', 'Jadi asistennya'), tx('You carry clay and wash tools until late, and she pays you for the evening.', 'Kamu mengangkat tanah liat dan mencuci peralatan sampai malam, dan dia membayarmu.'), { pay: 0.4, costSlots: 1 }),
      ch(tx('Join the class', 'Ikut kelasnya'), tx('You make a crooked bowl and don\'t think about work all evening.', 'Kamu membuat mangkuk miring dan semalaman tidak memikirkan pekerjaan.'), { pay: -0.3, change: { heat: -9 } }),
      ch(tx('Film the class', 'Rekam kelasnya'), tx('People enjoy the video, but a classmate is upset because their broken vase is in it.', 'Orang-orang suka videonya, tapi seorang teman sekelas kesal karena vasnya yang pecah ikut terekam.'), { size: { fans: 2, haters: 1 }, feedPost: tx('first day of school!! (pottery, i am an adult)', 'hari pertama sekolah!! (kelas tembikar, aku udah gede)') }),
    ],
  }),
];

const HARVEST: GameEvent[] = [
  dated({
    id: 'harvest-pumpkin', title: tx('The Giant Pumpkin Contest', 'Lomba Labu Raksasa'), cast: tx('A farmer next to a giant pumpkin', 'Petani di samping labu raksasa'), expression: 'Shocked', stage: { place: 'night-market', kind: 'person' },
    story: tx('You\'re a judge in the giant pumpkin contest at the harvest fair. A farmer offers you money to pick their pumpkin.', 'Kamu menjadi juri lomba labu raksasa di pekan raya panen. Seorang petani menawarimu uang supaya labunya menang.'),
    choices: [
      ch(tx('Take the money', 'Terima uangnya'), tx('Their pumpkin wins, and nobody asks any questions.', 'Labunya menang, dan tidak ada yang bertanya apa-apa.'), { pay: 1, rolled: { bad: { outcome: tx('Another farmer saw the money. You have to give it back, and the whole fair is angry.', 'Petani lain melihat uangnya. Kamu harus mengembalikannya, dan semua orang di pekan raya marah.'), size: { haters: 2 }, change: heat(7, 'Legal') } } }),
      ch(tx('Judge it fairly', 'Nilai dengan jujur'), tx('The heaviest pumpkin wins, and its proud owner tells everyone how fair you were.', 'Labu terberat menang, dan pemiliknya yang bangga bercerita ke semua orang bahwa kamu adil.'), { size: { fans: 1 } }),
      ch(tx('Expose the farmer', 'Bongkar ulah petaninya'), tx('The crowd cheers for you, but the farmer\'s big family won\'t forgive you.', 'Penonton bersorak untukmu, tapi keluarga besar petani itu tidak memaafkanmu.'), { size: { fans: 2, haters: 2 } }),
    ],
  }),
  dated({
    id: 'harvest-corn-stall', maxTier: 'Rising', title: tx('The Corn Stall', 'Lapak Jagung'), cast: tx('Your neighbor, a man with a basket of corn', 'Tetanggamu, seorang pria dengan sekeranjang jagung'), expression: 'Neutral', stage: { place: 'night-market', body: 'masculine' },
    story: tx('Your neighbor has a corn stall at the harvest fair, but he lost his voice and can\'t call to customers.', 'Tetanggamu membuka lapak jagung di pekan raya panen, tapi suaranya habis dan dia tidak bisa memanggil pembeli.'),
    choices: [
      ch(tx('Shout for him', 'Bantu berteriak'), tx('You shout about corn until it\'s all sold, and he shares the money with you.', 'Kamu berteriak menawarkan jagung sampai habis terjual, dan dia membagi uangnya denganmu.'), { pay: 0.7, costSlots: 1 }),
      ch(tx('Buy some corn', 'Beli jagungnya'), tx('You eat three pieces of corn by the lights and have a quiet evening.', 'Kamu makan tiga jagung di bawah lampu-lampu dan menikmati malam yang tenang.'), { pay: -0.2, change: { heat: -6 } }),
      ch(tx('Dance dressed as corn', 'Menari berkostum jagung'), tx('Children follow you around the fair. The stall next door says you stole its customers.', 'Anak-anak mengikutimu keliling pekan raya. Lapak sebelah bilang kamu merebut pembelinya.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'harvest-your-face', minTier: 'Influencer', title: tx('Your Face on a Pumpkin', 'Wajahmu di Labu'), cast: tx('The mayor and a proud artist beside a carved pumpkin', 'Wali kota dan seniman yang bangga di samping labu ukir'), expression: 'Shocked', stage: { place: 'public-park', count: 2 },
    story: tx('The harvest fair carved your face into its biggest pumpkin, but it doesn\'t look like you. The mayor asks what you think.', 'Pekan raya panen mengukir wajahmu di labu terbesarnya, tapi hasilnya tidak mirip. Wali kota bertanya pendapatmu.'),
    choices: [
      ch(tx('Say you love it', 'Bilang kamu suka'), tx('The artist is very happy and promises to carve you again next year.', 'Senimannya senang sekali dan berjanji mengukir wajahmu lagi tahun depan.'), { change: { heat: -5 } }),
      ch(tx('Take a pumpkin selfie', 'Selfie bersama labunya'), tx('The photo makes people laugh for days, and the artist feels mocked.', 'Fotonya membuat orang tertawa berhari-hari, dan senimannya merasa diejek.'), { size: { fans: 2, haters: 1 }, feedPost: tx('this is me apparently', 'ini aku katanya') }),
      ch(tx('Buy it for soup', 'Beli untuk dibuat sup'), tx('You buy the pumpkin, and everyone at the fair gets a free bowl of soup.', 'Kamu membeli labunya, dan semua orang di pekan raya mendapat semangkuk sup gratis.'), { pay: -0.7, size: { fans: 2 } }),
    ],
  }),
  dated({
    id: 'harvest-pie', title: tx('One Empty Chair', 'Satu Kursi Kosong'), cast: tx('A contest organizer with a tray of pies', 'Panitia lomba dengan senampan pai'), expression: 'Happy', stage: { place: 'night-market' },
    story: tx('The pie-eating contest at the harvest fair needs one more person. The organizer points at you.', 'Lomba makan pai di pekan raya panen kurang satu peserta. Panitianya menunjuk kamu.'),
    choices: [
      ch(tx('Buy just one pie', 'Beli satu pai saja'), tx('You eat one pie slowly at home, and it\'s the best part of your week.', 'Kamu makan satu pai pelan-pelan di rumah, dan itu bagian terbaik minggumu.'), { pay: -0.2, change: { heat: -6 } }),
      ch(tx('Eat the pies', 'Makan painya'), tx('You finish second with pie on your face, and the crowd chants your name.', 'Kamu juara dua dengan wajah penuh pai, dan penonton meneriakkan namamu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You feel sick after four pies and run off the stage. The next day, your stomach still hurts.', 'Kamu mual setelah empat pai dan lari dari panggung. Besoknya perutmu masih sakit.'), size: { haters: 1 }, change: heat(7, 'Burnout') } } }),
      ch(tx('Host the contest', 'Jadi pembawa acara'), tx('You talk through the whole contest, and the organizer pays you for it.', 'Kamu memandu lomba sampai selesai, dan panitianya membayarmu.'), { pay: 0.5, costSlots: 1 }),
    ],
  }),
  dated({
    id: 'harvest-jam', title: tx('The Jam Champion\'s Secret', 'Rahasia Juara Selai'), cast: tx('An old woman with a prize-winning jar of jam', 'Nenek dengan sebotol selai juara'), expression: 'Shocked', stage: { place: 'night-market', body: 'feminine' },
    story: tx('The same old woman wins the jam prize at every harvest fair. Today you see her pouring supermarket jam into her jars.', 'Nenek yang sama selalu menang lomba selai di pekan raya panen. Hari ini kamu melihatnya menuang selai supermarket ke botolnya.'),
    choices: [
      ch(tx('Keep her secret', 'Jaga rahasianya'), tx('She wins again and winks at you from the stage.', 'Dia menang lagi dan mengedipkan mata kepadamu dari panggung.'), { change: { heat: -4 } }),
      ch(tx('Tell the judges', 'Beri tahu juri'), tx('She loses the prize. Half the town thanks you, and the other half stops greeting you.', 'Dia batal menang. Separuh warga berterima kasih, dan separuhnya lagi tidak mau menyapamu.'), { size: { fans: 2, haters: 2 } }),
      ch(tx('Ask for a share', 'Minta bagian'), tx('She gives you half the prize money, and now you\'re part of it.', 'Dia memberimu separuh uang hadiahnya, dan sekarang kamu ikut terlibat.'), { pay: 0.8, change: heat(6, 'Legal') }),
    ],
  }),
  dated({
    id: 'harvest-tractor', title: tx('You Bought a Tractor', 'Kamu Membeli Traktor'), cast: tx('An auction organizer with a tractor key', 'Panitia lelang dengan kunci traktor'), expression: 'Shocked', stage: { place: 'night-market' },
    story: tx('You wave at a friend during the harvest fair\'s auction. The organizer thinks you\'re bidding, and now you\'ve bought an old tractor.', 'Kamu melambai ke teman saat lelang di pekan raya panen. Panitia mengira kamu menawar, dan sekarang kamu membeli traktor tua.'),
    choices: [
      ch(tx('Explain what happened', 'Jelaskan yang terjadi'), tx('You don\'t have to pay, but the auction starts again and the other buyers complain about you.', 'Kamu tidak perlu membayar, tapi lelangnya diulang dan pembeli lain mengeluhkanmu.'), { size: { haters: 1 }, change: { heat: -4 } }),
      ch(tx('Pay for the tractor', 'Bayar traktornya'), tx('You give children free rides at the fair, and their parents post pictures of you.', 'Kamu mengajak anak-anak naik traktor gratis di pekan raya, dan orang tua mereka memposting fotomu.'), { pay: -0.6, size: { fans: 2 } }),
      ch(tx('Sell it to someone', 'Jual ke orang lain'), tx('A farmer needs this exact tractor and pays you more than it cost.', 'Seorang petani butuh traktor seperti itu dan membelinya lebih mahal dari harga lelang.'), { pay: 0.8, costSlots: 1, rolled: { bad: { outcome: tx('The tractor won\'t start, so you have to sell it for less than it cost.', 'Traktornya tidak mau menyala, jadi kamu terpaksa menjualnya lebih murah dari harga lelang.'), pay: -0.4 } } }),
    ],
  }),
  dated({
    id: 'harvest-scarecrow', title: tx('Best Scarecrow', 'Orang-orangan Sawah Terbaik'), cast: tx('A fair organizer with a first-prize ribbon', 'Panitia pekan raya dengan pita juara satu'), expression: 'Shocked', stage: { place: 'public-park' },
    story: tx('You stand still for a minute at the harvest fair, and an organizer gives you first prize in the scarecrow contest.', 'Kamu berdiri diam sebentar di pekan raya panen, lalu panitia memberimu juara satu lomba orang-orangan sawah.'),
    choices: [
      ch(tx('Keep standing still', 'Tetap berdiri diam'), tx('You don\'t move for an hour, then say hello. Everyone screams, then laughs.', 'Kamu tidak bergerak selama sejam, lalu menyapa. Semua orang menjerit, lalu tertawa.'), { costSlots: 1, size: { fans: 2 }, rolled: { bad: { outcome: tx('A bird lands on your head, and you scream first. People think you tried to cheat.', 'Seekor burung hinggap di kepalamu, dan kamu yang menjerit duluan. Orang-orang mengira kamu mau curang.'), size: { fans: 1, haters: 2 } } } }),
      ch(tx('Take the prize money', 'Ambil uang hadiahnya'), tx('You leave with the money. The person who made the real scarecrow is upset.', 'Kamu pulang membawa uangnya. Pembuat orang-orangan sawah yang asli kesal.'), { pay: 0.5, size: { haters: 1 } }),
      ch(tx('Say you\'re a person', 'Bilang kamu manusia'), tx('The organizer apologizes many times and gives you a free apple.', 'Panitianya meminta maaf berkali-kali dan memberimu apel gratis.'), { change: { heat: -4 } }),
    ],
  }),
];

const HALLOWEEN: GameEvent[] = [
  dated({
    id: 'halloween-no-candy', title: tx('Out of Candy', 'Permennya Habis'), cast: tx('Three children in costumes at your door', 'Tiga anak berkostum di depan pintumu'), expression: 'Shocked', stage: { place: 'home' },
    story: tx('It\'s Halloween, and your candy is gone. Three more children are at your door with empty bags.', 'Ini malam Halloween, dan permenmu sudah habis. Tiga anak lagi datang ke pintumu dengan kantong kosong.'),
    choices: [
      ch(tx('Turn off the lights', 'Matikan lampu'), tx('You sit quietly in the dark until they leave. After that, nobody knocks all night.', 'Kamu duduk diam di kegelapan sampai mereka pergi. Setelah itu tidak ada yang mengetuk semalaman.'), { change: { heat: -5 } }),
      ch(tx('Buy more candy', 'Beli permen lagi'), tx('You come back with two big bags, and the children tell the whole street.', 'Kamu kembali dengan dua kantong besar, dan anak-anak itu bercerita ke semua tetangga.'), { pay: -0.4, size: { fans: 1 } }),
      ch(tx('Give them carrots', 'Beri mereka wortel'), tx('The parents thank you. The children tell their friends not to come to your door.', 'Orang tua mereka berterima kasih. Anak-anaknya menyuruh teman mereka tidak datang ke rumahmu.'), { size: { fans: 1, haters: 1 } }),
    ],
  }),
  dated({
    id: 'halloween-horse', maxTier: 'Rising', title: tx('Half a Horse for Halloween', 'Setengah Kuda untuk Halloween'), cast: tx('A costume shop owner with half a horse costume', 'Pemilik toko kostum dengan setengah kostum kuda'), expression: 'Shocked', stage: { place: 'thrift-shop' },
    story: tx('On Halloween, the costume shop has only the back half of a horse left. The owner will pay you to wear it around town.', 'Di hari Halloween, toko kostum cuma punya sisa bagian belakang kuda. Pemiliknya mau membayarmu untuk memakainya keliling kota.'),
    choices: [
      ch(tx('Wear it for money', 'Pakai demi bayaran'), tx('You get paid, but teenagers follow you all day making horse noises.', 'Kamu dibayar, tapi para remaja mengikutimu seharian sambil meringkik.'), { pay: 0.7, size: { haters: 1 } }),
      ch(tx('Find the front half', 'Cari bagian depannya'), tx('You find the person wearing the front half, and you win the costume contest together.', 'Kamu menemukan orang yang memakai bagian depannya, dan kalian menang lomba kostum bersama.'), { costSlots: 1, size: { fans: 2 }, feedPost: tx('looking for the front half of a horse. it\'s urgent', 'dicari bagian depan kuda. urgent ya') }),
      ch(tx('Go without a costume', 'Tidak pakai kostum'), tx('You walk home through the decorated streets, and nobody bothers you.', 'Kamu berjalan pulang melewati jalan yang penuh hiasan, dan tidak ada yang mengganggumu.'), { change: { heat: -4 } }),
    ],
  }),
  dated({
    id: 'halloween-haunted-house', minTier: 'Influencer', title: tx('The Last Ghost on Halloween', 'Hantu Terakhir di Malam Halloween'), cast: tx('A theme park manager with a ghost costume', 'Manajer taman hiburan dengan kostum hantu'), expression: 'Smug', stage: { place: 'hotel-lobby' },
    story: tx('A theme park wants you to be the last ghost in its haunted house on Halloween night. Every ticket is sold.', 'Sebuah taman hiburan ingin kamu menjadi hantu terakhir di rumah hantunya pada malam Halloween. Semua tiketnya sudah terjual.'),
    choices: [
      ch(tx('Be the ghost', 'Jadi hantunya'), tx('You scare people until midnight and get paid well, but your voice is gone.', 'Kamu menakuti orang sampai tengah malam dan dibayar mahal, tapi suaramu habis.'), { pay: 1.5, costSlots: 1, change: heat(5, 'Burnout') }),
      ch(tx('Film yourself inside', 'Rekam dirimu di dalam'), tx('You walk through every room without screaming, and people are impressed.', 'Kamu melewati semua ruangan tanpa menjerit, dan orang-orang kagum.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You hit an actor by accident because you were scared, and the park complains.', 'Kamu tidak sengaja memukul seorang aktor karena kaget, dan pihak taman hiburan protes.'), size: { fans: 1, haters: 2 }, change: heat(5, 'Legal') } } }),
      ch(tx('Refuse and stay home', 'Tolak dan tetap di rumah'), tx('You watch old cartoons under a blanket and sleep well.', 'Kamu menonton kartun lama di balik selimut dan tidur nyenyak.'), { change: { heat: -6 } }),
    ],
  }),
  dated({
    id: 'halloween-same-ghost', title: tx('The Other Ghost', 'Hantu yang Satu Lagi'), cast: tx('A stranger in the same ghost costume as you', 'Orang asing dengan kostum hantu yang sama denganmu'), expression: 'Shocked', stage: { place: 'rooftop', count: 1 },
    story: tx('At a Halloween party, a stranger is wearing the same ghost costume as you. Nobody can tell you apart.', 'Di pesta Halloween, seseorang yang tidak kamu kenal memakai kostum hantu yang sama denganmu. Tidak ada yang bisa membedakan kalian.'),
    choices: [
      ch(tx('Pretend to be them', 'Pura-pura jadi dia'), tx('The stranger pretends to be you too. Everyone is confused, and they talk about it the next day.', 'Dia juga pura-pura jadi kamu. Semua orang bingung, dan besoknya mereka membicarakannya.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The stranger is rude to everyone, and they all think it was you.', 'Orang itu kasar ke semua orang, dan mereka mengira itu kamu.'), size: { haters: 2 } } } }),
      ch(tx('Leave the party', 'Tinggalkan pestanya'), tx('You go home early. Everyone thinks you stayed until the end.', 'Kamu pulang lebih awal. Semua orang mengira kamu ada di sana sampai selesai.'), { change: { heat: -5 } }),
      ch(tx('Buy a silly hat', 'Beli topi konyol'), tx('You come back in a silly hat, and people want photos with you.', 'Kamu kembali memakai topi konyol, dan orang-orang ingin berfoto denganmu.'), { pay: -0.2, size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'halloween-mail', title: tx('Too Scary to Deliver', 'Terlalu Seram untuk Diantar'), cast: tx('A frightened mail carrier with a bag of letters', 'Pengantar surat yang ketakutan dengan sekantong surat'), expression: 'Neutral', stage: { place: 'city-street' },
    story: tx('Your neighbor\'s Halloween decorations are so scary that the mail carrier won\'t walk down your street.', 'Hiasan Halloween tetanggamu begitu seram sampai pengantar surat tidak berani lewat jalanmu.'),
    choices: [
      ch(tx('Deliver the mail yourself', 'Antarkan suratnya sendiri'), tx('You take the letters to every door, and your neighbors give you tips.', 'Kamu mengantar surat ke setiap pintu, dan para tetangga memberimu tip.'), { pay: 0.5, costSlots: 1 }),
      ch(tx('Hold their hand', 'Gandeng tangannya'), tx('You walk down the street together, and the mail carrier only screams once.', 'Kalian berjalan bersama, dan pengantar surat itu cuma menjerit sekali.'), { change: { heat: -5 } }),
      ch(tx('Film the decorations', 'Rekam hiasannya'), tx('Visitors come to see the scary house, and your other neighbors can\'t park.', 'Orang-orang datang melihat rumah seram itu, dan tetangga lain tidak dapat tempat parkir.'), { size: { fans: 2, haters: 1 }, feedPost: tx('my neighbor went all out for halloween. i\'m scared to go home', 'tetanggaku niat bgt hiasan halloweennya. aku takut pulang') }),
    ],
  }),
  dated({
    id: 'halloween-ghost-tour', title: tx('The Halloween Ghost Tour', 'Tur Hantu Halloween'), cast: tx('A tour guide with a lantern and a group of tourists', 'Pemandu wisata dengan lentera dan rombongan turis'), expression: 'Shocked', stage: { place: 'landmark' },
    story: tx('The guide of the Halloween ghost tour has a stomachache and must go home. They ask you to lead the tourists.', 'Pemandu tur hantu Halloween sakit perut dan harus pulang. Dia memintamu memandu para turis.'),
    choices: [
      ch(tx('Suggest a silent tour', 'Usulkan tur tanpa suara'), tx('Everyone walks through the dark town without a word, and you find it relaxing.', 'Semua orang berjalan di kota yang gelap tanpa bicara, dan kamu merasa tenang.'), { change: { heat: -5 } }),
      ch(tx('Invent ghost stories', 'Karang cerita hantu'), tx('The tourists believe every word, and your made-up ghost becomes famous in town.', 'Para turis percaya semuanya, dan hantu karanganmu jadi terkenal di kota.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You say a house is haunted, and the owner is trying to sell it. They threaten to sue you.', 'Kamu bilang sebuah rumah berhantu, padahal pemiliknya sedang menjualnya. Dia mengancam akan menuntutmu.'), size: { haters: 1 }, change: heat(7, 'Legal') } } }),
      ch(tx('Read the guide\'s notes', 'Baca catatan pemandunya'), tx('The tour is a little dull but correct, and the guide pays you.', 'Turnya agak membosankan tapi isinya benar, dan pemandunya membayarmu.'), { pay: 0.5, costSlots: 1 }),
    ],
  }),
];

const MEGA_SALE: GameEvent[] = [
  dated({
    id: 'mega-sale-last-tv', title: tx('The Last TV', 'TV Terakhir'), cast: tx('A stranger holding the other end of a TV box', 'Orang asing yang memegang ujung lain kardus TV'), expression: 'Shocked', stage: { place: 'electronics-store' },
    story: tx('It\'s Mega Sale Day, and you and a stranger both grab the last cheap TV. Neither of you lets go.', 'Ini Hari Diskon Besar. Kamu dan seorang pembeli lain sama-sama memegang TV murah terakhir, dan tidak ada yang mau melepasnya.'),
    choices: [
      ch(tx('Let them have it', 'Biarkan untuk mereka'), tx('The stranger thanks you, and you leave the crowded store.', 'Orang itu berterima kasih, dan kamu keluar dari toko yang penuh sesak.'), { change: { heat: -4 } }),
      ch(tx('Pull harder', 'Tarik lebih kuat'), tx('You win the TV, then sell it the same day for a lot more.', 'Kamu mendapatkan TV-nya, lalu menjualnya hari itu juga dengan harga jauh lebih mahal.'), { pay: 1, rolled: { bad: { outcome: tx('The TV falls and breaks. You have to pay for it while everyone watches.', 'TV-nya jatuh dan rusak. Kamu harus menggantinya sambil dilihat semua orang.'), pay: -0.6, size: { haters: 1 } } } }),
      ch(tx('Offer a dance battle', 'Ajak adu menari'), tx('You lose, so they get the TV, but the whole store cheers for both of you.', 'Kamu kalah dan dia mendapatkan TV-nya, tapi seisi toko bersorak untuk kalian berdua.'), { size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'mega-sale-line', maxTier: 'Rising', title: tx('Save My Place', 'Titip Antrean'), cast: tx('A tired man in a long line of people', 'Pria yang lelah di antrean panjang'), expression: 'Neutral', stage: { place: 'shopping-mall', body: 'masculine', count: 1 },
    story: tx('The Mega Sale Day line goes around the mall. The man in front will pay you to save his place while he sleeps.', 'Antrean Hari Diskon Besar mengelilingi mal. Pria di depanmu mau membayarmu untuk menjaga tempatnya selagi dia tidur.'),
    choices: [
      ch(tx('Save his place', 'Jaga tempatnya'), tx('He sleeps for hours on a bench, then comes back and pays you.', 'Dia tidur berjam-jam di bangku, lalu kembali dan membayarmu.'), { pay: 0.5, costSlots: 1 }),
      ch(tx('Sell his place', 'Jual tempatnya'), tx('A woman pays you more for his place. He wakes up and tells the whole line.', 'Seorang wanita membayar lebih mahal untuk tempatnya. Pria itu bangun dan mengadu ke semua orang di antrean.'), { pay: 1, size: { haters: 2 } }),
      ch(tx('Start a line party', 'Buat pesta di antrean'), tx('People share snacks and sing until the doors open, and they all remember you.', 'Orang-orang berbagi camilan dan bernyanyi sampai pintu dibuka, dan semuanya mengingatmu.'), { pay: -0.2, size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'mega-sale-host', minTier: 'Influencer', title: tx('Twelve Hours of Mega Sale', 'Dua Belas Jam Diskon Besar'), cast: tx('A department store boss with a long script', 'Bos toserba dengan naskah yang panjang'), expression: 'Shocked', stage: { place: 'shopping-mall' },
    story: tx('A big store wants you to sell things live for twelve hours on Mega Sale Day, without a break.', 'Sebuah toko besar ingin kamu berjualan live selama dua belas jam di Hari Diskon Besar, tanpa istirahat.'),
    choices: [
      ch(tx('Do all twelve hours', 'Ambil dua belas jam'), tx('You sell almost everything in the store, and the next day you can\'t speak.', 'Kamu menjual hampir semua isi toko, dan besoknya suaramu hilang.'), { pay: 2, costSlots: 1, change: heat(10, 'Burnout') }),
      ch(tx('Agree to one hour', 'Ambil satu jam saja'), tx('You work for an hour, get paid and go home with a new blanket.', 'Kamu bekerja satu jam, dibayar, lalu pulang membawa selimut baru.'), { pay: 0.6 }),
      ch(tx('Tell viewers to save', 'Suruh penonton menabung'), tx('Viewers love your honesty. The store ends the show and tells other brands about you.', 'Penonton suka kejujuranmu. Tokonya menghentikan acara dan menceritakan ulahmu ke brand lain.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'mega-sale-fake-discount', title: tx('The Fake Discount', 'Diskon Palsu'), cast: tx('A nervous cashier with a price gun', 'Kasir yang gugup dengan alat label harga'), expression: 'Shocked', stage: { place: 'boutique' },
    story: tx('On Mega Sale Day, a cashier tells you quietly that the store raised every price yesterday. The discounts are fake.', 'Di Hari Diskon Besar, seorang kasir berbisik bahwa tokonya menaikkan semua harga kemarin. Diskonnya palsu.'),
    choices: [
      ch(tx('Expose the store', 'Bongkar tokonya'), tx('Shoppers return everything and thank you. The store sends you a letter from its lawyer.', 'Pembeli mengembalikan barangnya dan berterima kasih. Tokonya mengirimimu surat dari pengacara.'), { size: { fans: 2 }, change: heat(7, 'Legal'), feedPost: tx('check the old price before you buy anything today. please', 'cek harga lamanya dulu ya sebelum beli apa-apa hari ini. plis') }),
      ch(tx('Warn people quietly', 'Peringatkan pelan-pelan'), tx('You warn a few shoppers on your way out, and they put their things back.', 'Kamu memperingatkan beberapa pembeli sambil keluar, dan mereka mengembalikan barangnya ke rak.'), { change: { heat: -4 } }),
      ch(tx('Ask for some money', 'Minta uang tutup mulut'), tx('The store pays you to stay quiet, but the cashier is disappointed and tells their friends.', 'Tokonya membayarmu supaya diam, tapi kasirnya kecewa dan bercerita ke teman-temannya.'), { pay: 1, size: { haters: 2 } }),
    ],
  }),
  dated({
    id: 'mega-sale-wallet', title: tx('Hold My Wallet', 'Titip Dompet'), cast: tx('A friend with a full shopping cart', 'Teman dengan troli belanja penuh'), expression: 'Smug', stage: { place: 'shopping-mall' },
    story: tx('Your friend asked you to keep their wallet on Mega Sale Day so they can\'t shop. An hour later, they want it back.', 'Temanmu menitipkan dompetnya di Hari Diskon Besar supaya tidak belanja. Sejam kemudian, dia memintanya kembali.'),
    choices: [
      ch(tx('Give it back', 'Kembalikan dompetnya'), tx('Your friend spends everything, and gives you a coat that doesn\'t fit them. You sell it.', 'Temanmu menghabiskan semua uangnya, lalu memberimu mantel yang tidak muat. Kamu menjualnya.'), { pay: 0.3 }),
      ch(tx('Film them begging', 'Rekam dia memohon'), tx('Everyone knows somebody like this, so they share it. Your friend is embarrassed.', 'Semua orang punya teman seperti ini, jadi videonya dibagikan ke mana-mana. Temanmu malu.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Refuse and get lunch', 'Tolak, ajak makan siang'), tx('You take your friend to lunch instead, and by dessert they\'ve forgotten the sale.', 'Kamu mengajak temanmu makan siang, dan sebelum makanan penutup dia sudah lupa soal diskon.'), { pay: -0.2, change: { heat: -6 } }),
    ],
  }),
  dated({
    id: 'mega-sale-umbrellas', title: tx('Forty Umbrellas', 'Empat Puluh Payung'), cast: tx('A courier with a pile of umbrellas', 'Kurir dengan setumpuk payung'), expression: 'Shocked', stage: { place: 'home', count: 1 },
    story: tx('You wanted four cheap umbrellas on Mega Sale Day, but you typed forty. The courier wants to know where to put them.', 'Kamu mau membeli empat payung murah di Hari Diskon Besar, tapi kamu mengetik empat puluh. Kurirnya bertanya mau ditaruh di mana.'),
    choices: [
      ch(tx('Send them back', 'Kirim kembali'), tx('The courier sighs and carries them all out again. You close the door and relax.', 'Kurirnya menghela napas dan membawa semuanya keluar lagi. Kamu menutup pintu dan bersantai.'), { change: { heat: -3 } }),
      ch(tx('Sell them outside', 'Jual di luar'), tx('It rains all afternoon, and you sell every umbrella.', 'Hujan turun sepanjang sore, dan semua payungmu terjual.'), { pay: 0.7, costSlots: 1, rolled: { bad: { outcome: tx('The sun shines all day, and you sell only one umbrella.', 'Matahari bersinar seharian, dan cuma satu payung yang terjual.'), pay: -0.3 } } }),
      ch(tx('Give them away', 'Bagikan gratis'), tx('Your neighbors each take one, and they tell people that you gave them away.', 'Tetanggamu masing-masing mengambil satu dan bercerita ke orang-orang bahwa kamu membagikannya.'), { pay: -0.5, size: { fans: 1 }, feedPost: tx('does anyone need an umbrella. i have forty', 'ada yg butuh payung ga? aku punya empat puluh') }),
    ],
  }),
];

const GIFT_SEASON: GameEvent[] = [
  dated({
    id: 'gift-season-candle', title: tx('You\'ve Seen This Gift Before', 'Kado yang Kamu Kenal'), cast: tx('A smiling friend with a wrapped gift', 'Teman yang tersenyum dengan kado'), expression: 'Shocked', stage: { place: 'cafe' },
    story: tx('A friend gives you a candle for Gift Season. It\'s the same candle you gave them last year.', 'Temanmu memberimu lilin di Musim Kado. Itu lilin yang kamu berikan kepadanya tahun lalu.'),
    choices: [
      ch(tx('Thank them warmly', 'Berterima kasih dengan tulus'), tx('You say it smells lovely. Your friend is happy, and you light it that night.', 'Kamu bilang wanginya enak. Temanmu senang, dan malamnya kamu menyalakan lilin itu.'), { change: { heat: -5 } }),
      ch(tx('Post the story', 'Posting ceritanya'), tx('Hundreds of people admit they did the same. Your friend sees it and is hurt.', 'Ratusan orang mengaku pernah melakukan hal yang sama. Temanmu melihatnya dan sakit hati.'), { size: { fans: 2, haters: 1 }, feedPost: tx('my friend just gave me the candle i gave them last year', 'temenku ngasih kado lilin yg aku kasih ke dia taun lalu') }),
      ch(tx('Sell the candle', 'Jual lilinnya'), tx('It turns out the candle is rare now, and someone pays well for it.', 'Ternyata lilin itu sekarang langka, dan ada yang membelinya dengan harga bagus.'), { pay: 0.4 }),
    ],
  }),
  dated({
    id: 'gift-season-wrapping', maxTier: 'Rising', title: tx('The Gift-Wrapping Counter', 'Meja Bungkus Kado'), cast: tx('A shop supervisor with rolls of wrapping paper', 'Pengawas toko dengan gulungan kertas kado'), expression: 'Neutral', stage: { place: 'shopping-mall' },
    story: tx('The gift-wrapping counter at the mall is very busy in Gift Season. The supervisor asks if you can wrap a box.', 'Meja bungkus kado di mal ramai sekali di Musim Kado. Pengawasnya bertanya apakah kamu bisa membungkus kotak.'),
    choices: [
      ch(tx('Buy some paper', 'Beli kertas kado'), tx('You buy paper and wrap your own gifts at home with music on.', 'Kamu membeli kertas dan membungkus kadomu sendiri di rumah sambil mendengarkan musik.'), { pay: -0.1, change: { heat: -5 } }),
      ch(tx('Wrap gifts all day', 'Bungkus kado seharian'), tx('You wrap about a hundred boxes and get paid, but your hands hurt.', 'Kamu membungkus sekitar seratus kotak dan dibayar, tapi tanganmu pegal.'), { pay: 0.9, costSlots: 1, change: heat(3, 'Burnout') }),
      ch(tx('Race the other wrapper', 'Lomba membungkus kado'), tx('A crowd gathers to watch you two. One customer goes home with their glove wrapped inside.', 'Orang-orang berkumpul menonton kalian berdua. Sarung tangan seorang pembeli ikut terbungkus.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'gift-season-doll', minTier: 'Influencer', title: tx('The Doll Everyone Wants', 'Boneka yang Dicari Semua Orang'), cast: tx('A desperate parent in a toy store', 'Orang tua yang panik di toko mainan'), expression: 'Shocked', stage: { place: 'shopping-mall', kind: 'person', count: 1 },
    story: tx('A doll of you is the most wanted present of Gift Season, and it\'s sold out. A parent begs you for one.', 'Boneka dirimu jadi kado paling dicari di Musim Kado, dan sudah habis. Ada orang tua yang memohon satu kepadamu.'),
    choices: [
      ch(tx('Give them yours', 'Berikan punyamu'), tx('You pay a courier to bring your own doll, and the parent thanks you on Flaunt.', 'Kamu membayar kurir untuk mengantarkan bonekamu sendiri, dan orang tua itu berterima kasih di Flaunt.'), { pay: -0.3, size: { fans: 1 } }),
      ch(tx('Order more dolls', 'Pesan boneka lagi'), tx('You and the factory work day and night, and every doll is sold.', 'Kamu dan pabriknya bekerja siang malam, dan semua bonekanya terjual.'), { pay: 1.5, costSlots: 1, change: heat(6, 'Burnout') }),
      ch(tx('Auction the last one', 'Lelang yang terakhir'), tx('A rich collector wins it. The parent leaves with nothing and tells the news.', 'Seorang kolektor kaya memenangkannya. Orang tua itu pulang dengan tangan kosong dan mengadu ke media.'), { pay: 1.2, size: { haters: 2 } }),
    ],
  }),
  dated({
    id: 'gift-season-no-name', title: tx('A Gift With No Name', 'Kado Tanpa Nama'), cast: tx('Your neighbor, a curious woman with a big box', 'Tetanggamu, wanita yang penasaran dengan kotak besar'), expression: 'Shocked', stage: { place: 'home', body: 'feminine' },
    story: tx('It\'s Gift Season, and your neighbor found a big box outside your door. It doesn\'t say who sent it.', 'Ini Musim Kado, dan tetanggamu menemukan kotak besar di depan pintumu. Tidak ada nama pengirimnya.'),
    choices: [
      ch(tx('Film yourself opening it', 'Rekam saat membukanya'), tx('It\'s a handmade blanket with your name on it, and everyone wants one.', 'Isinya selimut buatan tangan dengan namamu, dan semua orang ingin punya juga.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Glitter explodes all over your room. You pay a cleaner, and people call it staged.', 'Glitter meledak ke seluruh kamarmu. Kamu membayar tukang bersih-bersih, dan orang-orang menyebutnya settingan.'), pay: -0.5, size: { haters: 1 } } } }),
      ch(tx('Find the sender', 'Cari pengirimnya'), tx('A shy neighbor sent it to thank you for being quiet. You have tea together.', 'Ternyata dari tetangga yang pemalu, sebagai terima kasih karena kamu tidak berisik. Kalian minum teh bersama.'), { change: { heat: -6 } }),
      ch(tx('Sell it unopened', 'Jual tanpa dibuka'), tx('A stranger buys the mystery box. The person who made the gift finds out and is hurt.', 'Seseorang membeli kotak misterius itu. Pembuat kadonya tahu dan sakit hati.'), { pay: 0.6, size: { haters: 1 } }),
    ],
  }),
  dated({
    id: 'gift-season-sweaters', title: tx('Matching Sweaters', 'Sweater Kembar'), cast: tx('Your mom with a pile of matching sweaters', 'Ibumu dengan setumpuk sweater kembar'), expression: 'Upset', stage: { place: 'home', body: 'feminine' },
    story: tx('Your mom made itchy matching sweaters for the family\'s Gift Season photo. She wants you to wear yours all day.', 'Ibumu merajut sweater kembar yang gatal untuk foto keluarga Musim Kado. Dia ingin kamu memakainya seharian.'),
    choices: [
      ch(tx('Wear it all day', 'Pakai seharian'), tx('Your skin itches, but you have a nice day with your family.', 'Badanmu gatal, tapi harimu bersama keluarga menyenangkan.'), { costSlots: 1, change: { heat: -9 } }),
      ch(tx('Post the family photo', 'Posting foto keluarganya'), tx('People love the photo. Your cousin hates how they look in it and wants it gone.', 'Orang-orang suka fotonya. Sepupumu tidak suka hasil fotonya dan minta dihapus.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Sell sweaters with her', 'Jual sweater bersamanya'), tx('Your mom knits, you sell, and she takes the bigger half of the money.', 'Ibumu merajut, kamu menjual, dan dia mengambil bagian uang yang lebih besar.'), { pay: 0.6, costSlots: 1 }),
    ],
  }),
  dated({
    id: 'gift-season-brian', title: tx('You Forgot Brian\'s Gift', 'Kamu Lupa Kado Brian'), cast: tx('Your best friend, Brian, with a handmade gift', 'Sahabatmu, Brian, dengan kado buatan sendiri'), expression: 'Shocked', stage: { place: 'cafe' },
    story: tx('Brian made you a lamp by hand for Gift Season. You forgot to get him anything.', 'Brian membuatkanmu lampu dengan tangannya sendiri untuk Musim Kado. Kamu lupa menyiapkan kado untuknya.'),
    choices: [
      ch(tx('Admit you forgot', 'Akui kamu lupa'), tx('Brian laughs and says you can pay for the coffee.', 'Brian tertawa dan bilang kamu cukup membayar kopinya.'), { pay: -0.1, change: { heat: -5 } }),
      ch(tx('Run to a shop', 'Lari ke toko'), tx('You come back with an expensive hat. Brian loves it and shows it to everyone.', 'Kamu kembali membawa topi mahal. Brian suka sekali dan memamerkannya ke semua orang.'), { pay: -0.6, size: { fans: 1 } }),
      ch(tx('Help him sell lamps', 'Bantu dia menjual lampu'), tx('You spend the day selling his lamps together, and he shares the money with you.', 'Kalian seharian menjual lampu buatannya, dan dia membagi uangnya denganmu.'), { pay: 0.5, costSlots: 1 }),
    ],
  }),
];

const NEW_YEARS_EVE: GameEvent[] = [
  dated({
    id: 'new-years-eve-clock', title: tx('The Clock Stopped', 'Jamnya Berhenti'), cast: tx('A worried clock repairman and a crowd', 'Tukang jam yang cemas dan kerumunan orang'), expression: 'Shocked', stage: { place: 'landmark', kind: 'person', body: 'masculine' },
    story: tx('It\'s New Year\'s Eve, and the big clock downtown has stopped. The crowd doesn\'t know when to start counting.', 'Ini Malam Tahun Baru, dan jam besar di pusat kota berhenti. Orang-orang tidak tahu kapan harus mulai menghitung mundur.'),
    choices: [
      ch(tx('Watch from far away', 'Lihat dari jauh'), tx('You sit on a quiet bench, and the fireworks tell you when it\'s midnight.', 'Kamu duduk di bangku yang sepi, dan kembang api memberitahumu saat tengah malam tiba.'), { change: { heat: -5 } }),
      ch(tx('Lead the countdown', 'Pimpin hitung mundur'), tx('You count down by your phone, and the whole square shouts with you.', 'Kamu menghitung mundur dengan jam di ponselmu, dan semua orang di alun-alun ikut berteriak.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You start four minutes early. Everyone has to do it again, and some of them boo.', 'Kamu mulai empat menit terlalu cepat. Semua orang harus mengulang, dan sebagian mencemoohmu.'), size: { fans: 1, haters: 2 } } } }),
      ch(tx('Help fix the clock', 'Bantu perbaiki jamnya'), tx('You hold the flashlight for the repairman. The clock works at 11:58, and he pays you.', 'Kamu memegang senter untuk tukangnya. Jamnya menyala lagi pukul 11.58, dan dia membayarmu.'), { pay: 0.5, costSlots: 1 }),
    ],
  }),
  dated({
    id: 'new-years-eve-street', maxTier: 'Rising', title: tx('The Neighbors\' New Year\'s Eve', 'Malam Tahun Baru Bersama Tetangga'), cast: tx('Two neighbors with a broken speaker', 'Dua tetangga dengan speaker yang rusak'), expression: 'Happy', stage: { place: 'city-street', kind: 'person', count: 2 },
    story: tx('Your neighbors are having New Year\'s Eve dinner in the street, but their speaker broke. They ask you to sing instead.', 'Para tetangga makan malam bersama di jalan pada Malam Tahun Baru, tapi speaker mereka rusak. Mereka memintamu bernyanyi.'),
    choices: [
      ch(tx('Sing until midnight', 'Nyanyi sampai tengah malam'), tx('You only know four songs, but all the neighbors sing them with you again and again.', 'Kamu cuma hafal empat lagu, tapi semua tetangga ikut menyanyikannya berulang-ulang.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You forget the words in every song, and a window opens so someone can tell you to stop.', 'Kamu lupa lirik di setiap lagu, dan seseorang membuka jendela untuk menyuruhmu berhenti.'), size: { haters: 1 }, change: heat(4, 'Burnout') } } }),
      ch(tx('Repair the speaker', 'Perbaiki speakernya'), tx('It takes you until eleven, and the neighbors collect some money to thank you.', 'Kamu baru selesai jam sebelas, dan para tetangga mengumpulkan uang sebagai tanda terima kasih.'), { pay: 0.5, costSlots: 1 }),
      ch(tx('Bring food instead', 'Bawa makanan saja'), tx('You bring a big pot of noodles, and everyone eats and talks without music.', 'Kamu membawa sepanci besar mi, dan semua orang makan sambil mengobrol tanpa musik.'), { pay: -0.2, change: { heat: -7 } }),
    ],
  }),
  dated({
    id: 'new-years-eve-live-tv', minTier: 'Influencer', title: tx('Ten Minutes of Live TV', 'Sepuluh Menit Siaran Langsung'), cast: tx('A panicking TV presenter with a microphone', 'Presenter TV yang panik dengan mikrofon'), expression: 'Shocked', stage: { place: 'rooftop' },
    story: tx('You\'re a guest on a New Year\'s Eve TV show when the band goes missing. The presenter asks you to fill ten minutes.', 'Kamu jadi tamu di acara TV Malam Tahun Baru saat band-nya menghilang. Presenternya memintamu mengisi sepuluh menit.'),
    choices: [
      ch(tx('Tell jokes', 'Ceritakan lelucon'), tx('The whole country laughs with you, and nobody misses the band.', 'Seluruh negeri tertawa bersamamu, dan tidak ada yang mencari band-nya.'), { size: { fans: 3 }, change: heat(4, 'Burnout'), rolled: { bad: { outcome: tx('Nobody laughs for ten minutes, and the whole country watches it happen.', 'Selama sepuluh menit tidak ada yang tertawa, dan seluruh negeri menontonnya.'), size: { haters: 2 }, change: heat(7, 'Burnout') } } }),
      ch(tx('Ask for silence', 'Ajak semua hening'), tx('You ask the whole country to sit quietly for ten minutes, and many people do.', 'Kamu mengajak seluruh negeri duduk tenang selama sepuluh menit, dan banyak yang mengikutinya.'), { change: { heat: -7 } }),
      ch(tx('Ask for more money', 'Minta bayaran tambahan'), tx('They pay you, but your microphone was on and everyone heard you ask.', 'Mereka membayarmu, tapi mikrofonmu menyala dan semua orang mendengar permintaanmu.'), { pay: 1.5, size: { haters: 2 } }),
    ],
  }),
  dated({
    id: 'new-years-eve-taxi', title: tx('Midnight in a Taxi', 'Tengah Malam di Taksi'), cast: tx('A cheerful taxi driver, a man in a party hat', 'Sopir taksi yang ceria, pria bertopi pesta'), expression: 'Upset', stage: { place: 'city-street', body: 'masculine' },
    story: tx('It\'s ten minutes to midnight on New Year\'s Eve, and your taxi is stuck in traffic. The driver puts on a party hat.', 'Ini Malam Tahun Baru, sepuluh menit sebelum tengah malam, dan taksimu terjebak macet. Sopirnya memakai topi pesta.'),
    choices: [
      ch(tx('Celebrate with the driver', 'Rayakan bersama sopirnya'), tx('You share his peanuts and count down together. It\'s a nice way to end the year.', 'Kalian makan kacang dan menghitung mundur bersama. Akhir tahunmu terasa menyenangkan.'), { change: { heat: -6 } }),
      ch(tx('Start a street party', 'Buat pesta di jalan'), tx('People get out of their cars and dance. The traffic gets worse, and some drivers are furious.', 'Orang-orang keluar dari mobil dan menari. Macetnya makin parah, dan beberapa sopir marah besar.'), { size: { fans: 2, haters: 2 } }),
      ch(tx('Pay and run', 'Bayar lalu lari'), tx('You reach your friends one minute before midnight, and they cheer when they see you.', 'Kamu sampai ke teman-temanmu semenit sebelum tengah malam, dan mereka bersorak melihatmu.'), { pay: -0.3, size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'new-years-eve-bonfire', title: tx('Burn Your Worst Mistake', 'Bakar Kesalahan Terburukmu'), cast: tx('A woman handing out paper by a bonfire', 'Wanita yang membagikan kertas di dekat api unggun'), expression: 'Neutral', stage: { place: 'camping', body: 'feminine' },
    story: tx('At a New Year\'s Eve bonfire, a woman asks everyone to write down their worst mistake of the year and burn it.', 'Di acara api unggun Malam Tahun Baru, seorang wanita meminta semua orang menulis kesalahan terburuk mereka tahun ini, lalu membakarnya.'),
    choices: [
      ch(tx('Burn it quietly', 'Bakar diam-diam'), tx('You watch the paper burn and feel lighter.', 'Kamu melihat kertasnya terbakar dan hatimu terasa lebih ringan.'), { change: { heat: -7 } }),
      ch(tx('Read it out loud', 'Bacakan dengan lantang'), tx('People respect you for being honest. One of them was part of the mistake and is still angry.', 'Orang-orang menghargai kejujuranmu. Salah satu dari mereka terlibat di kesalahan itu dan masih marah.'), { size: { fans: 2, haters: 1 }, feedPost: tx('burned my worst mistake of the year tonight. bye', 'malam ini aku bakar kesalahan terburukku taun ini. dadah') }),
      ch(tx('Sell hot chocolate', 'Jual cokelat panas'), tx('Everyone is cold after burning their mistakes, and you sell every cup.', 'Setelah membakar kesalahan mereka, semua orang kedinginan, dan semua gelasmu terjual.'), { pay: 0.5, costSlots: 1 }),
    ],
  }),
  dated({
    id: 'new-years-eve-fireworks', title: tx('The Box With No Label', 'Kotak Tanpa Label'), cast: tx('A fireworks seller, a man with one last box', 'Penjual kembang api, pria dengan satu kotak terakhir'), expression: 'Smug', stage: { place: 'waterfront', body: 'masculine' },
    story: tx('On New Year\'s Eve, a fireworks seller offers you his last box. It has no label, and he doesn\'t know what\'s inside.', 'Di Malam Tahun Baru, seorang penjual kembang api menawarimu kotak terakhirnya. Tidak ada labelnya, dan dia tidak tahu isinya.'),
    choices: [
      ch(tx('Buy sparklers instead', 'Beli kembang api tangan'), tx('You write your name in the air with light until they all burn out.', 'Kamu menulis namamu di udara dengan cahaya sampai semuanya padam.'), { pay: -0.1, change: { heat: -6 } }),
      ch(tx('Buy it anyway', 'Tetap beli'), tx('He lights it for you. It\'s the biggest firework of the night, and people ask who bought it.', 'Dia menyalakannya untukmu. Ternyata itu kembang api terbesar malam ini, dan orang-orang bertanya siapa pembelinya.'), { pay: -0.3, size: { fans: 2 }, rolled: { bad: { outcome: tx('It flies sideways and burns a food stall\'s roof. Nobody is hurt, but you share the bill.', 'Kembang apinya terbang miring dan membakar atap warung. Tidak ada yang terluka, tapi kamu ikut mengganti rugi.'), pay: -0.8, size: { haters: 1 }, change: heat(6, 'Legal') } } }),
      ch(tx('Help him sell it', 'Bantu dia menjualnya'), tx('You call it a surprise box, a couple buys it, and he shares the money.', 'Kamu menyebutnya kotak kejutan, sepasang kekasih membelinya, dan dia membagi uangnya.'), { pay: 0.4 }),
    ],
  }),
];

/** Pool (config/calendarConfig.ts) → its cards. */
export const COLD_HOLIDAYS: Record<string, GameEvent[]> = {
  school: SCHOOL, harvest: HARVEST, halloween: HALLOWEEN, 'mega-sale': MEGA_SALE, 'gift-season': GIFT_SEASON, 'new-years-eve': NEW_YEARS_EVE,
};
