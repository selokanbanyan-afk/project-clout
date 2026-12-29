// The calm first days and the morning news (ADR-076).
import { trendFrom } from './features';
import { describe, expect, it } from 'vitest';
import { FIRST_DAYS } from '../config/contentConfig';
import { morningOf } from './commands';
import { sendMessage, unreadThreads } from './inbox';
import { morningNews } from './morningNews';
import { nextTrendDay } from './selectors';
import { createInitialState } from './store';
import type { GameState } from './types';

const next = (s: GameState) => morningOf({ ...s, eventQueue: [], flow: { phase: 'idle' } }, s.player.day + 1);
/** A quiet morning of `day`, and the same morning with `change` applied. */
const pair = (day: number, change: (s: GameState) => GameState) => {
  const base = createInitialState('new');
  const evening = { ...base, player: { ...base.player, day: day - 1 } };
  return [evening, change({ ...evening, player: { ...evening.player, day } })] as const;
};

describe('the first days are calm', () => {
  it.each([['with the tutorial', { tutorial: { tips: true, coldOpen: 'seen' as const } }], ['without it', {}]])('no trend, message, request or follow before their day, %s', (_, options) => {
    let s = createInitialState('new', options);
    expect(s.trend.tag).toBe('');
    const from = trendFrom(s);
    expect(nextTrendDay(s)).toBe(from);
    while (s.player.day < from) {
      const before = s;
      s = next(s);
      if (s.player.day < FIRST_DAYS.newsFrom) {
        expect(unreadThreads(s)).toBe(0);
        expect(s.progress.request).toBeNull();
        expect(s.social.moments ?? []).toHaveLength(0);
        expect(morningNews(before, s)).toEqual([]);
      }
      expect(Boolean(s.trend.tag)).toBe(s.player.day >= from);
      if (s.trend.tag) expect(morningNews(before, s).some((n) => n.kind === 'trend')).toBe(true);
    }
  });
});

describe('morning news', () => {
  it('a message is news from the first news day, once a person, and never the tutorial', () => {
    const write = (s: GameState) => sendMessage(sendMessage(sendMessage(s, 'lunakim', 'thanks', ['one']), 'lunakim', 'thanks', ['two']), 'brian', 'tutorial', ['hi']);
    expect(morningNews(...pair(FIRST_DAYS.newsFrom, write)).map((n) => n.title)).toEqual(['two']);
    expect(morningNews(...pair(FIRST_DAYS.newsFrom - 1, write))).toEqual([]);
  });
  it('a brand answer is news the morning it comes, not later', () => {
    const [evening, morning] = pair(6, (s) => ({ ...s, flaunt: { ...s.flaunt, offers: { x: { status: 'declined' } } } }));
    expect(morningNews({ ...evening, flaunt: { ...evening.flaunt, offers: { x: { status: 'applied' } } } }, morning).map((n) => n.kind)).toEqual(['brand']);
    expect(morningNews({ ...evening, flaunt: morning.flaunt }, morning)).toEqual([]);
  });
  it('says nothing about a loaded game or a jump of days', () => {
    const [evening, morning] = pair(8, (s) => sendMessage(s, 'lunakim', 'thanks', ['hi']));
    expect(morningNews({ ...evening, player: { ...evening.player, day: 2 } }, morning)).toEqual([]);
  });
});
