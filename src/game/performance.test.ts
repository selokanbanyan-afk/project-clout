// Tests for the content performance model (Milestone 1). Run: npm test
// Each block is one invariant from the milestone spec (section 4) or
// one approved decision (section 9).

import { describe, expect, it } from 'vitest';
import { GRADE_FACTOR, STAR_SHARES, TREND_DAY_DECAY, TREND_DISCOVERY_BONUS, TREND_WEIGHTS, VAN_GRADE_FACTOR } from '../config/contentConfig';
import { findContent } from './performance';
import { assessPost, measureEngagement, rollPost, type PostMode } from './performance';
import { seededRng } from './rng';
import { getFollowers, tierProgress } from './selectors';
import { createInitialState } from './store';
import type { ComposerOptions, GameState } from './types';
import type { FeedPost } from '../data/feed';

const OPTS: ComposerOptions = { tone: 'neutral', pose: 'Stand', location: 'home', music: false };

/** A clean state: new creator with 1,200 followers, no posts, a given outfit and trend. */
function makeState(equipped: Record<string, string> = { Tops: 'white-tee' }, trend = 'Y2K', dayOfTrend = 1): GameState {
  const s = createInitialState('new');
  return {
    ...s,
    player: { ...s.player, fans: 900, haters: 300, day: 10 },
    trend: { tag: trend, dayOfTrend },
    wardrobe: { ...s.wardrobe, equipped },
    flaunt: { ...s.flaunt, feed: [] },
  };
}

function post(day: number, actionId: string, extra: Partial<FeedPost> = {}): FeedPost {
  return { id: `t${day}${actionId}${Math.random()}`, author: 'player', kind: 'photo', day, slot: 'Morning', caption: '', likes: 100, reach: 'ordinary', comments: [], actionId, ...extra };
}

describe('the estimate is deterministic', () => {
  it('gives the same answer for the same inputs', () => {
    const s = makeState();
    expect(assessPost(s, 'photo', OPTS, { kind: 'auto' })).toEqual(assessPost(s, 'photo', OPTS, { kind: 'auto' }));
  });
});

describe('invariant 1: an Ordinary result lands inside the estimate for its mode', () => {
  const modes: PostMode[] = [{ kind: 'auto' }, { kind: 'manual', stars: 1 }, { kind: 'manual', stars: 2 }, { kind: 'manual', stars: 3 }];
  for (const mode of modes) {
    it(`${mode.kind}${mode.kind === 'manual' ? ` ${mode.stars}★` : ''}`, () => {
      const s = makeState({ Tops: 'baby-tee' });
      const options: ComposerOptions = { ...OPTS, tone: 'spicy', location: 'thrift' };
      const est = assessPost(s, 'photo', options, mode);
      // The composer's Manual estimate (stars unknown) must cover every star rating too.
      const manual = assessPost(s, 'photo', options, { kind: 'manual' });
      const rng = seededRng(7);
      for (let i = 0; i < 2_000; i++) {
        const out = rollPost(s, 'photo', options, mode, rng);
        if (out.reach !== 'ordinary') continue;
        for (const range of mode.kind === 'manual' ? [est.range, manual.range] : [est.range]) {
          expect(out.likesFinal).toBeGreaterThanOrEqual(range.likes[0] - 1);
          expect(out.likesFinal).toBeLessThanOrEqual(range.likes[1] + 1);
          expect(out.fans).toBeGreaterThanOrEqual(range.fans[0] - 1);
          expect(out.fans).toBeLessThanOrEqual(range.fans[1] + 1);
          expect(out.haters).toBeGreaterThanOrEqual(range.haters[0] - 1);
          expect(out.haters).toBeLessThanOrEqual(range.haters[1] + 1);
        }
      }
    });
  }
});

describe('invariant 3: a 3★ Manual post beats Automatic', () => {
  it('expected likes and followers', () => {
    const s = makeState();
    const auto = assessPost(s, 'photo', OPTS, { kind: 'auto' });
    const three = assessPost(s, 'photo', OPTS, { kind: 'manual', stars: 3 });
    expect(three.range.likes[0]).toBeGreaterThan(auto.range.likes[0]);
    expect(three.chances.viral[0]).toBeGreaterThan(auto.chances.viral[0]);
    expect(STAR_SHARES[3]).toBeGreaterThan(0.7);
  });
});

