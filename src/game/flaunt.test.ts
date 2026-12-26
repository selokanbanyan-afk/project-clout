// Tests for Flaunt as a social layer (Milestone 3). Run: npm test

import { BOND_SET } from '../config/socialConfig';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { lean } from './personality';
import { COLLAB, LIKE_BACK, MISSED_OFFER } from '../config/flauntConfig';
import { continueAfterResult, continueAfterCelebration, goToSleep, moderateAutomatically, startAction, startNextDay, chooseEventOption, continueAfterEvent } from './commands';
import { RIVAL, afterActionFeed, creatorFollowers, likeBacks, morningFeed } from './feed';
import { collabOdds, requestCollab, toggleLike } from './flaunt';
import { rollSidePost } from './performance';
import { seededRng } from './rng';
import { getFollowers } from './selectors';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const S = () => getState();

function setState(change: (s: GameState) => GameState = (s) => s, day = 11) {
  updateState(() => {
    const s = createInitialState('new');
    const player = { ...s.player, day, fans: 9_000, haters: 3_000, money: 500 };
    const base: GameState = { ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], flaunt: { ...s.flaunt, feed: [] } };
    return change(base);
  });
}

function settle() {
  for (let i = 0; i < 20; i++) {
    const f = S().flow;
    if (f.phase === 'result') continueAfterResult();
    else if (f.phase === 'event') { if (f.chosen === null) chooseEventOption(0); else continueAfterEvent(); }
    else if (f.phase === 'celebration') updateState((s) => ({ ...s, flow: { phase: 'idle' }, pendingCelebration: null }));
    else if (f.phase === 'milestone') continueAfterCelebration();
    else return f.phase;
  }
  return S().flow.phase;
}

afterEach(() => vi.restoreAllMocks());

describe('the feed is generated from game state (SD 2.7)', () => {
  it('3–5 creator posts a day, the rival every 1–2 days, no hard-coded likes', () => {
    setState();
    const rng = seededRng(4);
    let state = S();
    const perDay: number[] = [];
    let lastRival = 0;
    for (let d = 11; d < 25; d++) {
      state = { ...state, player: { ...state.player, day: d }, day: createDay({ ...state.player, day: d }) };
      const before = state.flaunt.feed.length;
      state = morningFeed(state, rng);
      for (let a = 0; a < 4; a++) state = afterActionFeed(state, rng);
      const today = state.flaunt.feed.slice(before);
      const others = today.filter((p) => p.author !== RIVAL.id);
      perDay.push(others.length);
      if (today.some((p) => p.author === RIVAL.id)) {
        expect(d - lastRival === 0 || d - lastRival <= 2 || lastRival === 0).toBe(true);
        lastRival = d;
      }
      expect(d - Math.max(lastRival, 10)).toBeLessThanOrEqual(2);
    }
    expect(Math.min(...perDay)).toBeGreaterThanOrEqual(3);
    expect(Math.max(...perDay)).toBeLessThanOrEqual(5);
    // Every creator post carries a rolled count and its creator's stored followers drive it.
    for (const p of state.flaunt.feed) {
      expect(p.likesFinal).toBe(p.likes);
      expect(p.commentCount).toBeDefined();
    }
  });

  it('bigger audiences get more likes on the same curve', () => {
    const rng = seededRng(9);
    const avg = (followers: number) => Array.from({ length: 300 }, () => rollSidePost(followers, rng)).filter((r) => r.reach === 'ordinary').reduce((s, r) => s + r.likes, 0) / 300;
    expect(avg(100_000)).toBeGreaterThan(avg(10_000) * 3);
  });

  it('a spicy outcome draws more comments than a wholesome one', () => {
    const rng = seededRng(2);
    const sum = (tone: 'spicy' | 'wholesome') => Array.from({ length: 200 }, () => rollSidePost(10_000, rng, { tone }).commentCount).reduce((a, b) => a + b, 0);
    expect(sum('spicy')).toBeGreaterThan(sum('wholesome'));
  });
});

