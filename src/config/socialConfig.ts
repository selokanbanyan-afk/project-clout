// ─────────────────────────────────────────────────────────────
// SOCIAL CONFIG (M11, v0.7; decisions S-D1 to S-D11 in the
// project's claude/v0.7-decision-log.md). Bond is one signed scale
// per person, −100 to +100, like the Sims (brief decision 3).
// SAFE TO EXPERIMENT: every number here is a placeholder to tune.
// ─────────────────────────────────────────────────────────────

import type { ReputationBand } from './gameConfig';

/** The bond scale's ends. */
export const BOND_RANGE = { min: -100, max: 100 };

/**
 * Bond levels, highest first (S-D1: the brief's lines, which keep the old rapport numbers:
 * the old "Mutual" at 5 is Acquainted now, Friend stays at 15). `min` is the level's lowest score.
 */
export const BOND_LEVELS = [
  { name: 'Close friend', min: 30 },
  { name: 'Friend', min: 15 },
  { name: 'Acquainted', min: 5 },
  { name: 'Stranger', min: -4 },
  { name: 'Disliked', min: -29 },
  { name: 'Enemy', min: -100 },
] as const;
export type BondLevel = (typeof BOND_LEVELS)[number]['name'];

/** Liking someone's post: +1 a day at most, and likes alone stop at Acquainted (as rapport did). */
export const LIKE_BOND = { perDay: 1, upTo: 5 };

/** What sets bond directly (the values rapport used, so v0.6 rules play the same). */
export const BOND_SET = {
  /** A posted collab makes the partner at least a Friend. */
  collab: 15,
  /** Siding with the rival in the feud makes them at least a Friend. */
  ally: 15,
  /** ADR-119: a rival who became a nemesis is an Enemy, at least this far down. */
  nemesis: -30,
};

/** How many lines of shared history a bond keeps (newest first). */
export const BOND_HISTORY = 8;

/** The Best Friend starts as a Close friend, with a mutual follow from day 1 (brief scene 4). */
export const BEST_FRIEND_START = 40;

// ── Following (M11 S2) ──

/**
 * The chance someone follows the player back, by the player's followers as a share of theirs
 * (S-D7: about 15% at a quarter of their size, 35% at half, 60% at three quarters, then on up
 * to a 90% cap, even when the player is bigger). Points in between are read off the line.
 */
export const FOLLOW_BACK = {
  curve: [[0, 0.02], [0.25, 0.15], [0.5, 0.35], [0.75, 0.6], [1, 0.75], [2, 0.9]] as [number, number][],
  cap: 0.9,
  /** Each reputation band between them and the player takes this share off the chance (S-D7)… */
  bandStep: 0.2,
  /** …but never below this multiple. */
  bandFloor: 0.3,
  /** Bond adds up to this much at +100 (and takes it away at −100). */
  bondWeight: 0.3,
  /** Someone who didn't follow back thinks about it again after this many days. */
  reconsiderDays: 7,
};

/** Asking a bigger account to follow back (brief decision 8; S-D7). */
export const FOLLOW_REQUEST = {
  /** Asking adds this much to the chance. */
  bonus: 0.1,
  /** They answer after 1–3 days. */
  answerDays: [1, 3] as [number, number],
  /** After "Not now", the player can ask again after this many days. */
  retryDays: 7,
  /** A yes raises the bond this much. */
  yesBond: 2,
};

/**
 * Creators who follow the player without being asked: each Morning, every active creator who
 * doesn't follow the player yet rolls this share of their follow-back chance (×`otherNiche` outside
 * the player's niche). They think about it again after `reconsiderDays`.
 */
export const SPONTANEOUS_FOLLOW = { share: 0.08, otherNiche: 0.3 };

/** Like-backs (SD 2.9; M11 S2): only mutual follows like back; bond adds up to this much to the chance at +100. */
export const LIKE_BACK_BOND = 0.3;

/** Of the creators' posts each day, this many in three come from accounts the player follows (the rest are Suggested). */
export const FOLLOWED_SHARE = { of: 3, followed: 2 };

/** How many network moments (followed you, followed you back…) are kept. */
export const MOMENTS_KEPT = 20;

// ── S3 ──

/**
 * Collab partner effect (S-D4): discovery ×(1 + `weight` × partner's followers ÷ yours), at most ×`max`.
 * A partner with a poor reputation brings more haters and Heat but more engagement (by their band).
 * PLACEHOLDER amounts.
 */
