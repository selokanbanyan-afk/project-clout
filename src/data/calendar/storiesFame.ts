// ─────────────────────────────────────────────────────────────
// SEASON STORIES: FAME (ADR-118). Twelve situations that each run
// about a week: an opening card, a harder middle, and one of two
// endings. Six are for Rising to Celebrity (TV, books, other
// creators), six for Influencer and up (statues, ministers, crowds).
//
//   documentary-week · cook-week · creator-match · ghost-book ·
//   crew-strike · silent-retreat      Rising to Celebrity
//   old-messages · your-street · wax-figure · talking-toy ·
//   museum-phone · minister-video     Influencer and up
//
// The days between the cards come from STORY_GAPS (calendarConfig.ts).
// A text must be true for every choice that leads to its card.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { ch, dated, heat, next, type SeasonStory } from './kit';

// ── Rising to Celebrity ──────────────────────────────────────

const DOCUMENTARY: SeasonStory = {
  id: 'documentary-week', minTier: 'Rising', maxTier: 'Celebrity', cards: [
    dated({
      id: 'documentary-week-1', title: tx('A Film Crew Follows You', 'Kamu Diikuti Kru Film'), cast: tx('A film director and two camera operators', 'Sutradara film dan dua juru kamera'), expression: 'Shocked', stage: { who: 'film-director', body: 'feminine', place: 'home' },
      story: tx('A director wants to follow you for a week and make a documentary about your real life.', 'Seorang sutradara ingin mengikutimu selama seminggu untuk membuat film dokumenter tentang kehidupan aslimu.'),
      choices: [
        ch(tx('Let them film everything', 'Biarkan mereka merekam semuanya'), tx('They pay you well, but they film you from breakfast to bedtime.', 'Bayarannya bagus, tapi kamu direkam dari sarapan sampai mau tidur.'), { pay: 0.8, change: heat(5, 'Burnout'), followUp: 'documentary-week-2' }),
        ch(tx('Allow afternoons only', 'Izinkan siang saja'), tx('They pay you less, but your mornings and evenings stay private.', 'Bayarannya lebih kecil, tapi pagi dan malammu tetap milikmu sendiri.'), { pay: 0.3, followUp: 'documentary-week-2' }),
        ch(tx('Turn them down', 'Tolak tawarannya'), tx('They follow a street magician instead, and you have a quiet week.', 'Mereka jadi mengikuti seorang pesulap jalanan, dan minggumu tenang.'), { change: { heat: -5 } }),
      ],
    }),
    next({
      id: 'documentary-week-2', title: tx('Your Life Is Too Boring', 'Hidupmu Terlalu Membosankan'), cast: tx('A film director and a tired camera operator', 'Sutradara film dan juru kamera yang mengantuk'), expression: 'Upset', stage: { who: 'film-director', body: 'feminine', place: 'home', count: 2 },
      because: tx('You agreed to the documentary', 'Kamu setuju ikut film dokumenter'),
      story: tx('The director says nothing interesting has happened yet. She wants you to fake a fight with a friend.', 'Kata sutradaranya, belum ada kejadian yang menarik. Dia ingin kamu pura-pura bertengkar dengan teman.'),
      choices: [
        ch(tx('Stay boring', 'Tetap membosankan'), tx('You fold laundry for a whole afternoon, and the camera operator falls asleep.', 'Kamu melipat cucian sepanjang siang, sampai juru kameranya ketiduran.'), { change: { heat: -4 }, followUp: 'documentary-week-3b' }),
        ch(tx('Fake the fight', 'Pura-pura bertengkar'), tx('You and a friend shout about a sandwich until the neighbors complain, and the director pays you extra.', 'Kamu dan temanmu saling teriak soal roti lapis sampai tetangga protes, dan sutradaranya memberimu bayaran tambahan.'), { pay: 0.5, change: heat(4, 'Outrage'), followUp: 'documentary-week-3a' }),
        ch(tx('Tell them something true', 'Ceritakan hal yang jujur'), tx('You talk about the week you almost stopped posting. It is hard to say, and the crew listens.', 'Kamu bercerita tentang minggu saat kamu hampir berhenti membuat post. Berat rasanya, dan semua kru mendengarkan.'), { size: { fans: 1 }, change: heat(3, 'Burnout'), followUp: 'documentary-week-3b' }),
      ],
    }),
    next({
      id: 'documentary-week-3a', title: tx('Everyone Saw the Fight', 'Semua Orang Melihat Pertengkaran Itu'), cast: tx('Your friend, looking worried', 'Temanmu yang kelihatan cemas'), expression: 'Shocked', stage: { place: 'cafe' }, mood: 'trouble',
      because: tx('You faked a fight for the documentary', 'Kamu pura-pura bertengkar untuk film dokumenter'),
      story: tx('The documentary is out, and people think the fight was real. Strangers are being rude to your friend.', 'Film dokumenternya sudah tayang, dan orang-orang mengira pertengkaran itu sungguhan. Temanmu jadi dikasari orang asing.'),
      choices: [
        ch(tx('Admit it was fake', 'Akui itu pura-pura'), tx('People leave your friend alone. The director is angry and takes back part of your fee.', 'Temanmu tidak diganggu lagi. Sutradaranya marah dan menarik kembali sebagian bayaranmu.'), { pay: -0.5, hiddenCost: true, change: { heat: -7 }, feedPost: tx('the fight in the documentary was fake. please be nice to my friend', 'yang berantem di film itu cuma akting ya. tolong jangan jahat sama temenku') }),
        ch(tx('Keep up the act', 'Lanjutkan sandiwaranya'), tx('More people watch because of the fight, and your friend stops answering your calls.', 'Penontonnya bertambah karena pertengkaran itu, dan temanmu tidak mau mengangkat teleponmu lagi.'), { size: { fans: 2, haters: 1 }, change: heat(5, 'Outrage') }),
        ch(tx('Make up in public', 'Berbaikan di depan umum'), tx('You hug in the middle of the café, people clap, and your friend is left alone.', 'Kalian berpelukan di tengah kafe, orang-orang bertepuk tangan, dan temanmu tidak diganggu lagi.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('A crew member shares the script, so everyone knows the fight and the hug were fake.', 'Seorang kru menyebarkan naskahnya, jadi semua orang tahu pertengkaran dan pelukan itu palsu.'), size: { fans: -1, haters: 2 } } } }),
      ],
    }),
    next({
      id: 'documentary-week-3b', title: tx('The Boring Documentary Is a Hit', 'Film Membosankan Itu Laris'), cast: tx('A happy film director', 'Sutradara film yang gembira'), expression: 'Delighted', stage: { who: 'film-director', body: 'feminine', place: 'cinema', kind: 'person' }, mood: 'opportunity',
      because: tx('You refused to fake a fight', 'Kamu menolak pura-pura bertengkar'),
      story: tx('The documentary is two hours of your normal life, and people watch it to relax. The director wants ten more.', 'Isi filmnya dua jam kehidupanmu yang biasa, dan orang menontonnya untuk bersantai. Sutradaranya ingin sepuluh film lagi.'),
      choices: [
        ch(tx('Watch with the audience', 'Nonton bersama penonton'), tx('Half the audience falls asleep. Afterward they thank you for the best nap in months.', 'Separuh penonton tertidur. Setelah bangun, mereka berterima kasih karena tidurnya nyenyak sekali.'), { costSlots: 1, size: { fans: 2 } }),
        ch(tx('Film ten more', 'Rekam sepuluh lagi'), tx('You are paid well to live normally, but it is hard to relax with a camera in your kitchen.', 'Kamu dibayar mahal untuk hidup seperti biasa, tapi susah santai kalau ada kamera di dapur.'), { pay: 1.8, change: heat(7, 'Burnout') }),
        ch(tx('Stop at one', 'Cukup satu saja'), tx('You get your privacy back, and some viewers start following you.', 'Hidupmu tidak direkam lagi, dan sebagian penonton mulai mengikutimu.'), { size: { fans: 1 }, change: { heat: -4 }, feedPost: tx('thank you for watching me do normal things i guess', 'makasih ya udah nonton aku ngelakuin hal-hal biasa') }),
      ],
    }),
  ],
};

const COOKING: SeasonStory = {
  id: 'cook-week', minTier: 'Rising', maxTier: 'Celebrity', cards: [
    dated({
      id: 'cook-week-1', title: tx('One Week to Learn Cooking', 'Seminggu untuk Belajar Masak'), cast: tx('A TV producer holding an apron', 'Produser TV yang membawa celemek'), expression: 'Shocked', stage: { who: 'soup-producer', body: 'masculine', place: 'restaurant', kind: 'person' }, mood: 'opportunity',
      story: tx('A cooking show wants you to make soup against real chefs on live TV. You have one week to practice.', 'Sebuah acara masak mengajakmu membuat sup melawan koki sungguhan di siaran langsung TV. Kamu punya waktu seminggu untuk berlatih.'),
      choices: [
        ch(tx('Practice alone', 'Latihan sendiri'), tx('You burn three pots, and the smoke alarm wakes the neighbors.', 'Tiga panci gosong, dan alarm asapnya membangunkan para tetangga.'), { change: heat(4, 'Burnout'), followUp: 'cook-week-2', feedPost: tx('day 1 of learning to make soup. rip my pot', 'hari pertama belajar bikin sup. pancinya gosong 😭') }),
        ch(tx('Turn down the show', 'Tolak acaranya'), tx('The show invites somebody else, and you order dinner.', 'Acaranya mengundang orang lain, dan kamu memesan makan malam.'), { change: { heat: -4 } }),
        ch(tx('Pay for lessons', 'Bayar les masak'), tx('A retired chef teaches you every evening and makes you start again each time.', 'Seorang pensiunan koki mengajarimu setiap malam dan selalu menyuruhmu mengulang dari awal.'), { pay: -0.4, followUp: 'cook-week-2' }),
      ],
    }),
    next({
      id: 'cook-week-2', title: tx('Your Soup Still Tastes Bad', 'Supmu Masih Tidak Enak'), cast: tx('A TV producer tasting soup', 'Produser TV yang mencicipi sup'), expression: 'Upset', stage: { who: 'soup-producer', body: 'masculine', place: 'restaurant', kind: 'person' },
      because: tx('You joined a cooking show', 'Kamu ikut acara masak'),
      story: tx('The show is in a few days, and your soup is still bad. The producer offers to secretly swap it with a chef\'s soup.', 'Acaranya beberapa hari lagi, dan supmu masih tidak enak. Produsernya menawarkan untuk diam-diam menukarnya dengan sup buatan koki.'),
      choices: [
        ch(tx('Accept the swap', 'Terima tawarannya'), tx('You stop practicing and get some sleep. Only you and the producer know.', 'Kamu berhenti latihan dan bisa tidur cukup. Hanya kamu dan produsernya yang tahu.'), { change: { heat: -4 }, followUp: 'cook-week-3a' }),
        ch(tx('Serve your own soup', 'Sajikan supmu sendiri'), tx('You keep practicing until midnight, and the soup gets a little better.', 'Kamu terus berlatih sampai tengah malam, dan supnya jadi sedikit lebih enak.'), { change: heat(4, 'Burnout'), followUp: 'cook-week-3b' }),
      ],
    }),
    next({
      id: 'cook-week-3a', title: tx('The Judge Wants More Soup', 'Jurinya Minta Supnya Lagi'), cast: tx('A TV judge with an empty bowl', 'Juri TV dengan mangkuk kosong'), expression: 'Shocked', stage: { who: 'soup-judge', body: 'feminine', place: 'restaurant', kind: 'person' },
      because: tx('You let the show swap your soup', 'Kamu setuju supmu ditukar'),
      story: tx('The judge loves the chef\'s soup and thinks it\'s yours. She asks you to cook it again, live, right now.', 'Jurinya suka sekali sup buatan koki itu dan mengira itu buatanmu. Dia memintamu memasaknya lagi sekarang juga, di siaran langsung.'),
      choices: [
        ch(tx('Admit the swap', 'Akui supnya ditukar'), tx('You are out of the show. Some viewers are angry, and others like that you told the truth.', 'Kamu dikeluarkan dari acara itu. Sebagian penonton marah, sebagian lagi suka karena kamu jujur.'), { size: { fans: 1, haters: 1 }, change: { heat: -4 } }),
        ch(tx('Cook it again', 'Masak lagi'), tx('By luck, your soup is even better than the chef\'s, and you win the show.', 'Kebetulan supmu malah lebih enak dari buatan kokinya, dan kamu menang.'), { size: { fans: 3 }, change: heat(4, 'Burnout'), rolled: { bad: { outcome: tx('The judge spits it out, and everyone works out that the first soup wasn\'t yours.', 'Jurinya memuntahkan sup itu, dan semua orang jadi tahu sup yang pertama bukan buatanmu.'), size: { fans: -1, haters: 2 }, change: heat(5, 'Outrage') } } }),
        ch(tx('Say you feel sick', 'Bilang kamu sakit'), tx('You go home early, and the producer pays you to keep the swap a secret.', 'Kamu pulang lebih awal, dan produsernya membayarmu supaya rahasianya aman.'), { pay: 1, change: heat(5, 'Legal') }),
      ],
    }),
    next({
      id: 'cook-week-3b', title: tx('Your Soup Made Someone Cry', 'Supmu Membuat Orang Menangis'), cast: tx('A TV judge crying over a bowl', 'Juri TV yang menangis di depan mangkuk'), expression: 'Shocked', stage: { who: 'soup-judge', body: 'feminine', place: 'restaurant', kind: 'person' },
      because: tx('You served your own soup', 'Kamu menyajikan supmu sendiri'),
      story: tx('Your soup comes last. But one judge cries, because it tastes just like the soup at her old school.', 'Supmu dapat nilai terendah. Tapi satu juri menangis, karena rasanya persis seperti sup di sekolahnya dulu.'),
      choices: [
        ch(tx('Sell it in cans', 'Jual dalam kaleng'), tx('The cans sell out, and many buyers complain about the taste.', 'Sup kalengnya habis terjual, dan banyak pembeli mengeluh soal rasanya.'), { pay: 1.3, size: { haters: 1 } }),
        ch(tx('Give them the recipe', 'Beri resepnya'), tx('The judge reads the recipe out on TV, and viewers cook your soup at home.', 'Jurinya membacakan resep itu di TV, dan para penonton memasak supmu di rumah.'), { size: { fans: 1 }, change: { heat: -3 } }),
        ch(tx('Demand a second round', 'Minta babak kedua'), tx('You cook again against the winner and lose again, but the audience cheers for you.', 'Kamu masak lagi melawan pemenangnya dan kalah lagi, tapi penonton menyorakimu.'), { size: { fans: 2 }, change: heat(5, 'Burnout') }),
      ],
    }),
  ],
};

const MATCH: SeasonStory = {
  id: 'creator-match', minTier: 'Rising', maxTier: 'Celebrity', cards: [
    dated({
      id: 'creator-match-1', title: tx('Creators Play for Charity', 'Kreator Main Bola untuk Amal'), cast: tx('A match organizer with a whistle', 'Panitia pertandingan dengan peluit'), expression: 'Happy', stage: { place: 'public-park' }, mood: 'opportunity',
      story: tx('Creators will play a soccer match for a children\'s hospital next week. They still need a goalkeeper and a referee.', 'Minggu depan para kreator bertanding bola untuk rumah sakit anak. Mereka masih butuh kiper dan wasit.'),
      choices: [
        ch(tx('Only donate', 'Menyumbang saja'), tx('The hospital thanks you, and you stay out of the match.', 'Rumah sakitnya berterima kasih, dan kamu tidak ikut bertanding.'), { pay: -0.4, change: { heat: -6 } }),
        ch(tx('Play in goal', 'Jadi kiper'), tx('You practice every morning and stop almost half of the balls.', 'Kamu latihan setiap pagi dan bisa menangkap hampir separuh bolanya.'), { size: { fans: 1 }, change: heat(4, 'Burnout'), followUp: 'creator-match-2a' }),
        ch(tx('Be the referee', 'Jadi wasit'), tx('They give you the whistle and a thick rulebook, and you read all of it.', 'Kamu diberi peluit dan buku aturan yang tebal, dan kamu membaca semuanya.'), { costSlots: 1, followUp: 'creator-match-2b' }),
      ],
    }),
    next({
      id: 'creator-match-2a', title: tx('Let In One Goal?', 'Biarkan Satu Gol?'), cast: tx('A famous creator in soccer clothes', 'Kreator terkenal dengan seragam bola'), expression: 'Shocked', stage: { who: 'match-captain', body: 'feminine', place: 'public-park' },
      because: tx('You are the goalkeeper in a charity match', 'Kamu jadi kiper di pertandingan amal'),
      story: tx('The other team\'s captain is a famous creator. She\'ll double the donations if you let her score one easy goal.', 'Kapten tim lawan adalah kreator terkenal. Dia akan menggandakan donasi kalau kamu membiarkannya mencetak satu gol.'),
      choices: [
        ch(tx('Promise the goal', 'Janjikan golnya'), tx('The captain shakes your hand and tells fans to come and watch you both.', 'Kaptennya menjabat tanganmu dan mengajak fans-nya datang menonton kalian.'), { size: { fans: 1 }, change: heat(3, 'Legal'), followUp: 'creator-match-3a' }),
        ch(tx('Refuse the deal', 'Tolak kesepakatannya'), tx('The captain is annoyed and tells people you don\'t care about the hospital.', 'Kaptennya kesal dan bilang ke orang-orang bahwa kamu tidak peduli pada rumah sakitnya.'), { size: { haters: 1 }, followUp: 'creator-match-3b' }),
      ],
    }),
    next({
      id: 'creator-match-2b', title: tx('An Easy Penalty?', 'Penalti Gampang?'), cast: tx('A famous creator in soccer clothes', 'Kreator terkenal dengan seragam bola'), expression: 'Shocked', stage: { who: 'match-captain', body: 'feminine', place: 'public-park' },
      because: tx('You are the referee in a charity match', 'Kamu jadi wasit di pertandingan amal'),
      story: tx('One captain is a famous creator. She\'ll double the donations if you give her an easy penalty.', 'Salah satu kaptennya kreator terkenal. Dia akan menggandakan donasi kalau kamu memberinya penalti gampang.'),
      choices: [
        ch(tx('Show a red card', 'Beri kartu merah'), tx('The match hasn\'t even started. People laugh, and the captain calls you the worst referee ever.', 'Pertandingannya bahkan belum mulai. Orang-orang tertawa, dan kaptennya menyebutmu wasit terburuk.'), { size: { fans: 1, haters: 1 }, followUp: 'creator-match-3b' }),
        ch(tx('Promise the penalty', 'Janjikan penaltinya'), tx('The captain shakes your hand and tells fans to come and watch you both.', 'Kaptennya menjabat tanganmu dan mengajak fans-nya datang menonton kalian.'), { size: { fans: 1 }, change: heat(3, 'Legal'), followUp: 'creator-match-3a' }),
      ],
    }),
    next({
      id: 'creator-match-3a', title: tx('The Captain Winks at You', 'Kaptennya Mengedipkan Mata'), cast: tx('A famous creator with a soccer ball', 'Kreator terkenal dengan bola'), expression: 'Shocked', stage: { who: 'match-captain', body: 'feminine', place: 'public-park' },
      because: tx('You made a deal before the charity match', 'Kamu membuat kesepakatan sebelum pertandingan amal'),
      story: tx('It\'s the last minute, and the score is level. The captain you made a deal with winks at you and waits.', 'Ini menit terakhir, dan skornya masih imbang. Kapten yang bersepakat denganmu mengedipkan mata dan menunggu.'),
      choices: [
        ch(tx('Keep your promise', 'Tepati janjimu'), tx('The captain scores and the donations double, but the losing team says the match was fixed.', 'Kaptennya mencetak gol dan donasinya jadi dua kali lipat, tapi tim yang kalah bilang pertandingannya diatur.'), { size: { fans: 2, haters: 1 }, change: heat(5, 'Outrage') }),
        ch(tx('Break your promise', 'Ingkari janjimu'), tx('The match ends in a fair draw, and you feel relieved. The captain\'s fans are angry with you.', 'Pertandingannya berakhir seri dengan adil, dan kamu merasa lega. Para fans kaptennya marah kepadamu.'), { size: { haters: 1 }, change: { heat: -6 } }),
        ch(tx('Tell the crowd everything', 'Ceritakan ke semua penonton'), tx('The crowd laughs, and the captain is so embarrassed that she doubles the donations anyway.', 'Penonton tertawa, dan karena malu, kaptennya tetap menggandakan donasinya.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The crowd boos you both for making the deal, and the organizer stops the match.', 'Penonton menyoraki kalian berdua karena kesepakatan itu, dan panitia menghentikan pertandingannya.'), size: { haters: 2 }, change: heat(5, 'Outrage') } } }),
      ],
    }),
    next({
      id: 'creator-match-3b', title: tx('The Match Won\'t End', 'Pertandingan yang Tidak Selesai-selesai'), cast: tx('A tired famous creator and an organizer', 'Kreator terkenal yang kelelahan dan seorang panitia'), expression: 'Shocked', stage: { who: 'match-captain', body: 'feminine', place: 'public-park', count: 2 },
      because: tx('You refused to fix the charity match', 'Kamu menolak mengatur pertandingan amal'),
      story: tx('It\'s a fair match, and after three hours nobody is winning. The captain is asleep on the grass, but the donations keep coming.', 'Pertandingannya adil, dan setelah tiga jam belum ada yang menang. Kaptennya tertidur di rumput, tapi donasinya terus masuk.'),
      choices: [
        ch(tx('Toss a coin', 'Lempar koin'), tx('A coin decides the winner, and everyone finally goes home to sleep.', 'Pemenangnya ditentukan dengan koin, dan semua orang akhirnya bisa pulang dan tidur.'), { change: { heat: -6 } }),
        ch(tx('Keep the match going', 'Lanjutkan pertandingan'), tx('The match ends after dark with a lot of money for the hospital, and you can hardly walk.', 'Pertandingannya selesai setelah gelap, rumah sakitnya dapat banyak uang, dan kamu hampir tidak bisa berjalan.'), { size: { fans: 2 }, change: heat(7, 'Burnout'), feedPost: tx('three hours of soccer. i can\'t feel my legs. thank you for donating ❤️', 'tiga jam main bola. kakiku udah nggak berasa. makasih yang udah donasi ❤️') }),
        ch(tx('Stop for an ad', 'Berhenti untuk iklan'), tx('A drinks brand pays you to hold up a bottle during the break, and the crowd boos.', 'Sebuah brand minuman membayarmu untuk memegang botolnya saat istirahat, dan penonton menyorakimu.'), { pay: 1, size: { haters: 1 } }),
      ],
    }),
  ],
};

