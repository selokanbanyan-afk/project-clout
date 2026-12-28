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
  Comedy: [tx('this is an original joke, so please don\'t search for it', 'ini lawakan orisinal, jadi jangan dicari ya'), tx('everyone thinks they\'re funny now', 'semua orang mendadak ngerasa lucu sekarang'), tx('i was doing this bit before you had wifi', 'gue udah ngelawak gini sebelum lo punya wifi'), tx('they laughed harder at my version', 'yang versi gue ketawanya lebih kenceng')],
  Gaming: [tx('my controller is broken again and it wasn\'t my fault', 'stik gue rusak lagi dan itu bukan salah gue'), tx('chat is wrong and i have a spreadsheet to prove it', 'chat salah, dan gue punya datanya'), tx('i came up with that strat first', 'gue yang pertama nemuin strat itu'), tx('i\'m not mad, this is just how i type', 'gue nggak marah, emang gini cara ngetik gue')],
  Travel: [tx('i went there before it got popular', 'gue ke situ sebelum rame'), tx('one star because the napkin was damp', 'bintang satu karena tisunya lembap'), tx('i plan my own trips and other people copy my itinerary', 'gue nyusun trip sendiri, orang lain nyontek itinerary gue'), tx('you should have gone in march when i did', 'harusnya lo ke sana pas maret, kayak gue')],
  Sport: [tx('nice form, did you learn it from my page?', 'form-nya bagus, belajar dari akun gue ya?'), tx('taking a rest day because i\'ve earned it', 'hari ini rest day, gue udah pantes istirahat'), tx('i did this workout first, but go ahead', 'gue duluan yang latihan ini, tapi silakan'), tx('my results are better, and i\'ll keep saying so', 'hasil gue lebih bagus, dan bakal gue omongin terus')],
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
  P('sasha', 'Sasha', 'rival', { handle: '@sasha.slays', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: tx('I post fashion, and I wear everything first.', 'Gue posting fashion, dan selalu pake duluan.'), postKind: 'photo', captions: [tx('i start the trends here 💅', 'di sini gue yang mulai tren 💅'), tx('i\'ve had this look saved since march, so i didn\'t copy anyone', 'look ini udah gue simpen dari maret, jadi gue nggak nyontek siapa-siapa'), tx('some of you study my posts like it\'s for an exam', 'ada yang belajar dari post gue kayak mau ujian'), tx('if you saw this look somewhere else, they copied me 🙂', 'kalo pernah liat look ini di tempat lain, itu nyontek gue 🙂')], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'sasha', 'female'),
  P('simon', 'Simon', 'rival', { handle: '@simon.says.so', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: tx('I post fashion, and I always did it first.', 'Gue posting fashion, dan selalu gue yang duluan.'), postKind: 'photo', captions: [tx('i\'m the one who started this trend', 'gue yang mulai tren ini'), tx('i\'ve had this look saved since march, so i didn\'t copy anyone', 'look ini udah gue simpen dari maret, jadi gue nggak nyontek siapa-siapa'), tx('some of you study my posts like it\'s for an exam', 'ada yang belajar dari post gue kayak mau ujian'), tx('if you saw this look somewhere else, they copied me', 'kalo pernah liat look ini di tempat lain, itu nyontek gue')], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'simon', 'male'),

  // ── The Best Friend (one, by the player's body; S-D5). Small, posts snacks and pets. ──
  P('beth', 'Beth', 'bestFriend', { handle: '@beth.bakes.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: tx('I post my snacks and my cat. I\'m your biggest fan.', 'Aku posting camilan dan kucingku. Aku fans nomor satumu.'), postKind: 'photo', captions: [tx('i baked 40 cookies and already ate 34 of them', 'aku bikin 40 kukis dan udah habis 34'), tx('i bought the cat a bed and she sleeps in the box instead', 'kucingku dibeliin kasur, tapi tidurnya malah di kardusnya'), tx('my friend made something and i\'m telling everyone about it', 'temenku bikin sesuatu dan aku cerita ke semua orang'), tx('it\'s cold today, so i\'m making soup', 'hari ini dingin, jadi aku bikin sup')] }, 'beth', 'female'),
  P('brian', 'Brian', 'bestFriend', { handle: '@brian.eats.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: tx('I post my snacks and my dog. I\'m your biggest fan.', 'Aku posting camilan dan anjingku. Aku fans nomor satumu.'), postKind: 'photo', captions: [tx('i baked 40 cookies and already ate 34 of them', 'aku bikin 40 kukis dan udah habis 34'), tx('i bought the dog a bed and he sleeps next to it', 'anjingku dibeliin kasur, tapi dia tidurnya di sebelah kasur'), tx('my friend made something and i\'m telling everyone about it 🥹', 'temenku bikin sesuatu dan aku cerita ke semua orang 🥹'), tx('it\'s cold today, so i\'m making soup', 'hari ini dingin, jadi aku bikin sup')] }, 'brian', 'male'),

  // ── The creators v0.6 already had (unchanged; the first six post in rotation) ──
  P('lena', 'Lena', 'creator', { handle: '@lena.lifts', niche: 'Sport', repScore: 0.08, followerFactor: 1.1, bio: tx('I post morning workouts and protein shakes.', 'Gue posting olahraga pagi dan protein shake.'), postKind: 'video', inRotation: true, captions: [] }),
  P('rio', 'Rio', 'creator', { handle: '@rio.creates', niche: 'Comedy', repScore: 0.22, followerFactor: 0.8, bio: tx('I paint murals, film comedy and post my cat.', 'Gue bikin mural, video komedi, dan posting kucing gue.'), postKind: 'video', inRotation: true, captions: [] }),
  P('priya', 'Priya', 'creator', { handle: '@priya.paints', niche: 'Fashion', repScore: 0.08, followerFactor: 0.6, bio: tx('I paint on clothes by hand and I reply fast.', 'Gue ngelukis baju pake tangan, dan balesnya cepet.'), postKind: 'photo', inRotation: true, captions: [tx('the paint is still wet, so don\'t hug me', 'catnya masih basah, jadi jangan peluk gue'), tx('this sleeve took forty hours and i\'d do it again', 'satu lengan ini empat puluh jam, dan gue mau bikin lagi'), tx('i got paint on the cat while working today', 'kucing gue kena cat pas gue kerja tadi'), tx('orders are open for this week 🎨', 'order dibuka minggu ini 🎨')] }),
  P('june', 'June', 'creator', { handle: '@june.blooms', niche: 'Fashion', repScore: 0.2, followerFactor: 1.0, bio: tx('I post linen clothes, homemade bread and wildflowers.', 'Gue posting baju linen, roti buatan sendiri, dan bunga liar.'), postKind: 'photo', inRotation: true, captions: [tx('a bee followed me around all morning 🐝', 'dari pagi gue diikutin lebah 🐝'), tx('i ironed my linen and it\'s already wrinkled', 'linennya udah gue setrika, tapi udah kusut lagi'), tx('i wrote three letters on real paper today', 'hari ini nulis tiga surat di kertas beneran'), tx('my bag is full of dried flowers', 'tas gue isinya bunga kering semua')] }),
  P('nova', 'Nova', 'creator', { handle: '@nova.void', niche: 'Gaming', repScore: 0.4, followerFactor: 2.4, bio: tx('I stream games and share my opinions on them.', 'Gue live main game dan ngasih opini soal game-nya.'), postKind: 'stream', inRotation: true, captions: [] }),
  P('theo', 'Theo', 'creator', { handle: '@theo.drip', niche: 'Fashion', repScore: 0.2, followerFactor: 0.9, bio: tx('I post streetwear and my sneaker collection.', 'Gue posting streetwear dan koleksi sneakers gue.'), postKind: 'video', inRotation: true, captions: [] }),

  // ── The old niche rivals, now ordinary creators (S-D5); handles kept ──
  P('joke-thief', 'Jax', 'creator', { handle: '@stolen.bits', niche: 'Comedy', repScore: 0.45, followerFactor: 1.3, bio: tx('I make comedy. People say I copy, but I had the idea too.', 'Gue bikin komedi. Katanya nyontek, padahal gue juga kepikiran.'), postKind: 'video', captions: [] }, 'jax'),
  P('rage-streamer', 'Zed', 'creator', { handle: '@rage.quit.rex', niche: 'Gaming', repScore: 0.6, followerFactor: 1.4, bio: tx('I stream games every night, and I get angry when I lose.', 'Gue live main game tiap malam, dan gue ngamuk kalau kalah.'), postKind: 'stream', captions: [] }, 'zed'),
  P('harsh-critic', 'Hugo', 'creator', { handle: '@zero.stars.ever', niche: 'Travel', repScore: 0.42, followerFactor: 1.2, bio: tx('I review travel spots, and I rarely give more than two stars.', 'Gue review tempat wisata, dan jarang ngasih lebih dari dua bintang.'), postKind: 'video', captions: [] }, 'hugo'),
  P('supplement-guru', 'Dez', 'creator', { handle: '@shake.guru', niche: 'Sport', repScore: 0.48, followerFactor: 1.6, bio: tx('I post fitness tips and recommend a shake for everything.', 'Gue posting tips fitness dan nyaranin protein shake buat semuanya.'), postKind: 'video', captions: [] }, 'dez'),

  // ── New in v0.7 (Character v0.6's cast). PLACEHOLDER accounts. ──
  P('hana', 'Hana', 'creator', { handle: '@hana.min', niche: 'Fashion', repScore: 0.1, followerFactor: 0.7, bio: tx('I dress in three colors and own very few clothes.', 'Gue cuma pake tiga warna dan baju gue dikit.'), postKind: 'photo', captions: [tx('i threw out one thing today and it felt amazing', 'hari ini gue buang satu barang dan rasanya lega banget'), tx('i wore this on monday too, because i like repeating outfits', 'senin juga gue pake ini, karena gue suka ngulang outfit'), tx('my friends think i own one outfit, but i own eleven of the same one', 'kata temen baju gue cuma satu, padahal ada sebelas yang sama'), tx('day 90 of not buying any clothes', 'hari ke-90 nggak beli baju sama sekali')] }),
  P('imani', 'Imani', 'creator', { handle: '@imani.elegance', niche: 'Fashion', repScore: 0.09, followerFactor: 1.6, bio: tx('I post elegant outfits with perfect tailoring.', 'Gue posting outfit elegan dengan jahitan rapi.'), postKind: 'photo', captions: [tx('i had this taken in half an inch and it fits so much better', 'baju ini gue kecilin satu senti dan jadi jauh lebih pas'), tx('i\'m wearing pearls on a normal tuesday', 'gue pake mutiara di hari selasa biasa'), tx('i tell my tailor more than i tell my therapist', 'gue lebih banyak curhat ke penjahit daripada ke psikolog'), tx('my one style tip is to iron your collar', 'satu tips gaya dari gue, setrika kerahnya')] }),
  P('felix', 'Felix', 'creator', { handle: '@felix.found.it', niche: 'Fashion', repScore: 0.18, followerFactor: 0.5, bio: tx('I find secondhand clothes that are older than me.', 'Gue nyari baju bekas yang lebih tua dari gue.'), postKind: 'video', captions: [] }),
  P('kofi', 'Kofi', 'creator', { handle: '@kofi.suits', niche: 'Fashion', repScore: 0.1, followerFactor: 2.0, bio: tx('I post suits and shoes for people who like to dress up.', 'Gue posting jas dan sepatu buat yang suka tampil rapi.'), postKind: 'photo', captions: [tx('i\'m not dressed up for anything, this is just my morning', 'nggak ada acara apa-apa, ini outfit pagi gue biasa'), tx('a stranger thought i was going to a funeral, but it\'s just thursday', 'ada yang ngira gue mau melayat, padahal cuma hari kamis'), tx('i\'m wearing my dad\'s old watch today', 'hari ini gue pake jam lama punya bokap'), tx('i\'m teaching my four-year-old nephew to tie a tie', 'gue lagi ngajarin ponakan umur empat tahun pasang dasi')] }),
  P('min', 'Min', 'creator', { handle: '@min.layers', niche: 'Fashion', repScore: 0.2, followerFactor: 1.4, bio: tx('I post outfits with as many layers as possible.', 'Gue posting outfit dengan layer sebanyak mungkin.'), postKind: 'video', captions: [] }),
  P('kiki', 'Kiki', 'creator', { handle: '@kiki.glitter', niche: 'Fashion', repScore: 0.38, followerFactor: 1.1, bio: tx('I put glitter on every outfit.', 'Semua outfit gue pakein glitter.'), postKind: 'video', captions: [] }),
  P('lux', 'Lux', 'creator', { handle: '@lux.lace', niche: 'Fashion', repScore: 0.6, followerFactor: 1.8, bio: tx('I mix bows and lace with spikes and studs.', 'Gue gabungin pita dan renda sama paku-paku.'), postKind: 'photo', captions: [tx('someone\'s mom crossed the street to avoid me and i\'m taking it as a compliment', 'ada ibu-ibu nyebrang ngindarin gue, dan gue anggap pujian'), tx('the bow is holding this whole outfit together', 'pitanya yang nahan seluruh outfit ini'), tx('i can be sweet but i don\'t feel like it today 🖤', 'gue bisa manis, tapi hari ini lagi nggak mau 🖤'), tx('my grandma made the lace on this and she says hi', 'renda ini buatan nenek gue, dan katanya salam')] }),
  P('dae', 'Dae', 'creator', { handle: '@dae.edge', niche: 'Gaming', repScore: 0.36, followerFactor: 1.2, bio: tx('I play ranked games at 3 a.m. in a full outfit.', 'Gue main ranked jam 3 pagi dengan outfit lengkap.'), postKind: 'stream', captions: [] }),
  P('raven', 'Raven', 'creator', { handle: '@raven.rolls', niche: 'Gaming', repScore: 0.2, followerFactor: 0.7, bio: tx('I stream cozy horror games by candlelight.', 'Gue live game horor santai ditemenin lilin.'), postKind: 'stream', captions: [] }),
  P('ash', 'Ash', 'creator', { handle: '@ash.afk', niche: 'Gaming', repScore: 0.26, followerFactor: 0.3, bio: tx('I\'m a small streamer and I read every message.', 'Gue streamer kecil dan semua chat gue baca.'), postKind: 'stream', captions: [] }),
  P('sam', 'Sam', 'creator', { handle: '@sam.says.hi', niche: 'Comedy', repScore: 0.15, followerFactor: 0.4, bio: tx('I film small everyday problems like a serious movie.', 'Gue rekam masalah kecil sehari-hari kayak film serius.'), postKind: 'video', captions: [] }),
  P('bea', 'Bea', 'creator', { handle: '@bea.giggles', niche: 'Comedy', repScore: 0.1, followerFactor: 0.6, bio: tx('I film comedy about how messy my life is.', 'Gue bikin komedi soal hidup gue yang berantakan.'), postKind: 'video', captions: [] }),
  P('ivy', 'Ivy', 'creator', { handle: '@ivy.after.dark', niche: 'Comedy', repScore: 0.4, followerFactor: 0.9, bio: tx('I live in a haunted cottage and joke about it.', 'Gue tinggal di rumah berhantu dan ngelawak soal itu.'), postKind: 'video', captions: [] }),
  P('cruz', 'Cruz', 'creator', { handle: '@cruz.control', niche: 'Comedy', repScore: 0.24, followerFactor: 1.5, bio: tx('I film sketches with my grandma, who writes the best ones.', 'Gue bikin sketsa bareng nenek gue, yang nulis bagian paling lucu.'), postKind: 'video', captions: [] }),
  P('arjun', 'Arjun', 'creator', { handle: '@arjun.abroad', niche: 'Travel', repScore: 0.16, followerFactor: 0.9, bio: tx('I travel the world with one bag. Ask me about packing.', 'Gue keliling dunia bawa satu tas. Tanya aja soal packing.'), postKind: 'video', captions: [] }),
  P('wren', 'Wren', 'creator', { handle: '@wren.wanders', niche: 'Travel', repScore: 0.06, followerFactor: 0.5, bio: tx('I visit small towns by slow train.', 'Gue keliling kota kecil naik kereta lambat.'), postKind: 'photo', captions: [tx('i missed the bus, and the walk was the best part of my day', 'gue ketinggalan bus, dan jalan kakinya malah paling seru hari ini'), tx('the map was wrong, but i found a nice place because of it', 'petanya salah, tapi gue jadi nemu tempat bagus'), tx('a lady on the train shared her sandwich with me 🥹', 'ibu di kereta ngebagi rotinya sama gue 🥹'), tx('nobody in this town knows me and i love it', 'di kota ini nggak ada yang kenal gue, dan gue suka')] }),
  P('sol', 'Sol', 'creator', { handle: '@sol.signal', niche: 'Travel', repScore: 0.22, followerFactor: 1.3, bio: tx('I review gadgets while I travel.', 'Gue review gadget sambil traveling.'), postKind: 'video', captions: [] }),
  P('otto', 'Otto', 'creator', { handle: '@otto.postcards', niche: 'Travel', repScore: 0.08, followerFactor: 0.8, bio: tx('I send one postcard from every town I visit.', 'Gue ngirim satu kartu pos dari tiap kota yang gue datengin.'), postKind: 'photo', captions: [tx('this is postcard 212, and the stamp cost more than lunch', 'ini kartu pos ke-212, dan prangkonya lebih mahal dari makan siang'), tx('i asked for directions and the man told me his whole life story', 'gue nanya jalan, bapaknya malah cerita seluruh hidupnya'), tx('i don\'t know where this is, but it\'s lovely', 'gue nggak tau ini di mana, tapi bagus'), tx('i mailed myself a postcard so there\'s one waiting at home', 'gue ngirim kartu pos buat diri sendiri, biar ada yang nunggu di rumah')] }),
  P('noor', 'Noor', 'creator', { handle: '@noor.sketches', niche: 'Travel', repScore: 0.12, followerFactor: 0.6, bio: tx('I draw the places where I eat.', 'Gue gambar tempat-tempat gue makan.'), postKind: 'photo', captions: [tx('a lady gave me a free orange, so i\'m drawing it', 'gue dikasih jeruk gratis sama ibunya, jadi gue gambar'), tx('i spilled tea on page 40 and i like it better now', 'halaman 40 ketumpahan teh dan gue malah lebih suka'), tx('the waiter asked to be in the drawing, so i added him', 'mas pelayannya minta masuk gambar, jadi gue tambahin'), tx('i finished this sketchbook today', 'hari ini buku sketsa gue penuh')] }),
  P('marcus', 'Marcus', 'creator', { handle: '@marcus.moves', niche: 'Sport', repScore: 0.18, followerFactor: 2.4, bio: tx('I post basketball, sprints and early workouts.', 'Gue posting basket, sprint, dan latihan pagi.'), postKind: 'video', captions: [] }),
  P('tori', 'Tori', 'creator', { handle: '@tori.trains', niche: 'Sport', repScore: 0.08, followerFactor: 1.0, bio: tx('I run track and cheer for everyone who trains.', 'Gue pelari, dan gue nyemangatin semua yang latihan.'), postKind: 'video', captions: [] }),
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
