// The holidays of spring and summer (ADR-118): New Year's Day, Valentine's Day, the town's egg hunt, the first beach day
// and Flaunt's birthday. One card is played each year on the date; which one depends on the player's tier and what they have seen.
// Money is always `pay` (days of income), so every card fits every tier. Each pool has one town-sized card (maxTier Rising)
// and one famous-sized card (minTier Influencer); the rest are for everybody.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
import { tx } from '../../text/language';
import type { GameEvent } from '../events';
import { ch, dated, heat } from './kit';

const NEW_YEAR: GameEvent[] = [
  dated({
    id: 'new-year-sweep', maxTier: 'Rising', title: tx('New Year\'s Confetti', 'Konfeti Tahun Baru'), cast: tx('A neighbor with a broom', 'Tetangga yang membawa sapu'),
    expression: 'Neutral', stage: { place: 'city-street', kind: 'person' },
    story: tx('It\'s New Year\'s Day, and your street is covered in confetti. One neighbor is sweeping it up alone.', 'Hari ini Tahun Baru, dan jalan di depan rumahmu penuh konfeti. Seorang tetangga menyapunya sendirian.'),
    choices: [
      ch(tx('Sweep with them', 'Bantu menyapu'), tx('You clean the whole street together, and your neighbor tells everyone that you helped.', 'Kalian membersihkan jalan itu bersama, dan tetanggamu bercerita ke semua orang bahwa kamu membantu.'), { costSlots: 1, size: { fans: 1 }, change: { heat: -3 } }),
      ch(tx('Go back to sleep', 'Tidur lagi'), tx('You sleep until noon and start the year well rested.', 'Kamu tidur sampai siang dan memulai tahun ini dengan badan segar.'), { change: { heat: -5 } }),
      ch(tx('Film the messy street', 'Rekam jalannya'), tx('Your video does well, but some people ask why you didn\'t help.', 'Videomu ramai, tapi ada yang bertanya kenapa kamu tidak ikut membantu.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'new-year-first-customer', title: tx('First Customer of the Year', 'Pelanggan Pertama Tahun Ini'), cast: tx('A man who came second', 'Pria yang datang kedua'),
    expression: 'Shocked', stage: { place: 'bakery' },
    story: tx('You\'re the bakery\'s first customer on New Year\'s Day and win free bread all year. The man behind you got up early for it.', 'Kamu pelanggan pertama toko roti di Hari Tahun Baru, jadi kamu dapat roti gratis setahun. Pria di belakangmu sengaja bangun pagi demi hadiah itu.'),
    choices: [
      ch(tx('Keep the prize', 'Ambil hadiahnya'), tx('You save a lot of money on bread, but the man complains about you all over town.', 'Kamu jadi hemat uang roti, tapi pria itu mengeluhkanmu ke mana-mana.'), { pay: 1, size: { haters: 1 } }),
      ch(tx('Give him the prize', 'Berikan kepadanya'), tx('He\'s so happy that he tells every customer about you.', 'Dia senang sekali dan bercerita tentangmu ke setiap pelanggan.'), { size: { fans: 1 } }),
      ch(tx('Share the bread', 'Bagi dua rotinya'), tx('You each take half of the bread, and now you have breakfast together sometimes.', 'Kalian membagi rotinya, dan sekarang kadang-kadang kalian sarapan bersama.'), { pay: 0.4, change: { heat: -2 } }),
    ],
  }),
  dated({
    id: 'new-year-letter', title: tx('A Letter From Yourself', 'Surat dari Dirimu Sendiri'), cast: tx('A courier with a yellow envelope', 'Kurir yang membawa amplop kuning'),
    expression: 'Shocked', stage: { place: 'home' },
    story: tx('On New Year\'s Day, a courier brings you a letter. You wrote it to yourself at school when you were ten.', 'Di Hari Tahun Baru, seorang kurir mengantarkan surat. Kamu sendiri yang menulisnya di sekolah waktu berumur sepuluh tahun.'),
    choices: [
      ch(tx('Keep it private', 'Simpan untuk sendiri'), tx('You read it twice and put it in a drawer. You feel calm all day.', 'Kamu membacanya dua kali, lalu menyimpannya di laci. Seharian hatimu tenang.'), { change: { heat: -5 } }),
      ch(tx('Post it on Flaunt', 'Posting di Flaunt'), tx('Many people find it sweet, but a few make fun of what you wrote.', 'Banyak yang terharu membacanya, tapi ada juga yang mengejek isinya.'), { size: { fans: 2, haters: 1 }, feedPost: tx('got a letter today from me when i was 10 😭', 'hari ini dapet surat dari aku sendiri waktu umur 10 tahun 😭') }),
    ],
  }),
  dated({
    id: 'new-year-fortune', title: tx('A Bad New Year Prediction', 'Ramalan Buruk Tahun Baru'), cast: tx('A woman who tells fortunes', 'Seorang peramal wanita'),
    expression: 'Upset', stage: { place: 'city-park' },
    story: tx('A fortune teller stops you on New Year\'s Day. She says you\'ll have a bad year, but she can fix it for a fee.', 'Seorang peramal menghentikanmu di Hari Tahun Baru. Katanya tahunmu akan sial, tapi dia bisa mengubahnya kalau kamu membayar.'),
    choices: [
      ch(tx('Politely walk away', 'Pergi baik-baik'), tx('You wish her a happy new year and forget about the prediction by lunch.', 'Kamu mengucapkan selamat tahun baru, dan siangnya kamu sudah lupa soal ramalan itu.'), { change: { heat: -2 } }),
      ch(tx('Pay the fee', 'Bayar dia'), tx('She rings a small bell and says the year is fine now. You do feel better.', 'Dia membunyikan lonceng kecil dan bilang tahunmu sudah aman. Perasaanmu memang jadi lebih enak.'), { pay: -0.3, change: { heat: -6 } }),
      ch(tx('Film her prediction', 'Rekam ramalannya'), tx('Your video gets popular, and people share the bad predictions they got.', 'Videomu ramai, dan orang-orang ikut membagikan ramalan buruk mereka.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('She says you\'re hurting her business, and people take her side.', 'Dia bilang kamu merusak usahanya, dan orang-orang membelanya.'), size: { haters: 2 } } } }),
    ],
  }),
  dated({
    id: 'new-year-forgotten-list', minTier: 'Influencer', title: tx('Forgotten by Next Year?', 'Akan Dilupakan Tahun Ini'), cast: tx('A woman from the newspaper', 'Wartawan wanita dari koran'),
    expression: 'Shocked', stage: { place: 'city-street' },
    story: tx('A newspaper\'s New Year\'s Day list says everyone will forget you this year. Its reporter asks what you think.', 'Daftar Tahun Baru di sebuah koran menyebut tahun ini semua orang akan melupakanmu. Wartawannya meminta tanggapanmu.'),
    choices: [
      ch(tx('Laugh about it', 'Tertawa saja'), tx('She prints a photo of you laughing, and readers like you for it.', 'Dia memuat fotomu yang sedang tertawa, dan para pembaca jadi suka kepadamu.'), { size: { fans: 1 } }),
      ch(tx('Argue with the newspaper', 'Protes ke korannya'), tx('The newspaper says sorry. Your fans cheer, but other people say you can\'t take criticism.', 'Koran itu minta maaf. Fans-mu bersorak, tapi orang lain bilang kamu tidak bisa dikritik.'), { size: { fans: 2, haters: 1 }, change: heat(5, 'Outrage') }),
      ch(tx('Say you\'d enjoy that', 'Bilang kamu malah senang'), tx('You say a quiet year sounds nice. Reporters leave you alone, and so do some fans.', 'Kamu bilang setahun yang tenang terdengar enak. Wartawan berhenti mengejarmu, tapi sebagian fans juga pergi.'), { size: { fans: -1 }, change: { heat: -8 } }),
    ],
  }),
];

