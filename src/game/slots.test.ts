// v0.9 (ADR-087): slots that matter.
import { describe, expect, it } from 'vitest';
import { CARRY, SLOT_MOOD } from '../config/slotConfig';
import { JOBS } from '../data/actions';
import { CARRIES, JOB_ITEM, SLOT_MOODS } from '../data/slots';
import { DEFAULT_OPTIONS, startAction } from './commands';
import { difficulty } from './minigames';
import { assessPost, rollPost } from './performance';
import { hangoutBondExtra, jobPayFactor, leftBy, moodNow } from './slots';
import { findAction } from '../data/actions';
import { createDay, createInitialState, getState, updateState } from './store';
import type { Carry, GameState } from './types';

const game = (slot = 0, carry?: Carry, day = 9): GameState => {
  const s = createInitialState('new');
  const player = { ...s.player, day, fans: 2000, haters: 200, money: 500 };
  return { ...s, player, day: { ...createDay(player), slotIndex: slot, moderation: 'staff', carry }, flow: { phase: 'idle' }, eventQueue: [], trend: { tag: '', dayOfTrend: 0 }, tutorial: { ...s.tutorial, step: 'done' } };
};
const fans = (s: GameState) => assessPost(s, 'photo', DEFAULT_OPTIONS, { kind: 'auto' }).expected.newFollowers;
const act = (s: GameState, id: string, options = DEFAULT_OPTIONS) => {
  updateState(() => s); startAction(id, 'auto', options);
  const now = getState(); if (now.flow.phase !== 'result') throw new Error(now.flow.phase);
  return { state: now, news: now.flow.result.slotNews!, result: now.flow.result };
};

describe('slot moods', () => {
  it('each time of day is good at its own thing', () => {
    expect(hangoutBondExtra(game(0))).toBe(SLOT_MOOD.bond);
    expect(hangoutBondExtra(game(1))).toBe(0);
    expect(jobPayFactor(game(1))).toBe(SLOT_MOOD.jobPay);
    expect(jobPayFactor(game(0))).toBe(1);
    expect(fans(game(2)) / fans(game(1))).toBeCloseTo(SLOT_MOOD.reach);
    expect(fans(game(3))).toBeCloseTo(fans(game(1)));
  });
  it('a night post flops or flies, never in between, and stays inside its estimate', () => {
    const s = game(3);
    const range = assessPost(s, 'photo', DEFAULT_OPTIONS, { kind: 'auto' }).range.likes;
    for (let i = 0; i < 20; i++) {
      const rolls = [0.99, i / 20]; let n = 0;
      const post = rollPost(s, 'photo', DEFAULT_OPTIONS, { kind: 'auto' }, () => rolls[n++] ?? 0.5);
      expect(post.night).toBe(i < 10 ? 'flop' : 'fly');
      expect(post.likesFinal).toBeGreaterThanOrEqual(range[0]); expect(post.likesFinal).toBeLessThanOrEqual(range[1]);
    }
  });
  it('the first days have none', () => {
    expect(moodNow(game(1, undefined, 2))).toBeUndefined();
    expect(jobPayFactor(game(1, undefined, 2))).toBe(1);
    expect(leftBy(game(1, undefined, 2), findAction('photo')!)).toBeUndefined();
  });
});

describe('what an action leaves', () => {
  it('every job has an item, and the words fit a chip', () => {
    for (const j of JOBS) expect(JOB_ITEM[j.id], j.id).toBeTruthy();
    for (const c of Object.values(CARRIES)) for (const w of [c.next, c.did]) expect(w.length, w).toBeLessThanOrEqual(30);
    for (const m of Object.values(SLOT_MOODS)) expect(m.does.length).toBeLessThanOrEqual(30);
  });
  it('a shift leaves its item; the next post is a day in the life; then it rests', () => {
    const shift = act(game(0), 'waiting-tables');
    expect(shift.state.day.carry).toEqual({ kind: 'uniform', job: 'waiting-tables' });
    const post = act({ ...shift.state, flow: { phase: 'idle' } }, 'photo');
    expect(post.news.used?.kind).toBe('uniform');
    expect(post.state.flaunt.feed.find((p) => p.id === post.result.post!.id)?.caption).toContain('apron');
    expect(post.state.day.carry).toEqual({ kind: 'buzz' });
    const again = act({ ...game(0, undefined, 10), progress: post.state.progress }, 'waiting-tables');
    expect(again.state.day.carry).toBeUndefined();
    expect(again.news.left?.again).toBe(9 + CARRY.againDays);
    expect(act({ ...game(0, undefined, 9 + CARRY.againDays), progress: post.state.progress }, 'waiting-tables').state.day.carry?.kind).toBe('uniform');
  });
  it('only the next action can use it, and an unused one does not rest', () => {
    const s = act(game(1, { kind: 'buzz' }), 'photo');
    expect(s.news.used).toBeUndefined();
    expect(s.state.progress.carryUsed?.buzz).toBeUndefined();
    expect(act(game(3), 'photo').news.left).toBeUndefined();
  });
  it('a friend is in the picture; coffee makes the next mini-game easier; the rest do their one thing', () => {
    const post = act(game(1, { kind: 'friend', who: 'june' }), 'photo');
    expect(post.state.flaunt.feed.find((p) => p.id === post.result.post!.id)?.withFriend).toBe('june');
    const busy = (c?: Carry) => ({ ...game(1, c), player: { ...game().player, fans: 200_000, day: 100 } });
    expect(difficulty(busy({ kind: 'coffee' }), 'perfectShot' as never)).toBeCloseTo(difficulty(busy(), 'perfectShot' as never) - CARRY.coffee.easier);
    const plain = assessPost(game(1), 'photo', DEFAULT_OPTIONS, { kind: 'auto' });
    expect(assessPost(game(1, { kind: 'notes' }), 'photo', DEFAULT_OPTIONS, { kind: 'auto' }).expected.haterShare).toBeLessThan(plain.expected.haterShare);
    expect(assessPost(game(1, { kind: 'high' }), 'photo', DEFAULT_OPTIONS, { kind: 'auto' }).chances.popular[0]).toBeCloseTo(plain.chances.popular[0] * CARRY.high.popular);
    // An automatic action has no mini-game, so coffee isn't spent on it.
    expect(act(game(1, { kind: 'coffee' }), 'photo').news.used).toBeUndefined();
  });
});
