// ───────────────────────────────────────────────────────────
// THE RIVAL'S CHARACTER STORIES (ADR-119), for any niche.
//   rival-talk      face to face: peace, rivals in public only, or war
//   rival-ally      a video made together, and who had the idea
//   rival-frenemy   a bet for the fans: the loser wears the winner's face on a shirt
//   rival-nemesis   one front-row seat at Fashion Week, and both of you want it
// The last three can start long after the talk, or without one, so they never mention it.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ───────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { card, ch, heat, message, say, type CharacterStory } from './kit';

const TALK: CharacterStory = {
  id: 'rival-talk', who: 'rival', title: tx('Where you two stand', 'Hubungan kalian berdua'), needs: { tier: 'Influencer', stance: 'open' },
  parts: [
    [card('rival', {
      id: 'rival-talk-cafe', title: tx('{rival} wants to talk', '{rival} ingin bicara'), cast: tx('{rival} at a cafe table', '{rival} di meja kafe'), expression: 'Neutral', stage: { place: 'cafe' },
      story: tx('At a cafe, {rival} admits that {rival.she} checks your page every morning. People always compare you two, so {rival.she} asks: are you friends or enemies?', 'Di kafe, {rival} mengaku bahwa dia melihat profilmu setiap pagi. Orang selalu membandingkan kalian, jadi dia bertanya: kalian ini teman atau musuh?'),
      choices: [
        ch(tx('Make peace', 'Berdamai'), tx('You shake hands and agree to support each other. Some fans liked you better as rivals, and they leave.', 'Kalian bersalaman dan sepakat saling mendukung. Sebagian fans lebih suka kalian jadi rival, lalu mereka pergi.'), { stance: 'ally', bond: 4, size: { fans: -1 }, change: { heat: -4 }, flag: 'char:rival-talk:peace' }),
        ch(tx('Be rivals in public', 'Jadi rival di depan umum'), tx('You agree to compete online and be friends in private. Your first post about it brings new fans, but also starts an argument.', 'Kalian sepakat bersaing di Flaunt, tapi berteman di luar itu. Post pertamamu soal ini membawa fans baru, tapi juga memicu keributan.'), { stance: 'frenemy', bond: 3, size: { fans: 1 }, change: heat(3, 'Outrage'), flag: 'char:rival-talk:deal', feedPost: tx('met {rival.handle} today. i\'m still better 😌', 'tadi ketemu {rival.handle}. tetap bagusan aku 😌') }),
        ch(tx('Declare war', 'Nyatakan perang'), tx('You tell {rival.him} that only one of you can be the best. New fans and haters come, and both sides fight online.', 'Kamu bilang hanya satu dari kalian yang bisa jadi yang terbaik. Fans dan haters baru berdatangan, dan kedua pihak ribut di Flaunt.'), { stance: 'nemesis', bond: -4, size: { fans: 2, haters: 2 }, change: heat(6, 'Outrage'), flag: 'char:rival-talk:war', feedPost: tx('only one of us can be the best, {rival.handle}. it\'s me', 'yang terbaik cuma boleh satu, {rival.handle}. dan itu aku') }),
      ],
    })],
  ],
  endings: [
    { id: 'allies', if: 'char:rival-talk:peace', history: tx('You and {rival} talked and made peace', 'Kamu dan {rival} bicara baik-baik dan berdamai'), bond: 3, post: tx('had a long talk with {player.handle}. we\'re good now 🤝', 'habis ngobrol lama sama {player.handle}. kita udah baikan 🤝') },
    { id: 'frenemies', if: 'char:rival-talk:deal', history: tx('You and {rival} agreed to be rivals only in public', 'Kamu dan {rival} sepakat jadi rival di depan umum saja'), bond: 2, post: tx('{player.handle} thinks {player.she} can beat me. cute', '{player.handle} kira bisa ngalahin aku. lucu') },
    { id: 'enemies', if: 'char:rival-talk:war', history: tx('You told {rival} that only one of you could win', 'Kamu bilang ke {rival} hanya satu yang bisa menang'), bond: 0, post: tx('{player.handle} wants a war. ok. i\'m ready', '{player.handle} ngajak perang. oke. aku siap') },
    // Only if the card was somehow never answered.
    { id: 'unsaid', history: tx('You and {rival} met to talk about the two of you', 'Kamu dan {rival} bertemu untuk membicarakan hubungan kalian'), bond: 0, post: tx('met {player.handle} today. that\'s all i\'ll say', 'tadi ketemu {player.handle}. udah, segitu aja infonya') },
  ],
};

