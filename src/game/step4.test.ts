// v0.9 (ADR-089): going out, the rival's next move, series, and Continue after leaving an activity.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OUTING, RIVAL_MOVE, SERIES } from '../config/outingConfig';
import { DAY_SLOTS } from '../config/gameConfig';
import { findClothing } from '../data/clothing';
import { findCreator } from '../data/creators';
import { findLocation } from '../data/locations';
import { OUTINGS } from '../data/outings';
import { MEET, RIVAL_PLACES } from '../data/rivalMoves';
import { SERIES_LIST } from '../data/series';
import { DEFAULT_OPTIONS, askHangout, chooseOuting, goToSleep, startAction } from './commands';
import { rivalFor } from './feed';
import { goOut, outingsNow } from './outings';
import { assessPost } from './performance';
import { beatsRival, rivalMorning, rivalPlan, rivalTease } from './rivalMove';
import { autosave, deserialize, loadSave, midActivity, resumeGame, serialize } from './save';
import { chooseCliff, cliffsOpen, endSeries, newSeriesLock, partFor, partProblem, seriesIdeas, seriesLock, seriesPart, seriesReach } from './series';
import { bondScore } from './social';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const game = (slot = 0, day = 9): GameState => {
  const s = createInitialState('new');
  const player = { ...s.player, day, fans: 2000, haters: 200, money: 500 };
  return { ...s, player, day: { ...createDay(player), slotIndex: slot, moderation: 'staff' }, flow: { phase: 'idle' }, eventQueue: [], trend: { tag: '', dayOfTrend: 0 }, tutorial: { ...s.tutorial, step: 'done' } };
};
const put = (s: GameState) => { updateState(() => s); return getState(); };
const flowNow = () => getState().flow;

describe('going out', () => {
  it('uses real places, people and clothes, and one choice is always free', () => {
    for (const o of [...OUTINGS, { ...MEET, id: 'rival', who: 'sasha', at: RIVAL_PLACES[0], when: ['Evening' as const] }]) {
      expect(findCreator(o.who), o.id).toBeTruthy();
      expect(findLocation(o.at).id, o.id).toBe(o.at);
      expect(o.when.length, o.id).toBeGreaterThan(0);
      expect(o.choices.some((c) => !c.pays), o.id).toBe(true);
      for (const c of o.choices) { expect(Boolean(c.bond || c.gives), `${o.id}: ${c.label}`).toBe(true); if (c.item) expect(findClothing(c.item), c.item).toBeTruthy(); }
    }
    expect(new Set(OUTINGS.map((o) => o.id)).size).toBe(OUTINGS.length);
  });
  it('offers three different people and places in every slot, the same when looked at again', () => {
    for (let day = 5; day < 40; day++) for (let slot = 0; slot < 4; slot++) {
      const now = outingsNow(game(slot, day));
      expect(now).toHaveLength(OUTING.places);
      expect(new Set(now.map((o) => o.def.who)).size).toBe(3);
      expect(new Set(now.map((o) => o.def.at)).size).toBe(3);
      expect(now.every((o) => o.def.when.includes(DAY_SLOTS[slot]))).toBe(true);
      expect(outingsNow(game(slot, day)).map((o) => o.def.id)).toEqual(now.map((o) => o.def.id));
    }
  });
  it('stays on show, locked, in the first days and with no slot left', () => {
    expect(outingsNow(game(0, 2)).every((o) => o.locked)).toBe(true);
    expect(outingsNow(game(4)).map((o) => o.locked)).toEqual(Array(3).fill('No slots left'));
  });
  it('spends the slot on the choice, not on walking in', () => {
    const s = put(game(1));
    const { def } = outingsNow(s)[0];
    goOut(def.id);
    expect(flowNow().phase).toBe('outing');
    expect(getState().day.slotIndex).toBe(1);
    const nice = def.choices.findIndex((c) => c.bond === 'up');
    chooseOuting(nice);
    const after = getState();
    expect(after.flow.phase).toBe('result');
    expect(after.day.slotIndex).toBe(2);
    expect(bondScore(after, def.who)).toBeGreaterThan(bondScore(s, def.who));
    expect(after.day.carry?.kind).toBe('friend');
    expect(outingsNow({ ...after, flow: { phase: 'idle' } }).some((o) => o.def.id === def.id)).toBe(false);
  });
});

