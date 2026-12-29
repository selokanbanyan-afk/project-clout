// ADR-106, the smaller fixes: likes after a boost, the first follower, costs, the night market, "Go there".
import { describe, expect, it } from 'vitest';
import { findEvent } from '../data/events';
import type { FeedPost } from '../data/feed';
import { OUTINGS } from '../data/outings';
import { boostLikes, climbLikes, followersFrom, likesMoving } from './likes';
import { headFor, headedTo, outingsNow } from './outings';
import { placeLock, placeOpen } from './places';
import { choiceCost } from './selectors';
import { createInitialState, getState, updateState } from './store';

const post = (s = createInitialState('new'), o: Partial<FeedPost> = {}): FeedPost => ({ id: 'x', author: 'player', kind: 'photo', day: s.player.day, slot: 'Morning', caption: '', likes: 20, likesFinal: 36, reach: 'normal', comments: [], commentCount: 0, earned: { fans: 6, haters: 0 }, ...o } as FeedPost);

describe('ADR-106 fixes', () => {
  it('a boosted post goes on climbing, and the jump brings no followers', () => {
    const s = createInitialState('new');
    const p = boostLikes(post(s, { likes: 25, likesStop: 28, likesFrom: 20 }), 2);
    expect(p).toMatchObject({ likes: 50, likesFinal: 72, likesStop: 56, likesFrom: 45 });
    expect(likesMoving({ ...s, flaunt: { ...s.flaunt, feed: [p] } })).toBe(true);
  });
  it('every post that brought someone brings one more as its likes come in, and stays under the cap', () => {
    const s = createInitialState('new'), before = { ...s, flaunt: { ...s.flaunt, feed: [post(s)] } };
    const after = climbLikes(before);
    expect(after.player.fans - before.player.fans).toBe(1);
    expect(followersFrom(s, post(s, { likesFrom: 0, likesFinal: 90_000 }), 90_000)).toBe(1);
    expect(followersFrom(s, post(s, { likesFrom: 0, earned: { fans: 0, haters: 0 } }), 36)).toBe(0);
  });
  it('a fine is not shown as a price; something bought is', () => {
    expect(choiceCost(findEvent('waiter-tray')!.choices[1]).money).toBeUndefined();
    expect(choiceCost(findEvent('lookbook-real-fur')!.choices[0]).money).toBeUndefined();
    expect(choiceCost(findEvent('street-permit')!.choices[0]).money).toBe('$30');
  });
  it('the night market is open in the Evening and at Night only', () => {
    const s = createInitialState('demo');
    const at = (slotIndex: number) => ({ ...s, day: { ...s.day, slotIndex }, progress: { ...s.progress, stats: { ...s.progress.stats, 'u_night-market': 1 } } });
    expect([0, 1, 2, 3].map((i) => placeOpen(at(i), 'night-market'))).toEqual([false, false, true, true]);
    expect(placeLock(at(0), 'night-market')!.go).toBeUndefined();
  });
  it('"Go there" puts that place among the three, at the times someone is there', () => {
    for (const at of ['bakery', 'library', 'beach', 'florist'] as const) {
      updateState(() => { const s = createInitialState('new'); return { ...s, player: { ...s.player, day: 12 } }; });
      headFor(at);
      const times = [0, 1, 2, 3].filter((i) => outingsNow({ ...getState(), day: { ...getState().day, slotIndex: i } }).some((o) => o.def.at === at));
      const met = OUTINGS.filter((o) => o.at === at).flatMap((o) => o.when);
      expect(times.length, at).toBe(new Set(met).size);
      expect(headedTo(getState())).toBe(at);
    }
  });
});
