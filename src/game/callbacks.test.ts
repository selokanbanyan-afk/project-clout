// v0.9 (ADR-078): past choices come back, the Flaunties fill Days 12 to 20, and the audit's bug fixes hold.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CALLBACKS, callbackFor } from '../data/callbacks';
import { dutyKind } from '../data/comments';
import { EVENTS, findEvent } from '../data/events';
import { castOf } from '../data/eventStaging';
import { VOTES_TO_WIN } from '../data/flaunties';
import { toolsInAddress } from '../app/devTools';
import { applyEventChoice, cancelMiniGame, celebrateTierUp, continueAfterEvent, continueAfterResult, continueAfterCelebration, goToSleep, loseAsset, moderateAutomatically, morningOf, startAction } from './commands';
import { bookCallbacks, scheduledFor } from './events';
import { specialOutcome } from './specials';
import { buyClothing } from './shopping';
import { choiceHints } from './selectors';
import { DEFAULT_OPTIONS } from './commands';
import { castText } from './social';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const at = (day: number, change: (s: GameState) => GameState = (s) => s): GameState => {
  const s = createInitialState('new');
  const player = { ...s.player, day, fans: 900, haters: 50, money: 500 };
  return change({ ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], booked: [], flags: [] });
};
const choose = (s: GameState, eventId: string, index: number, rng = () => 0) => applyEventChoice({ ...s, flow: { phase: 'event', eventId, chosen: null } }, index, rng);

afterEach(() => vi.restoreAllMocks());

describe('past choices come back', () => {
  it('every callback starts from a flag some choice leaves, and names a real card that says why it is here', () => {
    const flags = new Set(EVENTS.flatMap((e) => e.choices.flatMap((c) => [c.flag, c.rolled?.bad.flag, c.rolled?.unique?.flag])));
    for (const c of CALLBACKS) {
      expect(flags.has(c.flag), c.flag).toBe(true);
      expect(findEvent(c.event)?.because, c.event).toBeTruthy();
      expect(c.days, c.event).toBeGreaterThan(0);
    }
  });

  it('a choice books its card once, on its day; an older save catches up in the morning', () => {
    const s = choose(at(30), 'pigeon-supermodel', 0, () => 0.999);
    expect(s.flags).toContain('mascot:pigeon');
    expect(s.booked).toEqual([{ id: 'pigeon-returns', day: 30 + callbackFor('mascot:pigeon')!.days }]);
    expect(bookCallbacks(s).booked).toHaveLength(1);
    expect(bookCallbacks({ ...s, booked: [], memory: { ...s.memory, seen: { 'pigeon-returns': 33 } } }).booked).toEqual([]);
    expect(morningOf(at(30, (x) => ({ ...x, flags: ['loan:shark'] })), 31).booked.map((b) => b.id)).toEqual(['shark-collects']);
  });

  it('the story\'s own flags count too, and the choice shows that something follows', () => {
    const s = at(4, (x) => ({ ...x, story: { ...x.story, flags: ['saidNo'] } }));
    expect(bookCallbacks(s).booked.map((b) => b.id)).toEqual(['receipt-customer-back']);
    expect(choiceHints(findEvent('yacht-receipt')!.choices[0])).toContain('↻');
  });
});

describe('Days 12 to 20: the Flaunties', () => {
  it('something is planned every day, for every niche', () => {
    for (const niche of ['Fashion', 'Comedy', 'Gaming', 'Travel', 'Sport']) for (let day = 12; day <= 20; day++) {
      const s = at(day, (x) => ({ ...x, player: { ...x.player, niche }, flags: day > 12 ? ['flaunties:in'] : [] }));
      expect(scheduledFor(s, day), `${niche} day ${day}`).toHaveLength(1);
    }
  });

  it('the votes you won decide the ceremony; a save that missed the nomination skips it', () => {
    const night = (flags: string[]) => scheduledFor(at(19, (x) => ({ ...x, flags })), 19);
    const votes = ['vote:a', 'vote:b', 'vote:c', 'vote:d', 'vote:e'];
    expect(night(['flaunties:in', ...votes.slice(0, VOTES_TO_WIN)])).toEqual(['flaunties-won']);
    expect(night(['flaunties:in', ...votes.slice(0, VOTES_TO_WIN - 1)])).toEqual(['flaunties-lost']);
    expect(night(['flaunties:in', ...votes, 'flaunties:bought'])).toEqual(['flaunties-bought']);
    expect(night([])).toEqual([]);
    expect(scheduledFor(at(19), 112 + 19)).toEqual([]);
  });
});

