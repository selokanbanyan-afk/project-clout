// ─────────────────────────────────────────────────────────────
// CONTENT CONFIG: every tuning value of the content performance
// model (Milestone 1; SD 1.3, 1.4, 2.3, 2.4, 2.5, 2.13, 4.4, 4.5;
// decisions D-01 to D-14 in claude/v0.4-decision-log.md).
//
// SAFE TO EXPERIMENT. Nothing here is balance; values marked OPEN
// are rules the documents don't define yet. The calibration values
// (CALIBRATION) are fitted by `npm run simulate` against SD 2.3's
// likes table and SD 3.5's pace; re-run it after changing them.
// ─────────────────────────────────────────────────────────────

import type { TierName, TroubleType } from './gameConfig';

// ── Reward shares (SD 1.4, D-08) ──
/** Automatic earns this share of the full reward. Shown only as "Reduced rewards". Milestone 6: 0.6 (two-shot build). */
export const AUTO_SHARE = 0.6;
/**
 * Manual: share of the full reward per mini-game star rating.
 * Milestone 6 (two-shot build): 0 to 3 stars; a perfect run pays 30% over the full reward.
 */
export const STAR_SHARES: Record<0 | 1 | 2 | 3, number> = { 0: 0.5, 1: 0.78, 2: 1, 3: 1.3 };
/** A mini-game's score (0–1) to stars: 0.85+ ★★★, 0.5+ ★★, 0.2+ ★, below that none. */
export const STAR_THRESHOLDS = { three: 0.85, two: 0.5, one: 0.2 };

// Perfect Shot's old bar settings were removed in Milestone 6: its rules now live in flow/minigames/content.tsx (Shot).

// ── Audience reach (SD 2.3) ──
/** Share of followers who see a post: about 60% at Nobody down to 7% at Icon. */
export const FOLLOWER_REACH = { atNobody: 0.6, atIcon: 0.07 };
/** Share of fans who see a post and like it. Haters don't like (SD 2.3). */
export const FAN_LIKE_RATE = 0.4;

/**
 * Fitted by the simulation (scripts/simulate.ts --fit). Discovery likes
 * = base × followers^exponent (SD 2.3's table). New followers =
 * discovery likes × conversion, where conversion is set at each tier
 * line and interpolated between them (the "audience saturation" lever
 * of SD 3.5), fitted so a best-play career meets SD 3.5's strong-player
 * days. Order: 50, 1K, 10K, 100K, 1M, 10M followers.
 */
export const CALIBRATION = {
  discoveryBase: 0.09,
  discoveryExponent: 0.83,
  conversion: [4, 0.669, 0.122, 0.064, 0.022, 0.024],
};
export const CONVERSION_FOLLOWERS = [50, 1_000, 10_000, 100_000, 1_000_000, 10_000_000];

/** Luck: an Ordinary result lands between these shares of its expected value. */
export const LUCK: [number, number] = [0.8, 1.2];

// ── Reach levels (SD 2.4) ──
/** Raised for ADR-104 (day-20 feedback: making it big was too hard without jobs). They were 0.12 / 0.02 / 0.0025, caps 0.5 / 0.06 / 0.01. */
export const REACH_CHANCES = { popular: 0.15, viral: 0.035, mega: 0.004 };
export const REACH_CAPS = { popular: 0.55, viral: 0.12, mega: 0.015 };
/** ADR-104: every ordinary post in a row makes the next one likelier to be Popular or Viral, up to this many times. Starts again after a hit. */
export const REACH_DUE = { perPost: 0.12, most: 2 };
export const REACH_MODIFIERS = { trend: 1.5, threeStar: 1.5, spicy: 1.2, hot: 1.3, petInPost: 1.2 };
/** Danger Heat (ADR-090): people talk about you while Hot; in Danger the feed starts hiding you. New people reached. */
export const DANGER_REACH = 0.8;
/** Niche strength on reach chances (SD 4.4: Comedy, higher viral chance). */
export const NICHE_REACH_MULT: Record<string, number> = { Comedy: 2 };
/** Popular: about 3× ordinary likes. Viral and Mega: a multiple of followers, with a minimum. */
export const POPULAR_LIKES_MULT = 3;
export const VIRAL_LIKES = { min: 500, low: 1, high: 3 };
export const MEGA_LIKES = { min: 5_000, low: 5, high: 20 };
/** OPEN: new followers from a Popular, Viral or Mega post, as a multiple of the ordinary gain. Viral and Mega are also capped. */
export const REACH_FOLLOWERS_MULT = { popular: 3, viral: 10, mega: 30 };
/** A Viral or Mega post adds at most this share of the gap to the next tier (SD 2.4, 3.5). */
export const VIRAL_FOLLOWER_CAP_SHARE = 1 / 3;
/** Video: about 1 view in 12 becomes a like (SD 2.3). */
export const VIEWS_PER_LIKE = 12;