const BOOK: SeasonStory = {
  id: 'ghost-book', minTier: 'Rising', maxTier: 'Celebrity', cards: [
    dated({
      id: 'ghost-book-1', title: tx('A Book You Never Wrote', 'Buku yang Tidak Pernah Kamu Tulis'), cast: tx('A bookstore owner with a stack of books', 'Pemilik toko buku dengan setumpuk buku'), expression: 'Shocked', stage: { place: 'library' },
      story: tx('A bookstore is selling a novel with your name on the cover. You didn\'t write it.', 'Sebuah toko buku menjual novel dengan namamu di sampulnya. Kamu tidak pernah menulisnya.'),
      choices: [
        ch(tx('Leave it alone', 'Biarkan saja'), tx('The book sells a few more copies, and then the store runs out.', 'Bukunya terjual beberapa lagi, lalu stok di tokonya habis.'), { change: { heat: -5 } }),
        ch(tx('Read the book', 'Baca bukunya'), tx('It\'s about a lonely lighthouse keeper, and it\'s so good that you read all day.', 'Ceritanya tentang penjaga mercusuar yang kesepian, dan saking bagusnya kamu membacanya seharian.'), { costSlots: 1, change: { heat: -3 }, followUp: 'ghost-book-2' }),
        ch(tx('Call the publisher', 'Telepon penerbitnya'), tx('The publisher thinks you wrote it and sends you your share of the sales. You keep the money.', 'Penerbitnya mengira kamu yang menulisnya dan mengirim bagianmu dari penjualan. Uangnya kamu simpan.'), { pay: 0.6, change: heat(4, 'Legal'), followUp: 'ghost-book-2' }),
      ],
    }),
    next({
      id: 'ghost-book-2', title: tx('The Real Writer Finds You', 'Penulis Aslinya Menemuimu'), cast: tx('A shy writer hugging a book', 'Penulis pemalu yang memeluk sebuah buku'), expression: 'Shocked', stage: { who: 'book-writer', body: 'masculine', place: 'cafe', kind: 'person' },
      because: tx('Someone published a book in your name', 'Seseorang menerbitkan buku atas namamu'),
      story: tx('Nobody would buy the writer\'s novel about a lighthouse, so he put your name on it. Now it\'s a bestseller.', 'Tidak ada yang mau membeli novel penulis ini tentang mercusuar, jadi dia memakai namamu. Sekarang novelnya laris sekali.'),
      choices: [
        ch(tx('Keep your name on', 'Tetap pakai namamu'), tx('You and the writer share the money and agree to tell nobody.', 'Kamu dan penulisnya berbagi uangnya dan sepakat untuk merahasiakannya.'), { pay: 1, change: heat(5, 'Legal'), followUp: 'ghost-book-3a' }),
        ch(tx('Reveal the real writer', 'Ungkap penulis aslinya'), tx('Readers finally learn the writer\'s name, but some of them feel tricked by you.', 'Pembaca akhirnya tahu nama penulisnya, tapi sebagian merasa ditipu olehmu.'), { size: { fans: 1, haters: 1 }, followUp: 'ghost-book-3b', feedPost: tx('i didn\'t write the book. the person who did is right here and they\'re really good', 'bukan aku yang nulis bukunya. ini penulis aslinya, dan tulisannya emang sebagus itu') }),
      ],
    }),
    next({
      id: 'ghost-book-3a', title: tx('What Does the Ending Mean?', 'Apa Arti Akhir Ceritanya?'), cast: tx('A student with a book full of notes', 'Mahasiswa dengan buku penuh catatan'), expression: 'Shocked', stage: { place: 'library' },
      because: tx('You let people think you wrote the book', 'Kamu membiarkan orang mengira kamu penulisnya'),
      story: tx('You\'re signing books in a full room. A student asks what the last page means, and you have no idea.', 'Kamu menandatangani buku di ruangan yang penuh. Seorang mahasiswa bertanya arti halaman terakhirnya, dan kamu tidak tahu.'),
      choices: [
        ch(tx('Ask the student instead', 'Tanya balik mahasiswanya'), tx('The student talks for an hour, and you nod the whole time. Nobody notices anything.', 'Mahasiswanya bicara selama satu jam, dan kamu terus mengangguk. Tidak ada yang curiga.'), { costSlots: 1, size: { fans: 1 } }),
        ch(tx('Make something up', 'Karang jawabannya'), tx('You say the lighthouse is really a mother. People write it down and ask you for another book.', 'Kamu bilang mercusuar itu sebenarnya lambang seorang ibu. Orang-orang mencatatnya dan memintamu menulis buku lagi.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Your answer doesn\'t fit the story at all. The readers understand that you didn\'t write it.', 'Jawabanmu tidak cocok dengan ceritanya. Para pembaca jadi sadar bukan kamu yang menulisnya.'), size: { fans: -1, haters: 2 } } } }),
        ch(tx('Call the writer up', 'Panggil penulisnya ke depan'), tx('The writer answers perfectly. Some readers leave you for him, but you don\'t have to lie anymore.', 'Penulisnya menjawab dengan sempurna. Sebagian pembaca pindah ke dia, tapi kamu tidak perlu berbohong lagi.'), { size: { fans: -1 }, change: { heat: -8 } }),
      ],
    }),
    next({
      id: 'ghost-book-3b', title: tx('The Next Book Is About You', 'Buku Berikutnya tentang Kamu'), cast: tx('A confident writer with new pages', 'Penulis yang percaya diri dengan naskah baru'), expression: 'Shocked', stage: { who: 'book-writer', body: 'masculine', place: 'cafe', kind: 'person' },
      because: tx('You told people who really wrote the book', 'Kamu mengungkap siapa penulis aslinya'),
      story: tx('The writer has a new book deal, and the book is about you. The whole first chapter is about how loudly you drink tea.', 'Penulis itu mendapat kontrak buku baru, dan bukunya tentang kamu. Seluruh bab pertamanya membahas betapa berisiknya kamu minum teh.'),
      choices: [
        ch(tx('Let him print it', 'Biarkan dicetak'), tx('The book is a hit. New fans send you tea, and some readers find you annoying.', 'Bukunya laris. Fans baru mengirimimu teh, dan sebagian pembaca menganggapmu menyebalkan.'), { size: { fans: 2, haters: 1 } }),
        ch(tx('Ask for changes', 'Minta diubah'), tx('The writer takes out the tea chapter, and you stay friends.', 'Penulisnya menghapus bab tentang teh itu, dan kalian tetap berteman.'), { change: { heat: -5 } }),
        ch(tx('Demand a share', 'Minta bagian'), tx('You get part of the sales, and the writer adds a chapter about how greedy you are.', 'Kamu dapat sebagian hasil penjualan, dan penulisnya menambah satu bab tentang betapa serakahnya kamu.'), { pay: 1.2, size: { haters: 1 } }),
      ],
    }),
  ],
};

