// ───────────────────────────────────────────────────────────
// CHAPTER 2 · YACHT WAITER (ADR-120, longer in ADR-121): about two seasons,
// from Day 7 to the end of the first summer. People know the video of the
// fall, but not the player's name. Then the player learns the fall was planned.
//
//   THEIR NAME                               THE TRUTH
//   1  Royale jokes about the player         6  a shop wants to sell Yacht Waiter shirts
//   2  "go back to the yacht"                7  Nadia, another waiter, knows about the cable
//   3  the player's own video                8  the yacht is coming back: how to go
//   4  somebody uses the real name; the bio  9  the night in the harbor, and Royale
//   5  the rival wants to film a second fall
//
// Between two parts is a quest (`quest`): things to do in normal play, with no
// time limit. Six people ask for help on the side (`sides`, chapter2Sides.ts).
//
// Flags (read later in this Chapter, and by later Chapters):
//   story:ch2:showed                             showed the account their posts: it is the one who uses their name
//   story:ch2:video-night | video-bakery | video-love   what the first own video was about
//   story:ch2:kept-yacht | own-name              what the bio says (Flaunt → Profile)
//   story:ch2:fell | asked | tricked | refused   the second fall
//   story:ch2:shirt-sold | shirt-name | shirt-no the shirts
//   story:ch2:posted                             told everyone about the cable before there was proof
//   story:ch2:go-waiter | go-dock                how the player went to the harbor
//   story:ch2:exposed | talked | kept            what the player did with the truth about the cable
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ───────────────────────────────────────────────────────────

import { tx } from '../../../text/language';
import { CHAPTER_2_SIDES } from './chapter2Sides';
import { TASKS, card, ch, said, type Chapter, type ChapterBeat, type ChapterPost } from './kit';

/** The account from part 2, and the one that recognized the player on Day 1 (data/story/tutorial.ts). */
const CLIP_ACCOUNT = '@saw.the.clip', FIRST_ACCOUNT = '@just.a.stranger';

const showPosts = (outcome: string) => ch(tx('Show them your posts', 'Tunjukkan post-mu'), outcome, { costSlots: 1, size: { fans: 2 }, flag: 'story:ch2:showed' });

/** Part 4's card: the same choice after either comment. */
const named = (id: string, story: string) => card({
  id, with: 'bestFriend', title: tx('Someone Used Your Name', 'Ada yang Menyebut Namamu'), cast: tx('Your best friend, Brian, pointing at your phone', 'Sahabatmu, Brian, menunjuk HP-mu'), expression: 'Delighted', stage: { place: 'home' },
  story,
  choices: [
    ch(tx('Mention the yacht', 'Sebut soal yacht'), tx('Your bio now says you\'re the waiter from the yacht. More people find you, but some of them laugh at you.', 'Di bio-mu sekarang tertulis kamu pelayan dari yacht itu. Lebih banyak orang menemukanmu, tapi sebagian menertawakanmu.'), { size: { fans: 2, haters: 1 }, flag: 'story:ch2:kept-yacht' }),
    ch(tx('Only your name', 'Cukup namamu'), tx('Your bio now has your name and what you post about. The yacht isn\'t in it, and you feel relieved.', 'Bio-mu sekarang berisi namamu dan topik post-mu. Yacht itu tidak disebut, dan kamu merasa lega.'), { change: { heat: -6 }, size: { fans: 1 }, flag: 'story:ch2:own-name' }),
  ],
});

/** Royale has seen the name too, and doesn't know whose it is. */
const ROYALE_WHO: ChapterPost = {
  id: 'ch2-royale-who', author: 'royale', cinema: 'live', likes: 3_900_000,
  caption: tx('People keep tagging me with someone called {player.handle}. Who is that? 🥂', 'Banyak banget yang nge-tag gue bareng {player.handle}. Who is that? 🥂'),
  comments: [
    said('@just.vibes', 'fan', tx('that\'s the waiter from your yacht 😭', 'itu kan pelayan di yacht kakak 😭')),
    said('@side.eye', 'hater', tx('they got thrown off YOUR yacht??', 'dia kan dilempar dari yacht LO??')),
    said('@royale.updates', 'fan', tx('MOTHER is too busy to remember 🥂', 'RATU sibuk, wajar lupa 🥂')),
  ],
};


