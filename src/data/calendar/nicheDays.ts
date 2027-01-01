// ─────────────────────────────────────────────────────────────
// EACH NICHE'S BIG DAY (ADR-118): one card a year, five years.
//
//   fashion-week     Fashion   (year one plays 'spring-fashion-week' in eventLibrary.ts)
//   game-expo        Gaming
//   food-festival    Travel    (food and travel)
//   comedy-festival  Comedy
//   resolution-week  Sport     (from year two)
//   marathon         Sport     (year one only)
//
// In each pool: two cards for small creators (maxTier Rising), two for
// famous ones (minTier Influencer), and the rest for everybody.
// Money is `pay`, in days of income. The dates: config/calendarConfig.ts.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import type { GameEvent } from '../events';
import { ch, dated, heat } from './kit';

const FASHION_WEEK: GameEvent[] = [
  dated({
    id: 'fashion-week-zipper', niche: 'Fashion', title: tx('A Zipper Breaks at Fashion Week', 'Ritsleting Rusak di Pekan Mode'), cast: tx('A model holding a dress closed', 'Model yang memegangi gaunnya'), expression: 'Shocked', stage: { place: 'city-street' },
    story: tx('Outside a fashion week show, a model with a broken zipper asks you for help. The show starts in ten minutes.', 'Di luar gedung Pekan Mode, seorang model meminta bantuanmu karena ritsleting gaunnya rusak. Acaranya mulai sepuluh menit lagi.'),
    choices: [
      ch(tx('Buy safety pins', 'Beli peniti'), tx('The pins hold, and the model mentions you in an interview after the show.', 'Penitinya kuat, dan model itu menyebut namamu saat diwawancara setelah acara.'), { size: { fans: 1 }, pay: -0.3 }),
      ch(tx('Sew the dress closed', 'Jahit gaunnya'), tx('The dress stays closed for the whole show, and the designer thanks you on stage.', 'Gaunnya aman sampai acara selesai, dan desainernya berterima kasih kepadamu di atas panggung.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The dress tears on the runway, and the designer tells everyone you sewed it.', 'Gaunnya robek di runway, dan desainernya memberi tahu semua orang bahwa kamu yang menjahitnya.'), size: { fans: -1, haters: 1 } } } }),
      ch(tx('Film the panic', 'Rekam kepanikannya'), tx('Many people watch it, but the model is upset and their friends are angry with you.', 'Banyak yang menonton, tapi modelnya sakit hati dan teman-temannya marah kepadamu.'), { size: { fans: 2, haters: 2 } }),
    ],
  }),
  dated({
    id: 'fashion-week-groceries', niche: 'Fashion', title: tx('Fashion Week\'s New Star', 'Bintang Baru Pekan Mode'), cast: tx('An old woman with a bag of groceries', 'Seorang nenek dengan tas belanjaan'), expression: 'Delighted', stage: { place: 'city-street' },
    story: tx('Photographers at fashion week think an old woman carrying groceries is a model, and she doesn\'t know what to do.', 'Para fotografer di Pekan Mode mengira seorang nenek yang membawa belanjaan adalah model, dan dia kebingungan.'),
    choices: [
      ch(tx('Walk her home', 'Antar dia pulang'), tx('You carry her bag home and miss the shows. She makes you soup.', 'Kamu membawakan tasnya sampai rumah dan ketinggalan acaranya. Dia membuatkanmu sup.'), { change: { heat: -5 } }),
      ch(tx('Pose beside her', 'Bergaya di sampingnya'), tx('The photo of you two is everywhere, but some people say you used her for attention.', 'Foto kalian berdua tersebar di mana-mana, tapi ada yang bilang kamu memanfaatkannya.'), { size: { fans: 2, haters: 1 }, feedPost: tx('best dressed at fashion week and she was just buying onions', 'yang paling keren di pekan mode malah nenek yang habis beli bawang') }),
      ch(tx('Ask about her coat', 'Tanya soal mantelnya'), tx('She made the coat herself forty years ago, and your followers love the story.', 'Mantel itu dia jahit sendiri empat puluh tahun lalu, dan followers-mu suka ceritanya.'), { size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'fashion-week-big-hat', niche: 'Fashion', maxTier: 'Rising', title: tx('A Hat Blocks Fashion Week', 'Terhalang Topi di Pekan Mode'), cast: tx('A man in an enormous hat', 'Seorang pria bertopi raksasa'), expression: 'Upset', stage: { place: 'museum' },
    story: tx('You have a standing ticket for a fashion week show, but the man in front of you is wearing an enormous hat.', 'Kamu punya tiket berdiri untuk acara Pekan Mode, tapi pria di depanmu memakai topi raksasa.'),
    choices: [
      ch(tx('Review the hat', 'Ulas topinya'), tx('You can\'t see the clothes, so you review only the hat. He likes it and shares it.', 'Kamu tidak bisa melihat bajunya, jadi kamu hanya mengulas topinya. Dia suka dan membagikannya.'), { size: { fans: 1 }, feedPost: tx('my full fashion week review: it was a hat', 'review lengkap pekan mode dari aku: isinya topi') }),
      ch(tx('Enjoy the music', 'Nikmati musiknya saja'), tx('You see no clothes at all, but you go home relaxed.', 'Kamu tidak melihat satu baju pun, tapi kamu pulang dengan santai.'), { change: { heat: -5 } }),
      ch(tx('Ask him to move', 'Minta dia bergeser'), tx('He moves and you get good photos of the clothes, but he complains about you to everyone.', 'Dia bergeser dan kamu dapat foto baju yang bagus, tapi dia mengeluhkanmu ke semua orang.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'fashion-week-ironing', niche: 'Fashion', maxTier: 'Rising', title: tx('Fashion Week Needs Helpers', 'Pekan Mode Butuh Bantuan'), cast: tx('A stage manager with an iron', 'Manajer panggung dengan setrika'), expression: 'Happy', stage: { place: 'boutique' },
    story: tx('A stage manager at fashion week offers you paid work backstage today, ironing eighty shirts.', 'Manajer panggung Pekan Mode menawarimu kerja di belakang panggung hari ini: menyetrika delapan puluh kemeja.'),
    choices: [
      ch(tx('Iron the shirts', 'Setrika kemejanya'), tx('You iron all eighty and get paid, but you only hear the show through a curtain.', 'Kamu menyetrika semuanya dan dibayar, tapi kamu cuma mendengar acaranya dari balik tirai.'), { pay: 1.2, costSlots: 1 }),
      ch(tx('Film the secret clothes', 'Rekam baju rahasianya'), tx('You show the clothes before the show starts. People love it, but the designer threatens to sue.', 'Kamu memperlihatkan bajunya sebelum acara mulai. Orang-orang suka, tapi desainernya mengancam akan menuntut.'), { change: heat(7, 'Legal'), size: { fans: 2 } }),
      ch(tx('Say no', 'Tolak'), tx('You watch the guests arrive from a bench, and nobody asks you to iron anything.', 'Kamu duduk di bangku melihat para tamu datang, dan tidak ada yang menyuruhmu menyetrika.'), { change: { heat: -4 } }),
    ],
  }),
  dated({
    id: 'fashion-week-two-shows', niche: 'Fashion', minTier: 'Influencer', title: tx('Two Shows at Fashion Week', 'Dua Acara di Pekan Mode'), cast: tx('Two designers with front-row invitations', 'Dua desainer dengan undangan barisan depan'), expression: 'Shocked', stage: { place: 'hotel-lobby' },
    story: tx('Two designers want you in the front row at fashion week, one famous and one new. Their shows start at the same time.', 'Dua desainer ingin kamu duduk di barisan depan Pekan Mode, satu terkenal dan satu baru. Acara mereka mulai bersamaan.'),
    choices: [
      ch(tx('Choose the famous one', 'Pilih yang terkenal'), tx('You\'re paid to sit there, but people think you ignored the new designer.', 'Kamu dibayar untuk duduk di sana, tapi orang-orang menganggapmu mengabaikan desainer yang baru.'), { size: { haters: 1 }, pay: 1.2 }),
      ch(tx('Choose the new one', 'Pilih yang baru'), tx('Everyone wants to know why you\'re there, and the new designer sells every piece.', 'Semua orang penasaran kenapa kamu datang, dan semua baju desainer baru itu terjual.'), { size: { fans: 2 } }),
      ch(tx('Run between both shows', 'Lari ke dua-duanya'), tx('You see half of each show, and both crowds cheer when you run in.', 'Kamu menonton setengah dari tiap acara, dan penonton keduanya bersorak saat kamu berlari masuk.'), { change: heat(5, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('You arrive late to both, and your two empty chairs are in all the photos.', 'Kamu terlambat ke dua-duanya, dan dua kursi kosongmu terlihat di semua foto.'), change: heat(5, 'Burnout'), size: { fans: -1, haters: 1 } } } }),
    ],
  }),
  dated({
    id: 'fashion-week-your-name', niche: 'Fashion', minTier: 'Influencer', title: tx('Your Name at Fashion Week', 'Namamu di Pekan Mode'), cast: tx('Three tired designers behind a curtain', 'Tiga desainer yang kelelahan di balik tirai'), expression: 'Smug', stage: { place: 'boutique' },
    story: tx('A brand is showing a collection with your name on it at fashion week, but three other designers made all of it.', 'Sebuah brand menampilkan koleksi atas namamu di Pekan Mode, tapi semuanya dibuat oleh tiga desainer lain.'),
    choices: [
      ch(tx('Bring the designers out', 'Ajak desainernya ke panggung'), tx('The audience stands up for the designers, but the brand pays you less than it promised.', 'Penonton berdiri untuk para desainer, tapi brand-nya membayarmu lebih kecil dari janji.'), { size: { fans: 2 }, pay: 0.4 }),
      ch(tx('Take the bow alone', 'Maju sendirian'), tx('The brand pays you well, but the designers tell a magazine who did the work.', 'Brand-nya membayarmu mahal, tapi para desainernya bercerita ke majalah siapa yang mengerjakannya.'), { size: { haters: 2 }, pay: 2 }),
      ch(tx('Remove your name', 'Hapus namamu'), tx('The show goes on without your name. You aren\'t paid, but you feel better.', 'Acaranya tetap jalan tanpa namamu. Kamu tidak dibayar, tapi kamu merasa lega.'), { change: { heat: -6 } }),
    ],
  }),
];

const GAME_EXPO: GameEvent[] = [
  dated({
    id: 'game-expo-broken-demo', niche: 'Gaming', title: tx('A Broken Demo at Game Expo', 'Demo Rusak di Game Expo'), cast: tx('A nervous man from a small game team', 'Pria gugup dari tim game kecil'), expression: 'Shocked', stage: { place: 'electronics-store', count: 1 },
    story: tx('You try a small team\'s new game at Game Expo, and your character falls through the floor while its developer watches.', 'Kamu mencoba game baru dari tim kecil di Game Expo, dan karaktermu jatuh menembus lantai di depan developer-nya.'),
    choices: [
      ch(tx('Say it was fun', 'Bilang game-nya seru'), tx('The developer relaxes, but the next person falls through the same floor.', 'Developer-nya lega, tapi orang berikutnya jatuh menembus lantai yang sama.'), { change: { heat: -4 } }),
      ch(tx('Help find the cause', 'Bantu cari penyebabnya'), tx('You find it after a few hours. They fix the game and put your name in the credits.', 'Kamu menemukannya setelah beberapa jam. Game-nya diperbaiki, dan namamu masuk kredit.'), { size: { fans: 2 }, costSlots: 1 }),
      ch(tx('Film the bug', 'Rekam bug-nya'), tx('People laugh at the fall, but the developer\'s friends say you made fun of a small team.', 'Orang-orang menertawakan jatuhnya, tapi teman-teman developer-nya bilang kamu mengejek tim kecil.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'game-expo-old-game', niche: 'Gaming', title: tx('The Oldest Game at Game Expo', 'Game Tertua di Game Expo'), cast: tx('A man with a very old computer', 'Seorang bapak dengan komputer yang sangat tua'), expression: 'Happy', stage: { place: 'electronics-store' },
    story: tx('At Game Expo, a man is showing a game he made thirty years ago, but nobody stops to play it.', 'Di Game Expo, seorang bapak memamerkan game yang dia buat tiga puluh tahun lalu, tapi tidak ada yang mampir.'),
    choices: [
      ch(tx('Buy a copy', 'Beli satu'), tx('It\'s his first sale of the day. He signs the box and shows you a secret level.', 'Itu penjualan pertamanya hari ini. Dia menandatangani kotaknya dan menunjukkan level rahasia.'), { change: { heat: -6 }, pay: -0.3 }),
      ch(tx('Stream the whole game', 'Live sampai tamat'), tx('It takes you hours to finish, and by then there\'s a line at his table.', 'Kamu butuh berjam-jam untuk menamatkannya, dan saat itu mejanya sudah ramai antrean.'), { size: { fans: 2 }, costSlots: 1, feedPost: tx('this game is older than most of the people here and it beat me 11 times', 'game ini lebih tua dari kebanyakan orang di sini dan aku kalah 11 kali') }),
      ch(tx('Challenge him', 'Tantang dia main'), tx('He beats you every time, and a few people stop to cheer for him.', 'Dia selalu mengalahkanmu, dan beberapa orang berhenti untuk menyemangatinya.'), { size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'game-expo-stuck-robot', niche: 'Gaming', title: tx('Stuck at Game Expo', 'Tersangkut di Game Expo'), cast: tx('A stranger in a huge cardboard robot costume', 'Orang asing dalam kostum robot kardus raksasa'), expression: 'Shocked', stage: { place: 'hotel-lobby' },
    story: tx('Someone in a huge robot costume is stuck in the entrance of Game Expo and asks you to push.', 'Seseorang berkostum robot raksasa tersangkut di pintu masuk Game Expo dan memintamu mendorongnya.'),
    choices: [
      ch(tx('Film others pushing', 'Rekam yang mendorong'), tx('Your recording is popular, but people ask why you didn\'t help.', 'Rekamanmu ramai ditonton, tapi orang-orang bertanya kenapa kamu tidak membantu.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Push hard', 'Dorong yang kuat'), tx('The robot gets through in one piece, and everyone waiting behind it claps for you.', 'Robotnya berhasil masuk dengan utuh, dan semua orang yang mengantre bertepuk tangan untukmu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Both of the robot\'s arms break off, and you pay for new cardboard and paint.', 'Kedua lengan robotnya patah, dan kamu membayar kardus dan cat yang baru.'), size: { haters: 1 }, pay: -0.4 } } }),
      ch(tx('Rebuild it inside', 'Rakit ulang di dalam'), tx('You take the robot apart and put it back together inside. It wins the costume contest.', 'Kamu membongkar robotnya lalu merakitnya lagi di dalam. Kostumnya menang lomba.'), { change: { heat: -3 }, size: { fans: 1 }, costSlots: 1 }),
    ],
  }),
  dated({
    id: 'game-expo-long-line', niche: 'Gaming', maxTier: 'Rising', title: tx('Four Hours at Game Expo', 'Empat Jam di Game Expo'), cast: tx('A kid who has to go home soon', 'Anak kecil yang harus segera pulang'), expression: 'Neutral', stage: { place: 'electronics-store' },
    story: tx('After four hours in line at Game Expo, it\'s finally your turn. The kid behind you has to go home in ten minutes.', 'Setelah empat jam mengantre di Game Expo, akhirnya giliranmu tiba. Anak di belakangmu harus pulang sepuluh menit lagi.'),
    choices: [
      ch(tx('Let the kid play', 'Biarkan anak itu main'), tx('The kid is very happy. The booth closes before you get a turn.', 'Anak itu senang sekali. Booth-nya tutup sebelum kamu sempat main.'), { change: { heat: -5 } }),
      ch(tx('Play it yourself', 'Main sendiri'), tx('You\'re one of the first to show the new game, but people notice the kid crying behind you.', 'Kamu termasuk yang pertama memperlihatkan game baru itu, tapi orang-orang melihat anak itu menangis di belakangmu.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Share your turn', 'Main bergantian'), tx('The kid is better than you, and you reach the last level together.', 'Anak itu lebih jago darimu, dan kalian sampai ke level terakhir bersama.'), { size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'game-expo-bad-table', niche: 'Gaming', maxTier: 'Rising', title: tx('Your Table at Game Expo', 'Mejamu di Game Expo'), cast: tx('An organizer with a floor plan', 'Panitia dengan denah ruangan'), expression: 'Upset', stage: { place: 'shopping-mall' },
    story: tx('Game Expo gives small creators a free table to meet people. Yours is next to the restrooms.', 'Game Expo memberi kreator kecil meja gratis untuk bertemu pengunjung. Mejamu ada di sebelah toilet.'),
    choices: [
      ch(tx('Sell drinks there', 'Jual minuman di sana'), tx('The restroom line is long and thirsty, so you sell everything. Nobody asks who you are.', 'Antrean toiletnya panjang dan semua orang haus, jadi minumanmu habis. Tidak ada yang bertanya siapa kamu.'), { pay: 0.9 }),
      ch(tx('Challenge everyone in line', 'Tantang semua yang antre'), tx('You play sixty short matches with people in line. Your hands hurt, but they remember you.', 'Kamu main enam puluh ronde singkat dengan orang yang mengantre. Tanganmu sakit, tapi mereka mengingatmu.'), { change: heat(5, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Ask for another table', 'Minta pindah meja'), tx('Someone canceled, so you get a table by the entrance and meet people all day.', 'Ada yang batal datang, jadi kamu dapat meja dekat pintu masuk dan bertemu banyak orang.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('They move you next to the loudest speaker in the building, and you go home with a headache.', 'Kamu dipindahkan ke sebelah speaker paling kencang di gedung, dan kamu pulang dengan sakit kepala.'), change: heat(5, 'Burnout') } } }),
    ],
  }),
  dated({
    id: 'game-expo-main-stage', niche: 'Gaming', minTier: 'Influencer', title: tx('Game Expo\'s Main Match', 'Pertandingan Utama Game Expo'), cast: tx('An old man holding a controller upside down', 'Seorang kakek yang memegang controller terbalik'), expression: 'Shocked', stage: { place: 'cinema' },
    story: tx('You\'re paid to play the main match at Game Expo. Your opponent won his place in a raffle and has never played a game.', 'Kamu dibayar untuk main di pertandingan utama Game Expo. Lawanmu terpilih lewat undian dan belum pernah main game.'),
    choices: [
      ch(tx('Lose on purpose', 'Sengaja kalah'), tx('He celebrates with his whole family on stage, and you get paid as planned.', 'Dia merayakannya di panggung bersama keluarganya, dan kamu dibayar sesuai janji.'), { change: { heat: -2 }, pay: 0.5 }),
      ch(tx('Play to win', 'Main serius'), tx('You win in forty seconds and get paid. Some people say you were cruel to a beginner.', 'Kamu menang dalam empat puluh detik dan dibayar. Ada yang bilang kamu kejam pada pemula.'), { size: { fans: 2, haters: 1 }, pay: 0.5 }),
      ch(tx('Teach him to play', 'Ajari dia main'), tx('The hall cheers for his first jump. There was no real match, so you aren\'t paid.', 'Seisi aula bersorak saat dia berhasil melompat. Pertandingannya batal, jadi kamu tidak dibayar.'), { size: { fans: 2 } }),
    ],
  }),
  dated({
    id: 'game-expo-big-reveal', niche: 'Gaming', minTier: 'Influencer', title: tx('The Big Game Expo Reveal', 'Pengumuman Besar di Game Expo'), cast: tx('A game company boss in a suit', 'Bos perusahaan game berjas'), expression: 'Shocked', stage: { place: 'hotel-lobby' },
    story: tx('A game company is paying you to present its new game at Game Expo. Backstage, its boss admits they only have drawings.', 'Sebuah perusahaan game membayarmu untuk memperkenalkan game barunya di Game Expo. Di belakang panggung, bosnya mengaku mereka baru punya gambar.'),
    choices: [
      ch(tx('Say it\'s almost finished', 'Bilang hampir selesai'), tx('You\'re paid in full. Thousands of people order a game that doesn\'t exist yet.', 'Kamu dibayar penuh. Ribuan orang memesan game yang belum ada.'), { change: heat(6, 'Legal'), size: { haters: 1 }, pay: 2 }),
      ch(tx('Tell the audience', 'Beri tahu penonton'), tx('The audience thanks you for being honest, and the company refuses to pay you.', 'Penonton berterima kasih atas kejujuranmu, dan perusahaannya menolak membayarmu.'), { size: { fans: 2 } }),
      ch(tx('Present the drawings', 'Tunjukkan gambarnya'), tx('You talk about drawings for half an hour. The audience is polite, and you get half your fee.', 'Kamu membahas gambar selama setengah jam. Penontonnya sopan, dan kamu dapat setengah bayaran.'), { change: { heat: -2 }, pay: 0.8 }),
    ],
  }),
];

const FOOD_FESTIVAL: GameEvent[] = [
  dated({
    id: 'food-festival-spicy-noodles', niche: 'Travel', title: tx('The Food Festival\'s Spiciest Noodles', 'Mi Terpedas di Festival Kuliner'), cast: tx('A noodle stall owner with a red pot', 'Pemilik warung mi dengan panci merah'), expression: 'Shocked', stage: { place: 'night-market' },
    story: tx('A stall owner at the Summer Food Festival says nobody has ever finished a bowl of their spiciest noodles.', 'Seorang penjual di Festival Kuliner Musim Panas bilang belum ada yang pernah menghabiskan semangkuk mi terpedasnya.'),
    choices: [
      ch(tx('Order the mild one', 'Pesan yang tidak pedas'), tx('The owner is disappointed, but the noodles are very good.', 'Pemiliknya kecewa, tapi minya enak sekali.'), { change: { heat: -5 } }),
      ch(tx('Dare a stranger', 'Tantang orang lain'), tx('The stranger finishes half and can\'t speak. People watch it, but some say you were mean.', 'Orang itu menghabiskan setengahnya sampai tidak bisa bicara. Banyak yang menonton, tapi ada yang bilang kamu jahat.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Finish the bowl', 'Habiskan semangkuk'), tx('You finish it and can\'t feel your face. The owner hangs your photo on the stall.', 'Kamu menghabiskannya sampai wajahmu mati rasa. Pemiliknya memajang fotomu di warungnya.'), { change: heat(6, 'Burnout'), size: { fans: 3 }, feedPost: tx('finished it. can\'t feel my mouth. 10/10', 'habis. mulutku ga kerasa lagi. 10/10'), rolled: { bad: { outcome: tx('You give up after two bites and drink a liter of milk while people watch.', 'Kamu menyerah setelah dua suap dan minum seliter susu sambil ditonton orang-orang.'), change: heat(6, 'Burnout'), size: { fans: 1 } } } }),
    ],
  }),
  dated({
    id: 'food-festival-rain', niche: 'Travel', title: tx('Rain at the Food Festival', 'Hujan di Festival Kuliner'), cast: tx('A busy cook and a crowd of wet people', 'Juru masak yang sibuk dan orang-orang yang basah'), expression: 'Shocked', stage: { place: 'night-market' },
    story: tx('Heavy rain starts at the Summer Food Festival, and everyone runs into one small soup tent. The cook asks you for help.', 'Hujan deras turun di Festival Kuliner Musim Panas, dan semua orang berteduh di satu tenda sup kecil. Juru masaknya meminta bantuanmu.'),
    choices: [
      ch(tx('Walk home anyway', 'Pulang hujan-hujanan'), tx('You get completely wet, take a hot shower, and sleep very well.', 'Kamu basah kuyup, lalu mandi air hangat dan tidur nyenyak.'), { change: { heat: -6 } }),
      ch(tx('Serve the soup', 'Bantu sajikan sup'), tx('You serve two hundred bowls, and the cook shares the money with you.', 'Kamu menyajikan dua ratus mangkuk, dan juru masaknya membagi hasilnya denganmu.'), { change: heat(4, 'Burnout'), pay: 0.9 }),
      ch(tx('Film the full tent', 'Rekam tenda yang penuh'), tx('People love how cozy it looks, but the cook is annoyed that you didn\'t help.', 'Orang-orang suka suasananya yang hangat, tapi juru masaknya kesal karena kamu tidak membantu.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'food-festival-secret-recipe', niche: 'Travel', title: tx('A Food Festival Secret', 'Rahasia di Festival Kuliner'), cast: tx('A grandmother with a tray of dumplings', 'Seorang nenek dengan senampan pangsit'), expression: 'Delighted', stage: { place: 'night-market' },
    story: tx('A grandmother at the Summer Food Festival likes how you eat her dumplings, so she tells you the secret recipe.', 'Seorang nenek di Festival Kuliner Musim Panas senang melihatmu makan pangsitnya, jadi dia memberitahumu resep rahasianya.'),
    choices: [
      ch(tx('Keep the secret', 'Simpan rahasianya'), tx('Your followers beg for the recipe and you say no. She sends you home with more dumplings.', 'Followers-mu memohon resepnya, tapi kamu menolak. Nenek itu membekalimu pangsit lagi.'), { change: { heat: -5 } }),
      ch(tx('Share the recipe', 'Bagikan resepnya'), tx('Many people cook it at home, but her family is furious with you.', 'Banyak orang memasaknya di rumah, tapi keluarganya marah besar kepadamu.'), { size: { fans: 3, haters: 3 } }),
      ch(tx('Ask to film her', 'Minta izin merekamnya'), tx('She cooks for the camera but hides the last ingredient, and her dumplings sell out.', 'Dia memasak di depan kamera tapi menyembunyikan bahan terakhirnya, dan pangsitnya habis terjual.'), { size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'food-festival-same-stall', niche: 'Travel', maxTier: 'Rising', title: tx('Your Food Festival Stall', 'Lapakmu di Festival Kuliner'), cast: tx('The owner of the stall next door', 'Pemilik lapak sebelah'), expression: 'Shocked', stage: { place: 'night-market' },
    story: tx('You have a small stall at the Summer Food Festival. The stall next to yours is selling the same fried bananas.', 'Kamu membuka lapak kecil di Festival Kuliner Musim Panas. Lapak sebelahmu menjual pisang goreng yang sama.'),
    choices: [
      ch(tx('Lower your price', 'Turunkan harga'), tx('You sell every banana, but the owner next door tells people you stole their customers.', 'Pisangmu habis terjual, tapi pemilik lapak sebelah bilang kamu merebut pelanggannya.'), { size: { haters: 1 }, pay: 1.2 }),
      ch(tx('Sell them together', 'Jualan bersama'), tx('You join your tables and share the money. Customers like the two of you.', 'Kalian menggabungkan meja dan membagi hasilnya. Para pembeli suka kalian berdua.'), { size: { fans: 1 }, pay: 0.4 }),
      ch(tx('Add chili and cheese', 'Tambah cabai dan keju'), tx('People come from across the festival to try your strange bananas.', 'Orang-orang datang dari seluruh festival untuk mencoba pisang anehmu.'), { size: { fans: 2 }, pay: 0.6, rolled: { bad: { outcome: tx('Nobody wants chili cheese bananas, and you throw most of them away.', 'Tidak ada yang mau pisang keju cabai, dan sebagian besar kamu buang.'), pay: -0.5 } } }),
    ],
  }),
  dated({
    id: 'food-festival-last-fish', niche: 'Travel', maxTier: 'Rising', title: tx('Last Fish at the Food Festival', 'Ikan Terakhir di Festival Kuliner'), cast: tx('A famous food critic, very hungry', 'Kritikus makanan terkenal yang kelaparan'), expression: 'Smug', stage: { place: 'waterfront' },
    story: tx('You buy the last grilled fish at the Summer Food Festival. A famous food critic behind you wants it too.', 'Kamu membeli ikan bakar terakhir di Festival Kuliner Musim Panas. Kritikus makanan terkenal di belakangmu juga menginginkannya.'),
    choices: [
      ch(tx('Eat it slowly', 'Makan pelan-pelan'), tx('It\'s the best fish you\'ve had all year, and the critic has to eat plain rice.', 'Itu ikan terenak yang kamu makan tahun ini, dan kritikus itu terpaksa makan nasi putih.'), { change: { heat: -5 } }),
      ch(tx('Sell it for more', 'Jual lebih mahal'), tx('The critic pays far more than you did, then complains about you in the newspaper.', 'Kritikus itu membayar jauh lebih mahal, lalu mengeluhkanmu di koran.'), { size: { haters: 1 }, pay: 1 }),
      ch(tx('Share it', 'Makan berdua'), tx('You eat it together, and the critic mentions you in the newspaper the next day.', 'Kalian memakannya berdua, dan besoknya kritikus itu menyebut namamu di koran.'), { size: { fans: 1 }, feedPost: tx('shared a fish with a food critic today. i got the tail', 'hari ini makan ikan berdua sama kritikus makanan. aku dapet ekornya') }),
    ],
  }),
  dated({
    id: 'food-festival-judge', niche: 'Travel', minTier: 'Influencer', title: tx('Judging the Food Festival', 'Jadi Juri Festival Kuliner'), cast: tx('The mayor with a homemade cake', 'Wali kota dengan kue buatan sendiri'), expression: 'Neutral', stage: { place: 'public-park' },
    story: tx('You\'re judging the cake contest at the Summer Food Festival. The mayor is competing, and the mayor\'s cake is terrible.', 'Kamu jadi juri lomba kue di Festival Kuliner Musim Panas. Wali kota ikut lomba, dan kuenya tidak enak sama sekali.'),
    choices: [
      ch(tx('Let the mayor win', 'Menangkan wali kota'), tx('The city hires you for its next ad, but everyone who tasted the cake knows why.', 'Pemerintah kota memakaimu untuk iklan berikutnya, tapi semua yang mencicipi kuenya tahu alasannya.'), { size: { haters: 2 }, pay: 1.8 }),
      ch(tx('Pick the best cake', 'Pilih kue terenak'), tx('A shy baker wins and cries. The mayor starts checking all your permits.', 'Seorang pembuat kue yang pemalu menang dan menangis. Wali kota mulai memeriksa semua izinmu.'), { change: heat(4, 'Legal'), size: { fans: 2 } }),
      ch(tx('Give everyone first prize', 'Menangkan semuanya'), tx('Nobody is angry with you, but nobody is very happy either.', 'Tidak ada yang marah kepadamu, tapi tidak ada juga yang benar-benar senang.'), { change: { heat: -5 } }),
    ],
  }),
  dated({
    id: 'food-festival-named-after-you', niche: 'Travel', minTier: 'Influencer', title: tx('A Food Festival Dish Called You', 'Menu Festival Bernama Kamu'), cast: tx('A burger stall owner with a big sign', 'Pemilik warung burger dengan papan besar'), expression: 'Shocked', stage: { place: 'night-market' },
    story: tx('A stall at the Summer Food Festival named a burger after you without asking. It has fish and jam in it.', 'Sebuah warung di Festival Kuliner Musim Panas menamai burgernya dengan namamu tanpa izin. Isinya ikan dan selai.'),
    choices: [
      ch(tx('Ask for a share', 'Minta bagian hasilnya'), tx('The owner pays you for every burger sold, and people who tried it blame you.', 'Pemiliknya membayarmu untuk setiap burger yang terjual, dan orang yang mencobanya menyalahkanmu.'), { size: { haters: 1 }, pay: 1.3 }),
      ch(tx('Fix the recipe together', 'Perbaiki resepnya bersama'), tx('After a few hours and nineteen burgers, you find a good recipe. The line gets very long.', 'Setelah beberapa jam dan sembilan belas burger, resepnya jadi enak. Antreannya panjang sekali.'), { size: { fans: 2 }, costSlots: 1 }),
      ch(tx('Eat one on camera', 'Makan di depan kamera'), tx('You finish it with a smile, and people are impressed. Your stomach hurts all night.', 'Kamu menghabiskannya sambil tersenyum, dan orang-orang kagum. Perutmu sakit semalaman.'), { change: heat(6, 'Burnout'), size: { fans: 2 }, feedPost: tx('so i\'m a burger now. i taste like fish and jam', 'jadi sekarang aku burger. rasanya ikan sama selai') }),
    ],
  }),
];

const COMEDY_FESTIVAL: GameEvent[] = [
  dated({
    id: 'comedy-festival-wrong-room', niche: 'Comedy', title: tx('Wrong Room at the Comedy Festival', 'Salah Ruangan di Festival Komedi'), cast: tx('A tax expert, a woman with a thick folder', 'Ahli pajak, seorang wanita dengan map tebal'), expression: 'Shocked', stage: { place: 'hotel-lobby', count: 1 },
    story: tx('You start your Comedy Festival show in the wrong room. Everyone there came to hear a talk about taxes.', 'Kamu memulai penampilanmu di Festival Komedi di ruangan yang salah. Semua orang di sana datang untuk mendengar seminar pajak.'),
    choices: [
      ch(tx('Apologize and leave', 'Minta maaf dan keluar'), tx('They wish you luck, and you get to the right room just in time.', 'Mereka mendoakanmu sukses, dan kamu sampai di ruangan yang benar tepat waktu.'), { change: { heat: -5 } }),
      ch(tx('Keep telling jokes', 'Lanjut melucu'), tx('They haven\'t laughed all day, so they laugh at everything you say.', 'Mereka belum tertawa seharian, jadi mereka menertawakan semua leluconmu.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Nobody laughs, and they complain to the festival about you.', 'Tidak ada yang tertawa, dan mereka mengeluhkanmu ke panitia festival.'), size: { haters: 1 } } } }),
      ch(tx('Help with the talk', 'Bantu seminarnya'), tx('You read out the numbers for hours, and the tax expert pays you for it.', 'Kamu membacakan angka-angkanya berjam-jam, dan ahli pajak itu membayarmu.'), { pay: 1, costSlots: 1 }),
    ],
  }),
  dated({
    id: 'comedy-festival-loud-laugh', niche: 'Comedy', title: tx('The Comedy Festival\'s Loudest Laugh', 'Tawa Terkeras di Festival Komedi'), cast: tx('A woman laughing so hard she cries', 'Wanita yang tertawa sampai menangis'), expression: 'Delighted', stage: { place: 'cinema' },
    story: tx('During your show at the Comedy Festival, one woman laughs so loudly that nobody can hear your jokes.', 'Saat kamu tampil di Festival Komedi, seorang wanita tertawa begitu keras sampai leluconmu tidak terdengar.'),
    choices: [
      ch(tx('Wait for her', 'Tunggu dia selesai'), tx('You only have time for three jokes, but the whole room starts laughing with her.', 'Kamu cuma sempat membawakan tiga lelucon, tapi seluruh ruangan ikut tertawa bersamanya.'), { change: { heat: -3 }, size: { fans: 1 } }),
      ch(tx('Tease her about it', 'Ledek tawanya'), tx('It\'s the best part of your show, but some people think you embarrassed her.', 'Itu bagian terbaik dari penampilanmu, tapi ada yang merasa kamu mempermalukannya.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Pay her to return', 'Bayar dia datang lagi'), tx('She comes to your second show too, and everyone there laughs from the first minute.', 'Dia datang lagi ke penampilan keduamu, dan semua orang tertawa sejak menit pertama.'), { size: { fans: 2 }, pay: -0.5 }),
    ],
  }),
  dated({
    id: 'comedy-festival-brian', niche: 'Comedy', title: tx('Brian at the Comedy Festival', 'Brian di Festival Komedi'), cast: tx('Your best friend, Brian, with a page of jokes', 'Sahabatmu, Brian, dengan selembar lelucon'), expression: 'Shocked', stage: { place: 'cinema' },
    story: tx('Brian signed up to perform at the Comedy Festival tonight. He reads you his jokes, and they aren\'t funny.', 'Brian mendaftar untuk tampil di Festival Komedi malam ini. Dia membacakan leluconnya, dan tidak ada yang lucu.'),
    choices: [
      ch(tx('Say they\'re great', 'Bilang leluconnya bagus'), tx('Nobody laughs at his jokes, but Brian has a wonderful night.', 'Tidak ada yang tertawa, tapi Brian senang sekali malam itu.'), { change: { heat: -3 } }),
      ch(tx('Rewrite them together', 'Tulis ulang bersama'), tx('You work on them all afternoon. Brian gets four real laughs and thanks you on stage.', 'Kalian mengerjakannya sepanjang siang. Empat leluconnya berhasil, dan Brian berterima kasih kepadamu di panggung.'), { size: { fans: 1 }, costSlots: 1, change: { heat: -4 } }),
      ch(tx('Perform with him', 'Tampil bersamanya'), tx('People laugh at the two of you, but some say he ruined your jokes.', 'Orang-orang tertawa melihat kalian berdua, tapi ada yang bilang dia merusak leluconmu.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'comedy-festival-morning-slot', niche: 'Comedy', maxTier: 'Rising', title: tx('Ten A.M. at the Comedy Festival', 'Jam 10 Pagi di Festival Komedi'), cast: tx('Four sleepy people in a big empty room', 'Empat orang mengantuk di ruangan besar yang kosong'), expression: 'Upset', stage: { place: 'cinema' },
    story: tx('You have five minutes on stage at the Comedy Festival, but it\'s at ten in the morning and only four people came.', 'Kamu dapat waktu lima menit di panggung Festival Komedi, tapi jam sepuluh pagi dan yang datang cuma empat orang.'),
    choices: [
      ch(tx('Perform for the four', 'Tampil untuk mereka'), tx('They laugh politely, and one of them hires you for a birthday party.', 'Mereka tertawa sopan, dan salah satunya menyewamu untuk pesta ulang tahun.'), { pay: 0.8 }),
      ch(tx('Bring people in first', 'Ajak orang masuk dulu'), tx('You spend the morning inviting people from the street, and the room is almost full.', 'Sepagian kamu mengajak orang dari jalan, dan ruangannya hampir penuh.'), { size: { fans: 2 }, costSlots: 1 }),
      ch(tx('Ask for tonight instead', 'Minta tampil malam'), tx('A comic gets sick, so you perform at nine in front of a full room.', 'Seorang komika sakit, jadi kamu tampil jam sembilan malam di ruangan yang penuh.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('There\'s no space tonight, and they already gave your morning slot away.', 'Malam ini sudah penuh, dan jadwal pagimu sudah diberikan ke orang lain.'), size: { fans: -1 } } } }),
    ],
  }),
  dated({
    id: 'comedy-festival-joke-for-sale', niche: 'Comedy', maxTier: 'Rising', title: tx('A Comedy Festival Offer', 'Tawaran di Festival Komedi'), cast: tx('A famous comic with a notebook', 'Komika terkenal dengan buku catatan'), expression: 'Smug', stage: { place: 'cafe' },
    story: tx('After your small show at the Comedy Festival, a famous comic wants to buy your best joke and say it\'s theirs.', 'Setelah penampilan kecilmu di Festival Komedi, seorang komika terkenal ingin membeli lelucon terbaikmu dan mengakuinya.'),
    choices: [
      ch(tx('Sell the joke', 'Jual leluconnya'), tx('You\'re paid well. That night it gets the biggest laugh of the festival, and nobody knows it\'s yours.', 'Kamu dibayar mahal. Malam itu leluconnya paling lucu di festival, dan tidak ada yang tahu itu punyamu.'), { pay: 1.8 }),
      ch(tx('Keep the joke', 'Simpan leluconnya'), tx('You tell it yourself at your next show, and people remember you for it.', 'Kamu membawakannya sendiri di penampilan berikutnya, dan orang-orang mengingatmu karenanya.'), { size: { fans: 1 } }),
      ch(tx('Tell everyone about it', 'Ceritakan ke semua orang'), tx('Other comics thank you for speaking up, but the famous comic\'s fans attack you online.', 'Komika lain berterima kasih karena kamu berani bicara, tapi fans komika itu menyerangmu.'), { change: heat(5, 'Outrage'), size: { fans: 3, haters: 2 } }),
    ],
  }),
  dated({
    id: 'comedy-festival-sponsor-rule', niche: 'Comedy', minTier: 'Influencer', title: tx('Closing the Comedy Festival', 'Penutup Festival Komedi'), cast: tx('A sponsor from a mattress company', 'Sponsor dari perusahaan kasur'), expression: 'Neutral', stage: { place: 'hotel-lobby' },
    story: tx('You\'re the last act of the Comedy Festival tonight. The sponsor, a mattress company, asks you not to joke about mattresses.', 'Kamu penampil terakhir di Festival Komedi malam ini. Sponsornya, perusahaan kasur, melarangmu membuat lelucon tentang kasur.'),
    choices: [
      ch(tx('Follow the rule', 'Ikuti aturannya'), tx('You do your normal show, and the sponsor pays you in full.', 'Kamu tampil seperti biasa, dan sponsornya membayarmu penuh.'), { pay: 1.3 }),
      ch(tx('Only joke about mattresses', 'Bahas kasur terus'), tx('The audience laughs for an hour, and the company\'s lawyers write to you the next morning.', 'Penonton tertawa selama satu jam, dan pengacara perusahaannya menghubungimu besok paginya.'), { change: heat(8, 'Legal'), size: { fans: 3 } }),
      ch(tx('Pretend to sleep', 'Pura-pura tidur'), tx('You lie down on stage for a minute without a word. The audience understands the joke, and the sponsor cuts your pay.', 'Kamu berbaring semenit di panggung tanpa bicara. Penonton paham leluconnya, dan sponsornya memotong bayaranmu.'), { size: { fans: 2 }, pay: 0.3 }),
    ],
  }),
  dated({
    id: 'comedy-festival-roast-night', niche: 'Comedy', minTier: 'Influencer', title: tx('The Comedy Festival Roasts You', 'Kamu Di-roasting di Festival Komedi'), cast: tx('Two comics with long lists of jokes', 'Dua komika dengan daftar lelucon yang panjang'), expression: 'Shocked', stage: { place: 'cinema' },
    story: tx('The Comedy Festival\'s biggest show tonight is comics making fun of you. They ask what they shouldn\'t joke about.', 'Acara terbesar Festival Komedi malam ini adalah para komika yang me-roasting kamu. Mereka bertanya apa yang tidak boleh dibahas.'),
    choices: [
      ch(tx('Give them a list', 'Beri mereka daftar'), tx('The show is short and polite. You sleep well, but the audience is bored.', 'Acaranya singkat dan sopan. Kamu tidur nyenyak, tapi penontonnya bosan.'), { change: { heat: -5 }, size: { haters: 1 } }),
      ch(tx('Roast them first', 'Roasting mereka duluan'), tx('You make fun of every comic before they can start, and the audience stands up for you.', 'Kamu me-roasting semua komika sebelum mereka mulai, dan penonton berdiri untukmu.'), { size: { fans: 3, haters: 1 }, rolled: { bad: { outcome: tx('Your jokes fail, and the comics talk about it for the rest of the show.', 'Leluconmu gagal, dan para komika membahasnya sampai acara selesai.'), size: { fans: -1, haters: 2 } } } }),
      ch(tx('Allow everything', 'Bolehkan semuanya'), tx('Two jokes really hurt, but you laugh along and people respect you for it.', 'Dua lelucon benar-benar menyakitkan, tapi kamu ikut tertawa dan orang-orang menghargaimu.'), { change: heat(5, 'Burnout'), size: { fans: 2 } }),
    ],
  }),
];

const RESOLUTION_WEEK: GameEvent[] = [
  dated({
    id: 'resolution-week-quitter', niche: 'Sport', title: tx('Quitting Resolution Week', 'Menyerah di Pekan Resolusi'), cast: tx('A new gym member lying on the floor', 'Anggota gym baru yang tergeletak di lantai'), expression: 'Neutral', stage: { place: 'gym' },
    story: tx('It\'s Resolution Week, when everyone starts exercising. A beginner at the gym tells you they\'re quitting on day two.', 'Ini Pekan Resolusi, saat semua orang mulai berolahraga. Seorang pemula di gym bilang dia mau berhenti di hari kedua.'),
    choices: [
      ch(tx('Take them to lunch', 'Ajak makan siang'), tx('You both eat too much and agree to try again next week.', 'Kalian berdua makan kebanyakan dan sepakat mencoba lagi minggu depan.'), { change: { heat: -6 }, pay: -0.2 }),
      ch(tx('Train slowly with them', 'Latihan pelan bersamanya'), tx('You spend the morning on easy exercises. They come back the next day and bring a friend.', 'Sepagian kalian berlatih gerakan ringan. Besoknya dia datang lagi dan membawa teman.'), { size: { fans: 2 }, costSlots: 1 }),
      ch(tx('Shout until they finish', 'Teriaki sampai selesai'), tx('They finish and thank you, but people who heard the shouting think you were cruel.', 'Dia berhasil dan berterima kasih, tapi orang yang mendengar teriakanmu menganggapmu kejam.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'resolution-week-one-treadmill', niche: 'Sport', title: tx('Resolution Week at the Gym', 'Pekan Resolusi di Gym'), cast: tx('Forty new gym members in a line', 'Empat puluh anggota gym baru yang mengantre'), expression: 'Shocked', stage: { place: 'gym' },
    story: tx('It\'s Resolution Week, and forty new members are waiting for the only working treadmill. You\'re on it.', 'Ini Pekan Resolusi, dan empat puluh anggota baru mengantre untuk satu-satunya treadmill yang menyala. Kamu sedang memakainya.'),
    choices: [
      ch(tx('Take everyone outside', 'Ajak semua ke luar'), tx('All forty run around the block with you, and most of them want to do it again.', 'Keempat puluh orang itu lari keliling blok bersamamu, dan kebanyakan ingin mengulanginya.'), { size: { fans: 2 }, costSlots: 1, feedPost: tx('went for a run with 40 people i met today. one of us got lost', 'tadi lari bareng 40 orang yang baru kenal. satu nyasar') }),
      ch(tx('Get off and stretch', 'Turun dan peregangan'), tx('The next person thanks you, and you spend a quiet hour on a mat.', 'Orang berikutnya berterima kasih, dan kamu bersantai sejam di atas matras.'), { change: { heat: -5 } }),
      ch(tx('Keep running', 'Terus lari'), tx('You finish your full hour. A photo of you and the line gets shared a lot, not always kindly.', 'Kamu menyelesaikan satu jam penuh. Fotomu dengan antrean itu banyak dibagikan, tidak selalu dengan ramah.'), { size: { fans: 2, haters: 2 } }),
    ],
  }),
  dated({
    id: 'resolution-week-sick-trainer', niche: 'Sport', maxTier: 'Rising', title: tx('Your First Resolution Week Class', 'Kelas Pertamamu di Pekan Resolusi'), cast: tx('A gym manager with a whistle', 'Manajer gym dengan peluit'), expression: 'Shocked', stage: { place: 'gym' },
    story: tx('The gym\'s trainer is sick in Resolution Week, its busiest week. The manager asks you to teach thirty beginners.', 'Pelatih gym sakit di Pekan Resolusi, minggu paling ramai. Manajernya memintamu mengajar tiga puluh pemula.'),
    choices: [
      ch(tx('Teach the class', 'Ajar kelasnya'), tx('You get paid and lose your voice. Everybody can still walk afterward.', 'Kamu dibayar, tapi suaramu habis. Semua orang masih bisa berjalan setelahnya.'), { change: heat(4, 'Burnout'), pay: 1 }),
      ch(tx('Teach a dance instead', 'Ajar menari saja'), tx('The beginners forget they\'re exercising, and they ask the gym for you again.', 'Para pemula lupa kalau mereka sedang olahraga, dan mereka meminta gym memanggilmu lagi.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Everyone turns the wrong way and bumps into each other, and the manager stops the class.', 'Semua orang berputar ke arah yang salah dan bertabrakan, dan manajernya menghentikan kelas.'), size: { haters: 1 } } } }),
      ch(tx('Say you\'re not ready', 'Bilang belum siap'), tx('The manager puts on an old exercise tape, and you follow it in the back row.', 'Manajernya memutar kaset senam lama, dan kamu ikut dari barisan belakang.'), { change: { heat: -5 } }),
    ],
  }),
  dated({
    id: 'resolution-week-neighbors', niche: 'Sport', maxTier: 'Rising', title: tx('Resolution Week With the Neighbors', 'Pekan Resolusi Bersama Tetangga'), cast: tx('Three friends from your street in old tracksuits', 'Tiga tetangga dengan baju olahraga lama'), expression: 'Happy', stage: { place: 'public-park' },
    story: tx('It\'s Resolution Week, and three neighbors want you to train them because the gym is too expensive.', 'Ini Pekan Resolusi, dan tiga tetangga ingin dilatih olehmu karena gym terlalu mahal.'),
    choices: [
      ch(tx('Charge a small fee', 'Minta bayaran kecil'), tx('They pay you, but one of them tells the whole street that you\'re greedy.', 'Mereka membayarmu, tapi salah satunya bilang ke seluruh tetangga kalau kamu mata duitan.'), { size: { haters: 1 }, pay: 1.2 }),
      ch(tx('Train them for free', 'Latih secara gratis'), tx('You train in the park all morning, and by the end eleven people have joined.', 'Kalian berlatih di taman sepagian, dan akhirnya ada sebelas orang yang ikut.'), { size: { fans: 2 }, costSlots: 1 }),
      ch(tx('Write them a plan', 'Tuliskan jadwal latihan'), tx('They put it on their fridges and never do it. You have the day to yourself.', 'Mereka menempelkannya di kulkas dan tidak pernah melakukannya. Kamu bebas seharian.'), { change: { heat: -4 } }),
    ],
  }),
  dated({
    id: 'resolution-week-hundred-pushups', niche: 'Sport', minTier: 'Influencer', title: tx('Opening Resolution Week', 'Pembukaan Pekan Resolusi'), cast: tx('A TV presenter in new sneakers', 'Presenter TV dengan sepatu olahraga baru'), expression: 'Smug', stage: { place: 'gym' },
    story: tx('You\'re opening Resolution Week on morning TV. The presenter asks you, live, to do a hundred push-ups.', 'Kamu membuka Pekan Resolusi di acara TV pagi. Presenternya memintamu push-up seratus kali, langsung di siaran.'),
    choices: [
      ch(tx('Do five good ones', 'Lima saja, yang benar'), tx('The presenter is disappointed, but beginners at home try it with you.', 'Presenternya kecewa, tapi para pemula di rumah ikut mencobanya bersamamu.'), { size: { fans: 1 } }),
      ch(tx('Do all hundred', 'Lakukan seratus kali'), tx('You do every one of them, and you can\'t lift a cup for the rest of the day.', 'Kamu menyelesaikan semuanya, dan seharian tidak bisa mengangkat gelas.'), { change: heat(7, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: tx('You stop at sixty-one and lie on the floor until the weather report.', 'Kamu berhenti di hitungan enam puluh satu dan tergeletak di lantai sampai ramalan cuaca.'), change: heat(7, 'Burnout'), size: { fans: 1, haters: 1 } } } }),
      ch(tx('Make the presenter join', 'Suruh presenternya ikut'), tx('The presenter manages three. Viewers love it, but the TV station isn\'t happy.', 'Presenternya cuma kuat tiga kali. Penonton suka, tapi stasiun TV-nya tidak senang.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'resolution-week-seven-days', niche: 'Sport', minTier: 'Influencer', title: tx('A Resolution Week Shortcut', 'Jalan Pintas Pekan Resolusi'), cast: tx('A fitness brand rep with a contract', 'Perwakilan brand olahraga dengan kontrak'), expression: 'Neutral', stage: { place: 'office' },
    story: tx('For Resolution Week, a brand wants to sell beginners a plan called "Marathon-Ready in Seven Days" with your name on it.', 'Untuk Pekan Resolusi, sebuah brand ingin menjual program "Siap Maraton dalam Tujuh Hari" ke para pemula atas namamu.'),
    choices: [
      ch(tx('Sign the contract', 'Tanda tangani kontraknya'), tx('It sells out. A week later, thousands of tired beginners want their money back.', 'Programnya laris. Seminggu kemudian, ribuan pemula yang kelelahan minta uangnya kembali.'), { change: heat(5, 'Legal'), size: { haters: 2 }, pay: 2.5 }),
      ch(tx('Make it one year', 'Ubah jadi setahun'), tx('The new plan is honest. It sells slowly, and you earn a bit from it.', 'Program barunya jujur. Penjualannya pelan, dan kamu dapat sedikit uang.'), { pay: 0.7 }),
      ch(tx('Warn beginners about it', 'Peringatkan para pemula'), tx('Beginners thank you for the warning, and the brand sends you an angry legal letter.', 'Para pemula berterima kasih atas peringatanmu, dan brand-nya mengirimimu surat hukum yang marah.'), { change: heat(4, 'Legal'), size: { fans: 2 } }),
    ],
  }),
];

const MARATHON: GameEvent[] = [
  dated({
    id: 'marathon-banana', niche: 'Sport', title: tx('The City Marathon\'s Last Meters', 'Meter Terakhir Maraton Kota'), cast: tx('A stranger in a banana costume', 'Orang asing berkostum pisang'), expression: 'Shocked', stage: { place: 'city-street' },
    story: tx('You\'re about to finish the City Marathon when someone in a banana costume starts to pass you.', 'Kamu hampir mencapai garis akhir Maraton Kota saat seseorang berkostum pisang mulai menyalipmu.'),
    choices: [
      ch(tx('Hold hands and finish', 'Finis bergandengan tangan'), tx('The photo is in the local news, but serious runners say you two made it a joke.', 'Fotonya masuk berita lokal, tapi pelari serius bilang kalian menjadikannya lelucon.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Slow down and walk', 'Jalan santai saja'), tx('The banana finishes before you and waits at the line with water for you.', 'Si pisang finis lebih dulu dan menunggumu di garis akhir dengan sebotol air.'), { change: { heat: -5 } }),
      ch(tx('Sprint past the banana', 'Salip si pisang'), tx('You beat the banana by one step, and the crowd screams. You can\'t stand up for an hour.', 'Kamu menang selangkah dari si pisang, dan penonton berteriak. Kamu tidak bisa berdiri selama satu jam.'), { change: heat(6, 'Burnout'), size: { fans: 2 }, feedPost: tx('i beat a banana today. barely', 'hari ini aku menang lawan pisang. tipis') }),
    ],
  }),
  dated({
    id: 'marathon-wrong-street', niche: 'Sport', title: tx('Lost in the City Marathon', 'Tersesat di Maraton Kota'), cast: tx('A crowd of confused runners', 'Sekumpulan pelari yang kebingungan'), expression: 'Shocked', stage: { place: 'city-street' },
    story: tx('You took a wrong turn in the City Marathon, and a hundred runners followed you. Now they\'re asking you where to go.', 'Kamu salah belok di Maraton Kota, dan seratus pelari mengikutimu. Sekarang mereka bertanya harus ke mana.'),
    choices: [
      ch(tx('Admit you\'re lost', 'Akui kamu tersesat'), tx('You all walk back together, and a few of them even thank you for the rest.', 'Kalian berjalan kembali bersama, dan beberapa malah berterima kasih karena bisa istirahat.'), { change: { heat: -4 } }),
      ch(tx('Run and guess', 'Lari sambil menebak'), tx('You find the route again through a fish market, and everyone cheers for you.', 'Kamu menemukan rutenya lagi lewat pasar ikan, dan semua orang menyemangatimu.'), { size: { fans: 3 }, rolled: { bad: { outcome: tx('You lead a hundred people to a parking lot, and all of them miss the finish.', 'Kamu membawa seratus orang ke tempat parkir, dan tidak ada yang sampai ke garis akhir.'), size: { fans: -1, haters: 2 } } } }),
      ch(tx('Buy everyone breakfast', 'Traktir semua sarapan'), tx('A small bakery sells you all its bread. Nobody finishes the race, and nobody minds.', 'Sebuah toko roti kecil menjual semua rotinya kepadamu. Tidak ada yang finis, dan tidak ada yang keberatan.'), { size: { fans: 2 }, pay: -0.6 }),
    ],
  }),
  dated({
    id: 'marathon-last-runner', niche: 'Sport', title: tx('The City Marathon\'s Last Runner', 'Pelari Terakhir Maraton Kota'), cast: tx('A very tired man with a race number', 'Pria yang sangat lelah dengan nomor lari'), expression: 'Neutral', stage: { place: 'city-street' },
    story: tx('You finished the City Marathon hours ago. The last runner is still coming, and the workers are taking the finish line down.', 'Kamu sudah finis di Maraton Kota beberapa jam lalu. Pelari terakhir masih di jalan, dan para petugas mulai membongkar garis akhir.'),
    choices: [
      ch(tx('Give him your medal', 'Beri dia medalimu'), tx('He finishes without a line but with a medal, and he can\'t stop smiling.', 'Dia finis tanpa garis akhir tapi dengan medali, dan dia tidak berhenti tersenyum.'), { change: { heat: -6 } }),
      ch(tx('Argue with the workers', 'Protes ke petugas'), tx('They put the line back and he finishes, but the workers get home late and blame you.', 'Mereka memasangnya lagi dan pria itu finis, tapi para petugas pulang terlambat dan menyalahkanmu.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Run back to him', 'Lari menjemputnya'), tx('You run the last part beside him, and people come out of their houses to clap.', 'Kamu menemaninya lari sampai akhir, dan orang-orang keluar rumah untuk bertepuk tangan.'), { size: { fans: 2 }, costSlots: 1 }),
    ],
  }),
];

/** Pool (config/calendarConfig.ts) → its cards. */
export const NICHE_DAYS: Record<string, GameEvent[]> = {
  'fashion-week': FASHION_WEEK,
  'game-expo': GAME_EXPO,
  'food-festival': FOOD_FESTIVAL,
  'comedy-festival': COMEDY_FESTIVAL,
  'resolution-week': RESOLUTION_WEEK,
  marathon: MARATHON,
};
