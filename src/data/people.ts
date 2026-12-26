// ─────────────────────────────────────────────────────────────
// PEOPLE (M11 social system, S1; decisions S-D1 to S-D11 in the
// project's claude/v0.7-decision-log.md). Everyone the player can
// know is one Person: a name, a look the v0.6 rig can draw, and
// roles. Everyone here also has a Flaunt account (decision 1:
// relationships need a character model and an account).
//
// The rival is Sasha for a female player and Simon for a male one,
// and is the one rival in every niche (S-D5). The Best Friend is
// Beth or Brian, the same way. The four old niche rivals are
// ordinary creators now.
//
// `repScore` is the account's own hater share, the same measure
// as the player's reputation (S-D4): bandForScore() turns it into
// a band. Ids, handles and captions of the original 11 creators
// are unchanged, so saves and events keep working.
//
// SAFE TO EXPERIMENT: names, handles, bios, captions, niches,
// sizes and reputations are placeholders (names come later).
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { PEOPLE_LOOKS, type PersonLook } from './peopleLooks';
import { lookFromV06, rigCharacter, type BodyId, type CharacterLook } from './character';

export type PersonKind = 'creator' | 'rival' | 'bestFriend';
export type PostKind = 'photo' | 'video' | 'stream';

export type Account = {
  handle: string;
  niche: string;
  /** The account's own hater share (0–1); its reputation band comes from it. */
  repScore: number;
  /** Followers as a multiple of the player's (rivals track the player, SD 2.8). */
  followerFactor: number;
  /** A fixed follower count instead of a multiple (the Best Friend is small and stays small). */
  fixedFollowers?: number;
  bio: string;
  postKind: PostKind;
  /**
   * Their own words, on every other picture they post, in turn (game/feed.ts): the picture can be anywhere, so never
   * name a place. Empty for people who post videos and streams: those captions follow the clip (data/videoClips.ts).
   */
  captions: string[];
  /** Posts in the feed's daily rotation (the six creators v0.6 already had). The rest join through following (S2). */
  inRotation?: boolean;
  /** The rival only: captions by the player's niche (the rival works in whatever niche the player does). */
  nicheCaptions?: Record<string, string[]>;
};

/** The rival's habits in each niche, taken from the four niche rivals v0.6 had (copier, rage streamer, critic, guru). */
const RIVAL_NICHE_CAPTIONS: Record<string, string[]> = {
  Comedy: [tx('original joke. do not search it', 'lawakan orisinal. jangan dicari'), tx('everyone\'s funny now, apparently', 'semua orang mendadak lucu ya sekarang'), tx('i was doing this bit before you had wifi', 'gue udah ngelawak gini sebelum lo punya wifi'), tx('they laughed harder at mine. just saying', 'punya gue ketawanya lebih kenceng. info aja')],
  Gaming: [tx('the controller is broken again. nothing to do with me', 'stiknya rusak lagi. nggak ada hubungannya sama gue'), tx('chat is wrong and i have a spreadsheet', 'chat salah, dan gue punya datanya'), tx('i invented that strat. look it up. don\'t look it up', 'gue yang nemuin strat itu. cek aja. eh jangan dicek'), tx('not mad. this is just how i type', 'nggak marah. emang gini ngetiknya')],
  Travel: [tx('i went before it was a whole thing', 'gue ke situ sebelum rame'), tx('one star. the napkin was damp', 'bintang satu. tisunya lembap'), tx('some of us book. some of us copy itineraries', 'ada yang nyusun trip sendiri. ada yang nyontek itinerary'), tx('you had to be there. in march. with me', 'harusnya lo ke sana pas maret. bareng gue')],
  Sport: [tx('nice form. where\'d you learn it, my page?', 'form-nya bagus. belajar di mana, akun gue?'), tx('rest day. i can afford one', 'rest day. gue sih bisa santai'), tx('did this workout first, but go off', 'gue duluan sih, tapi silakan'), tx('the results speak. i also speak', 'hasilnya bicara sendiri. gue juga bicara')],
};