describe('the rival (SD 2.8)', () => {
  it('copies a trend you rode on her next post, when she takes the cue', () => {
    setState((s) => ({ ...s, flaunt: { ...s.flaunt, rivalCue: '#Y2K', creators: { ...s.flaunt.creators, sasha: { ...s.flaunt.creators.sasha, lastPostDay: 0 } } } }));
    const next = morningFeed(S(), () => 0);
    const hers = next.flaunt.feed.filter((p) => p.author === RIVAL.id);
    expect(hers).toHaveLength(1);
    expect(hers[0].trendTag).toBe('#Y2K');
    expect(next.flaunt.rivalCue).toBeNull();
  });

  it('stays ahead until Influencer, then can be overtaken: the stat event fires once, at Morning', () => {
    setState();
    expect(morningFeed(S(), seededRng(1)).flaunt.rivalPassed).toBe(false);
    expect(creatorFollowers(morningFeed(S(), seededRng(1)), RIVAL.id)).toBe(Math.round(getFollowers(S().player) * 1.5));
    updateState((s) => ({ ...s, player: { ...s.player, fans: 4_000_000, haters: 1_000_000 } }));
    const once = morningFeed(S(), seededRng(1));
    expect(once.eventQueue.map((q) => q.id)).toContain('rival-passed');
    expect(once.flaunt.rivalPassed).toBe(true);
    const twice = morningFeed({ ...once, eventQueue: [] }, seededRng(1));
    expect(twice.eventQueue.map((q) => q.id)).not.toContain('rival-passed');
  });

  it('liking her in a feud cools Outrage by 2, once a day', () => {
    setState((s) => ({ ...s, flags: ['feud:sasha'], player: { ...s.player, trouble: { Outrage: 20, Legal: 10, Obsession: 0, Burnout: 0 } } }));
    updateState((s) => ({ ...morningFeed(s, () => 0) }));
    const posts = S().flaunt.feed.filter((p) => p.author === RIVAL.id);
    toggleLike(posts[0].id);
    expect(S().player.trouble.Outrage).toBe(18);
    expect(S().player.trouble.Legal).toBe(10);
    toggleLike(posts[0].id);
    toggleLike(posts[0].id);
    expect(S().player.trouble.Outrage).toBe(18);
  });
});

describe('rapport and like-backs (SD 2.9)', () => {
  it('Mutual creators like your post back, adding likes', () => {
    setState((s) => ({ ...s, social: { ...s.social, follows: [['me', 'june'], ['june', 'me'], ['me', 'lena']], bonds: { june: { score: 5, history: [] }, lena: { score: 0, history: [] } } } }));
    startAction('photo', 'auto');
    const post = S().flaunt.feed.find((p) => p.author === 'player')!;
    const before = post.likesFinal!;
    const after = likeBacks(S(), post.id, () => 0);
    const liked = after.flaunt.feed.find((p) => p.id === post.id)!;
    expect(liked.likedBy).toContain('june');
    expect(liked.likedBy).not.toContain('lena');
    expect(liked.likesFinal).toBe(before + Math.round(creatorFollowers(S(), 'june') * LIKE_BACK.followerShare));
  });
});