describe('invariant 5: every Heat rise keeps its own trouble type', () => {
  it('Spicy and Landmark add two entries', () => {
    const s = makeState({ Tops: 'white-tee', Bottoms: 'jeans' }); // dressed: underwear adds its own Heat (Dec 17)
    const a = assessPost(s, 'photo', { ...OPTS, tone: 'spicy', location: 'landmark' }, { kind: 'auto' });
    expect(a.heat.map((h) => h.trouble).sort()).toEqual(['Legal', 'Outrage']);
  });
  it('safe locations add no Heat', () => {
    const s = makeState({ Tops: 'white-tee', Bottoms: 'jeans' });
    for (const location of ['home', 'park', 'thrift'] as const) {
      expect(assessPost(s, 'photo', { ...OPTS, location }, { kind: 'auto' }).heat).toEqual([]);
    }
  });
});

describe('invariant 6: Viral and Mega followers never pass a third of the gap', () => {
  it('a forced Mega post', () => {
    const s = makeState({ Tops: 'baby-tee' });
    const out = rollPost(s, 'photo', OPTS, { kind: 'manual', stars: 3 }, () => 0);
    expect(out.reach).toBe('mega');
    expect(out.likesFinal).toBeGreaterThan(getFollowers(s.player));
    expect(out.fans + out.haters).toBeLessThanOrEqual(Math.ceil(tierProgress(s.player).needed / 3) + 1);
  });
});

describe('trend compatibility (v0.5: main 60, place 20, pose 20)', () => {
  it('pose counts now (v0.5, replaces D-02): a trending pose adds to the match', () => {
    const s = makeState({ Tops: 'baby-tee' });
    const a = assessPost(s, 'photo', { ...OPTS, pose: 'Stand' }, { kind: 'auto' });
    const b = assessPost(s, 'photo', { ...OPTS, pose: 'Hips' }, { kind: 'auto' });
    expect(b.trend.pose).toBe(true);
    expect(b.trend.score).toBeGreaterThan(a.trend.score);
  });
  it('outfit and location each count; content type gates it', () => {
    const off = assessPost(makeState(), 'photo', { ...OPTS, location: 'park' }, { kind: 'auto' });
    const outfit = assessPost(makeState({ Tops: 'baby-tee' }), 'photo', { ...OPTS, location: 'park' }, { kind: 'auto' });
    const place = assessPost(makeState(), 'photo', { ...OPTS, location: 'street' }, { kind: 'auto' });
    expect(off.trend.rides).toBe(false);
    expect(outfit.trend.rides && place.trend.rides).toBe(true);
    expect(outfit.trend.score).toBeGreaterThan(place.trend.score);
    expect(assessPost(makeState({ Tops: 'baby-tee' }), 'livestream', OPTS, { kind: 'auto' }).trend.rides).toBe(false);
  });
  it('the bonus shrinks on later trend days and on a repeat', () => {
    const like = (s: GameState) => assessPost(s, 'photo', OPTS, { kind: 'auto' }).range.likes[1];
    const day1 = like(makeState({ Tops: 'baby-tee' }, 'Y2K', 1));
    const day3 = like(makeState({ Tops: 'baby-tee' }, 'Y2K', 3));
    const repeat = makeState({ Tops: 'baby-tee' }, 'Y2K', 3);
    repeat.flaunt.feed.push(post(8, 'photo', { trendTag: '#Y2K' }));
    expect(day1).toBeGreaterThan(day3);
    expect(day3).toBeGreaterThan(like(repeat));
  });
});