const STRIKE: SeasonStory = {
  id: 'crew-strike', minTier: 'Rising', maxTier: 'Celebrity', cards: [
    dated({
      id: 'crew-strike-1', title: tx('The Camera Crews Stop Working', 'Kru Kamera Mogok Kerja'), cast: tx('A camera operator with a protest sign', 'Juru kamera dengan papan protes'), expression: 'Shocked', stage: { who: 'strike-operator', body: 'masculine', place: 'city-street' },
      story: tx('Every camera crew in the city is on strike because their days are too long. You have a paid shoot today.', 'Semua kru kamera di kota mogok karena jam kerjanya terlalu panjang. Hari ini kamu ada syuting berbayar.'),
      choices: [
        ch(tx('Join the strike', 'Ikut mogok'), tx('You hold a sign with the crews all day and lose the money for your shoot.', 'Kamu ikut memegang papan protes seharian dan kehilangan bayaran syutingmu.'), { pay: -0.5, size: { fans: 2 }, followUp: 'crew-strike-2a', feedPost: tx('no shoot today. the crews work 16 hour days and they deserve better', 'hari ini nggak syuting. para kru kerja 16 jam sehari, mereka layak dapat yang lebih baik') }),
        ch(tx('Film it yourself', 'Rekam sendiri'), tx('The picture is crooked, but you get paid. A few crew members saw you working.', 'Gambarnya miring, tapi kamu tetap dibayar. Beberapa kru melihatmu bekerja.'), { pay: 0.8, size: { haters: 1 }, followUp: 'crew-strike-2b' }),
        ch(tx('Move your shoot', 'Undur syutingmu'), tx('You pay a small fee to change the date, and you stay out of the strike.', 'Kamu membayar sedikit untuk mengganti tanggalnya, dan tidak ikut campur soal mogok itu.'), { pay: -0.2, change: { heat: -5 } }),
      ],
    }),
    next({
      id: 'crew-strike-2a', title: tx('Two Jobs for You', 'Dua Tawaran untukmu'), cast: tx('A TV boss in a suit', 'Bos TV berjas'), expression: 'Shocked', stage: { who: 'strike-boss', body: 'feminine', place: 'office' },
      because: tx('You joined the camera crews\' strike', 'Kamu ikut mogok bersama kru kamera'),
      story: tx('The crews want you to speak for them in front of the TV bosses. One boss offers you your own show if you stay quiet.', 'Para kru ingin kamu bicara mewakili mereka di depan bos-bos TV. Salah satu bos menawarimu acara sendiri asal kamu diam.'),
      choices: [
        ch(tx('Speak for the crews', 'Bicara untuk para kru'), tx('You speak for two hours. The bosses are angry, but they start to listen.', 'Kamu bicara selama dua jam. Para bos marah, tapi mereka mulai mendengarkan.'), { size: { fans: 1 }, change: heat(4, 'Burnout'), followUp: 'crew-strike-3a' }),
        ch(tx('Hand her a camera', 'Suruh dia memanggul kamera'), tx('The boss carries the heavy camera for an hour and stops smiling. After that, she starts to listen.', 'Bosnya memanggul kamera berat itu selama satu jam dan berhenti tersenyum. Setelah itu, dia mulai mendengarkan.'), { costSlots: 1, size: { fans: 1 }, followUp: 'crew-strike-3a' }),
        ch(tx('Take the show', 'Ambil acaranya'), tx('You sign the contract in the elevator, and the crews take your sign back.', 'Kamu menandatangani kontraknya di lift, dan para kru mengambil kembali papan protesmu.'), { pay: 1, size: { haters: 1 }, followUp: 'crew-strike-3b' }),
      ],
    }),
    next({
      id: 'crew-strike-2b', title: tx('The Crews Are Angry', 'Para Kru Marah'), cast: tx('A TV boss in a suit', 'Bos TV berjas'), expression: 'Upset', stage: { who: 'strike-boss', body: 'feminine', place: 'office' }, mood: 'trouble',
      because: tx('You filmed while the crews were on strike', 'Kamu tetap syuting saat para kru mogok'),
      story: tx('The crews are angry that you worked without them. A TV boss is impressed, and offers you your own show.', 'Para kru marah karena kamu bekerja tanpa mereka. Seorang bos TV justru kagum dan menawarimu acara sendiri.'),
      choices: [
        ch(tx('Apologize and join them', 'Minta maaf dan bergabung'), tx('You bring the crews coffee every morning, and after a while they let you hold a sign.', 'Setiap pagi kamu membawakan kopi untuk para kru, dan akhirnya kamu boleh ikut memegang papan protes.'), { pay: -0.3, change: { heat: -4 }, followUp: 'crew-strike-3a' }),
        ch(tx('Take the show', 'Ambil acaranya'), tx('The boss pays you right away, and the crews write your name on a sign.', 'Bosnya langsung membayarmu, dan para kru menulis namamu di papan protes.'), { pay: 1, size: { haters: 1 }, followUp: 'crew-strike-3b' }),
      ],
    }),
    next({
      id: 'crew-strike-3a', title: tx('Forty Crew Members Thank You', 'Empat Puluh Kru Berterima Kasih'), cast: tx('Forty camera operators', 'Empat puluh juru kamera'), expression: 'Delighted', stage: { who: 'strike-operator', body: 'masculine', place: 'city-park' }, mood: 'opportunity',
      because: tx('You took the side of the camera crews', 'Kamu memihak para kru kamera'),
      story: tx('The crews win shorter days. Forty of them want to thank you and film anything you like for one day.', 'Para kru berhasil mendapat jam kerja yang lebih pendek. Empat puluh orang ingin berterima kasih dengan merekam apa saja untukmu selama sehari.'),
      choices: [
        ch(tx('Send them home', 'Suruh mereka pulang'), tx('They go home to sleep, and so do you. They tell everyone you\'re good to work with.', 'Mereka pulang untuk tidur, begitu juga kamu. Mereka bercerita ke mana-mana bahwa kamu enak diajak kerja.'), { size: { fans: 1 }, change: { heat: -5 } }),
        ch(tx('Film your breakfast', 'Rekam sarapanmu'), tx('Forty cameras film you eating toast. It looks like a big movie, and you eat toast all day.', 'Empat puluh kamera merekammu makan roti panggang. Hasilnya seperti film besar, dan kamu makan roti seharian.'), { costSlots: 1, size: { fans: 3 }, change: heat(5, 'Burnout') }),
        ch(tx('Film a paid ad', 'Rekam iklan berbayar'), tx('The ad pays very well, and some people say you used the crews.', 'Bayaran iklannya besar sekali, dan kata sebagian orang kamu memanfaatkan para kru.'), { pay: 1.6, size: { haters: 1 } }),
      ],
    }),
    next({
      id: 'crew-strike-3b', title: tx('Your Show Has No Crew', 'Acaramu Tidak Punya Kru'), cast: tx('A TV boss in a suit with a ladder', 'Bos TV berjas dengan tangga'), expression: 'Shocked', stage: { who: 'strike-boss', body: 'feminine', place: 'office' },
      because: tx('You took a TV show during the strike', 'Kamu menerima acara TV saat para kru mogok'),
      story: tx('Your first show goes live tonight, but the crews are still on strike. The only camera is taped to a ladder.', 'Malam ini acara pertamamu disiarkan langsung, tapi para kru masih mogok. Satu-satunya kamera ditempel di tangga.'),
      choices: [
        ch(tx('Cancel the show', 'Batalkan acaranya'), tx('The channel shows an old film instead, and the crews are no longer angry with you.', 'Salurannya memutar film lama, dan para kru tidak marah lagi kepadamu.'), { change: { heat: -7 } }),
        ch(tx('Go live anyway', 'Tetap siaran'), tx('The camera falls over twice, and viewers think it\'s the funniest show on TV.', 'Kameranya jatuh dua kali, dan menurut penonton ini acara paling lucu di TV.'), { size: { fans: 2 }, pay: 0.5, rolled: { bad: { outcome: tx('Viewers see the floor for an hour, and the boss cancels the show.', 'Penonton melihat lantai selama satu jam, dan bosnya menghentikan acaramu.'), size: { fans: -1, haters: 2 } } } }),
        ch(tx('Give the crews airtime', 'Beri para kru waktumu'), tx('The crews talk about their work for the whole show. They win the strike, and the boss takes back your pay.', 'Para kru bercerita tentang pekerjaan mereka sepanjang acara. Tuntutan mereka dipenuhi, dan bosnya menarik kembali bayaranmu.'), { pay: -0.8, hiddenCost: true, size: { fans: 2 } }),
      ],
    }),
  ],
};

