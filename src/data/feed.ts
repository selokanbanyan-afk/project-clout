// ─────────────────────────────────────────────────────────────
// FLAUNT SAMPLE CONTENT (SD 2.6–2.11): the demo's starting feed
// and templates for new posts by other creators. All fictional,
// all placeholder. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { DaySlot } from '../config/gameConfig';
import type { CommentKind } from './comments';

export type Reach = 'ordinary' | 'popular' | 'viral' | 'mega';

export type FeedComment = { author: string; kind: CommentKind; text: string };

export type FeedPost = {
  id: string;
  /** 'player', a creator id, or a brand id */
  author: string;
  kind: 'photo' | 'video' | 'stream' | 'collab' | 'sponsored' | 'work' | 'trend' | 'offer' | 'headline' | 'event';
  day: number;
  slot: DaySlot;
  caption: string;
  trendTag?: string;
  likes: number;
  /** Player posts: the rolled final count; likes climb towards it through the day (SD 2.3). */
  likesFinal?: number;
  /** ADR-105 (game/likes.ts): where the likes stop until the next slot, what they were when it was posted, and the followers they brought since. */
  likesStop?: number;
  likesFrom?: number;
  likeFans?: number;
  views?: number;
  reach: Reach;
  comments: FeedComment[];
  tags?: ('ad' | 'work' | 'removed')[];
  offerId?: string;
  /** For the player's posts: what the post earned. */
  earned?: { fans: number; haters: number; money?: number };
  /** The action that made it, and the options used. */
  actionId?: string;
  pose?: string;
  /** M10 expansion: the Character v0.6 pose and face the post was made with. */
  rigPose?: string;
  /** v0.9 (ADR-096): what happens in the video (data/contentMoves.ts). */
  move?: string;
  expression?: string;
  tone?: string;
  /** Still trending (Popular and above keep gaining for up to two days). */
  stillTrending?: boolean;
  /** Milestone 1 (player content posts): how it was made and why it did what it did. */
  mode?: 'auto' | 'manual';
  stars?: number;
  location?: string;
  /** Estimated comments (D-05); only one or two are shown. */
  commentCount?: number;
  /** The post's contribution to engagement (SD 2.13). */
  engagementSample?: number;
  /** Clothing pieces worn, for outfit repetition (SD 4.4). */
  outfitIds?: string[];
  /** Each factor that moved the post (My posts breakdown). */
  breakdown?: { label: string; value: number; acts: string }[];
  /** Milestone 3: the event the post belongs to (cause or outcome). */
  eventId?: string;
  /** Creators who liked the post back (SD 2.9). */
  likedBy?: string[];
  /** Collab partner (SD 2.15). */
  partner?: string;
  /** v0.9 (ADR-087): a friend who came along after a hangout and is in the picture. */
  withFriend?: string;
  /** v0.8 (M13-4): what was shot, for the post's picture: the place (a data/locations.ts id) and, at home, the home tier (1–8). */
  shot?: { at: string; home?: number };
  /** The story's posts (M13): a still from the cold open instead of a captured picture (story/cinema/CinemaPic). */
  cinema?: 'yeet' | 'content';
  /** Heat the post added, by trouble type. */
  heat?: { points: number; trouble: string; label: string }[];
};

const c = (author: string, kind: CommentKind, text: string): FeedComment => ({ author, kind, text });

