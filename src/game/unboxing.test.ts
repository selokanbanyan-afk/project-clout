// v0.9 (ADR-079): boxes go to storage, any of them can be filmed, and locked actions stay with a reason.
import { describe, expect, it, vi } from 'vitest';
import { CONTENT, JOBS } from '../data/actions';
import { cancelMiniGame, DEFAULT_OPTIONS, startAction } from './commands';
import { deserialize, serialize } from './save';
import { actionBlockedReason, contentLock } from './selectors';
import { boxToFilm, keptBoxes } from './shopping';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const game = (boxes: Record<string, number> = {}): GameState => {
  const s = createInitialState('new');
  const player = { ...s.player, day: 9, niche: 'Fashion', fans: 2_000, money: 500 };
  return { ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], van: { ...s.van, boxes } };
};
const unboxing = CONTENT.find((c) => c.id === 'unboxing')!;

describe('unboxing', () => {
  it('is locked without a box and open with one; the rules refuse it too', () => {
    expect(contentLock(game(), unboxing)?.fix).toBe('van');
    expect(contentLock(game({ trunk: 0 }), unboxing)).not.toBeNull();
    expect(contentLock(game({ trunk: 1 }), unboxing)).toBeNull();
    updateState(() => game());
    startAction('unboxing', 'auto');
    expect(getState().day.slotIndex).toBe(0);
  });

  it('opens the box picked, or the cheapest, and takes it out of storage once', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const s = game({ trunk: 2, glovebox: 1 });
    expect(keptBoxes(s)).toEqual(['glovebox', 'trunk']);
    expect(boxToFilm(s, 'velvet-case')).toBe('glovebox');
    updateState(() => s);
    startAction('unboxing', 'auto', { ...DEFAULT_OPTIONS, boxId: 'trunk' });
    expect(getState().van.boxes).toEqual({ trunk: 1, glovebox: 1 });
    expect(getState().van.lastPull?.tier).toBe('Trunk');
    updateState(() => s);
    startAction('unboxing', 'auto');
    expect(getState().van.boxes).toEqual({ trunk: 2, glovebox: 0 });
    vi.restoreAllMocks();
  });

  it('backing out keeps the box', () => {
    updateState(() => game({ trunk: 1 }));
    startAction('unboxing', 'manual', { ...DEFAULT_OPTIONS, boxId: 'trunk' });
    expect(getState().flow.phase).toBe('minigame');
    cancelMiniGame();
    expect(getState().van.boxes.trunk).toBe(1);
  });

  it('a box set aside in an older save goes back to storage (v18)', () => {
    const file = JSON.parse(serialize(game({ trunk: 1 })));
    file.v = 17; file.state.van.toFilm = 'trunk';
    const back = deserialize(JSON.stringify(file))!;
    expect(back.van.boxes.trunk).toBe(2);
    expect('toFilm' in back.van).toBe(false);
  });
});

describe('locked actions', () => {
  it('every one says why', () => {
    const s = game();
    const why = (id: string) => contentLock(s, CONTENT.find((c) => c.id === id)!)?.why;
    expect(why('photo')).toBeUndefined();
    expect(why('livestream')).toContain('Rising');
    expect(why('prank-video')).toBe('Comedy niche only');
    expect(why('gifted')).toBeTruthy();
    for (const j of JOBS.filter((x) => x.niche && x.niche !== 'Fashion')) expect(actionBlockedReason(s, j.id), j.id).toContain('niche only');
    const big = { ...s, player: { ...s.player, fans: 200_000 } };
    expect(contentLock(big, CONTENT.find((c) => c.id === 'collab')!)?.fix).toBe('creators');
    expect(contentLock(big, CONTENT.find((c) => c.id === 'brand-deal')!)?.fix).toBe('offers');
  });
});
