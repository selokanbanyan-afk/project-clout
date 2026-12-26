// v0.9 (ADR-090): the personality pool, their voices, and the post left cooking overnight.
import { describe, expect, it } from 'vitest';
import { OVERNIGHT } from '../config/overnightConfig';
import { DANGER_REACH, FIRST_DAYS } from '../config/contentConfig';
import { COLLAB } from '../config/flauntConfig';
import { assessPost } from './performance';
import { collabWords } from './socialView';
import { HANGOUT_MOMENTS } from '../data/hangoutMoments';
import { OVERNIGHT_LINES } from '../data/overnight';
import { PEOPLE } from '../data/people';
import { LEANS, PERSONALITIES, PERSONALITY_OF, type LeanId, type PersonalityId } from '../data/personalities';
import { SIGNATURE, VOICES } from '../data/voices';
import type { FeedPost } from '../data/feed';
import { DEFAULT_OPTIONS, askHangout, startNextDay } from './commands';
import { collabOdds } from './flaunt';
import { hangoutDecline } from './hangouts';
import { morningNews } from './morningNews';
import { cookingPost, leaveCooking, overnightPosts, overnightResult } from './overnight';
import { lean, personalityOf, standsOut } from './personality';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const kinds = Object.keys(PERSONALITIES) as PersonalityId[];

const game = (day = 9, bonds: Record<string, number> = {}): GameState => {
  const s = createInitialState('new');
  const player = { ...s.player, day, fans: 9000, money: 500 };
  return { ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], booked: [], trend: { tag: '', dayOfTrend: 0 }, social: { ...s.social, booked: [], bonds: { ...s.social.bonds, ...Object.fromEntries(Object.entries(bonds).map(([id, score]) => [id, { score, history: [] }])) } } };
};
const post = (id: string, fans: number, tone = 'neutral', day = 9): FeedPost => ({ id, author: 'player', kind: 'photo', day, slot: 'Morning', caption: id, likes: 400, likesFinal: 400, reach: 'ordinary', comments: [], earned: { fans, haters: 5 }, tone });
const evening = (posts: FeedPost[], day = 9): GameState => {
  const s = game(day);
  return { ...s, flaunt: { ...s.flaunt, feed: posts }, flow: { phase: 'tally', tally: { day } as never } };
};

describe('personalities', () => {
  it('everyone has one, all eight are used, and everyone but the leads shares two moments', () => {
    for (const p of PEOPLE) expect(personalityOf(p.id), p.id).toBeDefined();
    for (const k of kinds) {
      expect(Object.values(PERSONALITY_OF)).toContain(k);
      expect(HANGOUT_MOMENTS.filter((m) => m.kind === k).length, k).toBeGreaterThanOrEqual(2);
      expect(PERSONALITIES[k].loves).not.toBe(PERSONALITIES[k].hates);
    }
  });

  it('leans are nudges that even out: near 1 on average, never more than about double or half', () => {
    const cast = PEOPLE.filter((p) => p.kind === 'creator');
    for (const what of Object.keys(LEANS) as LeanId[]) {
      const mean = cast.reduce((sum, p) => sum + lean(p.id, what), 0) / cast.length;
      expect(mean, what).toBeGreaterThan(0.93);
      expect(mean, what).toBeLessThan(1.07);
      for (const k of kinds) { expect(PERSONALITIES[k].leans[what], `${k} ${what}`).toBeGreaterThanOrEqual(0.4); expect(PERSONALITIES[k].leans[what]).toBeLessThanOrEqual(1.6); }
    }
    expect(standsOut('ash').map((x) => x.id)).toContain('like');
  });

  it('a lean moves the odds and no rule: the same bond, different answers; no friend is ever shut out', () => {
    const s = game(9, { lena: 6, imani: 6, tori: 20, kofi: 20 });
    s.player.fans = 60_000;
    expect(hangoutDecline(s, 'lena')).toBeLessThan(hangoutDecline(s, 'imani'));
    expect(hangoutDecline(s, 'imani')).toBeLessThan(0.6);
    expect(collabOdds(s, 'tori').decline).toBeLessThan(collabOdds(s, 'kofi').decline);
    expect(collabOdds(s, 'kofi').decline).toBeLessThan(0.2);
    expect(hangoutDecline(s, 'brian')).toBe(0);
  });

  it('no two personalities share a line, and every {spot} line has its place', () => {
    const all = [...Object.values(VOICES), ...Object.values(SIGNATURE)].flatMap((v) => Object.values(v).flat());
    expect(new Set(all).size).toBe(all.length);
    for (const line of all) expect(line.length, line).toBeLessThanOrEqual(90);
    for (const v of [...Object.values(VOICES), ...Object.values(SIGNATURE)]) for (const [key, lines] of Object.entries(v)) {
      for (const l of lines) if (l.includes('{')) expect(['invite', 'missed'], l).toContain(key);
      if (key === 'invite') for (const l of lines) expect(l).toContain('{spot}');
    }
    for (const id of Object.keys(SIGNATURE)) expect(PERSONALITY_OF[id], id).toBeDefined();
  });

  it('people turn you down in their own words', () => {
    // Danger Heat: everyone says no.
    const no = (who: string) => {
      const s = game(9, { [who]: 10 });
      updateState(() => ({ ...s, player: { ...s.player, trouble: { ...s.player.trouble, Outrage: 95 } } }));
      askHangout(who, 'park', false);
      return getState().social.inbox![0].text;
    };
    expect(VOICES.Hype.noisy).toContain(no('lena'));
    expect(VOICES.Shy.noisy).toContain(no('raven'));
  });
});