const RETREAT: SeasonStory = {
  id: 'silent-retreat', minTier: 'Rising', maxTier: 'Celebrity', cards: [
    dated({
      id: 'silent-retreat-1', title: tx('No Talking, No Phones', 'Dilarang Bicara, Dilarang Main HP'), cast: tx('A calm host with a basket of phones', 'Pemandu yang tenang dengan sekeranjang HP'), expression: 'Shocked', stage: { who: 'quiet-guide', body: 'masculine', place: 'garden', kind: 'person' },
      story: tx('The guide of a meditation center invites you to sit in silence every evening for a week. Talking and phones are forbidden.', 'Pemandu sebuah tempat meditasi mengundangmu duduk diam setiap malam selama seminggu. Bicara dan main HP dilarang.'),
      choices: [
        ch(tx('Secretly keep your phone', 'Diam-diam bawa HP'), tx('You post from the bathroom, and worry all evening that somebody will notice.', 'Kamu memposting dari kamar mandi, dan sepanjang malam takut ketahuan.'), { size: { fans: 1 }, change: heat(3, 'Burnout'), followUp: 'silent-retreat-2', feedPost: tx('i\'m not allowed to have my phone here so this is a secret', 'di sini nggak boleh pegang hp, jadi ini rahasia kita ya') }),
        ch(tx('Stay home', 'Di rumah saja'), tx('You spend the evening at home, and nobody tells you to be quiet.', 'Kamu bersantai di rumah, dan tidak ada yang menyuruhmu diam.'), { change: { heat: -3 } }),
        ch(tx('Hand in your phone', 'Serahkan HP-mu'), tx('You answer nobody all evening. Some fans complain, but you feel rested.', 'Semalaman kamu tidak membalas siapa pun. Sebagian fans mengeluh, tapi badanmu terasa segar.'), { size: { fans: -1 }, change: { heat: -7 }, followUp: 'silent-retreat-2' }),
      ],
    }),
    next({
      id: 'silent-retreat-2', title: tx('The Guide Has a Phone', 'Pemandunya Punya HP'), cast: tx('A calm host hiding with a phone', 'Pemandu yang bersembunyi dengan HP'), expression: 'Shocked', stage: { who: 'quiet-guide', body: 'masculine', place: 'garden', kind: 'person' },
      because: tx('You joined the silent evenings', 'Kamu ikut malam-malam tanpa bicara'),
      story: tx('During the break, you find the guide hiding behind a tree. He\'s looking at your posts on a phone.', 'Saat istirahat, kamu menemukan pemandunya bersembunyi di balik pohon. Dia sedang melihat post-mu di HP.'),
      choices: [
        ch(tx('Keep the secret', 'Jaga rahasianya'), tx('The guide bows to you, and your cushion is softer from then on.', 'Pemandunya membungkuk kepadamu, dan sejak itu bantal dudukmu lebih empuk.'), { change: { heat: -4 }, followUp: 'silent-retreat-3a' }),
        ch(tx('Tell the others', 'Beri tahu yang lain'), tx('You write it on a piece of paper. The silence ends, and everyone shouts at the guide.', 'Kamu menulisnya di selembar kertas. Keheningan pun berakhir, dan semua orang memarahi pemandunya.'), { size: { fans: 1, haters: 1 }, followUp: 'silent-retreat-3b' }),
      ],
    }),
    next({
      id: 'silent-retreat-3a', title: tx('You Lead the Last Evening', 'Kamu Memimpin Malam Terakhir'), cast: tx('Twenty people sitting in silence', 'Dua puluh orang yang duduk diam'), expression: 'Shocked', stage: { place: 'garden' },
      because: tx('You kept the guide\'s secret', 'Kamu menjaga rahasia pemandunya'),
      story: tx('The guide trusts you and asks you to lead the last evening. Twenty people sit in front of you and wait.', 'Pemandunya percaya kepadamu dan memintamu memimpin malam terakhir. Dua puluh orang duduk menunggu di depanmu.'),
      choices: [
        ch(tx('Tell a joke', 'Ceritakan lelucon'), tx('One person laughs, then all twenty. They thank you for the best evening of the week.', 'Satu orang tertawa, lalu semuanya ikut. Mereka berterima kasih untuk malam terbaik minggu ini.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Nobody laughs, because it\'s forbidden. You sit there for fifty more minutes.', 'Tidak ada yang tertawa, karena dilarang. Kamu masih harus duduk di sana lima puluh menit lagi.'), change: heat(5, 'Burnout') } } }),
        ch(tx('Stay silent with them', 'Diam bersama mereka'), tx('Nobody makes a sound for an hour, and that night you sleep very well.', 'Selama satu jam tidak ada suara sama sekali, dan malamnya kamu tidur nyenyak.'), { change: { heat: -8 } }),
        ch(tx('Film the silence', 'Rekam keheningannya'), tx('Many people watch it to fall asleep, but two of the guests didn\'t want to be filmed.', 'Banyak yang menontonnya supaya cepat tidur, tapi dua peserta tidak mau direkam.'), { size: { fans: 2, haters: 1 }, change: heat(3, 'Legal') }),
      ],
    }),
    next({
      id: 'silent-retreat-3b', title: tx('The Guide Is All Alone', 'Pemandunya Tinggal Sendiri'), cast: tx('A sad host with an empty basket', 'Pemandu yang sedih dengan keranjang kosong'), expression: 'Upset', stage: { who: 'quiet-guide', body: 'masculine', place: 'garden', kind: 'person' },
      because: tx('You told everyone about the guide\'s phone', 'Kamu memberi tahu semua orang soal HP pemandunya'),
      story: tx('Everyone took their phones and left. The guide asks you what to do with the empty center.', 'Semua orang mengambil HP-nya lalu pergi. Pemandunya bertanya kepadamu harus diapakan tempat yang kosong itu.'),
      choices: [
        ch(tx('Post the whole story', 'Posting seluruh ceritanya'), tx('People love the story, but they laugh at the guide, who has to close the center.', 'Orang-orang suka ceritanya, tapi mereka menertawakan pemandunya, dan tempat itu terpaksa tutup.'), { size: { fans: 2, haters: 1 }, feedPost: tx('so the guide who took our phones was hiding with one too', 'ternyata yang nyita hp kami diem-diem main hp juga') }),
        ch(tx('Sit down with him', 'Duduk bersamanya'), tx('You sit in silence together, and by the evening three people have come back.', 'Kalian duduk diam berdua, dan malamnya tiga orang kembali.'), { change: { heat: -7 } }),
        ch(tx('Open a loud café', 'Buka kafe yang ramai'), tx('The guide loves the idea and pays you for it. The neighbors blame you for the noise.', 'Pemandunya suka ide itu dan membayarmu. Para tetangga menyalahkanmu karena berisik.'), { pay: 1, size: { haters: 1 } }),
      ],
    }),
  ],
};

