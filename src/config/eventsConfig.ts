// ─────────────────────────────────────────────────────────────
// EVENTS AND REPUTATION CONFIG (Milestone 4; SD 3.4, 3.7, 3.9,
// 9.5–9.10; decisions O-M1 to O-M12 in claude/v0.4-decision-log.md).
// SAFE TO EXPERIMENT: values marked OPEN are amounts the documents
// don't define; the simulation (`npm run simulate`) reports their effect.
// ─────────────────────────────────────────────────────────────

import type { HeatBand, ReputationBand, TierName } from './gameConfig';

// ── Reputation (SD 3.4; O-M1, O-M11) ──
/** Upper edge of each band's hater share. Notorious (80%+) added Dec 14. */
export const REPUTATION_LINES: { band: ReputationBand; below: number }[] = [
  { band: 'Beloved', below: 0.15 },
  { band: 'Relatable', below: 0.35 },
  { band: 'Controversial', below: 0.55 },
  { band: 'Infamous', below: 0.8 },
  { band: 'Notorious', below: Infinity },
];
/** Reputation follows the hater share slowly: each night it moves this share of the way (OPEN). */
export const REPUTATION_SMOOTHING = 0.15;
/** A band changes only once the reputation score is this far past the line (OPEN). */
export const REPUTATION_MARGIN = 0.02;
/** Daily trouble at the end-of-day check, before cooling (SD 3.4; OPEN amounts). */
export const DAILY_TROUBLE: Partial<Record<ReputationBand, number>> = { Controversial: 2, Infamous: 4, Notorious: 6 };
/** Heat when the day's new followers were mostly haters (GDD 6.7, SD 3.7; OPEN). */
export const HATER_TILT = { share: 0.5, heat: 3, minNewFollowers: 5 };

// ── Event outcome sizes (O-M2, decided Dec 14; tuned by `npm run simulate:events`) ──
/**
 * A choice's ▲ / ▲▲ / ▲▲▲ for fans and haters is a share of the audience
 * (fans of current fans, haters of current followers). A small ▲ is about one
 * day of organic growth at that size, so its share falls as the audience grows,
 * the same way growth does (measured Dec 14, no-outcome simulation):
 *   1K 4.8% · 10K 1.7% · 100K 0.5% · 1M 0.33% · 10M ~0.25% a day.
 * Shares between these points are interpolated on a log scale, so nothing
 * jumps at a tier line. Medium is ×2.5 and large ×5 a small, and the gap
 * widens a little at the top (`spreadAtIcon`). Minimum counts keep early days felt.
 */
export const OUTCOME_SIZES = {
  smallShareAt: [
    { followers: 1_000, share: 0.048 },
    { followers: 10_000, share: 0.017 },
    { followers: 100_000, share: 0.005 },
    { followers: 1_000_000, share: 0.0033 },
    { followers: 10_000_000, share: 0.0025 },
  ],
  multiple: { 1: 1, 2: 2.5, 3: 5 } as Record<1 | 2 | 3, number>,
  minimum: { 1: 5, 2: 15, 3: 40 } as Record<1 | 2 | 3, number>,
  /** At 10M followers, medium is ×1.2 and large ×1.3 of their usual multiple; small never changes. */
  spreadAtIcon: { 1: 1, 2: 1.2, 3: 1.3 } as Record<1 | 2 | 3, number>,
  spreadFrom: 1_000,
  spreadTo: 10_000_000,
  /**
   * Milestone 6 pacing (two-shot build): event sizes at half strength,
   * because with job and content cards a day sees about 1.1 events.
   * Multiplies the count and the minimum.
   */
  strength: 0.5,
};

/**
 * Milestone 6 pacing (two-shot build): no single gain (a post, a shift,
 * an event, a reward) adds more than this share of the gap to the next
 * tier, with a floor. Tier lines are crossed by a run of good days,
 * never by one lucky post.
 */
export const GAIN_CAP = { gapShare: 1 / 3, floor: 60, pastIconMultiple: 3 };