const ALLY: CharacterStory = {
  id: 'rival-ally', who: 'rival', title: tx('A video together', 'Video berdua'), needs: { stance: 'ally' },
  parts: [
    [message('rival-ally-ask', tx('I want to make a video with you. A big one. We both bring ideas. Are you in?', 'Aku mau bikin video bareng kamu. Yang niat. Idenya dari kita berdua. Mau nggak?'), [
      say('in', tx('I\'m in! What\'s the idea?', 'Mau! Idenya apa?'), 2, tx('I have a lot of ideas. I\'ll bring the best one.', 'Ideku banyak. Nanti aku bawa yang paling bagus.')),
      say('why', tx('Why me?', 'Kenapa aku?'), 1, tx('Because you\'re good. I\'m only saying it once.', 'Karena kamu jago. Aku bilangnya sekali ini aja ya.')),
      say('think', tx('Let me think about it', 'Aku pikir-pikir dulu'), 0, tx('Okay. But I already started planning.', 'Oke. Tapi aku udah mulai bikin rencananya.')),
    ])],
    [card('rival', {
      id: 'rival-ally-notebook', title: tx('{rival}\'s notebook', 'Buku catatan {rival}'), cast: tx('{rival} with a notebook', '{rival} membawa buku catatan'), expression: 'Neutral', stage: { place: 'home' },
      story: tx('{rival} comes over to film a video with you. {rival.His} notebook is open, and every idea in it has a date and a time.', '{rival} datang untuk syuting video bersamamu. Buku catatannya terbuka, dan setiap ide di dalamnya ditulis lengkap dengan tanggal dan jam.'),
      choices: [
        ch(tx('Ask about the dates', 'Tanya soal tanggalnya'), tx('You talk for a long time. People used to say {rival} only copies others, so now {rival.she} keeps proof of every idea.', 'Kalian mengobrol lama. Dulu orang bilang {rival} cuma bisa meniru, jadi sekarang dia menyimpan bukti setiap idenya.'), { bond: 4, costSlots: 1, flag: 'char:rival-ally:notebook' }),
        ch(tx('Keep filming', 'Lanjut syuting'), tx('You don\'t ask. The video is finished early, and you have time for a small paid job.', 'Kamu tidak bertanya. Videonya cepat selesai, dan kamu sempat mengambil kerja kecil yang dibayar.'), { pay: 0.3 }),
        ch(tx('Film the notebook', 'Rekam bukunya'), tx('You post a clip of it and get new fans, but {rival} is upset and puts the notebook away.', 'Kamu memposting videonya dan dapat fans baru, tapi {rival} kesal dan menyimpan bukunya.'), { size: { fans: 1 }, bond: -4, feedPost: tx('{rival.handle} writes down the TIME of every idea 😭', '{rival.handle} nyatet JAM dari semua idenya 😭') }),
      ],
    })],
    [
      card('rival', {
        id: 'rival-ally-page', title: tx('Whose idea was it?', 'Ini ide siapa?'), cast: tx('{rival} holding a notebook', '{rival} memegang buku catatan'), expression: 'Shocked', stage: { place: 'cafe' },
        story: tx('Your video with {rival} is a hit, but everyone thinks the idea was yours. It was {rival.hers}, and the date is in {rival.his} notebook.', 'Videomu dengan {rival} ramai, tapi semua orang mengira itu idemu. Padahal itu idenya, dan tanggalnya ada di buku catatannya.'),
        choices: [
          ch(tx('Post the notebook page', 'Posting halaman bukunya'), tx('{rival} says yes. You answer comments for hours, and in the end people believe {rival.him}.', '{rival} setuju. Kamu membalas komentar berjam-jam, dan akhirnya orang percaya padanya.'), { bond: 6, costSlots: 1, flag: 'char:rival-ally:truth', feedPost: tx('the idea was {rival.handle}\'s. look at the date', 'ini idenya {rival.handle}. lihat tanggalnya') }),
          ch(tx('Give credit to both', 'Bilang itu ide berdua'), tx('You post that you both had the idea, and the comments calm down. {rival} says it\'s fine, but {rival.she} doesn\'t look happy.', 'Kamu memposting bahwa itu ide kalian berdua, dan komentarnya jadi tenang. {rival} bilang tidak apa-apa, tapi dia tidak terlihat senang.'), { bond: -1, change: { heat: -3 }, feedPost: tx('we both came up with it ok 🫶', 'ini ide kita berdua ya 🫶') }),
          ch(tx('Say it was yours', 'Akui sebagai idemu'), tx('You get new fans and a small brand deal. {rival} closes {rival.his} notebook and goes home.', 'Kamu dapat fans baru dan brand deal kecil. {rival} menutup buku catatannya lalu pulang.'), { size: { fans: 2 }, pay: 0.4, bond: -6, flag: 'char:rival-ally:credit', feedPost: tx('so happy you all like my idea 😭', 'seneng banget kalian suka ideku 😭') }),
        ],
      }, { if: 'char:rival-ally:notebook' }),
      card('rival', {
        id: 'rival-ally-credit', title: tx('Whose idea was it?', 'Ini ide siapa?'), cast: tx('{rival} looking at a phone', '{rival} melihat HP'), expression: 'Shocked', stage: { place: 'cafe' },
        story: tx('Your video with {rival} is a hit, but everyone thinks the idea was yours. It was {rival.hers}, and {rival.she} says people always call {rival.him} a copycat.', 'Videomu dengan {rival} ramai, tapi semua orang mengira itu idemu. Padahal itu idenya, dan katanya dari dulu dia selalu disebut tukang tiru.'),
        choices: [
          ch(tx('Say it was {rival.hers}', 'Bilang itu idenya'), tx('You post the truth, and a few fans leave. {rival} calls you just to say thank you.', 'Kamu memposting yang sebenarnya, dan beberapa fans pergi. {rival} meneleponmu hanya untuk berterima kasih.'), { bond: 5, size: { fans: -1 }, flag: 'char:rival-ally:truth', feedPost: tx('btw the idea was {rival.handle}\'s, not mine', 'btw ini idenya {rival.handle}, bukan aku') }),
          ch(tx('Give credit to both', 'Bilang itu ide berdua'), tx('You post that you both had the idea, and the comments calm down. {rival} says it\'s fine, but {rival.she} doesn\'t look happy.', 'Kamu memposting bahwa itu ide kalian berdua, dan komentarnya jadi tenang. {rival} bilang tidak apa-apa, tapi dia tidak terlihat senang.'), { bond: -1, change: { heat: -3 }, feedPost: tx('we both came up with it ok 🫶', 'ini ide kita berdua ya 🫶') }),
          ch(tx('Say it was yours', 'Akui sebagai idemu'), tx('You get new fans and a small brand deal. {rival} finishes {rival.his} coffee and goes home.', 'Kamu dapat fans baru dan brand deal kecil. {rival} menghabiskan kopinya lalu pulang.'), { size: { fans: 2 }, pay: 0.4, bond: -6, flag: 'char:rival-ally:credit', feedPost: tx('so happy you all like my idea 😭', 'seneng banget kalian suka ideku 😭') }),
        ],
      }),
    ],
  ],
  endings: [
    { id: 'theirs', if: 'char:rival-ally:truth', history: tx('You told everyone that the idea for your video was {rival}\'s', 'Kamu memberi tahu semua orang bahwa ide video kalian milik {rival}'), bond: 5, post: tx('yes, it was my idea. and {player.handle} told everyone. thank you', 'iya, itu ideku. dan {player.handle} yang bilang ke semua orang. makasih ya') },
    { id: 'yours', if: 'char:rival-ally:credit', history: tx('You said that {rival}\'s idea was yours', 'Kamu mengakui ide {rival} sebagai idemu'), bond: -3, post: tx('i\'m making my next video alone. it\'s my own idea, just so you know', 'video berikutnya aku bikin sendiri. ini ideku sendiri ya, biar jelas') },
    { id: 'together', history: tx('You and {rival} made a hit video together', 'Kamu dan {rival} membuat video yang ramai bersama'), bond: 2, post: tx('people still watch my video with {player.handle}. i\'m proud of it', 'videoku sama {player.handle} masih ditonton orang. aku bangga') },
  ],
};