/** The demo's feed on the morning of Day 6 (oldest first). */
export const DEMO_FEED: FeedPost[] = [
  { id: 'p-d3-player', shot: { at: 'thrift' }, author: 'player', kind: 'photo', day: 3, slot: 'Morning', caption: tx('thrifted the whole fit for $12', 'satu badan hasil thrifting, modal cepek'), trendTag: '#thrift', likes: 96, reach: 'ordinary', comments: [c('@sol.sun', 'fan', tx('the thrift gods LOVE you omg', 'dewa thrifting sayang banget sama lo')), c('@meh.mike', 'hater', tx('looks thrifted. because it is', 'keliatan bekas. ya emang bekas'))], earned: { fans: 41, haters: 9 }, actionId: 'photo', pose: 'Hips', tone: 'neutral', engagementSample: 1 },
  { id: 'h-d4-micro', author: 'player', kind: 'headline', day: 4, slot: 'Evening', caption: tx('1K followers! Thank you! 🎉', '1K followers! Makasih semuanya! 🎉'), likes: 310, reach: 'popular', comments: [c('@pixie.fan', 'fan', tx('DESERVED!! been here since day one', 'PANTES!! gue di sini dari hari pertama')), c('@june.blooms', 'fan', tx('welcome to Micro bestie ✨', 'selamat datang di Mikro bestie ✨'))] },
  { id: 'p-d4-player', shot: { at: 'street' }, author: 'player', kind: 'photo', day: 4, slot: 'Afternoon', caption: tx('city mode on 🏙️', 'mode anak kota 🏙️'), trendTag: '#Y2K', likes: 412, reach: 'popular', comments: [c('@mo.loves', 'fan', tx('THE HAIR CLIPS. i\'m screaming', 'JEPIT RAMBUTNYA. teriak gue')), c('@ratio.king', 'hater', tx('who asked', 'siapa yang nanya'))], earned: { fans: 88, haters: 30 }, actionId: 'photo', pose: 'Phone', tone: 'spicy', stillTrending: true, engagementSample: 1.35 },
  { id: 'p-d5-player', shot: { at: 'home' }, author: 'player', kind: 'video', day: 5, slot: 'Morning', caption: tx('3 ways to wear one jacket', '3 cara pake satu jaket'), trendTag: '#Y2K', likes: 160, views: 1_900, reach: 'ordinary', comments: [c('@kit.kat', 'fan', tx('way 2. no debate', 'cara 2. nggak pake debat')), c('@grow.fast99', 'bot', tx('Nice Post!! Gain 10K Real Followers check bio 🔥🔥', 'Postingan bagus kak!! 10K followers aktif murah cek bio 🔥🔥'))], earned: { fans: 55, haters: 14 }, actionId: 'short-video', tone: 'wholesome', engagementSample: 0.95 },
  { id: 'f-d5-sasha', shot: { at: 'boutique' }, author: 'sasha', kind: 'photo', day: 5, slot: 'Evening', caption: tx('the fitting room needs a minute after me 🔥 stay mad', 'kamar pasnya butuh istirahat abis gue pake 🔥 iri bilang'), trendTag: '#Y2K', likes: 2_300, reach: 'ordinary', comments: [c('@sasha.stan', 'fan', tx('ICONIC. as always', 'IKONIK. kayak biasa')), c('@side.eye', 'hater', tx('wait isn\'t that @maya.makes\'s jacket?? 👀', 'bentar itu bukannya jaket @maya.makes?? 👀'))] },
  { id: 'f-d5-lena', shot: { at: 'gym' }, author: 'lena', kind: 'photo', day: 5, slot: 'Evening', caption: tx('5am club, day 300', 'klub jam 5 pagi, hari ke-300'), likes: 1_400, reach: 'ordinary', comments: [c('@gym.rat', 'fan', tx('i didn\'t know 5am was a real time', 'baru tau jam 5 pagi itu beneran ada'))] },
  { id: 't-d6', author: 'flaunt', kind: 'trend', day: 6, slot: 'Morning', caption: tx('Trending today in Fashion', 'Trending hari ini di Fashion'), trendTag: '#Y2K', likes: 0, reach: 'ordinary', comments: [] },
  { id: 'o-d6-threadbare', author: 'threadbare', kind: 'offer', day: 6, slot: 'Morning', caption: tx('Got the trending style? ThreadBare is sending free pieces to creators who wear it well.', 'Punya gaya yang lagi tren? ThreadBare bagi-bagi baju gratis buat kreator yang cocok.'), likes: 820, reach: 'ordinary', comments: [], offerId: 'threadbare-gift' },
  { id: 'f-d6-rio', shot: { at: 'home' }, author: 'rio', kind: 'photo', day: 6, slot: 'Morning', caption: tx('painted a mural of my cat. she walked past it', 'ngelukis mural kucing gue. dilewatin doang sama dia'), likes: 930, reach: 'ordinary', comments: [c('@art.lover', 'fan', tx('the cat\'s face 😭 she knows what she wants', 'muka kucingnya 😭 seleranya tinggi'))] },
  { id: 'o-d6-sunny', author: 'sunny-soda', kind: 'offer', day: 6, slot: 'Morning', caption: tx('Sunny Soda wants creators who make people smile! ☀️ Is that you?', 'Sunny Soda cari kreator yang bikin orang senyum! ☀️ Kamu, ya?'), likes: 1_100, reach: 'ordinary', comments: [], offerId: 'sunny-gift' },
  { id: 'f-d6-priya', shot: { at: 'home' }, author: 'priya', kind: 'photo', day: 6, slot: 'Morning', caption: tx('painted these jeans all weekend. my back is gone', 'ngelukis jeans ini dari sabtu. punggung gue udah nggak ada'), trendTag: '#Y2K', likes: 610, reach: 'ordinary', comments: [c('@slow.fash', 'fan', tx('tutorial PLEASE i\'m begging', 'tutorial DONG kak, mohon'))] },
];

