// Tests for the status row's change feedback (v0.9): the count never steps the wrong way, and a
// replaced game (a new game, a loaded save) is told apart from a change in the same game.
// Run: npm test

import { describe, expect, it } from 'vitest';
import { JOBS } from '../data/actions';
import { continueAfterResult, goToSleep, loadGame, resetGame, startAction, startNextDay } from '../game/commands';
import { createInitialState, getState, subscribe } from '../game/store';
import type { GameState } from '../game/types';
import { countAt, isReplacement } from './useChangeFeedback';

describe('v0.9 · count-ups', () => {
  it('never steps the wrong way when the frame time is before the start', () => {
    expect(countAt(100, 200, -16, 400)).toBe(100);
    expect(countAt(200, 100, -16, 400)).toBe(200);
  });
  it('ends exactly on the new value and moves only towards it', () => {
    let last = 100;
    for (let t = 0; t <= 400; t += 16) {
      const v = countAt(100, 250, t, 400);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
    expect(countAt(100, 250, 400, 400)).toBe(250);
    expect(countAt(100, 250, 900, 400)).toBe(250);
    expect(countAt(100, 250, 0, 0)).toBe(250);
  });
});

describe('v0.9 · a replaced game is not a change', () => {
  /** Every step the store takes while `run` runs, as [before, after]. */
  function steps(run: () => void): [GameState, GameState][] {
    const out: [GameState, GameState][] = [];
    let before = getState();
    const stop = subscribe(() => { const after = getState(); out.push([before, after]); before = after; });
    try { run(); } finally { stop(); }
    return out;
  }

  it('a new game and a loaded save are replacements', () => {
    resetGame('demo');
    expect(steps(() => resetGame('new', { tutorial: { tips: false, coldOpen: 'skipped' } })).some(([a, b]) => isReplacement(a, b))).toBe(true);
    expect(steps(() => loadGame(createInitialState('demo'))).some(([a, b]) => isReplacement(a, b))).toBe(true);
  });

  it('a day of play never is', () => {
    resetGame('demo');
    const job = JOBS[0].id;
    const day = steps(() => {
      startAction(job, 'auto');
      continueAfterResult();
      goToSleep();
      startNextDay();
    });
    expect(day.length).toBeGreaterThan(0);
    expect(day.filter(([a, b]) => isReplacement(a, b))).toHaveLength(0);
  });
});
