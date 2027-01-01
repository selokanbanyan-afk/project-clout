// ─────────────────────────────────────────────────────────────
// CHARACTER STORIES: YIN AND YANG (ADR-119). Cards only: the twins never write, and never post.
//
//   twins-van   Who the twins are and what the Van is for, one clue per part, from Micro to Icon:
//               1 an old photo · 2 boxes with names · 3 what is inside one · 4 the boxes with names are free ·
//               5 one box has the twins' own names · 6 your box: open it, or ask one question
//
// Part 1 sets how the player deals with them (trust Yang, deal with Yin, or look into it alone); parts 3 and 5 read it.
// STILL OPEN ON PURPOSE: who writes the names, who gave the twins the Van, and what is in the twins' own box.
// True on every path: somebody gave them the Van and promised to come back; the twins' box was already in it;
// a new name appears when somebody gives up something they love; nobody knows who writes the names.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ─────────────────────────────────────────────────────────────
import { tx } from '../../text/language';
import { card, ch, heat, type CharacterStory } from './kit';

const TRUST_YANG = 'char:twins-van:trust-yang';
const DEAL_WITH_YIN = 'char:twins-van:deal-with-yin';
const home = { place: 'home' };

export const TWIN_STORIES: CharacterStory[] = [
  {
    id: 'twins-van', who: 'twins', free: true, gap: 30, title: tx('The Secret of the Van', 'Rahasia Van'),
    parts: [
      // 1 · The twins are in a photo that is 80 years old.
      [
        card('twins', {
          id: 'twins-van-photo', title: tx('An Old Photo', 'Foto Lama'), cast: tx('Yin and Yang on your floor, with an old photo', 'Yin dan Yang duduk di lantai rumahmu, dengan foto lama'), expression: 'Shocked', stage: home,
          story: tx('Yin and Yang come to sell you a box. An 80-year-old photo falls out: Stella Marlow, a movie star, with the twins. They look the same today.', 'Yin dan Yang datang untuk menjual kotak. Dari kotaknya jatuh foto berumur 80 tahun: bintang film Stella Marlow bersama si kembar, yang wajahnya sama seperti sekarang.'),
          choices: [
            ch(tx('Give it to Yang', 'Berikan ke Yang'), tx('Yang thanks you and shares a cookie with you. At the door, Yin says: "You\'ll be back. They always come back."', 'Yang berterima kasih dan berbagi kue denganmu. Di pintu, Yin berkata: "Kamu pasti kembali. Semua orang selalu kembali."'), { change: { heat: -4 }, flag: TRUST_YANG }),
            ch(tx('Sell it to Yin', 'Jual ke Yin'), tx('Yin pays you for the photo right away. At the door, he says: "You\'ll be back. They always come back."', 'Yin langsung membayar foto itu. Di pintu, dia berkata: "Kamu pasti kembali. Semua orang selalu kembali."'), { pay: 0.4, flag: DEAL_WITH_YIN }),
            ch(tx('Post a copy', 'Posting salinannya'), tx('Your post brings new fans, but nobody can explain the photo. Yin only says: "You\'ll be back. They always come back."', 'Post-mu membawa fans baru, tapi tidak ada yang bisa menjelaskan foto itu. Yin hanya berkata: "Kamu pasti kembali. Semua orang selalu kembali."'), { size: { fans: 1 }, change: heat(3, 'Obsession'), feedPost: tx('this photo is 80 years old. does anyone know more about it?', 'foto ini umurnya 80 tahun. ada yang tau ceritanya nggak?') }),
          ],
        }, { needs: { tier: 'Micro' } }),
      ],
      // 2 · Some boxes have names on them.
      [
        card('twins', {
          id: 'twins-van-names', title: tx('A Box With Your Name', 'Kotak dengan Namamu'), cast: tx('Yin and Yang on your floor, with a few boxes', 'Yin dan Yang duduk di lantai rumahmu, dengan beberapa kotak'), expression: 'Shocked', stage: home,
          story: tx('Yin and Yang are at your home, because their Van is being fixed. They brought boxes with names on them, and one name is yours.', 'Yin dan Yang ada di rumahmu karena Van mereka sedang diperbaiki. Mereka membawa kotak-kotak yang ada namanya, dan salah satunya namamu.'),
          choices: [
            ch(tx('Try to buy it', 'Coba beli kotaknya'), tx('Yin says this box isn\'t for sale. He pays you to stop asking about it.', 'Kata Yin, kotak ini tidak dijual. Dia memberimu uang supaya kamu berhenti bertanya.'), { pay: 0.4 }),
            ch(tx('Help Yang clean them', 'Bantu Yang membersihkannya'), tx('You spend a quiet morning with Yang. Your box is very light, and he says you can\'t open it yet.', 'Kamu melewati pagi yang tenang bersama Yang. Kotakmu ringan sekali, dan katanya belum boleh dibuka.'), { costSlots: 1, change: { heat: -8 } }),
            ch(tx('Film the boxes', 'Rekam kotak-kotaknya'), tx('Yin covers the other names first. Your fans keep asking what is in your box, but the twins won\'t say.', 'Yin menutupi nama-nama lain dulu. Fans-mu terus bertanya apa isi kotakmu, tapi si kembar tidak mau bilang.'), { size: { fans: 1 }, change: heat(3, 'Obsession'), feedPost: tx('there\'s a box with my name on it and they won\'t let me open it', 'ada kotak yang ada namaku tapi aku nggak boleh buka') }),
          ],
        }, { needs: { tier: 'Rising' } }),
      ],
      // 3 · A box holds something its owner gave up.
      [
        card('twins', {
          id: 'twins-van-guitar-yang', title: tx('Yang Opens a Box', 'Yang Membuka Kotak'), cast: tx('Yin and Yang on your floor, with an open box', 'Yin dan Yang duduk di lantai rumahmu, dengan kotak yang terbuka'), expression: 'Delighted', stage: home,
          story: tx('Yang trusts you and shows you a box. The name on it is Stella Marlow, the star in the old photo. Inside is the guitar she gave up.', 'Yang percaya padamu dan menunjukkan sebuah kotak. Di kotak itu ada nama Stella Marlow, bintang film di foto lama itu. Isinya gitar yang dulu dia tinggalkan.'),
          choices: [
            ch(tx('Play the guitar', 'Mainkan gitarnya'), tx('You play for a while. Yang says Stella loved music, but she stopped when she became a movie star.', 'Kamu bermain sebentar. Kata Yang, Stella suka musik, tapi berhenti saat menjadi bintang film.'), { costSlots: 1, change: { heat: -8 } }),
            ch(tx('Just ask about Stella', 'Tanya soal Stella saja'), tx('Yang says Stella loved music, but she stopped when she became a movie star. Then you start your day.', 'Kata Yang, Stella suka musik, tapi berhenti saat menjadi bintang film. Setelah itu kamu memulai harimu.'), { change: { heat: -3 } }),
            ch(tx('Post the guitar', 'Posting gitarnya'), tx('Stella\'s old fans are happy to see it. Yang wanted to keep it secret, but he forgives you.', 'Fans lama Stella senang melihatnya. Yang sebenarnya ingin merahasiakannya, tapi dia memaafkanmu.'), { size: { fans: 1 }, change: heat(4, 'Obsession'), feedPost: tx('this guitar belonged to stella marlow!!', 'ini gitar punya stella marlow!!') }),
          ],
        }, { needs: { tier: 'Rising' }, if: TRUST_YANG }),
        card('twins', {
          id: 'twins-van-guitar-yin', title: tx('Yin Has an Offer', 'Yin Punya Tawaran'), cast: tx('Yin and Yang on your floor, with a closed box', 'Yin dan Yang duduk di lantai rumahmu, dengan kotak tertutup'), expression: 'Smug', stage: home,
          story: tx('Yin likes doing business with you. For a price, he will open the box of Stella Marlow, the star in the old photo.', 'Yin suka berbisnis denganmu. Kalau dibayar, dia mau membuka kotak Stella Marlow, bintang film di foto lama itu.'),
          choices: [
            ch(tx('Pay Yin', 'Bayar Yin'), tx('Inside is the guitar Stella gave up to be a movie star. Yin lets you play it, and you feel calm.', 'Isinya gitar yang Stella tinggalkan demi menjadi bintang film. Yin membolehkanmu memainkannya, dan kamu merasa tenang.'), { pay: -0.4, change: { heat: -8 } }),
            ch(tx('Work for him instead', 'Bekerja untuknya saja'), tx('You carry boxes, and Yin even pays you. Then he shows you the guitar Stella gave up to be a movie star.', 'Kamu mengangkat kotak, dan Yin malah membayarmu. Lalu dia menunjukkan gitar yang Stella tinggalkan demi menjadi bintang film.'), { costSlots: 1, pay: 0.5 }),
            ch(tx('Refuse to pay', 'Tolak bayar'), tx('Yin walks away, so Yang opens it for you. Inside is the guitar Stella gave up to be a movie star.', 'Yin pergi, jadi Yang yang membukanya. Isinya gitar yang Stella tinggalkan demi menjadi bintang film.'), {}),
          ],
        }, { needs: { tier: 'Rising' }, if: DEAL_WITH_YIN }),
        card('twins', {
          id: 'twins-van-guitar', title: tx('You Found Something', 'Kamu Menemukan Sesuatu'), cast: tx('Yin and Yang on your floor, with an open box', 'Yin dan Yang duduk di lantai rumahmu, dengan kotak yang terbuka'), expression: 'Shocked', stage: home,
          story: tx('You read that Stella Marlow, the star in the old photo, once made music. Now the twins bring a box with her name. Inside is a guitar.', 'Kamu membaca bahwa Stella Marlow, bintang film di foto lama itu, dulu bermusik. Sekarang si kembar membawa kotak dengan nama Stella. Isinya gitar.'),
          choices: [
            ch(tx('Tell them your idea', 'Sampaikan dugaanmu'), tx('You say Stella gave up music to be a movie star. You\'re right, and Yin pays you to keep it quiet.', 'Kamu bilang Stella meninggalkan musik demi menjadi bintang film. Kamu benar, dan Yin membayarmu supaya diam.'), { pay: 0.4 }),
            ch(tx('Play the guitar', 'Mainkan gitarnya'), tx('You play for a while. Yang says Stella gave up music when she became a movie star.', 'Kamu bermain sebentar. Kata Yang, Stella meninggalkan musik saat menjadi bintang film.'), { costSlots: 1, change: { heat: -8 } }),
            ch(tx('Post what you know', 'Posting yang kamu tahu'), tx('You write that Stella gave up music to be a movie star. Her old fans share it and send you many questions.', 'Kamu menulis bahwa Stella meninggalkan musik demi menjadi bintang film. Fans lamanya membagikannya dan mengirimimu banyak pertanyaan.'), { size: { fans: 1 }, change: heat(4, 'Obsession'), feedPost: tx('so stella marlow used to make music and nobody talks about it', 'ternyata stella marlow dulu main musik loh, kok nggak ada yang bahas') }),
          ],
        }, { needs: { tier: 'Rising' } }),
      ],
      // 4 · The boxes with names are kept for their owners, and cost nothing.
      [
        card('twins', {
          id: 'twins-van-empty', title: tx('The Empty Box', 'Kotak yang Kosong'), cast: tx('Yin and Yang on your floor, with an empty box', 'Yin dan Yang duduk di lantai rumahmu, dengan kotak kosong'), expression: 'Happy', stage: home,
          story: tx('Yin and Yang show you Stella Marlow\'s box, and it\'s empty. The movie star\'s granddaughter came for the guitar, and Yin gave it back for free.', 'Yin dan Yang menunjukkan kotak Stella Marlow, dan isinya kosong. Cucu bintang film itu datang mengambil gitarnya, dan Yin memberikannya gratis.'),
          choices: [
            ch(tx('Ask Yin why', 'Tanya alasannya ke Yin'), tx('Yin says boxes with names are never for sale. He pays you not to tell anyone that he gave something away.', 'Kata Yin, kotak yang ada namanya tidak pernah dijual. Dia membayarmu supaya tidak ada yang tahu dia memberi sesuatu gratis.'), { pay: 0.4 }),
            ch(tx('Listen to Yang', 'Dengarkan cerita Yang'), tx('You sit with Yang for a while. He says they keep what people gave up, until somebody wants it back.', 'Kamu duduk bersama Yang. Katanya, mereka menyimpan apa yang orang tinggalkan, sampai ada yang ingin mengambilnya kembali.'), { costSlots: 1, change: { heat: -8 } }),
            ch(tx('Share the granddaughter\'s song', 'Bagikan lagu cucunya'), tx('She plays Stella\'s guitar on Flaunt. You share her song, and some of her listeners follow you too.', 'Dia memainkan gitar Stella di Flaunt. Kamu membagikan lagunya, dan sebagian pendengarnya mulai mengikutimu juga.'), { size: { fans: 1 }, feedPost: tx('she\'s playing her grandma\'s guitar 🥹 please listen', 'dia main gitar neneknya 🥹 dengerin deh') }),
          ],
        }, { needs: { tier: 'Influencer' } }),
      ],
      // 5 · One box has the twins' own names, and they didn't write them.
      [
        card('twins', {
          id: 'twins-van-own-yang', title: tx('Yang Tells You a Secret', 'Yang Menceritakan Rahasia'), cast: tx('Yin and Yang on your floor, with a very old box', 'Yin dan Yang duduk di lantai rumahmu, dengan kotak yang sangat tua'), expression: 'Shocked', stage: home,
          story: tx('The Van keeps things that people gave up. Yang trusts you, so he shows you one more box. It says "Yin and Yang", and they didn\'t write it.', 'Van menyimpan barang yang orang tinggalkan. Yang percaya padamu, jadi dia menunjukkan satu kotak lagi. Tulisannya "Yin dan Yang", dan bukan mereka yang menulisnya.'),
          choices: [
            ch(tx('Keep his secret', 'Jaga rahasianya'), tx('You promise to tell nobody. Yang says the box was already in the Van on their first night.', 'Kamu berjanji tidak akan bercerita. Kata Yang, kotak itu sudah ada di Van sejak malam pertama mereka.'), { change: { heat: -3 } }),
            ch(tx('Spend time with them', 'Temani mereka'), tx('The twins have never opened it, because they aren\'t ready. You stay with them, and all three of you feel better.', 'Si kembar belum pernah membukanya, karena mereka belum siap. Kamu menemani mereka, dan kalian bertiga merasa lebih tenang.'), { costSlots: 1, change: { heat: -8 } }),
            ch(tx('Ask your followers', 'Tanya followers-mu'), tx('Thousands of people guess who wrote the names, but nobody knows. Yang isn\'t angry, because he wants to know too.', 'Ribuan orang menebak siapa yang menulis nama-nama itu, tapi tidak ada yang tahu. Yang tidak marah, karena dia juga ingin tahu.'), { size: { fans: 1 }, change: heat(4, 'Obsession'), feedPost: tx('does anyone know this handwriting? asking for two friends', 'ada yang kenal tulisan tangan ini? buat dua temanku') }),
          ],
        }, { needs: { tier: 'Celebrity' }, if: TRUST_YANG }),
        card('twins', {
          id: 'twins-van-own-yin', title: tx('Yin Needs a Favor', 'Yin Butuh Bantuan'), cast: tx('Yin and Yang on your floor, with a very old box', 'Yin dan Yang duduk di lantai rumahmu, dengan kotak yang sangat tua'), expression: 'Shocked', stage: home,
          story: tx('The Van keeps things that people gave up. Yin asks you to store one box tonight. It says "Yin and Yang", and they didn\'t write it.', 'Van menyimpan barang yang orang tinggalkan. Yin minta kamu menyimpan satu kotak malam ini. Tulisannya "Yin dan Yang", dan bukan mereka yang menulisnya.'),
          choices: [
            ch(tx('Ask for money', 'Minta bayaran'), tx('Yin pays your price without a word. This box is more important to him than money.', 'Yin langsung membayar tanpa protes. Kotak ini lebih penting baginya daripada uang.'), { pay: 0.5 }),
            ch(tx('Do it for free', 'Bantu tanpa bayaran'), tx('Yin says thank you, for the first time. He tells you the box was already in the Van on their first night.', 'Untuk pertama kalinya, Yin berterima kasih. Katanya, kotak itu sudah ada di Van sejak malam pertama mereka.'), { change: { heat: -4 } }),
            ch(tx('Ask what\'s inside', 'Tanya apa isinya'), tx('Yin doesn\'t know. They have never opened it, because they aren\'t ready. You talk for a long time.', 'Yin tidak tahu. Mereka belum pernah membukanya, karena belum siap. Kalian mengobrol lama.'), { costSlots: 1, change: { heat: -8 } }),
          ],
        }, { needs: { tier: 'Celebrity' }, if: DEAL_WITH_YIN }),
        card('twins', {
          id: 'twins-van-own', title: tx('One More Name', 'Satu Nama Lagi'), cast: tx('Yin and Yang on your floor, with a very old box', 'Yin dan Yang duduk di lantai rumahmu, dengan kotak yang sangat tua'), expression: 'Shocked', stage: home,
          story: tx('The Van keeps things that people gave up. Now you find a box in the twins\' bag. It says "Yin and Yang", and they didn\'t write it.', 'Van menyimpan barang yang orang tinggalkan. Sekarang kamu menemukan kotak di tas si kembar. Tulisannya "Yin dan Yang", dan bukan mereka yang menulisnya.'),
          choices: [
            ch(tx('Ask Yang about it', 'Tanya ke Yang'), tx('Yang says the box was already in the Van on their first night. They have never opened it.', 'Kata Yang, kotak itu sudah ada di Van sejak malam pertama mereka. Mereka belum pernah membukanya.'), { change: { heat: -4 } }),
            ch(tx('Sell Yin your notes', 'Jual catatanmu ke Yin'), tx('Yin buys everything you wrote about the Van. He wants to know who wrote the names, too.', 'Yin membeli semua catatanmu tentang Van. Dia juga ingin tahu siapa yang menulis nama-nama itu.'), { pay: 0.4 }),
            ch(tx('Ask your followers', 'Tanya followers-mu'), tx('Thousands of people guess who wrote the names, but nobody knows. Some of them won\'t stop asking you about it.', 'Ribuan orang menebak siapa yang menulis nama-nama itu, tapi tidak ada yang tahu. Sebagian terus menanyakannya kepadamu.'), { size: { fans: 1 }, change: heat(4, 'Obsession'), feedPost: tx('does anyone know this handwriting?', 'ada yang kenal tulisan tangan ini?') }),
          ],
        }, { needs: { tier: 'Celebrity' } }),
      ],
      // 6 · Your box. Each choice gives one true piece; who writes the names stays open.
      [
        card('twins', {
          id: 'twins-van-yours', title: tx('Your Box', 'Kotakmu'), cast: tx('Yin and Yang on your floor, with a small box', 'Yin dan Yang duduk di lantai rumahmu, dengan kotak kecil'), expression: 'Happy', stage: home,
          story: tx('Yin and Yang bring the box with your name. "They always come back for their box," says Yin. "Open it, or ask one question."', 'Yin dan Yang membawa kotak dengan namamu. "Semua orang selalu kembali untuk kotaknya," kata Yin. "Buka, atau ajukan satu pertanyaan."'),
          choices: [
            ch(tx('Open your box', 'Buka kotakmu'), tx('Inside is a page with your very first ideas. You threw it away before anyone knew you, and the twins kept it.', 'Isinya selembar kertas berisi ide-ide pertamamu. Kamu membuangnya sebelum ada yang mengenalmu, dan si kembar menyimpannya.'), { costSlots: 1, change: { heat: -10 }, flag: 'char:twins-van:read-page' }),
            ch(tx('Ask who writes names', 'Tanya siapa penulis namanya'), tx('Yang doesn\'t know. A new name appears when somebody gives up something they love. "I think somebody wants you to have it back."', 'Yang tidak tahu. Nama baru muncul saat seseorang meninggalkan hal yang dia sayangi. "Sepertinya ada yang ingin kamu mendapatkannya kembali."'), { change: { heat: -4 }, flag: 'char:twins-van:asked-yang' }),
            ch(tx('Ask about the Van', 'Tanya soal Van'), tx('Yin asks for money first. Then he says somebody gave them the Van and promised to come back. He still believes it.', 'Yin minta bayaran dulu. Lalu dia bercerita: seseorang memberi mereka Van itu dan berjanji akan kembali. Dia masih percaya.'), { pay: -0.3, change: { heat: -7 } }),
          ],
        }, { needs: { tier: 'Icon' } }),
      ],
    ],
    endings: [
      { id: 'opened', if: 'char:twins-van:read-page', bond: 0, history: tx('You opened your box and got your first ideas back', 'Kamu membuka kotakmu dan mendapatkan kembali ide-ide pertamamu') },
      { id: 'names', if: 'char:twins-van:asked-yang', bond: 0, history: tx('Yang told you about the names, and your box stayed closed', 'Yang bercerita soal nama-nama itu, dan kotakmu tetap tertutup') },
      { id: 'promise', bond: 0, history: tx('Yin said the person who gave them the Van promised to return', 'Kata Yin, orang yang memberi mereka Van berjanji akan kembali') },
    ],
  },
];
