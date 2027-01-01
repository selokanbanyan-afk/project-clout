// ───────────────────────────────────────────────────────────
// CHAPTER 2 · YACHT WAITER (ADR-120): from Day 7 to Micro. People know
// the video of the fall, but not the player's name.
//   1  Royale jokes about the player. Brian writes
//   2  an account that only knows the video comments under every post
//   3  the rival wants to film a second fall
//   4  at Micro: the first comment with the player's own name, and the bio
// Flags (read later in this Chapter, and by Chapter 5):
//   story:ch2:showed                       showed the account their posts: it is the one who uses their name
//   story:ch2:fell | asked | tricked | refused   the second video
//   story:ch2:kept-yacht | own-name        what the bio says (Flaunt → Profile)
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ───────────────────────────────────────────────────────────

import { tx } from '../../../text/language';
import { card, ch, said, type Chapter, type ChapterBeat, type ChapterPost } from './kit';

/** The account from part 2, and the one that recognized the player on Day 1 (data/story/tutorial.ts). */
const CLIP_ACCOUNT = '@saw.the.clip', FIRST_ACCOUNT = '@just.a.stranger';

const showPosts = (outcome: string) => ch(tx('Show them your posts', 'Tunjukkan post-mu'), outcome, { costSlots: 1, size: { fans: 2 }, flag: 'story:ch2:showed' });

