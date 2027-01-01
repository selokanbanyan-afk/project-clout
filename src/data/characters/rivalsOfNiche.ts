// ─────────────────────────────────────────────────────────────
// CHARACTER STORIES: four creators with a bad reputation (ADR-119).
//
//   Jax   says every joke is his own, and has a reason to hide the ones that are
//   Zed   shouts live every night, and it started with his grandpa
//   Hugo  gives zero stars, also to a place he loves
//   Dez   sells protein shakes that he doesn't drink himself
//
// How a story works: kit.ts. When the parts play: game/characterStories.ts.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { card, ch, heat, invite, message, say, type CharacterStory } from './kit';

// ── Jax: message, card, card ─────────────────────────────────

const JAX: CharacterStory = {
  id: 'jax-jokes', who: 'joke-thief', title: tx('All My Own Jokes', 'Semua Bikinan Sendiri'), needs: { bond: 'Acquainted' },
  parts: [
    [message('jax-jokes-ask', tx('you wrote something so funny in one of your posts. can i use it in my video?', 'ada tulisan lo di salah satu post yang lucu banget. boleh gue pake di video gue nggak?'), [
      say('jaxAskName', tx('Sure, but say it\'s mine', 'Boleh, tapi sebut namaku'), 1, tx('ok ok i\'ll say your name. really fast, at the end', 'oke oke, nama lo gue sebut. cepet aja ya, di akhir')),
      say('jaxAskTake', tx('Take it, I don\'t mind', 'Pakai aja, nggak apa-apa'), 3, tx('you\'re the best. if anyone asks, i wrote it ok?', 'lo baik banget. kalau ada yang nanya, itu bikinan gue ya?')),
      say('jaxAskNo', tx('No, write your own', 'Nggak, bikin sendiri dong'), -1, tx('i do write my own!! just not this week', 'gue bikin sendiri kok!! cuma minggu ini lagi nggak')),
    ])],
    [card('joke-thief', {
      id: 'jax-jokes-store', title: tx('The Funny Birthday Card', 'Kartu Ulang Tahun yang Lucu'), cast: tx('Jax next to a shelf of cards', 'Jax di dekat rak kartu ucapan'), expression: 'Shocked', stage: { place: 'convenience-store' },
      story: tx('You laugh at a birthday card in a store. Jax, who always uses other people\'s jokes, says quietly that he wrote it. It\'s his job.', 'Kamu tertawa membaca kartu ulang tahun di toko. Jax, yang biasanya memakai lelucon orang lain, mengaku pelan-pelan bahwa itu tulisannya. Itu pekerjaannya.'),
      choices: [
        ch(tx('Ask to hear more', 'Minta dengar yang lain'), tx('He reads you his own jokes all afternoon. He never tells them on stage, because nobody laughed the first time.', 'Sesorean dia membacakan leluconnya sendiri. Dia tidak pernah membawakannya di panggung, karena dulu tidak ada yang tertawa.'), { bond: 4, costSlots: 1, flag: 'char:jax-jokes:notebook' }),
        ch(tx('Ask why he steals', 'Tanya kenapa dia mencuri'), tx('He says nobody laughed when he told his own jokes on stage. Other people\'s jokes always work.', 'Katanya, dulu tidak ada yang tertawa saat dia membawakan leluconnya sendiri. Lelucon orang lain selalu berhasil.'), { bond: 1 }),
        ch(tx('Post the card', 'Posting kartunya'), tx('People like the card, but Jax is upset. He didn\'t want anyone to know about this job.', 'Banyak yang suka kartunya, tapi Jax kesal. Dia tidak mau ada yang tahu soal pekerjaan ini.'), { bond: -3, size: { fans: 1 }, feedPost: tx('this birthday card is so funny and JAX wrote it??', 'kartu ulang tahun ini lucu bgt, dan yang nulis ternyata JAX??') }),
      ],
    }, { needs: { bond: 'Friend' } })],
    [
      card('joke-thief', {
        id: 'jax-jokes-stage', title: tx('Jax Goes on Stage', 'Jax Naik Panggung'), cast: tx('Jax with a notebook', 'Jax membawa buku catatan'), expression: 'Neutral', stage: { place: 'cinema' },
        story: tx('Jax wants to tell his own joke on stage tonight, but he\'s scared. He asks you to choose: his joke, or a stolen one that always works.', 'Malam ini Jax ingin membawakan leluconnya sendiri di panggung, tapi dia takut. Dia memintamu memilih: lelucon buatannya, atau lelucon curian yang selalu berhasil.'),
        choices: [
          ch(tx('Pick his own joke', 'Pilih lelucon buatannya'), tx('Only three people laugh, but they laugh for a long time. Jax can\'t stop smiling.', 'Hanya tiga orang yang tertawa, tapi tawanya lama sekali. Jax tidak bisa berhenti tersenyum.'), { bond: 4, flag: 'char:jax-jokes:stage' }),
          ch(tx('Pick the stolen joke', 'Pilih lelucon curian'), tx('The whole room laughs. Jax thanks you on stage, and some people follow you.', 'Semua penonton tertawa. Jax berterima kasih kepadamu di panggung, dan beberapa orang mem-follow kamu.'), { bond: 1, size: { fans: 1 } }),
          ch(tx('Go on stage together', 'Naik panggung bersama'), tx('You practice all day, then tell his joke together. Only a few people laugh and you\'re very tired, but Jax is happy.', 'Kalian latihan seharian, lalu membawakan leluconnya bersama. Hanya sedikit yang tertawa dan kamu capek sekali, tapi Jax senang.'), { bond: 6, costSlots: 1, change: heat(3, 'Burnout'), flag: 'char:jax-jokes:stage' }),
        ],
      }, { needs: { bond: 'Close friend' }, if: 'char:jax-jokes:notebook' }),
      card('joke-thief', {
        id: 'jax-jokes-caught', title: tx('Whose Joke Is It?', 'Ini Lelucon Siapa?'), cast: tx('Jax looking at his phone', 'Jax menatap HP-nya'), expression: 'Shocked', stage: { place: 'cafe' },
        story: tx('A comedian says the joke in Jax\'s new video is hers, and she\'s right. Jax asks you to post that he wrote it himself.', 'Seorang komedian bilang lelucon di video baru Jax itu miliknya, dan itu benar. Jax memintamu memposting bahwa dia sendiri yang membuatnya.'),
        choices: [
          ch(tx('Lie for Jax', 'Berbohong demi Jax'), tx('You write that the joke is his. Jax is grateful, but some people don\'t believe you.', 'Kamu menulis bahwa lelucon itu buatan Jax. Dia berterima kasih, tapi ada yang tidak percaya kepadamu.'), { bond: 4, size: { haters: 1 }, change: heat(4, 'Outrage'), feedPost: tx('i was there when jax wrote that joke. it\'s his', 'aku ada di situ waktu jax bikin lawakan itu. itu punya dia') }),
          ch(tx('Say it\'s her joke', 'Bilang itu milik komedian'), tx('She thanks you online, and her fans follow you. Jax is angry with you, but he adds her name to the video.', 'Komedian itu berterima kasih di Flaunt, dan fans-nya mem-follow kamu. Jax marah kepadamu, tapi dia menambahkan nama komedian itu di videonya.'), { bond: -3, size: { fans: 1 }, flag: 'char:jax-jokes:named', feedPost: tx('jax is my friend but that joke is hers', 'jax temanku, tapi lawakan itu punya dia') }),
          ch(tx('Stay out of it', 'Jangan ikut campur'), tx('Jax is disappointed. He waits until people forget about it, and you have a quiet evening.', 'Jax kecewa. Dia menunggu sampai orang-orang lupa, dan malammu tenang.'), { bond: -1, change: { heat: -3 } }),
        ],
      }, { needs: { bond: 'Close friend' } }),
    ],
  ],
  endings: [
    { id: 'own', if: 'char:jax-jokes:stage', history: tx('Jax told his own joke on stage, thanks to you', 'Jax membawakan leluconnya sendiri di panggung berkat kamu'), bond: 5, post: tx('told my own joke on stage. like REALLY my own. a few people laughed and i love them', 'gue bawain lawakan gue sendiri di panggung. BENERAN bikinan gue. ada yang ketawa dan gue sayang mereka') },
    { id: 'credit', if: 'char:jax-jokes:named', history: tx('Jax admitted that a joke wasn\'t his', 'Jax mengaku ada lelucon yang bukan miliknya'), bond: 2, post: tx('ok the joke in that video isn\'t mine. her name is on it now. the next one is mine i swear', 'oke, lawakan di video itu bukan punya gue. namanya udah gue tulis. yang berikutnya punya gue, sumpah') },
    { id: 'same', history: tx('Jax kept telling other people\'s jokes', 'Jax tetap membawakan lelucon orang lain'), bond: 1, post: tx('new joke!! wrote it myself today. please don\'t look it up', 'lawakan baru!! gue bikin sendiri hari ini. jangan dicari di internet ya') },
  ],
  fallOut: { text: tx('i don\'t think we\'re friends right now. don\'t text me for a while', 'kayaknya kita lagi nggak temenan deh. jangan chat gue dulu ya'), replies: [
    say('jaxOutSorry', tx('I\'m sorry, Jax', 'Maaf ya, Jax'), 2, tx('ok. i\'m still mad but thanks', 'oke. gue masih kesel, tapi makasih')),
    say('jaxOutFine', tx('Fine with me', 'Ya udah'), -2, tx('wow. ok. bye', 'wah. oke. dah')),
  ] },
  mended: { text: tx('hey. i\'m not mad anymore. can i tell you my jokes again?', 'hei. gue udah nggak marah. gue boleh cerita lawakan ke lo lagi nggak?'), replies: [
    say('jaxBackYes', tx('Yes, I missed them', 'Boleh, aku kangen lawakanmu'), 2, tx('ok good because i have like twenty', 'bagus, soalnya gue punya dua puluh')),
    say('jaxBackOwn', tx('Only if they\'re yours', 'Asal itu bikinanmu sendiri'), 1, tx('ok then i have two', 'oke, kalau gitu gue punya dua')),
  ] },
};