describe('balance (ADR-090)', () => {
  it('a guest is special: one collab every few days, the same person after a week, and the reason is shown', () => {
    const s = game(9, { tori: 20, lena: 20 });
    s.player.fans = 60_000;
    const after = (day: number, on: Record<string, number>): GameState => ({ ...s, player: { ...s.player, day }, flaunt: { ...s.flaunt, collabedOn: on } });
    expect(collabOdds(after(9, { tori: 9 }), 'lena')).toMatchObject({ allowed: false, reason: `Again on Day ${9 + COLLAB.everyDays}` });
    expect(collabOdds(after(9 + COLLAB.everyDays, { tori: 9 }), 'lena').allowed).toBe(true);
    expect(collabOdds(after(9 + COLLAB.everyDays, { tori: 9 }), 'tori')).toMatchObject({ allowed: false, reason: `Again on Day ${9 + COLLAB.againDays}` });
    expect(collabWords(after(9, { tori: 9 }), 'lena')).toMatchObject({ kind: 'locked', words: `Day ${9 + COLLAB.everyDays}` });
  });

  it('Hot Heat gets you noticed; in Danger the feed hides you, and the post says so', () => {
    const at = (heat: number) => { const s = game(9); return assessPost({ ...s, player: { ...s.player, trouble: { ...s.player.trouble, Outrage: heat } } }, 'photo', DEFAULT_OPTIONS, { kind: 'auto' }); };
    expect(at(60).chances.popular[0]).toBeGreaterThan(at(0).chances.popular[0]);
    expect(at(85).chances.popular[0]).toBeCloseTo(at(0).chances.popular[0]);
    expect(at(85).expected.newFollowers).toBeCloseTo(at(0).expected.newFollowers * DANGER_REACH);
    expect(at(85).factors.map((f) => f.id)).toContain('danger');
  });
});

describe('leave it cooking', () => {
  it('is a small bet: every vibe comes to about nothing, and spicy is the wildest', () => {
    const swing: Record<string, number> = {};
    for (const [tone, odds] of Object.entries(OVERNIGHT)) {
      const list = Object.values(odds);
      expect(list.reduce((sum, [p]) => sum + p, 0), tone).toBeCloseTo(1);
      const mean = list.reduce((sum, [p, fans]) => sum + p * fans, 0);
      expect(mean, tone).toBeGreaterThanOrEqual(0);
      expect(mean, tone).toBeLessThanOrEqual(0.02);
      swing[tone] = odds.boiled[1] - odds.cold[1];
    }
    expect(swing.spicy).toBeGreaterThan(swing.neutral);
    expect(swing.neutral).toBeGreaterThan(swing.wholesome);
    for (const r of Object.values(OVERNIGHT_LINES)) for (const lines of Object.values(r)) for (const l of lines) expect(l.length, l).toBeLessThanOrEqual(60);
  });

  it('offers today\'s posts, biggest first, not in the calm first days; tapping again takes it off', () => {
    updateState(() => evening([post('a', 20), post('b', 90), post('old', 500, 'neutral', 8), post('none', 0)]));
    expect(overnightPosts(getState()).map((p) => p.id)).toEqual(['b', 'a']);
    leaveCooking('old');
    expect(cookingPost(getState())).toBeUndefined();
    leaveCooking('a');
    expect(cookingPost(getState())).toBe('a');
    leaveCooking('a');
    expect(cookingPost(getState())).toBeUndefined();
    expect(overnightPosts(evening([post('a', 20, 'neutral', 2)], FIRST_DAYS.newsFrom - 1))).toEqual([]);
  });

  it('the morning brings it in once, as the first news, and the fans move by its share', () => {
    const outcomes = new Set<string>();
    for (let day = 9; day < 40; day++) {
      updateState(() => evening([post('hat', 100, 'spicy', day)], day));
      leaveCooking('hat');
      const before = getState();
      startNextDay();
      const after = getState();
      const result = overnightResult(day, 'spicy');
      outcomes.add(result);
      expect(after.flaunt.cooked).toMatchObject({ post: 'hat', day: day + 1, result, fans: Math.round(100 * OVERNIGHT.spicy[result][1]) });
      expect(after.player.fans - before.player.fans).toBe(after.flaunt.cooked!.fans);
      expect(after.flaunt.cooking).toBeUndefined();
      expect(morningNews(before, after)[0]).toMatchObject({ kind: 'cooked', post: 'hat' });
      expect(after.flaunt.cooked!.line).not.toContain('{');
    }
    expect(outcomes.size).toBe(3);
  });
});