// ── Influencer and up ────────────────────────────────────────

const MESSAGES: SeasonStory = {
  id: 'old-messages', minTier: 'Influencer', cards: [
    dated({
      id: 'old-messages-1', trouble: 'Outrage', title: tx('Your Old Messages Leaked', 'Pesan Lamamu Bocor'), cast: tx('A reporter with a pile of printed pages', 'Wartawan dengan setumpuk kertas'), expression: 'Shocked', stage: { place: 'city-street', kind: 'person' }, mood: 'trouble',
      story: tx('Years of your private messages have leaked. In one, you say a famous singer sounds like a broken door.', 'Pesan pribadimu selama bertahun-tahun bocor. Di salah satunya, kamu bilang suara seorang penyanyi terkenal mirip pintu rusak.'),
      choices: [
        ch(tx('Say they\'re real', 'Akui itu asli'), tx('Some people respect you for it, and the singer\'s fans don\'t.', 'Sebagian orang menghargai kejujuranmu, tapi para fans penyanyi itu tidak.'), { size: { fans: 1, haters: 1 }, followUp: 'old-messages-2a' }),
        ch(tx('Say nothing', 'Diam saja'), tx('A few fans leave, and after two days people talk about something else.', 'Beberapa fans pergi, dan dua hari kemudian orang-orang sudah membahas hal lain.'), { size: { fans: -1 }, change: { heat: -5 } }),
        ch(tx('Say they\'re fake', 'Bilang itu palsu'), tx('Most of your fans believe you, so the anger cools down for now.', 'Kebanyakan fans-mu percaya, jadi kemarahan orang mereda untuk sementara.'), { change: { heat: -4 }, followUp: 'old-messages-2b' }),
      ],
    }),
    next({
      id: 'old-messages-2a', title: tx('The Singer Wants to Meet', 'Penyanyinya Ingin Bertemu'), cast: tx('A famous singer in dark glasses', 'Penyanyi terkenal berkacamata hitam'), expression: 'Shocked', stage: { who: 'broken-door-singer', body: 'feminine', place: 'cafe' },
      because: tx('You said the leaked messages were real', 'Kamu mengakui pesan yang bocor itu asli'),
      story: tx('The singer you wrote about asks you to meet for coffee. She wants to know what you meant by "a broken door."', 'Penyanyi yang kamu ejek mengajakmu minum kopi. Dia ingin tahu apa maksudmu dengan "pintu rusak".'),
      choices: [
        ch(tx('Apologize to her', 'Minta maaf kepadanya'), tx('You say sorry, and the singer admits that her mother says the same about her voice.', 'Kamu minta maaf, dan penyanyinya mengaku ibunya juga bilang begitu soal suaranya.'), { change: { heat: -5 }, followUp: 'old-messages-3a' }),
        ch(tx('Say you meant it', 'Bilang kamu serius'), tx('The singer leaves without a word, and people repeat what you said all day.', 'Penyanyinya pergi tanpa bicara, dan ucapanmu diulang orang-orang seharian.'), { size: { fans: 2, haters: 2 }, change: heat(5, 'Outrage'), followUp: 'old-messages-3b' }),
      ],
    }),
    next({
      id: 'old-messages-2b', title: tx('Say It to My Face', 'Katakan di Depanku'), cast: tx('A famous singer in dark glasses', 'Penyanyi terkenal berkacamata hitam'), expression: 'Shocked', stage: { who: 'broken-door-singer', body: 'feminine', place: 'cafe' }, mood: 'trouble',
      because: tx('You said the leaked messages were fake', 'Kamu bilang pesan yang bocor itu palsu'),
      story: tx('The singer doesn\'t believe the messages are fake. She finds you at a café and asks if you wrote them.', 'Penyanyi itu tidak percaya pesannya palsu. Dia menemuimu di kafe dan bertanya apa kamu yang menulisnya.'),
      choices: [
        ch(tx('Admit it and apologize', 'Mengaku dan minta maaf'), tx('The singer forgives you, but now your fans know you lied.', 'Penyanyinya memaafkanmu, tapi sekarang fans-mu tahu kamu berbohong.'), { size: { fans: -1 }, change: { heat: -7 }, followUp: 'old-messages-3a' }),
        ch(tx('Keep denying it', 'Tetap menyangkal'), tx('The singer says "okay" and leaves. Your fans defend you, and hers attack you.', 'Penyanyinya bilang "oke" lalu pergi. Fans-mu membelamu, dan fans-nya menyerangmu.'), { size: { fans: 1, haters: 1 }, change: heat(5, 'Outrage'), followUp: 'old-messages-3b' }),
      ],
    }),
    next({
      id: 'old-messages-3a', title: tx('Your Messages Become a Song', 'Pesanmu Jadi Lagu'), cast: tx('A famous singer with a guitar', 'Penyanyi terkenal dengan gitar'), expression: 'Delighted', stage: { who: 'broken-door-singer', body: 'feminine', place: 'rooftop' }, mood: 'opportunity',
      because: tx('You apologized to the singer', 'Kamu minta maaf kepada penyanyi itu'),
      story: tx('The singer has written a song called "Broken Door," with words from your leaked messages. She wants you to sing it too.', 'Penyanyi itu menulis lagu berjudul "Pintu Rusak" dari pesan-pesanmu yang bocor. Dia ingin kamu ikut menyanyi.'),
      choices: [
        ch(tx('Sing it together', 'Nyanyi bersama'), tx('The song is played everywhere. Many people love it, and others only hear how rude you were.', 'Lagunya diputar di mana-mana. Banyak yang suka, dan sebagian jadi ingat betapa kasarnya kamu dulu.'), { size: { fans: 3, haters: 2 }, change: heat(3, 'Obsession') }),
        ch(tx('Ask her not to', 'Minta jangan dirilis'), tx('The singer keeps the song at home, and people slowly forget the leak.', 'Penyanyinya menyimpan lagu itu di rumah, dan orang-orang perlahan melupakan pesanmu.'), { change: { heat: -8 } }),
        ch(tx('Ask for a fee', 'Minta bayaran'), tx('You wrote half of the words, so you get part of the money. The singer\'s fans call you greedy.', 'Separuh liriknya dari kamu, jadi kamu dapat bagian. Fans penyanyi itu menyebutmu serakah.'), { pay: 1.5, size: { haters: 1 } }),
      ],
    }),
    next({
      id: 'old-messages-3b', title: tx('Thousands Shout Your Message', 'Ribuan Orang Meneriakkan Pesanmu'), cast: tx('A famous singer and a huge crowd', 'Penyanyi terkenal dan lautan penonton'), expression: 'Shocked', stage: { who: 'broken-door-singer', body: 'feminine', place: 'landmark', count: 2 },
      because: tx('You never apologized to the singer', 'Kamu tidak pernah minta maaf kepada penyanyi itu'),
      story: tx('The singer now reads your message out at her concerts, and the crowd shouts "broken door" with her. Tonight you\'re there.', 'Sekarang penyanyi itu membacakan pesanmu di konsernya, dan penontonnya ikut berteriak "pintu rusak". Malam ini kamu ada di sana.'),
      choices: [
        ch(tx('Apologize backstage', 'Minta maaf di belakang panggung'), tx('The singer thinks about it, forgives you, and stops reading the message.', 'Penyanyinya berpikir sebentar, memaafkanmu, lalu berhenti membacakan pesan itu.'), { change: { heat: -8 } }),
        ch(tx('Walk onto the stage', 'Naik ke panggung'), tx('You read it out yourself. The singer laughs, and the crowd cheers for both of you.', 'Kamu membacakannya sendiri. Penyanyinya tertawa, dan penonton bersorak untuk kalian berdua.'), { size: { fans: 3 }, change: heat(4, 'Obsession'), rolled: { bad: { outcome: tx('Security carries you out before you reach the microphone, and the crowd waves goodbye.', 'Petugas keamanan membawamu keluar sebelum kamu sampai ke mikrofon, dan penonton melambaikan tangan.'), size: { haters: 2 }, change: heat(6, 'Legal') } } }),
        ch(tx('Sell "broken door" shirts', 'Jual kaus "pintu rusak"'), tx('You sell every shirt outside the concert, mostly to the singer\'s fans, who still dislike you.', 'Semua kausmu habis di luar konser, kebanyakan dibeli fans penyanyi itu, yang tetap tidak suka kamu.'), { pay: 1.5, size: { haters: 1 } }),
      ],
    }),
  ],
};

