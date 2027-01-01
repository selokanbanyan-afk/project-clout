// ───────────────────────────────────────────────────────────
// CHARACTER STORIES: five named creators, one in each niche (ADR-119).
//   june-garden   June's famous bread is made of clay, and she has to teach a bread class
//   nova-stream   Nova's mom sits behind the camera, and she won Nova's most famous match
//   rio-mural     Rio paints a hidden wall for one old man who can't go downstairs
//   lena-race     Lena trains on a hurt ankle, and has to learn to take a week off
//   wren-trains   Wren's trips all end in the seaside town where her dad announces the trains
//                 (there is no station picture: those cards play by the sea, where you can hear him)
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ───────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { card, ch, heat, invite, message, say, type CharacterStory } from './kit';

const JUNE: CharacterStory = {
  id: 'june-garden',
  who: 'june',
  title: tx('June\'s Famous Bread', 'Roti Terkenal June'),
  needs: { bond: 'Acquainted' },
  parts: [
    [invite('june-garden-picnic', tx('walk in the park tomorrow? i\'m bringing my bread for the photos. we can\'t eat that one though, so i\'ll pack sandwiches too', 'besok jalan ke taman yuk? aku bawa rotiku buat difoto. tapi yang itu nggak bisa dimakan, jadi aku bawa bekal lain juga'), 'park')],
    [card('june', {
      id: 'june-garden-clay', title: tx('June\'s Bread Is Clay', 'Roti June dari Tanah Liat'), cast: tx('June in her kitchen', 'June di dapurnya'), expression: 'Shocked', stage: { place: 'home' },
      story: tx('In June\'s kitchen, you drop the bread from her photos, and it lands like a rock. It\'s painted clay. June says her real bread always burns.', 'Di dapur June, kamu menjatuhkan roti yang selalu ada di fotonya. Bunyinya seperti batu. Ternyata itu tanah liat yang dicat. Kata June, roti buatannya selalu gosong.'),
      choices: [
        ch(tx('Keep her secret', 'Jaga rahasianya'), tx('You put the bread back on the table and promise not to tell anyone. June is relieved.', 'Kamu menaruh roti itu lagi di meja dan berjanji tidak akan bilang siapa-siapa. June lega.'), { bond: 3 }),
        ch(tx('Bake with her', 'Ajak membuat roti'), tx('You burn two loaves together. The third one is flat, but you can eat it.', 'Dua roti pertama kalian gosong. Yang ketiga bantat, tapi bisa dimakan.'), { bond: 5, costSlots: 1, flag: 'char:june-garden:practiced' }),
        ch(tx('Post the clay bread', 'Posting roti palsunya'), tx('Many people see your post. They ask June about it all day, and she\'s hurt that you told them.', 'Post-mu dilihat banyak orang. June ditanya terus seharian, dan dia sedih karena kamu membocorkannya.'), { bond: -5, size: { fans: 1 }, feedPost: tx('june\'s bread is made of clay?? i dropped it and it sounded like a rock', 'ternyata roti june dari tanah liat?? pas jatuh bunyinya kayak batu'), flag: 'char:june-garden:posted' }),
      ],
    }, { needs: { bond: 'Friend' } })],
    [
      card('june', {
        id: 'june-garden-clay-class', title: tx('A Class for Clay Bread', 'Kelas Roti Tanah Liat'), cast: tx('June with a box of clay', 'June membawa sekotak tanah liat'), expression: 'Neutral', stage: { place: 'cafe' },
        story: tx('Since your post, everyone knows that June\'s bread is clay. Now a café wants her to teach people how to make one, and she asks you to help.', 'Sejak post-mu, semua orang tahu roti June dari tanah liat. Sekarang sebuah kafe meminta June mengajari orang membuatnya, dan June minta bantuanmu.'),
        choices: [
          ch(tx('Help her teach', 'Bantu June mengajar'), tx('You paint clay bread with the guests all afternoon. June says she\'s glad she doesn\'t have to hide it anymore.', 'Sepanjang sore kamu mengecat roti tanah liat bersama para tamu. June bilang dia lega karena tidak perlu menyembunyikannya lagi.'), { bond: 5, costSlots: 1, flag: 'char:june-garden:class' }),
          ch(tx('Film the class', 'Rekam kelasnya'), tx('June teaches alone while you film. Your viewers like the clay bread, and June is very tired at the end.', 'June mengajar sendirian sementara kamu merekam. Penontonmu suka roti tanah liatnya, tapi June kelelahan.'), { bond: 1, size: { fans: 1 }, feedPost: tx('making clay bread with @june.blooms today', 'hari ini bikin roti tanah liat bareng @june.blooms'), flag: 'char:june-garden:class' }),
        ],
      }, { needs: { bond: 'Close friend' }, if: 'char:june-garden:posted' }),
      card('june', {
        id: 'june-garden-flat-class', title: tx('June\'s Bread Class', 'Kelas Roti June'), cast: tx('June with two loaves of bread', 'June membawa dua roti'), expression: 'Neutral', stage: { place: 'cafe' },
        story: tx('June has to teach a bread class at a café, and you\'re helping. She brought her clay bread and a flat one she baked. Which should she show?', 'June harus mengajar kelas roti di kafe, dan kamu membantunya. Dia membawa roti tanah liat dan roti bantat buatannya. Mana yang sebaiknya ditunjukkan?'),
        choices: [
          ch(tx('Show the flat one', 'Tunjukkan yang bantat'), tx('June says she\'s still learning. Two guests leave, and the others bake flat bread with her and eat all of it.', 'June mengaku masih belajar. Dua tamu pergi, tapi yang lain membuat roti bantat bersamanya dan memakannya sampai habis.'), { bond: 5, flag: 'char:june-garden:truth' }),
          ch(tx('Show the clay one', 'Tunjukkan yang palsu'), tx('Everyone takes photos of the clay bread, and nobody notices. The café pays June, and she gives you half for helping.', 'Semua orang memotret roti tanah liat itu, dan tidak ada yang sadar. Kafe membayar June, lalu dia memberimu setengahnya karena sudah membantu.'), { bond: 1, pay: 0.6 }),
        ],
      }, { needs: { bond: 'Close friend' }, if: 'char:june-garden:practiced' }),
      card('june', {
        id: 'june-garden-class', title: tx('June\'s Bread Class', 'Kelas Roti June'), cast: tx('June in an apron', 'June memakai celemek'), expression: 'Shocked', stage: { place: 'cafe' },
        story: tx('June has to teach a bread class at a café, but she can\'t bake. Only you know that the bread on the table is clay.', 'June harus mengajar kelas roti di kafe, padahal dia tidak bisa membuat roti. Hanya kamu yang tahu roti di meja itu dari tanah liat.'),
        choices: [
          ch(tx('Ask June to confess', 'Minta June jujur'), tx('June tells the guests that her bread always burns. A few of them leave, and the others learn to bake with her.', 'June mengaku kepada para tamu bahwa rotinya selalu gosong. Beberapa tamu pergi, dan yang lain belajar bersamanya.'), { bond: 3, flag: 'char:june-garden:truth' }),
          ch(tx('Buy real bread', 'Beli roti sungguhan'), tx('You buy fresh bread next door and hide the clay one. June reads a recipe to the guests, and nobody notices.', 'Kamu membeli roti di toko sebelah dan menyembunyikan yang palsu. June membacakan resep untuk para tamu, dan tidak ada yang sadar.'), { bond: 5, pay: -0.4 }),
          ch(tx('Teach it yourself', 'Gantikan dia mengajar'), tx('You read a recipe from your phone and teach the class. The guests follow you, and June washes the bowls.', 'Kamu mengajar sambil membaca resep di HP. Para tamu mem-follow kamu, dan June mencuci mangkuk.'), { bond: 1, costSlots: 1, size: { fans: 1 } }),
        ],
      }, { needs: { bond: 'Close friend' } }),
    ],
  ],
  endings: [
    { id: 'honest', if: 'char:june-garden:truth', bond: 5, history: tx('June told everyone the truth about her bread', 'June jujur ke semua orang soal rotinya'), post: tx('baked this one myself. it\'s flat and a bit burnt and i ate half of it 🍞', 'yang ini beneran aku bikin sendiri. bantat, agak gosong, tapi udah aku makan setengah 🍞') },
    { id: 'clay', if: 'char:june-garden:class', bond: 3, history: tx('June taught people how to make clay bread', 'June mengajari orang membuat roti tanah liat'), post: tx('yes, my bread is clay. now twelve other people have one too 🌼', 'iya, rotiku dari tanah liat. sekarang dua belas orang lain juga punya 🌼') },
    { id: 'secret', bond: 3, history: tx('You helped June keep her clay bread a secret', 'Kamu membantu June merahasiakan roti tanah liatnya'), post: tx('same bread, new flowers 🌼', 'rotinya sama, bunganya baru 🌼') },
  ],
  fallOut: {
    text: tx('i feel sad every time we talk lately. i think i need some time away from you', 'akhir-akhir ini aku sedih tiap habis ngobrol sama kamu. kayaknya aku butuh jaga jarak dulu'),
    replies: [
      say('sorry', tx('I\'m sorry, June', 'Maaf ya, June'), 3, tx('thank you for saying that. i still need a little time', 'makasih udah bilang gitu. aku masih butuh waktu sebentar')),
      say('fine', tx('Okay, if you want', 'Ya udah, terserah kamu'), -1, tx('ok. take care', 'oke. jaga diri ya')),
    ],
  },
  mended: {
    text: tx('hi. i\'m not sad anymore, and i missed talking to you. are we ok? 🌼', 'hai. aku udah nggak sedih lagi, dan aku kangen ngobrol sama kamu. kita baikan ya? 🌼'),
    replies: [
      say('missed', tx('I missed you too', 'Aku juga kangen kamu'), 3, tx('aw. come over soon, ok?', 'aw, aku jadi senang. kapan-kapan main ke rumah ya?')),
      say('ok', tx('Yes, we\'re okay', 'Iya, kita baikan'), 1, tx('good. i\'m happy', 'syukurlah. aku senang')),
    ],
  },
};