describe('Continue', () => {
  beforeEach(() => {
    const kept = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
  });
  it('goes back to the start of the slot from a mini-game, an outing or a hangout still being played', () => {
    const enter: (() => void)[] = [
      () => startAction('photo', 'manual', DEFAULT_OPTIONS),
      () => goOut(outingsNow(getState())[0].def.id),
      () => { for (let i = 0; i < 30 && getState().flow.phase === 'idle'; i++) askHangout('june', 'park', false); },
    ];
    for (const go of enter) {
      const start = put({ ...game(1), social: { ...game(1).social, bonds: { june: { score: 60, history: [] } } } });
      autosave(start);
      go();
      expect(midActivity(getState())).toBe(true);
      autosave(getState());
      resumeGame();
      expect(flowNow().phase).toBe('idle');
      expect(getState().day.slotIndex).toBe(1);
      expect(getState().player.money).toBe(500);
      expect(loadSave()?.flow.phase).toBe('idle');
    }
  });
  it('keeps a finished action', () => {
    put(game(1)); startAction('photo', 'auto', DEFAULT_OPTIONS); autosave(getState()); resumeGame();
    expect(flowNow().phase).toBe('result');
    expect(getState().day.slotIndex).toBe(2);
  });
  it('an old save from inside a mini-game opens at the start of its slot', () => {
    put(game(2)); startAction('photo', 'manual', DEFAULT_OPTIONS);
    const back = deserialize(serialize(getState()));
    expect(back?.flow.phase).toBe('idle');
    expect(back?.day.slotIndex).toBe(2);
  });
});

describe("the rival's next move", () => {
  const teased = (slot = 0) => { const s = rivalTease(game(0)); return { s, plan: rivalPlan(s)!, on: { ...s, player: { ...s.player, day: 10 }, day: { ...s.day, slotIndex: slot } } as GameState }; };
  it('comes about twice a week, never in the first days, never over a story card', () => {
    let n = 0, move: GameState['social']['rivalMove'];
    for (let day = 8; day < 36; day++) {
      const g = game(0, day), next = rivalMorning({ ...g, social: { ...g.social, rivalMove: move } });
      if (rivalPlan(next)) n++;
      move = { ...next.social.rivalMove, plan: undefined };
    }
    expect(n).toBeGreaterThanOrEqual(5); expect(n).toBeLessThanOrEqual(8);
    expect(rivalPlan(rivalMorning(game(0, 2)))).toBeUndefined();
    const free = [8, 9, 10, 11, 12, 13, 14, 15, 16].find((d) => rivalPlan(rivalMorning(game(0, d))))!;
    expect(rivalPlan(rivalMorning({ ...game(0, free), booked: [{ id: 'x', day: free + 1 }] as GameState['booked'] }))).toBeUndefined();
  });
  it('posting there first reaches further, and the rival posts the copy', () => {
    const { plan, on } = teased();
    const options = { ...DEFAULT_OPTIONS, location: plan.place };
    expect(beatsRival(on, plan.place)).toBe(true);
    expect(assessPost(on, 'photo', options, { kind: 'auto' }).factors.find((f) => f.id === 'first')?.value).toBe(RIVAL_MOVE.beatReach);
    const rival = rivalFor(on).id, was = bondScore(on, rival);
    put(on); startAction('photo', 'auto', options);
    expect(rivalPlan(getState())?.beat).toBe(true);
    put({ ...getState(), flow: { phase: 'idle' }, day: { ...getState().day, slotIndex: 2 } }); startAction('photo', 'auto', DEFAULT_OPTIONS);
    expect(rivalPlan(getState())).toBeUndefined();
    expect(getState().social.rivalMove?.last).toBe('beat');
    expect(bondScore(getState(), rival)).toBeLessThan(was);
    expect(getState().flaunt.feed.some((p) => p.author === rival && p.eventId === 'rival-move')).toBe(true);
    // They learn: the next one is earlier.
    expect(rivalPlan(rivalTease(getState()))?.slot).toBe(RIVAL_MOVE.earlySlot);
  });
  it('can be joined in its slot only', () => {
    const meet = (s: GameState) => outingsNow(s).find((o) => o.def.id === 'rival-meet');
    expect(meet(teased(0).on)?.locked).toBe('This Evening');
    put(teased(2).on); goOut('rival-meet'); chooseOuting(0);
    expect(flowNow().phase).toBe('result');
    expect(getState().social.rivalMove?.last).toBe('join');
  });
  it('happens without the player too', () => {
    put(teased(0).on); goToSleep();
    expect(getState().social.rivalMove?.last).toBe('ignored');
  });
});