/**
 * The story's posts (lead, Dec 18): what is on Flaunt the morning after the yacht, above Brian's post,
 * so the first thing the player sees is the clip. Sasha posted it; Royale posted the "Content!" moment.
 * Added once, on a new game that played the cold open (game/commands.ts). SAFE TO EDIT: the words.
 */
export const STORY_FEED: FeedPost[] = [
  {
    id: 'story-royale', author: 'royale', kind: 'video', day: 1, slot: 'Morning', cinema: 'content',
    caption: tx('A little champagne never hurt anyone. Except one person. 🥂✨', 'A little champagne never hurt anyone. Eh, ada satu orang sih. 🥂✨'),
    likes: 6_100_000, views: 31_000_000, reach: 'mega', commentCount: 84_000,
    comments: [
      c('@royale.updates', 'fan', tx('MOTHER IS MOTHERING 🥂', 'IBU NEGARA NGGAK ADA LAWAN 🥂')),
      c('@glossy.gwen', 'fan', tx('not one drop on the sunglasses. how', 'kacamatanya nggak kena setetes pun. kok bisa')),
      c('@side.eye', 'hater', tx('"except one person" they could have DIED 💀', '"ada satu orang" itu orang bisa MATI lho 💀')),
      c('@just.vibes', 'fan', tx('the way royale just went CONTENT. i\'d have cried', 'royale langsung bilang KONTEN. gue mah udah nangis')),
      c('@crypto.cat', 'bot', tx('great post! dm for collab $$$', 'Halo kak, minat kerja sama? DM ya $$$')),
    ],
  },
  {
    id: 'story-sasha', author: 'sasha', kind: 'video', day: 1, slot: 'Morning', cinema: 'yeet',
    caption: tx('yacht waiter gets YEETED 💀', 'pelayan yacht DILEMPAR ke laut 💀'),
    likes: 2_400_000, views: 40_000_000, reach: 'mega', commentCount: 51_000,
    comments: [
      c('@lmaooo.dot', 'fan', tx('LMFAOOO what an idiot', 'WKWKWK tolol banget')),
      c('@notyourbestie', 'fan', tx('they got LAUNCHED 😭😭😭', 'TERBANG dong 😭😭😭')),
      c('@kev.irl', 'fan', tx('who brings that many glasses at once', 'siapa coba bawa gelas sebanyak itu sekaligus')),
      c('@softgirl.era', 'hater', tx('ok but is the waiter alright?? nobody\'s asking', 'tapi pelayannya nggak apa-apa kan?? kok nggak ada yang nanya')),
      c('@sasha.stan', 'fan', tx('sasha is ALWAYS in the right place', 'sasha SELALU ada di tempat yang tepat')),
      c('@grow.fast99', 'bot', tx('Wow amazing content!! Check my bio for 10K followers 🔥', 'Kontennya mantap!! 10K followers cek bio aku 🔥')),
    ],
  },
];

// Other creators' posts are generated from game state (game/feed.ts, Milestone 3).
