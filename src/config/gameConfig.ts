// ─────────────────────────────────────────────────────────────
// GAME CONFIG: the game's structure and tuning values.
//
// SAFE TO EXPERIMENT: change any number or name here and the
// interface updates automatically. No panel should hard-code these.
// Values come from Systems Design v0.3 where it gives them; they
// are illustrations for prototyping, not balance (SD "About").
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';

// ── Time (SD 1.2, 9.6) ──
export const DAY_SLOTS = ['Morning', 'Afternoon', 'Evening', 'Night'] as const;
export type DaySlot = (typeof DAY_SLOTS)[number];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'] as const;
export const DAYS_PER_SEASON = 28;
export const DAYS_PER_YEAR = 112;
export const DAYS_PER_WEEK = 7;
/** Pets unlock after the first season: Summer 1 of year 1 (SD 7.5). */
export const PETS_UNLOCK_DAY = 29;

// ── Heat (SD 3.6, 3.7) ──
export const HEAT_MAX = 100;
export const HEAT_BANDS = [
  { name: 'Calm', min: 0 },
  { name: 'Buzzing', min: 25 },
  { name: 'Hot', min: 50 },
  { name: 'Danger', min: 75 },
] as const;
export type HeatBand = (typeof HEAT_BANDS)[number]['name'];
export const TROUBLE_TYPES = ['Outrage', 'Legal', 'Obsession', 'Burnout'] as const;
export type TroubleType = (typeof TROUBLE_TYPES)[number];
/** Points behind each hint arrow: ▲, ▲▲, ▲▲▲ (SD 3.7, 3.8). */
export const HEAT_ARROW_POINTS = { 1: 4, 2: 10, 3: 20 } as const;
export const HEAT_DAILY_COOLING = 4;
export const MODERATION_COOLING = { auto: 4, manualMax: 8 };
/** Manual moderation wins over this share of the haters: base + perScore × the Comment Duty score (Milestone 6, two-shot build). */
export const MODERATION_WIN_OVER = { base: 0.004, perScore: 0.02 };

// ── Audience (SD 3.3, 3.4) ──
/** Notorious (80%+ haters) added Dec 14 (O-M1). It counts as Infamous wherever a requirement names Infamous. */
export const REPUTATION_BANDS = ['Beloved', 'Relatable', 'Controversial', 'Infamous', 'Notorious'] as const;
export type ReputationBand = (typeof REPUTATION_BANDS)[number];

export const FOLLOWER_TIERS = [
  { name: 'Nobody', minFollowers: 0, opens: tx('A phone, a part-time job and a dream', 'Modal HP, kerja paruh waktu, dan mimpi') },
  { name: 'Micro', minFollowers: 1_000, opens: tx('Ad contracts; Short videos; Gifted brand offers', 'Kontrak iklan; Video pendek; Tawaran gifted dari brand') },
  { name: 'Rising', minFollowers: 10_000, opens: tx('Livestreams and collabs; Paid shout-outs; Heat that really hurts', 'Livestream dan collab; Shout-out berbayar; Heat yang mulai terasa') },
  { name: 'Influencer', minFollowers: 100_000, opens: tx('Brand deals; A second niche after year 1', 'Brand deal; Niche kedua setelah tahun 1') },
  { name: 'Celebrity', minFollowers: 1_000_000, opens: tx('Merch; Ambassador offers', 'Merch; Tawaran jadi ambassador') },
  { name: 'Icon', minFollowers: 10_000_000, opens: tx('A place among the most famous people online', 'Tempat di antara orang-orang paling terkenal di internet') },
] as const;
export type TierName = (typeof FOLLOWER_TIERS)[number]['name'];

// ── Money (SD 8.1) ──
// Basic living costs moved to config/economyConfig.ts (LIVING_COST_PER_SLOT by tier, Milestone 5).

// ── Debt (SD 8.4; Milestone 2, T-05). Days count from the first night below $0 (day 0). ──
export const DEBT = {
  /** From this day in debt, followers fall each night; fans leave faster than haters. OPEN shares. */
  lossFromDay: 3,
  /** The "You're in debt" warning shows again only after this many days. OPEN. */
  warnAgainDays: 14,
  fanLossShare: 0.02,
  haterLossShare: 0.01,
  /** The lifeline arrives on this day, if none was offered in the last four seasons (112 days). */
  lifelineDay: 5,
  lifelineCooldownDays: 112,
  /** From this day, one asset event every `assetEveryDays`. Order follows SD 8.4's list. */
  assetFromDay: 7,
  assetEveryDays: 2,
  /** Heat the lifeline's darker choices add (Loan shark: Legal, amount OPEN; Sell your story: +15 Outrage, SD 8.4). */
  loanSharkLegalHeat: 10,
  sellStoryOutrage: 15,
};

// ── Skipping moderation (SD 1.6; Milestone 2, T-02) ──
/** The risk is rolled at the end-of-day check with the chance roll (CHANCE_BASE + Heat band bonus). OPEN amounts. */
export const SKIP_RISK = { refund: 40, fansLost: 20, hatersGained: 10 };

// ── Actions (SD 1.4) ──
// Reward shares live with the rest of the content model in contentConfig.ts.
// Jobs, moderation and special actions use the same shares.
export { AUTO_SHARE as AUTO_REWARD_MULTIPLIER, STAR_SHARES as STAR_MULTIPLIERS } from './contentConfig';

/** Share of the final likes shown on the result screen; the rest arrive through the day (SD 2.3). */
export const LIKES_SHOWN_AT_RESULT = 0.4;

// ── Events (SD 9.1, 9.8) ──
export const CHANCE_EVENT_EVERY_DAYS = 2;
export const CHANCE_BASE = 0.25;
export const CHANCE_HEAT_BONUS: Record<HeatBand, number> = { Calm: 0, Buzzing: 0.05, Hot: 0.1, Danger: 0.15 };
export const MAX_EVENTS_PER_DAY = 3;


// ── Starting points ──
/** A brand-new creator on Spring 1 (GDD 4.4). */
export const NEW_CREATOR = {
  handle: '@new.creator',
  day: 1,
  money: 60,
  fans: 40,
  haters: 10,
  trouble: { Outrage: 0, Legal: 0, Obsession: 0, Burnout: 0 },
  reputationBand: 'Relatable' as ReputationBand,
};

/** The GDD's example day (GDD 4.1): Maya, Day 6, just reached Micro, a quarter haters, Heat Buzzing. */
export const DEMO_CREATOR = {
  handle: '@maya.makes',
  day: 6,
  money: 320,
  fans: 1_065,
  haters: 355,
  trouble: { Outrage: 18, Legal: 0, Obsession: 12, Burnout: 0 },
  reputationBand: 'Relatable' as ReputationBand,
};
