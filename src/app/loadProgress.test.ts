import { describe, expect, it } from 'vitest';
import { LOADING } from '../config/loadingConfig';
import { canFinish, creep, gameReady, gameSteps, menuSteps, overall, stepFraction, type StepStatus } from './loadProgress';

describe('loading progress', () => {
  it('the menu loader waits for the title music only when music can be heard', () => {
    expect(menuSteps(true)).toEqual(['look', 'music']);
    expect(menuSteps(false)).toEqual(['look']);
  });

  it('the game loader: the story only before a new game; no music step with music off', () => {
    expect(gameSteps('new', true)).toEqual(['music', 'scenes', 'story', 'room', 'games']);
    expect(gameSteps('continue', true)).toEqual(['music', 'scenes', 'room', 'games']);
    expect(gameSteps('continue', false)).toEqual(['scenes', 'room', 'games']);
  });

  it('a step creeps but never reaches full until it is done', () => {
    expect(creep(0, 1000)).toBe(0);
    expect(creep(1000, 1000)).toBeGreaterThan(0.5);
    expect(creep(1e9, 1000)).toBeLessThanOrEqual(LOADING.creepMax);
    const s: StepStatus = { id: 'scenes', done: false, since: 0 };
    expect(stepFraction(s, 60000)).toBeLessThan(1);
    expect(stepFraction({ ...s, done: true }, 0)).toBe(1);
    // A measured download counts when it is ahead of the creep.
    expect(stepFraction({ id: 'music', done: false, since: 0, part: 0.8 }, 10)).toBeCloseTo(0.8);
  });

  it('the bar weighs the steps, and is full when all are done', () => {
    const steps: StepStatus[] = [{ id: 'music', done: true, since: 0 }, { id: 'scenes', done: false, since: null }];
    expect(overall(steps, 0)).toBeCloseTo(2 / 6);
    expect(overall(steps.map((s) => ({ ...s, done: true })), 0)).toBe(1);
    expect(overall([], 0)).toBe(1);
  });

  it('the game never opens half loaded: only the music may be late', () => {
    const left = (id: StepStatus['id']): StepStatus[] => [{ id, done: false, since: 0 }, { id: 'room', done: true, since: 0 }];
    expect(gameReady(left('scenes'), 0, 1e9, 5000)).toBe(false);
    expect(gameReady(left('games'), 0, 1e9, 5000)).toBe(false);
    expect(gameReady(left('music'), 0, 4999, 5000)).toBe(false);
    expect(gameReady(left('music'), 0, 5000, 5000)).toBe(true);
  });

  it('the menu is never stuck: it can end after the timeout even with steps left', () => {
    const steps: StepStatus[] = [{ id: 'scenes', done: false, since: 0 }];
    expect(canFinish(steps, 0, 1000, 5000)).toBe(false);
    expect(canFinish(steps, 0, 5000, 5000)).toBe(true);
    expect(canFinish([{ id: 'room', done: true, since: 0 }], 0, 0, 5000)).toBe(true);
  });
});
