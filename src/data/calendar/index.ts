// ─────────────────────────────────────────────────────────────
// THE CALENDAR'S CARDS (ADR-118), by pool. Which day draws from which
// pool: config/calendarConfig.ts. How one is picked: game/calendarDays.ts.
//
//   storiesTown / storiesFame   season stories, three cards each
//   holidaysWarm / holidaysCold   spring and summer / autumn and winter
//   nicheDays                   each niche's big day
//
// To add a card: put it in its pool, with minTier / maxTier if it only
// suits some sizes. Keep at least five cards for every tier (a test checks).
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import type { GameEvent } from '../events';
import { COLD_HOLIDAYS } from './holidaysCold';
import { WARM_HOLIDAYS } from './holidaysWarm';
import type { SeasonStory } from './kit';
import { NICHE_DAYS } from './nicheDays';
import { FAME_STORIES } from './storiesFame';
import { TOWN_STORIES } from './storiesTown';

export const SEASON_STORIES: SeasonStory[] = [...TOWN_STORIES, ...FAME_STORIES];
/** A story's tier range is its first card's. */
const openers = SEASON_STORIES.map((s): GameEvent => ({ ...s.cards[0], minTier: s.minTier, maxTier: s.maxTier }));
const later = SEASON_STORIES.flatMap((s) => s.cards.slice(1));

/** Cards written for the calendar, by pool. Cards older than the calendar join their pool through `first` in calendarConfig. */
export const CALENDAR_POOLS: Record<string, GameEvent[]> = { ...WARM_HOLIDAYS, ...COLD_HOLIDAYS, ...NICHE_DAYS, 'season-story': openers };
export const CALENDAR_EVENTS: GameEvent[] = [...Object.values(CALENDAR_POOLS).flat(), ...later];

/** 1 for a story's second card, 2 for its third (and for every version of it); undefined for anything else. */
const beats = new Map(SEASON_STORIES.flatMap((s) => {
  const first = new Set(s.cards[0].choices.flatMap((c) => [c, c.rolled?.bad, c.rolled?.unique]).flatMap((o) => o?.followUp ?? []));
  return s.cards.slice(1).map((e) => [e.id, first.has(e.id) ? 1 : 2] as const);
}));
export const storyBeat = (id: string): 1 | 2 | undefined => beats.get(id) as 1 | 2 | undefined;

/** What a date is called, for "coming up" (the Menu). Season stories are a surprise, so they have no name. */
export const DATE_NAMES: Record<string, string> = {
  'new-year': tx('New Year', 'Tahun Baru'), valentines: tx("Valentine's Day", 'Hari Valentine'), 'egg-hunt': tx('The town egg hunt', 'Lomba cari telur kota'),
  'beach-day': tx('The first beach day', 'Hari pantai pertama'), 'flaunt-day': tx("Flaunt's birthday", 'Ulang tahun Flaunt'), school: tx('Back to school', 'Hari pertama sekolah'),
  harvest: tx('The harvest fair', 'Pekan raya panen'), halloween: tx('Halloween', 'Halloween'), 'mega-sale': tx('Mega Sale Day', 'Hari Diskon Besar'),
  'gift-season': tx('Gift Season', 'Musim Kado'), 'new-years-eve': tx("New Year's Eve", 'Malam Tahun Baru'), 'fashion-week': tx('Spring Fashion Week', 'Pekan Mode Musim Semi'),
  'game-expo': tx('The Game Expo', 'Game Expo'), 'food-festival': tx('The Summer Food Festival', 'Festival Kuliner Musim Panas'), 'comedy-festival': tx('The Comedy Festival', 'Festival Komedi'),
  marathon: tx('The City Marathon', 'Maraton Kota'), 'resolution-week': tx('Resolution Week', 'Pekan Resolusi'),
};
