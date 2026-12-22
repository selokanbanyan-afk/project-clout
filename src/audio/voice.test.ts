// Brian's pixel voice (audio/engine.voiceBlips): which letters blip, when, and at what pitch.

import { describe, expect, it } from 'vitest';
import { VOICES } from '../config/audioConfig';
import { voiceBlips } from './engine';

const brian = VOICES.brian;

describe('voiceBlips', () => {
  it('blips every few letters, timed to the letter that appears', () => {
    const blips = voiceBlips('abcdefg', brian, 50);
    expect(blips.map((b) => b.at)).toEqual([0, 3 / 50, 6 / 50]);
  });

  it('spaces and punctuation are silent and do not count', () => {
    // "Hi, you!": letters H i y o u → blips on the 1st (H) and 4th (o) letters.
    const blips = voiceBlips('Hi, you!', brian, 10);
    expect(blips.map((b) => b.at)).toEqual([0, 5 / 10]);
  });

  it('the same line always sounds the same, and stays inside the voice', () => {
    const a = voiceBlips('Welcome to the studio', brian, 55);
    expect(voiceBlips('Welcome to the studio', brian, 55)).toEqual(a);
    const low = brian.f, high = brian.f * 2 ** (Math.max(...brian.steps) / 12);
    for (const b of a) expect(b.f).toBeGreaterThanOrEqual(low), expect(b.f).toBeLessThanOrEqual(high + 1e-9);
  });

  it('says nothing for an empty or silent line', () => {
    expect(voiceBlips('', brian, 55)).toEqual([]);
    expect(voiceBlips('… !?', brian, 55)).toEqual([]);
  });
});