const NOVA: CharacterStory = {
  id: 'nova-stream',
  who: 'nova',
  title: tx('Nova\'s Door', 'Pintu Kamar Nova'),
  needs: { bond: 'Acquainted', tier: 'Influencer' },
  parts: [
    [message('nova-stream-rule', tx('we should stream together at my place sometime. one rule though. never point the camera at my door', 'kapan-kapan live bareng di rumah gue yuk. tapi ada satu aturan. jangan pernah arahin kamera ke pintu kamar gue'), [
      say('what', tx('What\'s behind the door?', 'Emang ada apa di pintu?'), 1, tx('my mom, ok? she sits there when i\'m live. don\'t tell my chat', 'mama gue, oke? dia duduk di situ tiap gue live. jangan bilang chat gue'), 'char:nova-stream:asked'),
      say('sure', tx('Okay, I won\'t', 'Oke, nggak akan'), 2, tx('nice. my chat never listens to me', 'sip. chat gue mah nggak pernah nurut')),
      say('weird', tx('That\'s a weird rule', 'Aturannya aneh'), -1, tx('my room, my rules', 'kamar gue, aturan gue')),
    ])],
    [invite('nova-stream-arcade', tx('arcade tomorrow? they have the game i\'m famous for. i want to practice without my chat watching', 'besok ke arcade yuk? di sana ada game yang bikin gue terkenal. gue mau latihan tanpa ditonton chat'), 'arcade', { needs: { bond: 'Friend' } })],
    [
      card('nova', {
        id: 'nova-stream-mom', title: tx('The Famous Match', 'Pertandingan Terkenal Nova'), cast: tx('Nova in her room', 'Nova di kamarnya'), expression: 'Shocked', stage: { place: 'home' },
        story: tx('You\'re live at Nova\'s home. Viewers ask her to play her most famous match again. Nova whispers that her mom won it, not her.', 'Kamu live di rumah Nova. Penonton minta dia memainkan lagi pertandingan terkenalnya. Nova berbisik bahwa dulu yang menang itu mamanya, bukan dia.'),
        choices: [
          ch(tx('Let her mom play', 'Biarkan mamanya main'), tx('Her mom wins again, off camera. The viewers cheer for Nova, but a few start to ask questions.', 'Mamanya menang lagi tanpa terlihat kamera. Penonton memuji Nova, tapi ada beberapa yang mulai curiga.'), { bond: 2, size: { fans: 1 }, change: heat(3, 'Outrage') }),
          ch(tx('Tell Nova to play', 'Suruh Nova yang main'), tx('Nova plays it herself and loses all night. Some viewers leave, but she ends up laughing about it with her mom.', 'Nova main sendiri dan kalah semalaman. Beberapa penonton pergi, tapi akhirnya dia menertawakannya bersama mamanya.'), { bond: 5, size: { fans: -1 }, flag: 'char:nova-stream:herself' }),
          ch(tx('Show her mom', 'Tunjukkan mamanya'), tx('You turn the camera to the door. Some viewers feel cheated, but many love her mom. Nova is angry with you.', 'Kamu mengarahkan kamera ke pintu. Sebagian penonton merasa dibohongi, tapi banyak yang suka mamanya. Nova marah kepadamu.'), { bond: -4, size: { fans: 2 }, change: heat(4, 'Outrage'), flag: 'char:nova-stream:shown' }),
        ],
      }, { needs: { bond: 'Close friend' }, if: 'char:nova-stream:asked' }),
      card('nova', {
        id: 'nova-stream-door', title: tx('You Show Nova\'s Door', 'Pintu Nova Masuk Kamera'), cast: tx('Nova in her room', 'Nova di kamarnya'), expression: 'Shocked', stage: { place: 'home' },
        story: tx('You\'re live at Nova\'s home, and you turn the camera to her door by accident. Her mom is sitting there with a controller, playing for her.', 'Saat live di rumah Nova, kamu tidak sengaja mengarahkan kamera ke pintunya. Mamanya duduk di sana memegang stik game, main menggantikan Nova.'),
        choices: [
          ch(tx('Turn it back', 'Putar lagi kameranya'), tx('A few viewers saw it and start to ask questions. Later, Nova tells you that her mom also won her most famous match.', 'Beberapa penonton melihatnya dan mulai curiga. Setelah itu Nova bercerita bahwa mamanya juga yang memenangkan pertandingan terkenalnya.'), { bond: 3, change: heat(3, 'Outrage') }),
          ch(tx('End the stream', 'Matikan live-nya'), tx('Some viewers are annoyed and leave. Nova says her mom won her famous match too, and now she wants to play it herself.', 'Beberapa penonton kesal dan pergi. Nova mengaku mamanya juga yang memenangkan pertandingan terkenalnya, dan sekarang dia mau memainkannya sendiri.'), { bond: 5, size: { fans: -1 }, flag: 'char:nova-stream:herself' }),
          ch(tx('Say hi to her', 'Sapa mamanya'), tx('Her mom waves and says she won Nova\'s famous match too. Viewers love her, and Nova is angry with you.', 'Mamanya melambai dan bilang pertandingan terkenal Nova juga dia yang menang. Penonton suka, tapi Nova marah kepadamu.'), { bond: -4, size: { fans: 2 }, change: heat(4, 'Outrage'), flag: 'char:nova-stream:shown' }),
        ],
      }, { needs: { bond: 'Close friend' } }),
    ],
  ],
  endings: [
    { id: 'known', if: 'char:nova-stream:shown', bond: 1, history: tx('You showed everyone that Nova\'s mom won the famous match', 'Kamu membuat semua orang tahu mama Nova yang menang'), post: tx('yes my mom is better than me. no she won\'t play with you', 'iya, mama gue lebih jago. nggak, dia nggak mau main sama kalian') },
    { id: 'own', if: 'char:nova-stream:herself', bond: 5, history: tx('Nova played her famous match herself, and lost', 'Nova memainkan pertandingan terkenalnya sendiri, dan kalah'), post: tx('lost that match all night. still my favorite stream', 'kalah terus semalaman. tapi itu live favorit gue') },
    { id: 'secret', bond: 3, history: tx('You kept the secret of Nova\'s famous match', 'Kamu menjaga rahasia pertandingan terkenal Nova'), post: tx('people keep asking who taught me to play. my mom did', 'banyak yang nanya siapa yang ngajarin gue main. mama gue') },
  ],
  fallOut: {
    text: tx('not gonna lie, you\'ve been annoying lately. don\'t text me for a while', 'jujur aja, akhir-akhir ini lo nyebelin. jangan chat gue dulu'),
    replies: [
      say('sorry', tx('You\'re right. I\'m sorry', 'Kamu benar. Maaf ya'), 3, tx('ok. i heard you. give me a few days', 'oke. gue denger. kasih gue beberapa hari')),
      say('same', tx('You\'re annoying too', 'Kamu juga nyebelin'), -2, tx('lol ok. bye', 'wkwk oke. dah')),
    ],
  },
  mended: {
    text: tx('ok i\'m not mad anymore. my mom asked where you went', 'oke, gue udah nggak marah. mama gue nanya lo ke mana aja'),
    replies: [
      say('both', tx('Say hi to your mom', 'Salam buat mamamu ya'), 3, tx('she says hi back. and eat something', 'dia salam balik. katanya jangan lupa makan')),
      say('good', tx('Good, I was worried', 'Syukurlah, aku sempat khawatir'), 1, tx('it\'s fine. we\'re good', 'santai. kita udah aman')),
    ],
  },
};

