import { describe, expect, it } from 'vitest';
import { createInitialState } from '../game/store';
import { NIGHT_INDEX } from '../game/selectors';
import type { GameState } from '../game/types';
import { musicFor } from './musicContext';

const s = createInitialState('new');
const at = (slotIndex: number, flow: GameState['flow'] = { phase: 'idle' }): GameState => ({ ...s, day: { ...s.day, slotIndex }, flow });

describe('musicFor', () => {
  it('front screens: the title theme, silence for the story', () => {
    expect(musicFor('title', null, s).track).toBe('title');
    expect(musicFor('coldOpen', null, s)).toEqual({ track: 'title', duck: true });
    expect(musicFor('bridge', null, s)).toEqual({ track: 'title', duck: true });
    expect(musicFor(null, 'creator', s).track).toBe('title');
  });

  it('loaders: silent before the first tap, the title carries on quietly while the game loads', () => {
    expect(musicFor('boot', null, s).track).toBeNull();
    expect(musicFor('loading', null, s)).toEqual({ track: 'title', duck: true });
  });

  it('the Studio by day and night; panels keep the Studio music', () => {
    expect(musicFor(null, null, at(0)).track).toBe('studio-day');
    expect(musicFor(null, 'flaunt', at(2)).track).toBe('studio-day');
    expect(musicFor(null, null, at(NIGHT_INDEX)).track).toBe('studio-night');
  });

  it('the town by day; at night the Map keeps the night music', () => {
    expect(musicFor(null, 'map', at(1)).track).toBe('town');
    expect(musicFor(null, 'map', at(NIGHT_INDEX)).track).toBe('studio-night');
  });

  it('events have their own track; mini-games and the tally lower the music', () => {
    expect(musicFor(null, 'map', at(1, { phase: 'event', eventId: 'e', chosen: null }))).toEqual({ track: 'event', duck: false });
    expect(musicFor(null, null, at(1, { phase: 'minigame', actionId: 'x' }))).toEqual({ track: 'studio-day', duck: true });
    expect(musicFor(null, null, at(NIGHT_INDEX, { phase: 'tally', tally: {} as never }))).toEqual({ track: 'studio-night', duck: true });
  });
});