export type Person = {
  id: string;
  name: string;
  kind: PersonKind;
  /** Which player body this person belongs to (the rival and the Best Friend are one of two). */
  forBody?: 'female' | 'male';
  look: PersonLook;
  account: Account;
  /** M11 S4: open to dating, or not interested (so not everyone is available). */
  romance: 'open' | 'closed';
};

/** M11 S4: people who aren't interested in dating the player. PLACEHOLDER: the team decides. */
const NOT_INTERESTED = new Set(['lena', 'theo', 'otto', 'noor', 'sol', 'felix', 'marcus', 'harsh-critic', 'supplement-guru']);

const P = (id: string, name: string, kind: PersonKind, account: Account, lookId = id, forBody?: 'female' | 'male'): Person =>
  ({ id, name, kind, forBody, look: PEOPLE_LOOKS[lookId], account, romance: NOT_INTERESTED.has(id) ? 'closed' : 'open' });

export const PEOPLE: Person[] = [
  // ── The rival (one, by the player's body; S-D5) ──
  P('sasha', 'Sasha', 'rival', { handle: '@sasha.slays', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: tx('First to wear it. Screenshots available on request.', 'Yang pertama pake. Ada screenshot-nya kalau mau.'), postKind: 'photo', captions: [tx('trend? i AM the trend 💅', 'tren? gue TRENNYA 💅'), tx('had this look saved since march. just so we\'re clear', 'look ini udah gue simpen dari maret. biar jelas aja'), tx('some of you study me like an exam', 'ada yang belajar dari gue kayak mau ujian'), tx('if you saw this somewhere else, no you didn\'t 🙂', 'kalo pernah liat ini di tempat lain, salah liat kali 🙂')], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'sasha', 'female'),
  P('simon', 'Simon', 'rival', { handle: '@simon.says.so', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: tx('Did it first. Will bring it up.', 'Duluan. Dan bakal gue bahas terus.'), postKind: 'photo', captions: [tx('trend? you mean me', 'tren? maksudnya gue?'), tx('had this look saved since march. just so we\'re clear', 'look ini udah gue simpen dari maret. biar jelas aja'), tx('some of you study me like an exam', 'ada yang belajar dari gue kayak mau ujian'), tx('if you saw this somewhere else, no you didn\'t', 'kalo pernah liat ini di tempat lain, salah liat kali')], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'simon', 'male'),

  // ── The Best Friend (one, by the player's body; S-D5). Small, posts snacks and pets. ──
  P('beth', 'Beth', 'bestFriend', { handle: '@beth.bakes.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: tx('Snacks, my cat, and your biggest fan.', 'Camilan, kucingku, dan fans nomor satumu.'), postKind: 'photo', captions: [tx('made 40 cookies. there are 6 cookies', 'bikin 40 kukis. sisa 6 kukis'), tx('the cat has chosen the box the bed came in', 'kucingnya milih kardusnya, bukan kasurnya'), tx('my friend made a thing and i\'m telling everyone', 'temenku bikin sesuatu dan aku cerita ke semua orang'), tx('soup weather. i don\'t make the rules', 'cuacanya cuaca sup. bukan aku yang nentuin')] }, 'beth', 'female'),
  P('brian', 'Brian', 'bestFriend', { handle: '@brian.eats.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: tx('Snacks, my dog, and your biggest fan.', 'Camilan, anjingku, dan fans nomor satumu.'), postKind: 'photo', captions: [tx('made 40 cookies. there are 6 cookies', 'bikin 40 kukis. sisa 6 kukis'), tx('bought the dog a bed. he sleeps next to it', 'beliin anjing kasur. dia tidurnya di sebelah kasur'), tx('my friend made a thing and i\'m telling everyone 🥹', 'temenku bikin sesuatu dan aku cerita ke semua orang 🥹'), tx('soup weather. i don\'t make the rules', 'cuacanya cuaca sup. bukan aku yang nentuin')] }, 'brian', 'male'),

  // ── The creators v0.6 already had (unchanged; the first six post in rotation) ──
  P('lena', 'Lena', 'creator', { handle: '@lena.lifts', niche: 'Sport', repScore: 0.08, followerFactor: 1.1, bio: tx('Morning workouts and very loud protein shakes.', 'Olahraga pagi dan blender protein yang berisik.'), postKind: 'video', inRotation: true, captions: [] }),
  P('rio', 'Rio', 'creator', { handle: '@rio.creates', niche: 'Comedy', repScore: 0.22, followerFactor: 0.8, bio: tx('Murals, bits, and one judgmental cat.', 'Mural, komedi, dan satu kucing tukang nge-judge.'), postKind: 'video', inRotation: true, captions: [] }),
  P('priya', 'Priya', 'creator', { handle: '@priya.paints', niche: 'Fashion', repScore: 0.08, followerFactor: 0.6, bio: tx('I paint on clothes. Slow fashion, fast replies.', 'Gue ngelukis di baju. Slow fashion, balesnya cepet.'), postKind: 'photo', inRotation: true, captions: [tx('paint is still wet. don\'t hug me', 'catnya masih basah. jangan peluk gue'), tx('forty hours on one sleeve and i\'d do it again', 'empat puluh jam buat satu lengan, dan gue mau lagi'), tx('got paint on the cat. the cat has been signed', 'kucingnya kena cat. sekalian gue tanda tangan'), tx('orders are open til i panic 🎨', 'order dibuka sampe gue panik 🎨')] }),
  P('june', 'June', 'creator', { handle: '@june.blooms', niche: 'Fashion', repScore: 0.2, followerFactor: 1.0, bio: tx('Linen, bread and wildflowers, all year.', 'Linen, roti, dan bunga liar, sepanjang tahun.'), postKind: 'photo', inRotation: true, captions: [tx('a bee followed me all morning. we\'re friends now 🐝', 'dari pagi diikutin lebah. sekarang kita temenan 🐝'), tx('yes i ironed linen. no it didn\'t matter', 'iya gue setrika linennya. nggak, nggak ngaruh'), tx('wrote three letters today. actual paper', 'nulis tiga surat hari ini. pake kertas beneran'), tx('my bag is 80% dried flowers', 'isi tas gue 80% bunga kering')] }),
  P('nova', 'Nova', 'creator', { handle: '@nova.void', niche: 'Gaming', repScore: 0.4, followerFactor: 2.4, bio: tx('Big channel. Bigger opinions.', 'Channel gede. Opini lebih gede.'), postKind: 'stream', inRotation: true, captions: [] }),
  P('theo', 'Theo', 'creator', { handle: '@theo.drip', niche: 'Fashion', repScore: 0.2, followerFactor: 0.9, bio: tx('Streetwear and way too many sneakers.', 'Streetwear dan sneakers yang kebanyakan.'), postKind: 'video', inRotation: true, captions: [] }),

  // ── The old niche rivals, now ordinary creators (S-D5); handles kept ──
  P('joke-thief', 'Jax', 'creator', { handle: '@stolen.bits', niche: 'Comedy', repScore: 0.45, followerFactor: 1.3, bio: tx('I had that idea too. An hour after you.', 'Gue juga kepikiran itu. Sejam setelah lo.'), postKind: 'video', captions: [] }, 'jax'),
  P('rage-streamer', 'Zed', 'creator', { handle: '@rage.quit.rex', niche: 'Gaming', repScore: 0.6, followerFactor: 1.4, bio: tx('Live every night until something breaks.', 'Live tiap malam sampai ada yang rusak.'), postKind: 'stream', captions: [] }, 'zed'),
  P('harsh-critic', 'Hugo', 'creator', { handle: '@zero.stars.ever', niche: 'Travel', repScore: 0.42, followerFactor: 1.2, bio: tx('Two stars is a compliment.', 'Bintang dua itu pujian.'), postKind: 'video', captions: [] }, 'hugo'),
  P('supplement-guru', 'Dez', 'creator', { handle: '@shake.guru', niche: 'Sport', repScore: 0.48, followerFactor: 1.6, bio: tx('Tell me your problem. The answer is a shake.', 'Masalah lo apa? Jawabannya protein shake.'), postKind: 'video', captions: [] }, 'dez'),

  // ── New in v0.7 (Character v0.6's cast). PLACEHOLDER accounts. ──
  P('hana', 'Hana', 'creator', { handle: '@hana.min', niche: 'Fashion', repScore: 0.1, followerFactor: 0.7, bio: tx('Three colors, one wardrobe, nothing extra.', 'Tiga warna, satu lemari, nggak lebih.'), postKind: 'photo', captions: [tx('threw out one thing today. felt amazing', 'buang satu barang hari ini. lega banget'), tx('wore this monday too. that\'s the point', 'senin juga pake ini. emang itu intinya'), tx('my friends say i own one outfit. i own eleven of it', 'kata temen baju gue cuma satu. padahal ada sebelas, sama semua'), tx('day 90 of no buying. window shopping is legal', 'hari ke-90 nggak belanja. liat-liat boleh')] }),
  P('imani', 'Imani', 'creator', { handle: '@imani.elegance', niche: 'Fashion', repScore: 0.09, followerFactor: 1.6, bio: tx('Tailoring is a love language.', 'Jahitan rapi itu bahasa cinta.'), postKind: 'photo', captions: [tx('had it taken in half an inch. life changing', 'dikecilin satu senti. hidup gue berubah'), tx('pearls on a tuesday, because it\'s tuesday', 'pake mutiara hari selasa, karena ini selasa'), tx('my tailor knows more secrets than my therapist', 'penjahit gue tau lebih banyak rahasia dari psikolog gue'), tx('iron your collar. that\'s it, that\'s the advice', 'setrika kerahnya. udah, itu aja sarannya')] }),
  P('felix', 'Felix', 'creator', { handle: '@felix.found.it', niche: 'Fashion', repScore: 0.18, followerFactor: 0.5, bio: tx('Everything I wear is older than me.', 'Semua yang gue pake lebih tua dari gue.'), postKind: 'video', captions: [] }),
  P('kofi', 'Kofi', 'creator', { handle: '@kofi.suits', niche: 'Fashion', repScore: 0.1, followerFactor: 2.0, bio: tx('Suits, shoes, standards.', 'Jas, sepatu, standar.'), postKind: 'photo', captions: [tx('no, it isn\'t a special occasion. good morning', 'nggak ada acara apa-apa. selamat pagi'), tx('a stranger asked who died. nobody. it\'s thursday', 'ada yang nanya siapa yang meninggal. nggak ada. ini kamis'), tx('my dad\'s watch, my own time', 'jam bokap, waktu gue sendiri'), tx('taught my nephew to tie a tie. he\'s four. it\'s going well', 'ngajarin ponakan pasang dasi. umurnya empat. lancar kok')] }),
  P('min', 'Min', 'creator', { handle: '@min.layers', niche: 'Fashion', repScore: 0.2, followerFactor: 1.4, bio: tx('If I\'m not overheating I\'m underdressed.', 'Kalau belum gerah, berarti belum cukup lapis.'), postKind: 'video', captions: [] }),
  P('kiki', 'Kiki', 'creator', { handle: '@kiki.glitter', niche: 'Fashion', repScore: 0.38, followerFactor: 1.1, bio: tx('Glitter is a neutral.', 'Glitter itu warna netral.'), postKind: 'video', captions: [] }),
  P('lux', 'Lux', 'creator', { handle: '@lux.lace', niche: 'Fashion', repScore: 0.6, followerFactor: 1.8, bio: tx('Bows and studs. Yes, together.', 'Pita dan paku. Iya, sekaligus.'), postKind: 'photo', captions: [tx('someone\'s mom crossed the street. compliment', 'ada ibu-ibu nyebrang ngindarin gue. pujian sih'), tx('the bow is load-bearing', 'pitanya bukan hiasan. pitanya fondasi'), tx('i can be sweet. i\'m choosing not to 🖤', 'bisa kok manis. lagi nggak mau aja 🖤'), tx('my grandma did the lace. she says hi and also grow up', 'rendanya buatan nenek. katanya salam, dan dewasa dikit')] }),
  P('dae', 'Dae', 'creator', { handle: '@dae.edge', niche: 'Gaming', repScore: 0.36, followerFactor: 1.2, bio: tx('Ranked at 3 a.m. Dressed for it.', 'Ranked jam 3 pagi. Outfit-nya siap.'), postKind: 'stream', captions: [] }),
  P('raven', 'Raven', 'creator', { handle: '@raven.rolls', niche: 'Gaming', repScore: 0.2, followerFactor: 0.7, bio: tx('Cozy horror games and too many candles.', 'Game horor santai dan kebanyakan lilin.'), postKind: 'stream', captions: [] }),
  P('ash', 'Ash', 'creator', { handle: '@ash.afk', niche: 'Gaming', repScore: 0.26, followerFactor: 0.3, bio: tx('Small streamer. I read every message.', 'Streamer kecil. Semua chat gue baca.'), postKind: 'stream', captions: [] }),
  P('sam', 'Sam', 'creator', { handle: '@sam.says.hi', niche: 'Comedy', repScore: 0.15, followerFactor: 0.4, bio: tx('Small problems, filmed seriously.', 'Masalah kecil, direkam dengan serius.'), postKind: 'video', captions: [] }),
  P('bea', 'Bea', 'creator', { handle: '@bea.giggles', niche: 'Comedy', repScore: 0.1, followerFactor: 0.6, bio: tx('I look organized. I am not.', 'Keliatannya rapi. Aslinya nggak.'), postKind: 'video', captions: [] }),
  P('ivy', 'Ivy', 'creator', { handle: '@ivy.after.dark', niche: 'Comedy', repScore: 0.4, followerFactor: 0.9, bio: tx('I live in a haunted cottage. Rent is great.', 'Tinggal di rumah berhantu. Sewanya murah.'), postKind: 'video', captions: [] }),
  P('cruz', 'Cruz', 'creator', { handle: '@cruz.control', niche: 'Comedy', repScore: 0.24, followerFactor: 1.5, bio: tx('Sketches with my abuela. She writes the good ones.', 'Sketsa bareng nenek gue. Yang lucu itu ide dia.'), postKind: 'video', captions: [] }),
  P('arjun', 'Arjun', 'creator', { handle: '@arjun.abroad', niche: 'Travel', repScore: 0.16, followerFactor: 0.9, bio: tx('One bag. Any country. Ask me about socks.', 'Satu tas, negara mana aja. Tanya gue soal kaus kaki.'), postKind: 'video', captions: [] }),
  P('wren', 'Wren', 'creator', { handle: '@wren.wanders', niche: 'Travel', repScore: 0.06, followerFactor: 0.5, bio: tx('Small towns, slow trains, big skies.', 'Kota kecil, kereta lambat, langit luas.'), postKind: 'photo', captions: [tx('missed the bus and it was the best part', 'ketinggalan bus, malah jadi bagian terbaiknya'), tx('the map was wrong. thank you, map', 'petanya salah. makasih, peta'), tx('a lady on the train gave me half her sandwich 🥹', 'ibu di kereta ngasih setengah rotinya ke gue 🥹'), tx('nobody here has heard of me. 10/10', 'di sini nggak ada yang kenal gue. 10/10')] }),
  P('sol', 'Sol', 'creator', { handle: '@sol.signal', niche: 'Travel', repScore: 0.22, followerFactor: 1.3, bio: tx('Gadgets, airports, sunsets.', 'Gadget, bandara, senja.'), postKind: 'video', captions: [] }),
  P('otto', 'Otto', 'creator', { handle: '@otto.postcards', niche: 'Travel', repScore: 0.08, followerFactor: 0.8, bio: tx('One postcard from every town.', 'Satu kartu pos dari tiap kota.'), postKind: 'photo', captions: [tx('postcard 212. the stamp cost more than lunch', 'kartu pos ke-212. prangkonya lebih mahal dari makan siang'), tx('asked for directions, got a life story', 'nanya jalan, dapetnya cerita hidup'), tx('i don\'t know where this is. lovely though', 'nggak tau ini di mana. bagus tapi'), tx('mailed one to myself so there\'s something waiting at home', 'ngirim satu buat diri sendiri, biar ada yang nungguin di rumah')] }),
  P('noor', 'Noor', 'creator', { handle: '@noor.sketches', niche: 'Travel', repScore: 0.12, followerFactor: 0.6, bio: tx('I draw the places I eat.', 'Gue gambar tempat gue makan.'), postKind: 'photo', captions: [tx('orange lady gave me a free orange so now i have to draw the orange', 'dikasih jeruk gratis sama ibunya, jadi wajib gue gambar jeruknya'), tx('spilled tea on page 40. page 40 is better now', 'halaman 40 ketumpahan teh. malah makin bagus'), tx('the waiter asked if he\'s in the drawing. he is now', 'mas pelayannya nanya dia ada di gambar nggak. sekarang ada'), tx('sketchbook\'s full. so am i', 'buku sketsa penuh. perut gue juga')] }),
  P('marcus', 'Marcus', 'creator', { handle: '@marcus.moves', niche: 'Sport', repScore: 0.18, followerFactor: 2.4, bio: tx('Hoops, sprints, and alarms I regret.', 'Basket, sprint, dan alarm yang gue sesali.'), postKind: 'video', captions: [] }),
  P('tori', 'Tori', 'creator', { handle: '@tori.trains', niche: 'Sport', repScore: 0.08, followerFactor: 1.0, bio: tx('Track, braids, and yelling nice things at you.', 'Lari, kepang, dan neriakin lo pake kata-kata baik.'), postKind: 'video', captions: [] }),
];