// ── Niche affinity (SD 4.4): multiplies a post's base result ──
export const AFFINITY_FACTOR: Record<1 | 2 | 3, number> = { 1: 0.7, 2: 1, 3: 1.25 };
/** Niche strength on new followers per content type (SD 4.4: Fashion, photos grow followers fast). */
export const NICHE_FOLLOWER_BONUS: Record<string, Partial<Record<string, number>>> = {
  Fashion: { photo: 1.2, gifted: 1.2 },
};
/** Niche modifiers on Heat rises (SD 3.7): Comedy all ×1.2, Sport Burnout ×1.3. */
export const NICHE_HEAT_MULT: Record<string, Partial<Record<TroubleType | 'all', number>>> = {
  Comedy: { all: 1.2 },
  Sport: { Burnout: 1.3 },
};

// ── Equipment (GDD 6.11, D-09): weight of each line per content type ──
export const EQUIPMENT_WEIGHTS: Record<string, { camera: number; lighting: number; audio: number; editing: number }> = {
  photo: { camera: 0.7, lighting: 0.3, audio: 0, editing: 0 },
  gifted: { camera: 0.7, lighting: 0.3, audio: 0, editing: 0 },
  'short-video': { camera: 0.25, lighting: 0.15, audio: 0.2, editing: 0.4 },
  unboxing: { camera: 0.25, lighting: 0.15, audio: 0.2, editing: 0.4 },
  livestream: { camera: 0.2, lighting: 0.2, audio: 0.5, editing: 0.1 },
  collab: { camera: 0.4, lighting: 0.2, audio: 0.1, editing: 0.3 },
  'brand-deal': { camera: 0.4, lighting: 0.2, audio: 0.1, editing: 0.3 },
  // Milestone 7 (M7-05): the five niche posts had no row and fell back to photo weights. PLACEHOLDER splits.
  'outfit-transition': { camera: 0.25, lighting: 0.2, audio: 0.1, editing: 0.45 },
  'game-clip': { camera: 0.05, lighting: 0.1, audio: 0.3, editing: 0.55 },
  'prank-video': { camera: 0.35, lighting: 0.1, audio: 0.25, editing: 0.3 },
  'taste-test': { camera: 0.35, lighting: 0.2, audio: 0.2, editing: 0.25 },
  'workout-challenge': { camera: 0.35, lighting: 0.15, audio: 0.15, editing: 0.35 },
  // Dec 26 (ADR-095). PLACEHOLDER splits.
  'thrift-flip': { camera: 0.3, lighting: 0.2, audio: 0.1, editing: 0.4 },
  'couture-reveal': { camera: 0.4, lighting: 0.35, audio: 0.05, editing: 0.2 },
  'pie-fight': { camera: 0.35, lighting: 0.15, audio: 0.2, editing: 0.3 },
  'comedy-special': { camera: 0.25, lighting: 0.25, audio: 0.4, editing: 0.1 },
  'speedrun': { camera: 0.05, lighting: 0.1, audio: 0.3, editing: 0.55 },
  'boss-fight': { camera: 0.05, lighting: 0.1, audio: 0.35, editing: 0.5 },
  'pack-with-me': { camera: 0.35, lighting: 0.25, audio: 0.1, editing: 0.3 },
  'city-in-a-day': { camera: 0.45, lighting: 0.1, audio: 0.1, editing: 0.35 },
  'keepy-uppy': { camera: 0.4, lighting: 0.15, audio: 0.1, editing: 0.35 },
  'summit-climb': { camera: 0.5, lighting: 0.1, audio: 0.15, editing: 0.25 },
};