const RIO: CharacterStory = {
  id: 'rio-mural',
  who: 'rio',
  title: tx('Rio\'s Hidden Wall', 'Tembok Rahasia Rio'),
  needs: { bond: 'Acquainted', tier: 'Rising' },
  parts: [
    [card('rio', {
      id: 'rio-mural-paint', title: tx('A Wall He Never Posts', 'Tembok yang Tidak Pernah Diposting'), cast: tx('Rio with cans of paint', 'Rio membawa kaleng cat'), expression: 'Neutral', stage: { place: 'city-street' },
      story: tx('Rio asks you to help him carry paint to a small back street. He has painted a whole wall there, but he never posts it.', 'Rio minta tolong membawakan cat ke sebuah gang kecil. Satu tembok di sana penuh lukisannya, tapi dia tidak pernah mempostingnya.'),
      choices: [
        ch(tx('Paint with him', 'Ikut melukis'), tx('You paint a dog on a bicycle together until dark. Before he goes, Rio waves at a window across the street.', 'Kalian melukis anjing naik sepeda sampai gelap. Sebelum pulang, Rio melambai ke sebuah jendela di seberang.'), { bond: 5, costSlots: 1 }),
        ch(tx('Drop off the paint', 'Antar catnya saja'), tx('You put the paint down and go. Rio thanks you and starts on a new picture.', 'Kamu menaruh catnya lalu pergi. Rio berterima kasih dan mulai melukis gambar baru.'), { bond: 2 }),
        ch(tx('Post the wall', 'Posting temboknya'), tx('People love the wall and want to visit it. Rio tells you that he wanted to keep it quiet.', 'Banyak yang suka temboknya dan mau datang ke sana. Rio bilang sebenarnya dia tidak mau tempat itu ramai.'), { bond: -3, size: { fans: 1 }, feedPost: tx('found this wall by @rio.creates', 'nemu tembok lukisan @rio.creates'), flag: 'char:rio-mural:posted' }),
      ],
    })],
    [
      message('rio-mural-loud', tx('so many people come to my wall since your post. i paint it for the old man across the street and now he can\'t sleep 😭', 'sejak post lo, tembok gue rame terus. padahal itu gue lukis buat kakek di seberang, dan sekarang dia nggak bisa tidur 😭'), [
        say('sorry', tx('I\'m sorry, I didn\'t know', 'Maaf, aku nggak tahu'), 3, tx('i know. i should\'ve told you. he can\'t go downstairs, so that wall is all he sees', 'iya, salah gue juga nggak bilang. dia nggak bisa turun tangga, jadi cuma tembok itu yang dia lihat')),
        say('quiet', tx('I\'ll tell people to be quiet', 'Aku minta orang-orang jangan berisik'), 2, tx('thank youuu. he goes to bed at 8', 'makasiiih. dia tidur jam 8 soalnya')),
        say('art', tx('But more people see your art', 'Tapi karyamu jadi dilihat orang'), -2, tx('but it\'s not for them. he just wanted to see a dog from his window', 'tapi itu bukan buat mereka. dia cuma pengin lihat gambar anjing dari jendelanya')),
      ], { needs: { bond: 'Friend' }, if: 'char:rio-mural:posted' }),
      message('rio-mural-window', tx('remember my wall in the back street? it\'s for the old man across from it. he can\'t go downstairs anymore so i paint him new stuff', 'inget tembok gue di gang itu? itu buat kakek di seberangnya. dia udah nggak bisa turun tangga, jadi gue lukisin yang baru terus'), [
        say('who', tx('How do you know him?', 'Kamu kenal dia dari mana?'), 2, tx('he caught me drawing on that wall when i was 14. he said do it again but better', 'waktu umur 14 gue ketahuan nyoret tembok itu. kata dia, ulangi, tapi yang bagus')),
        say('sweet', tx('That\'s so sweet', 'Baik banget kamu'), 1, tx('don\'t tell anyone lol', 'jangan bilang siapa-siapa wkwk')),
        say('film', tx('That would be a great video', 'Itu bagus banget buat video'), -1, tx('nooo. this one is just for him', 'jangaaan. yang ini cuma buat dia')),
      ], { needs: { bond: 'Friend' } }),
    ],
    [card('rio', {
      id: 'rio-mural-white', title: tx('The Wall Will Be White', 'Temboknya Akan Dicat Putih'), cast: tx('Rio next to his wall', 'Rio di dekat temboknya'), expression: 'Upset', stage: { place: 'city-street' },
      story: tx('The owner will paint over Rio\'s wall tomorrow. Then the old man across the street, who can\'t go downstairs, will only see white.', 'Besok pemilik tembok akan mengecat ulang tembok Rio. Kakek di seberang yang tidak bisa turun tangga nanti hanya akan melihat tembok putih.'),
      choices: [
        ch(tx('Ask your followers', 'Minta bantuan followers'), tx('Hundreds of people write to the owner, and the wall stays. Now it\'s crowded every day, and the neighbors complain about the noise.', 'Ratusan orang menulis ke pemiliknya, dan temboknya tidak jadi dicat. Sekarang di sana ramai tiap hari, dan para tetangga mengeluh karena berisik.'), { bond: 1, size: { fans: 2 }, change: heat(4, 'Outrage'), feedPost: tx('please help us save this wall by @rio.creates', 'bantu selamatkan tembok @rio.creates ini ya'), flag: 'char:rio-mural:crowd' }),
        ch(tx('Pay the owner', 'Bayar pemiliknya'), tx('The owner takes your money and leaves the wall alone. Rio can\'t believe you did that.', 'Pemiliknya menerima uangmu dan membiarkan tembok itu. Rio tidak menyangka kamu mau melakukannya.'), { bond: 5, pay: -0.8, flag: 'char:rio-mural:paid' }),
        ch(tx('Paint his kitchen', 'Lukis dapur si kakek'), tx('You and Rio paint the old man\'s kitchen all night, and you\'re very tired. In the morning, the wall outside is white.', 'Kamu dan Rio melukis dapur kakek itu semalaman sampai kelelahan. Paginya, tembok di luar sudah putih.'), { bond: 5, costSlots: 1, change: heat(3, 'Burnout') }),
      ],
    }, { needs: { bond: 'Friend' } })],
  ],
  endings: [
    { id: 'famous', if: 'char:rio-mural:crowd', bond: 2, history: tx('You saved Rio\'s wall, but now it\'s always crowded', 'Kamu menyelamatkan tembok Rio, tapi sekarang selalu ramai'), post: tx('my wall is famous now lol. pls be quiet there, someone is sleeping', 'tembok gue terkenal sekarang wkwk. jangan berisik di sana ya, ada yang tidur') },
    { id: 'quiet', if: 'char:rio-mural:paid', bond: 5, history: tx('You paid to keep Rio\'s wall for one old man', 'Kamu membayar supaya tembok Rio tetap ada untuk si kakek'), post: tx('painted something new today. not telling you where', 'hari ini gue ngelukis yang baru. tempatnya rahasia') },
    { id: 'kitchen', bond: 5, history: tx('You and Rio painted an old man\'s kitchen all night', 'Kamu dan Rio melukis dapur seorang kakek semalaman'), post: tx('they painted my wall white. it\'s ok, i found a better one', 'tembok gue dicat putih. nggak apa-apa, gue udah nemu yang lebih bagus') },
  ],
  fallOut: {
    text: tx('ok i can\'t even joke about it. you were mean to me. leave me alone for a bit', 'gue nggak bisa bercanda soal ini. lo jahat sama gue. jangan chat gue dulu ya'),
    replies: [
      say('sorry', tx('I went too far. Sorry', 'Aku kelewatan. Maaf ya'), 3, tx('yeah you did. thanks for saying it', 'iya, emang. makasih udah ngaku')),
      say('joke', tx('You\'re too sensitive', 'Kamu terlalu baper'), -2, tx('wow ok', 'wow oke')),
    ],
  },
  mended: {
    text: tx('hi it\'s boring without you. can we be friends again??', 'hai, sepi nih nggak ada lo. temenan lagi yuk??'),
    replies: [
      say('yes', tx('Yes!! I missed you', 'Mau!! Aku kangen'), 3, tx('yesss. ok i have so much to tell you', 'yesss. oke, gue banyak cerita nih')),
      say('fine', tx('Okay, but be nice', 'Oke, tapi baik-baik ya'), 1, tx('deal. you too', 'deal. lo juga ya')),
    ],
  },
};