describe('audit fixes', () => {
  it('the tally counts everything: goals, events, shopping', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    updateState(() => choose(at(9), 'street-permit', 0));
    continueAfterEvent();
    buyClothing('striped-tee');
    startAction('convenience-store', 'auto');
    for (let i = 0; i < 20 && getState().flow.phase !== 'tally'; i++) {
      const f = getState().flow;
      if (f.phase === 'result') continueAfterResult();
      else if (f.phase === 'celebration' || f.phase === 'milestone') continueAfterCelebration();
      else if (f.phase === 'event') { if (f.chosen === null) updateState((s) => applyEventChoice(s, 0)); else continueAfterEvent(); }
      else if (f.phase === 'moderation') moderateAutomatically();
      else goToSleep();
    }
    const f = getState().flow;
    if (f.phase !== 'tally') throw new Error(f.phase);
    expect(f.tally.moneyStart).toBe(500);
    expect(f.tally.moneyEnd).toBe(getState().player.money);
    expect(f.tally.eventMoney).toBeLessThanOrEqual(-30);
  });

  it('celebrates a tier only on the way up, and only the first time; an event\'s fans count', () => {
    const before = at(30);
    const fans = (s: GameState, n: number) => ({ ...s, player: { ...s.player, fans: n } });
    const up = celebrateTierUp(fans(before, 1_200), before);
    expect(up.pendingCelebration).toBe('Micro');
    expect(celebrateTierUp(before, fans(before, 1_200)).pendingCelebration).toBe(null);
    const fell = { ...fans(up, 900), pendingCelebration: null };
    expect(celebrateTierUp(fans(fell, 1_200), fell).pendingCelebration).toBe(null);
    updateState(() => choose(fans(before, 940), 'editor-calls', 0));
    expect(getState().pendingCelebration).toBe('Micro');
    continueAfterEvent();
    expect(getState().flow).toEqual({ phase: 'celebration', tier: 'Micro' });
  });

  it('a pet that runs away can be found again; Gerald\'s landmark can be sneaked into', () => {
    const pet = { species: 'cat', coat: 'tabby', accessories: [] };
    let s = at(40, (x) => ({ ...x, owned: { ...x.owned, pets: [pet] }, player: { ...x.player, debt: { ...x.player.debt, assetTurn: 2 } } }));
    s = loseAsset(s);
    expect(s.owned.pets).toEqual([]);
    expect(s.specials).toContain('find-pet');
    expect(specialOutcome({ ...s, specials: [] }, 'find-pet', 0, DEFAULT_OPTIONS)!.state.specials).toEqual(['find-pet']);
    const found = specialOutcome({ ...s, specials: [] }, 'find-pet', 1, DEFAULT_OPTIONS)!.state;
    expect(found.owned.pets).toEqual([pet]);
    expect(found.owned.lostPet).toBeUndefined();
    expect(choose(at(40), 'landmark-fine', 2).specials).toContain('sneak-landmark');
  });

  it('backing out of a mini-game spends nothing', () => {
    updateState(() => at(9));
    startAction('photo', 'manual');
    cancelMiniGame();
    expect(getState().flow.phase).toBe('idle');
    expect(getState().day.slotIndex).toBe(0);
  });

  it('small ones: the player\'s handle in a card, a clipboard is not a clip, comment kinds, the tools switch', () => {
    const s = at(9);
    expect(castText(s, findEvent('store-fan-shoplifter')!.story)).toContain(s.player.handle);
    for (const e of EVENTS) expect(`${e.title}${e.story}${JSON.stringify(e.choices)}`, e.id).not.toContain('@handle');
    expect(castOf(findEvent('street-permit')!).kind).toBe('person');
    expect(dutyKind({ kind: 'hater', text: 'who asked' })).toBe('troll');
    expect(dutyKind({ kind: 'hater', text: 'pink AGAIN? be so fr' })).toBe('critic');
    expect(dutyKind({ kind: 'fan', text: 'WHERE is the skirt from i need it yesterday' })).toBe('ask');
    expect([toolsInAddress('?tools=1'), toolsInAddress('?tools=0'), toolsInAddress('')]).toEqual([true, false, null]);
  });
});
