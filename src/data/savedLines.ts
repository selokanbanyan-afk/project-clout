// ─────────────────────────────────────────────────────────────
// SAVED LINES (ADR-110): sentences the game builds and then STORES in
// the save: posts about the player, "Shared history", and what moved a
// post (My posts). They live here, not inside the code that uses them,
// so a save opened in the other language can find both sides of them
// (game/savedLanguage.ts). The {words} are filled with `fill`.
//
// A new sentence that ends up in a save belongs here.
// SAFE TO EDIT: the words, both languages. Keep the {words}.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';

/** Captions of posts the game writes itself. */
export const POST_LINES = {
  work: tx('{job} today 📸 my feet hurt', '{job} hari ini 📸 kaki pegel banget'),
  tier: tx('{name} just reached {tier}! 🎉', '{name} baru saja mencapai {tier}! 🎉'),
  meltdown: tx('MELTDOWN: {event}. Everyone is talking about it.', 'MELTDOWN: {event}. Semua orang membahasnya.'),
  liked: tx('{name} is now {band}. People like you more.', '{name} sekarang {band}. Orang-orang makin suka kamu.'),
  disliked: tx('{name} is now {band}. People like you less.', '{name} sekarang {band}. Orang-orang makin tidak suka kamu.'),
  duelWon: tx('{name} wins this week\'s Duel {score}', '{name} menang Duel minggu ini {score}'),
  duelLost: tx('{name} wins the Duel {score}', '{name} menang Duel {score}'),
  /** Only for a headline whose words no longer exist in the game. */
  news: tx('Everyone is talking about {name} today', '{name} lagi ramai dibahas hari ini'),
  offer: tx('{brand} is looking for creators again: {type}. Apply in your Inbox.', '{brand} mencari kreator lagi: {type}. Lamar lewat Inbox.'),
  rivalDeal: tx('{brand} sent me this because i post on time 💅', 'dikirimin {brand} karena posting tepat waktu 💅'),
  rivalCopy: tx('{trend} done properly', '{trend} versi yang bener'),
  couple: tx('me and {who} are dating now 💞', 'aku sama {who} udah jadian 💞'),
  trend: tx('Trending today in {niche}', 'Tren hari ini di {niche}'),
};

/** What stands in "Shared history". */
export const HISTORY_LINES = {
  bestFriends: tx('Best friends since forever', 'Sahabat sejak dulu'),
  said: tx('You said "{reply}"', 'Kamu bilang "{reply}"'),
  date: tx('Date: {place}', 'Kencan: {place}'),
  hungOut: tx('Hung out: {place}', 'Nongkrong: {place}'),
  ranInto: tx('Ran into you: {what}', 'Ketemu kamu: {what}'),
  couple: tx('You became a couple', 'Kalian jadian'),
  kiss: tx('A kiss', 'Ciuman'),
  hug: tx('A hug', 'Pelukan'),
  missed: tx('You missed a hangout', 'Kamu tidak datang nongkrong'),
  theyEnded: tx('They ended it', 'Dia minta putus'),
  askedFollow: tx('Followed you back after you asked', 'Follow balik setelah kamu minta'),
  request: tx('You did their request', 'Kamu memenuhi permintaannya'),
  gotThere: tx('You got to the {place} first', 'Kamu lebih dulu sampai di {place}'),
  ignoredMove: tx('You ignored their move again', 'Kamu mengabaikannya lagi'),
};

/** What moved a post (My posts). */
export const FACTOR_LINES = {
  secondNiche: tx('Fits {niche}, your second niche ({dots})', 'Cocok dengan {niche}, niche keduamu ({dots})'),
  niche: tx('Fits your niche ({dots})', 'Cocok dengan niche-mu ({dots})'),
  trait: tx('{trait} trait', 'Sifat {trait}'),
  equipment: tx('Equipment', 'Peralatan'),
  grade: tx('Outfit grade', 'Kelas outfit'),
  repeat: tx('Outfit worn recently', 'Outfit baru saja dipakai'),
  trend: tx('#{tag} (day {day})', '#{tag} (hari {day})'),
  trendAgain: tx('#{tag} (day {day}, used this week)', '#{tag} (hari {day}, sudah dipakai minggu ini)'),
  fatigue: tx('Post {n} today: people are tired', 'Post ke-{n} hari ini: penonton bosan'),
  home: tx('Your home (furniture, niche items, perk)', 'Rumahmu (furnitur, barang niche, bonus)'),
  editor: tx('Your editor', 'Editormu'),
  collab: tx('Collab with {who}', 'Collab dengan {who}'),
  raid: tx('{who}\'s raid', 'Raid dari {who}'),
  pet: tx('{pet} is in the photo', '{pet} ada di foto'),
  petAgain: tx('Another pet photo so soon', 'Foto peliharaan lagi, terlalu cepat'),
  first: tx('You were there before {who}', 'Kamu lebih dulu dari {who}'),
  series: tx('Part {n} of 3', 'Bagian {n} dari 3'),
  danger: tx('Danger Heat: the feed hides you', 'Heat Danger: feed menyembunyikanmu'),
  neutral: tx('Neutral: caption', 'Netral: caption'),
  sound: tx('Trending sound', 'Sound yang sedang tren'),
  engagement: tx('Engagement (last 7 days)', 'Engagement (7 hari terakhir)'),
  crowd: tx('{who}\'s {band} crowd', 'Penonton {who} ({band})'),
  strength: tx('{niche} strength', 'Keunggulan {niche}'),
  rebuilding: tx('Rebuilding after a rebrand', 'Mulai lagi setelah rebranding'),
  automatic: tx('Automatic (reduced rewards)', 'Otomatis (hasil berkurang)'),
};

/** Words these lines had in earlier versions, in either language → the line they are now. Changed a line above? Add its old words here. */
export const OLD_LINES: [old: string, now: string][] = [
  ['You made it official', HISTORY_LINES.couple],
  ["You didn't notice. Again", HISTORY_LINES.ignoredMove],
  ['Kamu nggak sadar. Lagi', HISTORY_LINES.ignoredMove],
  ['{niche} fit, second niche ({dots})', FACTOR_LINES.secondNiche],
  ['Cocok dengan {niche}, niche kedua ({dots})', FACTOR_LINES.secondNiche],
  ['Your home (furniture, niche pieces, perk)', FACTOR_LINES.home],
  ['There before {who}', FACTOR_LINES.first],
  ['Duluan dari {who}', FACTOR_LINES.first],
  ['Lebih dulu dari {who}', FACTOR_LINES.first],
  ['Mystery Van', tx('Yin and Yang Van', 'Van Yin dan Yang')],
  ['Boutique', tx('Clothing store', 'Toko baju')],
  ['Butik', tx('Clothing store', 'Toko baju')],
  ['Electronics store', tx('Equipment store', 'Toko peralatan')],
  ['Toko elektronik', tx('Equipment store', 'Toko peralatan')],
];