// ── Zed: invite, card, card ──────────────────────────────────

const ZED: CharacterStory = {
  id: 'zed-loud', who: 'rage-streamer', title: tx('Zed\'s Loud Voice', 'Suara Keras Zed'), needs: { bond: 'Acquainted', tier: 'Rising' },
  parts: [
    [invite('zed-loud-arcade', tx('i lost my voice so i can\'t stream. ARCADE TOMORROW? i need someone to shout for me lol', 'suara gue habis, jadi nggak bisa live. BESOK KE ARCADE? gue butuh orang yang teriak buat gue wkwk'), 'arcade')],
    [card('rage-streamer', {
      id: 'zed-loud-speakers', title: tx('Speakers for Grandpa', 'Speaker untuk Kakek'), cast: tx('Zed with two big speakers', 'Zed membawa dua speaker besar'), expression: 'Shocked', stage: { place: 'electronics-store' },
      story: tx('You meet Zed buying big speakers. His grandpa watches every stream but can\'t hear well. That\'s why Zed started shouting.', 'Kamu bertemu Zed yang sedang membeli speaker besar. Kakeknya selalu menonton live-nya, tapi sulit mendengar. Karena itulah dulu Zed mulai berteriak.'),
      choices: [
        ch(tx('Help carry the speakers', 'Bantu bawa speakernya'), tx('His grandpa makes you tea. He asks you quietly why Zed sounds so angry these days.', 'Kakeknya membuatkanmu teh. Pelan-pelan dia bertanya kenapa akhir-akhir ini Zed terdengar marah terus.'), { bond: 4, costSlots: 1, flag: 'char:zed-loud:tea' }),
        ch(tx('Ask about his anger', 'Tanya soal marahnya'), tx('Zed says more people watch when he\'s angry. At first he was acting, but now it\'s real.', 'Kata Zed, penontonnya lebih banyak kalau dia marah. Awalnya cuma pura-pura, tapi sekarang dia marah sungguhan.'), { bond: 1 }),
        ch(tx('Post about his grandpa', 'Posting soal kakeknya'), tx('People think it\'s sweet, but Zed is upset. He told you, not everyone.', 'Banyak yang terharu, tapi Zed kesal. Dia bercerita kepadamu, bukan kepada semua orang.'), { bond: -3, size: { fans: 1 }, feedPost: tx('zed shouts on stream so his grandpa can hear him 😭', 'ternyata zed teriak pas live biar kakeknya bisa denger 😭') }),
      ],
    }, { needs: { bond: 'Friend' } })],
    [
      card('rage-streamer', {
        id: 'zed-loud-quiet', title: tx('A Quiet Stream', 'Live Tanpa Teriak'), cast: tx('Zed with his headphones on', 'Zed memakai headphone'), expression: 'Neutral', stage: { place: 'home' },
        story: tx('The shouting makes Zed\'s grandpa sad, so he stopped watching. Zed wants to try a quiet stream at your home, but he\'s afraid his viewers will leave.', 'Kakek Zed sedih mendengar teriakannya, jadi dia berhenti menonton. Zed ingin mencoba live tanpa teriak di rumahmu, tapi dia takut penontonnya pergi.'),
        choices: [
          ch(tx('Sit next to him', 'Duduk di sebelahnya'), tx('Half of the viewers leave. Then his grandpa writes "hello" in the chat, and Zed smiles.', 'Separuh penontonnya pergi. Lalu kakeknya menulis "halo" di chat, dan Zed tersenyum.'), { bond: 5, costSlots: 1, flag: 'char:zed-loud:sat' }),
          ch(tx('Tell him to shout', 'Suruh dia teriak saja'), tx('The viewers stay and send a lot of money. Zed gives you a part, but his grandpa doesn\'t watch.', 'Penontonnya bertahan dan mengirim banyak uang. Zed memberimu sebagian, tapi kakeknya tidak menonton.'), { bond: -1, pay: 0.5 }),
        ],
      }, { needs: { bond: 'Friend' }, if: 'char:zed-loud:tea' }),
      card('rage-streamer', {
        id: 'zed-loud-clip', title: tx('Zed Went Too Far', 'Zed Kelewatan'), cast: tx('Zed with his headphones on', 'Zed memakai headphone'), expression: 'Shocked', stage: { place: 'home' },
        story: tx('Zed shouted at a new player on his team until they left the game. His viewers loved it, and he wants you on tonight\'s stream.', 'Zed meneriaki pemain baru di timnya sampai orang itu keluar dari game. Penontonnya suka, dan dia mengajakmu ikut live malam ini.'),
        choices: [
          ch(tx('Join and shout too', 'Ikut dan teriak juga'), tx('You shout at the game together for hours. His viewers love you, but other people find it too much.', 'Kalian meneriaki game itu berjam-jam. Penontonnya suka kamu, tapi ada juga yang merasa ini berlebihan.'), { bond: 2, size: { fans: 2, haters: 1 }, change: heat(5, 'Outrage') }),
          ch(tx('Help him apologize', 'Bantu dia minta maaf'), tx('It takes him all evening to write two sentences. The player says thank you.', 'Semalaman dia hanya berhasil menulis dua kalimat. Pemain itu membalas terima kasih.'), { bond: 3, costSlots: 1, flag: 'char:zed-loud:wrote' }),
          ch(tx('Say no tonight', 'Tolak untuk malam ini'), tx('Zed goes live without you and shouts all night. You go to bed early.', 'Zed live tanpa kamu dan berteriak semalaman. Kamu tidur lebih awal.'), { bond: -1, change: { heat: -3 } }),
        ],
      }, { needs: { bond: 'Friend' } }),
    ],
  ],
  endings: [
    { id: 'quiet', if: 'char:zed-loud:sat', history: tx('You sat with Zed during his first quiet stream', 'Kamu menemani Zed di live pertamanya tanpa teriak'), bond: 5, post: tx('i played a whole game without shouting. half of you left. my grandpa stayed ❤️', 'gue main satu game penuh tanpa teriak. separuh dari kalian pergi. kakek gue tetep nonton ❤️') },
    { id: 'sorry', if: 'char:zed-loud:wrote', history: tx('You helped Zed apologize to a player', 'Kamu membantu Zed minta maaf kepada seorang pemain'), bond: 3, post: tx('i was mean to someone on my team and i said sorry. be nice to them. LIVE TONIGHT, STILL LOUD', 'gue jahat ke orang di tim gue, dan gue udah minta maaf. kalian baik-baik ya ke dia. NANTI MALAM LIVE, TETEP BERISIK') },
    { id: 'loud', history: tx('Zed kept shouting, and even more people watched', 'Zed tetap berteriak, dan penontonnya makin banyak'), bond: 1, post: tx('LIVE TONIGHT. I BROKE MY KEYBOARD AGAIN', 'NANTI MALAM LIVE. KEYBOARD GUE RUSAK LAGI') },
  ],
  fallOut: { text: tx('I\'M MAD AT YOU. for real, not like on stream. leave me alone for a bit', 'GUE MARAH SAMA LO. beneran, bukan kayak pas live. jangan ganggu gue dulu'), replies: [
    say('zedOutSorry', tx('I\'m sorry, Zed', 'Maaf ya, Zed'), 2, tx('ok. i need some time', 'oke. gue butuh waktu')),
    say('zedOutShout', tx('STOP SHOUTING AT ME', 'JANGAN TERIAK KE AKU'), -1, tx('I\'M NOT SHOUTING', 'GUE NGGAK TERIAK')),
  ] },
  mended: { text: tx('ok i\'m not mad anymore. are we good?', 'oke, gue udah nggak marah. kita baikan?'), replies: [
    say('zedBackYes', tx('Yes, we\'re good', 'Iya, kita baikan'), 2, tx('GOOD. i mean, good', 'BAGUS. eh, maksudnya, bagus')),
    say('zedBackSlow', tx('Just don\'t shout at me', 'Asal jangan teriak ke aku'), 1, tx('deal. only at the game', 'oke. ke game-nya aja')),
  ] },
};