describe('series', () => {
  it('every need can be met', () => {
    for (const s of SERIES_LIST) for (const t of s.turns.flat()) {
      expect(Object.keys(t.need), t.cliff).toHaveLength(1);
      if (t.need.place) { expect(findLocation(t.need.place).id).toBe(t.need.place); expect(findLocation(t.need.place).heat, t.need.place).toBeFalsy(); }
      if (t.need.friend && t.need.friend !== 'rival') expect(findCreator(t.need.friend)).toBeTruthy();
    }
  });
  it('is told in three posts, and each pick decides what the next one needs', () => {
    const def = SERIES_LIST[0];
    const s0 = game(0);
    // A story's place must be open before it can start there; a story at home always can.
    expect(seriesIdeas(s0)[0].scene).toBe('home');
    put({ ...s0, progress: { ...s0.progress, stats: { ...s0.progress.stats, [`u_${def.scene}`]: 1 } } }); startAction('photo', 'auto', { ...DEFAULT_OPTIONS, series: def.id, location: def.scene });
    const first = flowNow(); if (first.phase !== 'result') throw new Error();
    expect(first.result.series).toEqual({ id: def.id, part: 1 });
    expect(cliffsOpen(getState())).toHaveLength(2);
    chooseCliff(0);
    const two = seriesPart(getState())!;
    expect(two.need.place).toBe('beach');
    expect(partProblem(getState(), two, { ...DEFAULT_OPTIONS, series: def.id })).toContain('Beach');
    put({ ...getState(), flow: { phase: 'idle' } }); startAction('photo', 'auto', { ...DEFAULT_OPTIONS, series: def.id, location: 'beach' });
    chooseCliff(0);
    const three = seriesPart(getState())!;
    expect(three.part).toBe(3);
    expect(seriesLock(getState(), three)).toContain('Hugo');
    const friends = put({ ...getState(), flow: { phase: 'idle' }, social: { ...getState().social, bonds: { ...getState().social.bonds, 'harsh-critic': { score: 40, history: [] } } } });
    expect(seriesLock(friends, three)).toBeNull();
    startAction('photo', 'auto', { ...DEFAULT_OPTIONS, series: def.id });
    expect(getState().series?.now).toBeUndefined();
    expect(getState().series?.done?.[def.id]).toBe(9);
    expect(getState().flaunt.feed.filter((p) => p.author === 'player').some((p) => p.withFriend === 'harsh-critic')).toBe(true);
    expect(newSeriesLock(getState())).toBeTruthy();
    expect(newSeriesLock({ ...getState(), player: { ...getState().player, day: 9 + SERIES.restDays } })).toBeNull();
  });
  it('waiting cools it a little and never costs anything', () => {
    const s = { ...game(0), series: { now: { id: 'smile', made: 1, picks: [0], day: 9 } } };
    const later = (d: number) => seriesReach({ ...s, player: { ...s.player, day: 9 + d } }, 2);
    expect(later(1)).toBe(SERIES.reach[1]);
    expect(later(5)).toBeLessThan(later(1));
    expect(later(200)).toBe(SERIES.least);
    expect(SERIES.least).toBeGreaterThan(1);
  });
  it('can be dropped, and a post without it is a plain post', () => {
    put({ ...game(0), series: { now: { id: 'smile', made: 1, picks: [0], day: 8 } } });
    expect(partFor(getState(), DEFAULT_OPTIONS)).toBeUndefined();
    endSeries();
    expect(getState().series?.now).toBeUndefined();
  });
});