// ── Trend compatibility (SD 2.5, 4.6, D-02, D-10) ──
/**
 * OPEN: which content types can carry a trend. Placeholder: every
 * Fashion style tag suits photos and short videos (and gifted posts,
 * which are photos). A post whose content type isn't listed never
 * rides the trend.
 */
export const TREND_CONTENT: string[] = ['photo', 'short-video', 'gifted', 'outfit-transition', 'game-clip', 'prank-video', 'taste-test', 'workout-challenge',
  'thrift-flip', 'couture-reveal', 'pie-fight', 'comedy-special', 'speedrun', 'boss-fight', 'pack-with-me', 'city-in-a-day', 'keepy-uppy', 'summit-climb'];
/**
 * How a trend match adds up (v0.5, decided Dec 15): the main tag (the outfit's style, or the
 * topic of a niche's own content action) 60%, the place 20%, the pose 20%. Replaces D-02.
 */
export const TREND_WEIGHTS = { main: 0.6, location: 0.2, pose: 0.2 };
/**
 * Riding the trend at full weight multiplies discovery by 1 + this.
 * Dec 15 (after M7, TB-01): 1 → 0.85; engaged play reached Celebrity ~100 days early.
 */
export const TREND_DISCOVERY_BONUS = 0.85;
/** A trend's bonus shrinks on its day 2 and day 3 (SD 2.5). */
export const TREND_DAY_DECAY: Record<number, number> = { 1: 1, 2: 0.7, 3: 0.45 };
/** Riding the same trend again within this many days pays less (SD 2.5). */
export const TREND_REPEAT = { days: 7, bonusShare: 0.5 };

// ── Outfit (GDD 7.2, SD 4.4, D-06) ──
/**
 * Grade factor on discovery: the average over worn pieces (D-06).
 * Milestone 7 (M7-07, Option A, decided Dec 15): raised from
 * 1 / 1.04 / 1.08 / 1.12 so expensive clothing is worth wearing, and D-06
 * narrowed: grade never outweighs a FRESH trend ride (the main tag on any
 * trend day, ×1.23 at day 3 since TB-01). Re-riding a day-3 trend within
 * a week (×1.11) can lose to Couture.
 */
export const GRADE_FACTOR: Record<string, number> = { Basic: 1, Trendy: 1.05, Premium: 1.08, Designer: 1.12, Couture: 1.18 };
/**
 * v0.5 (Dec 15): Van clothing is graded by rarity; a Legendary outranks Couture.
 * Milestone 7: moved in step with GRADE_FACTOR, still under a fresh trend ride (D-06 as narrowed);
 * TB-01 (lower trend bonus): Epic 1.16, Legendary 1.19, so a fresh on-trend Basic
 * outfit still beats them when both match the place.
 */
export const VAN_GRADE_FACTOR: Record<string, number> = { Common: 1.05, Rare: 1.12, Epic: 1.16, Legendary: 1.19 };
/** v0.5 (Dec 15): post fatigue. The nth post of a day reaches fewer new people (two-shot build values). */
export const POST_FATIGUE = [1, 0.82, 0.66, 0.55, 0.5];
/** OPEN: an outfit counts as repeated when this share of its pieces was posted within `days`. */
export const OUTFIT_REPEAT = { days: 3, overlap: 0.75, discovery: 0.85, haterShift: 0.05, engagement: 0.9 };

// ── Caption tone (SD 1.3) ──
export const TONE = {
  wholesome: { likes: 0.95, haterShift: -0.1 },
  neutral: { likes: 1, haterShift: 0 },
  spicy: { likes: 1.1, haterShift: 0.15, heat: 4, trouble: 'Outrage' as TroubleType },
};

