import { CARRY, SLOT_MOOD } from '../config/slotConfig';
import { FAN_TIPS } from '../config/economyConfig';
import { ACHIEVEMENTS, GOALS, MILESTONES } from '../data/goals';
import { AUTO_REWARD_MULTIPLIER } from '../config/gameConfig';
// Tests for the daily schedule (Milestone 2). Run: npm test
// They drive the real commands through the store, as the interface does.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { DAY_SLOTS } from '../config/gameConfig';
import { LIVING_COST_PER_SLOT as LIVING_BY_TIER } from '../config/economyConfig';

/** The test creator is a Nobody (under 1K followers). */
const LIVING_COST_PER_SLOT = LIVING_BY_TIER.Nobody;
import { findEvent } from '../data/events';
import {
  chooseEventOption,
  continueAfterCelebration,
  continueAfterEvent,
  continueAfterResult,
  goToSleep,
  moderateAutomatically,
  moderateManually,
  moderationPick,
  skipTonightsModeration,
  startAction,
  startNextDay,
} from './commands';
import { choiceAvailable, getDailyFixedCosts, getFollowers, getHeat, slotsLeft } from './selectors';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

/** A quiet day: a new creator on an odd day (no chance events), not a scheduled date, nothing in the feed. */
function setDay(day = 11, money = 200, change: (s: GameState) => GameState = (s) => s) {
  updateState(() => {
    const s = createInitialState('new');
    const player = { ...s.player, day, money };
    return change({ ...s, story: { ...s.story, chapters: { 2: { part: 4, day: 1, from: 0, end: 1 } } }, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], flaunt: { ...s.flaunt, feed: [] } });
  });
}

const S = () => getState();

/** Finish whatever the day flow is showing until the player can act again (or the tally shows). */
function settle(pickChoice: (eventId: string) => number = () => 0, seen: string[] = []) {
  for (let i = 0; i < 20; i++) {
    const f = S().flow;
    if (f.phase === 'result') continueAfterResult();
    else if (f.phase === 'celebration' || f.phase === 'milestone' || f.phase === 'chapter') continueAfterCelebration();
    else if (f.phase === 'event') {
      if (f.chosen === null) { seen.push(f.eventId); chooseEventOption(pickChoice(f.eventId)); } else continueAfterEvent();
    } else return f.phase;
  }
  return S().flow.phase;
}

afterEach(() => vi.restoreAllMocks());

