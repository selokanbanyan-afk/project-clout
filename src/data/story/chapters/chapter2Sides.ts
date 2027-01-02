// ───────────────────────────────────────────────────────────
// CHAPTER 2 · THE SIDE QUESTS (ADR-121). Six people need help while the
// Chapter goes on. Each has a card, something to do, and a card at the
// end. The player can leave any of them; the closing card remembers how
// many were helped. Walt and Nadia also know something about that night.
//   Leo     the first fan (@just.a.stranger) wants to post too
//   phone   the videos the player never posted (data/story/coldOpen.ts)
//   Walt    the man who gave the player his coat
//   Gus     says he is the Yacht Waiter
//   Rosa    wants to learn to swim
//   Nadia   nobody was paid for that night
// `after`: how many parts have played. SAFE TO EDIT: any text, both languages.
// ───────────────────────────────────────────────────────────

import { tx } from '../../../text/language';
import { TASKS, card, ch, type SideQuest } from './kit';

export const CHAPTER_2_SIDES: SideQuest[] = [
  {
    id: 'ch2-side-leo', after: 3,
    start: card({
      id: 'ch2-side-leo-1', title: tx('Your First Fan', 'Fans Pertamamu'), cast: tx('Leo, a young man who is a fan of yours', 'Leo, pemuda yang jadi fans-mu'), expression: 'Delighted', stage: { place: 'bakery', kind: 'person', body: 'masculine', who: 'leo-5' },
      story: tx('Leo is @just.a.stranger, the first person who commented on your posts. He wants to post too, but he\'s afraid people will laugh at him.', 'Leo adalah @just.a.stranger, orang pertama yang mengomentari post-mu. Dia juga mau posting, tapi takut ditertawakan.'),
      choices: [
        ch(tx('Tell him to try', 'Suruh dia mencoba'), tx('You say, "People laughed at me too. I\'m still here." Leo writes that down.', 'Kamu bilang, "Aku juga ditertawakan. Aku masih di sini, kan." Leo mencatatnya.'), { size: { fans: 1 } }),
        ch(tx('Tell him to wait', 'Suruh dia pelan-pelan'), tx('You say, "Post when you\'re ready." Leo calms down, and you feel calmer too.', 'Kamu bilang, "Posting kalau sudah siap." Leo jadi lebih tenang, dan kamu juga.'), { change: { heat: -5 } }),
      ],
    }),
    quest: { title: tx('Show Leo How', 'Beri Contoh untuk Leo'), why: tx('Leo looks at everything you post. Show him that people like kind posts.', 'Leo melihat semua post-mu. Tunjukkan bahwa orang-orang suka post yang baik hati.'), tasks: [TASKS.kind(3)], reward: { money: 60, tokens: 15 } },
    end: card({
      id: 'ch2-side-leo-2', title: tx('Leo\'s First Post', 'Post Pertama Leo'), cast: tx('Leo, a young man who is a fan of yours', 'Leo, pemuda yang jadi fans-mu'), expression: 'Delighted', stage: { place: 'bakery', kind: 'person', body: 'masculine', who: 'leo-5' },
      story: tx('Leo made his first post. It has eleven likes, and he\'s so happy that he\'s shaking. He asks you to look at it.', 'Leo membuat post pertamanya. Like-nya sebelas, dan dia senang sampai gemetar. Dia minta kamu melihatnya.'),
      choices: [
        ch(tx('Share it', 'Bagikan post-nya'), tx('You share it, and Leo gets two hundred likes. He tells everyone that you helped him.', 'Kamu membagikannya, dan Leo dapat dua ratus like. Dia bilang ke semua orang bahwa kamu yang membantunya.'), { size: { fans: 2 } }),
        ch(tx('Celebrate with cake', 'Rayakan dengan kue'), tx('You eat cake together in the bakery. Leo says he\'ll remember this day.', 'Kalian makan kue bersama di toko roti. Kata Leo, dia akan selalu ingat hari ini.'), { change: { heat: -8 }, size: { fans: 1 } }),
      ],
    }),
  },
  {
    id: 'ch2-side-phone', after: 3, alone: true,
    start: card({
      id: 'ch2-side-phone-1', with: 'bestFriend', title: tx('Your Old Phone', 'HP Lamamu'), cast: tx('Your best friend, Brian, with an old phone', 'Sahabatmu, Brian, dengan HP lama'), expression: 'Shocked', stage: { place: 'home' },
      story: tx('Brian finds your old phone in a box. The videos you never dared to post are on it, but it won\'t turn on. Repairing it costs money.', 'Brian menemukan HP lamamu di sebuah kotak. Video yang tidak pernah berani kamu posting ada di sana, tapi HP-nya mati. Memperbaikinya butuh uang.'),
      choices: [
        ch(tx('Save them all', 'Selamatkan semuanya'), tx('The shop needs a few days. Brian asks what the videos are about, and you turn red.', 'Tokonya butuh beberapa hari. Brian bertanya isi videonya apa, dan wajahmu memerah.'), { bond: 1 }),
        ch(tx('Say they were bad', 'Bilang videonya jelek'), tx('Brian says, "Then we\'ll laugh at them together." He takes the phone to the shop.', 'Kata Brian, "Kalau begitu, kita tertawakan bareng." Dia membawa HP-mu ke toko.'), { change: { heat: -4 } }),
      ],
    }),
    quest: { title: tx('Save Your Old Videos', 'Selamatkan Video Lamamu'), why: tx('Work to pay for the repair.', 'Kerja untuk membayar biaya perbaikannya.'), tasks: [TASKS.jobs(4)], reward: { tokens: 30 } },
    end: card({
      id: 'ch2-side-phone-2', with: 'bestFriend', title: tx('Your Old Videos', 'Video Lamamu'), cast: tx('Your best friend, Brian, watching your old videos', 'Sahabatmu, Brian, menonton video lamamu'), expression: 'Happy', stage: { place: 'home' },
      story: tx('The videos are safe. In the oldest one, you practice saying hello to followers you didn\'t have yet. Brian says, "This one is really good."', 'Videonya selamat. Di video paling lama, kamu latihan menyapa followers yang waktu itu belum ada. Kata Brian, "Yang ini bagus banget."'),
      choices: [
        ch(tx('Post the oldest one', 'Posting yang paling lama'), tx('You write, "Me, before all this." Many people reply that they started the same way.', 'Kamu menulis, "Aku, sebelum semua ini." Banyak yang membalas bahwa mereka juga mulai seperti itu.'), { size: { fans: 2 } }),
        ch(tx('Keep them for yourself', 'Simpan untuk dirimu'), tx('You and Brian watch all of them that night and laugh until it hurts.', 'Malam itu kamu dan Brian menonton semuanya, dan tertawa sampai sakit perut.'), { change: { heat: -6 }, bond: 2 }),
      ],
    }),
  },
  {
    id: 'ch2-side-coat', after: 4,
    start: card({
      id: 'ch2-side-coat-1', with: 'bestFriend', title: tx('The Old Coat', 'Jaket Tua'), cast: tx('Your best friend, Brian, with an old coat', 'Sahabatmu, Brian, dengan jaket tua'), expression: 'Neutral', stage: { place: 'home' },
      story: tx('Brian finds an old coat under your bed. A fisherman gave it to you after you fell into the sea, but left before you could thank him.', 'Brian menemukan jaket tua di bawah kasurmu. Seorang pemancing memberikannya setelah kamu jatuh ke laut, tapi dia pergi sebelum kamu sempat berterima kasih.'),
      choices: [
        ch(tx('Wash the coat', 'Cuci jaketnya'), tx('It still smells like fish, but it\'s clean. Brian sews on a missing button.', 'Masih bau ikan, tapi sudah bersih. Brian menjahit satu kancing yang lepas.'), { bond: 1 }),
        ch(tx('Ask your followers', 'Tanya followers-mu'), tx('You post a picture of the coat. People send hearts, but nobody knows him.', 'Kamu memposting foto jaketnya. Orang-orang mengirim hati, tapi tidak ada yang kenal dia.'), { size: { fans: 1 } }),
      ],
    }),
    quest: { title: tx('Find the Owner of the Coat', 'Cari Pemilik Jaket'), why: tx('Somebody in town must know the fisherman. Meet people and ask them.', 'Pasti ada orang di kota yang kenal pemancing itu. Temui orang-orang dan tanya mereka.'), tasks: [TASKS.people(3)], reward: { money: 60, tokens: 15 } },
    end: card({
      id: 'ch2-side-coat-2', title: tx('Walt Remembers You', 'Pak Walt Ingat Kamu'), cast: tx('Walt, an old man with a fishing rod', 'Pak Walt, kakek dengan alat pancing'), expression: 'Happy', stage: { place: 'waterfront', kind: 'person', body: 'masculine', who: 'walt-4' },
      story: tx('You find the fisherman. His name is Walt. He says, "They practiced on that yacht for hours before the party, as if they knew something would happen."', 'Kamu menemukan pemancing itu. Namanya Pak Walt. Katanya, "Sebelum pesta, mereka latihan berjam-jam di yacht itu, seperti tahu akan ada kejadian."'),
      choices: [
        ch(tx('Ask what he saw', 'Tanya apa yang dia lihat'), tx('He says they kept filming the same spot on the deck. It was the spot where you tripped.', 'Katanya mereka terus merekam satu titik yang sama di dek. Di titik itulah kamu tersandung.'), { size: { fans: 1 } }),
        ch(tx('Fish with him', 'Memancing bersama'), tx('You sit together until it gets dark. You catch nothing, but it\'s your best day in weeks.', 'Kalian duduk bersama sampai gelap. Kalian tidak dapat ikan, tapi ini hari terbaikmu beberapa minggu ini.'), { change: { heat: -8 } }),
      ],
    }),
  },
  {
    id: 'ch2-side-fake', after: 5,
    start: card({
      id: 'ch2-side-fake-1', title: tx('Another {yacht}', '{yacht} yang Lain'), cast: tx('Gus, a man in a waiter uniform', 'Gus, seorang pria berseragam pelayan'), expression: 'Shocked', stage: { place: 'night-market', kind: 'person', body: 'masculine', who: 'gus-4' },
      story: tx('At the night market, a man named Gus says he\'s the real {yacht}. People are lining up to pay five dollars for a photo with him.', 'Di pasar malam, seorang pria bernama Gus mengaku sebagai {yacht} yang asli. Orang-orang mengantre untuk foto bersamanya seharga lima dolar.'),
      choices: [
        ch(tx('Pay for a photo', 'Bayar untuk foto'), tx('Gus says, "You look a little like me." You post the photo, and people can\'t stop laughing.', 'Kata Gus, "Kamu agak mirip aku." Kamu memposting fotonya, dan orang-orang tidak berhenti tertawa.'), { change: { money: -5 }, size: { fans: 2 } }),
        ch(tx('Watch from far away', 'Lihat dari jauh'), tx('He tells the story better than you do. You don\'t know if you\'re angry or impressed.', 'Dia bercerita lebih seru daripada kamu. Kamu bingung mau marah atau kagum.'), { change: { heat: -4 } }),
      ],
    }),
    quest: { title: tx('Show Who You Really Are', 'Tunjukkan Dirimu yang Asli'), why: tx('Gus is using your story. Post more and meet people, so they know the real you.', 'Gus memakai ceritamu. Posting lebih banyak dan temui orang-orang, supaya mereka mengenal dirimu yang asli.'), tasks: [TASKS.posts(8), TASKS.people(1)], reward: { money: 80, tokens: 15 } },
    end: card({
      id: 'ch2-side-fake-2', title: tx('Gus Says Sorry', 'Gus Minta Maaf'), cast: tx('Gus, a man in a waiter uniform', 'Gus, seorang pria berseragam pelayan'), expression: 'Smug', stage: { place: 'night-market', kind: 'person', body: 'masculine', who: 'gus-4' },
      story: tx('People found out that Gus isn\'t you, and he says sorry. He lost his job at a restaurant and needed the money.', 'Orang-orang akhirnya tahu Gus bukan kamu, dan dia minta maaf. Dia kehilangan pekerjaannya di restoran dan butuh uang.'),
      choices: [
        ch(tx('Make a video together', 'Bikin video berdua'), tx('You two make a video called "The real one and the fake one". Gus is very funny, and now people know his name too.', 'Kalian membuat video "Yang asli dan yang palsu". Gus lucu sekali, dan sekarang orang-orang juga tahu namanya.'), { costSlots: 1, size: { fans: 3 } }),
        ch(tx('Help him find work', 'Bantu cari kerja'), tx('The corner store hires him. He sends you a photo of himself in a new uniform.', 'Minimarket menerimanya. Dia mengirimimu foto dirinya dengan seragam baru.'), { change: { heat: -6 }, size: { fans: 1 } }),
      ],
    }),
  },
  {
    id: 'ch2-side-swim', after: 6,
    start: card({
      id: 'ch2-side-swim-1', title: tx('Rosa Is Afraid of Water', 'Bu Rosa Takut Air'), cast: tx('Rosa, an old woman in a swim cap', 'Bu Rosa, nenek dengan topi renang'), expression: 'Happy', stage: { place: 'beach', kind: 'person', body: 'feminine', who: 'rosa' },
      story: tx('Rosa is 78 and has always been afraid of the sea. She says, "You fell in and went on with your life. I want to learn to swim."', 'Bu Rosa berumur 78 dan selalu takut laut. Katanya, "Kamu jatuh ke laut, lalu hidupmu jalan terus. Saya mau belajar berenang."'),
      choices: [
        ch(tx('Go in with her', 'Masuk bersamanya'), tx('You both stand in the water up to your knees. She holds your hand very hard.', 'Kalian berdiri di air sampai lutut. Dia menggenggam tanganmu kuat sekali.'), { change: { heat: -5 } }),
        ch(tx('Film her first try', 'Rekam percobaannya'), tx('She puts one foot in the sea and waves at the camera. People cheer for her.', 'Dia mencelupkan satu kaki ke laut dan melambai ke kamera. Orang-orang menyemangatinya.'), { size: { fans: 1 } }),
      ],
    }),
    quest: { title: tx('Cheer Rosa On', 'Semangati Bu Rosa'), why: tx('Rosa practices every day. Your outdoor posts help her feel brave.', 'Bu Rosa berlatih setiap hari. Post-mu di luar ruangan membuatnya lebih berani.'), tasks: [TASKS.outdoors(4)], reward: { money: 90, tokens: 15 } },
    end: card({
      id: 'ch2-side-swim-2', title: tx('Rosa Can Swim', 'Bu Rosa Bisa Berenang'), cast: tx('Rosa, an old woman in a swim cap', 'Bu Rosa, nenek dengan topi renang'), expression: 'Delighted', stage: { place: 'beach', kind: 'person', body: 'feminine', who: 'rosa' },
      story: tx('Rosa swims ten meters by herself, and the whole beach claps. She says, "Now jump in. This time because you want to."', 'Bu Rosa berenang sepuluh meter sendirian, dan semua orang di pantai bertepuk tangan. Katanya, "Sekarang kamu lompat. Kali ini karena kamu mau."'),
      choices: [
        ch(tx('Jump in', 'Lompat'), tx('You jump. The water is warm this time. You\'re not afraid of it anymore.', 'Kamu melompat. Kali ini airnya hangat. Kamu tidak takut lagi.'), { change: { heat: -8 } }),
        ch(tx('Film Rosa instead', 'Rekam Bu Rosa saja'), tx('The video of Rosa goes everywhere. Thousands of people write to her.', 'Video Bu Rosa tersebar ke mana-mana. Ribuan orang mengirim pesan untuknya.'), { size: { fans: 2 } }),
      ],
    }),
  },
  {
    id: 'ch2-side-pay', after: 7,
    start: card({
      id: 'ch2-side-pay-1', title: tx('They Never Paid You', 'Kamu Belum Dibayar'), cast: tx('Nadia, a woman with a pile of papers', 'Nadia, perempuan dengan setumpuk kertas'), expression: 'Upset', stage: { place: 'cafe', kind: 'person', body: 'feminine', who: 'nadia-4' },
      story: tx('Nadia says none of the waiters on the yacht were paid. She\'s writing a letter to the agency that hired you, and she needs more names.', 'Kata Nadia, tidak ada pelayan di yacht itu yang dibayar. Dia menulis surat ke agen yang dulu mempekerjakan kalian, dan butuh lebih banyak nama.'),
      choices: [
        ch(tx('Sign first', 'Tanda tangan duluan'), tx('You write your real name at the top, in big letters.', 'Kamu menulis nama aslimu paling atas, dengan huruf besar.'), { change: { heat: -4 } }),
        ch(tx('Post about it', 'Posting soal ini'), tx('Other people write that they weren\'t paid either.', 'Orang-orang lain menulis bahwa mereka juga tidak dibayar.'), { size: { fans: 1 } }),
      ],
    }),
    quest: { title: tx('Talk to Other Waiters', 'Bicara dengan Pelayan Lain'), why: tx('Work with other waiters and ask them to sign the letter.', 'Kerja bersama pelayan lain dan minta mereka menandatangani suratnya.'), tasks: [TASKS.waiter(2)], reward: { money: 100, tokens: 15 } },
    end: card({
      id: 'ch2-side-pay-2', title: tx('The Agency Pays', 'Agennya Membayar'), cast: tx('Nadia, a woman with a pile of papers', 'Nadia, perempuan dengan setumpuk kertas'), expression: 'Delighted', stage: { place: 'cafe', kind: 'person', body: 'feminine', who: 'nadia-4' },
      story: tx('Forty waiters signed the letter, and the agency finally pays. Nadia gives you an envelope with your money from that night.', 'Empat puluh pelayan menandatangani suratnya, dan agennya akhirnya membayar. Nadia memberimu amplop berisi upahmu malam itu.'),
      choices: [
        ch(tx('Keep your pay', 'Simpan upahmu'), tx('It\'s not much, but you worked for it. You buy Brian dinner.', 'Tidak banyak, tapi itu hasil kerjamu. Kamu mentraktir Brian makan malam.'), { pay: 1 }),
        ch(tx('Give it to Nadia', 'Berikan ke Nadia'), tx('She did most of the work. She tells the other waiters, and they all follow you.', 'Dia yang paling banyak bekerja. Dia cerita ke pelayan lain, dan mereka semua mengikutimu.'), { size: { fans: 2 } }),
      ],
    }),
  },
];