/** The last part's card: the same choice after either comment. */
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
  fromDay: 7, tier: 'Nobody', until: 'Micro', skipFrom: 'Rising',
  goal: {
    text: tx('Help people learn your name', 'Buat orang-orang tahu namamu'),
    why: tx('Everyone calls you {yacht}. Reach 1,000 followers.', 'Semua orang memanggilmu {yacht}. Capai 1.000 followers.'),
    soon: tx('You reached 1,000 followers. The story continues soon.', 'Kamu sudah mencapai 1.000 followers. Ceritanya segera berlanjut.'),
  },
  parts: [
    { at: 0, versions: [{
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
      message: {
        from: 'brian',
        text: tx('royale just made a joke about you on flaunt. everyone calls you {yacht}, nobody says your name. are you ok?', 'royale baru aja bercanda soal kamu di flaunt. semua orang manggil kamu {yacht}, enggak ada yang sebut namamu. kamu enggak apa-apa?'),
        replies: [
          { id: 'funny', label: tx('It\'s a little funny', 'Agak lucu sih'), bond: 1, answers: [tx('ok, i laughed a little too. but i want people to know your name. keep posting!', 'hehe, aku juga ketawa sedikit. tapi aku mau orang-orang tahu namamu. terus posting ya!')] },
          { id: 'hurts', label: tx('No, it hurts', 'Enggak, aku sedih'), bond: 1, answers: [tx('i\'m sorry. people only saw one bad night. keep posting and they\'ll know your name. i saved you some bread', 'aku ikut sedih. orang-orang cuma lihat satu malam burukmu. terus posting, nanti mereka tahu namamu. aku simpan roti buat kamu ya')] },
          { id: 'whatever', label: tx('I don\'t care what they call me', 'Terserah mereka panggil aku apa'), bond: 0, answers: [tx('ok, but i care! you have a good name, and people should use it. keep posting', 'oke, tapi aku peduli loh! namamu bagus, orang-orang harus tahu. terus posting ya')] },
        ],
      },
    }] },
    { at: 0.33, versions: PART_2 },
    { at: 0.66, versions: [{
      id: 'ch2-again',
      card: card({
        id: 'ch2-again', with: 'rival', title: tx('Fall In Again?', 'Jatuh Sekali Lagi?'), cast: tx('{rival} with a camera and a waiter uniform', '{rival} membawa kamera dan seragam pelayan'), expression: 'Shocked', stage: { place: 'waterfront' },
        story: tx('{rival} got famous by filming your fall. Now {rival.she} wants to film it again, with you in a waiter uniform, and says you\'ll get followers too.', '{rival} jadi terkenal karena merekam kamu jatuh. Sekarang dia ingin merekamnya sekali lagi, dan kamu harus pakai seragam pelayan. Katanya followers-mu juga akan bertambah.'),
        choices: [
          ch(tx('Do it', 'Mau'), tx('You fall into the water three times until {rival} is happy. Many people watch the video, and they all call you "{yacht}".', 'Kamu jatuh ke air tiga kali sampai {rival} puas. Banyak yang menonton videonya, dan semuanya memanggilmu "{yacht}".'), { costSlots: 1, size: { fans: 2 }, bond: 2, flag: 'story:ch2:fell' }),
          ch(tx('Only with your name', 'Asal namamu ditulis'), tx('You fall in again. {rival} isn\'t happy about it, but {rival.she} writes your name in the caption, and people visit your profile.', 'Kamu jatuh sekali lagi. {rival} kurang senang, tapi dia menulis namamu di caption, dan orang-orang membuka profilmu.'), {
            costSlots: 1, size: { fans: 3 }, bond: -1, flag: 'story:ch2:asked',
            rolled: { bad: { outcome: tx('{rival} agrees and films you, but {rival.she} posts the video without your name. "Oh, I forgot," {rival.she} says. People laugh at you again.', '{rival} setuju dan merekammu, tapi dia memposting videonya tanpa namamu. "Oh, aku lupa," katanya. Orang-orang menertawakanmu lagi.'), size: { haters: 1 }, bond: -2, flag: 'story:ch2:tricked' } },
          }),
          ch(tx('Say no', 'Tolak'), tx('{rival} says you\'re missing a big chance, and leaves. You\'re glad you said no.', 'Kata {rival}, kamu melewatkan kesempatan besar, lalu dia pergi. Kamu lega sudah menolak.'), { change: { heat: -4 }, bond: -1, flag: 'story:ch2:refused' }),
        ],
      }),
    }] },
    { at: 1, versions: [
      {
        id: 'ch2-name-clip', if: 'story:ch2:showed', posts: [ROYALE_WHO],
        comment: said(CLIP_ACCOUNT, 'fan', tx('their name is {player.handle}, not {yacht}. look at their other posts too', 'namanya {player.handle}, bukan {yacht}. lihat post yang lain juga deh')),
        card: named('ch2-name-clip', tx('@saw.the.clip used to write "go back to the yacht". Today they told people your name. Brian is so happy. He asks what your bio should say now.', 'Dulu @saw.the.clip menulis "balik ke yacht sana". Hari ini dia memberi tahu orang-orang namamu. Brian senang sekali, lalu bertanya bio-mu mau diisi apa.')),
      },
      {
        id: 'ch2-name', posts: [ROYALE_WHO],
        comment: said(FIRST_ACCOUNT, 'fan', tx('their name is {player.handle}, not {yacht}. look at their other posts too', 'namanya {player.handle}, bukan {yacht}. lihat post yang lain juga deh')),
        card: named('ch2-name', tx('@just.a.stranger used to call you "{yacht}". Today they told people your name. Brian is so happy. He asks what your bio should say now.', 'Dulu @just.a.stranger memanggilmu "{yacht}". Hari ini dia memberi tahu orang-orang namamu. Brian senang sekali, lalu bertanya bio-mu mau diisi apa.')),
      },
    ] },
  ],
  close: {
    memory: [
      { if: 'story:ch2:fell', text: tx('You fell into the water again for {rival}, and people still called you "{yacht}".', 'Kamu jatuh ke air lagi demi video {rival}, dan orang-orang tetap memanggilmu "{yacht}".') },
      { if: 'story:ch2:asked', text: tx('You fell in again, but you made {rival} write your name.', 'Kamu jatuh sekali lagi, tapi {rival} harus menulis namamu.') },
      { if: 'story:ch2:tricked', text: tx('{rival} didn\'t write your name, but people learned it anyway.', '{rival} tidak menulis namamu, tapi orang-orang akhirnya tetap tahu.') },
      { if: 'story:ch2:refused', text: tx('You said no to falling in again.', 'Kamu menolak jatuh sekali lagi.') },
    ],
    line: tx('Now {followers} people follow you, and they know your name. Royale still doesn\'t know who you are.', 'Sekarang {followers} orang mengikutimu, dan mereka tahu namamu. Royale masih belum tahu siapa kamu.'),
    button: tx('Continue', 'Lanjut'),
    about: tx('You and Brian look at your phone in his family\'s bakery. On the screen, somebody searches for your name, and your picture comes up first.', 'Kamu dan Brian melihat HP-mu di toko roti keluarganya. Di layar, seseorang mencari namamu, dan fotomu muncul paling atas.'),
  },
};

/** What the player's Flaunt bio says after the Chapter (Flaunt → Profile). {niche}: what they post about. */
export const BIO = {
  'story:ch2:kept-yacht': tx('Yes, I\'m the waiter from the yacht. I post about {niche}.', 'Iya, aku pelayan dari yacht itu. Aku posting soal {niche}.'),
  'story:ch2:own-name': tx('Hi, I\'m {name}. I post about {niche}.', 'Hai, aku {name}. Aku posting soal {niche}.'),
};