describe('a full day, one decision at a time', () => {
  it('1-slot and 2-slot actions, running out, a job, manual moderation, sleep, costs and the next Morning', () => {
    // High rolls: no content or job event fires (Milestone 4), so only the day's own costs and pay move money.
    vi.spyOn(Math, 'random').mockReturnValue(0.97);
    setDay(11, 200);
    // Milestone 6: the career goals and milestones are already behind this creator, so only pay and costs move money.
    updateState((s) => ({ ...s, progress: { ...s.progress, goalsDone: Object.fromEntries(GOALS.map((g) => [g.id, 1])), milestones: MILESTONES.length, achievements: ACHIEVEMENTS.map((a) => a.id) } }));
    const start = S().player;

    // Morning: a 1-slot photo, automatically.
    startAction('photo', 'auto');
    expect(S().flow.phase).toBe('result');
    expect(S().day.slotIndex).toBe(1);
    expect(settle()).toBe('idle');

    // Afternoon + Evening: a 2-slot factory shift (a job).
    startAction('factory', 'auto');
    expect(S().day.slotIndex).toBe(3);
    expect(S().day.log.map((e) => e.slots.length)).toEqual([1, 2]);
    // ADR-087: the shift starts in the Afternoon, straight after a post.
    // The post's tip (ADR-103) and the shift's pay.
    expect(S().day.income).toBe(FAN_TIPS.auto + Math.round(75 * AUTO_REWARD_MULTIPLIER * SLOT_MOOD.jobPay * CARRY.buzz.jobPay));

    // Out of free slots: the Night is reserved for moderation, so nothing else can start.
    expect(settle()).toBe('moderation');
    expect(slotsLeft(S())).toBe(0);
    startAction('convenience-store', 'auto');
    expect(S().day.slotIndex).toBe(3);

    // Night: manual moderation on today's comments, through the same after-action path.
    const heatBefore = getHeat(S().player);
    moderateManually();
    expect(S().flow.phase).toBe('moderating');
    while (S().flow.phase === 'moderating') moderationPick('Like');
    expect(S().flow.phase).toBe('result');
    expect(S().day.moderation).toBe('done');
    expect(getHeat(S().player)).toBeLessThanOrEqual(heatBefore);

    // Slots spent: the day ends on its own with the tally; every slot paid once.
    expect(settle()).toBe('tally');
    expect(S().day.livingCosts).toBe(DAY_SLOTS.length * LIVING_COST_PER_SLOT);
    const fixed = getDailyFixedCosts(S());
    expect(S().day.settledCosts?.fixed).toBe(fixed);

    // Money: start + tip + pay − a full day of living costs − upkeep (no weekly bills on day 11).
    const expected = start.money + FAN_TIPS.auto + Math.round(75 * AUTO_REWARD_MULTIPLIER * SLOT_MOOD.jobPay * CARRY.buzz.jobPay) - DAY_SLOTS.length * LIVING_COST_PER_SLOT - fixed;
    expect(S().player.money).toBe(expected);

    // The next Morning carries the state over and resets the day.
    const followers = getFollowers(S().player);
    startNextDay();
    settle();
    expect(S().player.day).toBe(12);
    expect(S().day.slotIndex).toBe(0);
    expect(S().day.slotsCharged).toBe(0);
    expect(S().day.moderation).toBe('scheduled');
    expect(S().player.money).toBe(expected);
    // Followers carry over; a Popular post may add a few more while Still trending (SD 2.3).
    expect(getFollowers(S().player)).toBeGreaterThanOrEqual(followers);
  });

  it('backing out of a mini-game spends nothing', () => {
    setDay();
    startAction('photo', 'manual');
    expect(S().flow.phase).toBe('minigame');
    expect(S().day.slotIndex).toBe(0);
  });
});

describe('sleeping early and skipping moderation', () => {
  it('sleeping early still pays the full day of living costs', () => {
    setDay(11, 200);
    startAction('photo', 'auto');
    settle();
    goToSleep();
    expect(S().flow.phase).toBe('moderation');
    moderateAutomatically();
    expect(settle()).toBe('tally');
    expect(S().day.livingCosts).toBe(DAY_SLOTS.length * LIVING_COST_PER_SLOT);
  });

  it('skipping frees the Night for one more action', () => {
    setDay(11, 200);
    skipTonightsModeration();
    expect(slotsLeft(S())).toBe(4);
    for (let i = 0; i < 4; i++) { startAction('convenience-store', 'auto'); settle(); }
    expect(S().day.log).toHaveLength(4);
    expect(S().flow.phase).toBe('tally');
  });

  it('a skipped night can bring the Unmoderated comments event; a moderated one never does', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    setDay(11, 200);
    skipTonightsModeration();
    goToSleep();
    const seen: string[] = [];
    expect(settle(() => 0, seen)).toBe('tally');
    expect(seen).toEqual(['unmoderated']);

    setDay(11, 200);
    goToSleep();
    moderateAutomatically();
    const seen2: string[] = [];
    settle(() => 0, seen2);
    expect(seen2).not.toContain('unmoderated');
  });

  it('manual moderation needs comments from today', () => {
    setDay();
    goToSleep();
    moderateManually();
    expect(S().flow.phase).toBe('moderation');
  });
});