const FRENEMY: CharacterStory = {
  id: 'rival-frenemy', who: 'rival', title: tx('The shirt bet', 'Taruhan kaus'), needs: { stance: 'frenemy' },
  parts: [
    [message('rival-frenemy-bet', tx('Let\'s make a bet for the fans. One post each, most likes wins. The loser wears a shirt with the winner\'s face. Okay?', 'Taruhan yuk, buat fans. Satu post masing-masing, like terbanyak menang. Yang kalah pakai kaus gambar muka yang menang. Oke?'), [
      say('deal', tx('Deal! This will be fun', 'Oke! Pasti seru'), 2, tx('Yes! I\'ll be mean to you in public. Don\'t take it seriously, okay?', 'Yes! Di depan umum aku bakal nyebelin. Jangan diambil hati ya.')),
      say('lose', tx('You\'re going to lose', 'Kamu bakal kalah'), 1, tx('Haha, good. Now say that in public.', 'Haha, bagus. Nah, bilang gitu di depan umum.')),
      say('scared', tx('What if I lose?', 'Kalau aku kalah gimana?'), 0, tx('Then I\'ll pick a nice shirt for you. Promise.', 'Nanti aku pilihin kaus yang bagus. Janji.')),
    ])],
    [card('rival', {
      id: 'rival-frenemy-photos', title: tx('{rival} asks for help', '{rival} minta bantuan'), cast: tx('{rival} holding a phone', '{rival} memegang HP'), expression: 'Shocked', stage: { place: 'city-park' },
      story: tx('{rival} told everyone that you two have a bet: most likes wins. In private, {rival.she} asks which of two photos to post. One is clearly better.', '{rival} mengumumkan bahwa kalian taruhan: like terbanyak menang. Diam-diam, dia bertanya foto mana yang sebaiknya dia posting. Yang satu jelas lebih bagus.'),
      choices: [
        ch(tx('Pick the better one', 'Pilih yang bagus'), tx('{rival} thanks you. {rival.She} says {rival.she} can never tell if {rival.his} own photos are good.', '{rival} berterima kasih. Katanya, dia tidak pernah tahu fotonya sendiri bagus atau tidak.'), { bond: 4, flag: 'char:rival-frenemy:honest' }),
        ch(tx('Pick the worse one', 'Pilih yang jelek'), tx('{rival} trusts you and posts it. Your own post gets far more likes, and new fans.', '{rival} percaya padamu dan memposting foto itu. Post-mu dapat jauh lebih banyak like, juga fans baru.'), { size: { fans: 2 }, flag: 'char:rival-frenemy:trick' }),
        ch(tx('Let {rival.him} choose', 'Biar dia yang memilih'), tx('{rival} says that\'s fair. {rival.She} takes an hour to choose, and you use it to make your post better.', 'Kata {rival}, itu adil. Dia memilih selama satu jam, dan kamu memakai waktu itu untuk memperbagus post-mu.'), { size: { fans: 1 }, bond: 1 }),
      ],
    })],
    [
      card('rival', {
        id: 'rival-frenemy-lost', title: tx('{rival} wins the bet', '{rival} menang taruhan'), cast: tx('{rival} holding a shirt', '{rival} memegang kaus'), expression: 'Upset', stage: { place: 'city-street' },
        story: tx('{rival} won your bet by a few likes, so you have to wear a shirt with {rival.his} face. In private, {rival.she} says you don\'t have to.', '{rival} menang taruhan kalian, beda beberapa like saja. Kamu harus memakai kaus bergambar mukanya, tapi diam-diam dia bilang tidak usah.'),
        choices: [
          ch(tx('Wear it all day', 'Pakai seharian'), tx('You walk around town in the shirt, and your fans love it. {rival} takes a lot of photos.', 'Kamu keliling kota memakai kaus itu, dan fans-mu suka. {rival} mengambil banyak foto.'), { bond: 4, size: { fans: 1 }, costSlots: 1, flag: 'char:rival-frenemy:wore', feedPost: tx('a bet is a bet 😭 congrats {rival.handle}', 'janji ya janji 😭 selamat {rival.handle}') }),
          ch(tx('Don\'t wear it', 'Tidak usah dipakai'), tx('{rival} isn\'t angry, but some fans call you a bad loser and leave.', '{rival} tidak marah, tapi sebagian fans bilang kamu tidak bisa menerima kekalahan, lalu mereka pergi.'), { size: { fans: -1 } }),
          ch(tx('Buy a second shirt', 'Beli satu kaus lagi'), tx('You pay for a shirt with your face on it. You wear {rival.hers}, and {rival.she} wears yours.', 'Kamu membeli satu kaus lagi, kali ini bergambar mukamu. Kamu memakai kausnya, dan dia memakai kausmu.'), { bond: 5, pay: -0.4, flag: 'char:rival-frenemy:both', feedPost: tx('nobody lost today ok', 'hari ini nggak ada yang kalah ya') }),
        ],
      }, { if: 'char:rival-frenemy:honest' }),
      card('rival', {
        id: 'rival-frenemy-won', title: tx('You win the bet', 'Kamu menang taruhan'), cast: tx('{rival} holding a shirt', '{rival} memegang kaus'), expression: 'Neutral', stage: { place: 'city-street' },
        story: tx('You won the bet, so {rival} has to wear a shirt with your face. Then {rival.she} asks quietly: did you know {rival.his} other photo was better?', 'Kamu menang taruhan, jadi {rival} harus memakai kaus bergambar mukamu. Lalu dia bertanya pelan: apa kamu tahu fotonya yang satu lagi lebih bagus?'),
        choices: [
          ch(tx('Tell the truth', 'Jujur saja'), tx('{rival} is hurt, but glad you told {rival.him}. You post that the bet doesn\'t count, and some fans are disappointed.', '{rival} sedih, tapi lega kamu jujur. Kamu memposting bahwa taruhannya batal, dan sebagian fans kecewa.'), { bond: 3, size: { fans: -1 }, feedPost: tx('the bet doesn\'t count. {rival.handle} had the better photo', 'taruhannya batal. foto {rival.handle} sebenarnya lebih bagus') }),
          ch(tx('Say you didn\'t know', 'Bilang tidak tahu'), tx('{rival} wears the shirt in public, and your fans love it. {rival.She} doesn\'t ask you again.', '{rival} memakai kaus itu di depan umum, dan fans-mu suka. Dia tidak bertanya lagi.'), { bond: -3, size: { fans: 1 }, flag: 'char:rival-frenemy:won' }),
        ],
      }, { if: 'char:rival-frenemy:trick' }),
      card('rival', {
        id: 'rival-frenemy-tie', title: tx('The bet is a tie', 'Taruhannya seri'), cast: tx('{rival} holding a shirt', '{rival} memegang kaus'), expression: 'Shocked', stage: { place: 'city-street' },
        story: tx('You and {rival} got the same number of likes, so nobody won your bet. But the fans want a loser in a shirt with the winner\'s face.', 'Jumlah like kamu dan {rival} sama, jadi taruhannya seri. Tapi fans mau melihat yang kalah memakai kaus bergambar muka yang menang.'),
        choices: [
          ch(tx('Say that you lost', 'Bilang kamu yang kalah'), tx('You wear {rival.his} face on your shirt all day. In private, {rival} says {rival.she} owes you.', 'Kamu memakai kaus bergambar mukanya seharian. Diam-diam, {rival} bilang dia berutang padamu.'), { bond: 5, costSlots: 1, flag: 'char:rival-frenemy:wore', feedPost: tx('ok i lost. nice shirt {rival.handle}', 'oke aku kalah. kausnya bagus {rival.handle}') }),
          ch(tx('Ask {rival.him} to lose', 'Minta dia mengalah'), tx('{rival} says yes, but {rival.she} isn\'t happy. {rival.She} wears your face, and you get a lot of new fans.', '{rival} mau, tapi dia tidak senang. Dia memakai kaus bergambar mukamu, dan kamu dapat banyak fans baru.'), { bond: -3, size: { fans: 2 }, flag: 'char:rival-frenemy:won' }),
          ch(tx('Both wear shirts', 'Sama-sama pakai kaus'), tx('You pay for a second shirt. You wear each other\'s faces, and the fans like that too.', 'Kamu membeli satu kaus lagi. Kamu memakai kaus bergambar mukanya, dia memakai kaus bergambar mukamu, dan fans juga suka.'), { bond: 3, size: { fans: 1 }, pay: -0.4, flag: 'char:rival-frenemy:both', feedPost: tx('nobody lost today ok', 'hari ini nggak ada yang kalah ya') }),
        ],
      }),
    ],
  ],
  endings: [
    { id: 'your-shirt', if: 'char:rival-frenemy:wore', history: tx('You wore a shirt with {rival}\'s face for a day', 'Kamu memakai kaus bergambar muka {rival} seharian'), bond: 3, post: tx('still looking at the photos of {player.handle} with my face on a shirt 😌', 'masih ngeliatin foto {player.handle} pakai kaus mukaku 😌') },
    { id: 'two-shirts', if: 'char:rival-frenemy:both', history: tx('You and {rival} wore each other\'s faces on a shirt', 'Kamu dan {rival} bertukar kaus bergambar muka kalian'), bond: 4, post: tx('i threw away the {player.handle} shirt. ok no, i kept it', 'kaus {player.handle} udah aku buang. oke nggak, masih aku simpan') },
    { id: 'their-shirt', if: 'char:rival-frenemy:won', history: tx('{rival} wore a shirt with your face for a day', '{rival} memakai kaus bergambar mukamu seharian'), bond: 0, post: tx('never making a bet with {player.handle} again', 'nggak mau taruhan sama {player.handle} lagi') },
    { id: 'no-shirt', history: tx('You and {rival} made a bet, and nobody wore the shirt', 'Kamu dan {rival} taruhan, tapi tidak ada yang memakai kausnya'), bond: 1, post: tx('the shirt is still in my closet. next time {player.handle}', 'kausnya masih ada di lemariku. lain kali ya {player.handle}') },
  ],
};