/** Part 9: the same choice however the player got there. */
const harbor = (id: string, story: string) => card({
  id, with: 'royale', title: tx('The Night in the Harbor', 'Malam di Pelabuhan'), cast: tx('Royale, in front of the yacht', 'Royale, di depan yacht'), expression: 'Shocked', stage: { place: 'waterfront' },
  story,
  choices: [
    ch(tx('Show everyone the proof', 'Tunjukkan buktinya'), tx('You say your name and show the photo of the plan to every camera. People cheer for you, but Royale\'s fans are furious.', 'Kamu menyebut namamu dan menunjukkan foto rencana itu ke semua kamera. Orang-orang mendukungmu, tapi fans Royale marah besar.'), { change: { heat: 10, trouble: 'Outrage' }, size: { fans: 3, haters: 2 }, flag: 'story:ch2:exposed' }),
    ch(tx('Ask Royale about it', 'Tanya langsung ke Royale'), tx('You ask quietly. Royale says, "Yes, I wanted someone to fall. I never even asked your name." You tell Royale your name.', 'Kamu bertanya pelan-pelan. Kata Royale, "Iya, gue emang mau ada yang jatuh. Gue bahkan nggak pernah nanya nama lo." Kamu menyebut namamu.'), { size: { fans: 2 }, flag: 'story:ch2:talked' }),
    ch(tx('Only say your name', 'Sebutkan namamu saja'), tx('You tell Royale your name and walk away. You say nothing about the photo, because you may need it one day.', 'Kamu menyebut namamu ke Royale, lalu pergi. Kamu tidak bilang apa-apa soal foto itu, karena mungkin suatu hari kamu membutuhkannya.'), { change: { heat: -8 }, size: { fans: 1 }, flag: 'story:ch2:kept' }),
  ],
});

/** What people say about the player's own video. */
const VIDEO_ECHOES: ChapterBeat['echoes'] = [
  { if: 'story:ch2:video-night', comment: said('@kev.irl', 'fan', tx('so royale just threw you into the sea and nobody helped?? that\'s awful', 'jadi royale melempar kamu ke laut dan nggak ada yang nolong?? parah banget')) },
  { if: 'story:ch2:video-bakery', comment: said('@kev.irl', 'fan', tx('i went to the bakery from your video today. brian gave me extra bread', 'hari ini aku ke toko roti di videomu. brian kasih aku roti tambahan')) },
  { if: 'story:ch2:video-love', comment: said('@kev.irl', 'fan', tx('i didn\'t know you were this good. why did we only talk about the yacht', 'baru tahu kamu sejago ini. kenapa kita cuma ngomongin yacht, ya')) },
];

const HATER: Omit<Parameters<typeof card>[0], 'id' | 'story' | 'choices'> = {
  title: tx('"Go Back to the Yacht"', '"Balik ke Yacht Sana"'), cast: tx('A comment from an account you don\'t know', 'Komentar dari akun yang tidak kamu kenal'), expression: 'Upset',
};