// ── Sound (the old "popular music" extra; videos and streams) ──
export const SOUND = { likes: 1.05, heat: 4, trouble: 'Legal' as TroubleType, tag: 'risk:copyrightMusic' };

// ── New followers: fans or haters (SD 2.3, 2.4, D-12) ──
/** Share of new followers who are haters before tone, viral and repetition shifts (GDD 4.1: about a quarter). */
export const BASE_HATER_SHARE = 0.22;
/** Viral and Mega posts bring more haters: strangers are harsher (SD 2.4). */
export const VIRAL_HATER_SHIFT = 0.1;
export const HATER_SHARE_LIMITS: [number, number] = [0.03, 0.8];

// ── Comments and engagement (SD 2.13, D-05) ──
/** OPEN: comments ≈ likes × perLike + new haters × perHater (haters comment, they don't like). */
export const COMMENTS = { perLike: 0.05, perHater: 0.6 };
export const ENGAGEMENT = {
  windowDays: 7,
  min: 0.7,
  max: 1.5,
  /** One post's sample is clamped to this before averaging, so one viral post can't fix the week. */
  sampleClamp: [0.5, 2] as [number, number],
  /** Comments count this much more than a like. */
  commentWeight: 2,
  /** Three posts of the same content type in a row. */
  sameTypeRun: 3,
  sameTypePenalty: 0.85,
};

// ── Still trending (SD 2.3) ──
/** Popular-or-better posts keep gaining for this many more days. */
/**
 * Likes keep coming after a post (ADR-105, game/likes.ts): each slot brings `share` of what is still to come, in about
 * `steps` small jumps (each takes `stepShare` of what is left as well), one every `stepMs`.
 */
export const LIKE_CLIMB = { share: 0.5, steps: 24, stepShare: 0.06, stepMs: 700 };

/**
 * ADR-105: one new follower for every this many likes that arrive after posting, by tier, and never more than `LIKES_FOLLOW_CAP`
 * of what the post brought when it was made. Measured (Dec 28): with the cap, at most 15% more followers from a post. A flat
 * 1 for 10 would have been +24% at the start and +1,300% for a Celebrity.
 */
export const LIKES_PER_FOLLOWER: Record<TierName, number> = { Nobody: 10, Micro: 30, Rising: 130, Influencer: 300, Celebrity: 450, Icon: 600 };
export const LIKES_FOLLOW_CAP = 0.15;
/** ADR-106: the first of them comes once this share of the likes still to come is in, however few likes that is. */
export const LIKES_FIRST_FOLLOWER = 0.25;

export const STILL_TRENDING = { days: 2, likesShare: 0.15, followersShare: 0.1 };

// ── Milestone 6 (v0.5): the four new niches' rules (SD 4.4) ──
/**
 * Livestreams earn donations, from 5K followers, by the stream's hearts. Gaming's strength is a much better rate; the
 * others earn a little, so two slots never pay nothing (ADR-078). OPEN rates.
 */
export const GAMING_DONATIONS = { niche: 'Gaming', perThousandLikes: 10, otherPerThousandLikes: 4 };
/** Travel: brand pay ×1.25 and Brand deals open one tier early (strength); every post costs this much to make, by tier (weakness). OPEN amounts. */
export const TRAVEL_RULES = {
  niche: 'Travel',
  brandPayMult: 1.25,
  productionCost: { Nobody: 3, Micro: 8, Rising: 25, Influencer: 90, Celebrity: 350, Icon: 1_400 } as Record<string, number>,
};
/** Sport (SD's Fitness): moderation turns ×1.5 as many haters into fans (strength); a post right after another post adds Burnout Heat (weakness). */
export const FITNESS_RULES = { niche: 'Sport', conversionMult: 1.5, backToBackBurnout: 3 };
/** The secondary niche (SD 4.9): posts made for it use its affinity at 80% strength; pairings with a hybrid tag get a small bonus. */
export const SECONDARY_NICHE = { unlockDay: 113, unlockTier: 'Influencer', affinityStrength: 0.8, hybridBonus: 1.05 };
/** Rebrand (SD 4.10): from day 225, once a year. A swap to the secondary niche costs far less. */
export const REBRAND = {
  fromDay: 225,
  everyDays: 112,
  full: { fansLeave: 0.35, leaversToHaters: 1 / 3, heat: 15, rebuildMult: 0.75, rebuildDays: 14 },
  swap: { fansLeave: 0.1, leaversToHaters: 0.05, heat: 5, rebuildMult: 0.9, rebuildDays: 3 },
};

