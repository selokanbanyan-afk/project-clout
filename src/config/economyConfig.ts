// ─────────────────────────────────────────────────────────────
// ECONOMY AND PROGRESSION CONFIG (Milestone 5; GDD 6.2, 6.11, 6.13;
// SD 5, 7.2–7.4, 8.1–8.4; decisions in claude/v0.4-decision-log.md).
// Every amount here is a tuning value (OPEN unless marked decided);
// `npm run simulate:economy` reports what they do to money and pace.
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { TierName } from './gameConfig';

// ── Income that follows followers (decided Dec 14: starts at 5K) ──
/** Below this, income is jobs only: early game is about getting by. */
export const MONETISATION_FROM = 5_000;
/**
 * "Fame" jobs (creator work: shoots, festival crew, promos) pay more as the
 * audience grows: pay × (followers / 5K) ^ exponent from 5K on. Generic
 * jobs (shop, café, factory, charity) stay fixed.
 */
export const FAME_PAY = { exponent: 0.4 };
/**
 * v0.9 (ADR-082): the everyday jobs (data/jobGrades.ts) become bigger versions of themselves as you
 * climb, and pay this many times more, so a job never costs money at a high tier. Creator work
 * (fame jobs, posts, deals) still pays better.
 */
export const JOB_PAY_BY_TIER: Record<TierName, number> = { Nobody: 1, Micro: 1, Rising: 1.4, Influencer: 5, Celebrity: 22, Icon: 88 };
/** No job pays less than its slots' living costs × this: even a zero-star round (half pay) comes out ahead. */
export const JOB_PAY_FLOOR = 2.1;
/**
 * Ad revenue, video posts only (decided Dec 14: "only if you upload a video"):
 * dollars per 1,000 views, from 5K followers. Views come from the post's
 * likes, so a viral video pays more and a flop pays less.
 */
export const AD_REVENUE = { perThousandViews: 2 };
/**
 * v0.9 (ADR-103): before MONETISATION_FROM, fans tip a post made on your own account (not for a brand):
 * dollars by its stars (0 to 3; Auto-post has one amount), and several times that when it goes Popular or
 * better. So a creator who mostly posts can save for a first home too. Ads and royalties take over at 5K.
 * Tuned with `npm run simulate:start`.
 */
export const FAN_TIPS = { byStars: [4, 9, 13, 18], auto: 9, popular: 2.5, viral: 6 };
/** Paid shout-outs pay the larger of their base fee and this much per follower. */
export const SHOUTOUT_PAY_PER_FOLLOWER = 0.012;

/**
 * v0.9 (ADR-082): royalties. Old posts keep earning a little every night, from MONETISATION_FROM on, to
 * help with the living costs of a bigger life. A share of the day's living costs: `from` on entering a
 * tier, up to `to` on the edge of the next one. Always under 1: the rest, the home and the team still
 * need a day's work.
 */
export const ROYALTIES = { from: 0.4, to: 0.6 };

// ── Brand contracts (decided Dec 14: passive earnings with goals) ──
export const CONTRACTS = {
  /** Active contracts at once; a Manager adds one. */
  slots: 1,
  managerExtraSlots: 1,
  /** Finishing the goal pays this many days of the fee as a bonus. */
  completionBonusDays: 3,
  /** A missed goal ends the pay, costs this share of fans and pauses the brand for a season (M3's missed offer). */
  missedFanShare: 0.03,
};

// ── Living costs (E-6, decided Dec 14: scale with tier, steeply) ──
/** Per slot; four slots a day. The price of the life a creator of that size lives. */
export const LIVING_COST_PER_SLOT: Record<TierName, number> = {
  Nobody: 5,
  Micro: 7,
  Rising: 20,
  Influencer: 70,
  Celebrity: 300,
  Icon: 1_200,
};

// ── Household tax (decided Dec 14: like The Sims' bills) ──
/**
 * Each night: (home price + the price of every piece of furniture owned)
 * × the home's tax rate. More furniture and a grander home mean bigger
 * bills, so upgrading without a stable income leads to debt.
 */
export const TAX_RATE_BY_HOME_TIER = [0, 0.004, 0.005, 0.006, 0.007, 0.009, 0.011, 0.013];

// ── Real estate (decided Dec 14: a fifth Map place) ──
/** Moving out sells the current home back for this share of its price. */
export const HOME_RESALE_SHARE = 0.5;

// ── Home bonuses (decided Dec 14: better homes → more slots → niche bonuses) ──
/** Added to post quality (the discovery part of likes), summed and capped. */
export const HOME_BONUS = {
  furniture: { small: 0.01, large: 0.02 },
  niche: { small: 0.03, large: 0.06 },
  /** Signature piece by step (1–4). */
  signature: [0.05, 0.08, 0.12, 0.18],
  /**
   * Milestone 7 (M7-03): the ceiling on furniture bonuses rises with the
   * home's tier (index = tier − 1), replacing M5's single 40% cap, so
   * every move up raises what a full room is worth.
   */
  capByHomeTier: [0.15, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7],
  /** Milestone 7 (M7-04): the lowest home tier each signature step (1–4) fits in. Below it, the piece waits in storage. */
  signatureMinHomeTier: [1, 1, 4, 6],
};