const PART_2: ChapterBeat[] = [
  {
    id: 'ch2-clip-rough', rough: true,
    card: card({
      ...HATER, id: 'ch2-clip-rough',
      story: tx('After Royale\'s joke about you, @saw.the.clip writes "go back to the yacht" under all your posts. People who are angry at you start writing it too.', 'Setelah Royale bercanda soal kamu, @saw.the.clip menulis "balik ke yacht sana" di semua post-mu. Orang-orang yang marah padamu jadi ikut menulisnya.'),
      choices: [
        ch(tx('Joke about it', 'Jadikan bercanda'), tx('You reply, "I can\'t, they threw me off." Most people laugh.', 'Kamu membalas, "Nggak bisa, aku kan dilempar." Kebanyakan orang tertawa.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You reply with a joke, but the angry people think you don\'t care. Now even more of them write it.', 'Kamu membalas dengan bercanda, tapi orang-orang yang marah merasa kamu tidak peduli. Makin banyak yang ikut menulisnya.'), size: { haters: 2 } } } }),
        showPosts(tx('You send @saw.the.clip your best posts. They look at them all and reply, "ok, these are good." The angry comments stop too.', 'Kamu mengirim post terbaikmu ke @saw.the.clip. Dia melihat semuanya dan membalas, "oke, ini bagus." Komentar marah yang lain ikut berhenti.')),
        ch(tx('Block them all', 'Blokir semuanya'), tx('The comments stop. Your phone is quiet tonight.', 'Komentarnya berhenti. Malam ini HP-mu tenang.'), { change: { heat: -6 } }),
      ],
    }),
  },
  {
    id: 'ch2-clip',
    card: card({
      ...HATER, id: 'ch2-clip',
      story: tx('After Royale\'s joke about you, @saw.the.clip writes "go back to the yacht" under all your posts. This person only knows you from the video.', 'Setelah Royale bercanda soal kamu, @saw.the.clip menulis "balik ke yacht sana" di semua post-mu. Dia hanya mengenalmu dari video itu.'),
      choices: [
        ch(tx('Joke about it', 'Jadikan bercanda'), tx('You reply, "I can\'t, they threw me off." People laugh and like your comment.', 'Kamu membalas, "Nggak bisa, aku kan dilempar." Orang-orang tertawa dan memberi like.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You reply with a joke. Now other people write "go back to the yacht" too.', 'Kamu membalas dengan bercanda. Sekarang orang lain ikut menulis "balik ke yacht sana".'), size: { haters: 1 } } } }),
        showPosts(tx('You send @saw.the.clip your best posts. They look at them all and reply, "ok, these are good."', 'Kamu mengirim post terbaikmu ke @saw.the.clip. Dia melihat semuanya dan membalas, "oke, ini bagus."')),
        ch(tx('Block them', 'Blokir akunnya'), tx('The comments stop, and you feel calmer.', 'Komentarnya berhenti, dan kamu merasa lebih tenang.'), { change: { heat: -6 } }),
      ],
    }),
  },
];

