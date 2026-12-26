// Cutscene sound sheets (story/cinema/sound.ts, engine.soundsOf).

import { describe, expect, it } from 'vitest';
import { SFX } from '../../config/audioConfig';
import { soundsOf, type Timeline } from './engine';
import { beat, every } from './sound';
// The cards' source as text (Vite's ?raw): they draw on canvases, which tests don't have.
import cardsSrc from './cards.ts?raw';
import card4Src from './card4.ts?raw';

const tl = (over: Partial<Timeline>): Timeline => ({ set: {} as never, shots: [], events: [], step: () => {}, still: 0, reset: () => {}, ...over });

describe('cutscene sounds', () => {
  it('every() repeats up to, not including, the end', () => {
    expect(every('step', 0, 1000, 400).map((s) => s.at)).toEqual([0, 400, 800]);
  });

  it('the beat has hats between the kicks; from the sea, only far kicks', () => {
    const b = beat(0, 1000);
    expect(b.filter((s) => s.cue === 'kick').length).toBe(3);
    expect(b.filter((s) => s.cue === 'hat').length).toBe(2);
    expect(beat(0, 1000, true).every((s) => s.cue === 'kickFar')).toBe(true);
  });

  it('flash cuts and shaking shots sound on their own, in time order, unless the sheet covers them', () => {
    const shots = [{ at: 0, dur: 100 }, { at: 500, dur: 100, cut: 'flash' }, { at: 900, dur: 100, shake: 3 }] as never;
    expect(soundsOf(tl({ shots, sfx: [{ at: 700, cue: 'tap' }] }))).toEqual([{ at: 500, cue: 'cutFlash' }, { at: 700, cue: 'tap' }, { at: 900, cue: 'thump' }]);
    expect(soundsOf(tl({ shots, autoSfx: false }))).toEqual([]);
  });

  it('every cutscene sound is a real cue (read from the cards as text, so a renamed cue is caught here too)', () => {
    const files = cardsSrc + '\n' + card4Src;
    const named = [...files.matchAll(/(?:at\(\s*[^,]+,\s*|every\()'([a-zA-Z0-9]+)'/g)].map((m) => m[1]);
    expect(named.length).toBeGreaterThan(20);
    for (const id of named) expect(SFX[id as keyof typeof SFX], id).toBeDefined();
  });
});