/** The furniture-bonus ceiling for a home tier (1–8). */
export function homeBonusCap(homeTier: number): number {
  const caps = HOME_BONUS.capByHomeTier;
  return caps[Math.min(caps.length, Math.max(1, homeTier)) - 1];
}

// ── Team (decided Dec 14) ──
export type StaffTier = 1 | 2 | 3 | 4;
/** The creator tier at which each staff tier opens for hiring. */
export const STAFF_TIER_OPENS: Record<StaffTier, TierName> = { 1: 'Micro', 2: 'Rising', 3: 'Influencer', 4: 'Celebrity' };
/** Starting skill and potential (0–100) by staff tier: better tiers start higher and can grow further. */
export const STAFF_SKILL: Record<StaffTier, { start: [number, number]; potential: [number, number] }> = {
  1: { start: [20, 30], potential: [45, 55] },
  2: { start: [35, 45], potential: [60, 70] },
  3: { start: [50, 60], potential: [75, 85] },
  4: { start: [65, 75], potential: [90, 100] },
};
/** Skill grows this much each week until it reaches potential. */
export const STAFF_GROWTH_PER_WEEK = 2;
/**
 * Weekly wage, from starting skill to potential. A tier's starting wage equals
 * the previous tier's top wage, so a better hire costs what a fully grown
 * one did, with more room to grow (decided Dec 14).
 */
export const STAFF_WAGE: Record<StaffTier, [number, number]> = { 1: [50, 120], 2: [120, 400], 3: [400, 1_500], 4: [1_500, 6_000] };
export const ROLE_WAGE_MULT = { Moderator: 1, Editor: 1.4, Manager: 1.8 } as const;
/** Hiring fee: this many weeks of the starting wage. */
export const HIRING_FEE_WEEKS = 2;
/** How many candidates each role shows; the list changes every Monday (day 1 of the week). */
export const CANDIDATES_PER_ROLE = 3;
/**
 * v0.5 Team pass (TM-04, decided Dec 15): the lowest staff tier each role is
 * hired at. No tier-1 Moderators: the first ones appear at Rising (tier 2).
 */
export const ROLE_MIN_STAFF_TIER: Record<'Moderator' | 'Editor' | 'Manager', StaffTier> = { Moderator: 2, Editor: 1, Manager: 1 };
/**
 * TM-04: a Moderator sometimes botches the night: tier × (1 − skill/100) is the
 * chance. A mistake cools half the Heat, wins over no one, and annoys a few fans
 * into haters (misblocked). Tier 2 are bots and slip up often. PLACEHOLDER numbers.
 */
export const MODERATOR_MISTAKE = {
  chanceByTier: { 1: 0.6, 2: 0.5, 3: 0.15, 4: 0.05 } as Record<StaffTier, number>,
  coolingShare: 0.5,
  misblockedFanShare: 0.003,
};
/** Benefits by skill (0–100). */
export const STAFF_EFFECT = {
  /**
   * Moderator: night moderation without the player, freeing the Night slot. Cooling (4–10) and
   * haters won over grow with skill. v0.5 Team pass (TM-01): haters are won over as a share, like
   * Comment Duty (gameConfig MODERATION_WIN_OVER), as if the player scored skill/100. M5's flat
   * skill × 0.12 people stopped matching once M6 made manual moderation a share.
   */
  moderator: { coolingMin: 4, coolingMax: 10 },
  /** Editor: post quality × (1 + skill × this). */
  editorQualityPerSkill: 0.0025,
  /** Manager: contract fees and shout-out pay × (1 + skill × this). */
  managerPayPerSkill: 0.005,
};

// ── ADR-105: what a Manager tells the player ──
export type EstimatePart = 'likes' | 'fans' | 'money' | 'haters' | 'views' | 'heat' | 'viral' | 'why';
/**
 * The parts of a post's estimate the player can see: likes without a Manager, and what each Manager tier adds on top of
 * the tiers below it. From `earlyAtSkill` a Manager also knows the first part of the next tier.
 */
export const MANAGER_ESTIMATES: { base: EstimatePart[]; byTier: Record<number, EstimatePart[]>; earlyAtSkill: number } = {
  base: ['likes'],
  byTier: { 1: ['fans', 'money'], 2: ['haters', 'views', 'heat'], 3: ['viral'], 4: ['why'] },
  earlyAtSkill: 50,
};
/** How many of today's trends the player hears about, by Manager tier; one more from `moreAtSkill` in the tiers it names. All run on the same days. */
export const MANAGER_TRENDS = { none: 1, byTier: { 1: 1, 2: 2, 3: 2, 4: 3 } as Record<number, number>, moreAtSkill: { tier: 3, skill: 70 } };