describe('debt over time (SD 8.4)', () => {
  /** Sleep through days in debt, refusing the lifeline; record which events play on which day in debt. */
  function runDebt(days: number, change: (s: GameState) => GameState = (s) => s) {
    setDay(21, -5, change);
    const log: { day: number; events: string[]; followers: number }[] = [];
    for (let d = 0; d < days; d++) {
      const events: string[] = [];
      settle((id) => (id === 'lifeline' ? findEvent('lifeline')!.choices.length - 1 : 0), events);
      goToSleep();
      moderateAutomatically();
      settle((id) => (id === 'lifeline' ? findEvent('lifeline')!.choices.length - 1 : 0), events);
      log.push({ day: S().player.day, events, followers: getFollowers(S().player) });
      startNextDay();
      // Sticky events waiting from the night play in the Morning check.
      const morning: string[] = [];
      settle((id) => (id === 'lifeline' ? findEvent('lifeline')!.choices.length - 1 : 0), morning);
      if (log.length) log[log.length - 1].events.push(...morning);
    }
    return log;
  }

  it('warns once, then followers fall, the lifeline comes once, assets go every two days', () => {
    // No chance rolls succeed, so only debt moves followers (Milestone 4 added chance events with follower changes).
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    // The first hater wave (Milestone 4) is marked as seen so only debt moves followers here.
    const log = runDebt(10, (s) => ({ ...s, player: { ...s.player, fans: 1_000, haters: 300 }, owned: { ...s.owned, equipment: { camera: 3, lighting: 0, audio: 0, editing: 0 } }, memory: { ...s.memory, seen: { 'first-hater-wave': 1, 'quick-money': 20, 'big-stream': 20 } } }));
    const all = log.flatMap((l) => l.events);
    expect(all.filter((e) => e === 'bills-overdue')).toHaveLength(1);
    expect(all.filter((e) => e === 'lifeline')).toHaveLength(1);
    expect(log[5].events).toContain('lifeline');
    expect(log[0].events).toContain('bills-overdue');
    expect(all.filter((e) => e === 'debt-asset').length).toBeGreaterThanOrEqual(2);
    expect(log[7].events).toContain('debt-asset');
    expect(S().owned.equipment.camera).toBeLessThan(3);
    // Followers start falling from day 3 in debt.
    expect(log[3].followers).toBeLessThan(log[2].followers);
    // Before day 3 only moderation moves them (+3 fans, −3 haters): no change.
    expect(log[1].followers).toBe(log[0].followers);
  });

  it('a rescue clears the debt and stops the clock', () => {
    setDay(21, -5);
    updateState((s) => ({ ...s, player: { ...s.player, debt: { since: 16, lastLifelineDay: null, assetTurn: 0 } } }));
    goToSleep();
    moderateAutomatically();
    settle((id) => (id === 'lifeline' ? 0 : 0));
    expect(S().player.money).toBe(0);
    expect(S().player.debt.since).toBeNull();
    expect(S().player.debt.lastLifelineDay).toBe(21);
  });

  it('no second lifeline within four seasons', () => {
    setDay(21, -5);
    updateState((s) => ({ ...s, player: { ...s.player, debt: { since: 16, lastLifelineDay: 1, assetTurn: 0 } } }));
    goToSleep();
    moderateAutomatically();
    const seen: string[] = [];
    settle(() => 0, seen);
    expect(seen).not.toContain('lifeline');
  });

  it('lifeline choices follow reputation and Heat', () => {
    const lifeline = findEvent('lifeline')!;
    const s = createInitialState('new');
    const relatable = { ...s.player, reputationBand: 'Relatable' as const };
    const infamousHot = { ...s.player, reputationBand: 'Infamous' as const, trouble: { Outrage: 60, Legal: 0, Obsession: 0, Burnout: 0 } };
    const names = (p: typeof s.player) => lifeline.choices.filter((c) => choiceAvailable(p, c)).map((c) => c.label);
    expect(names(relatable)).toEqual(['Call friends and family', 'Start a fan fundraiser', 'Refuse help']);
    expect(names(infamousHot)).toEqual(["Take Yin's shady deal", 'Call a loan shark', 'Sell your story', 'Refuse help']);
  });
});
