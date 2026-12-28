// v0.9 (ADR-080): hangout moments and the Tomorrow strip.
import { describe, expect, it, vi } from 'vitest';
import { HANGOUT } from '../config/socialConfig';
import { HANGOUT_SPOTS } from '../data/hangouts';
import { HANGOUT_MOMENTS, LANDING_STAGE, LOW_LOVE_STAGE, REACTIONS, landing } from '../data/hangoutMoments';
import { PERSONALITIES, PERSONALITY_OF } from '../data/personalities';
import { EXPRESSIONS } from '../data/character';
import { POSE_FAMILIES } from '../data/look';
import { findPerson } from '../data/people';
import { askHangout } from './commands';
import { pickMoment, reactToMoment } from './hangouts';
import { bondScore } from './social';
import { createDay, createInitialState, getState, updateState } from './store';
import { TOMORROW_MAX, tomorrowHooks } from './tomorrow';
import type { GameState } from './types';

const game = (day = 9, bonds: Record<string, number> = {}): GameState => {
  const s = createInitialState('new');
  const player = { ...s.player, day, fans: 300, money: 500 };
  return { ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], booked: [], trend: { tag: '', dayOfTrend: 0 }, social: { ...s.social, booked: [], bonds: { ...s.social.bonds, ...Object.fromEntries(Object.entries(bonds).map(([id, score]) => [id, { score, history: [] }])) } } };
};
const result = () => { const f = getState().flow; if (f.phase !== 'result') throw new Error(f.phase); return f.result.hangout!; };

describe('hangout moments', () => {
  it('six leads with moments of their own; every reaction is loved by someone and hated by someone', () => {
    expect(new Set(HANGOUT_MOMENTS.flatMap((m) => m.who ?? [])).size).toBe(6);
    expect(new Set(Object.values(PERSONALITIES).map((t) => t.loves)).size).toBe(6);
    expect(new Set(Object.values(PERSONALITIES).map((t) => t.hates)).size).toBe(6);
    for (const who of Object.keys(PERSONALITY_OF)) expect(findPerson(who), who).toBeDefined();
  });

  it('every moment is playable: real people, places, poses and faces; one loved and one hated choice; short words', () => {
    const poses = new Set(POSE_FAMILIES.flatMap((f) => f.poses)), faces = new Set(EXPRESSIONS.map((e) => e.id));
    const spots = new Set(HANGOUT_SPOTS.map((s) => s.id));
    expect(new Set(HANGOUT_MOMENTS.map((m) => m.id)).size).toBe(HANGOUT_MOMENTS.length);
    for (const m of HANGOUT_MOMENTS) {
      expect(m.kind ?? PERSONALITY_OF[m.who!], m.id).toBeDefined();
      for (const s of m.spots ?? []) expect(spots.has(s), m.id).toBe(true);
      const lands = m.choices.map((c) => landing(m, c.react));
      expect(new Set(m.choices.map((c) => c.react)).size, m.id).toBe(3);
      expect(lands.filter((l) => l === 'love'), m.id).toHaveLength(1);
      expect(lands.filter((l) => l === 'hate'), m.id).toHaveLength(1);
      expect(m.say.length, m.id).toBeLessThanOrEqual(90);
      for (const c of m.choices) { expect(c.label.split(' ').length, c.label).toBeLessThanOrEqual(4); expect(c.reply.length, c.reply).toBeLessThanOrEqual(80); }
      expect(poses.has(m.them[0]) && faces.has(m.them[1]), m.id).toBe(true);
    }
    for (const [pose, face] of [...Object.values(REACTIONS).map((r) => r.me), ...Object.values(LANDING_STAGE), LOW_LOVE_STAGE]) expect(poses.has(pose) && faces.has(face), pose).toBe(true);
  });

  it('new moments first, bad days only with a Friend, then something to talk about until they may return', () => {
    const near = game(9, { rio: 6 }), friend = game(9, { rio: 20 });
    expect(pickMoment(near, 'rio', 'park')?.id).toBe('rio-pigeon');
    expect(pickMoment(near, 'rio', 'coffee')?.id).toBe('rio-mural');
    const saw = (s: GameState, day: number, ...ids: string[]) => ({ ...s, social: { ...s.social, shared: Object.fromEntries(ids.map((id, i) => [id, day + i])) } });
    expect(pickMoment(saw(near, 5, 'rio-pigeon', 'rio-mural'), 'rio', 'park').id).toMatch(/^talk-/);
    expect(pickMoment(saw(friend, 5, 'rio-pigeon', 'rio-mural'), 'rio', 'park')?.id).toBe('rio-low');
    const later = { ...saw(near, 5, 'rio-pigeon', 'rio-mural'), player: { ...near.player, day: 5 + HANGOUT.momentAgainDays } };
    expect(pickMoment(later, 'rio', 'park')?.id).toBe('rio-pigeon');
    // Everyone else shares their personality's moments, each seen once a person (ADR-090).
    expect(pickMoment(near, 'priya', 'park')?.id).toBe('gentle-snail');
    expect(pickMoment(saw(near, 5, 'gentle-snail:priya'), 'priya', 'park')?.id).toBe('gentle-letter');
    expect(pickMoment(saw(near, 5, 'gentle-snail:priya'), 'noor', 'park')?.id).toBe('gentle-snail');
  });

  it('a reaction moves the bond once, shows before and after, and teaches what they love', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const play = (react: string) => {
      updateState(() => game(9, { rio: 6 }));
      askHangout('rio', 'park', false);
      const plain = bondScore(getState(), 'rio');
      const moment = HANGOUT_MOMENTS.find((m) => m.id === result().moment)!;
      reactToMoment(moment.choices.findIndex((c) => c.react === react));
      const after = bondScore(getState(), 'rio');
      reactToMoment(0);
      expect(bondScore(getState(), 'rio'), 'only once').toBe(after);
      expect(result().bondFrom).toBe(6);
      expect(result().bondTo).toBe(after);
      return after - plain;
    };
    expect(play('laugh')).toBeGreaterThan(play('argue'));
    expect(getState().social.learned?.rio).toBeUndefined();
    expect(play('listen')).toBeLessThan(0);
    expect(getState().social.learned?.rio).toEqual({ hates: true });
    play('laugh');
    expect(getState().social.learned?.rio).toEqual({ loves: true });
    vi.restoreAllMocks();
  });

  it('a bad day wants listening, whoever it is, and teaches nothing about them', () => {
    const low = HANGOUT_MOMENTS.filter((m) => m.low);
    expect(low.length).toBeGreaterThanOrEqual(5);
    for (const m of low) expect(landing(m, 'listen'), m.id).toBe('love');
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const s = game(9, { rio: 20 });
    updateState(() => ({ ...s, social: { ...s.social, shared: { 'rio-pigeon': 8, 'rio-mural': 8 } } }));
    askHangout('rio', 'park', false);
    expect(result().moment).toBe('rio-low');
    reactToMoment(2);
    expect(getState().social.learned?.rio).toBeUndefined();
    vi.restoreAllMocks();
  });
});