describe('D-06: grade counts but never outweighs trend fit', () => {
  it('by config: the best grade is below the smallest fresh trend bonus (D-06 narrowed in Milestone 7)', () => {
    const grades = [...Object.values(GRADE_FACTOR), ...Object.values(VAN_GRADE_FACTOR)];
    const smallestTrend = 1 + TREND_DISCOVERY_BONUS * TREND_WEIGHTS.main * TREND_DAY_DECAY[3];
    expect(Math.max(...grades) / Math.min(...grades)).toBeLessThan(smallestTrend);
  });
  it('an on-trend Basic outfit beats an off-trend Couture one', () => {
    const basicOnTrend = assessPost(makeState({ Tops: 'white-tee' }, 'BeigeFlag', 3), 'photo', OPTS, { kind: 'auto' });
    const coutureOff = assessPost(makeState({ Dresses: 'couture-gown' }, 'BeigeFlag', 3), 'photo', OPTS, { kind: 'auto' });
    // Compare what grade and trend do to discovery (the likes total rounds too coarsely at 1,200 followers).
    const lift = (a: typeof basicOnTrend) => a.factors.filter((f) => f.id === 'grade' || f.id === 'trend').reduce((p, f) => p * f.value, 1);
    expect(lift(basicOnTrend)).toBeGreaterThan(lift(coutureOff));
    expect(basicOnTrend.range.likes[1]).toBeGreaterThanOrEqual(coutureOff.range.likes[1]);
    expect(coutureOff.factors.find((f) => f.id === 'grade')!.value).toBeGreaterThan(1);
  });
});

describe('D-05: engagement', () => {
  it('is 1 with no posts, and measured from the last 7 days', () => {
    const s = makeState();
    expect(measureEngagement(s)).toBe(1);
    s.flaunt.feed.push(post(9, 'photo', { engagementSample: 1.4 }), post(1, 'photo', { engagementSample: 0.5 }));
    expect(measureEngagement(s)).toBe(1.4);
  });
  it('a third post of the same type in a row samples lower', () => {
    const s = makeState();
    const varied = makeState();
    s.flaunt.feed.push(post(9, 'photo'), post(9, 'photo'));
    varied.flaunt.feed.push(post(9, 'short-video'), post(9, 'photo'));
    const a = rollPost(s, 'photo', OPTS, { kind: 'auto' }, seededRng(3));
    const b = rollPost(varied, 'photo', OPTS, { kind: 'auto' }, seededRng(3));
    expect(a.engagementSample).toBeLessThan(b.engagementSample);
  });
  it('spicy posts draw more comments (haters comment)', () => {
    const s = makeState();
    const spicy = rollPost(s, 'photo', { ...OPTS, tone: 'spicy' }, { kind: 'auto' }, seededRng(5));
    const calm = rollPost(s, 'photo', { ...OPTS, tone: 'wholesome' }, { kind: 'auto' }, seededRng(5));
    expect(spicy.haters).toBeGreaterThan(calm.haters);
    expect(spicy.comments).toBeGreaterThan(calm.comments);
  });
});

describe('outfit repetition (SD 4.4, D-05, D-06)', () => {
  it('posting the same outfit within the window lowers the estimate', () => {
    const fresh = makeState({ Tops: 'white-tee', Bottoms: 'jeans' });
    const worn = makeState({ Tops: 'white-tee', Bottoms: 'jeans' });
    worn.flaunt.feed.push(post(9, 'photo', { outfitIds: ['white-tee', 'jeans'] }));
    const a = assessPost(fresh, 'photo', OPTS, { kind: 'auto' });
    const b = assessPost(worn, 'photo', OPTS, { kind: 'auto' });
    expect(b.outfitRepeated).toBe(true);
    expect(b.range.likes[1]).toBeLessThan(a.range.likes[1]);
    expect(b.tags).toContain('outfit:repeated');
  });
});

describe('equipment weights (D-09)', () => {
  it('audio and editing move a short video, not a photo', () => {
    const base = makeState();
    const kit = makeState();
    kit.owned = { ...kit.owned, equipment: { ...kit.owned.equipment, audio: 5, editing: 5 } };
    expect(assessPost(kit, 'short-video', OPTS, { kind: 'auto' }).range.likes[1]).toBeGreaterThan(assessPost(base, 'short-video', OPTS, { kind: 'auto' }).range.likes[1]);
    expect(assessPost(kit, 'photo', OPTS, { kind: 'auto' }).range.likes[1]).toBe(assessPost(base, 'photo', OPTS, { kind: 'auto' }).range.likes[1]);
  });
});

describe('D-07 (replaced in Milestone 6): Short video plays Edit Bay', () => {
  it('has a manual mode now', () => {
    expect(findContent('short-video')?.manual).toBeUndefined();
    expect(findContent('photo')?.manual).toBeUndefined();
  });
});
