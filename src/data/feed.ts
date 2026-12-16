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
  /** Mutual creators who liked the post back (SD 2.9). */
  likedBy?: string[];
  /** Collab partner (SD 2.15). */
  partner?: string;
  /** Heat the post added, by trouble type. */
  heat?: { points: number; trouble: string; label: string }[];
};

const c = (author: string, kind: CommentKind, text: string): FeedComment => ({ author, kind, text });

/** The demo's feed on the morning of Day 6 (oldest first). */
export const DEMO_FEED: FeedPost[] = [
  { id: 'p-d3-player', author: 'player', kind: 'photo', day: 3, slot: 'Morning', caption: 'thrifted the whole fit for $12', trendTag: '#thrift', likes: 96, reach: 'ordinary', comments: [c('@sol.sun', 'fan', 'the thrift gods love you'), c('@meh.mike', 'hater', 'looks thrifted')], earned: { fans: 41, haters: 9 }, actionId: 'photo', pose: 'Hips', tone: 'neutral', engagementSample: 1 },
  { id: 'h-d4-micro', author: 'player', kind: 'headline', day: 4, slot: 'Evening', caption: '1K followers! Thank you! 🎉', likes: 310, reach: 'popular', comments: [c('@pixie.fan', 'fan', 'deserved!!'), c('@june.blooms', 'fan', 'welcome to Micro ✨')] },
  { id: 'p-d4-player', author: 'player', kind: 'photo', day: 4, slot: 'Afternoon', caption: 'Y2K but make it Tuesday', trendTag: '#Y2K', likes: 412, reach: 'popular', comments: [c('@mo.loves', 'fan', 'the clips!!!'), c('@ratio.king', 'hater', 'who asked')], earned: { fans: 88, haters: 30 }, actionId: 'photo', pose: 'Phone', tone: 'spicy', stillTrending: true, engagementSample: 1.35 },
  { id: 'p-d5-player', author: 'player', kind: 'video', day: 5, slot: 'Morning', caption: '3 ways to wear one skirt', trendTag: '#Y2K', likes: 160, views: 1_900, reach: 'ordinary', comments: [c('@kit.kat', 'fan', 'way 2 is the one'), c('@grow.fast99', 'bot', '10K followers, check bio')], earned: { fans: 55, haters: 14 }, actionId: 'short-video', tone: 'wholesome', engagementSample: 0.95 },
  { id: 'f-d5-sasha', author: 'sasha', kind: 'photo', day: 5, slot: 'Evening', caption: 'new skirt who dis', trendTag: '#Y2K', likes: 2_300, reach: 'ordinary', comments: [c('@sasha.stan', 'fan', 'QUEEN'), c('@side.eye', 'hater', "isn't that @maya.makes's skirt?")] },
  { id: 'f-d5-lena', author: 'lena', kind: 'photo', day: 5, slot: 'Evening', caption: '5am club, day 300', likes: 1_400, reach: 'ordinary', comments: [c('@gym.rat', 'fan', 'how is this a real time')] },
  { id: 't-d6', author: 'flaunt', kind: 'trend', day: 6, slot: 'Morning', caption: 'Trending today in Fashion', trendTag: '#Y2K', likes: 0, reach: 'ordinary', comments: [] },
  { id: 'o-d6-threadbare', author: 'threadbare', kind: 'offer', day: 6, slot: 'Morning', caption: 'ThreadBare is looking for creators in the trending style. Gifted pieces for the right fit.', likes: 820, reach: 'ordinary', comments: [], offerId: 'threadbare-gift' },
  { id: 'f-d6-rio', author: 'rio', kind: 'photo', day: 6, slot: 'Morning', caption: 'painted a mural of my cat. the cat is unimpressed', likes: 930, reach: 'ordinary', comments: [c('@art.lover', 'fan', 'the cat is the critic we need')] },
  { id: 'o-d6-sunny', author: 'sunny-soda', kind: 'offer', day: 6, slot: 'Morning', caption: 'Sunny Soda is looking for Wholesome creators! ☀️', likes: 1_100, reach: 'ordinary', comments: [], offerId: 'sunny-gift' },
  { id: 'f-d6-priya', author: 'priya', kind: 'photo', day: 6, slot: 'Morning', caption: 'hand-painted these jeans over the weekend', trendTag: '#Y2K', likes: 610, reach: 'ordinary', comments: [c('@slow.fash', 'fan', 'tutorial please')] },
];

// Other creators' posts are generated from game state (game/feed.ts, Milestone 3).