export function findPerson(id: string): Person | undefined {
  return PEOPLE.find((p) => p.id === id);
}

/**
 * The player's rival: Sasha for every player (lead, Dec 17; replaces S-D5's rival by body).
 * Simon is kept for the rivals planned per tier (not built yet). The body is still passed
 * so a later rule can use it.
 */
export function rivalIdFor(_body?: string): string {
  return 'sasha';
}

/** The player's Best Friend: Brian for every player (lead, Dec 17). Beth is kept, unused for now. */
export function bestFriendIdFor(_body?: string): string {
  return 'brian';
}

const drawnLooks = new Map<string, ReturnType<typeof rigCharacter> & { dressed: boolean }>();
/** A person as the drawing code takes them: their v0.6 look in Neon terms (M12-4), and what they wear. */
export function personCharacter(p: Person): ReturnType<typeof rigCharacter> & { dressed: boolean } {
  let hit = drawnLooks.get(p.id);
  if (!hit) { hit = { ...rigCharacter(lookFromV06(p.look), p.look.wardrobe), dressed: true }; drawnLooks.set(p.id, hit); }
  return hit;
}

/** A person's body type (Feminine, Masculine or Neutral), from their converted look: shown on their profile. */
export function personBody(id: string): BodyId | undefined {
  const p = findPerson(id);
  return p ? personCharacter(p).look.body : undefined;
}

