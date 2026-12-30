// ─────────────────────────────────────────────────────────────
// COMMENTS under posts (SD 2.12). Fans, haters and bots, coloured
// teal, lavender and grey (Bible 5.6).
//
// Two kinds of lines:
//   COMMENTS    fit under ANY post: never name a colour, a garment, a
//               place or a time of day here.
//   SITUATIONS  only shown under posts they fit (a gym post, a stream,
//               an ad…). `situationsFor` says which fit; about half of
//               a post's comments come from here (game/helpers.ts).
//
// Voice: real people typing (docs/WRITING_GUIDE.md). Not everyone is
// funny. English first, then Indonesian (gue/lo). SAFE TO EXPERIMENT:
// add as many lines as you like.
// ─────────────────────────────────────────────────────────────

import { pickLanguage, tx } from '../text/language';
import type { LocationId } from './locations';

export type CommentKind = 'fan' | 'hater' | 'bot';

/** The kinds Comment Check sorts (public/minigames/src/comment-check.js): two kinds of fan, two kinds of hater, bots. */
export type DutyKind = 'fan' | 'ask' | 'critic' | 'troll' | 'bot';
const ASKS = /^(where|what|how (do|did|long|much)|which|when|gimana|kapan|di mana|berapa)\b|\?+["\s]*$/i;
/** Nothing to answer in these: only an insult. Both languages, since a post keeps the language it was written in. */
const ONLY_INSULTS = /who asked|ratio|\bmid\b|nobody:|embarrassing|audacity|idiot|unfollow|get a job|clout chasing|bring back shame|cousin does this|your peak|two weeks|that's it|wasting my data|siapa yang nanya|b aja|cari kerja|pansos|rasa malu|sepupu gue|puncak karier|dua minggu|gitu doang|kuota gue|flop|waste of time|buang2 kuota|🥱/i;

/** Which kind a real comment is in Comment Check: a fan with a question, a critic to win over, or a troll to block. */
export function dutyKind(c: { kind: CommentKind; text: string }): DutyKind {
  if (c.kind === 'fan') return ASKS.test(c.text) ? 'ask' : 'fan';
  if (c.kind === 'hater') return ONLY_INSULTS.test(c.text) ? 'troll' : 'critic';
  return 'bot';
}

/** Who writes: a handle is matched to a line by the post, so the same person says different things. */
export const COMMENTERS: Record<CommentKind, string[]> = {
  fan: [
    '@pixie.fan', '@mo.loves', '@kit.kat', '@sol.sun', '@june.bugg', '@lil.bean', '@nora.not.nora', '@bestie.brigade', '@averagejoan', '@dumpling.irl', '@just.maya',
    '@tired.but.here', '@snack.goblin', '@ok.lina', '@wavy.dave', '@rae.of.light', '@hey.its.gus', '@moss.girl', '@benji.b', '@late.reply', '@toast.enjoyer', '@fern.gully',
    ...pickLanguage<string[]>(['@kels.xo', '@big.tony.jr', '@quietmia', '@aunt.carol62'], ['@dinda.kecil', '@bang.jarwo', '@rizkyy.ajaa', '@bu.endang62', '@anakkost.id', '@sarah.wkwk']),
  ],
  hater: [
    '@meh.mike', '@not.impressed', '@ratio.king', '@side.eye', '@touch.grass.pls', '@unbothered.ish', '@ok.and', '@actually.phil', '@zzz.next', '@facts.only', '@burner.4471',
    '@no.offense.but', '@seen.better', '@grumble.bee', '@devils.adv', '@old.account.deleted',
    ...pickLanguage<string[]>(['@greg.has.notes', '@wellactually'], ['@netijen.maha.benar', '@akun.kedua', '@kritik.membangun', '@jujur.aja.nih']),
  ],
  bot: ['@grow.fast99', '@free.prizes', '@crypto.cat', '@hot.singles.near', '@promo.official.real', '@user83920175', '@earn.from.home', '@verify.badge.help'],
};

export const COMMENTS: Record<CommentKind, string[]> = {
  fan: [
    tx('what do you edit with', 'ngeditnya pake apa kak?'),
    tx('how do you post so much', 'kok bisa rajin posting sih?'),
    tx('how long did this take', 'bikinnya berapa lama?'),
    tx('when\'s the next one', 'kapan post lagi kak?'),
    tx('ok this ATE', 'KEREN BGT'),
    tx('saving this', 'izin save ya kak'),
    tx('this made my day', 'jadi seneng liatnya'),
    tx('how are you so good at this', 'kok bisa sebagus ini sih?'),
    tx('obsessed', 'sukaaa'),
    tx('sending this to my sister', 'gue kirim ke kakak gue'),
    tx('first', 'pertama'),
    tx('the face 😭', 'mukanya 😭'),
    tx('needed this today, ty', 'pas bgt lagi butuh ini, makasih kak'),
    tx('can i use this as my wallpaper', 'boleh jadiin wallpaper ga kak?'),
    tx('why is nobody talking about this', 'kok sepi sih, padahal bagus'),
    tx('Finally a new post!!', 'akhirnya post lagi!!'),
    tx('love love love', 'suka bgttt'),
    tx('You never miss', 'keren terus kak'),
    tx('you\'re getting so good', 'makin jago aja kak'),
    tx('crying 😭', 'nangis 😭'),
    tx('hi from work 👋', 'hadir kak 👋'),
    tx('part 2 pls', 'part 2 dong kak'),
    tx('so underrated', 'harusnya lebih rame ini'),
    tx('omg i love this so much', 'ih gemes bgt'),
    tx('been on your page for 20 minutes lol', 'udah 20 menit di akun ini wkwk'),
    tx('ignore the haters ❤️', 'jangan dengerin haters ya kak ❤️'),
    tx('this one\'s my favorite', 'ini favoritku'),
    tx('my mom loves this', 'mamaku suka ini'),
    tx('so real', 'relate bgt'),
    tx('teach me pls', 'ajarin dong kak'),
    tx('🔥🔥🔥', '🔥🔥🔥'),
    tx('wow ok', 'wih'),
  ],
  hater: [
    tx('who asked', 'siapa yang nanya'),
    tx('trying way too hard', 'caper bgt'),
    tx('mid', 'b aja'),
    tx('ok and?', 'terus?'),
    tx('flop', 'flop'),
    tx('everyone posts this now', 'pada post ginian semua sekarang'),
    tx('stop showing up on my feed', 'lewat mulu di beranda gue'),
    tx('how does this have likes', 'kok ada yang like ya'),
    tx('unfollowing', 'unfollow ah'),
    tx('my little cousin does this better', 'sepupu gue yang SD lebih jago'),
    tx('you used to be better', 'mending yang dulu'),
    tx('waste of time', 'buang2 kuota'),
    tx('so fake', 'settingan'),
    tx('These likes are bots', 'like-nya bot semua nih'),
    tx('copied from someone else', 'niru orang lain ini mah'),
    tx('why the face', 'kenapa mukanya gitu'),
    tx('everyone\'s a creator now 🙄', 'semua orang jadi kreator sekarang 🙄'),
    tx('no offense but this is boring', 'maaf ya kak, tapi bosenin'),
    tx('i dont get the hype', 'bagusnya di mana sih'),
    tx('this is cringe', 'malu sendiri liatnya'),
    tx('y\'all are too nice', 'pada baik bgt sih di sini'),
    tx('🥱', '🥱'),
  ],
  bot: [
    tx('Nice Post!! 10K Real Followers, check bio 🔥🔥', 'Postingan bagus kak!! 10K followers aktif, cek bio 🔥🔥'),
    tx('CONGRATS you won!! 🎁 Claim prize at link in bio', 'SELAMAT anda terpilih!! 🎁 Klaim hadiah di link bio'),
    tx('Great post! DM for collab $$$', 'Halo kak, minat kerja sama? DM ya $$$'),
    tx('Hello dear 🌹 Message me', 'Hai 🌹 boleh kenalan?'),
    tx('I made $5,000 this week, ask me how 📈', 'Dapat 5 juta seminggu, tanya saya caranya 📈'),
    tx('Your account will be DELETED. Verify here ⚠️', 'Akun anda akan DIHAPUS. Verifikasi di sini ⚠️'),
    tx('Work from home, $400/day. Ask me how', 'Kerja dari rumah 3jt/hari, tanya aku caranya'),
    tx('Wow amazing 😍😍😍', 'Mantap gan 👍👍👍'),
    tx('Great content dear 👍 visit my page', 'Kontennya bagus sekali 👍 mampir ke profil saya ya'),
  ],
};

/** Lines that are only true about the player: never under other creators' posts. */
export const ABOUT_PLAYER: { fan: string[]; hater: string[] } = {
  fan: [
    tx('been here since 40 followers, so proud', 'udah di sini dari 40 followers, bangga bgt'),
    tx('wait are you the yacht waiter', 'eh ini yang di yacht itu kan?'),
    tx('you replied to me once 🥹', 'komenku pernah dibales 🥹'),
    tx('how are you not famous yet', 'kok belum terkenal sih'),
    tx('you\'ve come so far since the yacht', 'dari yacht sampe sini, keren kak'),
  ],
  hater: [
    tx('the yacht was your peak', 'puncak karier lo tuh yang di yacht'),
    tx('get a job', 'cari kerja sana'),
    tx('you changed', 'udah berubah ya sekarang'),
    tx('gone in two weeks', 'dua minggu lagi juga ilang'),
  ],
};

export type Situation = 'home' | 'food' | 'nature' | 'shopping' | 'quiet' | 'gym' | 'fancy' | 'video' | 'stream' | 'collab' | 'ad' | 'work' | 'milestone' | 'trend' | 'unboxing';

type Lines = { fan: string[]; hater: string[] };

export const SITUATIONS: Record<Situation, Lines> = {
  home: {
    fan: [
      tx('your place is so cozy', 'rumahnya nyaman bgt'),
      tx('more home posts pls', 'banyakin post di rumah dong'),
      tx('can we get a room tour', 'room tour dong kak'),
      tx('I wanna live here', 'pengen tinggal di situ'),
    ],
    hater: [
      tx('so boring', 'bosenin'),
      tx('clean your room', 'beresin dulu kamarnya'),
      tx('do you ever go outside', 'ga pernah keluar rumah ya'),
    ],
  },
  food: {
    fan: [
      tx('now im hungry', 'jadi laper'),
      tx('what did you order', 'itu pesen apa kak?'),
      tx('Take me with you next time', 'ajak aku dong kak'),
      tx('was it good?', 'enak ga kak?'),
    ],
    hater: [
      tx('just eat it already', 'makan aja kali'),
      tx('that place is overrated', 'tempatnya overrated'),
      tx('your food\'s getting cold', 'keburu dingin tuh'),
    ],
  },
  nature: {
    fan: [
      tx('so prettyyy', 'bagus bgt tempatnya'),
      tx('i need to go outside more', 'jadi pengen jalan2'),
      tx('wheres this', 'ini di mana kak?'),
      tx('is it always this empty?', 'emang sepi gitu ya?'),
    ],
    hater: [
      tx('seen better', 'biasa aja tempatnya'),
      tx('went all the way there for a photo', 'jauh2 cuma buat foto'),
      tx('hope you took your trash home', 'sampahnya bawa pulang ya'),
    ],
  },
  shopping: {
    fan: [
      tx('what did you buy', 'jadi beli apa kak?'),
      tx('i want everything 😭', 'mau semuanya 😭'),
      tx('omg i used to work there', 'gue pernah kerja di situ'),
      tx('haul when??', 'haul-nya kapan??'),
    ],
    hater: [
      tx('didn\'t even buy anything', 'numpang foto doang'),
      tx('must be nice having money', 'enak ya banyak duit'),
      tx('All you do is shop', 'belanja mulu'),
    ],
  },
  quiet: {
    fan: [
      tx('so calming', 'adem bgt liatnya'),
      tx('i should be studying 😭', 'harusnya gue belajar 😭'),
      tx('are you allowed to take pics there', 'emang boleh foto di situ kak?'),
    ],
    hater: [
      tx('people are trying to focus in there', 'orang lagi pada fokus lho'),
      tx('you didn\'t even look around', 'cuma numpang foto kan'),
    ],
  },
  gym: {
    fan: [
      tx('ok fine i\'ll go tomorrow', 'iya iya besok gue nge-gym'),
      tx('drop the routine pls', 'spill latihannya dong kak'),
      tx('im tired just watching', 'liatnya aja capek'),
    ],
    hater: [
      tx('wipe it down after', 'abis dipake dilap ya'),
      tx('People are waiting btw', 'yang lain ngantri tuh'),
      tx('do you even work out', 'latihannya kapan'),
    ],
  },
  fancy: {
    fan: [
      tx('you look so rich', 'auranya orang kaya'),
      tx('how did you get in', 'kok bisa masuk situ kak?'),
    ],
    hater: [
      tx('they let anyone in now', 'siapa aja boleh masuk ya sekarang'),
      tx('took a pic and left', 'abis foto langsung pulang pasti'),
      tx('pretending to be rich', 'sok kaya'),
    ],
  },
  video: {
    fan: [
      tx('watched this like 5 times', 'udah nonton 5x'),
      tx('THE END 😭', 'endingnya 😭'),
      tx('the first part lmaooo', 'awalnya ngakak'),
      tx('why did i watch the whole thing lol', 'kok gue nonton sampe abis wkwk'),
    ],
    hater: [
      tx('skipped', 'skip'),
      tx('that\'s it?', 'gitu doang?'),
      tx('want my ten seconds back', 'balikin 10 detik gue'),
    ],
  },
  stream: {
    fan: [
      tx('chat was so funny today', 'chat-nya rame bgt tadi'),
      tx('missed it live 😭', 'yah ketinggalan live-nya 😭'),
      tx('You read my message!!', 'pesan gue dibaca!!'),
    ],
    hater: [
      tx('so boring i left', 'bosen, gue keluar'),
      tx('your mic is so bad', 'mic-nya jelek bgt'),
      tx('like 4 people watching', 'yang nonton cuma 4 orang'),
    ],
  },
  collab: {
    fan: [
      tx('MY TWO FAVORITES', 'DUA-DUANYA FAVORIT AKU'),
      tx('didn\'t know you two were friends', 'baru tau kalian temenan'),
      tx('do another one pls', 'collab lagi dong'),
      tx('are you two dating??', 'ini pacaran apa gimana??'),
    ],
    hater: [
      tx('only one of you is good', 'yang bagus cuma satu'),
      tx('only here for the other one', 'gue ke sini demi yang sebelah'),
      tx('clout chasing', 'pansos'),
    ],
  },
  ad: {
    fan: [
      tx('get that money!!', 'cuan terus kak!!'),
      tx('is it actually good tho?', 'beneran bagus ga kak?'),
      tx('ok im buying it', 'auto beli'),
    ],
    hater: [
      tx('another ad', 'iklan lagi'),
      tx('you\'d say anything for money', 'demi duit ya'),
      tx('you don\'t even use it', 'pasti ga pernah dipake'),
    ],
  },
  work: {
    fan: [
      tx('you served me today, so nice!', 'tadi aku dilayanin kakak, ramah bgt'),
      tx('hard worker 👏', 'semangat kerjanya kak 👏'),
      tx('dont forget to rest', 'jangan lupa istirahat ya'),
    ],
    hater: [
      tx('thought you were famous', 'katanya terkenal'),
      tx('I\'d never hire you', 'gue mah ga bakal nerima lo kerja'),
    ],
  },
  milestone: {
    fan: [
      tx('DESERVED', 'PANTES BGT'),
      tx('WE DID ITTT', 'YEAYYY'),
      tx('so proud of you 🥹', 'bangga bgt 🥹'),
      tx('congrats!!', 'selamat kak!!'),
    ],
    hater: [tx('how many are bots tho', 'yang bot berapa tuh')],
  },
  trend: {
    fan: [
      tx('best one of this trend', 'paling bagus dari semua yang ikut tren ini'),
      tx('ok now i get this trend', 'oh baru ngerti tren ini'),
      tx('was waiting for you to do this one', 'udah nungguin kakak ikutan'),
    ],
    hater: [
      tx('this trend is over', 'trennya udah basi'),
      tx('not you too', 'ikut2an mulu'),
      tx('do something original', 'bikin yang beda kek'),
    ],
  },
  unboxing: {
    fan: [
      tx('I GASPED', 'kaget gue'),
      tx('i always get the same one 😭', 'gue dapetnya itu mulu 😭'),
      tx('open another one', 'buka satu lagi dong'),
    ],
    hater: [
      tx('waste of money', 'buang2 duit'),
      tx('you\'ll never use it', 'ujung2nya ga kepake'),
    ],
  },
};

const PLACE_SITUATION: Partial<Record<LocationId, Situation>> = {
  home: 'home',
  park: 'nature', 'city-park': 'nature', 'public-park': 'nature', garden: 'nature', beach: 'nature', waterfront: 'nature', camping: 'nature',
  'cafe-terrace': 'food', 'night-market': 'food', cafe: 'food', restaurant: 'food', bakery: 'food', 'pizza-place': 'food',
  thrift: 'shopping', stores: 'shopping', 'shopping-mall': 'shopping', boutique: 'shopping', 'furniture-store': 'shopping', 'electronics-store': 'shopping',
  library: 'quiet', museum: 'quiet',
  gym: 'gym',
  rooftop: 'fancy', 'hotel-lobby': 'fancy', landmark: 'fancy',
};

/** What a post is, as far as its commenters can see. */
export type CommentContext = { kind?: string; actionId?: string; at?: string; trendTag?: string; ad?: boolean; /** The player's own post. */ player?: boolean; /** News of a new tier. */ milestone?: boolean };

/** The situations whose lines make sense under this post. */
export function situationsFor(c: CommentContext): Situation[] {
  const out: Situation[] = [];
  if (c.milestone) return ['milestone'];
  if (c.kind === 'work') return ['work'];
  if (c.kind === 'event') return [];
  if (c.kind === 'stream') out.push('stream');
  if (c.kind === 'video') out.push('video');
  if (c.actionId === 'collab') out.push('collab');
  if (c.actionId === 'unboxing') out.push('unboxing');
  if (c.ad || c.kind === 'sponsored') out.push('ad');
  if (c.trendTag) out.push('trend');
  const place = PLACE_SITUATION[c.at as LocationId];
  if (place) out.push(place);
  return out;
}

/** The right moderation move for each kind (placeholder scoring for the mini-game). */
export const BEST_MOVE: Record<CommentKind, 'Block' | 'Reply' | 'Like'> = { fan: 'Like', hater: 'Reply', bot: 'Block' };