// ── Mini-games (Milestone 6, two-shot build) ──
/** Difficulty 0–1: tier index × perTier + plays × perPlay + min(dayCap, day × perDay); Steady hands takes some off. */
export const MINIGAME_DIFFICULTY = { perTier: 0.13, perPlay: 0.007, perDay: 0.002, dayCap: 0.2 };
/** Daily twists start on this day; on any day about a third of the games have none. */
export const TWIST_RULES = { fromDay: 8, noneShare: 0.34 };

/** Gaming's weakness (decided Dec 15): after a collab, this chance the partner turns out cancel-worthy. OPEN. */
export const GAMING_COLLAB_SOUR = { niche: 'Gaming', chance: 0.3 };

/** Trend rotation (decided Dec 15): a trend from the player's niche (or secondary niche) has full weight; another niche's trend comes up rarely. */
export const TREND_ROTATION = { ownNiche: 1, otherNiche: 0.12 };

/**
 * A new player's first days stay calm (lead, Dec 22, ADR-076). Before `newsFrom` only Brian's tutorial speaks:
 * no messages, offers or badges. The first trend starts on `trendFrom`. SAFE TO EXPERIMENT.
 */
export const FIRST_DAYS = { newsFrom: 3, trendFrom: 5 };

/**
 * When trends run: once a week, for three days each (v0.9, ADR-078). The first starts on FIRST_DAYS.trendFrom, the next
 * every `everyDays` after it (days 5, 12, 19 and 26 of a month), each for `lastsDays` days; the days between are quiet.
 * History: every three days at first; about twice a month from Dec 16, which left Days 9 to 18 empty. SAFE TO EXPERIMENT.
 */
export const TREND_TIMING = { everyDays: 7, lastsDays: 3 };

// ── Milestone 7: clothing (M7-07, M7-08, decided Dec 15) ──
/** The Trendy "New in" rail (SD 6.5): this many Trendy pieces each week, rotating. Brand pieces are always stocked. */
export const TRENDY_RAIL = { size: 12 };
/** Brand pieces: wearing a brand's own accessory in that brand's paid post or contract post adds this share to its pay. Small on purpose. */
export const BRAND_PIECE = { bonus: 0.05 };

// ── Bandwagoning (Dec 15, after M7, TB-02) ──
/**
 * From Influencer, riding a trend at a mid-to-high match (score ≥ minScore)
 * adds Outrage Heat to the post, and fans may accuse you of bandwagoning
 * (a card from BANDWAGON_EVENTS in data/contentEvents.ts). Bigger tiers, more of both.
 * PLACEHOLDER numbers. SAFE TO EXPERIMENT.
 */
export const BANDWAGON = {
  minScore: 0.6,
  byTier: {
    Influencer: { heat: 3, accuseChance: 0.1 },
    Celebrity: { heat: 5, accuseChance: 0.15 },
    Icon: { heat: 8, accuseChance: 0.2 },
  } as Partial<Record<string, { heat: number; accuseChance: number }>>,
};

/**
 * Going out in underwear (lead, Dec 17): any action, or a post, while topless (no top, dress or outerwear)
 * or in underwear (no bottom or dress), or both, adds a lot of Legal Heat. Bare feet don't count; swimwear
 * and revealing clothes are clothes. Moderation (on your phone at home) doesn't count. PLACEHOLDERS (OPEN).
 */
export const UNDRESSED_HEAT = { topless: 40, underwear: 55, both: 75, trouble: 'Legal' as const };