const STREET: SeasonStory = {
  id: 'your-street', minTier: 'Influencer', cards: [
    dated({
      id: 'your-street-1', title: tx('A Street With Your Name', 'Jalan dengan Namamu'), cast: tx('A small-town mayor with a street map', 'Wali kota kecil dengan peta jalan'), expression: 'Delighted', stage: { who: 'street-mayor', body: 'feminine', place: 'city-street' }, mood: 'opportunity',
      story: tx('A small town wants to name a street after you, so that more visitors come. It\'s a short street behind the fish market.', 'Sebuah kota kecil ingin memakai namamu untuk nama jalan supaya ramai pengunjung. Jalannya pendek, di belakang pasar ikan.'),
      choices: [
        ch(tx('Suggest a local hero', 'Usulkan pahlawan setempat'), tx('The town names the street after a firefighter, who sends you a thank-you card.', 'Jalannya dinamai dari seorang petugas pemadam kebakaran, dan dia mengirimimu kartu ucapan terima kasih.'), { change: { heat: -5 } }),
        ch(tx('Accept the street', 'Terima jalannya'), tx('The mayor orders the sign, and the local paper writes about you.', 'Wali kotanya memesan papan jalan, dan koran setempat menulis tentangmu.'), { size: { fans: 1 }, followUp: 'your-street-2' }),
        ch(tx('Ask for something bigger', 'Minta yang lebih besar'), tx('The mayor gives you a longer street. Everyone hears about it, and many people call you arrogant.', 'Kamu diberi jalan yang lebih panjang. Beritanya tersebar, dan banyak yang menyebutmu sombong.'), { size: { fans: 2, haters: 2 }, followUp: 'your-street-2' }),
      ],
    }),
    next({
      id: 'your-street-2', title: tx('One Man Says No', 'Satu Orang Menolak'), cast: tx('An old man with his arms folded', 'Kakek yang melipat tangan'), expression: 'Shocked', stage: { who: 'street-old-man', body: 'masculine', place: 'city-street' }, mood: 'trouble',
      because: tx('A town is naming a street after you', 'Sebuah kota memakai namamu untuk nama jalan'),
      story: tx('A man has lived on the street for fifty years. He doesn\'t want your name on his letters.', 'Seorang kakek sudah lima puluh tahun tinggal di jalan itu. Dia tidak mau namamu ada di alamat rumahnya.'),
      choices: [
        ch(tx('Keep your name', 'Tetap pakai namamu'), tx('The sign goes up, and the man paints his own address on his wall.', 'Papannya dipasang, dan kakek itu mengecat alamatnya sendiri di tembok.'), { size: { fans: 1, haters: 1 }, followUp: 'your-street-3a' }),
        ch(tx('Use his name instead', 'Pakai namanya saja'), tx('He says that\'s silly, and then he asks how big the letters will be.', 'Katanya itu konyol, lalu dia bertanya sebesar apa hurufnya nanti.'), { change: { heat: -5 }, followUp: 'your-street-3b' }),
        ch(tx('Persuade him over tea', 'Bujuk dia sambil minum teh'), tx('You drink four cups of tea with him, and he agrees to your name.', 'Kalian menghabiskan empat cangkir teh, dan dia setuju namamu dipakai.'), { costSlots: 1, size: { fans: 1 }, followUp: 'your-street-3a', rolled: { bad: { outcome: tx('After four cups of tea, he has persuaded you instead. The street gets his name.', 'Setelah empat cangkir teh, malah kamu yang terbujuk. Jalan itu akhirnya memakai namanya.'), change: { heat: -4 }, followUp: 'your-street-3b' } } }),
      ],
    }),
    next({
      id: 'your-street-3a', title: tx('Someone Keeps Stealing the Sign', 'Papan Jalannya Terus Dicuri'), cast: tx('A mayor beside an empty pole', 'Wali kota di samping tiang kosong'), expression: 'Shocked', stage: { who: 'street-mayor', body: 'feminine', place: 'city-street' },
      because: tx('A street has your name', 'Ada jalan yang memakai namamu'),
      story: tx('Your fans have stolen the street sign three times. The mail no longer arrives, and the mayor asks for your help.', 'Fans-mu sudah tiga kali mencuri papan jalannya. Surat-surat tidak sampai lagi, dan wali kotanya minta bantuanmu.'),
      choices: [
        ch(tx('Sell copies of it', 'Jual tiruannya'), tx('Fans buy copies and leave the real one alone. Some people say you planned it.', 'Fans membeli tiruannya dan tidak mencuri lagi. Kata sebagian orang, kamu sengaja merencanakannya.'), { pay: 1.3, size: { haters: 1 } }),
        ch(tx('Paint the road yourself', 'Cat namamu di jalan'), tx('You paint your name across the whole road. A big crowd comes to watch, and the traffic stops.', 'Kamu mengecat namamu selebar jalan. Banyak orang datang menonton, dan lalu lintas macet.'), { size: { fans: 2 }, change: heat(5, 'Legal') }),
        ch(tx('Ask for it back', 'Minta dikembalikan'), tx('Four signs come back, and one of them is from another town.', 'Empat papan dikembalikan, dan salah satunya dari kota lain.'), { change: { heat: -5 }, feedPost: tx('whoever has the street sign please bring it back. people need their mail', 'yang bawa papan jalannya tolong balikin ya. kasihan warganya nggak dapat surat') }),
      ],
    }),
    next({
      id: 'your-street-3b', title: tx('He Gives Tours Now', 'Kakek Itu Jadi Pemandu Wisata'), cast: tx('A proud old man with a map', 'Kakek yang bangga dengan sebuah peta'), expression: 'Happy', stage: { who: 'street-old-man', body: 'masculine', place: 'city-street' }, mood: 'opportunity',
      because: tx('You gave your street to an old man', 'Kamu memberikan nama jalan itu kepada seorang kakek'),
      story: tx('The old man loves his street so much that he gives tours. He wants you to be his assistant for a day.', 'Kakek itu bangga sekali dengan jalannya, sampai dia jadi pemandu wisata. Dia ingin kamu jadi asistennya selama sehari.'),
      choices: [
        ch(tx('Just take the tour', 'Ikut turnya saja'), tx('He shows you forty houses, and tells you who lived in each one.', 'Dia menunjukkan empat puluh rumah, dan bercerita siapa saja yang pernah tinggal di sana.'), { change: { heat: -6 } }),
        ch(tx('Hold his umbrella', 'Bawakan payungnya'), tx('You follow him all day with an umbrella, and everybody wants a photo of you two.', 'Kamu mengikutinya seharian sambil membawa payung, dan semua orang ingin memotret kalian.'), { costSlots: 1, size: { fans: 2 } }),
        ch(tx('Start your own tour', 'Buat tur sendiri'), tx('Your tour is full and his is empty. You earn a lot, and the whole street is angry.', 'Turmu penuh, dan tur kakek itu kosong. Kamu dapat banyak uang, dan seluruh warga jalan itu marah.'), { pay: 1.4, size: { haters: 1 }, change: heat(3, 'Outrage') }),
      ],
    }),
  ],
};

const WAX: SeasonStory = {
  id: 'wax-figure', minTier: 'Influencer', cards: [
    dated({
      id: 'wax-figure-1', title: tx('A Wax Figure of You', 'Patung Lilin Kamu'), cast: tx('A museum owner and a visitor', 'Pemilik museum dan seorang pengunjung'), expression: 'Shocked', stage: { place: 'museum', count: 2 }, mood: 'opportunity',
      story: tx('A museum has made a wax figure of you. Visitors hug it, and they say it\'s nicer than you.', 'Sebuah museum membuat patung lilin dirimu. Pengunjung memeluknya, dan kata mereka patung itu lebih ramah dari kamu.'),
      choices: [
        ch(tx('Pose beside it', 'Berpose di sebelahnya'), tx('You take photos with visitors for an hour, and three of them ask you to step aside.', 'Kamu berfoto dengan pengunjung selama satu jam, dan tiga orang memintamu minggir.'), { size: { fans: 1 }, change: heat(3, 'Obsession'), followUp: 'wax-figure-2', feedPost: tx('one of us is made of wax. no i won\'t say which', 'salah satu dari kami terbuat dari lilin. tebak yang mana') }),
        ch(tx('Ask for a fee', 'Minta bayaran'), tx('The museum pays you for using your face, and a few visitors call you greedy.', 'Museumnya membayarmu karena memakai wajahmu, dan beberapa pengunjung menyebutmu serakah.'), { pay: 0.7, size: { haters: 1 }, followUp: 'wax-figure-2' }),
        ch(tx('Avoid the museum', 'Jauhi museumnya'), tx('You stay away for a while, and the figure keeps hugging people without you.', 'Kamu tidak datang lagi untuk sementara, dan patungmu tetap ramai dipeluk orang.'), { change: { heat: -5 } }),
      ],
    }),
    next({
      id: 'wax-figure-2', title: tx('TV Wants the Wax Figure', 'TV Mengundang Patungmu'), cast: tx('A TV host with an invitation', 'Pembawa acara TV dengan undangan'), expression: 'Upset', stage: { place: 'office', kind: 'person' },
      because: tx('A museum has a wax figure of you', 'Sebuah museum punya patung lilin kamu'),
      story: tx('A talk show invites the wax figure as its guest. The host says the figure is easier to work with than you.', 'Sebuah acara bincang-bincang mengundang patung lilinmu jadi tamu. Kata pembawa acaranya, patung itu lebih gampang diajak kerja sama.'),
      choices: [
        ch(tx('Send the figure', 'Kirim patungnya'), tx('It sits on the sofa for an hour while you\'re paid to stay home. Viewers love it.', 'Patungnya duduk di sofa selama satu jam, sementara kamu dibayar untuk di rumah. Penonton suka.'), { pay: 0.6, followUp: 'wax-figure-3a' }),
        ch(tx('Pretend to be it', 'Pura-pura jadi patung'), tx('You sit still for an hour, until you sneeze. The host screams, and viewers cheer.', 'Kamu duduk diam selama satu jam, lalu kamu bersin. Pembawa acaranya menjerit, dan penonton bersorak.'), { size: { fans: 2 }, change: heat(4, 'Burnout'), followUp: 'wax-figure-3b' }),
        ch(tx('Demand your own seat', 'Minta kursi sendiri'), tx('They let you come instead, but viewers complain that they wanted the figure.', 'Kamu boleh datang menggantikannya, tapi penonton mengeluh karena menunggu patungnya.'), { size: { fans: 1, haters: 1 }, followUp: 'wax-figure-3b' }),
      ],
    }),
    next({
      id: 'wax-figure-3a', title: tx('The Figure Took Your Job', 'Patung Itu Mengambil Pekerjaanmu'), cast: tx('A shop owner and a wax figure', 'Pemilik toko dan patung lilin'), expression: 'Upset', stage: { place: 'shopping-mall' },
      because: tx('You sent your wax figure to a TV show', 'Kamu mengirim patung lilinmu ke acara TV'),
      story: tx('Now everyone invites the wax figure. Today it\'s opening a new store, and nobody asked you to come.', 'Sekarang semua orang mengundang patung lilinmu. Hari ini ia meresmikan toko baru, dan tidak ada yang mengundangmu.'),
      choices: [
        ch(tx('Take it back', 'Kembalikan ke museum'), tx('You carry it back to the museum on your shoulder, and the invitations stop.', 'Kamu memanggulnya kembali ke museum, dan undangannya pun berhenti.'), { change: { heat: -6 } }),
        ch(tx('Let it work', 'Biarkan ia bekerja'), tx('You\'re paid while you stay in bed, and some of your fans become the figure\'s fans.', 'Kamu dibayar sambil rebahan, dan sebagian fans-mu jadi fans patung itu.'), { pay: 2, size: { fans: -1 } }),
        ch(tx('Cut the ribbon together', 'Gunting pita bersama'), tx('You and the figure open the store side by side, and the crowd asks which one is real.', 'Kamu dan patungmu meresmikan toko itu berdampingan, dan orang-orang bertanya mana yang asli.'), { size: { fans: 2 }, change: heat(5, 'Obsession') }),
      ],
    }),
    next({
      id: 'wax-figure-3b', title: tx('The Figure Went to Dinner', 'Patungmu Makan Malam di Luar'), cast: tx('A nervous fan with a wax figure', 'Fans yang gugup dengan patung lilin'), expression: 'Shocked', stage: { place: 'restaurant' },
      because: tx('You took the wax figure\'s place on TV', 'Kamu menggantikan patung lilinmu di TV'),
      story: tx('A fan felt sorry for your wax figure because it missed the show. They took it out of the museum and bought it dinner.', 'Seorang fans kasihan kepada patung lilinmu karena tidak jadi masuk TV. Dia membawanya keluar dari museum dan mentraktirnya makan malam.'),
      choices: [
        ch(tx('Get the fan hired', 'Carikan fans itu pekerjaan'), tx('The museum pays the fan to guard your figure, and nobody has touched it since.', 'Museumnya menggaji fans itu untuk menjaga patungmu, dan sejak itu tidak ada yang berani menyentuhnya.'), { size: { fans: 1 } }),
        ch(tx('Join them for dinner', 'Ikut makan malam'), tx('You eat the figure\'s food and pay the bill. Photos of the dinner are in every paper.', 'Kamu memakan jatah patungnya dan membayar tagihannya. Foto makan malam itu ada di semua koran.'), { pay: -0.3, size: { fans: 2 }, change: heat(4, 'Obsession') }),
        ch(tx('Report the fan', 'Laporkan fans itu'), tx('The police take the fan home, and the museum locks its doors at night.', 'Polisi mengantar fans itu pulang, dan museumnya sekarang dikunci setiap malam.'), { size: { haters: 1 }, change: { heat: -8 } }),
      ],
    }),
  ],
};

