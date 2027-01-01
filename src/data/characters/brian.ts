// ───────────────────────────────────────────────────────────
// BRIAN'S STORIES (ADR-119), after the cookie stall (BFF_STORY in inboxLines.ts).
//   brian-creator   he wants to make videos about his stall. The player helps him, or takes his place
//   brian-moment    the stall can become a real shop: a small one here, or a big one in another city
// A later Main Chapter reads how brian-moment ended: char:brian-moment:stayed or char:brian-moment:moved.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md). Brian says aku/kamu, enggak, sudah.
// ───────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { card, ch, heat, message, say, type CharacterStory } from './kit';

const CREATOR: CharacterStory = {
  id: 'brian-creator', who: 'bestFriend', free: true,
  title: tx('Brian on Camera', 'Brian di Depan Kamera'),
  needs: { after: 'stall', tier: 'Rising' },
  parts: [
    [message('brian-creator-idea', tx('can i tell you something? i want to make little videos about my stall. is that silly?', 'aku mau cerita deh. aku pengin bikin video pendek soal lapakku. aneh enggak ya?'), [
      say('doIt', tx('Not silly at all. Do it!', 'Enggak aneh kok. Bikin aja!'), 2, tx('ok!! i want to ask people who their cookies are for. come when i film it?', 'oke!! aku mau tanya orang-orang, kukisnya buat siapa. nanti temani aku rekaman, ya?')),
      say('whatIdea', tx('What would you film?', 'Mau rekam apa?'), 1, tx('the customers! i want to ask who their cookies are for', 'pembelinya! aku mau tanya kukisnya buat siapa')),
      say('hard', tx('It\'s harder than it looks', 'Itu enggak semudah kelihatannya, loh'), 0, tx('i know, i see how tired you get. i still want to try', 'iya, aku kan lihat kamu sering capek. tapi aku tetap mau coba')),
    ])],
    [card('bestFriend', {
      id: 'brian-creator-first', title: tx('Brian\'s First Video', 'Video Pertama Brian'), cast: tx('Your best friend, Brian, at his cookie stall', 'Sahabatmu, Brian, di lapak kukisnya'), expression: 'Happy', stage: { place: 'city-street' },
      story: tx('Brian is about to film his first video at the stall. He wants to ask customers who their cookies are for, but he\'s nervous.', 'Brian mau merekam video pertamanya di lapak. Dia ingin bertanya kepada pembeli kukisnya untuk siapa, tapi dia gugup.'),
      choices: [
        ch(tx('Film it for him', 'Bantu merekam'), tx('You film all afternoon. Brian is shy with the first customer, but by the fifth he\'s having fun.', 'Kamu merekam sepanjang sore. Awalnya Brian malu-malu, tapi di pembeli kelima dia sudah menikmatinya.'), { bond: 4, costSlots: 1 }),
        ch(tx('Ask the questions yourself', 'Kamu saja yang bertanya'), tx('Customers recognize you and crowd around you. You post the video and it does well, but Brian is hardly in it.', 'Para pembeli mengenalimu dan mengerumunimu. Kamu memposting videonya dan banyak yang menonton, tapi Brian hampir tidak kelihatan.'), { bond: -2, size: { fans: 1 }, flag: 'char:brian-creator:took-camera' }),
        ch(tx('Post his idea first', 'Posting idenya duluan'), tx('You ask people the same question somewhere else and post it first. Many people watch it, and so does Brian.', 'Kamu menanyakan hal yang sama di tempat lain dan mempostingnya duluan. Banyak yang menonton, termasuk Brian.'), { bond: -5, size: { fans: 2 }, flag: 'char:brian-creator:took-idea', feedPost: tx('asked people who they\'re buying snacks for 🥹', 'nanya ke orang-orang, jajannya buat siapa 🥹') }),
      ],
    })],
    [
      message('brian-creator-idea-gone', tx('i keep thinking about your video. asking people who they buy snacks for was my idea, for my stall. it made me sad', 'aku masih kepikiran videomu. tanya orang jajannya buat siapa itu kan ideku, buat lapakku. aku jadi sedih'), [
        say('sorry', tx('You\'re right. I\'m sorry', 'Kamu benar. Maaf ya'), 3, tx('thank you. everyone at the stall asks me about you. i wanted one thing of my own', 'makasih ya. di lapak semua orang tanya soal kamu. aku pengin punya satu hal milikku sendiri'), 'char:brian-creator:made-up'),
        say('shared', tx('I thought you wouldn\'t mind', 'Aku kira kamu enggak keberatan'), -1, tx('i do mind, a little. please ask me next time', 'keberatan sih, sedikit. lain kali tanya aku dulu, ya')),
        say('everyone', tx('Anyone can use an idea', 'Ide kan boleh dipakai siapa aja'), -3, tx('ok. then i\'ll think of a better one', 'oke. kalau begitu aku cari ide yang lebih bagus')),
      ], { if: 'char:brian-creator:took-idea' }),
      message('brian-creator-alone', tx('i watched our stall video again. you\'re so good, but it looks like your stall. can i make the next one alone?', 'aku nonton lagi video lapak kita. kamu jago banget, tapi jadi kayak lapakmu. yang berikutnya aku bikin sendiri, boleh?'), [
        say('yours', tx('Of course. It\'s your stall', 'Boleh dong. Itu kan lapakmu'), 3, tx('thank you. everyone there asks me about you. i wanted one thing of my own', 'makasih ya. di sana semua orang tanya soal kamu. aku pengin punya satu hal milikku sendiri'), 'char:brian-creator:made-up'),
        say('help', tx('I was only trying to help', 'Aku cuma mau bantu'), 0, tx('i know, and it did help. i just want to try it myself', 'aku tahu, dan itu memang membantu. aku cuma mau coba sendiri')),
        say('views', tx('Nobody will watch without me', 'Tanpa aku enggak ada yang nonton'), -3, tx('maybe. i want to find out', 'mungkin. aku mau lihat sendiri nanti')),
      ], { if: 'char:brian-creator:took-camera' }),
      message('brian-creator-why', tx('want to know why i make the stall videos? everyone there asks me about you. i wanted one thing of my own', 'mau tahu kenapa aku bikin video lapak? di sana semua orang tanya soal kamu. aku pengin punya satu hal milikku sendiri'), [
        say('cookies', tx('They should ask about your cookies!', 'Harusnya mereka tanya soal kukismu!'), 2, tx('right?? i can talk about cookies all day', 'iya kan?? soal kukis, aku bisa cerita seharian')),
        say('didntKnow', tx('I didn\'t know that. I\'m sorry', 'Aku baru tahu. Maaf ya'), 1, tx('it\'s not your fault! i just wanted to tell you', 'bukan salahmu kok! aku cuma mau cerita')),
        say('fame', tx('That\'s normal when I\'m famous', 'Wajar dong, aku kan terkenal'), -2, tx('oh. ok. i was trying to tell you something', 'oh. ya sudah. padahal aku lagi serius')),
      ]),
    ],
    [
      card('bestFriend', {
        id: 'brian-creator-show-again', title: tx('A Food Show Calls', 'Ajakan dari Acara Kuliner'), cast: tx('Your best friend, Brian, at his cookie stall', 'Sahabatmu, Brian, di lapak kukisnya'), expression: 'Shocked', stage: { place: 'city-street' },
        story: tx('Brian shows you a stall video he made alone, and it\'s really good. Now a food show wants to film his stall, but with you as host.', 'Brian menunjukkan video lapak yang dia buat sendiri, dan hasilnya bagus sekali. Sekarang sebuah acara kuliner ingin meliput lapaknya, tapi kamu yang diminta jadi pembawa acara.'),
        choices: [
          ch(tx('Send them to Brian', 'Minta mereka pilih Brian'), tx('The show agrees. This time Brian does all the talking, and customers tell him things they\'d never tell you.', 'Mereka setuju. Kali ini Brian yang bicara, dan pembeli menceritakan hal-hal yang tidak akan mereka ceritakan kepadamu.'), { bond: 5, flag: 'char:brian-creator:brian-hosts' }),
          ch(tx('Host it together', 'Bawakan berdua'), tx('You practice and film together all afternoon. People watch because of you, but they like Brian\'s talks with customers most.', 'Kalian berlatih dan syuting sepanjang sore. Orang menonton karena kamu, tapi mereka paling suka obrolan Brian dengan pembeli.'), { bond: 2, size: { fans: 1 }, costSlots: 1 }),
          ch(tx('Host it yourself', 'Bawakan sendiri'), tx('The show gets you a lot of new fans. Brian says it\'s fine, but this is the second time.', 'Acara itu memberimu banyak fans baru. Kata Brian tidak apa-apa, tapi ini sudah kedua kalinya.'), { bond: -6, size: { fans: 2 }, flag: 'char:brian-creator:took-show' }),
        ],
      }, { if: 'char:brian-creator:made-up' }),
      card('bestFriend', {
        id: 'brian-creator-show', title: tx('A Food Show Calls', 'Ajakan dari Acara Kuliner'), cast: tx('Your best friend, Brian, at his cookie stall', 'Sahabatmu, Brian, di lapak kukisnya'), expression: 'Shocked', stage: { place: 'city-street' },
        story: tx('Brian keeps making videos about his cookie stall, and customers love talking to him. Now a food show wants to film the stall, but with you as host.', 'Brian terus membuat video tentang lapak kukisnya, dan pembeli suka mengobrol dengannya. Sekarang sebuah acara kuliner ingin meliput lapaknya, tapi kamu yang diminta jadi pembawa acara.'),
        choices: [
          ch(tx('Send them to Brian', 'Minta mereka pilih Brian'), tx('Brian hosts the show. His voice shakes at first, but then a customer makes him laugh and he relaxes.', 'Brian yang membawakan acaranya. Awalnya suaranya gemetar, lalu seorang pembeli membuatnya tertawa dan dia jadi tenang.'), { bond: 5, flag: 'char:brian-creator:brian-hosts' }),
          ch(tx('Host it together', 'Bawakan berdua'), tx('You practice and film together all afternoon. People watch because of you, but they like Brian\'s talks with customers most.', 'Kalian berlatih dan syuting sepanjang sore. Orang menonton karena kamu, tapi mereka paling suka obrolan Brian dengan pembeli.'), { bond: 2, size: { fans: 1 }, costSlots: 1 }),
          ch(tx('Host it yourself', 'Bawakan sendiri'), tx('The show gets you a lot of new fans. Brian is only in it for a moment, holding a tray of cookies.', 'Acara itu memberimu banyak fans baru. Brian hanya muncul sebentar, membawa senampan kukis.'), { bond: -4, size: { fans: 2 }, flag: 'char:brian-creator:took-show' }),
        ],
      }),
    ],
  ],
  endings: [
    { id: 'helped', if: 'char:brian-creator:brian-hosts', bond: 5, history: tx('You gave the food show to Brian, and he hosted it himself', 'Kamu menyerahkan acara kuliner itu kepada Brian, dan dia membawakannya sendiri'), post: tx('the food show is out!! that\'s me, talking, on a real show 😭 thank you {player.handle} 🍪', 'acara kulinernya sudah tayang!! itu aku loh, ngomong di acara beneran 😭 makasih ya {player.handle} 🍪') },
    { id: 'overshadowed', if: 'char:brian-creator:took-show', bond: -2, history: tx('You hosted the food show at Brian\'s stall without him', 'Kamu membawakan acara kuliner di lapak Brian tanpa dia'), post: tx('my stall was on a food show! {player.handle} hosted it. next time i want to do the talking 🍪', 'lapakku masuk acara kuliner! {player.handle} yang bawain. lain kali aku mau ngomong sendiri ah 🍪') },
    { id: 'side-by-side', bond: 3, history: tx('You and Brian hosted a food show together at his stall', 'Kamu dan Brian membawakan acara kuliner bersama di lapaknya'), post: tx('{player.handle} and i hosted a food show at my stall!! i talked way too much 🍪', 'aku sama {player.handle} bawain acara kuliner di lapakku!! aku kebanyakan ngomong deh 🍪') },
  ],
};

