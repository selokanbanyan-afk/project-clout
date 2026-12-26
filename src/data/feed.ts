// ─────────────────────────────────────────────────────────────
// FLAUNT SAMPLE CONTENT (SD 2.6–2.11): the demo's starting feed
// and templates for new posts by other creators. All fictional,
// all placeholder. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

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
  { id: 'p-d3-player', shot: { at: 'thrift' }, author: 'player', kind: 'photo', day: 3, slot: 'Morning', caption: 'thrifted the whole fit for $12', trendTag: '#thrift', likes: 96, reach: 'ordinary', comments: [c('@sol.sun', 'fan', 'the thrift gods LOVE you omg'), c('@meh.mike', 'hater', 'looks thrifted. because it is')], earned: { fans: 41, haters: 9 }, actionId: 'photo', pose: 'Hips', tone: 'neutral', engagementSample: 1 },
  { id: 'h-d4-micro', author: 'player', kind: 'headline', day: 4, slot: 'Evening', caption: '1K followers! Thank you! 🎉', likes: 310, reach: 'popular', comments: [c('@pixie.fan', 'fan', 'DESERVED!! been here since day one'), c('@june.blooms', 'fan', 'welcome to Micro bestie ✨')] },
  { id: 'p-d4-player', shot: { at: 'street' }, author: 'player', kind: 'photo', day: 4, slot: 'Afternoon', caption: 'city mode on 🏙️', trendTag: '#Y2K', likes: 412, reach: 'popular', comments: [c('@mo.loves', 'fan', 'THE CLIPS. i\'m screaming'), c('@ratio.king', 'hater', 'who asked')], earned: { fans: 88, haters: 30 }, actionId: 'photo', pose: 'Phone', tone: 'spicy', stillTrending: true, engagementSample: 1.35 },
  { id: 'p-d5-player', shot: { at: 'home' }, author: 'player', kind: 'video', day: 5, slot: 'Morning', caption: '3 ways to wear one skirt', trendTag: '#Y2K', likes: 160, views: 1_900, reach: 'ordinary', comments: [c('@kit.kat', 'fan', 'way 2 is the one no debate'), c('@grow.fast99', 'bot', 'Nice Post!! Gain 10K Real Followers check bio 🔥🔥')], earned: { fans: 55, haters: 14 }, actionId: 'short-video', tone: 'wholesome', engagementSample: 0.95 },
  { id: 'f-d5-sasha', shot: { at: 'boutique' }, author: 'sasha', kind: 'photo', day: 5, slot: 'Evening', caption: 'the fitting room has never seen this much heat 🔥 stay mad', trendTag: '#Y2K', likes: 2_300, reach: 'ordinary', comments: [c('@sasha.stan', 'fan', 'QUEEN. no notes'), c('@side.eye', 'hater', "wait isn't that @maya.makes's skirt?? 👀")] },
  { id: 'f-d5-lena', shot: { at: 'gym' }, author: 'lena', kind: 'photo', day: 5, slot: 'Evening', caption: '5am club, day 300', likes: 1_400, reach: 'ordinary', comments: [c('@gym.rat', 'fan', 'how is 5am a real time. respect tho')] },
  { id: 't-d6', author: 'flaunt', kind: 'trend', day: 6, slot: 'Morning', caption: 'Trending today in Fashion', trendTag: '#Y2K', likes: 0, reach: 'ordinary', comments: [] },
  { id: 'o-d6-threadbare', author: 'threadbare', kind: 'offer', day: 6, slot: 'Morning', caption: 'ThreadBare is looking for creators in the trending style. Gifted pieces for the right fit.', likes: 820, reach: 'ordinary', comments: [], offerId: 'threadbare-gift' },
  { id: 'f-d6-rio', shot: { at: 'home' }, author: 'rio', kind: 'photo', day: 6, slot: 'Morning', caption: 'painted a mural of my cat. the cat is unimpressed', likes: 930, reach: 'ordinary', comments: [c('@art.lover', 'fan', 'the cat\'s face 😭 the critic we need')] },
  { id: 'o-d6-sunny', author: 'sunny-soda', kind: 'offer', day: 6, slot: 'Morning', caption: 'Sunny Soda is looking for Wholesome creators! ☀️', likes: 1_100, reach: 'ordinary', comments: [], offerId: 'sunny-gift' },
  { id: 'f-d6-priya', shot: { at: 'home' }, author: 'priya', kind: 'photo', day: 6, slot: 'Morning', caption: 'hand-painted these jeans over the weekend', trendTag: '#Y2K', likes: 610, reach: 'ordinary', comments: [c('@slow.fash', 'fan', 'tutorial PLEASE i\'m begging')] },
];

/**
 * The story's posts (lead, Dec 18): what is on Flaunt the morning after the yacht, above Brian's post,
 * so the first thing the player sees is the clip. Sasha posted it; Royale posted the "Content!" moment.
 * Added once, on a new game that played the cold open (game/commands.ts). SAFE TO EDIT: the words.
 */
export const STORY_FEED: FeedPost[] = [
  {
    id: 'story-royale', author: 'royale', kind: 'video', day: 1, slot: 'Morning', cinema: 'content',
    caption: 'Unbothered by the dirt stain that climbed on board... 🥂✨',
    likes: 6_100_000, views: 31_000_000, reach: 'mega', commentCount: 84_000,
    comments: [
      c('@royale.updates', 'fan', 'MOTHER IS MOTHERING 🥂'),
      c('@glossy.gwen', 'fan', 'not one drop on the sunnies. icon behaviour'),
      c('@side.eye', 'hater', '"dirt stain" is crazy work 💀 they were literally working'),
      c('@just.vibes', 'fan', 'the way royale just said CONTENT. unbothered. moisturised. thriving.'),
      c('@crypto.cat', 'bot', 'great post! dm for collab $$$'),
    ],
  },
  {
    id: 'story-sasha', author: 'sasha', kind: 'video', day: 1, slot: 'Morning', cinema: 'yeet',
    caption: 'yacht waiter gets YEETED 💀💀',
    likes: 2_400_000, views: 40_000_000, reach: 'mega', commentCount: 51_000,
    comments: [
      c('@lmaooo.dot', 'fan', 'LMFAOOO what an idiot!'),
      c('@notyourbestie', 'fan', 'the way they just LAUNCHED 😭😭😭'),
      c('@kev.irl', 'fan', 'bro thought it was the main character for 0.2 seconds'),
      c('@softgirl.era', 'hater', 'ok this is kinda mean… is the waiter ok??'),
      c('@sasha.stan', 'fan', 'sasha ALWAYS in the right place at the right time fr'),
      c('@grow.fast99', 'bot', 'Wow amazing content!! Check my bio for 10K followers 🔥'),
    ],
  },
];

// Other creators' posts are generated from game state (game/feed.ts, Milestone 3).