const TOY: SeasonStory = {
  id: 'talking-toy', minTier: 'Influencer', cards: [
    dated({
      id: 'talking-toy-1', title: tx('The Doll Says Something Strange', 'Boneka Ini Bicara Aneh'), cast: tx('A toy designer with a talking doll', 'Desainer mainan dengan boneka yang bisa bicara'), expression: 'Shocked', stage: { place: 'shopping-mall' },
      story: tx('A toy company has made a doll of you. When you press its hand, it says, "I can see you."', 'Sebuah perusahaan mainan membuat boneka dirimu. Kalau tangannya ditekan, boneka itu bilang, "Aku bisa melihatmu."'),
      choices: [
        ch(tx('Refuse the doll', 'Tolak bonekanya'), tx('The company makes a talking potato instead.', 'Perusahaannya jadi membuat boneka kentang yang bisa bicara.'), { change: { heat: -5 } }),
        ch(tx('Approve it anyway', 'Setujui saja'), tx('The company pays you and sends the doll to every toy store.', 'Perusahaannya membayarmu dan mengirim boneka itu ke semua toko mainan.'), { pay: 1, change: heat(4, 'Obsession'), followUp: 'talking-toy-2' }),
        ch(tx('Record a nicer line', 'Rekam kalimat yang lebih ramah'), tx('You say "Have a nice day" forty times, and the designer adds it to the doll as a second line.', 'Kamu mengucapkan "Semoga harimu menyenangkan" empat puluh kali, dan desainernya menambahkannya sebagai kalimat kedua.'), { costSlots: 1, pay: 0.6, followUp: 'talking-toy-2' }),
      ],
    }),
    next({
      id: 'talking-toy-2', title: tx('The Doll Talks at Night', 'Bonekanya Bicara Tengah Malam'), cast: tx('Two tired parents with a doll', 'Sepasang orang tua yang mengantuk dengan boneka'), expression: 'Shocked', stage: { place: 'shopping-mall' }, mood: 'trouble',
      because: tx('There is a doll of you in the stores', 'Ada boneka dirimu di toko-toko'),
      story: tx('At 3 a.m., every doll says "I can see you" by itself. Tired parents want their money back.', 'Setiap jam 3 pagi, semua boneka bilang "Aku bisa melihatmu" dengan sendirinya. Para orang tua yang kurang tidur minta uang mereka kembali.'),
      choices: [
        ch(tx('Pay the parents back', 'Kembalikan uang mereka'), tx('The dolls leave the stores, and the parents can sleep again.', 'Bonekanya ditarik dari toko, dan para orang tua bisa tidur lagi.'), { pay: -0.8, change: { heat: -7 }, followUp: 'talking-toy-3a' }),
        ch(tx('Call it a feature', 'Bilang itu memang fiturnya'), tx('Parents are furious, but people who like scary things buy every doll.', 'Para orang tua marah besar, tapi pencinta hal-hal seram memborong semua bonekanya.'), { pay: 1, size: { haters: 2 }, followUp: 'talking-toy-3b' }),
        ch(tx('Blame the toy company', 'Salahkan perusahaannya'), tx('The company says sorry and takes all the dolls out of the stores.', 'Perusahaannya minta maaf dan menarik semua boneka dari toko.'), { followUp: 'talking-toy-3a', rolled: { bad: { outcome: tx('The company blames you too. Everyone hears about the argument, and even more dolls are sold.', 'Perusahaannya balik menyalahkanmu. Semua orang mendengar pertengkaran itu, dan bonekanya malah makin laku.'), size: { haters: 1 }, change: heat(5, 'Legal'), followUp: 'talking-toy-3b' } } }),
      ],
    }),
    next({
      id: 'talking-toy-3a', title: tx('You Have the Last Doll', 'Boneka Terakhir Ada di Kamu'), cast: tx('An excited collector with a big box', 'Kolektor yang bersemangat dengan kotak besar'), expression: 'Shocked', stage: { place: 'home' }, mood: 'opportunity',
      because: tx('The dolls of you left the stores', 'Boneka dirimu ditarik dari toko'),
      story: tx('Now that the dolls are gone, a collector wants to buy the one in your closet. It still talks every night.', 'Karena bonekanya sudah tidak dijual, seorang kolektor ingin membeli yang ada di lemarimu. Boneka itu masih bicara setiap malam.'),
      choices: [
        ch(tx('Take out the batteries', 'Lepas baterainya'), tx('The doll is quiet at last, and you sleep the whole night.', 'Bonekanya akhirnya diam, dan kamu tidur nyenyak sampai pagi.'), { change: { heat: -6 } }),
        ch(tx('Sell the doll', 'Jual bonekanya'), tx('The collector pays a lot, and then calls you every night at 3 a.m.', 'Kolektornya membayar mahal, lalu meneleponmu setiap jam 3 pagi.'), { pay: 1.6, change: heat(4, 'Obsession') }),
        ch(tx('Film it at night', 'Rekam malam-malam'), tx('Thousands of people stay up to hear it talk, and you don\'t sleep either.', 'Ribuan orang begadang untuk mendengarnya bicara, dan kamu juga tidak tidur.'), { size: { fans: 2 }, change: heat(5, 'Burnout'), feedPost: tx('going live at 3am with the doll. do not come alone', 'live jam 3 pagi bareng bonekanya. jangan nonton sendirian') }),
      ],
    }),
    next({
      id: 'talking-toy-3b', title: tx('A Horror Film About You', 'Film Horor tentang Kamu'), cast: tx('A film director holding a doll', 'Sutradara film yang memegang boneka'), expression: 'Shocked', stage: { place: 'cinema', kind: 'person' }, mood: 'opportunity',
      because: tx('The talking doll became famous', 'Boneka yang bisa bicara itu jadi terkenal'),
      story: tx('The doll is so famous that a director wants to make a horror film about it. You would be its first victim.', 'Boneka itu terkenal sekali, sampai seorang sutradara ingin membuat film horornya. Kamu jadi korban pertamanya.'),
      choices: [
        ch(tx('Only sell your name', 'Jual namamu saja'), tx('You\'re paid well for a terrible film, and your name is in the title.', 'Kamu dibayar mahal untuk film yang jelek sekali, dan namamu ada di judulnya.'), { pay: 1.6, size: { haters: 1 } }),
        ch(tx('Play the victim', 'Jadi korbannya'), tx('You scream for a whole day, and people come to the cinema to see you run away.', 'Kamu menjerit seharian, dan orang-orang datang ke bioskop untuk melihatmu kabur.'), { costSlots: 1, pay: 0.6, size: { fans: 2 } }),
        ch(tx('Play the doll instead', 'Jadi bonekanya saja'), tx('You only say one sentence, and it scares the whole country. People love you in it.', 'Kamu cuma mengucapkan satu kalimat, dan seluruh negeri ketakutan. Orang-orang suka aktingmu.'), { size: { fans: 3 }, change: heat(5, 'Obsession'), rolled: { bad: { outcome: tx('You\'re so scary that parents cross the street when they see you.', 'Kamu terlalu seram, sampai para orang tua menyeberang jalan kalau melihatmu.'), size: { haters: 2 }, change: heat(4, 'Obsession') } } }),
      ],
    }),
  ],
};