/** A person's pronouns, for text that names the rival or the Best Friend. */
export function pronounsFor(p: Person): { she: string; her: string; hers: string } {
  return p.look.body === 'male' ? { she: 'he', her: 'him', hers: 'his' } : { she: 'she', her: 'her', hers: 'her' };
}

// ── The story cast (M13): people in the story who have no Flaunt account yet ──

/** Someone the story draws (a Neon look and what they wear) but who is not in the network. */
export type StoryPerson = { id: string; name: string; handle: string; look: CharacterLook; wear: string[] };

/**
 * Royale (M13 cold open): an Icon, about 30 million followers. A look, a name and a handle (for the
 * story's post on day 1, data/feed.ts STORY_FEED); the account, more posts and pronouns come with Chapter 2. Glamorous, a little too much (decision 4).
 * PLACEHOLDER: the lead approves the look from a picture.
 */
export const ROYALE: StoryPerson = {
  id: 'royale', name: 'Royale', handle: '@royale',
  look: {
    body: 'neutral', build: 'slim', skin: 'tone7',
    face: { shape: 'heart', eyes: 'cat', iris: 'amber', brows: 'sharp', nose: 'button', lips: 'full', lipColor: 'red', beard: 'none', marks: ['stars'], liner: 'wing', shadow: 'rose' },
    hair: { id: 'big_curls', color: 'platinum', color2: 'pink', fx: 'tips' },
  },
  wear: ['k-dress-sequin-mini', 'k-jacket-fur-white', 'k-heels-pump-burgundy', 'van-statement-sunglasses', 'k-necklace-pearls', 'k-watch-gold-bracelet'],
};

export const STORY_CAST: StoryPerson[] = [ROYALE];
