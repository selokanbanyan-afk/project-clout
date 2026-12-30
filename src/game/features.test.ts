// ADR-106: a new game opens a part at a time; every other save has everything open.
import { beforeEach, describe, expect, it } from 'vitest';
import { OPENING_DAYS, OPENING_GAP, OPENING_KEYS, TUTORIAL_LAST_DAY } from '../config/openingConfig';
import { BASICS, PARTS, partWords, type PartId } from '../data/features';
import { GOALS } from '../data/goals';
import { TUTORIAL_STEPS } from '../data/story/tutorial';
import { morningOf, openAllParts, resetGame, setTutorialTips } from './commands';
import { closedBy, firstDays, goalClosedBy, inboxOpen, nextParts, openedToday, opensTomorrow, partLock, partOpen } from './features';
import { threads } from './inbox';
import { openGoals } from './progress';
import { savingFor } from './saving';
import { slotsMatter } from './slots';
import { createInitialState, getState, updateState, withDefaults } from './store';
import { townFind } from './townFinds';
import type { GameState } from './types';

const NEW = { tutorial: { tips: true, coldOpen: 'seen' as const } };
/** Day after day with nothing done (or `play` run each day). */
function days(to: number, play: (s: GameState) => GameState = (s) => s): GameState[] {
  const list = [getState()];
  while (list.at(-1)!.player.day < to) { const s = play(list.at(-1)!); list.push(morningOf({ ...s, eventQueue: [], flow: { phase: 'idle' } }, s.player.day + 1)); }
  return list;
}

/** After the tutorial's own, no two openings closer than the gap. */
function spaced(s: GameState) {
  const at = Object.values(s.progress.opened!).filter((d) => d > TUTORIAL_LAST_DAY).sort((a, b) => a - b);
  for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1], `day ${at[i]}`).toBeGreaterThanOrEqual(OPENING_GAP);
}