describe('the Tomorrow strip', () => {
  it('is empty when tomorrow holds nothing', () => {
    expect(tomorrowHooks(game(8))).toEqual([]);
  });

  it('shows what the player set up first, never more than three, and always one of theirs', () => {
    const s = game(11);
    const full: GameState = { ...s, social: { ...s.social, booked: [{ who: 'rio', day: 12, spot: 'coffee' }, { who: 'june', day: 13, spot: 'park' }] }, booked: [{ id: 'pigeon-returns', day: 12 }, { id: 'yin-parcel', day: 20 }] };
    const hooks = tomorrowHooks(full);
    expect(hooks).toHaveLength(TOMORROW_MAX);
    expect(hooks[0]).toMatchObject({ person: 'rio', title: 'Rio', sub: 'Coffee' });
    expect(hooks[1]).toMatchObject({ title: '?', sub: 'You made a pigeon famous' });
    for (let day = 4; day <= 60; day++) {
      const t = { ...game(day), van: { ...s.van, boxes: { trunk: 1 } } };
      const h = tomorrowHooks(t);
      expect(h.length).toBeLessThanOrEqual(TOMORROW_MAX);
      expect(h.some((x) => x.own), String(day)).toBe(true);
    }
  });

  it('never gives the awards away', () => {
    const s = { ...game(18), flags: ['flaunties:in', 'vote:a', 'vote:b', 'vote:c'] };
    expect(tomorrowHooks(s).find((h) => h.icon === 'trophy')?.title).toBe('Awards night');
    expect(tomorrowHooks(game(11)).find((h) => h.icon === 'trophy')?.title).toBe('?');
  });

  it('knows when a trend starts and when it ends', () => {
    expect(tomorrowHooks(game(11)).some((h) => h.title === 'New trend')).toBe(true);
    expect(tomorrowHooks({ ...game(13), trend: { tag: 'Y2K', dayOfTrend: 2 } }).some((h) => h.sub === 'Last day')).toBe(true);
  });
});