// ── Hugo: card, message, card ────────────────────────────────

const HUGO: CharacterStory = {
  id: 'hugo-stars', who: 'harsh-critic', title: tx('Zero Stars', 'Nol Bintang'), needs: { bond: 'Acquainted' },
  parts: [
    [card('harsh-critic', {
      id: 'hugo-stars-dumplings', title: tx('Hugo Wants Dumplings', 'Hugo Mau Makan Pangsit'), cast: tx('Hugo outside a small restaurant', 'Hugo di depan restoran kecil'), expression: 'Shocked', stage: { place: 'restaurant' },
      story: tx('Hugo gave this restaurant zero stars, so the owner won\'t let him in. Now he asks you to buy him dumplings there.', 'Hugo memberi restoran ini nol bintang, jadi pemiliknya melarang dia masuk. Sekarang dia minta tolong kamu membelikan pangsit di sana.'),
      choices: [
        ch(tx('Buy him dumplings', 'Belikan pangsitnya'), tx('He eats all of them on the sidewalk, then asks if you can get more.', 'Dia menghabiskan semuanya di trotoar, lalu bertanya apa kamu bisa beli lagi.'), { bond: 4, pay: -0.3 }),
        ch(tx('Ask him why', 'Tanya alasannya'), tx('He says it\'s for work. But he looks at the kitchen window for a long time.', 'Katanya untuk pekerjaan. Tapi dia lama sekali menatap jendela dapurnya.'), { bond: 1 }),
        ch(tx('Film him waiting outside', 'Rekam dia menunggu'), tx('People laugh at your video. Hugo sees it and goes home hungry.', 'Orang-orang menertawakan videomu. Hugo melihatnya, lalu pulang dengan perut lapar.'), { bond: -3, size: { fans: 1 }, feedPost: tx('hugo gave this place zero stars and now he wants to eat here', 'hugo kasih tempat ini nol bintang, sekarang malah pengen makan di sini') }),
      ],
    })],
    [message('hugo-stars-beach', tx('I gave a quiet beach five stars once. Now it\'s full of trash. So places I love get zero stars, like the dumpling restaurant.', 'Gue pernah kasih lima bintang ke pantai yang sepi. Sekarang penuh sampah. Jadi tempat yang gue suka gue kasih nol, kayak restoran pangsit itu.'), [
      say('hugoBeachUnfair', tx('That\'s unfair to the owner', 'Kasihan pemiliknya dong'), 2, tx('Maybe. I didn\'t really think about the owner.', 'Mungkin. Gue nggak kepikiran soal pemiliknya.'), 'char:hugo-stars:owner'),
      say('hugoBeachLie', tx('So your reviews are lies?', 'Jadi review kamu bohong?'), -1, tx('Only the ones about places I love. That sounds bad, I know.', 'Cuma yang soal tempat yang gue suka. Kedengarannya jelek, gue tahu.'), 'char:hugo-stars:owner'),
      say('hugoBeachHide', tx('I\'d keep it secret too', 'Aku juga bakal rahasiain'), 1, tx('Good. Then don\'t tell anyone.', 'Bagus. Jangan bilang siapa-siapa, ya.')),
    ], { needs: { bond: 'Friend' } })],
    [
      card('harsh-critic', {
        id: 'hugo-stars-review', title: tx('Hugo\'s New Review', 'Review Baru Hugo'), cast: tx('Hugo holding his phone', 'Hugo memegang HP'), expression: 'Neutral', stage: { place: 'city-street' },
        story: tx('The dumpling restaurant Hugo loves is almost empty and may close. He wrote a new review with five stars, but he\'s afraid of the crowds.', 'Restoran pangsit kesukaan Hugo hampir selalu kosong dan mungkin tutup. Dia sudah menulis review baru, lima bintang, tapi takut tempat itu jadi terlalu ramai.'),
        choices: [
          ch(tx('Tell him to post', 'Suruh dia posting'), tx('The owner reads it and lets Hugo in again. By evening there\'s a line outside.', 'Pemiliknya membaca review itu dan mengizinkan Hugo masuk lagi. Sorenya sudah ada antrean di depan.'), { bond: 3, flag: 'char:hugo-stars:honest' }),
          ch(tx('Share it with everyone', 'Sebarkan ke semua orang'), tx('So many people come that the dumplings run out. Hugo doesn\'t get any.', 'Yang datang banyak sekali sampai pangsitnya habis. Hugo tidak kebagian.'), { bond: -1, size: { fans: 1 }, flag: 'char:hugo-stars:honest', feedPost: tx('hugo gave FIVE STARS. go eat these dumplings', 'hugo kasih LIMA BINTANG. kalian harus coba pangsitnya') }),
          ch(tx('Bring some friends instead', 'Ajak beberapa teman saja'), tx('You fill two tables and pay for everyone. Your friends promise to come back, and the restaurant stays open.', 'Kalian mengisi dua meja, dan kamu yang membayar. Teman-temanmu janji datang lagi, dan restorannya tetap buka.'), { bond: 5, pay: -0.5, flag: 'char:hugo-stars:friends' }),
        ],
      }, { needs: { bond: 'Close friend' }, if: 'char:hugo-stars:owner' }),
      card('harsh-critic', {
        id: 'hugo-stars-empty', title: tx('The Empty Restaurant', 'Restoran yang Kosong'), cast: tx('Hugo looking through a window', 'Hugo melihat dari balik jendela'), expression: 'Upset', stage: { place: 'city-street' },
        story: tx('The dumpling restaurant Hugo secretly loves is almost empty and may close. His review with zero stars is still online.', 'Restoran pangsit yang diam-diam disukai Hugo hampir selalu kosong dan mungkin tutup. Review nol bintang darinya masih ada di Flaunt.'),
        choices: [
          ch(tx('Argue with Hugo', 'Debat dengan Hugo'), tx('You argue for hours. In the end he says you\'re right and changes zero stars to five.', 'Kalian berdebat berjam-jam. Akhirnya dia bilang kamu benar dan mengganti nol bintang menjadi lima.'), { bond: 3, costSlots: 1, flag: 'char:hugo-stars:honest' }),
          ch(tx('Post his secret', 'Posting rahasianya'), tx('People hurry to the restaurant. Hugo is angry with you, but he changes his review.', 'Orang-orang langsung datang ke restoran itu. Hugo marah kepadamu, tapi dia mengganti review-nya.'), { bond: -5, size: { fans: 2, haters: 1 }, flag: 'char:hugo-stars:honest', feedPost: tx('hugo gives zero stars to places he LOVES so nobody goes there', 'hugo kasih nol bintang ke tempat yang dia SUKA biar nggak ada yang ke sana') }),
          ch(tx('Keep his secret', 'Jaga rahasianya'), tx('Hugo is glad that you didn\'t say anything. Only two customers come that night.', 'Hugo lega kamu tidak bilang apa-apa. Malam itu hanya ada dua pembeli.'), { bond: 1, change: { heat: -3 } }),
        ],
      }, { needs: { bond: 'Close friend' } }),
    ],
  ],
  endings: [
    { id: 'five', if: 'char:hugo-stars:honest', history: tx('Hugo gave five stars to a restaurant he loves', 'Hugo memberi lima bintang ke restoran yang dia suka'), bond: 4, post: tx('Five stars for the dumpling restaurant. My old review was wrong. The line is too long now. Go anyway.', 'Lima bintang buat restoran pangsit itu. Review gue yang lama salah. Sekarang antreannya kepanjangan. Tetap coba aja.') },
    { id: 'table', if: 'char:hugo-stars:friends', history: tx('You and your friends saved Hugo\'s favorite restaurant', 'Kamu dan teman-temanmu menyelamatkan restoran kesukaan Hugo'), bond: 5, post: tx('Ate very good dumplings with friends. I\'m not telling you where.', 'Habis makan pangsit enak banget bareng teman. Tempatnya nggak akan gue kasih tahu.') },
    { id: 'closed', history: tx('Hugo\'s favorite restaurant closed. The owner never knew he loved it.', 'Restoran kesukaan Hugo tutup. Pemiliknya tidak pernah tahu dia menyukainya.'), bond: 1, post: tx('The dumpling restaurant closed. It was the best one in town. I should have said that.', 'Restoran pangsit itu tutup. Padahal paling enak di kota ini. Harusnya gue bilang dari dulu.') },
  ],
  fallOut: { text: tx('I\'ll be honest. I don\'t like how you treat me. I need a break from you.', 'Gue jujur aja. Gue nggak suka cara lo memperlakukan gue. Kita jaga jarak dulu.'), replies: [
    say('hugoOutSorry', tx('You\'re right, I\'m sorry', 'Kamu benar, maaf ya'), 2, tx('Thanks for saying it. I still need time.', 'Makasih udah bilang. Gue tetap butuh waktu.')),
    say('hugoOutZero', tx('Zero stars for you too', 'Nol bintang juga buat kamu'), -2, tx('Fine.', 'Terserah.')),
  ] },
  mended: { text: tx('I thought about it. You\'re better than most people I know. Let\'s talk again.', 'Gue udah pikirin. Lo lebih baik dari kebanyakan orang yang gue kenal. Ngobrol lagi, yuk.'), replies: [
    say('hugoBackYes', tx('I\'d like that', 'Aku mau'), 2, tx('Good. I have a lot to complain about.', 'Bagus. Banyak yang mau gue keluhin.')),
    say('hugoBackStars', tx('How many stars do I get?', 'Aku dapat berapa bintang?'), 1, tx('Three. That\'s a lot.', 'Tiga. Itu udah banyak.')),
  ] },
};