describe('ADR-106 · the game opens step by step', () => {
  beforeEach(() => resetGame('new', NEW));

  it('a new game starts with posts, jobs and Flaunt only', () => {
    const s = getState();
    for (const p of PARTS) { expect(partOpen(s, p.id), p.id).toBe(false); expect(partLock(s, p.id)!.why).toBeTruthy(); }
    for (const place of [{ id: 'action' }, { id: 'action', tab: 'jobs' }, { id: 'flaunt' }, { id: 'style' }]) expect(closedBy(s, place)).toBeUndefined();
    expect(closedBy(s, { id: 'map', store: 'van' })).toBe('map');
    expect(closedBy(s, { id: 'team' })).toBe('team');
    expect(savingFor(s)).toEqual([]);
  });

  it('old saves, the demo and games without the tutorial have everything open', () => {
    for (const s of [createInitialState('demo'), createInitialState('new'), withDefaults(createInitialState('demo'))]) {
      expect(PARTS.every((p) => partOpen(s, p.id))).toBe(true);
      expect(nextParts(s)).toEqual([]);
      expect(openedToday(s)).toEqual([]);
    }
  });

  it('a save from the middle of the old tutorial is past it', () => {
    const old = createInitialState('new', NEW);
    const s = withDefaults({ ...old, progress: { ...old.progress, opened: undefined }, tutorial: { ...old.tutorial, step: 'd2.goals' } });
    expect(s.tutorial.step).toBe('done');
    expect(withDefaults(old).tutorial.step).toBe('d1.wake');
  });

  it('each tutorial step comes on or after the day its part opens', () => {
    const need: Record<string, PartId> = { 'd2.goals': 'goals', 'd2.gift': 'look', 'd3.map': 'map', 'd4.follow': 'people', 'd4.invite': 'people', 'd5.hangout': 'hangouts' };
    for (const [id, part] of Object.entries(need)) expect(TUTORIAL_STEPS.find((x) => x.id === id)!.day, id).toBe(OPENING_DAYS[part as keyof typeof OPENING_DAYS]);
  });

  it('someone who does nothing still gets everything but the team, one part at a time with days between', () => {
    const list = days(32);
    // Only the team waits for its followers.
    expect(nextParts(list.at(-1)!)).toEqual(['team']);
    expect(opensTomorrow(list.at(-1)!)).toBeUndefined();
    spaced(list.at(-1)!);
    for (const [id, k] of Object.entries(OPENING_KEYS)) expect(list.at(-1)!.progress.opened![id as PartId], id).toSatisfy((d?: number) => (k.byDay === undefined ? d === undefined : d! <= k.byDay));
  });

  it('someone who does it all at once still gets them one at a time, the team first in line', () => {
    updateState((s) => ({ ...s, player: { ...s.player, fans: 12_000, money: 5_000 }, progress: { ...s.progress, stats: { posts: 50, jobs: 50, hangouts: 5, gear: 3, mods: 20 } } }));
    const last = days(30).at(-1)!;
    spaced(last);
    expect(last.progress.opened!.team).toBe(8);
    expect(nextParts(last)).toEqual([]);
  });

  it('the strip at night says what opens tomorrow, and it does', () => {
    const list = days(30);
    for (let i = 1; i < list.length; i++) {
      const told = opensTomorrow(list[i - 1]);
      if (told) expect(openedToday(list[i]), `day ${list[i].player.day}`).toContain(told);
      else expect(openedToday(list[i])).toEqual([]);
    }
  });

  it('nothing arrives for a closed part', () => {
    for (const s of days(30)) {
      const d = s.player.day;
      if (!partOpen(s, 'people') || firstDays(s)) expect((s.social.inbox ?? []).filter((m) => !m.kind.startsWith('tutorial')), `messages, day ${d}`).toEqual([]);
      if (!partOpen(s, 'trend')) expect(s.trend.tag, `trend, day ${d}`).toBe('');
      if (!partOpen(s, 'timing')) expect(slotsMatter(s)).toBe(false);
      if (!partOpen(s, 'requests')) { expect(s.progress.request).toBeNull(); expect(s.progress.week.ids).toEqual([]); }
      const find = townFind(s);
      if (find) expect(closedBy(s, { id: 'map', store: find.at })).toBeUndefined();
    }
  });

  it('the first trend comes the day it opens and lasts three days', () => {
    const list = days(10);
    expect(list.filter((s) => s.trend.tag).map((s) => s.player.day)).toEqual([OPENING_DAYS.trend, OPENING_DAYS.trend + 1, OPENING_DAYS.trend + 2]);
  });

  it('the board always has a goal that can be done now, and no far-off ones while near ones wait', () => {
    for (const s of days(30).slice(1)) {
      const goals = openGoals(s);
      expect(goals.length).toBe(3);
      expect(goals.some((g) => !goalClosedBy(s, g)), `day ${s.player.day}`).toBe(true);
    }
    expect(openGoals(getState()).every((g) => g.stage !== 'career')).toBe(true);
    const demo = createInitialState('demo');
    expect(openGoals(demo)).toEqual(GOALS.filter((g) => !demo.progress.goalsDone[g.id] && !g.saving).slice(0, 3));
  });

  it('with Brian\'s tips off his words can still be read', () => {
    resetGame('new', { tutorial: { tips: false, coldOpen: 'seen' } });
    expect(threads(getState()).length).toBeGreaterThan(0);
    expect(inboxOpen(getState())).toBe(true);
  });

  it('Open everything opens it all and announces nothing', () => {
    setTutorialTips(false);
    openAllParts();
    expect(PARTS.every((p) => partOpen(getState(), p.id))).toBe(true);
    expect(openedToday(getState())).toEqual([]);
    expect(nextParts(getState())).toEqual([]);
  });

  it('every part and basic is explained', () => {
    for (const t of [...PARTS, ...BASICS]) { const w = partWords(t.words); expect(w.what.length, t.id).toBeGreaterThan(20); expect(w.how.length, t.id).toBeGreaterThan(0); expect(w.what + w.how.map((h) => h.text).join(' ')).not.toMatch(/—/); }
    for (const id of Object.keys(OPENING_KEYS)) expect(PARTS.find((p) => p.id === id)!.opens, id).toBeTruthy();
  });
});