export const CHAPTER_2: Chapter = {
  id: 2,
  title: tx('Chapter 2 · {yacht}', 'Bab 2 · {yacht}'),
  fromDay: 7, skipFrom: 'Influencer',
  aims: [
    { from: 1, text: tx('Make people call you by your name, not "{yacht}".', 'Buat orang-orang memanggil namamu, bukan "{yacht}".') },
    { from: 7, text: tx('Find out who planned your fall, and tell Royale your name.', 'Cari tahu siapa yang merencanakan kamu jatuh, dan sebutkan namamu ke Royale.') },
  ],
  soon: tx('The story continues in a few days. Until then, play as you like.', 'Ceritanya berlanjut beberapa hari lagi. Sambil menunggu, main saja sesukamu.'),
  sides: CHAPTER_2_SIDES,
  parts: [
    {
      gap: 0,
      versions: [{
        id: 'ch2-joke',
        posts: [{
          id: 'ch2-royale-joke', author: 'royale', cinema: 'content', likes: 5_200_000,
          caption: tx('Thinking about the waiter from my yacht today. I hope you can swim! 🥂', 'Hari ini gue keinget pelayan di yacht gue. Semoga lo bisa berenang, ya! 🥂'),
          comments: [
            said('@royale.updates', 'fan', tx('MOTHER is so funny 😭', 'RATU lucu banget 😭')),
            said('@kev.irl', 'fan', tx('who was that waiter anyway', 'pelayannya itu siapa sih')),
            said('@side.eye', 'hater', tx('the waiter has a name too', 'pelayannya juga punya nama kali')),
            said(FIRST_ACCOUNT, 'fan', tx('that\'s {yacht}!! i saw their posts on flaunt', 'itu {yacht}!! aku pernah lihat post-nya di flaunt')),
          ],
        }],
        card: card({
          id: 'ch2-joke', with: 'bestFriend', title: tx('Royale Joked About You', 'Royale Bercanda soal Kamu'), cast: tx('Your best friend, Brian, holding up his phone', 'Sahabatmu, Brian, menunjukkan HP-nya'), expression: 'Upset', stage: { place: 'home' },
          story: tx('On Flaunt, Royale made a joke about your fall. Everyone calls you "{yacht}" now. Brian says, "You have a name. Let\'s make people use it."', 'Di Flaunt, Royale bercanda soal kamu jatuh. Sekarang semua orang memanggilmu "{yacht}". Kata Brian, "Kamu punya nama. Ayo buat orang-orang memakainya."'),
          choices: [
            ch(tx('Reply to Royale', 'Balas Royale'), tx('You reply, "Yes, I can swim." Royale says nothing, but many people like it.', 'Kamu membalas, "Bisa kok, tenang aja." Royale tidak menjawab, tapi banyak yang memberi like.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('You reply, "Yes, I can swim." Royale\'s fans tell you to stop looking for attention.', 'Kamu membalas, "Bisa kok, tenang aja." Fans Royale bilang kamu cuma cari perhatian.'), size: { haters: 1 } } } }),
            ch(tx('Put your phone away', 'Simpan HP-mu'), tx('You eat warm bread with Brian in the bakery and feel better.', 'Kamu makan roti hangat bersama Brian di toko roti, dan merasa lebih baik.'), { change: { heat: -6 }, bond: 1 }),
          ],
        }),
      }],
      quest: { title: tx('Show People What You Make', 'Tunjukkan Karyamu'), why: tx('People only know you from the fall. Give them something else to see.', 'Orang-orang hanya mengenalmu karena kamu jatuh. Beri mereka hal lain untuk dilihat.'), tasks: [TASKS.posts(5), TASKS.places(2)], reward: { money: 40, tokens: 10 } },
    },
    {
      gap: 4, versions: PART_2,
      quest: { title: tx('You Are Not Alone', 'Kamu Tidak Sendirian'), why: tx('Mean comments hurt less with friends around. Spend time with people, and keep posting.', 'Komentar jahat terasa lebih ringan kalau ada teman. Habiskan waktu dengan orang lain, dan terus posting.'), tasks: [TASKS.people(2), TASKS.posts(8)], reward: { money: 50, tokens: 10 } },
    },
    {
      // The Flaunties (Day 12 to 20) are about the fall too, so the story leaves them room.
      gap: 10,
      versions: [{
        id: 'ch2-video',
        card: card({
          id: 'ch2-video', with: 'bestFriend', title: tx('Your Own Video', 'Videomu Sendiri'), cast: tx('Your best friend, Brian, with an old camera', 'Sahabatmu, Brian, dengan kamera lama'), expression: 'Happy', stage: { place: 'home' },
          story: tx('The awards are over, and people still only talk about the fall. Brian says, "{rival} filmed your fall. Now make your own video." What will it be about?', 'Acara penghargaannya sudah selesai, tapi orang-orang masih hanya membicarakan kamu jatuh. Kata Brian, "{rival} sudah merekam kamu jatuh. Sekarang buat videomu sendiri." Videonya tentang apa?'),
          choices: [
            ch(tx('What happened that night', 'Kejadian malam itu'), tx('You tell your followers that you\'ll talk about that night. Royale\'s fans are angry, but many people can\'t wait to see it.', 'Kamu memberi tahu followers-mu bahwa kamu akan bercerita soal malam itu. Fans Royale marah, tapi banyak orang tidak sabar menontonnya.'), { change: { heat: 4, trouble: 'Outrage' }, size: { fans: 2 }, flag: 'story:ch2:video-night' }),
            ch(tx('Brian\'s bakery', 'Toko roti Brian'), tx('Brian is so happy that he burns the bread. His mother wants to be in the video too.', 'Brian senang sekali sampai rotinya gosong. Ibunya juga mau masuk video.'), { size: { fans: 1 }, bond: 2, flag: 'story:ch2:video-bakery' }),
            ch(tx('What you love', 'Hal yang kamu suka'), tx('You want people to see what you\'re good at. You already have ten ideas.', 'Kamu mau orang-orang melihat keahlianmu. Kamu sudah punya sepuluh ide.'), { change: { heat: -4 }, size: { fans: 1 }, flag: 'story:ch2:video-love' }),
          ],
        }),
      }],
      quest: { title: tx('Make Your Own Video', 'Buat Videomu Sendiri'), why: tx('Film in different places, and work to pay for the editing.', 'Rekam di beberapa tempat, dan kerja untuk membayar biaya editnya.'), tasks: [TASKS.places(3), TASKS.jobs(3)], reward: { money: 60, tokens: 15 } },
    },
    {
      gap: 5,
      versions: [
        {
          id: 'ch2-name-clip', if: 'story:ch2:showed', posts: [ROYALE_WHO],
          comment: said(CLIP_ACCOUNT, 'fan', tx('their name is {player.handle}, not {yacht}. look at their other posts too', 'namanya {player.handle}, bukan {yacht}. lihat post yang lain juga deh')),
          echoes: VIDEO_ECHOES,
          card: named('ch2-name-clip', tx('Your video is out. @saw.the.clip, who used to write "go back to the yacht", told people your name. Brian asks what your bio should say now.', 'Videomu sudah tayang. @saw.the.clip, yang dulu menulis "balik ke yacht sana", memberi tahu orang-orang namamu. Brian bertanya bio-mu mau diisi apa.')),
        },
        {
          id: 'ch2-name', posts: [ROYALE_WHO],
          comment: said(FIRST_ACCOUNT, 'fan', tx('their name is {player.handle}, not {yacht}. look at their other posts too', 'namanya {player.handle}, bukan {yacht}. lihat post yang lain juga deh')),
          echoes: VIDEO_ECHOES,
          card: named('ch2-name', tx('Your video is out. @just.a.stranger, who used to call you "{yacht}", told people your name. Brian asks what your bio should say now.', 'Videomu sudah tayang. @just.a.stranger, yang dulu memanggilmu "{yacht}", memberi tahu orang-orang namamu. Brian bertanya bio-mu mau diisi apa.')),
        },
      ],
      quest: { title: tx('Help People Learn Your Name', 'Buat Orang-Orang Tahu Namamu'), why: tx('A few people use your name now. Keep posting, so more people learn it.', 'Sekarang beberapa orang memakai namamu. Terus posting, supaya makin banyak yang tahu.'), tasks: [TASKS.followers(1000), TASKS.posts(8)], reward: { money: 80, tokens: 15 } },
    },
    {
      gap: 6,
      versions: [{
        id: 'ch2-again',
        card: card({
          id: 'ch2-again', with: 'rival', title: tx('Fall Into the Water Again?', 'Jatuh ke Air Sekali Lagi?'), cast: tx('{rival} with a camera and a waiter uniform', '{rival} membawa kamera dan seragam pelayan'), expression: 'Shocked', stage: { place: 'waterfront' },
          story: tx('{rival} got famous by filming your fall. Now {rival.she} wants to film it again, with you in a waiter uniform, and says you\'ll get followers too.', '{rival} jadi terkenal karena merekam kamu jatuh. Sekarang dia ingin merekamnya sekali lagi, dan kamu harus pakai seragam pelayan. Katanya followers-mu juga akan bertambah.'),
          choices: [
            ch(tx('Do it', 'Setuju'), tx('You fall into the water three times until {rival} is happy. Many people watch the video, and they all call you "{yacht}".', 'Kamu jatuh ke air tiga kali sampai {rival} puas. Banyak yang menonton videonya, dan semuanya memanggilmu "{yacht}".'), { costSlots: 1, size: { fans: 2 }, bond: 2, flag: 'story:ch2:fell' }),
            ch(tx('Only with your name', 'Asal namamu ditulis'), tx('You fall in again. {rival} isn\'t happy about it, but {rival.she} writes your name in the caption, and people visit your profile.', 'Kamu jatuh sekali lagi. {rival} kurang senang, tapi dia menulis namamu di caption, dan orang-orang membuka profilmu.'), {
              costSlots: 1, size: { fans: 3 }, bond: -1, flag: 'story:ch2:asked',
              rolled: { bad: { outcome: tx('{rival} agrees and films you, but {rival.she} posts the video without your name. "Oh, I forgot," {rival.she} says. People laugh at you again.', '{rival} setuju dan merekammu, tapi dia memposting videonya tanpa namamu. "Oh, lupa," katanya. Orang-orang menertawakanmu lagi.'), size: { haters: 1 }, bond: -2, flag: 'story:ch2:tricked' } },
            }),
            ch(tx('Say no', 'Tolak'), tx('{rival} says you\'re missing a big chance, and leaves. You\'re glad you said no.', 'Kata {rival}, kamu melewatkan kesempatan besar, lalu dia pergi. Kamu lega sudah menolak.'), { change: { heat: -4 }, bond: -1, flag: 'story:ch2:refused' }),
          ],
        }),
      }],
      quest: { title: tx('Do It Without {rival}', 'Tanpa {rival}'), why: tx('{rival} thinks people only watch you fall. Show that you can do more.', 'Kata {rival}, orang-orang cuma mau menonton kamu jatuh. Tunjukkan kalau kamu bisa lebih dari itu.'), tasks: [TASKS.trend(2), TASKS.places(4)], reward: { money: 90, tokens: 15 } },
    },
    {
      gap: 6,
      versions: [{
        id: 'ch2-shirts',
        // The first hint of what comes next.
        echoes: [{ comment: said('@nadia.nights', 'fan', tx('i worked on that yacht too. ask who put the cable there', 'aku juga kerja di yacht itu. coba tanya siapa yang menaruh kabelnya')) }],
        card: card({
          id: 'ch2-shirts', title: tx('{yacht} Shirts', 'Kaus {yacht}'), cast: tx('A woman with a box of T-shirts', 'Seorang perempuan dengan sekotak kaus'), expression: 'Shocked', stage: { place: 'boutique', kind: 'person', body: 'feminine' },
          story: tx('More people know your name now. But a shop wants to sell T-shirts that say "{yacht}", with a picture of your fall. The owner pays well.', 'Sekarang makin banyak orang tahu namamu. Tapi sebuah toko mau menjual kaus bertuliskan "{yacht}" dengan gambar kamu jatuh. Pemiliknya berani membayar mahal.'),
          choices: [
            ch(tx('Sell them', 'Jual saja'), tx('The shirts sell out in two days. You have money now, but people on the street call you "{yacht}" again.', 'Kausnya habis dalam dua hari. Kamu dapat uang, tapi di jalan orang-orang memanggilmu "{yacht}" lagi.'), { pay: 2, size: { haters: 1 }, flag: 'story:ch2:shirt-sold' }),
            ch(tx('Print your name instead', 'Ganti dengan namamu'), tx('The owner isn\'t sure, but prints your name. Fewer people buy the shirts, but the ones who do really like you.', 'Pemiliknya ragu, tapi tetap mencetak namamu. Pembelinya lebih sedikit, tapi mereka benar-benar menyukaimu.'), { pay: 0.5, size: { fans: 2 }, flag: 'story:ch2:shirt-name' }),
            ch(tx('Say no', 'Tolak'), tx('You say you\'re not a joke on a shirt. Brian is proud of you, and you sleep well.', 'Kamu bilang kamu bukan lelucon di kaus. Brian bangga padamu, dan kamu tidur nyenyak.'), { change: { heat: -8 }, size: { fans: 1 }, flag: 'story:ch2:shirt-no' }),
          ],
        }),
      }],
      quest: { title: tx('Find Your Own Style', 'Temukan Gayamu'), why: tx('Show people who you are now. Buy something new to wear, and keep posting.', 'Tunjukkan dirimu yang sekarang. Beli baju baru, dan terus posting.'), tasks: [TASKS.clothes(1), TASKS.posts(10)], reward: { money: 100, tokens: 20 } },
    },
    {
      gap: 6,
      versions: [{
        id: 'ch2-nadia',
        echoes: [
          { if: 'story:ch2:shirt-sold', comment: said('@side.eye', 'hater', tx('my brother wears the yacht waiter shirt every day', 'adikku pakai kaus yacht waiter tiap hari')) },
          { if: 'story:ch2:shirt-name', comment: said('@just.vibes', 'fan', tx('my shirt with your name arrived today!!', 'kaus dengan namamu sampai hari ini!!')) },
          { if: 'story:ch2:shirt-no', comment: said('@just.vibes', 'fan', tx('i heard you said no to those shirts. respect', 'katanya kamu menolak kaus itu. salut')) },
        ],
        card: card({
          id: 'ch2-nadia', title: tx('The Other Waiter', 'Pelayan yang Lain'), cast: tx('Nadia, a woman who was a waiter on the yacht', 'Nadia, perempuan yang dulu pelayan di yacht'), expression: 'Shocked', stage: { place: 'cafe', kind: 'person', body: 'feminine', who: 'nadia-4' },
          story: tx('Nadia, another waiter from the yacht, finds you. She says, "Royale\'s team put that cable there to make a waiter trip. They wanted more people to watch."', 'Nadia, pelayan lain dari yacht itu, menemuimu. Katanya, "Tim Royale sengaja menaruh kabel itu supaya ada pelayan yang tersandung. Mereka mau lebih banyak orang menonton."'),
          choices: [
            ch(tx('Post about it now', 'Posting sekarang'), tx('You post what Nadia said. Many people believe you, but others say, "Where\'s the proof?"', 'Kamu memposting cerita Nadia. Banyak yang percaya, tapi yang lain bilang, "Mana buktinya?"'), { change: { heat: 7, trouble: 'Outrage' }, size: { fans: 2, haters: 1 }, flag: 'story:ch2:posted' }),
            ch(tx('Look for proof first', 'Cari bukti dulu'), tx('Nadia says, "I said nothing because I needed the job. Now let\'s ask the others who worked that night."', 'Kata Nadia, "Dulu aku diam karena butuh pekerjaannya. Sekarang, ayo kita tanya yang lain yang kerja malam itu."'), { change: { heat: -2 } }),
          ],
        }),
      }],
      quest: { title: tx('Find Proof', 'Cari Bukti'), why: tx('Nadia says the fall was planned, but you need proof. Ask people in town, and work with other waiters.', 'Kata Nadia, kejadian itu sudah direncanakan, tapi kamu butuh bukti. Tanya orang-orang di kota, dan kerja bersama pelayan lain.'), tasks: [TASKS.people(3), TASKS.waiter(1)], reward: { money: 110, tokens: 20 } },
    },
    {
      gap: 6,
      versions: [{
        id: 'ch2-back',
        echoes: [{ if: 'story:ch2:posted', comment: said('@royale.updates', 'hater', tx('still waiting for that proof about the cable', 'masih menunggu bukti soal kabel itu')) }],
        card: card({
          id: 'ch2-back', title: tx('The Yacht Is Coming Back', 'Yacht Itu Datang Lagi'), cast: tx('Nadia, a woman with a photo', 'Nadia, perempuan yang membawa foto'), expression: 'Shocked', stage: { place: 'waterfront', kind: 'person', body: 'feminine', who: 'nadia-4' },
          story: tx('You asked around, and another waiter gave Nadia a photo of Royale\'s plan: "9 p.m.: a waiter falls." Now the yacht is coming back. How will you go?', 'Kamu sudah bertanya ke mana-mana, dan seorang pelayan memberi Nadia foto rencana Royale: "Jam 9 malam: pelayan jatuh." Sekarang yacht itu akan datang lagi. Kamu mau datang dengan cara apa?'),
          choices: [
            ch(tx('As a waiter', 'Jadi pelayan'), tx('The agency that sent you to the yacht hires you again, without reading your name. This time they pay before the party.', 'Agen yang dulu mengirimmu ke yacht menerimamu lagi tanpa membaca namamu. Kali ini mereka membayar sebelum pesta.'), { pay: 1, flag: 'story:ch2:go-waiter' }),
            ch(tx('Live from the dock', 'Live dari dermaga'), tx('You tell your followers to watch. They\'re already asking what you\'re going to do.', 'Kamu mengajak followers-mu menonton. Mereka sudah bertanya apa yang akan kamu lakukan.'), { change: { heat: 4, trouble: 'Outrage' }, size: { fans: 2 }, flag: 'story:ch2:go-dock' }),
            ch(tx('With your friends', 'Bersama teman-teman'), tx('Brian says, "Last time I found you there alone. Not this time." You feel less afraid.', 'Kata Brian, "Dulu aku menemukanmu sendirian di sana. Kali ini tidak." Kamu jadi tidak terlalu takut.'), { change: { heat: -6 } }),
          ],
        }),
      }],
      quest: { title: tx('Get Ready for the Harbor', 'Bersiap ke Pelabuhan'), why: tx('Royale\'s next party is soon. Get ready to meet Royale and say your name.', 'Pesta Royale berikutnya sebentar lagi. Bersiaplah bertemu Royale dan menyebut namamu.'), tasks: [TASKS.posts(10), TASKS.people(2), TASKS.clothes(1)], reward: { money: 120, tokens: 25 } },
    },
    {
      gap: 6,
      versions: [
        { id: 'ch2-harbor-waiter', if: 'story:ch2:go-waiter', card: harbor('ch2-harbor-waiter', tx('You serve champagne. There\'s a cable on the same deck again, and you step over it. Later, on the dock, Royale asks, "Do I know you?"', 'Kamu menyajikan sampanye. Di dek yang sama ada kabel lagi, dan kamu melangkahinya. Setelah itu, di dermaga, Royale bertanya, "Kita pernah ketemu?"')) },
        { id: 'ch2-harbor-dock', if: 'story:ch2:go-dock', card: harbor('ch2-harbor-dock', tx('You\'re live on the dock when the yacht arrives. People there call your name. Royale hears it and walks over: "I know that name. Who are you?"', 'Kamu sedang live di dermaga saat yacht itu tiba. Orang-orang di sana memanggil namamu. Royale mendengarnya dan menghampirimu: "Gue pernah denger nama itu. Lo siapa?"')) },
        { id: 'ch2-harbor', card: harbor('ch2-harbor', tx('You\'re on the dock with Brian and Nadia when the yacht arrives. Brian shouts your name. Royale walks over: "I know that name. Who are you?"', 'Kamu di dermaga bersama Brian dan Nadia saat yacht itu tiba. Brian meneriakkan namamu. Royale menghampirimu: "Gue pernah denger nama itu. Lo siapa?"')) },
      ],
    },
  ],
  close: {
    memory: [
      [
        { if: 'story:ch2:fell', text: tx('You fell into the water again for {rival}.', 'Kamu jatuh ke air lagi demi video {rival}.') },
        { if: 'story:ch2:asked', text: tx('You made {rival} write your name.', '{rival} harus menulis namamu di videonya.') },
        { if: 'story:ch2:tricked', text: tx('{rival} left your name out of the video, but you kept going.', '{rival} tidak menulis namamu di videonya, tapi kamu tidak menyerah.') },
        { if: 'story:ch2:refused', text: tx('You said no to falling again.', 'Kamu menolak jatuh sekali lagi.') },
      ],
      [
        { if: 'story:ch2:exposed', text: tx('Now everyone knows the fall was planned.', 'Sekarang semua orang tahu kejadian itu direncanakan.') },
        { if: 'story:ch2:talked', text: tx('Royale told you the truth about the fall.', 'Royale mengakui yang sebenarnya soal kejadian itu.') },
        { if: 'story:ch2:kept', text: tx('The photo of the plan is still on your phone.', 'Foto rencana itu masih ada di HP-mu.') },
      ],
    ],
    helped: [
      { atLeast: 4, text: tx('The people you helped were all in the harbor, calling your name.', 'Orang-orang yang kamu bantu semuanya ada di pelabuhan, memanggil namamu.') },
      { atLeast: 1, text: tx('People you helped were in the harbor too.', 'Orang yang kamu bantu juga ada di pelabuhan.') },
    ],
    line: tx('{followers} people follow you, and they know your name. Now Royale knows it too.', '{followers} orang mengikutimu, dan mereka tahu namamu. Sekarang Royale juga tahu.'),
    button: tx('Continue', 'Lanjut'),
    about: tx('You and Brian look at your phone in his family\'s bakery. On the screen, somebody searches for your name, and your picture comes up first.', 'Kamu dan Brian melihat HP-mu di toko roti keluarganya. Di layar, seseorang mencari namamu, dan fotomu muncul paling atas.'),
  },
};

/** What the player's Flaunt bio says after the Chapter (Flaunt → Profile). {niche}: what they post about. */
export const BIO = {
  'story:ch2:kept-yacht': tx('Yes, I\'m the waiter from the yacht. I post about {niche}.', 'Iya, aku pelayan dari yacht itu. Aku posting soal {niche}.'),
  'story:ch2:own-name': tx('Hi, I\'m {name}. I post about {niche}.', 'Hai, aku {name}. Aku posting soal {niche}.'),
};
