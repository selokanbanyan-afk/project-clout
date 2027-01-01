// The calendar's cards (ADR-118): every card is fair, short and drawn; every tier has enough of them; and the days are spaced out.
import { describe, expect, it } from 'vitest';
import { CALENDAR_DATES, MIN_GAP, STORY_GAPS } from '../../config/calendarConfig';
import { FOLLOWER_TIERS } from '../../config/gameConfig';
import { cardProblems, outcomes } from '../cardCheck';
import { castOf } from '../eventStaging';
import type { GameEvent } from '../events';
import { TIER_LIFE } from '../tierLife';
import { COLD_HOLIDAYS } from './holidaysCold';
import { WARM_HOLIDAYS } from './holidaysWarm';
import { NICHE_DAYS } from './nicheDays';
import { FAME_STORIES } from './storiesFame';
import { TOWN_STORIES } from './storiesTown';
import { CALENDAR_POOLS, SEASON_STORIES, storyBeat } from '.';

const FILES: Record<string, GameEvent[]> = {
  storiesTown: TOWN_STORIES.flatMap((s) => s.cards), storiesFame: FAME_STORIES.flatMap((s) => s.cards),
  holidaysWarm: Object.values(WARM_HOLIDAYS).flat(), holidaysCold: Object.values(COLD_HOLIDAYS).flat(),
  nicheDays: Object.values(NICHE_DAYS).flat(), tierLife: TIER_LIFE,
};
for (const [file, cards] of Object.entries(FILES)) {
  describe(file, () => {
    it('has fair, short cards', () => { expect(cards.flatMap((e) => cardProblems(e))).toEqual([]); });
    it('shows somebody in most of its pictures', () => {
      const alone = cards.filter((e) => castOf(e).kind !== 'person').map((e) => e.id);
      expect(alone.length, `nobody walks in: ${alone.join(', ')}`).toBeLessThanOrEqual(cards.length * 0.4);
    });
  });
}

const TIERS = FOLLOWER_TIERS.map((t) => t.name);
const fits = (e: { minTier?: string; maxTier?: string }, tier: string) => TIERS.indexOf(tier as never) >= (e.minTier ? TIERS.indexOf(e.minTier as never) : 0) && TIERS.indexOf(tier as never) <= (e.maxTier ? TIERS.indexOf(e.maxTier as never) : 9);

describe('five years', () => {
  it('every tier has enough cards for every date, so nothing repeats in five years', () => {
    for (const d of CALENDAR_DATES) for (const tier of TIERS) {
      if (d.pool === 'season-story') continue;
      const need = d.toYear === 1 ? 1 : 5 - ((d.fromYear ?? 1) - 1);
      const have = (CALENDAR_POOLS[d.pool] ?? []).filter((e) => fits(e, tier) && e.id !== d.first).length + (d.first ? 1 : 0);
      expect(have, `${d.pool} for ${tier}`).toBeGreaterThanOrEqual(need);
    }
    for (const tier of TIERS) {
      expect(SEASON_STORIES.filter((s) => fits(s, tier)).length, `stories for ${tier}`).toBeGreaterThanOrEqual(6);
      expect(TIER_LIFE.filter((e) => fits(e, tier)).length, `tier life for ${tier}`).toBeGreaterThanOrEqual(8);
    }
    expect(SEASON_STORIES.length).toBeGreaterThanOrEqual(19);
  });

  it('planned days keep their distance, in every season and for every niche', () => {
    const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
    for (const niche of ['Fashion', 'Comedy', 'Gaming', 'Travel', 'Sport']) {
      const days: number[] = [];
      for (let day = 21; day <= 560; day++) {
        const season = SEASONS[Math.floor((day - 1) / 28) % 4], of = ((day - 1) % 28) + 1, year = Math.floor((day - 1) / 112) + 1;
        const dates = CALENDAR_DATES.filter((d) => d.season === season && d.day === of && year >= (d.fromYear ?? 1) && year <= (d.toYear ?? 99) && (!d.niche || d.niche === niche));
        expect(dates.length, `${season} ${of}`).toBeLessThanOrEqual(1);
        if (dates[0]) days.push(day);
        if (dates[0]?.pool === 'season-story') { const [a, b] = STORY_GAPS[season as 'Spring']; days.push(day + a, day + a + b); }
      }
      days.sort((a, b) => a - b);
      // New Year's Eve and New Year's Day are neighbors on every calendar.
      const close = days.slice(1).map((d, i) => d - days[i]).filter((g, i) => g < MIN_GAP && days[i] % 112 !== 0);
      expect(close, niche).toEqual([]);
      expect(Math.max(...days.slice(1).map((d, i) => d - days[i])), niche).toBeLessThanOrEqual(12);
    }
  });

  it('season stories: three beats, every link leads somewhere, every card can be reached', () => {
    for (const s of SEASON_STORIES) {
      const ids = new Set(s.cards.map((e) => e.id));
      const reached = new Set([s.cards[0].id]);
      for (const e of s.cards) {
        expect(e.id.startsWith(s.id), e.id).toBe(true);
        const to = e.choices.flatMap(outcomes).flatMap((o) => o.followUp ?? []);
        for (const id of to) { expect(ids.has(id), `${e.id} → ${id}`).toBe(true); reached.add(id); }
        if (e === s.cards[0]) { expect(to.length, e.id).toBeGreaterThan(0); expect(e.category).toBe('scheduled'); }
        else { expect(e.category).toBe('stat'); expect(e.because, e.id).toBeTruthy(); expect(to.length > 0, `${e.id}: beat ${storyBeat(e.id)}`).toBe(storyBeat(e.id) === 1); }
      }
      expect([...ids].filter((id) => !reached.has(id))).toEqual([]);
      expect(s.cards.length, s.id).toBeGreaterThanOrEqual(4);
    }
  });
});
