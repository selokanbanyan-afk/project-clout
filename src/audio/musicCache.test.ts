import { describe, expect, it } from 'vitest';
import { keepDecoded, touchRecent } from './musicCache';

describe('music cache', () => {
  it('keeps the current and the next track, the sting, and whatever is still playing', () => {
    let recent = touchRecent([], 'title');
    recent = touchRecent(recent, 'studio-day'); // primed by the game loader
    expect([...keepDecoded(recent, ['title'])].sort()).toEqual(['celebration', 'studio-day', 'title']);
    recent = touchRecent(recent, 'town');
    // The title is dropped; the Studio track fading out under the town stays until its fade ends.
    expect(keepDecoded(recent, ['town', 'studio-day']).has('title')).toBe(false);
    expect(keepDecoded(recent, ['town']).size).toBe(3);
  });

  it('the sting never pushes a track out', () => {
    const recent = touchRecent(touchRecent(['title'], 'studio-day'), 'celebration');
    expect(recent.slice(0, 2)).toEqual(['studio-day', 'title']);
  });

  it('going back to a track moves it to the front, with no repeats', () => {
    const recent = touchRecent(touchRecent(touchRecent([], 'studio-day'), 'town'), 'studio-day');
    expect(recent).toEqual(['studio-day', 'town']);
  });
});