// ── Milestone 6: a reference day's income by tier ──
/**
 * What a typical day earns at each tier, used to size rewards that
 * should stay worth having as the creator grows (brief and request
 * pay, pop-up and merch takings). From the two-shot build's tuning,
 * which used our M5 numbers. OPEN.
 */
export const REFERENCE_DAY_INCOME: Record<TierName, number> = { Nobody: 40, Micro: 40, Rising: 580, Influencer: 3_500, Celebrity: 8_700, Icon: 25_000 };

// ── Milestone 6: weekly and event specials (two-shot build values) ──
/**
 * v0.9 (ADR-104): ad contracts (data/adContracts.ts), signed with one slot from 1K followers. Every post of your own
 * then pays perPost (by tier) × the kind's share × the stars. `reach` is by how far the post went.
 */
export const AD_CONTRACT = {
  from: 1_000,
  days: 10,
  perPost: { Nobody: 15, Micro: 22, Rising: 90, Influencer: 420, Celebrity: 1_100, Icon: 3_000 } as Record<TierName, number>,
  steady: { ordinary: 1, popular: 1, viral: 1, mega: 1 },
  reach: { ordinary: 0.5, popular: 3, viral: 8, mega: 12 },
  loud: { ordinary: 1.6, popular: 1.6, viral: 1.6, mega: 1.6 },
  /** Loud: haters from each post, as a share of the followers. */
  loudHaters: 0.004,
};

/** v0.9 (ADR-104): something small waiting in town on most days (data/townFinds.ts). Cash by tier. */
export const TOWN_FINDS = {
  fromDay: 4,
  chance: 0.7,
  cash: { Nobody: 20, Micro: 30, Rising: 120, Influencer: 500, Celebrity: 1_200, Icon: 3_000 } as Record<TierName, number>,
  tokens: 6,
  calm: 5,
};

export const SPECIALS_RULES = {
  /** A special counts as a win at this mini-game score (0–1). */
  winScore: 0.5,
  /** Rival duel, weekly from 25K: beat a target score of base + up to spread, rising slowly with the days. Double tokens from 2.5M. */
  duel: { from: 25_000, targetBase: 48, targetSpread: 34, targetDayCap: 8, targetDayDivisor: 60, winTokens: 10, goldenFrom: 2_500_000 },
  /** Pop-up stall, weekly from 35K: takings = a reference day's income × (base + score × perScore). */
  popup: { from: 35_000, base: 0.5, perScore: 1.3 },
  /** Merch drop, weekly from 1M. */
  merch: { from: 1_000_000, base: 1, perScore: 3.2 },
  danceOffRapport: 3,
};

// ── v0.5 (Dec 15): furniture grades. Multiply a placed piece's quality bonus (still under the home cap). OPEN. ──
export const FURNITURE_GRADE = {
  priceBands: [
    { below: 100, name: 'Basic', factor: 1 },
    { below: 500, name: 'Trendy', factor: 1.1 },
    { below: 3_000, name: 'Designer', factor: 1.2 },
  ],
  topName: 'Couture',
  top: 1.3,
  rarity: { Common: 1.1, Rare: 1.2, Epic: 1.35, Legendary: 1.5 } as Record<'Common' | 'Rare' | 'Epic' | 'Legendary', number>,
};

// ── Milestone 7: Mega Sale Day (M7-09, decided Dec 15) ──
/** On Winter 7 (the Mega Sale card), clothing, furniture, equipment and Studio sets cost less. The Van and homes are excluded. */
export const MEGA_SALE = { season: 'Winter', dayOfSeason: 7, discount: 0.3, stores: ['clothing', 'furniture', 'equipment'] as const };

// ── Milestone 7: Van Specials (M7-10, decided Dec 15). PLACEHOLDER numbers. ──
export const VAN_SPECIAL_EFFECTS = {
  /** Haunted ring light: extra post quality on Autumn 22–28 (Halloween is Autumn 28). */
  hauntedHalloween: 0.1,
  hauntedFrom: { season: 'Autumn', dayOfSeason: 22 },
  /** Follower fertiliser: 0–4% a day, a fixed pattern by day. */
  fertiliserSteps: [0, 0.01, 0.02, 0.03, 0.04],
  /** Half-and-half mirror: this on odd days, nothing on even days. */
  mirrorOddDays: 0.03,
  /** Cheap designer bag: chance per post worn that a fan spots the fake, and its Legal Heat. */
  fakeBagChance: 0.15,
  fakeBagHeat: 8,
  /** Cursed hamster wheel: chance per night of a noise complaint, and the fine. */
  wheelChance: 1 / 7,
  wheelFine: 40,
};
