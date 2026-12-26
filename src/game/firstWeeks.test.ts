// The first weeks (ADR-103): tips for posts, the goal stages and what the player saves for.

import { describe, expect, it } from 'vitest';
import { FAN_TIPS } from '../config/economyConfig';
import { FIRST_TIMES } from '../data/story/firstTimes';
import { GOALS, GOAL_STAGES } from '../data/goals';
import { openGoals, settleGoals } from './progress';
import { savingFor } from './saving';
import { fanTips } from './selectors';
import { createInitialState } from './store';
import type { GameState } from './types';

const game = (player: Partial<GameState['player']> = {}, owned: Partial<GameState['owned']> = {}): GameState => {
  const s = createInitialState('new');
  return { ...s, player: { ...s.player, ...player }, owned: { ...s.owned, ...owned } };
};

describe('fan tips', () => {
  it('pay by the stars, more for a popular post, and stop when ads start at 5K', () => {
    const s = game({ fans: 200, haters: 0 });
    expect(fanTips(s, 3)).toBeGreaterThan(fanTips(s, 1));
    expect(fanTips(s, undefined)).toBe(FAN_TIPS.auto);
    expect(fanTips(s, 2, 'viral')).toBeGreaterThan(fanTips(s, 2, 'popular'));
    expect(fanTips(s, 2, 'popular')).toBeGreaterThan(fanTips(s, 2));
    expect(fanTips(game({ fans: 5_000, haters: 0 }), 3)).toBe(0);
  });
});

describe('goal stages', () => {
  it('every goal has a stage, in order, and the teaching stages say why', () => {
    const order = GOALS.map((g) => GOAL_STAGES.findIndex((x) => x.id === g.stage));
    expect(order).not.toContain(-1);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(GOALS.filter((g) => g.stage !== 'career' && !g.why)).toEqual([]);
  });
  it('moving out waits beside the board and pays whenever it happens', () => {
    const s = game();
    expect(openGoals(s)).toHaveLength(3);
    expect(openGoals(s).some((g) => g.saving)).toBe(false);
    const moved = settleGoals(game({ money: 0 }, { homeId: 'bedroom-corner' }));
    expect(moved.progress.goalsDone['g-move']).toBe(1);
    expect(moved.player.money).toBe(100);
  });
});

describe('saving up for', () => {
  it('names the next home and the cheapest equipment, and when they can be paid', () => {
    const [home, gear] = savingFor(game({ money: 40 }));
    expect(home).toMatchObject({ kind: 'home', have: 40, ready: false, goesTo: { store: 'realestate' } });
    expect(gear).toMatchObject({ kind: 'equipment', ready: true, goesTo: { store: 'equipment' } });
    expect(savingFor(game({ money: home.price }))[0].ready).toBe(true);
    expect(savingFor(game({ money: -20 }))[0].have).toBe(0);
  });
});

describe('first-time explanations', () => {
  it('every stop points at something', () => {
    for (const card of Object.values(FIRST_TIMES)) for (const at of [card.at, ...card.how.map((h) => h.at)]) expect(at).toMatch(/^[a-z]+(\.[A-Za-z]+)+$/);
  });
});