describe('collab requests (SD 2.9; decided Dec 14)', () => {
  it('Mutual 30%, Friend 10%; Heat and haters raise it; Danger or a warzone make it impossible', () => {
    setState((s) => ({ ...s, social: { ...s.social, follows: [['me', 'june'], ['june', 'me']], bonds: { june: { score: 5, history: [] }, priya: { score: 15, history: [] } } }, player: { ...s.player, fans: 9_000, haters: 2_000 } }));
    expect(collabOdds(S(), 'june').decline).toBeCloseTo(COLLAB.declineMutual / lean('june', 'collab'));
    expect(collabOdds(S(), 'priya').decline).toBeCloseTo(COLLAB.declineFriend / lean('priya', 'collab'));
    expect(collabOdds(S(), 'lena').allowed).toBe(false);
    updateState((s) => ({ ...s, player: { ...s.player, trouble: { Outrage: 60, Legal: 0, Obsession: 0, Burnout: 0 } } }));
    expect(collabOdds(S(), 'june').decline).toBeCloseTo(COLLAB.declineMutual / lean('june', 'collab') + COLLAB.heatAdds.Hot);
    // S-D6: in Danger Heat the player may ask, but everyone says no, in the Inbox.
    updateState((s) => ({ ...s, player: { ...s.player, trouble: { Outrage: 80, Legal: 0, Obsession: 0, Burnout: 0 } } }));
    expect(collabOdds(S(), 'priya').decline).toBe(1);
    requestCollab('priya');
    expect(S().flaunt.collab).toBeNull();
    expect(S().social.inbox?.[0]).toMatchObject({ from: 'priya', kind: 'collabNo' });
    updateState((s) => ({ ...s, player: { ...s.player, trouble: { Outrage: 0, Legal: 0, Obsession: 0, Burnout: 0 }, fans: 3_000, haters: 7_000 } }));
    expect(collabOdds(S(), 'priya').allowed).toBe(false);
  });

  it('an accepted collab is made from the Action tab and makes them a Friend', () => {
    setState((s) => ({ ...s, social: { ...s.social, follows: [...s.social.follows, ['me', 'june'], ['june', 'me']], bonds: { ...s.social.bonds, june: { score: 5, history: [] } } } }));
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    requestCollab('june');
    expect(S().flaunt.collab?.creatorId).toBe('june');
    vi.restoreAllMocks();
    startAction('collab', 'auto');
    const post = S().flaunt.feed.find((p) => p.author === 'player')!;
    expect(post.partner).toBe('june');
    expect(S().social.bonds.june.score).toBe(BOND_SET.collab);
    expect(S().social.bonds.june.history[0].text).toBe('You did a collab');
    expect(S().flaunt.collab).toBeNull();
  });

  it('without an agreed partner, Collab cannot be posted', () => {
    setState();
    startAction('collab', 'auto');
    const post = S().flaunt.feed.find((p) => p.author === 'player');
    expect(post?.partner).toBeUndefined();
  });
});

describe('missed due day (SD 2.10; decided Dec 14)', () => {
  it('pauses the brand for a season, costs fans, and the rival may take the deal', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    setState((s) => ({ ...s, flaunt: { ...s.flaunt, offers: { 'threadbare-gift': { status: 'accepted', dueDay: 11 } } } }));
    const fansBefore = S().player.fans;
    goToSleep();
    moderateAutomatically();
    settle();
    startNextDay();
    expect(S().flaunt.offers['threadbare-gift'].status).toBe('missed');
    expect(S().flaunt.brandPausedUntil.threadbare).toBe(12 + MISSED_OFFER.pauseDays);
    expect(S().player.fans).toBeLessThan(fansBefore);
    expect(S().flaunt.feed.some((p) => p.author === RIVAL.id && p.tags?.includes('ad'))).toBe(true);
    const sawEvent = S().flow.phase === 'event' && S().flow.phase === 'event' && (S().flow as { eventId: string }).eventId === 'rival-took-deal';
    expect(sawEvent || S().eventQueue.some((q) => q.id === 'rival-took-deal')).toBe(true);
  });
});

describe('persistence across screens and days', () => {
  it('posts, likes and rapport survive the next Morning', () => {
    setState();
    updateState((s) => morningFeed(s, seededRng(3)));
    const creatorPost = S().flaunt.feed.find((p) => p.author !== 'player' && p.author !== RIVAL.id)!;
    toggleLike(creatorPost.id);
    startAction('photo', 'auto');
    settle();
    const mine = S().flaunt.feed.find((p) => p.author === 'player')!;
    goToSleep();
    moderateAutomatically();
    settle();
    startNextDay();
    settle();
    expect(S().player.day).toBe(12);
    // Settled at night; a Popular post keeps gaining while Still trending (SD 2.3).
    expect(S().flaunt.feed.find((p) => p.id === mine.id)!.likes).toBeGreaterThanOrEqual(mine.likesFinal!);
    expect(S().flaunt.liked).toContain(creatorPost.id);
    expect(S().social.bonds[creatorPost.author].score).toBe(1);
    expect(getFollowers(S().player)).toBeGreaterThan(0);
  });
});