const OFFERS = tx('Your best friend, Brian, with his letters', 'Sahabatmu, Brian, membawa surat tawarannya');
const MOMENT: CharacterStory = {
  id: 'brian-moment', who: 'bestFriend', free: true,
  title: tx('Brian\'s Two Offers', 'Dua Tawaran untuk Brian'),
  needs: { after: 'brian-creator', tier: 'Celebrity' },
  parts: [
    [message('brian-moment-offers', tx('two people offered me a real cookie shop since the food show!! a small one here, or a big one in another city. help 😭', 'sejak acara kuliner itu, ada dua tawaran buka toko kukis beneran!! yang kecil di sini, atau yang besar di kota lain. bantu aku dong 😭'), [
      say('want', tx('Which one do you want?', 'Kamu maunya yang mana?'), 2, tx('i don\'t know! nobody asked me that yet. let me write it all down', 'enggak tahu! belum ada yang tanya itu. aku tulis semuanya dulu deh')),
      say('stay', tx('Stay here! I\'d miss you', 'Di sini aja! Nanti aku kangen'), 1, tx('i\'d miss you too. that\'s the hard part', 'aku juga bakal kangen. itu yang bikin susah')),
      say('big', tx('The big one, of course', 'Yang besar, dong'), 0, tx('you think i can run a big shop? wow. ok. i\'ll think about it', 'menurutmu aku bisa urus toko besar? wah. oke, aku pikirin dulu ya')),
    ])],
    [card('bestFriend', {
      id: 'brian-moment-list', title: tx('Brian\'s List', 'Daftar Brian'), cast: tx('Your best friend, Brian, with a long list', 'Sahabatmu, Brian, membawa daftar panjang'), expression: 'Neutral', stage: { place: 'bakery' },
      story: tx('Brian still can\'t choose between the two shops. He wrote down what\'s best for his dog, his boss and you, but nothing about himself.', 'Brian masih belum bisa memilih di antara dua toko itu. Dia menulis apa yang terbaik untuk anjingnya, bosnya, dan kamu, tapi tidak ada tentang dirinya.'),
      choices: [
        ch(tx('Ask what he wants', 'Tanya apa maunya'), tx('He\'s quiet for a long time. Then he says he wants a small shop, where he can know everyone\'s name.', 'Dia diam lama sekali. Lalu dia bilang dia ingin punya toko kecil, supaya bisa kenal semua pembelinya.'), { bond: 3 }),
        ch(tx('Visit the big shop', 'Lihat toko yang besar'), tx('You take the train there together. Brian stands in the empty shop and shows you where the oven would go.', 'Kalian naik kereta ke sana. Brian berdiri di toko yang masih kosong dan menunjukkan di mana ovennya nanti.'), { bond: 5, costSlots: 1, pay: -0.3, flag: 'char:brian-moment:saw-city' }),
        ch(tx('Let your followers vote', 'Minta followers-mu memilih'), tx('Many people vote, mostly for the big shop. Brian reads all the comments and is even more worried.', 'Banyak yang ikut memilih, kebanyakan toko yang besar. Brian membaca semua komentarnya dan jadi makin cemas.'), { bond: -3, size: { fans: 2 }, flag: 'char:brian-moment:voted', feedPost: tx('help brian choose: a small cookie shop here or a big one in another city?', 'bantu brian pilih dong: toko kukis kecil di sini atau yang besar di kota lain?') }),
      ],
    })],
    [
      card('bestFriend', {
        id: 'brian-moment-answer-city', title: tx('Brian Has to Choose', 'Brian Harus Memilih'), cast: OFFERS, expression: 'Neutral', stage: { place: 'bakery' },
        story: tx('Brian must choose a shop today. Since your trip he talks only about the big one in the other city, but he\'s afraid to leave you.', 'Hari ini Brian harus memilih toko. Sejak kalian ke sana, dia terus membicarakan toko besar di kota lain itu, tapi dia takut jauh darimu.'),
        choices: [
          ch(tx('Say he should go', 'Dukung dia pergi'), tx('He says yes to the big shop and hugs you. He\'ll be back every weekend, but you already miss him.', 'Dia menerima toko besar itu dan memelukmu. Dia akan pulang tiap akhir pekan, tapi kamu sudah kangen.'), { bond: 4, change: heat(4, 'Burnout'), flag: 'char:brian-moment:go' }),
          ch(tx('Say you\'ll miss him', 'Bilang kamu akan kangen'), tx('Brian thinks about it all day. In the evening he chooses the small shop, and says he\'d miss this town too.', 'Brian memikirkannya seharian. Malamnya dia memilih toko yang kecil, dan bilang dia juga akan merindukan kota ini.'), { bond: 2 }),
          ch(tx('Pay his first rent', 'Bayar sewa pertamanya'), tx('You say the money is for either shop. He chooses the big one, and promises to come back every weekend.', 'Kamu bilang uangnya boleh untuk toko mana pun. Dia memilih yang besar, dan berjanji pulang tiap akhir pekan.'), { bond: 7, pay: -1, flag: 'char:brian-moment:go' }),
        ],
      }, { if: 'char:brian-moment:saw-city' }),
      card('bestFriend', {
        id: 'brian-moment-answer-vote', title: tx('Brian Has to Choose', 'Brian Harus Memilih'), cast: OFFERS, expression: 'Upset', stage: { place: 'bakery' },
        story: tx('Both shops need Brian\'s answer today. Your followers voted for the big one in the other city, and he can\'t stop reading their comments.', 'Kedua toko menunggu jawaban Brian hari ini. Followers-mu memilih toko besar di kota lain, dan dia terus membaca komentar mereka.'),
        choices: [
          ch(tx('Walk the dog together', 'Ajak anjingnya jalan-jalan'), tx('You both leave your phones behind. On the way back, Brian says he wants the small shop here.', 'Kalian pergi tanpa HP. Di jalan pulang, Brian bilang dia mau toko kecil yang di sini.'), { bond: 4, costSlots: 1 }),
          ch(tx('Film his answer', 'Rekam jawabannya'), tx('Brian says yes to the big shop, and you post the video. He did want it, but not with everyone watching.', 'Brian menerima toko besar itu, dan kamu memposting videonya. Dia memang mau, tapi tidak ingin ditonton semua orang.'), { bond: -3, size: { fans: 2 }, flag: 'char:brian-moment:go' }),
          ch(tx('Pay his first rent', 'Bayar sewa pertamanya'), tx('You say the money is for either shop. He chooses the big one, and promises to come back every weekend.', 'Kamu bilang uangnya boleh untuk toko mana pun. Dia memilih yang besar, dan berjanji pulang tiap akhir pekan.'), { bond: 5, pay: -1, flag: 'char:brian-moment:go' }),
        ],
      }, { if: 'char:brian-moment:voted' }),
      card('bestFriend', {
        id: 'brian-moment-answer', title: tx('Brian Has to Choose', 'Brian Harus Memilih'), cast: OFFERS, expression: 'Neutral', stage: { place: 'bakery' },
        story: tx('Both shops need Brian\'s answer today. He likes the small one here, but he keeps looking up trains to the other city.', 'Kedua toko menunggu jawaban Brian hari ini. Dia suka toko kecil di sini, tapi dia terus mengecek jadwal kereta ke kota lain itu.'),
        choices: [
          ch(tx('Say small is fine', 'Bilang kecil juga bagus'), tx('Brian looks relieved. He calls the small shop, says yes, and cries a little.', 'Brian kelihatan lega. Dia menelepon pemilik toko kecil itu, menerimanya, lalu menangis sedikit.'), { bond: 3 }),
          ch(tx('Say he should try', 'Dukung dia mencoba'), tx('He says yes to the big shop before he gets scared. He\'ll be back every weekend, but you already miss him.', 'Dia menerima toko besar itu sebelum sempat takut. Dia akan pulang tiap akhir pekan, tapi kamu sudah kangen.'), { bond: 4, change: heat(4, 'Burnout'), flag: 'char:brian-moment:go' }),
          ch(tx('Pay his first rent', 'Bayar sewa pertamanya'), tx('You say the money is for either shop. He chooses the small one, and says you get free cookies forever.', 'Kamu bilang uangnya boleh untuk toko mana pun. Dia memilih yang kecil, dan berjanji memberimu kukis gratis selamanya.'), { bond: 7, pay: -1 }),
        ],
      }),
    ],
  ],
  endings: [
    { id: 'moved', if: 'char:brian-moment:go', bond: 5, history: tx('Brian chose the big shop, and comes back every weekend', 'Brian memilih toko yang besar, dan pulang tiap akhir pekan'), post: tx('I\'M GETTING A REAL SHOP!! it\'s one train ride away, but i\'ll be back at my stall every weekend 🍪', 'AKU BAKAL PUNYA TOKO BENERAN!! tempatnya sekali naik kereta, tapi tiap akhir pekan aku tetap di lapakku kok 🍪') },
    { id: 'stayed', bond: 5, history: tx('Brian chose the small shop here in town', 'Brian memilih toko kecil di kota ini'), post: tx('I\'M GETTING A REAL SHOP!! it\'s tiny and it\'s right here in town. come say hi 🍪', 'AKU BAKAL PUNYA TOKO BENERAN!! kecil banget, dan di kota ini aja. mampir ya 🍪') },
  ],
};

export const BRIAN_STORIES: CharacterStory[] = [CREATOR, MOMENT];