// ── Rolled "?" choices (O-M3, decided Dec 14: good, bad or unique) ──
export const ROLL_WEIGHTS = { good: 0.55, bad: 0.35, unique: 0.1 };

// ── Chance events (SD 9.8, 9.9; O-M5) ──
/** Share of trouble events by Heat band (SD 9.8, documented). */
export const TROUBLE_SHARE: Record<HeatBand, number> = { Calm: 0.3, Buzzing: 0.45, Hot: 0.6, Danger: 0.75 };
/** Action tags fade by this share each night (OPEN). */
export const TAG_FADE = 0.3;
/** An event reacting to a tag at full weight is this many times likelier (OPEN). */
export const TAG_WEIGHT = 2;
/** A chance event can't repeat within this many days; the same cast at most once in this many days (OPEN). */
export const CHANCE_COOLDOWN_DAYS = 14;
export const CAST_SPACING_DAYS = 3;
/** Days 1–3 have no scheduled or chance events apart from the welcome (SD 9.5). */
export const TUTORIAL_DAYS = 3;

// ── Lucky events (v0.9, ADR-104; data/luckyEvents.ts) ──
export const LUCKY = {
  /** The first one comes for sure on the first chance check from this day. */
  sureFrom: { 'quick-money': 6, 'big-stream': 8 } as Record<string, number>,
  repeatDays: 16,
  money: 500,
  /** The whole stream: this share of your fans on top of a large ▲ (still under the gain cap). Likes on the last two days' posts are multiplied. */
  bigFanShare: 0.4,
  bigLikes: 4,
  smallLikes: 2,
};

// ── Job events (Milestone 4 addition, Dec 14; OPEN) ──
/** After each shift, the chance that one of that job's cards plays. At most one job event a day. */
export const JOB_EVENT_CHANCE = 0.35;
/** A job card can't repeat within this many days. */
export const JOB_EVENT_COOLDOWN_DAYS = 10;

// ── Content events (Milestone 4 addition, Dec 14; OPEN) ──
/** After each post, the chance that one of that content type's cards plays. At most one content event a day. */
export const CONTENT_EVENT_CHANCE = 0.25;
/** A content card can't repeat within this many days. 28 since ADR-118 (was 10): over five years, a player of one content type saw the same four cards about forty times each. */
export const CONTENT_EVENT_COOLDOWN_DAYS = 28;

// ── Stat events (SD 9.7) ──
/** Heat band events re-arm only after Heat falls this far below their line (SD 3.7). */
export const HEAT_REARM = 10;
/** Crossing Heat 25 plays "Getting noticed" only sometimes (O-M7, decided Dec 14: low chance). */
export const HEAT_25_CHANCE = 0.25;
/** "Money high" for Rich and tempted: this many days of the tier's typical job income (O-M6). */
export const RICH_DAYS_OF_INCOME = 10;
/**
 * A typical day of income per tier, for "money high" (O-M6). Milestone 5:
 * the balanced player's median daily income in `npm run simulate:economy`
 * (Dec 14); Icon is extrapolated. Re-read after any economy retune.
 */
export const TYPICAL_DAILY_INCOME: Record<TierName, number> = { Nobody: 40, Micro: 40, Rising: 580, Influencer: 3_500, Celebrity: 8_700, Icon: 25_000 };
/** Cooldown for repeatable state events (Rich and tempted, the wholesome call, Hide from the haters). */
export const STATE_EVENT_COOLDOWN = 21;
/** First hater wave: haters pass this many (SD 9.7). */
export const FIRST_HATER_WAVE = 100;
/** Outnumbered (haters > fans) re-arms once fans lead by this share again (OPEN). */
export const OUTNUMBERED_REARM = 0.1;

// ── Meltdowns (SD 3.9, documented) ──
export const MELTDOWN_DROP = 40;
/** For this many days after a Meltdown, Heat can't pass 99. */
export const MELTDOWN_CAP_DAYS = 7;