export const PARTNER_EFFECT = {
  weight: 0.5,
  max: 2,
  byBand: {
    Controversial: { haterShift: 0.05, heat: 3, engagement: 1.1 },
    Infamous: { haterShift: 0.1, heat: 6, engagement: 1.2 },
    Notorious: { haterShift: 0.15, heat: 9, engagement: 1.3 },
  } as Partial<Record<ReputationBand, { haterShift: number; heat: number; engagement: number }>>,
};

/**
 * When the player's reputation falls to Controversial or worse (S-D8): each Beloved creator who follows
 * the player unfollows at this chance (and says so in the Inbox); each Controversial creator who doesn't
 * follow yet follows at this chance. PLACEHOLDER.
 */
export const BAND_SHIFT = { from: 'Controversial' as ReputationBand, belovedUnfollow: 0.5, controversialFollow: 0.35 };

/** How many Inbox messages are kept. */
export const INBOX_KEPT = 80;

// ── S4 ──

/**
 * Hangouts (S4, R1/R4): one button, fixed effects. Who says no, by bond level; in Danger Heat everyone
 * but the Best Friend and the partner says no. The same person once a day. PLACEHOLDER.
 */
export const HANGOUT = {
  declineByLevel: { Enemy: 1, Disliked: 1, Stranger: 1, Acquainted: 0.35, Friend: 0.1, 'Close friend': 0.05 } as Record<BondLevel, number>,
  /** A Hot Heat band adds this to the chance of a no. */
  hotAdds: 0.15,
  /** Accepting an invite and then going: +1 bond; missing a booked hangout: −3. */
  inviteBond: 1,
  missedBond: -3,
  /** v0.9 (ADR-080): what the reaction picked in a hangout's moment does to the bond, by how it lands. */
  moment: { love: 3, ok: 1, hate: -2 },
  /** A moment already seen can come back after this many days. */
  momentAgainDays: 14,
  /** Each Morning, a Friend or closer may invite you at this chance (one invite a day at most). */
  inviteChance: 0.12,
};

/**
 * Favours (v0.9, ADR-086; data/favours.ts): a Friend's favour comes back after a week, a Close friend's
 * sooner. One favour a day, whoever does it. PLACEHOLDER.
 */
export const FAVOUR = {
  minBond: 15,
  everyDays: 7,
  closeEveryDays: 5,
  /** A raid: discovery ×(1 + weight × their followers ÷ yours), at most ×max, on the next livestream within `days`. */
  raid: { weight: 0.5, max: 1.6, days: 5 },
  /** A friend covering the Night: a little Heat cooled, this share of fans blocked by accident (at least one). */
  cover: { cooling: 2, blockedFanShare: 0.002 },
  /** A dance-off or runway from a friend is a small one: this size of win, not the event's 3. */
  smallShowSize: 2,
};

/**
 * Romance (S4; kissing is the limit). `need` is the bond a spark needs and the dates before
 * "Ask to be official"; the Best Friend and the rival take more effort (R2). PLACEHOLDER.
 */
export const ROMANCE = {
  need: {
    anyone: { bond: 30, dates: 2 },
    bestFriend: { bond: 70, dates: 3 },
    // The rival also needs the feud settled: ally or frenemy.
    rival: { bond: 30, dates: 3 },
  },
  /** After a hangout with someone who can spark, the chance they write. */
  sparkChance: 0.3,
  /** "As friends!" closes it for this many days. */
  friendsDays: 30,
  /** Dates give more bond and cool Burnout a little more. */
  dateBond: 1.5,
  dateBurnout: -1,
  /** "Ask to be official": the chance of a no at the bond needed, falling to `minDecline` at +100. */
  officialDecline: 0.5,
  minDecline: 0.05,
  /** Endings on a date with the partner. */
  endings: { kiss: 2, hug: 1, goodnight: 0 } as Record<'kiss' | 'hug' | 'goodnight', number>,
  /** Below this bond, the partner ends it (Friend). */
  breakBelow: 15,
  breakupBond: -15,
  /** Going public: fans as a share of followers, Obsession Heat from shippers, haters as a share of the fans. */
  publicFans: 0.03,
  publicHeat: 8,
  publicHaters: 0.3,
  /** A public break-up: Outrage Heat. */
  publicBreakupHeat: 5,
  /** Staying private: a rumour event's chance each night while dating. */
  rumourChance: 0.04,
};

/** The Best Friend posts on this day (the player always sees a post on day 1, M13-D22)… */
export const BFF_FIRST_POST = 1;
/** …then every this many days (S4): 1, 4, 7, 10… */
export const BFF_POST_EVERY = 3;
/** The Best Friend's bond never falls below this (Friend). */
export const BFF_BOND_FLOOR = 15;