const VALENTINES: GameEvent[] = [
  dated({
    id: 'valentines-wrong-door', title: tx('Flowers for Next Door', 'Bunga untuk Tetangga'), cast: tx('A courier with a huge bouquet', 'Kurir dengan buket besar'),
    expression: 'Shocked', stage: { place: 'home' },
    story: tx('On Valentine\'s Day, a courier leaves a huge bouquet with you. The card has your neighbor\'s name on it.', 'Di Hari Valentine, seorang kurir menitipkan buket besar kepadamu. Nama di kartunya ternyata nama tetanggamu.'),
    choices: [
      ch(tx('Bring them next door', 'Antar ke tetangga'), tx('Your neighbor is very happy and gives you one of the roses.', 'Tetanggamu senang sekali dan memberimu setangkai mawar.'), { change: { heat: -5 } }),
      ch(tx('Take a photo first', 'Foto dulu'), tx('Your photo is popular, but your neighbor sees it first and the surprise is ruined.', 'Fotomu ramai, tapi tetanggamu melihatnya lebih dulu dan kejutannya gagal.'), { size: { fans: 2, haters: 1 }, feedPost: tx('not mine but look at these 😍💐', 'bukan punyaku sih tapi liat deh bunganya 😍💐') }),
    ],
  }),
  dated({
    id: 'valentines-card-stall', title: tx('The Valentine\'s Card Stall', 'Stan Kartu Valentine'), cast: tx('Two students with a pile of cards', 'Dua murid dengan setumpuk kartu'),
    expression: 'Happy', stage: { place: 'public-park' },
    story: tx('Students are selling handwritten Valentine\'s cards for a school trip. They have more orders than they can write.', 'Beberapa murid menjual kartu Valentine tulisan tangan untuk biaya karyawisata. Pesanannya terlalu banyak untuk mereka tulis sendiri.'),
    choices: [
      ch(tx('Write cards with them', 'Bantu menulis kartu'), tx('You write cards until your hand hurts. The students finish every order and thank you online.', 'Kamu menulis kartu sampai tanganmu pegal. Semua pesanan selesai, dan para murid berterima kasih kepadamu di Flaunt.'), { costSlots: 1, size: { fans: 2 } }),
      ch(tx('Buy one for Brian', 'Beli satu untuk Brian'), tx('Brian puts the card on his fridge and says it\'s the nicest one he has.', 'Brian menempel kartunya di kulkas dan bilang itu kartu terbagus yang dia punya.'), { pay: -0.2, change: { heat: -5 } }),
    ],
  }),
  dated({
    id: 'valentines-florist', maxTier: 'Rising', title: tx('The Florist\'s Busiest Day', 'Hari Tersibuk Toko Bunga'), cast: tx('A woman who owns the flower shop', 'Ibu pemilik toko bunga'),
    expression: 'Shocked', stage: { place: 'florist' },
    story: tx('It\'s Valentine\'s Day, and the florist\'s only helper is sick. She asks if you can work for her today.', 'Ini Hari Valentine, dan satu-satunya pegawai toko bunga sedang sakit. Pemiliknya memintamu bekerja hari ini.'),
    choices: [
      ch(tx('Say you can\'t', 'Bilang tidak bisa'), tx('She understands. You walk home slowly and enjoy a free day.', 'Dia mengerti. Kamu pulang dengan santai dan menikmati hari liburmu.'), { change: { heat: -3 } }),
      ch(tx('Take the shift', 'Terima kerjanya'), tx('You wrap flowers for hours. You\'re very tired, but she pays you well.', 'Kamu membungkus bunga berjam-jam. Kamu lelah sekali, tapi bayarannya besar.'), { pay: 1.2, costSlots: 1, change: heat(3, 'Burnout') }),
      ch(tx('Film the busy shop', 'Rekam tokonya'), tx('People like your video of the flowers, and some of them come to buy a bouquet.', 'Orang-orang suka video bungamu, dan beberapa datang membeli buket.'), { size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'valentines-soap-chocolate', title: tx('Valentine\'s Chocolate Tastes Like Soap', 'Cokelat Valentine Rasa Sabun'), cast: tx('A man who makes chocolate', 'Pria pembuat cokelat'),
    expression: 'Upset', stage: { place: 'cafe' },
    story: tx('A chocolate maker offers to pay you to recommend his Valentine\'s chocolates. They taste like soap.', 'Seorang pembuat cokelat mau membayarmu untuk merekomendasikan cokelat Valentine buatannya. Rasanya seperti sabun.'),
    choices: [
      ch(tx('Recommend them anyway', 'Tetap rekomendasikan'), tx('He pays you, but the people who bought the chocolates are angry at you.', 'Dia membayarmu, tapi orang-orang yang membeli cokelatnya marah kepadamu.'), { pay: 1.5, size: { haters: 2 } }),
      ch(tx('Tell him in private', 'Beri tahu dia langsung'), tx('He tastes one himself and goes back to the kitchen. He\'s thankful that you told him.', 'Dia mencicipinya sendiri, lalu kembali ke dapur. Dia berterima kasih karena kamu memberi tahu.'), { change: { heat: -3 } }),
      ch(tx('Post an honest review', 'Posting review jujur'), tx('People trust you more, but he says he\'ll call a lawyer.', 'Orang-orang makin percaya kepadamu, tapi dia mengancam akan memanggil pengacara.'), { size: { fans: 2 }, change: heat(6, 'Legal') }),
    ],
  }),
  dated({
    id: 'valentines-letter', title: tx('A Friend\'s Valentine\'s Letter', 'Surat Valentine untuk Teman'), cast: tx('A nervous friend with a pen', 'Teman yang gugup memegang pena'),
    expression: 'Neutral', stage: { place: 'cafe-terrace' },
    story: tx('A friend wants to give someone a Valentine\'s Day letter today, and asks you to write it.', 'Temanmu ingin memberi surat kepada seseorang di Hari Valentine ini, dan dia memintamu menuliskannya.'),
    choices: [
      ch(tx('Write the whole letter', 'Tuliskan semuanya'), tx('The letter works. Your friend tells everyone how well you write.', 'Suratnya berhasil. Temanmu bercerita ke semua orang bahwa tulisanmu bagus.'), { costSlots: 1, size: { fans: 2 }, rolled: { bad: { outcome: tx('The other person finds out that you wrote it. Your friend is angry and tells people it\'s your fault.', 'Orang itu tahu kamu yang menulisnya. Temanmu marah dan bilang ke orang-orang bahwa ini salahmu.'), size: { haters: 2 } } } }),
      ch(tx('Help them write it', 'Bantu dia menulis'), tx('The letter is short and a little strange, but your friend is proud of it.', 'Suratnya pendek dan agak aneh, tapi temanmu bangga.'), { change: { heat: -3 } }),
    ],
  }),
  dated({
    id: 'valentines-fan-mail', minTier: 'Influencer', title: tx('Four Bags of Valentine\'s Cards', 'Empat Karung Kartu Valentine'), cast: tx('A mail carrier with four big bags', 'Tukang pos dengan empat karung besar'),
    expression: 'Shocked', stage: { place: 'home', count: 1 },
    story: tx('A mail carrier brings you four big bags on Valentine\'s Day. They\'re full of cards from your fans.', 'Di Hari Valentine, tukang pos membawakanmu empat karung besar. Isinya kartu dari fans-mu.'),
    choices: [
      ch(tx('Answer every card', 'Balas semuanya'), tx('You write until late at night. You\'re exhausted, but your fans post your answers everywhere.', 'Kamu menulis sampai larut malam. Kamu kelelahan, tapi fans-mu memposting balasanmu di mana-mana.'), { costSlots: 1, size: { fans: 3 }, change: heat(6, 'Burnout') }),
      ch(tx('Read some on stream', 'Bacakan beberapa saat live'), tx('The stream is popular, but fans whose cards you didn\'t read feel left out.', 'Live-nya ramai, tapi fans yang kartunya tidak dibacakan merasa diabaikan.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Pay for printed replies', 'Cetak kartu balasan'), tx('Every fan gets the same printed card from you, and most of them are happy.', 'Semua fans menerima kartu cetak yang sama darimu, dan kebanyakan dari mereka senang.'), { pay: -0.8, size: { fans: 2 } }),
    ],
  }),
];

const EGG_HUNT: GameEvent[] = [
  dated({
    id: 'egg-hunt-empty-basket', title: tx('An Empty Egg Basket', 'Keranjang Telur yang Kosong'), cast: tx('A kid with an empty basket', 'Anak kecil dengan keranjang kosong'),
    expression: 'Neutral', stage: { place: 'city-park' },
    story: tx('You\'re winning the town\'s egg hunt. A kid next to you hasn\'t found a single egg.', 'Kamu hampir menang di lomba cari telur kota. Anak kecil di sebelahmu belum menemukan satu telur pun.'),
    choices: [
      ch(tx('Give away your eggs', 'Berikan telurmu'), tx('The kid wins the hunt and proudly shows you the prize.', 'Anak itu menang dan dengan bangga menunjukkan hadiahnya kepadamu.'), { change: { heat: -5 } }),
      ch(tx('Win the hunt', 'Menangkan lombanya'), tx('You win the cash prize, but the kid cries and the parents are annoyed.', 'Kamu memenangkan hadiah uangnya, tapi anak itu menangis dan para orang tua kesal.'), { pay: 0.8, size: { haters: 1 } }),
    ],
  }),
  dated({
    id: 'egg-hunt-golden-egg', title: tx('The Golden Egg', 'Telur Emas'), cast: tx('An organizer with a basket', 'Panitia yang membawa keranjang'),
    expression: 'Happy', stage: { place: 'public-park' },
    story: tx('Nobody at the egg hunt can find the golden egg, and it has the biggest prize. You see it high up in a tree.', 'Di lomba cari telur, belum ada yang menemukan telur emas berhadiah terbesar. Kamu melihatnya di atas pohon tinggi.'),
    choices: [
      ch(tx('Climb the tree', 'Panjat pohonnya'), tx('You reach the egg and win the biggest prize.', 'Kamu berhasil mengambil telurnya dan memenangkan hadiah terbesar.'), { pay: 1.5, hiddenCost: true, rolled: { bad: { outcome: tx('A branch breaks under you, and you have to pay for the damaged tree.', 'Dahan yang kamu injak patah, dan kamu harus mengganti kerusakan pohonnya.'), pay: -0.6, change: heat(3, 'Legal') } } }),
      ch(tx('Tell everyone', 'Beri tahu semua orang'), tx('The organizer gets a ladder, and people thank you for finding the egg.', 'Panitia mengambil tangga, dan orang-orang berterima kasih karena kamu menemukan telurnya.'), { size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'egg-hunt-old-egg', title: tx('Last Year\'s Egg', 'Telur Tahun Lalu'), cast: tx('A curious child holding their nose', 'Anak yang penasaran sambil menutup hidung'),
    expression: 'Upset', stage: { place: 'garden' },
    story: tx('At the town\'s egg hunt, you find a real egg from last year. A child wants you to open it.', 'Di lomba cari telur kota, kamu menemukan telur asli dari tahun lalu. Seorang anak memintamu membukanya.'),
    choices: [
      ch(tx('Bury it far away', 'Kubur jauh-jauh'), tx('You bury the egg behind the garden, and the hunt goes on without any trouble.', 'Kamu mengubur telurnya di belakang taman, dan lombanya berjalan lancar.'), { change: { heat: -4 } }),
      ch(tx('Film yourself opening it', 'Buka sambil direkam'), tx('The smell empties the garden. Your video is popular, but the other players are angry.', 'Baunya membuat semua orang pergi dari taman. Videomu ramai, tapi peserta lain marah.'), { size: { fans: 2, haters: 1 }, feedPost: tx('do not open an egg from last year', 'jangan pernah buka telur dari tahun lalu') }),
    ],
  }),
  dated({
    id: 'egg-hunt-hide-eggs', maxTier: 'Rising', title: tx('Two Hundred Eggs to Hide', 'Dua Ratus Telur untuk Disembunyikan'), cast: tx('An organizer with boxes of eggs', 'Panitia dengan kotak-kotak telur'),
    expression: 'Shocked', stage: { place: 'public-park' },
    story: tx('The town\'s egg hunt starts soon, and nobody has hidden the eggs. The organizer offers to pay you to do it.', 'Lomba cari telur kota sebentar lagi mulai, tapi telurnya belum disembunyikan. Panitia mau membayarmu untuk melakukannya.'),
    choices: [
      ch(tx('Hide all the eggs', 'Sembunyikan semua telurnya'), tx('You hide every egg in time, and the organizer pays you.', 'Kamu selesai menyembunyikan semua telur tepat waktu, dan panitia membayarmu.'), { pay: 1.2, costSlots: 1 }),
      ch(tx('Just join the hunt', 'Ikut lombanya saja'), tx('The organizer hides the eggs alone, and you have a relaxing time looking for them.', 'Panitia menyembunyikan telurnya sendiri, dan kamu mencarinya dengan santai.'), { change: { heat: -4 } }),
      ch(tx('Post for help', 'Minta bantuan di Flaunt'), tx('Lots of people come to help. Now they all know where the eggs are, and the other families are annoyed.', 'Banyak orang datang membantu. Karena mereka jadi tahu tempat telurnya, keluarga lain kesal.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'egg-hunt-rabbit', title: tx('The Egg Hunt Rabbit Is Tired', 'Kelinci Lomba Telur Kelelahan'), cast: tx('A tired man who plays the rabbit', 'Pria lelah yang berperan jadi kelinci'),
    expression: 'Shocked', stage: { place: 'city-park' },
    story: tx('The man who plays the rabbit at the egg hunt needs a break. He asks you to wear the costume for him.', 'Pria yang jadi kelinci di lomba cari telur butuh istirahat. Dia memintamu menggantikannya memakai kostum.'),
    choices: [
      ch(tx('Wear the costume', 'Pakai kostumnya'), tx('Children follow you everywhere for an hour. It\'s very hot inside, but the photos are popular.', 'Selama satu jam anak-anak mengikutimu ke mana-mana. Di dalam kostum panas sekali, tapi fotonya ramai.'), { size: { fans: 2 }, change: heat(5, 'Burnout'), feedPost: tx('yes that was me in the rabbit costume 🐰', 'iya yang jadi kelinci tadi itu aku 🐰') }),
      ch(tx('Buy him a drink', 'Belikan dia minum'), tx('He rests with you in the shade for a while, then goes back to work.', 'Dia istirahat bersamamu di tempat teduh, lalu kembali bekerja.'), { pay: -0.2, change: { heat: -5 } }),
    ],
  }),
  dated({
    id: 'egg-hunt-fight', title: tx('A Fight Over One Egg', 'Berebut Satu Telur'), cast: tx('Two parents holding the same egg', 'Dua orang tua memegang telur yang sama'),
    expression: 'Shocked', stage: { place: 'city-park' },
    story: tx('Two parents at the town\'s egg hunt grabbed the same egg. They\'re shouting, and neither will let go.', 'Di lomba cari telur kota, dua orang tua mengambil telur yang sama. Mereka saling berteriak dan tidak ada yang mau melepaskannya.'),
    choices: [
      ch(tx('Offer your own egg', 'Tawarkan telurmu'), tx('Now they have one egg each, and they both say sorry to their children.', 'Sekarang mereka punya satu telur masing-masing, dan keduanya minta maaf kepada anak mereka.'), { change: { heat: -3 } }),
      ch(tx('Film the fight', 'Rekam pertengkarannya'), tx('The video spreads fast, and both parents are angry at you for posting it.', 'Videonya cepat menyebar, dan kedua orang tua itu marah karena kamu mempostingnya.'), { size: { fans: 2, haters: 1 }, change: heat(5, 'Outrage') }),
      ch(tx('Choose a winner', 'Tentukan pemenangnya'), tx('They accept your decision, and the people watching clap for you.', 'Mereka menerima keputusanmu, dan orang-orang yang menonton bertepuk tangan.'), { size: { fans: 1 }, rolled: { bad: { outcome: tx('The losing parent says you cheated and tells the whole park.', 'Orang tua yang kalah bilang kamu curang dan memberi tahu semua orang di taman.'), size: { haters: 2 } } } }),
    ],
  }),
  dated({
    id: 'egg-hunt-prize', minTier: 'Influencer', title: tx('You\'re the Egg Hunt Prize', 'Kamu Hadiah Lomba Telur'), cast: tx('The mayor with a big poster', 'Wali kota dengan poster besar'),
    expression: 'Shocked', stage: { place: 'public-park', kind: 'person' },
    story: tx('The first prize in this year\'s egg hunt is a day with you, but nobody asked you. The mayor hopes you\'ll agree.', 'Hadiah utama lomba cari telur tahun ini adalah sehari bersamamu, padahal kamu belum ditanya. Wali kota berharap kamu setuju.'),
    choices: [
      ch(tx('Refuse to do it', 'Tolak'), tx('The mayor has to cancel the prize. Some families are disappointed, but you get a free day.', 'Wali kota harus membatalkan hadiahnya. Beberapa keluarga kecewa, tapi harimu jadi bebas.'), { size: { haters: 1 }, change: { heat: -6 } }),
      ch(tx('Spend the day together', 'Temani pemenangnya'), tx('The winner takes you to lunch with the whole family, and they post about it all day.', 'Pemenangnya mengajakmu makan siang bersama seluruh keluarganya, dan mereka memposting soal itu seharian.'), { costSlots: 1, size: { fans: 2 } }),
      ch(tx('Pay for another prize', 'Belikan hadiah lain'), tx('You buy the winner a new bicycle, and the mayor thanks you in front of everyone.', 'Kamu membelikan pemenangnya sepeda baru, dan wali kota berterima kasih kepadamu di depan semua orang.'), { pay: -0.6, size: { fans: 1 } }),
    ],
  }),
];

const BEACH_DAY: GameEvent[] = [
  dated({
    id: 'beach-day-crushed-castle', title: tx('You Crushed a Sandcastle', 'Kamu Merusak Istana Pasir'), cast: tx('A kid with a bucket', 'Anak kecil dengan ember'),
    expression: 'Shocked', stage: { place: 'beach' },
    story: tx('It\'s the first beach day of summer. You trip over your towel and fall on a kid\'s sandcastle.', 'Ini hari pantai pertama di musim panas. Kamu tersandung handuk dan jatuh menimpa istana pasir seorang anak.'),
    choices: [
      ch(tx('Build a new one', 'Buatkan yang baru'), tx('You build a bigger castle together, and people stop to take pictures of it.', 'Kalian membuat istana yang lebih besar, dan orang-orang berhenti untuk memotretnya.'), { costSlots: 1, size: { fans: 1 }, change: { heat: -3 } }),
      ch(tx('Buy them ice cream', 'Belikan es krim'), tx('The kid chooses the biggest ice cream and forgives you right away.', 'Anak itu memilih es krim paling besar dan langsung memaafkanmu.'), { pay: -0.2, change: { heat: -4 } }),
      ch(tx('Post the fall', 'Posting jatuhnya'), tx('Your fall is popular, but people feel sorry for the kid.', 'Video jatuhmu ramai, tapi orang-orang kasihan kepada anak itu.'), { size: { fans: 2, haters: 1 }, feedPost: tx('first beach day and i already broke a sandcastle 😭', 'baru hari pertama ke pantai udah ngerusak istana pasir orang 😭') }),
    ],
  }),
  dated({
    id: 'beach-day-umbrella', title: tx('The Last Beach Umbrella', 'Payung Pantai Terakhir'), cast: tx('Two parents with a big cooler', 'Dua orang tua dengan kotak es besar'),
    expression: 'Neutral', stage: { place: 'beach' },
    story: tx('On the first hot day of summer, the beach has one umbrella left. You and a family reach it together.', 'Di hari panas pertama musim ini, hanya tersisa satu payung di pantai. Kamu dan sebuah keluarga sampai di sana bersamaan.'),
    choices: [
      ch(tx('Take the umbrella', 'Ambil payungnya'), tx('You nap in the shade all afternoon, while the family tells people how rude you are.', 'Kamu tidur siang di tempat teduh, sementara keluarga itu bilang ke orang-orang bahwa kamu tidak sopan.'), { change: { heat: -7 }, size: { haters: 1 } }),
      ch(tx('Let them have it', 'Biarkan mereka memakainya'), tx('The family says nice things about you online, but you get sunburned.', 'Keluarga itu memujimu di Flaunt, tapi kulitmu terbakar matahari.'), { size: { fans: 1 }, change: heat(3, 'Burnout') }),
      ch(tx('Share the shade', 'Berteduh bersama'), tx('You all fit if nobody moves, and they give you a cold drink.', 'Semuanya muat asalkan tidak ada yang bergerak, dan mereka memberimu minuman dingin.'), { change: { heat: -3 } }),
    ],
  }),
  dated({
    id: 'beach-day-melting', title: tx('Everything Is Melting', 'Semuanya Meleleh'), cast: tx('A man who sells ice cream', 'Pria penjual es krim'),
    expression: 'Shocked', stage: { place: 'beach' },
    story: tx('The beach is full on the first hot day of summer. The ice cream seller\'s freezer breaks, and everything is melting.', 'Pantai penuh di hari panas pertama musim ini. Freezer penjual es krim rusak, dan semua es krimnya mulai meleleh.'),
    choices: [
      ch(tx('Eat what you can', 'Makan sebanyak mungkin'), tx('He gives you six for free. You lie on the sand and do nothing for an hour.', 'Dia memberimu enam es krim gratis. Setelah itu kamu rebahan di pasir selama satu jam.'), { change: { heat: -4 } }),
      ch(tx('Buy all of it', 'Beli semuanya'), tx('You give free ice cream to the whole beach, and people post about it all day.', 'Kamu membagikan es krim gratis ke seluruh pantai, dan orang-orang memposting soal itu seharian.'), { pay: -0.8, size: { fans: 2 } }),
      ch(tx('Call people over', 'Panggil orang-orang'), tx('You shout until a long line forms, and he sells almost everything.', 'Kamu berteriak sampai antreannya panjang, dan hampir semua es krimnya terjual.'), { size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'beach-day-ring', title: tx('A Ring in the Sand', 'Cincin di Dalam Pasir'), cast: tx('A woman digging in the sand', 'Wanita yang menggali pasir'),
    expression: 'Upset', stage: { place: 'beach' },
    story: tx('It\'s the first beach day of summer. A woman has lost her grandmother\'s ring in the sand and asks for help.', 'Ini hari pantai pertama di musim panas. Seorang wanita kehilangan cincin neneknya di pasir dan meminta bantuan.'),
    choices: [
      ch(tx('Dig with her', 'Ikut menggali'), tx('You find the ring just before dark, and she tells everyone about you.', 'Kamu menemukan cincinnya sebelum gelap, dan dia bercerita tentangmu ke semua orang.'), { costSlots: 1, size: { fans: 2 }, rolled: { bad: { outcome: tx('You dig until dark and find only bottle caps. She thanks you anyway.', 'Kamu menggali sampai gelap dan hanya menemukan tutup botol. Dia tetap berterima kasih.'), change: heat(3, 'Burnout') } } }),
      ch(tx('Wish her luck', 'Doakan semoga ketemu'), tx('You go for a swim, and later you see her leave with the ring on.', 'Kamu pergi berenang, dan belakangan kamu melihatnya pulang dengan cincin itu di jarinya.'), { change: { heat: -4 } }),
      ch(tx('Rent a metal detector', 'Sewa detektor logam'), tx('The machine finds the ring in ten minutes, and the people nearby clap.', 'Alat itu menemukan cincinnya dalam sepuluh menit, dan orang-orang di sekitar bertepuk tangan.'), { pay: -0.5, size: { fans: 2 } }),
    ],
  }),
  dated({
    id: 'beach-day-volleyball', title: tx('One Volleyball Player Short', 'Kurang Satu Pemain Voli'), cast: tx('Three strangers with a volleyball', 'Tiga orang asing dengan bola voli'),
    expression: 'Happy', stage: { place: 'beach' },
    story: tx('Everyone is at the beach for the first hot day of summer. Three strangers need one more player for volleyball.', 'Semua orang pergi ke pantai di hari panas pertama musim ini. Tiga orang yang tidak kamu kenal butuh satu pemain lagi untuk main voli.'),
    choices: [
      ch(tx('Join the game', 'Ikut main'), tx('You score the last point, and someone\'s video of it gets popular.', 'Kamu mencetak poin terakhir, dan video yang direkam seseorang jadi ramai.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You hit the ball into a family\'s lunch, and they\'re angry at you.', 'Kamu memukul bola ke bekal makan siang sebuah keluarga, dan mereka marah kepadamu.'), size: { haters: 1 } } } }),
      ch(tx('Film them playing', 'Rekam permainannya'), tx('They play two against one, and your video gets a few new fans.', 'Mereka main dua lawan satu, dan videomu mendatangkan beberapa fans baru.'), { size: { fans: 1 } }),
      ch(tx('Stay in the shade', 'Tetap di tempat teduh'), tx('You sleep on your towel while they look for someone else.', 'Kamu tidur di atas handuk sementara mereka mencari orang lain.'), { change: { heat: -5 } }),
    ],
  }),
  dated({
    id: 'beach-day-trash', maxTier: 'Rising', title: tx('Trash After Beach Day', 'Sampah di Hari Pantai'), cast: tx('A city worker with trash bags', 'Petugas kota dengan kantong sampah'),
    expression: 'Upset', stage: { place: 'beach', kind: 'person' },
    story: tx('People left trash all over the beach on the first hot day of summer. A city worker pays anyone who helps clean up.', 'Di hari panas pertama musim ini, pantai jadi penuh sampah. Petugas kota membayar siapa saja yang mau membantu membersihkannya.'),
    choices: [
      ch(tx('Clean up for pay', 'Bantu bersihkan'), tx('You fill twelve bags with trash, and you get paid for each one.', 'Kamu mengisi dua belas kantong sampah dan dibayar untuk setiap kantong.'), { pay: 1.1, costSlots: 1 }),
      ch(tx('Go for a swim', 'Pergi berenang'), tx('The sea is clean and cool, and you have it almost to yourself.', 'Lautnya bersih dan sejuk, dan hampir tidak ada orang lain di sana.'), { change: { heat: -4 } }),
      ch(tx('Post the trash', 'Posting sampahnya'), tx('People agree with your post, but the ones who left the trash are angry.', 'Banyak yang setuju dengan post-mu, tapi orang-orang yang membuang sampah di sana marah.'), { size: { fans: 2, haters: 1 } }),
    ],
  }),
  dated({
    id: 'beach-day-crowd', minTier: 'Influencer', title: tx('You\'re Blocking the Lifeguard', 'Kamu Menghalangi Penjaga Pantai'), cast: tx('A beach rescuer with a whistle', 'Penjaga pantai dengan peluit'),
    expression: 'Shocked', mood: 'trouble', stage: { place: 'beach', kind: 'person' },
    story: tx('You go to the beach on the first hot day of summer. So many fans surround you that the lifeguard can\'t see the sea.', 'Kamu ke pantai di hari panas pertama musim ini. Fans yang mengerumunimu begitu banyak sampai penjaga pantai tidak bisa melihat laut.'),
    choices: [
      ch(tx('Hide under a hat', 'Sembunyi di balik topi'), tx('You walk to the far end of the beach, and nobody recognizes you there.', 'Kamu berjalan ke ujung pantai, dan tidak ada yang mengenalimu di sana.'), { change: { heat: -6 }, rolled: { bad: { outcome: tx('Fans recognize your walk and follow you along the whole beach.', 'Fans mengenali cara jalanmu dan mengikutimu di sepanjang pantai.'), change: heat(5, 'Obsession') } } }),
      ch(tx('Move the crowd away', 'Ajak fans pindah'), tx('You take photos with everyone in the parking lot, and it takes hours.', 'Kamu berfoto dengan semua orang di tempat parkir, dan itu butuh berjam-jam.'), { costSlots: 1, size: { fans: 2 } }),
      ch(tx('Stay where you are', 'Tetap di situ'), tx('Your fans love it, but the lifeguard reports you and people call you selfish.', 'Fans-mu senang, tapi penjaga pantai melaporkanmu dan orang-orang menyebutmu egois.'), { size: { fans: 3, haters: 2 }, change: heat(6, 'Legal') }),
    ],
  }),
];

const FLAUNT_DAY: GameEvent[] = [
  dated({
    id: 'flaunt-day-cake', title: tx('Flaunt\'s Birthday Cake', 'Kue Ulang Tahun Flaunt'), cast: tx('A woman holding a cake knife', 'Wanita yang memegang pisau kue'),
    expression: 'Shocked', stage: { place: 'shopping-mall' },
    story: tx('It\'s Flaunt\'s birthday, and the mall has a cake shaped like its mascot. A woman asks you to cut the first piece.', 'Flaunt berulang tahun, dan di mal ada kue berbentuk maskotnya. Seorang wanita memintamu memotong bagian pertama.'),
    choices: [
      ch(tx('Cut the face', 'Potong mukanya'), tx('A child screams. The video is popular, but some people say you were mean to the mascot.', 'Seorang anak menjerit. Videonya ramai, tapi ada yang bilang kamu jahat kepada maskotnya.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Cut a foot', 'Potong kakinya'), tx('Nobody minds, so you eat your piece in peace.', 'Tidak ada yang keberatan, jadi kamu makan kuenya dengan tenang.'), { change: { heat: -4 } }),
    ],
  }),
  dated({
    id: 'flaunt-day-first-post', title: tx('Your First Post Is Back', 'Post Pertamamu Muncul Lagi'), cast: tx('Your very first post', 'Post pertamamu'),
    expression: 'Upset', stage: { place: 'home' },
    story: tx('For its birthday, Flaunt shows everyone\'s first post again. Yours is embarrassing.', 'Untuk merayakan ulang tahunnya, Flaunt menampilkan lagi post pertama semua orang. Punyamu memalukan.'),
    choices: [
      ch(tx('Make it again', 'Buat ulang'), tx('You copy the old post exactly, and people love comparing the two.', 'Kamu membuat ulang post itu semirip mungkin, dan orang-orang senang membandingkan keduanya.'), { costSlots: 1, size: { fans: 2 }, feedPost: tx('made my first post again. nothing changed', 'bikin ulang post pertamaku. ternyata sama aja') }),
      ch(tx('Do nothing', 'Biarkan saja'), tx('A few people tease you, and a few new people follow you because of it.', 'Ada yang meledekmu, dan ada juga beberapa orang baru yang follow kamu karena post itu.'), { size: { fans: 1 } }),
      ch(tx('Delete it', 'Hapus'), tx('The post is gone, and you stop worrying about it.', 'Post itu sudah hilang, dan kamu tidak memikirkannya lagi.'), { change: { heat: -4 } }),
    ],
  }),
  dated({
    id: 'flaunt-day-shirts', title: tx('Happy Birthday, "Flont"', 'Selamat Ulang Tahun, "Flont"'), cast: tx('A man with boxes of shirts', 'Pria dengan kardus-kardus kaus'),
    expression: 'Shocked', stage: { place: 'night-market' },
    story: tx('A man printed three hundred shirts to sell on Flaunt\'s birthday. They all say "Flont".', 'Seorang pria mencetak tiga ratus kaus untuk dijual di hari ulang tahun Flaunt. Tulisannya "Flont" semua.'),
    choices: [
      ch(tx('Tell him quietly', 'Beri tahu pelan-pelan'), tx('He hadn\'t noticed. He thanks you and starts painting in the missing letters.', 'Dia baru sadar. Dia berterima kasih dan mulai memperbaiki tulisannya dengan cat.'), { change: { heat: -3 } }),
      ch(tx('Buy one and post', 'Beli lalu posting'), tx('Your photo in the shirt is popular, and people ask where to buy one.', 'Fotomu memakai kaus itu ramai, dan orang-orang bertanya belinya di mana.'), { pay: -0.3, size: { fans: 2 }, feedPost: tx('happy birthday flont 🎂', 'selamat ulang tahun flont 🎂') }),
      ch(tx('Help him sell them', 'Bantu dia berjualan'), tx('You sell them as a joke all day, and he gives you a share.', 'Seharian kamu menjualnya sebagai kaus lucu-lucuan, dan dia memberimu bagian.'), { pay: 1.3, costSlots: 1 }),
    ],
  }),
  dated({
    id: 'flaunt-day-outage', title: tx('Flaunt Is Down', 'Flaunt Tidak Bisa Dibuka'), cast: tx('Three confused neighbors', 'Tiga tetangga yang kebingungan'),
    expression: 'Shocked', stage: { place: 'city-street', kind: 'person', count: 2 },
    story: tx('Flaunt stops working on its own birthday. Your neighbors come outside and don\'t know what to do.', 'Flaunt tidak bisa dibuka tepat di hari ulang tahunnya. Para tetanggamu keluar rumah dan bingung mau melakukan apa.'),
    choices: [
      ch(tx('Have dinner together', 'Makan malam bersama'), tx('Everyone brings food outside. When Flaunt works again, nobody checks it for an hour.', 'Semua orang membawa makanan ke luar. Saat Flaunt normal lagi, selama satu jam tidak ada yang membukanya.'), { change: { heat: -7 } }),
      ch(tx('Make a paper Flaunt', 'Buat Flaunt dari kertas'), tx('You and your neighbors tape handwritten posts to a wall all day. Photos of it are popular once Flaunt works again.', 'Seharian kamu dan para tetangga menempel post tulisan tangan di tembok. Setelah Flaunt normal, foto tembok itu jadi ramai.'), { costSlots: 1, size: { fans: 2 }, feedPost: tx('flaunt was down so we used a wall', 'flaunt-nya error jadi tadi kita pake tembok') }),
      ch(tx('Keep refreshing', 'Coba buka terus'), tx('You\'re one of the first people back, so many people see your post, but you\'re worn out.', 'Kamu termasuk yang pertama bisa masuk, jadi post-mu dilihat banyak orang, tapi kamu capek sekali.'), { size: { fans: 1 }, change: heat(3, 'Burnout') }),
    ],
  }),
  dated({
    id: 'flaunt-day-neighbor-joins', title: tx('Your Neighbor Wants to Join', 'Tetanggamu Mau Ikut Flaunt'), cast: tx('An old man from next door', 'Kakek dari rumah sebelah'),
    expression: 'Happy', stage: { place: 'home' },
    story: tx('The old man next door hears that it\'s Flaunt\'s birthday. He wants to post something too and asks you for help.', 'Kakek sebelah rumah mendengar bahwa Flaunt berulang tahun. Dia juga ingin memposting sesuatu dan meminta bantuanmu.'),
    choices: [
      ch(tx('Teach him slowly', 'Ajari pelan-pelan'), tx('He learns to post by evening, and his first photo is of you.', 'Sorenya dia sudah bisa memposting, dan foto pertamanya adalah foto kamu.'), { costSlots: 1, size: { fans: 1 }, change: { heat: -4 } }),
      ch(tx('Lend him your account', 'Pinjamkan akunmu'), tx('He posts a photo of his tomatoes, and your followers love it.', 'Dia memposting foto tomatnya, dan followers-mu suka sekali.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('He uses your account to complain about the other neighbors, and they blame you.', 'Dia memakai akunmu untuk mengeluhkan tetangga lain, dan kamu yang disalahkan.'), size: { haters: 2 } } } }),
      ch(tx('Give him a card', 'Beri dia kartu ucapan'), tx('He writes his birthday wish on paper, and you promise to send it to Flaunt.', 'Dia menulis ucapan ulang tahunnya di kertas, dan kamu berjanji mengirimkannya ke Flaunt.'), { change: { heat: -2 } }),
    ],
  }),
  dated({
    id: 'flaunt-day-quiz', maxTier: 'Rising', title: tx('The Flaunt Birthday Quiz', 'Kuis Ulang Tahun Flaunt'), cast: tx('The cafe owner with quiz cards', 'Pemilik kafe dengan kartu kuis'),
    expression: 'Happy', stage: { place: 'cafe' },
    story: tx('A cafe in town is having a quiz night for Flaunt\'s birthday. The owner needs someone to ask the questions.', 'Sebuah kafe di kotamu mengadakan malam kuis untuk ulang tahun Flaunt. Pemiliknya butuh orang untuk membacakan pertanyaan.'),
    choices: [
      ch(tx('Host the quiz', 'Jadi pembawa acara'), tx('You read questions all evening, and the owner pays you at the end.', 'Kamu membacakan pertanyaan sepanjang malam, dan pemilik kafe membayarmu setelah selesai.'), { pay: 1.2, costSlots: 1 }),
      ch(tx('Just watch and eat', 'Menonton sambil makan'), tx('You sit at the back with free snacks and have a quiet evening.', 'Kamu duduk di belakang dengan camilan gratis dan menikmati malam yang tenang.'), { change: { heat: -4 } }),
      ch(tx('Join as a player', 'Ikut jadi peserta'), tx('You finish second, and the other players follow you on Flaunt.', 'Kamu dapat juara dua, dan peserta lain follow kamu di Flaunt.'), { size: { fans: 1 } }),
    ],
  }),
  dated({
    id: 'flaunt-day-speech', minTier: 'Influencer', title: tx('Flaunt\'s Birthday Speech', 'Pidato Ulang Tahun Flaunt'), cast: tx('An organizer with a printed speech', 'Panitia dengan naskah pidato'),
    expression: 'Neutral', stage: { place: 'hotel-lobby' },
    story: tx('Flaunt asks you to speak at its birthday party. Other creators want you to say that Flaunt pays them too little.', 'Flaunt memintamu berpidato di pesta ulang tahunnya. Kreator lain ingin kamu bilang bahwa bayaran dari Flaunt terlalu kecil.'),
    choices: [
      ch(tx('Read Flaunt\'s speech', 'Baca naskah dari Flaunt'), tx('You thank Flaunt for everything and get paid well. Many creators are disappointed in you.', 'Kamu berterima kasih kepada Flaunt dan dibayar besar. Banyak kreator kecewa kepadamu.'), { pay: 2, size: { haters: 2 } }),
      ch(tx('Support the other creators', 'Bela kreator lain'), tx('You say that the pay is too low. Creators everywhere thank you, but Flaunt is angry.', 'Kamu bilang bayarannya terlalu kecil. Para kreator berterima kasih, tapi Flaunt marah.'), { size: { fans: 3 }, change: heat(8, 'Outrage') }),
      ch(tx('Say you\'re busy', 'Bilang kamu sibuk'), tx('Someone else gives the speech, and you spend the evening at home.', 'Orang lain yang berpidato, dan kamu menghabiskan malam di rumah.'), { change: { heat: -5 } }),
    ],
  }),
];

/** Pool (config/calendarConfig.ts) → its cards. */
export const WARM_HOLIDAYS: Record<string, GameEvent[]> = {
  'new-year': NEW_YEAR, valentines: VALENTINES, 'egg-hunt': EGG_HUNT, 'beach-day': BEACH_DAY, 'flaunt-day': FLAUNT_DAY,
};
