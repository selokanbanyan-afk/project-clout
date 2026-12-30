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
  Comedy: [tx('made this one myself', 'asli bikin sendiri ini'), tx('everyone\'s a comedian now', 'sekarang semua orang jadi komedian'), tx('part 2 because you asked', 'part 2 sesuai request'), tx('i did this joke first', 'aku duluan yang bikin lawakan ini')],
  Gaming: [tx('broke another controller 😭', 'stikku rusak lagi 😭'), tx('sorry chat, i was right', 'maaf chat, tapi aku yang bener'), tx('i used this strat first btw', 'aku duluan yang pake strat ini btw'), tx('i\'m not mad', 'aku nggak marah ya')],
  Travel: [tx('went here before it got popular', 'aku ke sini sebelum rame'), tx('one star. not worth it', 'bintang satu. nggak worth it'), tx('stop copying my trips lol', 'jangan nyontek itinerary-ku dong wkwk'), tx('you should go in march', 'paling enak ke sini bulan maret')],
  Sport: [tx('learned this from my page?', 'belajar dari akunku ya?'), tx('rest day, i earned it', 'rest day dulu, udah capek latihan'), tx('i was doing this workout first', 'aku duluan yang latihan kayak gini'), tx('new personal best 💪', 'rekor baru 💪')],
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
  P('sasha', 'Sasha', 'rival', { handle: '@sasha.slays', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: tx('Fashion. I wore it first.', 'Fashion. Aku yang pakai duluan.'), postKind: 'photo', captions: [tx('i start the trends here 💅', 'di sini aku yang mulai tren 💅'), tx('saved this look back in march', 'look ini udah kusimpan dari maret'), tx('outfit details in comments', 'detail outfit di komen ya'), tx('stop copying my outfits 🙂', 'jangan nyontek outfit-ku ya 🙂')], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'sasha', 'female'),
  P('simon', 'Simon', 'rival', { handle: '@simon.says.so', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: tx('Fashion. I did it first.', 'Fashion. Aku yang duluan.'), postKind: 'photo', captions: [tx('i started this trend btw', 'tren ini aku yang mulai btw'), tx('been planning this look since march', 'look ini udah aku rencanain dari maret'), tx('yes you can copy this one', 'yang ini boleh ditiru'), tx('the original one', 'yang asli')], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'simon', 'male'),

  // ── The Best Friend (one, by the player's body; S-D5). Small, posts snacks and pets. ──
  P('beth', 'Beth', 'bestFriend', { handle: '@beth.bakes.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: tx('Snacks and my cat 🐈', 'Camilan dan kucingku 🐈'), postKind: 'photo', captions: [tx('made 40 cookies this morning 🍪', 'tadi pagi bikin 40 kukis 🍪'), tx('bought the cat a new bed', 'beli kasur baru buat kucingku'), tx('so proud of my friend', 'bangga banget sama temenku'), tx('soup today, it\'s so cold', 'bikin sup, dingin banget hari ini')] }, 'beth', 'female'),
  P('brian', 'Brian', 'bestFriend', { handle: '@brian.eats.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: tx('Snacks and my dog 🐕', 'Camilan dan anjingku 🐕'), postKind: 'photo', captions: [tx('made 40 cookies this morning 🍪', 'tadi pagi bikin 40 kukis 🍪'), tx('bought the dog a new bed', 'beli kasur baru buat anjingku'), tx('so proud of my friend 🥹', 'bangga banget sama temenku 🥹'), tx('soup today, it\'s so cold', 'bikin sup, dingin banget hari ini')] }, 'brian', 'male'),

  // ── The creators v0.6 already had (unchanged; the first six post in rotation) ──
  P('lena', 'Lena', 'creator', { handle: '@lena.lifts', niche: 'Sport', repScore: 0.08, followerFactor: 1.1, bio: tx('Morning workouts and protein shakes! Come train with me!!', 'Olahraga pagi dan protein shake! Yuk latihan bareng!!'), postKind: 'video', inRotation: true, captions: [] }),
  P('rio', 'Rio', 'creator', { handle: '@rio.creates', niche: 'Comedy', repScore: 0.22, followerFactor: 0.8, bio: tx('Murals, comedy and my cat.', 'Mural, komedi, dan kucing.'), postKind: 'video', inRotation: true, captions: [] }),
  P('priya', 'Priya', 'creator', { handle: '@priya.paints', niche: 'Fashion', repScore: 0.08, followerFactor: 0.6, bio: tx('I paint clothes by hand. DM for orders.', 'Aku lukis baju pakai tangan. Order lewat DM.'), postKind: 'photo', inRotation: true, captions: [tx('the paint is still wet', 'catnya masih basah'), tx('this sleeve took 40 hours', 'satu lengan ini 40 jam ngerjainnya'), tx('the cat walked on my painting 😭', 'lukisanku diinjek kucing 😭'), tx('orders are open this week 🎨', 'order dibuka minggu ini 🎨')] }),
  P('june', 'June', 'creator', { handle: '@june.blooms', niche: 'Fashion', repScore: 0.2, followerFactor: 1.0, bio: tx('Linen, homemade bread and wildflowers.', 'Linen, roti bikinan sendiri, dan bunga liar.'), postKind: 'photo', inRotation: true, captions: [tx('a bee followed me all morning 🐝', 'diikutin lebah dari pagi 🐝'), tx('i just ironed this 😭', 'padahal baru disetrika 😭'), tx('wrote some letters today', 'hari ini nulis surat'), tx('drying flowers this week', 'minggu ini ngeringin bunga')] }),
  P('nova', 'Nova', 'creator', { handle: '@nova.void', niche: 'Gaming', repScore: 0.4, followerFactor: 2.4, bio: tx('I stream games. Live most nights.', 'Gue live main game. Hampir tiap malam.'), postKind: 'stream', inRotation: true, captions: [] }),
  P('theo', 'Theo', 'creator', { handle: '@theo.drip', niche: 'Fashion', repScore: 0.2, followerFactor: 0.9, bio: tx('Streetwear and sneakers.', 'Streetwear dan sneakers.'), postKind: 'video', inRotation: true, captions: [] }),

  // ── The old niche rivals, now ordinary creators (S-D5); handles kept ──
  P('joke-thief', 'Jax', 'creator', { handle: '@stolen.bits', niche: 'Comedy', repScore: 0.45, followerFactor: 1.3, bio: tx('Comedy. All my own jokes.', 'Komedi. Semua lawakan bikinan sendiri.'), postKind: 'video', captions: [] }, 'jax'),
  P('rage-streamer', 'Zed', 'creator', { handle: '@rage.quit.rex', niche: 'Gaming', repScore: 0.6, followerFactor: 1.4, bio: tx('GAMES. LIVE EVERY NIGHT.', 'MAIN GAME. LIVE TIAP MALAM.'), postKind: 'stream', captions: [] }, 'zed'),
  P('harsh-critic', 'Hugo', 'creator', { handle: '@zero.stars.ever', niche: 'Travel', repScore: 0.42, followerFactor: 1.2, bio: tx('Honest travel reviews.', 'Review tempat wisata, jujur.'), postKind: 'video', captions: [] }, 'hugo'),
  P('supplement-guru', 'Dez', 'creator', { handle: '@shake.guru', niche: 'Sport', repScore: 0.48, followerFactor: 1.6, bio: tx('Fitness tips and protein shakes!! DM me!!', 'Tips fitness dan protein shake!! DM aja!!'), postKind: 'video', captions: [] }, 'dez'),

  // ── New in v0.7 (Character v0.6's cast). PLACEHOLDER accounts. ──
  P('hana', 'Hana', 'creator', { handle: '@hana.min', niche: 'Fashion', repScore: 0.1, followerFactor: 0.7, bio: tx('Simple clothes in three colors.', 'Baju simpel, cuma tiga warna.'), postKind: 'photo', captions: [tx('cleaning out my closet', 'lagi beres-beres lemari'), tx('wore this on monday too', 'senin juga pake ini'), tx('same outfit, different day', 'outfit sama, beda hari'), tx('day 90 of not buying clothes', 'hari ke-90 nggak beli baju')] }),
  P('imani', 'Imani', 'creator', { handle: '@imani.elegance', niche: 'Fashion', repScore: 0.09, followerFactor: 1.6, bio: tx('Elegant looks, tailored to fit.', 'Gaya elegan, dijahit pas di badan.'), postKind: 'photo', captions: [tx('just back from the tailor', 'baru diambil dari penjahit'), tx('pearls today', 'hari ini pakai mutiara'), tx('my tailor is the best', 'penjahitku memang terbaik'), tx('always iron your collar', 'jangan lupa setrika kerahnya')] }),
  P('felix', 'Felix', 'creator', { handle: '@felix.found.it', niche: 'Fashion', repScore: 0.18, followerFactor: 0.5, bio: tx('Vintage and secondhand clothes.', 'Baju vintage dan thrift.'), postKind: 'video', captions: [] }),
  P('kofi', 'Kofi', 'creator', { handle: '@kofi.suits', niche: 'Fashion', repScore: 0.1, followerFactor: 2.0, bio: tx('Suits and good shoes.', 'Jas dan sepatu bagus.'), postKind: 'photo', captions: [tx('no occasion, just felt like it', 'nggak ada acara, lagi pengen aja'), tx('thursday suit', 'setelan hari kamis'), tx('wearing my dad\'s old watch', 'pakai jam lama punya ayah'), tx('teaching my nephew to tie a tie', 'ngajarin ponakan pasang dasi')] }),
  P('min', 'Min', 'creator', { handle: '@min.layers', niche: 'Fashion', repScore: 0.2, followerFactor: 1.4, bio: tx('Layers, all year.', 'Layering sepanjang tahun.'), postKind: 'video', captions: [] }),
  P('kiki', 'Kiki', 'creator', { handle: '@kiki.glitter', niche: 'Fashion', repScore: 0.38, followerFactor: 1.1, bio: tx('Glitter on everything ✨', 'Semuanya pakai glitter ✨'), postKind: 'video', captions: [] }),
  P('lux', 'Lux', 'creator', { handle: '@lux.lace', niche: 'Fashion', repScore: 0.6, followerFactor: 1.8, bio: tx('Bows, lace and spikes.', 'Pita, renda, dan spike.'), postKind: 'photo', captions: [tx('felt cute 🖤', 'lagi suka outfit ini 🖤'), tx('made this bow myself', 'pitanya bikin sendiri'), tx('not in the mood today 🖤', 'lagi nggak mood 🖤'), tx('my grandma made the lace', 'rendanya buatan nenekku')] }),
  P('dae', 'Dae', 'creator', { handle: '@dae.edge', niche: 'Gaming', repScore: 0.36, followerFactor: 1.2, bio: tx('Ranked at 3 a.m. and good outfits.', 'Main ranked jam 3 pagi. Outfit tetap keren.'), postKind: 'stream', captions: [] }),
  P('raven', 'Raven', 'creator', { handle: '@raven.rolls', niche: 'Gaming', repScore: 0.2, followerFactor: 0.7, bio: tx('Cozy horror games. Come hang out.', 'Main game horor santai. Mampir ya.'), postKind: 'stream', captions: [] }),
  P('ash', 'Ash', 'creator', { handle: '@ash.afk', niche: 'Gaming', repScore: 0.26, followerFactor: 0.3, bio: tx('Small streamer. I read every message.', 'Streamer kecil. Semua chat aku baca.'), postKind: 'stream', captions: [] }),
  P('sam', 'Sam', 'creator', { handle: '@sam.says.hi', niche: 'Comedy', repScore: 0.15, followerFactor: 0.4, bio: tx('Short videos about everyday problems.', 'Video pendek soal masalah sehari-hari.'), postKind: 'video', captions: [] }),
  P('bea', 'Bea', 'creator', { handle: '@bea.giggles', niche: 'Comedy', repScore: 0.1, followerFactor: 0.6, bio: tx('Videos about my messy life.', 'Video soal hidup gue yang berantakan.'), postKind: 'video', captions: [] }),
  P('ivy', 'Ivy', 'creator', { handle: '@ivy.after.dark', niche: 'Comedy', repScore: 0.4, followerFactor: 0.9, bio: tx('Comedy from my haunted house.', 'Komedi dari rumah gue yang berhantu.'), postKind: 'video', captions: [] }),
  P('cruz', 'Cruz', 'creator', { handle: '@cruz.control', niche: 'Comedy', repScore: 0.24, followerFactor: 1.5, bio: tx('Comedy sketches with my grandma.', 'Video komedi bareng nenekku.'), postKind: 'video', captions: [] }),
  P('arjun', 'Arjun', 'creator', { handle: '@arjun.abroad', niche: 'Travel', repScore: 0.16, followerFactor: 0.9, bio: tx('Traveling the world with one bag.', 'Keliling dunia bawa satu tas.'), postKind: 'video', captions: [] }),
  P('wren', 'Wren', 'creator', { handle: '@wren.wanders', niche: 'Travel', repScore: 0.06, followerFactor: 0.5, bio: tx('Small towns by train.', 'Keliling kota kecil naik kereta.'), postKind: 'photo', captions: [tx('missed the bus so i walked', 'ketinggalan bus, jadi jalan kaki'), tx('got lost, found this', 'nyasar, malah nemu ini'), tx('a lady on the train shared her sandwich with me 🥹', 'ibu di kereta bagi rotinya ke aku 🥹'), tx('nobody knows me here and i love it', 'di sini nggak ada yang kenal aku, enak banget')] }),
  P('sol', 'Sol', 'creator', { handle: '@sol.signal', niche: 'Travel', repScore: 0.22, followerFactor: 1.3, bio: tx('Gadget reviews on the road.', 'Review gadget sambil jalan-jalan.'), postKind: 'video', captions: [] }),
  P('otto', 'Otto', 'creator', { handle: '@otto.postcards', niche: 'Travel', repScore: 0.08, followerFactor: 0.8, bio: tx('I send a postcard from every town.', 'Aku kirim kartu pos dari tiap kota.'), postKind: 'photo', captions: [tx('postcard 212', 'kartu pos ke-212'), tx('asked for directions, made a friend', 'nanya jalan, malah dapet temen'), tx('not sure where this is but it\'s nice', 'nggak tau ini di mana, tapi bagus'), tx('sent myself a postcard', 'ngirim kartu pos buat diri sendiri')] }),
  P('noor', 'Noor', 'creator', { handle: '@noor.sketches', niche: 'Travel', repScore: 0.12, followerFactor: 0.6, bio: tx('I draw the places where I eat.', 'Aku gambar tempat-tempat aku makan.'), postKind: 'photo', captions: [tx('a lady gave me a free orange today', 'hari ini dikasih jeruk gratis sama ibu-ibu'), tx('spilled tea on this page 😭', 'halamannya ketumpahan teh 😭'), tx('drew the waiter too', 'mas pelayannya aku gambar juga'), tx('last page of this sketchbook', 'halaman terakhir buku sketsa ini')] }),
  P('marcus', 'Marcus', 'creator', { handle: '@marcus.moves', niche: 'Sport', repScore: 0.18, followerFactor: 2.4, bio: tx('Basketball and sprints. I train every morning.', 'Basket dan sprint. Latihan tiap pagi.'), postKind: 'video', captions: [] }),
  P('tori', 'Tori', 'creator', { handle: '@tori.trains', niche: 'Sport', repScore: 0.08, followerFactor: 1.0, bio: tx('I run track. Cheering for everyone!!', 'Aku pelari. Semangat buat semuanya!!'), postKind: 'video', captions: [] }),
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
