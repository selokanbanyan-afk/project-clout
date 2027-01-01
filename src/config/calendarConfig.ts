// ─────────────────────────────────────────────────────────────
// THE CALENDAR'S DATES (ADR-118): five years of planned events.
//
// A date is fixed; the card is not. Each date draws from a pool
// (data/calendar/), and the game picks a card that fits the player's
// tier and has not been seen yet (game/calendarDays.ts). So two players
// on the same day get events their own size, and nobody reads the same
// Halloween twice until the pool runs out.
//
// SPACING: planned days are at least MIN_GAP days apart, about six a
// season. The days between belong to trends, chance events, hangouts
// and the stories still to come. A test checks it.
// SAFE TO EXPERIMENT: move a day, but keep the gaps.
// ─────────────────────────────────────────────────────────────

export type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

/** Planned days after the Flaunties are never closer than this. */
export const MIN_GAP = 3;

/** `first`: the card for the first time this date comes, whoever you are (if it fits your tier). */
export type CalendarDate = { pool: string; season: SeasonName; day: number; fromYear?: number; toYear?: number; niche?: string; first?: string };

export const CALENDAR_DATES: CalendarDate[] = [
  // ── Holidays: every player ──
  { pool: 'new-year', season: 'Spring', day: 1, fromYear: 2, first: 'new-year' },
  { pool: 'valentines', season: 'Spring', day: 14, first: 'valentines' },
  { pool: 'egg-hunt', season: 'Spring', day: 27 },
  { pool: 'beach-day', season: 'Summer', day: 3 },
  { pool: 'flaunt-day', season: 'Summer', day: 21 },
  { pool: 'school', season: 'Autumn', day: 4 },
  { pool: 'harvest', season: 'Autumn', day: 24 },
  { pool: 'halloween', season: 'Autumn', day: 28, first: 'halloween' },
  { pool: 'mega-sale', season: 'Winter', day: 7, first: 'mega-sale' },
  { pool: 'gift-season', season: 'Winter', day: 24, first: 'gift-season' },
  { pool: 'new-years-eve', season: 'Winter', day: 28, first: 'new-years-eve' },
  // ── Each niche's big day, once a year ──
  { pool: 'fashion-week', season: 'Spring', day: 20, niche: 'Fashion', first: 'spring-fashion-week' },
  { pool: 'game-expo', season: 'Summer', day: 25, niche: 'Gaming' },
  { pool: 'food-festival', season: 'Summer', day: 25, niche: 'Travel' },
  { pool: 'comedy-festival', season: 'Autumn', day: 20, niche: 'Comedy' },
  // Resolution Week falls in the tutorial in year 1, so Sport gets a marathon that autumn instead.
  { pool: 'marathon', season: 'Autumn', day: 20, niche: 'Sport', toYear: 1 },
  { pool: 'resolution-week', season: 'Spring', day: 5, niche: 'Sport', fromYear: 2 },
  // ── The season's story: one a season, three cards (the Flaunties are the first spring's) ──
  { pool: 'season-story', season: 'Spring', day: 8, fromYear: 2 },
  { pool: 'season-story', season: 'Summer', day: 8 },
  { pool: 'season-story', season: 'Autumn', day: 8 },
  { pool: 'season-story', season: 'Winter', day: 11 },
];

/** Days from a season story's first card to its second, and from the second to the last. They keep clear of the dates above. */
export const STORY_GAPS: Record<SeasonName, [number, number]> = { Spring: [3, 6], Summer: [4, 4], Autumn: [4, 4], Winter: [4, 4] };
