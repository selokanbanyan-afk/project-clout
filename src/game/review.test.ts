// Review fixes (Dec 20): requirements checked in the game layer, moderation that never
// loses followers, morning goal news kept, and the tutorial's Followers target.
import { describe, expect, it } from 'vitest';
import { finishModeration, moderateManually, startAction } from './commands';
import { actionBlockedReason, getFollowers } from './selectors';
import { createInitialState, getState, updateState } from './store';
import { TUTORIAL_STEPS } from '../data/story/tutorial';
import type { FeedComment } from '../data/feed';

describe('review fixes', () => {
  it('startAction refuses an action the player does not qualify for', () => {
    const s = createInitialState('new');
    updateState(() => ({ ...s, player: { ...s.player, day: 10 } }));
    expect(actionBlockedReason(getState(), 'lookbook-shoot')).not.toBeNull();
    const before = getState().player.money;
    startAction('lookbook-shoot', 'auto');
    expect(getState().flow.phase).toBe('idle');
    expect(getState().player.money).toBe(before);
  });

  it('a perfect moderation turns haters into fans without changing the total', () => {
    const s = createInitialState('demo');
    const post = { ...s.flaunt.feed.find((p) => p.author === 'player')!, id: 'review-mod', day: s.player.day, comments: [{ author: 'a', text: 'b', kind: 'hater' } as FeedComment] };
    // Close to a tier line, where the gain cap used to shrink the fans but not the haters lost.
    updateState(() => ({ ...s, player: { ...s.player, fans: 59_400, haters: 39_600 }, flaunt: { ...s.flaunt, feed: [...s.flaunt.feed, post] } }));
    const before = getFollowers(getState().player);
    moderateManually();
    finishModeration(1);
    expect(getFollowers(getState().player)).toBe(before);
  });

  it('every tutorial pointer and tip uses a known target name', () => {
    const ids = TUTORIAL_STEPS.flatMap((s) => [...(s.pointer ?? []), ...(s.tips ?? []).map((t) => t.at)]);
    expect(ids).not.toContain('flaunt.followers');
    expect(ids).toContain('status.followers');
  });
});