const LENA: CharacterStory = {
  id: 'lena-race',
  who: 'lena',
  title: tx('Lena Never Skips', 'Lena Tidak Pernah Libur'),
  needs: { bond: 'Acquainted' },
  parts: [
    [message('lena-race-film', tx('hii!! could you film my next workout? i hurt my ankle so i can\'t run back and forth to the camera haha', 'haii!! bisa rekamin olahragaku nggak? pergelangan kakiku sakit, jadi susah bolak-balik ke kamera haha'), [
      say('sure', tx('Sure, I\'ll film you', 'Boleh, aku rekamin'), 2, tx('yay!! it\'s at 5am, i\'ll text you which day!!', 'asyik!! jam 5 pagi ya, harinya nanti aku kabarin!!')),
      say('rest', tx('Shouldn\'t you rest?', 'Bukannya harus istirahat?'), 1, tx('haha no no, i never skip!! it\'s just a small pain', 'haha nggak dong, aku nggak pernah libur!! cuma sakit dikit kok'), 'char:lena-race:rest'),
      say('early', tx('Only if it\'s not early', 'Asal jangan pagi-pagi ya'), 0, tx('it\'s at 5am!! you\'ll love it', 'jam 5 pagi!! pasti kamu suka')),
    ])],
    [
      card('lena', {
        id: 'lena-race-told', title: tx('Lena Didn\'t Rest', 'Lena Tidak Istirahat'), cast: tx('Lena with a bandage on her ankle', 'Lena dengan pergelangan kaki diperban'), expression: 'Shocked', stage: { place: 'gym' },
        story: tx('You told Lena to rest, but she asks you to the gym at 5 a.m. Her ankle still hurts, so she wants you to film only her arms.', 'Kamu sudah menyuruh Lena istirahat, tapi dia mengajakmu ke gym jam 5 pagi. Kakinya masih sakit, jadi dia minta direkam tangannya saja.'),
        choices: [
          ch(tx('Film her arms', 'Rekam tangannya'), tx('The video looks great, and Lena tags you in it. Nobody can see that she\'s in pain.', 'Videonya bagus, dan Lena menandai akunmu. Tidak ada yang tahu dia kesakitan.'), { bond: 2, size: { fans: 1 } }),
          ch(tx('Work out for her', 'Gantikan dia olahraga'), tx('You do the whole workout while Lena cheers from a chair. Her viewers like you, but you\'re exhausted.', 'Kamu olahraga sampai selesai sementara Lena menyemangati dari kursi. Penontonnya suka kamu, tapi kamu kelelahan.'), { bond: 4, size: { fans: 1 }, change: heat(5, 'Burnout') }),
          ch(tx('Ask why she came', 'Tanya kenapa dia datang'), tx('You sit and talk for a long time. Lena says she once spent a whole winter in bed, and she doesn\'t want that again.', 'Kalian duduk dan mengobrol lama. Lena bercerita dulu dia pernah berbulan-bulan di kasur saja, dan tidak mau itu terulang.'), { bond: 5, costSlots: 1, flag: 'char:lena-race:talked' }),
        ],
      }, { needs: { bond: 'Friend' }, if: 'char:lena-race:rest' }),
      card('lena', {
        id: 'lena-race-arms', title: tx('Film Only Her Arms', 'Rekam Tangannya Saja'), cast: tx('Lena with a bandage on her ankle', 'Lena dengan pergelangan kaki diperban'), expression: 'Shocked', stage: { place: 'gym' },
        story: tx('You meet Lena at the gym at 5 a.m. to film her workout. Her ankle still hurts, so she asks you to film only her arms.', 'Jam 5 pagi, kamu datang ke gym untuk merekam Lena olahraga. Kakinya masih sakit, jadi dia minta direkam tangannya saja.'),
        choices: [
          ch(tx('Film her arms', 'Rekam tangannya'), tx('The video looks great, and Lena tags you in it. Nobody can see that she\'s in pain.', 'Videonya bagus, dan Lena menandai akunmu. Tidak ada yang tahu dia kesakitan.'), { bond: 2, size: { fans: 1 } }),
          ch(tx('Work out for her', 'Gantikan dia olahraga'), tx('You do the whole workout while Lena cheers from a chair. Her viewers like you, but you\'re exhausted.', 'Kamu olahraga sampai selesai sementara Lena menyemangati dari kursi. Penontonnya suka kamu, tapi kamu kelelahan.'), { bond: 4, size: { fans: 1 }, change: heat(5, 'Burnout') }),
          ch(tx('Ask her to stop', 'Minta dia berhenti'), tx('Lena stops, and you talk for a long time. She once spent a whole winter in bed, and she doesn\'t want that again.', 'Lena berhenti, dan kalian mengobrol lama. Dulu dia pernah berbulan-bulan di kasur saja, dan dia tidak mau itu terulang.'), { bond: 5, costSlots: 1, flag: 'char:lena-race:talked' }),
        ],
      }, { needs: { bond: 'Friend' } }),
    ],
    [
      message('lena-race-week', tx('the doctor says no workouts for a week, because of my ankle. remember that winter i told you about? i\'m a bit scared', 'kata dokter aku nggak boleh olahraga seminggu, gara-gara kakiku. inget kan ceritaku, dulu aku pernah di kasur terus? aku agak takut'), [
        say('come', tx('I\'ll come over in the mornings', 'Tiap pagi aku ke rumahmu'), 3, tx('really?? ok 😭 i\'ll be up at 5. i\'ll make pancakes!!', 'beneran?? oke 😭 jam 5 aku udah bangun. aku bikinin pancake!!'), 'char:lena-race:come'),
        say('videos', tx('Make a different video every day', 'Bikin video lain aja tiap hari'), 1, tx('like me trying to cook?? ok!! then i still don\'t miss a day!!', 'kayak aku belajar masak?? oke!! berarti aku tetap nggak libur!!'), 'char:lena-race:videos'),
        say('okay', tx('It\'s only a week. You\'ll be okay', 'Cuma seminggu kok. Kamu pasti bisa'), 2, tx('ok. only a week. i can do a week!!', 'oke. cuma seminggu. aku pasti bisa!!')),
      ], { needs: { bond: 'Friend' }, if: 'char:lena-race:talked' }),
      message('lena-race-winter', tx('the doctor says no workouts for a week, because of my ankle. i\'m a bit scared. i once spent a whole winter in bed', 'kata dokter aku nggak boleh olahraga seminggu, gara-gara kakiku. aku agak takut. dulu aku pernah berbulan-bulan di kasur terus'), [
        say('come', tx('I\'ll come over in the mornings', 'Tiap pagi aku ke rumahmu'), 3, tx('really?? ok 😭 i\'ll be up at 5. i\'ll make pancakes!!', 'beneran?? oke 😭 jam 5 aku udah bangun. aku bikinin pancake!!'), 'char:lena-race:come'),
        say('videos', tx('Make a different video every day', 'Bikin video lain aja tiap hari'), 1, tx('like me trying to cook?? ok!! then i still don\'t miss a day!!', 'kayak aku belajar masak?? oke!! berarti aku tetap nggak libur!!'), 'char:lena-race:videos'),
        say('thanks', tx('Thank you for telling me', 'Makasih udah cerita ke aku'), 2, tx('i never tell people that. ok. i\'ll try the week off', 'aku nggak pernah cerita ini ke orang. oke. aku coba libur seminggu')),
      ], { needs: { bond: 'Friend' } }),
    ],
  ],
  endings: [
    { id: 'pancakes', if: 'char:lena-race:come', bond: 5, history: tx('You had breakfast with Lena while her ankle got better', 'Kamu menemani Lena sarapan sampai kakinya membaik'), post: tx('no workout today!! just pancakes at 5am with a friend 🥞', 'hari ini nggak olahraga!! cuma makan pancake jam 5 pagi sama teman 🥞') },
    { id: 'streak', if: 'char:lena-race:videos', bond: 2, history: tx('Lena made cooking videos while her ankle got better', 'Lena membuat video masak sampai kakinya membaik'), post: tx('no workouts this week so i\'m learning to cook!! today\'s eggs were terrible!!', 'minggu ini nggak olahraga, jadi aku belajar masak!! telur hari ini gagal total!!') },
    { id: 'skipped', bond: 3, history: tx('Lena took a day off for the first time in years', 'Lena libur olahraga untuk pertama kalinya setelah bertahun-tahun'), post: tx('i took yesterday off. first time in years!! i slept until 9 and it was so nice', 'kemarin aku libur. pertama kalinya setelah bertahun-tahun!! aku tidur sampai jam 9 dan enak banget') },
  ],
  fallOut: {
    text: tx('hey. i always try to be happy around you but it\'s hard lately. i need a break from us', 'hei. aku selalu berusaha ceria di depan kamu, tapi akhir-akhir ini susah. kita jaga jarak dulu ya'),
    replies: [
      say('sorry', tx('I\'m sorry I hurt you', 'Maaf aku udah nyakitin kamu'), 3, tx('thank you. that helps. talk soon, ok?', 'makasih. aku jadi lebih lega. nanti ngobrol lagi ya?')),
      say('ok', tx('Okay, your choice', 'Oke, terserah kamu'), -1, tx('ok. bye for now', 'oke. dah dulu ya')),
    ],
  },
  mended: {
    text: tx('ok i can\'t stay mad!! i miss you!! friends again??', 'aku nggak bisa marah lama-lama!! aku kangen!! kita temenan lagi ya??'),
    replies: [
      say('yes', tx('Friends again!!', 'Temenan lagi!!'), 3, tx('YAY!! best news today!!', 'ASYIK!! kabar terbaik hari ini!!')),
      say('time', tx('Yes, but slowly', 'Iya, tapi pelan-pelan ya'), 1, tx('slow is good too!! i\'m learning that', 'pelan-pelan juga bagus!! aku lagi belajar')),
    ],
  },
};