const NEMESIS: CharacterStory = {
  id: 'rival-nemesis', who: 'rival', title: tx('The last front-row seat', 'Kursi terakhir barisan depan'), needs: { stance: 'nemesis' },
  parts: [
    [message('rival-nemesis-seat', tx('Fashion Week has one front-row seat left, and any creator can win it with the best video. I\'m going to get it, not you.', 'Pekan Mode masih punya satu kursi barisan depan, buat kreator apa pun yang videonya paling bagus. Yang dapat nanti aku, bukan kamu.'), [
      say('why', tx('Why are you telling me?', 'Kenapa kasih tahu aku?'), 1, tx('Because I want to beat you fairly.', 'Karena aku mau menang dengan adil.')),
      say('see', tx('We\'ll see about that', 'Kita lihat aja nanti'), 0, tx('Yes, we will. Bring your best video.', 'Oke. Bawa video terbaikmu.')),
      say('mine', tx('That seat is mine', 'Kursi itu punyaku'), -2, tx('Then come and get it.', 'Ya udah, rebut aja kalau bisa.')),
    ])],
    [card('rival', {
      id: 'rival-nemesis-battery', title: tx('{rival}\'s battery dies', 'Baterai {rival} habis'), cast: tx('{rival} with a dead camera', '{rival} dengan kamera yang mati'), expression: 'Neutral', stage: { place: 'city-street' },
      story: tx('The last front-row seat at Fashion Week is for the best video. You\'re filming yours near {rival} when {rival.his} camera battery dies.', 'Kursi terakhir di barisan depan Pekan Mode adalah untuk video terbaik. Saat kamu syuting di dekat {rival}, baterai kameranya habis.'),
      choices: [
        ch(tx('Lend {rival.him} a battery', 'Pinjamkan baterai'), tx('{rival} says you\'re still enemies. Then {rival.she} says thank you. You wait a long time to get it back.', 'Kata {rival}, kalian tetap musuh. Lalu dia bilang terima kasih. Kamu menunggu lama sampai baterainya kembali.'), { bond: 5, costSlots: 1, flag: 'char:rival-nemesis:battery' }),
        ch(tx('Keep filming', 'Lanjut syuting'), tx('You finish your video and it does well. {rival} runs to a store for a battery and finishes {rival.hers} too.', 'Videomu selesai dan hasilnya bagus. {rival} lari ke toko membeli baterai, dan videonya selesai juga.'), { size: { fans: 1 }, bond: -1 }),
        ch(tx('Post a clip', 'Posting videonya'), tx('Many people laugh at {rival}, but some say it was mean. {rival.She} buys a battery and finishes anyway.', 'Banyak yang menertawakan {rival}, tapi ada yang bilang kamu jahat. Dia membeli baterai dan tetap menyelesaikan videonya.'), { size: { fans: 2, haters: 1 }, change: heat(4, 'Outrage'), bond: -5, flag: 'char:rival-nemesis:mocked', feedPost: tx('{rival.handle} forgot to charge the camera 💀', '{rival.handle} lupa ngecas kamera 💀') }),
      ],
    })],
    [
      card('rival', {
        id: 'rival-nemesis-fair', title: tx('You or {rival}', 'Kamu atau {rival}'), cast: tx('{rival} on a stage', '{rival} di atas panggung'), expression: 'Shocked', stage: { place: 'hotel-lobby' },
        story: tx('At Fashion Week, the crowd chooses between your video and {rival}\'s for the last front-row seat. {rival} tells them you lent {rival.him} a battery.', 'Di Pekan Mode, penonton memilih antara videomu dan video {rival} untuk kursi terakhir. {rival} bercerita bahwa kamu meminjamkan baterai.'),
        choices: [
          ch(tx('Ask for their votes', 'Minta suara penonton'), tx('The crowd chooses you, and you get the seat. {rival} is disappointed, but {rival.she} claps for you.', 'Penonton memilihmu, dan kamu dapat kursinya. {rival} kecewa, tapi dia bertepuk tangan untukmu.'), { size: { fans: 2 }, flag: 'char:rival-nemesis:seat' }),
          ch(tx('Ask for another chair', 'Minta satu kursi lagi'), tx('You and {rival} sit in the front row together. Some fans wanted a fight, and they leave.', 'Kamu dan {rival} duduk bersama di barisan depan. Sebagian fans ingin melihat kalian bertengkar, lalu mereka pergi.'), { size: { fans: -1 }, bond: 6, flag: 'char:rival-nemesis:respect' }),
        ],
      }, { if: 'char:rival-nemesis:battery' }),
      card('rival', {
        id: 'rival-nemesis-clip', title: tx('{rival} shows your clip', '{rival} memutar videomu'), cast: tx('{rival} on a stage', '{rival} di atas panggung'), expression: 'Shocked', stage: { place: 'hotel-lobby' },
        story: tx('At Fashion Week, the crowd chooses between you and {rival} for the last front-row seat. {rival} shows them your clip of {rival.his} dead camera.', 'Di Pekan Mode, penonton memilih antara kamu dan {rival} untuk kursi terakhir. {rival} memutar videomu tentang kameranya yang mati.'),
        choices: [
          ch(tx('Say sorry on stage', 'Minta maaf di panggung'), tx('The crowd calms down and gives {rival} the seat. A few fans leave, but {rival.she} says your own video was really good.', 'Penonton jadi tenang dan memberikan kursinya kepada {rival}. Beberapa fans pergi, tapi kata {rival}, video buatanmu sebenarnya bagus sekali.'), { size: { fans: -1, haters: -1 }, change: { heat: -4 }, bond: 4 }),
          ch(tx('Laugh about it', 'Tertawakan saja'), tx('The crowd laughs with you, and you get the seat. {rival} leaves before the show starts.', 'Penonton ikut tertawa, dan kamu dapat kursinya. {rival} pergi sebelum acaranya dimulai.'), {
            size: { fans: 2 }, change: heat(3, 'Outrage'), bond: -3, flag: 'char:rival-nemesis:seat',
            rolled: { bad: { outcome: tx('Nobody laughs. The crowd gives {rival} the seat, and people write angry comments about you.', 'Tidak ada yang tertawa. Penonton memberikan kursinya kepada {rival}, dan banyak komentar marah tentangmu.'), size: { fans: -1, haters: 1 }, change: heat(5, 'Outrage'), bond: -3 } },
          }),
        ],
      }, { if: 'char:rival-nemesis:mocked' }),
      card('rival', {
        id: 'rival-nemesis-hands', title: tx('You or {rival}', 'Kamu atau {rival}'), cast: tx('{rival} on a stage', '{rival} di atas panggung'), expression: 'Neutral', stage: { place: 'hotel-lobby' },
        story: tx('At Fashion Week, the crowd chooses between you and {rival} for the last front-row seat. Before {rival.his} speech, you see that {rival.his} hands are shaking.', 'Di Pekan Mode, penonton memilih antara kamu dan {rival} untuk kursi terakhir. Sebelum dia bicara, kamu melihat tangannya gemetar.'),
        choices: [
          ch(tx('Calm {rival.him} down', 'Tenangkan dia'), tx('You quietly tell {rival.him} that {rival.his} video is good. {rival.She} speaks well and gets the seat, and some of your fans are disappointed.', 'Kamu berbisik bahwa videonya bagus. Dia bicara dengan lancar dan dapat kursinya, dan sebagian fans-mu kecewa.'), { size: { fans: -1 }, bond: 6, flag: 'char:rival-nemesis:respect' }),
          ch(tx('Give your best speech', 'Bicara sebaik mungkin'), tx('The crowd likes your speech more, and you get the seat. {rival} nods at you and leaves.', 'Penonton lebih suka pidatomu, dan kamu dapat kursinya. {rival} mengangguk padamu lalu pergi.'), {
            size: { fans: 2 }, flag: 'char:rival-nemesis:seat',
            rolled: { bad: { outcome: tx('{rival.She} speaks better than you, even with shaking hands. The crowd gives {rival.him} the seat, and a few of your fans leave.', 'Walau tangannya gemetar, dia bicara lebih baik darimu. Penonton memberikan kursinya kepada dia, dan beberapa fans-mu pergi.'), size: { fans: -1 } } },
          }),
        ],
      }),
    ],
  ],
  endings: [
    { id: 'truce', if: 'char:rival-nemesis:respect', history: tx('You and {rival} stopped being enemies at Fashion Week', 'Kamu dan {rival} berhenti bermusuhan di Pekan Mode'), bond: 4, stance: 'frenemy', post: tx('front row at fashion week 💅 and thank you {player.handle}. you know why', 'barisan depan pekan mode 💅 dan makasih {player.handle}. kamu tahu kenapa') },
    { id: 'you-won', if: 'char:rival-nemesis:seat', history: tx('You won the last front-row seat from {rival}', 'Kamu mengalahkan {rival} dan dapat kursi barisan depan'), bond: 0, post: tx('{player.handle} got the front row seat. fine. the next one is mine', '{player.handle} yang dapat kursi depan. ya udah. berikutnya giliran aku') },
    { id: 'they-won', history: tx('{rival} won the last front-row seat at Fashion Week', '{rival} memenangkan kursi terakhir di barisan depan Pekan Mode'), bond: 0, post: tx('front row at fashion week 💅 {player.handle} made it hard for me', 'barisan depan pekan mode 💅 {player.handle} lawan yang berat juga') },
  ],
};

export const RIVAL_STORIES: CharacterStory[] = [TALK, ALLY, FRENEMY, NEMESIS];
