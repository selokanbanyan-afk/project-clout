// The game-state → sound rules (audio/cues.ts). No browser needed: cuesFor only reads two states.

import { describe, expect, it } from 'vitest';
import { createInitialState } from '../game/store';
import type { GameState } from '../game/types';
import { CUE_STAGGER_MS, SFX, STAR_POP_MS, VAN_SHAKE_MS } from '../config/audioConfig';
import { cuesFor } from './cues';

const base = (): GameState => createInitialState('new');
const ids = (prev: GameState, next: GameState, calm = false) => cuesFor(prev, next, { calm }).map((c) => c.id);
const withPlayer = (s: GameState, p: Partial<GameState['player']>): GameState => ({ ...s, player: { ...s.player, ...p } });
/** Heat is the sum of the four trouble types (game/selectors.getHeat): put it all in Outrage. */
const withHeat = (s: GameState, heat: number): GameState => withPlayer(s, { trouble: { ...s.player.trouble, Outrage: heat, Legal: 0, Obsession: 0, Burnout: 0 } });

describe('cuesFor', () => {
  it('is silent when nothing changed, or the whole game was replaced (new game, loaded save)', () => {
    const s = base();
    expect(cuesFor(s, s)).toEqual([]);
    expect(ids(s, withPlayer(createInitialState('demo'), { money: 999_999 }))).toEqual([]);
  });

  it('CREATE plays the shutter; Auto-post (no mini-game) does not', () => {
    const s = base();
    const create: GameState = { ...s, flow: { phase: 'minigame', actionId: 'x', options: {} as never } };
    expect(ids(s, create)).toEqual(['shutter']);
    const job: GameState = { ...s, flow: { phase: 'minigame', actionId: 'x' } };
    expect(ids(s, job)).toEqual([]);
  });

  it('a result is a fanfare when the post went viral', () => {
    const s = base();
    const result = (reach?: string): GameState => ({ ...s, flow: { phase: 'result', result: { post: reach ? { reach } : undefined } as never } });
    expect(ids(s, result())).toEqual(['result']);
    expect(ids(s, result('popular'))).toEqual(['result']);
    expect(ids(s, result('mega'))).toEqual(['viral']);
  });

  it('a played mini-game: a ding per star as they pop, then a finish that differs for 3, 2, 1 and 0 stars', () => {
    const s = base();
    const played = (stars: number, reach?: string): GameState => ({ ...s, flow: { phase: 'result', result: { mode: 'manual', stars, post: reach ? { reach } : undefined } as never } });
    const { first, step, finish } = STAR_POP_MS;
    expect(cuesFor(s, played(3))).toEqual([
      { id: 'star1', delayMs: first }, { id: 'star2', delayMs: first + step }, { id: 'star3', delayMs: first + 2 * step },
      { id: 'stars3', delayMs: first + 2 * step + finish },
    ]);
    expect(ids(s, played(2))).toEqual(['star1', 'star2', 'stars2']);
    expect(ids(s, played(1))).toEqual(['star1', 'stars1']);
    expect(cuesFor(s, played(0))).toEqual([{ id: 'stars0', delayMs: first + finish }]);
    expect(ids(s, played(3, 'viral'))).toEqual(['star1', 'star2', 'star3', 'stars3', 'viral']);
    // Motion Off: the stars are just there, so only the finish, at once.
    expect(cuesFor(s, played(2), { calm: true })).toEqual([{ id: 'stars2', delayMs: 0 }]);
    // Automatic (no mini-game) keeps the plain result sound.
    const auto: GameState = { ...s, flow: { phase: 'result', result: { mode: 'auto' } as never } };
    expect(ids(s, auto)).toEqual(['result']);
  });

  it('event choices sound good or bad', () => {
    const s = base();
    const ev = (result?: { variant: 'good' | 'bad' | 'unique' }): GameState => ({ ...s, flow: { phase: 'event', eventId: 'e', chosen: result ? 0 : null, result: result as never } });
    expect(ids(s, ev())).toEqual(['event']);
    expect(ids(ev(), ev({ variant: 'good' }))).toEqual(['good']);
    expect(ids(ev(), ev({ variant: 'bad' }))).toEqual(['bad']);
  });

  it('moderating: right or wrong per comment', () => {
    const s = base();
    const mod = (index: number, correct: number): GameState => ({ ...s, flow: { phase: 'moderating', comments: [], index, correct } });
    expect(ids(mod(0, 0), mod(1, 1))).toEqual(['right']);
    expect(ids(mod(1, 1), mod(2, 1))).toEqual(['wrong']);
  });

  it('money outside the cards: buy or coin; inside a card, the card speaks', () => {
    const s = base();
    expect(ids(s, withPlayer(s, { money: s.player.money - 10 }))).toEqual(['buy']);
    expect(ids(s, withPlayer(s, { money: s.player.money + 10 }))).toEqual(['coin']);
    const tally: GameState = { ...s, flow: { phase: 'tally', tally: {} as never } };
    expect(ids(tally, withPlayer(tally, { money: s.player.money + 10 }))).toEqual([]);
  });

  it('heat only sounds when it climbs into a hotter band', () => {
    const s = withHeat(base(), 10);
    expect(ids(s, withHeat(s, 20))).toEqual([]);
    expect(ids(s, withHeat(s, 30))).toEqual(['heat']);
    expect(ids(withHeat(s, 30), s)).toEqual([]);
  });

  it('a Van box shakes, then reveals by rarity after the shake (shorter with motion Off), with no buy sound', () => {
    const s = base();
    const pull = { name: 'x', rarity: 'Epic' as const, tier: 't', duplicate: false, tokens: 0 };
    const next = withPlayer({ ...s, van: { ...s.van, lastPull: pull } }, { money: s.player.money - 50 });
    expect(cuesFor(s, next)).toEqual([{ id: 'boxShake' }, { id: 'revealEpic', delayMs: VAN_SHAKE_MS.full }]);
    expect(cuesFor(s, next, { calm: true })[1].delayMs).toBe(VAN_SHAKE_MS.calm);
  });

  it('a filmed unboxing finds its box on the result card: no shake there, just the result', () => {
    const s = base();
    const pull = { name: 'x', rarity: 'Rare' as const, tier: 't', duplicate: false, tokens: 0 };
    const next: GameState = { ...s, van: { ...s.van, lastPull: pull }, flow: { phase: 'result', result: {} as never } };
    expect(ids(s, next)).toEqual(['result']);
  });

  it('a toast speaks only when nothing else did; a new day plays the morning', () => {
    const s = base();
    expect(ids(s, { ...s, toast: 'Hi' })).toEqual(['toast']);
    expect(ids(s, withPlayer({ ...s, toast: 'Bought' }, { money: s.player.money - 5 }))).toEqual(['buy']);
    const next = withPlayer(s, { day: s.player.day + 1 });
    expect(ids(s, next)).toEqual(['morning']);
  });

  it('a second sound in the same moment waits a little', () => {
    const s = withHeat(base(), 0);
    const next: GameState = withHeat({ ...s, flow: { phase: 'tally', tally: {} as never } }, 90);
    expect(cuesFor(s, next)).toEqual([{ id: 'tally' }, { id: 'heat', delayMs: CUE_STAGGER_MS }]);
  });

  it('every cue the rules can return exists in the sound list', () => {
    for (const r of ['Common', 'Rare', 'Epic', 'Legendary']) expect(SFX).toHaveProperty(`reveal${r}`);
  });
});