const WREN: CharacterStory = {
  id: 'wren-trains',
  who: 'wren',
  title: tx('Wren\'s Train Tickets', 'Tiket Kereta Wren'),
  needs: { bond: 'Acquainted' },
  parts: [
    [card('wren', {
      id: 'wren-trains-tickets', title: tx('No Photo of Low Pines', 'Tidak Ada Foto Low Pines'), cast: tx('Wren with old train tickets', 'Wren membawa tiket kereta lama'), expression: 'Neutral', stage: { place: 'cafe' },
      story: tx('You and Wren are making a post about small towns. All her train tickets end in a town called Low Pines, but she has no photo of it.', 'Kamu dan Wren membuat post tentang kota kecil. Semua tiket keretanya berakhir di kota bernama Low Pines, tapi dia tidak punya fotonya.'),
      choices: [
        ch(tx('Ask about the town', 'Tanya soal kota itu'), tx('Wren puts the tickets away and forgets about the post. She says she\'ll take you there one day.', 'Wren menyimpan tiketnya, dan post kalian tidak jadi. Katanya, suatu hari dia akan mengajakmu ke sana.'), { bond: 4, flag: 'char:wren-trains:asked' }),
        ch(tx('Finish the post', 'Selesaikan post-nya'), tx('You post five other towns. Many people save it for their next trip, and Wren thanks you.', 'Kalian memposting lima kota lain. Banyak yang menyimpannya untuk liburan, dan Wren berterima kasih.'), { bond: 2, size: { fans: 1 }, feedPost: tx('five small towns you can visit by train, with @wren.wanders', 'lima kota kecil yang bisa didatangi naik kereta, bareng @wren.wanders') }),
      ],
    })],
    [
      card('wren', {
        id: 'wren-trains-promise', title: tx('The Voice in Low Pines', 'Suara di Low Pines'), cast: tx('Wren with headphones in her hand', 'Wren memegang headphone'), expression: 'Neutral', stage: { place: 'waterfront' },
        story: tx('Wren takes you to Low Pines, as she promised. By the sea, you hear a man announcing the trains. It\'s her dad, and she only comes to listen.', 'Wren menepati janjinya dan mengajakmu ke Low Pines. Dari tepi laut terdengar suara petugas stasiun. Itu ayahnya, dan Wren datang hanya untuk mendengarkan.'),
        choices: [
          ch(tx('Listen with her', 'Ikut mendengarkan'), tx('You sit by the sea until the last train. Wren says they argued when she moved away, and haven\'t talked for three years.', 'Kalian duduk di tepi laut sampai kereta terakhir. Wren bercerita mereka bertengkar saat dia pindah, dan sudah tiga tahun tidak bicara.'), { bond: 5, costSlots: 1 }),
          ch(tx('Talk to her dad', 'Temui ayahnya'), tx('You go alone. He hasn\'t seen Wren for three years and asks if she\'s eating well. She\'s quiet on the way home.', 'Kamu ke stasiun sendirian. Sudah tiga tahun ayahnya tidak bertemu Wren, dan dia bertanya apakah Wren makan teratur. Di jalan pulang, Wren tidak banyak bicara.'), { bond: 1, flag: 'char:wren-trains:met' }),
          ch(tx('Film the sea', 'Rekam lautnya'), tx('Your video of the sea has her dad\'s voice in it. People find it relaxing, but Wren is upset that you posted it.', 'Kamu memposting video laut dengan suara ayahnya. Banyak yang suka, tapi Wren sedih karena kamu membagikannya.'), { bond: -3, size: { fans: 1 }, feedPost: tx('so quiet here. you can hear the trains', 'tenang banget di sini. suara keretanya sampai kedengaran') }),
        ],
      }, { needs: { bond: 'Friend' }, if: 'char:wren-trains:asked' }),
      card('wren', {
        id: 'wren-trains-voice', title: tx('The Voice in Low Pines', 'Suara di Low Pines'), cast: tx('Wren with headphones in her hand', 'Wren memegang headphone'), expression: 'Neutral', stage: { place: 'waterfront' },
        story: tx('You and Wren take the train to Low Pines, a town by the sea. The man announcing the trains is her dad, but she doesn\'t visit him.', 'Kamu dan Wren naik kereta ke Low Pines, kota kecil di tepi laut. Suara petugas di stasiunnya adalah suara ayahnya, tapi Wren tidak mau menemuinya.'),
        choices: [
          ch(tx('Listen with her', 'Ikut mendengarkan'), tx('You sit by the sea until the last train. Wren says they argued when she moved away, and haven\'t talked for three years.', 'Kalian duduk di tepi laut sampai kereta terakhir. Wren bercerita mereka bertengkar saat dia pindah, dan sudah tiga tahun tidak bicara.'), { bond: 5, costSlots: 1 }),
          ch(tx('Talk to her dad', 'Temui ayahnya'), tx('You go alone. He hasn\'t seen Wren for three years and asks if she\'s eating well. She\'s quiet on the way home.', 'Kamu ke stasiun sendirian. Sudah tiga tahun ayahnya tidak bertemu Wren, dan dia bertanya apakah Wren makan teratur. Di jalan pulang, Wren tidak banyak bicara.'), { bond: 1, flag: 'char:wren-trains:met' }),
          ch(tx('Film the sea', 'Rekam lautnya'), tx('Your video of the sea has her dad\'s voice in it. People find it relaxing, but Wren is upset that you posted it.', 'Kamu memposting video laut dengan suara ayahnya. Banyak yang suka, tapi Wren sedih karena kamu membagikannya.'), { bond: -3, size: { fans: 1 }, feedPost: tx('so quiet here. you can hear the trains', 'tenang banget di sini. suara keretanya sampai kedengaran') }),
        ],
      }, { needs: { bond: 'Friend' } }),
    ],
    [
      message('wren-trains-wrote', tx('my dad wrote to me after you talked to him. he stops working at the station soon, and he wants me to come before that', 'ayahku kirim surat setelah kamu ngobrol sama dia. sebentar lagi dia berhenti kerja di stasiun, dan dia mau aku datang sebelum itu'), [
        say('go', tx('Let\'s go together', 'Kita ke sana bareng, yuk'), 3, tx('ok. he\'ll ask if you\'ve eaten. please say yes', 'oke. nanti dia nanya kamu udah makan belum. bilang udah ya'), 'char:wren-trains:go'),
        say('letter', tx('Maybe write back first', 'Mungkin balas suratnya dulu'), 2, tx('yes. i can say more in a letter', 'iya. aku lebih bisa cerita lewat surat'), 'char:wren-trains:write'),
        say('free', tx('You don\'t have to go', 'Kamu nggak harus datang'), 1, tx('thank you. maybe i\'ll just listen one more time', 'makasih. mungkin aku dengerin sekali lagi aja')),
      ], { needs: { bond: 'Close friend' }, if: 'char:wren-trains:met' }),
      message('wren-trains-last', tx('my dad stops working at the station in low pines soon. we haven\'t talked in three years. should i go and see him this time?', 'sebentar lagi ayahku berhenti kerja di stasiun low pines. udah tiga tahun kami nggak ngobrol. kali ini aku temuin dia nggak ya?'), [
        say('go', tx('Yes, and I\'ll come with you', 'Temuin aja, aku temenin'), 3, tx('ok. can we walk slowly?', 'oke. tapi jalannya pelan-pelan ya?'), 'char:wren-trains:go'),
        say('letter', tx('Maybe write to him first', 'Mungkin kirim surat dulu'), 2, tx('that feels easier. i\'ll start tonight', 'itu lebih gampang buat aku. nanti malam aku mulai nulis'), 'char:wren-trains:write'),
        say('free', tx('Only if you want to', 'Kalau kamu mau aja'), 1, tx('thank you. maybe i\'ll just listen one more time', 'makasih. mungkin aku dengerin sekali lagi aja')),
      ], { needs: { bond: 'Close friend' } }),
    ],
  ],
  endings: [
    { id: 'tea', if: 'char:wren-trains:go', bond: 5, history: tx('You and Wren had tea with her dad in Low Pines', 'Kamu dan Wren minum teh bersama ayahnya di Low Pines'), post: tx('finally took a photo of low pines. the man waving is my dad', 'akhirnya punya foto low pines. yang melambaikan tangan itu ayahku') },
    { id: 'letter', if: 'char:wren-trains:write', bond: 4, history: tx('Wren sent her dad a letter after three quiet years', 'Wren mengirim surat ke ayahnya setelah tiga tahun diam'), post: tx('mailed a long letter today. now i wait', 'hari ini kirim surat yang panjang. sekarang tinggal nunggu') },
    { id: 'listened', bond: 2, history: tx('Wren listened to her dad at the station one more time', 'Wren mendengarkan suara ayahnya di stasiun sekali lagi'), post: tx('took the train to hear a voice i like. then i went home', 'naik kereta buat dengerin suara yang aku suka. habis itu pulang') },
  ],
  fallOut: {
    text: tx('i don\'t feel good around you right now. i\'m going to travel alone for a while', 'aku lagi nggak nyaman sama kamu. aku mau jalan sendiri dulu'),
    replies: [
      say('sorry', tx('I\'m sorry. Travel safe', 'Maaf ya. Hati-hati di jalan'), 3, tx('thank you. i\'ll think about it on the train', 'makasih. nanti aku pikirin di kereta')),
      say('fine', tx('Fine, go then', 'Ya udah, pergi aja'), -2, tx('ok', 'oke')),
    ],
  },
  mended: {
    text: tx('hi. i saw a town you\'d like and wanted to tell you. can we talk again?', 'hai. aku nemu kota yang kayaknya kamu suka, jadi pengin cerita. kita ngobrol lagi yuk?'),
    replies: [
      say('tell', tx('Yes, tell me about it', 'Yuk, ceritain dong'), 3, tx('it has one street and a very old bridge. i\'ll send photos', 'jalannya cuma satu, dan ada jembatan tua. nanti aku kirim fotonya')),
      say('ok', tx('Sure, we can talk', 'Boleh, kita ngobrol lagi'), 1, tx('ok. i\'m glad', 'oke. aku senang')),
    ],
  },
};

export const CREATOR_STORIES: CharacterStory[] = [JUNE, NOVA, RIO, LENA, WREN];
