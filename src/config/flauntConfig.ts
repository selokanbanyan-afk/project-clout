// ─────────────────────────────────────────────────────────────
// FLAUNT CONFIG (Milestone 3; SD 2.6–2.10; decisions O-01 to O-12
// in claude/v0.4-decision-log.md). SAFE TO EXPERIMENT: values marked
// OPEN are amounts the documents don't define.
// ─────────────────────────────────────────────────────────────

import type { HeatBand } from './gameConfig';

// ── Who posts (SD 2.7) ──
/** Other creators (not the rival) post this many times a day: one at Morning, one after each action until the quota is used. */
export const CREATOR_POSTS_PER_DAY: [number, number] = [3, 5];
/** The rival posts every 1–2 days: always if she skipped yesterday, otherwise with this chance (OPEN). */
export const RIVAL_POST_CHANCE = 0.5;
/** After the player rides a trend, the rival's next post uses the same trend with this chance (SD 2.8, OPEN, O-07). */
export const RIVAL_COPIES_TREND = 0.5;

// ── Creator followers (SD 2.8, 2.9; O-04, O-05) ──
/**
 * Each Morning a creator's stored followers move this share of the way to their target
 * (their usual multiple of the player's). The rival tracks the player fully (SD 2.8: "their
 * numbers track the player"); the others drift, so there is some movement between them (OPEN).
 */
export const CREATOR_FOLLOWER_EASING = { rival: 1, others: 0.5 };
/** The rival keeps 1.5× the player's followers until Influencer, then the ratio eases to `atFollowers` (OPEN). */
export const RIVAL_CURVE = { ratio: 1.5, from: 100_000, to: 3_000_000, endRatio: 1, floorRatio: 0.8 };
/** The rival never has fewer followers than this (lead, Dec 18): the yacht clip got Sasha 10K, so she starts at 15K and stays there until 1.5× the player passes it. */
export const RIVAL_MIN_FOLLOWERS = 15_000;

// ── Like-backs (SD 2.9; M11: bond replaces rapport, see socialConfig.ts) ──
/** Creators who know the player like each new player post with this chance, adding this share of their followers as likes (O-06, OPEN). */
export const LIKE_BACK = { chance: 0.3, followerShare: 0.005 };

// ── Collab requests (SD 2.9; O-09, decided Dec 14 with OPEN amounts) ──
export const COLLAB = {
  /** Base chance a creator declines: Acquainted 30% (M11: was "Mutual" rapport), Friend 10% (only with a good reason). */
  declineMutual: 0.3,
  declineFriend: 0.1,
  /** Heat raises it; Danger makes a collab impossible. */
  heatAdds: { Calm: 0, Buzzing: 0.05, Hot: 0.2, Danger: 1 } as Record<HeatBand, number>,
  /** Every point of hater share above `haterShareFrom` adds this much; at `impossibleHaterShare` nobody will collab. */
  haterShareFrom: 0.25,
  haterShareWeight: 1,
  impossibleHaterShare: 0.6,
  /** An accepted collab can be made until the end of the day after. */
  validDays: 1,
  /** The same person collabs again after this many days (ADR-090): their audience has just seen you. */
  againDays: 7,
  /** Days from one collab to the next, whoever it is with (ADR-090): a guest is special, not every post. */
  everyDays: 3,
};

// ── Brand offers (SD 2.10; decided Dec 14) ──
export const MISSED_OFFER = {
  /** A missed due day pauses that brand for a season. */
  pauseDays: 28,
  /** It hurts: this share of fans leave (OPEN). */
  fanLossShare: 0.03,
  /** And the rival may take the deal (OPEN chance), costing more fans when the event resolves. */
  rivalTakesChance: 0.5,
};

// ── My posts (SD 2.6; O-10) ──
export const PINNED_POSTS = 3;

// ── Comic event: liking the rival outside a feud (SD 2.8, OPEN chance) ──
export const RIVAL_FAN_EVENT_CHANCE = 0.25;

/**
 * v0.5 Team pass (TM-03, decided Dec 15): finished brand offers come back.
 * A done, declined or missed offer is open again this many days after it
 * closed (a season, like the pause for a missed offer), with a new post in
 * the feed. Before this, the 8 offers were once per game.
 */
export const OFFER_RETURN_DAYS = 28;