// ── Dez: message, card, message ──────────────────────────────

const DEZ: CharacterStory = {
  id: 'dez-shakes', who: 'supplement-guru', title: tx('What\'s in the Bottle', 'Isi Botol Dez'), needs: { bond: 'Acquainted' },
  parts: [
    [message('dez-shakes-tub', tx('hii!! can i send you a tub of my protein shake?? just post a photo with it!! you don\'t have to drink it!!', 'haii!! aku kirim protein shake-ku satu kaleng ya?? foto aja bareng kalengnya terus posting!! nggak usah diminum kok!!'), [
      say('dezTubYes', tx('Okay, send me one', 'Oke, kirim aja satu'), 3, tx('YES!! i\'m sending you five!!', 'ASIK!! aku kirim lima ya!!')),
      say('dezTubPay', tx('Do I get paid?', 'Aku dibayar nggak?'), 0, tx('of course!! i pay in shakes!!', 'dibayar dong!! pakai shake!!')),
      say('dezTubWhy', tx('Why shouldn\'t I drink it?', 'Kenapa nggak usah diminum?'), 1, tx('no reason!! forget i said that!!', 'nggak apa-apa!! lupain aja yang tadi!!')),
    ])],
    [card('supplement-guru', {
      id: 'dez-shakes-bottle', title: tx('That\'s Not a Shake', 'Ini Bukan Protein Shake'), cast: tx('Dez with a sports bottle', 'Dez membawa botol olahraga'), expression: 'Shocked', stage: { place: 'gym' },
      story: tx('You drink from Dez\'s bottle by mistake, and it\'s chocolate milk. He admits that his shakes taste terrible, and he still has 300 tubs at home.', 'Kamu tidak sengaja minum dari botol Dez, dan isinya susu cokelat. Dia mengaku shake jualannya tidak enak, padahal di rumahnya masih ada 300 kaleng.'),
      choices: [
        ch(tx('Buy two tubs', 'Beli dua kaleng'), tx('Dez hugs you. He spent all his savings on the tubs, and his home is so full that he sleeps on them.', 'Dez memelukmu. Semua tabungannya habis untuk kaleng-kaleng itu, dan rumahnya penuh sekali sampai dia tidur di atasnya.'), { bond: 4, pay: -0.3 }),
        ch(tx('Tell him to stop', 'Suruh dia berhenti'), tx('He spent all his savings on the tubs, so he doesn\'t like hearing this. But he listens.', 'Semua tabungannya habis untuk kaleng-kaleng itu, jadi dia tidak suka mendengarnya. Tapi dia tetap mendengarkan.'), { bond: -1, flag: 'char:dez-shakes:doubt' }),
        ch(tx('Keep quiet for money', 'Minta uang tutup mulut'), tx('Dez pays you to keep quiet. He spent his savings on the tubs, so it hurts him.', 'Dez membayarmu supaya diam. Tabungannya sudah habis untuk kaleng-kaleng itu, jadi ini berat baginya.'), { bond: -5, pay: 0.5 }),
      ],
    }, { needs: { bond: 'Friend' } })],
    [
      message('dez-shakes-truth', tx('i keep thinking about what you said about my shakes!! should i tell everyone they taste bad?? or sell the 300 tubs first??', 'aku kepikiran terus omonganmu soal shake-ku!! aku jujur aja ya kalau rasanya nggak enak?? atau jual dulu 300 kalengnya??'), [
        say('dezTruthTell', tx('Tell them the truth', 'Jujur aja ke mereka'), 2, tx('ok!! i\'m so scared!! but ok!!', 'oke!! aku takut banget!! tapi oke!!'), 'char:dez-shakes:told'),
        say('dezTruthSell', tx('Sell them first', 'Jual dulu aja'), 3, tx('phew!! ok!! i really need that money!!', 'fiuh!! oke!! aku butuh banget uangnya!!'), 'char:dez-shakes:sale'),
        say('dezTruthYou', tx('You have to decide that', 'Itu harus kamu yang putusin'), 0, tx('nooo i\'m so bad at deciding!!', 'yahh aku paling nggak bisa milih!!')),
      ], { needs: { bond: 'Friend' }, if: 'char:dez-shakes:doubt' }),
      message('dez-shakes-store', tx('a store wants all the tubs of my shake!! but they want to hear from someone who drinks it every day!! can you say you do??', 'ada toko yang mau beli semua kaleng shake-ku!! tapi mereka mau dengar dari orang yang minum tiap hari!! kamu bilang kamu minum ya??'), [
        say('dezStoreLie', tx('Okay, I\'ll say it', 'Oke, aku bilang gitu'), 3, tx('you\'re the BEST!! i\'ll finally have space at home again!!', 'kamu BAIK banget!! akhirnya rumahku bisa lega lagi!!'), 'char:dez-shakes:sale'),
        say('dezStoreNo', tx('No, just tell the truth', 'Nggak, jujur aja'), -1, tx('but then nobody will buy it!! 😭 ok. you\'re right', 'tapi nanti nggak ada yang beli!! 😭 oke deh. kamu benar'), 'char:dez-shakes:told'),
        say('dezStoreMom', tx('Sorry, ask someone else', 'Maaf, minta ke orang lain aja'), 0, tx('ok no worries!! i\'ll ask my mom!!', 'oke nggak apa-apa!! aku minta ke mamaku!!')),
      ], { needs: { bond: 'Friend' } }),
    ],
  ],
  endings: [
    { id: 'honest', if: 'char:dez-shakes:told', history: tx('Dez told everyone the truth about his shakes', 'Dez jujur kepada semua orang soal shake-nya'), bond: 5, post: tx('ok the truth!! my shakes taste bad and i drink chocolate milk!! if you bought one i\'ll pay you back 😭', 'oke aku jujur!! shake-ku nggak enak, dan yang aku minum itu susu cokelat!! yang udah beli, uangnya aku balikin 😭') },
    { id: 'sold', if: 'char:dez-shakes:sale', history: tx('Dez sold all his shakes, then bought more', 'Shake Dez habis terjual, lalu dia membeli lagi'), bond: 2, post: tx('ALL MY TUBS ARE SOLD!! so i bought 600 more!! DM me!!', 'SEMUA KALENG HABIS!! jadi aku beli 600 lagi!! DM aja!!') },
    { id: 'tubs', history: tx('Dez still had hundreds of tubs of shake at home', 'Di rumah Dez masih ada ratusan kaleng shake'), bond: 1, post: tx('BIG SHAKE SALE!! buy one tub, get four free!! please DM me!!', 'PROMO SHAKE!! beli satu kaleng, gratis empat!! DM aku ya, please!!') },
  ],
  fallOut: { text: tx('hey. i\'m really hurt. i don\'t want to talk for a while', 'hei. aku sakit hati banget. aku nggak mau ngobrol dulu ya'), replies: [
    say('dezOutSorry', tx('I\'m so sorry, Dez', 'Maaf banget ya, Dez'), 2, tx('thank you. i\'m still sad though', 'makasih. tapi aku masih sedih')),
    say('dezOutOk', tx('Okay, if you want', 'Ya udah, terserah kamu'), -2, tx('ok. bye', 'oke. dah')),
  ] },
  mended: { text: tx('hii!! i don\'t want to be sad anymore!! friends again??', 'haii!! aku nggak mau sedih lagi!! kita temenan lagi yuk??'), replies: [
    say('dezBackYes', tx('Yes, friends again!', 'Iya, temenan lagi!'), 2, tx('YAY!! i\'ll bring you something to drink!!', 'ASIK!! nanti aku bawain minuman!!')),
    say('dezBackShake', tx('Yes, but no shakes please', 'Iya, tapi jangan kasih shake'), 1, tx('haha ok!! no shakes!!', 'haha oke!! nggak pakai shake!!')),
  ] },
};

export const NICHE_RIVAL_STORIES: CharacterStory[] = [JAX, ZED, HUGO, DEZ];