const MUSEUM: SeasonStory = {
  id: 'museum-phone', minTier: 'Influencer', cards: [
    dated({
      id: 'museum-phone-1', title: tx('A Museum Wants Your Phone', 'Museum Mau HP Lamamu'), cast: tx('A museum director in white gloves', 'Direktur museum dengan sarung tangan putih'), expression: 'Shocked', stage: { place: 'museum', kind: 'person' }, mood: 'opportunity',
      story: tx('A museum is making a hall about the internet. It wants to show the old phone you used for your first post.', 'Sebuah museum membuat ruangan tentang internet. Mereka ingin memajang HP lama yang kamu pakai untuk post pertamamu.'),
      choices: [
        ch(tx('Promise it right away', 'Langsung janjikan'), tx('The museum announces it the same day. You don\'t know where the phone is.', 'Museumnya mengumumkannya hari itu juga. Kamu tidak tahu HP-nya ada di mana.'), { size: { fans: 1 }, change: heat(3, 'Burnout'), followUp: 'museum-phone-2' }),
        ch(tx('Search your home first', 'Cari dulu di rumah'), tx('You empty every drawer and find some forgotten money, but not the phone.', 'Kamu membongkar semua laci dan menemukan uang yang terlupa, tapi bukan HP-nya.'), { costSlots: 1, pay: 0.3, followUp: 'museum-phone-2' }),
        ch(tx('Say you lost it', 'Bilang sudah hilang'), tx('The museum shows somebody\'s old keyboard instead.', 'Museumnya jadi memajang keyboard lama milik orang lain.'), { change: { heat: -5 } }),
      ],
    }),
    next({
      id: 'museum-phone-2', title: tx('Someone Still Uses Your Phone', 'HP-mu Masih Dipakai Orang'), cast: tx('A stranger with a cracked phone', 'Orang asing dengan HP retak'), expression: 'Shocked', stage: { place: 'thrift-shop', body: 'masculine' },
      because: tx('A museum wants your old phone', 'Sebuah museum ingin memajang HP lamamu'),
      story: tx('You find your old phone at last. A stranger bought it secondhand years ago, and still uses it every day.', 'HP lamamu akhirnya ketemu. Seseorang membelinya bekas bertahun-tahun lalu, dan masih memakainya setiap hari.'),
      choices: [
        ch(tx('Buy it back', 'Beli kembali'), tx('The stranger asks for a much newer phone, and the museum gets the real one.', 'Orang itu minta diganti HP yang jauh lebih baru, dan museumnya mendapat HP yang asli.'), { pay: -0.6, followUp: 'museum-phone-3a' }),
        ch(tx('Ask to borrow it', 'Minta dipinjami'), tx('He says yes, but you have to take all his messages to him for the rest of the day.', 'Dia setuju, tapi seharian kamu harus mengantarkan semua pesan yang masuk untuknya.'), { costSlots: 1, followUp: 'museum-phone-3a' }),
        ch(tx('Bring a fake one', 'Bawa yang palsu'), tx('You find a phone of the same color, and the museum puts it behind glass.', 'Kamu menemukan HP dengan warna yang sama, dan museumnya memajangnya di balik kaca.'), { change: heat(5, 'Legal'), followUp: 'museum-phone-3b' }),
      ],
    }),
    next({
      id: 'museum-phone-3a', title: tx('The Phone Is Ringing', 'HP di Museum Berdering'), cast: tx('A museum guard and a ringing phone', 'Penjaga museum dan HP yang berdering'), expression: 'Shocked', stage: { place: 'museum' },
      because: tx('You gave the museum your real old phone', 'Kamu memberi museum HP lamamu yang asli'),
      story: tx('In the middle of the opening, your old phone rings behind the glass. It\'s the mother of the man who used it last.', 'Di tengah acara pembukaan, HP lamamu berdering di balik kaca. Yang menelepon ibu dari pria yang terakhir memakainya.'),
      choices: [
        ch(tx('Answer the phone', 'Angkat teleponnya'), tx('She asks why her son never calls. You talk for ten minutes, and all the visitors listen.', 'Dia bertanya kenapa anaknya tidak pernah menelepon. Kalian mengobrol sepuluh menit, dan semua pengunjung mendengarkan.'), { size: { fans: 1 }, change: { heat: -3 } }),
        ch(tx('Say it\'s art', 'Bilang itu karya seni'), tx('Critics praise the ringing phone. The mother calls nine more times, and then she\'s angry.', 'Para kritikus memuji HP yang berdering itu. Ibunya menelepon sembilan kali lagi, lalu dia marah.'), { size: { fans: 2, haters: 1 } }),
        ch(tx('Sell the ringtone', 'Jual nada deringnya'), tx('The museum shop pays you for it, and soon the whole hall is ringing.', 'Toko museumnya membayarmu, dan tidak lama kemudian seluruh ruangan berdering.'), { pay: 1.2, size: { haters: 1 } }),
      ],
    }),
    next({
      id: 'museum-phone-3b', title: tx('The Expert Has a Question', 'Sang Ahli Punya Pertanyaan'), cast: tx('A phone expert with a magnifying glass', 'Ahli HP dengan kaca pembesar'), expression: 'Shocked', stage: { place: 'museum', kind: 'person' }, mood: 'trouble',
      because: tx('You gave the museum a fake phone', 'Kamu memberi museum HP palsu'),
      story: tx('People stand in line for hours to see the fake phone. Then an expert asks the museum to open it.', 'Orang-orang antre berjam-jam untuk melihat HP palsu itu. Lalu seorang ahli meminta museum membukanya.'),
      choices: [
        ch(tx('Donate to the museum', 'Sumbang museumnya'), tx('The museum puts your name on a bench and doesn\'t invite the expert again.', 'Museumnya memasang namamu di sebuah bangku dan tidak mengundang ahli itu lagi.'), { pay: -1, size: { fans: 1 } }),
        ch(tx('Admit it\'s fake', 'Akui itu palsu'), tx('The museum moves it to a hall of famous fakes, where even more people come to see it.', 'Museumnya memindahkan HP itu ke ruangan barang palsu terkenal, dan pengunjungnya malah bertambah.'), { size: { fans: 1, haters: 1 }, change: { heat: -5 } }),
        ch(tx('Distract the expert', 'Alihkan perhatiannya'), tx('You ask about the expert\'s childhood until the museum closes, and the line gets longer.', 'Kamu bertanya tentang masa kecilnya sampai museumnya tutup, dan antreannya makin panjang.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The expert opens it and sees that the phone is only a year old.', 'Ahlinya membuka HP itu, dan ternyata umurnya baru setahun.'), size: { haters: 2 }, change: heat(7, 'Legal') } } }),
      ],
    }),
  ],
};

const MINISTER: SeasonStory = {
  id: 'minister-video', minTier: 'Influencer', cards: [
    dated({
      id: 'minister-video-1', title: tx('The Minister Needs a Video', 'Menteri Butuh Video'), cast: tx('A minister in a suit with a trash can', 'Menteri berjas dengan tempat sampah'), expression: 'Shocked', stage: { who: 'bottle-minister', body: 'masculine', place: 'office', kind: 'person' },
      story: tx('A minister wants one good video about recycling bottles. Nobody watched the last nine.', 'Seorang menteri ingin satu video bagus tentang daur ulang botol. Sembilan video sebelumnya tidak ada yang menonton.'),
      choices: [
        ch(tx('Dress as a bottle', 'Pakai kostum botol'), tx('People watch the bottle dance all day, but your costume has no air holes.', 'Orang-orang menonton joget botolmu seharian, tapi kostumnya pengap sekali.'), { size: { fans: 2 }, change: heat(4, 'Burnout'), followUp: 'minister-video-2' }),
        ch(tx('Say you\'re busy', 'Bilang kamu sibuk'), tx('The minister makes the tenth video alone.', 'Menterinya membuat video kesepuluh sendirian.'), { change: { heat: -5 } }),
        ch(tx('Read the official text', 'Baca naskah resminya'), tx('You read all forty rules out loud. Every school has to show the video. Students are bored, and you\'re paid well.', 'Kamu membacakan keempat puluh aturannya. Semua sekolah wajib memutar videonya. Para murid bosan, dan kamu dibayar mahal.'), { pay: 1, size: { haters: 1 }, followUp: 'minister-video-2' }),
      ],
    }),
    next({
      id: 'minister-video-2', title: tx('Too Many Bottles', 'Terlalu Banyak Botol'), cast: tx('A minister in a suit, covered in bottles', 'Menteri berjas yang dikelilingi botol'), expression: 'Shocked', stage: { who: 'bottle-minister', body: 'masculine', place: 'city-street', kind: 'person' }, mood: 'trouble',
      because: tx('You made the recycling video', 'Kamu membuat video daur ulang'),
      story: tx('Your video works too well. Millions of bottles are blocking the street, and the minister says it\'s your fault.', 'Videomu terlalu berhasil. Jutaan botol menutupi jalan, dan kata menterinya ini salahmu.'),
      choices: [
        ch(tx('Build something with them', 'Buat sesuatu dari botolnya'), tx('Hundreds of people come to help you build, and nobody agrees on what it is.', 'Ratusan orang datang membantumu, dan belum ada yang sepakat itu mau jadi apa.'), { costSlots: 1, size: { fans: 1 }, followUp: 'minister-video-3a' }),
        ch(tx('Blame the minister', 'Salahkan menterinya'), tx('You say the ministry wasn\'t ready. Most people agree with you, and the minister\'s friends don\'t.', 'Kamu bilang kementeriannya tidak siap. Kebanyakan orang setuju, kecuali teman-teman menterinya.'), { size: { fans: 2, haters: 1 }, change: heat(5, 'Outrage'), followUp: 'minister-video-3b' }),
      ],
    }),
    next({
      id: 'minister-video-3a', title: tx('A Giant Bottle Statue of You', 'Patung Raksasamu dari Botol'), cast: tx('A minister in a suit under a statue', 'Menteri berjas di bawah patung'), expression: 'Shocked', stage: { who: 'bottle-minister', body: 'masculine', place: 'landmark', kind: 'person' },
      because: tx('You built something from the bottles', 'Kamu membuat sesuatu dari botol-botol itu'),
      story: tx('The bottles are now a giant statue of you. The minister wants to open it today, but it\'s leaning to one side.', 'Botol-botol itu sekarang jadi patung raksasa dirimu. Menterinya ingin meresmikannya hari ini, tapi patungnya miring.'),
      choices: [
        ch(tx('Take it down', 'Bongkar patungnya'), tx('The bottles are finally recycled, and the minister writes you a thank-you letter.', 'Botolnya akhirnya didaur ulang, dan menterinya menulis surat terima kasih untukmu.'), { change: { heat: -7 } }),
        ch(tx('Open it anyway', 'Tetap resmikan'), tx('The statue stays up, and tourists come from everywhere to lean next to it.', 'Patungnya tetap berdiri, dan turis berdatangan untuk berfoto miring di sebelahnya.'), { size: { fans: 3, haters: 1 }, rolled: { bad: { outcome: tx('It falls apart slowly during the speech. Nobody is hurt, but people have to dig the minister out.', 'Patungnya runtuh pelan-pelan saat pidato. Tidak ada yang terluka, tapi menterinya harus digali dari tumpukan botol.'), size: { fans: 1, haters: 1 }, change: heat(8, 'Legal') } } }),
        ch(tx('Sell it in pieces', 'Jual per bagian'), tx('Somebody buys the left hand first. You earn well, and the builders wanted to keep it.', 'Tangan kirinya laku duluan. Kamu dapat banyak uang, padahal para pembuatnya ingin patung itu tetap ada.'), { pay: 1.4, size: { haters: 1 } }),
      ],
    }),
    next({
      id: 'minister-video-3b', title: tx('The Government Wants You', 'Pemerintah Menginginkanmu'), cast: tx('A government official with a folder', 'Pejabat pemerintah dengan map'), expression: 'Shocked', stage: { place: 'office', kind: 'person' }, mood: 'opportunity',
      because: tx('You blamed the minister for the bottles', 'Kamu menyalahkan menteri soal botol-botol itu'),
      story: tx('The minister has quit because of the bottles. The government asks if you can do the job for one day.', 'Menterinya mundur gara-gara botol itu. Pemerintah bertanya apa kamu bisa menggantikannya selama sehari.'),
      choices: [
        ch(tx('Be minister today', 'Jadi menteri sehari'), tx('You sign papers, open a bridge, and get paid. It\'s the longest day of your life.', 'Kamu menandatangani berkas, meresmikan jembatan, dan digaji. Ini hari terpanjang dalam hidupmu.'), { costSlots: 1, pay: 0.8, size: { fans: 2 }, change: heat(4, 'Burnout'), feedPost: tx('minister for one day. please recycle 🫡', 'jadi menteri sehari. jangan lupa daur ulang ya 🫡') }),
        ch(tx('Refuse politely', 'Tolak baik-baik'), tx('The government finds somebody else, and the news stops talking about you.', 'Pemerintah mencari orang lain, dan berita tidak lagi membahasmu.'), { change: { heat: -7 } }),
        ch(tx('Suggest a garbage collector', 'Usulkan petugas sampah'), tx('The garbage collector clears the street by evening. People cheer, and politicians are offended.', 'Petugas sampah itu membereskan jalannya sebelum malam. Orang-orang bersorak, dan para politikus tersinggung.'), { size: { fans: 2, haters: 1 } }),
      ],
    }),
  ],
};

export const FAME_STORIES: SeasonStory[] = [
  DOCUMENTARY, COOKING, MATCH, BOOK, STRIKE, RETREAT,
  MESSAGES, STREET, WAX, TOY, MUSEUM, MINISTER,
];
