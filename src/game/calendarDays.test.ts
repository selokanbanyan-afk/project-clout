// Five years of planned days (ADR-118): what each kind of player gets, day by day.
import { describe, expect, it } from 'vitest';
import { CALENDAR_DATES } from '../config/calendarConfig';
import { TYPICAL_DAILY_INCOME } from '../config/eventsConfig';
import { FOLLOWER_TIERS, type TierName } from '../config/gameConfig';
import { DATE_NAMES, SEASON_STORIES, storyBeat } from '../data/calendar';
import { findEvent } from '../data/events';
import { nextDate, storyGap, suits } from './calendarDays';
import { scheduledFor } from './events';
import { calendar, payFor } from './selectors';
import { createInitialState } from './store';
import type { GameState } from './types';

const NICHES = ['Fashion', 'Comedy', 'Gaming', 'Travel', 'Sport'];
const player = (niche: string, fans: number, day = 21, handle = '@tester'): GameState => {
  const s = createInitialState('new');
  return { ...s, player: { ...s.player, niche, fans, haters: 0, day, handle }, eventQueue: [], booked: [] };
};

/** Plays the planned days only, taking up every story; followers climb as `fansOn` says. */
function fiveYears(niche: string, fansOn: (day: number) => number, handle?: string) {
  let s = player(niche, fansOn(21), 21, handle);
  const shown: { day: number; id: string }[] = [];
  let due: { id: string; day: number }[] = [];
  for (let day = 21; day <= 560; day++) {
    s = { ...s, player: { ...s.player, day, fans: fansOn(day) } };
    const today = [...scheduledFor(s, day), ...due.filter((b) => b.day === day).map((b) => b.id)];
    due = due.filter((b) => b.day !== day);
    for (const id of today) {
      expect(suits(s, findEvent(id)!) || storyBeat(id), `${id} on day ${day}`).toBeTruthy();
      shown.push({ day, id });
      s = { ...s, memory: { ...s.memory, seen: { ...s.memory.seen, [id]: day } } };
      const to = findEvent(id)!.choices.find((c) => c.followUp)?.followUp;
      if (to) due.push({ id: to, day: day + storyGap(to, day)! });
    }
  }
  return shown;
}

const PLAYERS: Record<string, (day: number) => number> = {
  strong: (d) => (d < 38 ? 5_000 : d < 149 ? 50_000 : d < 300 ? 500_000 : d < 450 ? 5_000_000 : 20_000_000),
  typical: (d) => (d < 79 ? 5_000 : d < 295 ? 50_000 : 500_000),
  slow: (d) => (d < 100 ? 500 : d < 400 ? 5_000 : 50_000),
  stuck: () => 400,
};

describe('five years of planned days', () => {
  it('everyone gets the same number of planned days, one a day at most, and never the same card twice', () => {
    for (const niche of NICHES) for (const [who, fansOn] of Object.entries(PLAYERS)) {
      const shown = fiveYears(niche, fansOn);
      const where = `${niche}, ${who}`;
      expect(new Set(shown.map((x) => x.day)).size, where).toBe(shown.length);
      const twice = shown.filter((x, i) => shown.findIndex((y) => y.id === x.id) !== i).map((x) => `${x.id} day ${x.day}`);
      expect(twice, where).toEqual([]);
      // Someone who never leaves the first tier runs out of stories after a year and a half; the dates go on.
      expect(shown.length, where).toBeGreaterThanOrEqual(who === 'stuck' ? 70 : 100);
      expect(shown.length, where).toBeLessThanOrEqual(130);
    }
  });

  it('two players don\'t get the same five years', () => {
    const a = fiveYears('Gaming', PLAYERS.typical, '@anna').map((x) => x.id);
    const b = fiveYears('Gaming', PLAYERS.typical, '@budi').map((x) => x.id);
    expect(a.filter((id, i) => b[i] !== id).length).toBeGreaterThan(a.length / 3);
  });

  it('asking twice gives the same card, also after it has been shown', () => {
    const s = player('Comedy', 5_000, 30);
    const [id] = scheduledFor(s, 31);
    expect(scheduledFor(s, 31)).toEqual([id]);
    const after = { ...s, memory: { ...s.memory, seen: { ...s.memory.seen, [id]: 31 } } };
    expect(scheduledFor(after, 31)).toEqual([id]);
  });

  it('a story told once is over: with none left, its date is quiet', () => {
    const seen = Object.fromEntries(SEASON_STORIES.map((x) => [x.cards[0].id, 1]));
    const s = player('Comedy', 5_000, 35);
    expect(scheduledFor({ ...s, memory: { ...s.memory, seen } }, 36)).toEqual([]);
  });

  it('every date has a name, and the Menu names the next one', () => {
    for (const d of CALENDAR_DATES) if (d.pool !== 'season-story') expect(DATE_NAMES[d.pool], d.pool).toBeTruthy();
    expect(nextDate(player('Gaming', 400, 21))).toMatchObject({ inDays: 6, date: { pool: 'egg-hunt' } });
    expect(calendar(27).season).toBe('Spring');
  });

  it('money fits the tier, in round numbers', () => {
    for (const t of FOLLOWER_TIERS) {
      const p = player('Gaming', t.minFollowers).player;
      const income = TYPICAL_DAILY_INCOME[t.name as TierName];
      expect(payFor(p, 1) / income, t.name).toBeGreaterThan(0.9);
      expect(payFor(p, 1) / income, t.name).toBeLessThan(1.1);
      expect(payFor(p, -0.5)).toBeLessThan(0);
    }
  });
});
