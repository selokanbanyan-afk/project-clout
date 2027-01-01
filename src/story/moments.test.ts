// Tier and milestone cutscenes: one for every tier and milestone. The pictures tell the story, so what
// is checked is their timing, a sentence for screen readers, and that every word left is really used.
import { describe, expect, it, vi } from 'vitest';
import { FOLLOWER_TIERS } from '../config/gameConfig';
import { MILESTONES } from '../data/goals';
import { CHAPTERS } from '../data/story/chapters';
import * as words from '../data/story/moments';
import { createInitialState } from '../game/store';
import { MILESTONE_MOMENTS, TIER_MOMENTS, chapterMoment, closingMoment, milestoneMoment, mispronounced, tierMoment } from './moments';

// The tests run without a browser: a canvas that accepts everything and draws nothing.
const ctx: object = new Proxy({}, { get: (_t, k) => (k === 'canvas' ? {} : () => ctx), set: () => true });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('ImageData', class { data: Uint8ClampedArray; constructor(a: number | Uint8ClampedArray, public width: number, h = 0) { this.data = typeof a === 'number' ? new Uint8ClampedArray(a * width * 4) : a; void h; } });

const state = createInitialState('demo');
const all = [
  ...FOLLOWER_TIERS.filter((t) => t.minFollowers > 0).map((t) => [t.name, tierMoment(state, t.name)] as const),
  ...MILESTONES.map((m) => [String(m.at), milestoneMoment(state, m.at)] as const),
];
const chapters = CHAPTERS.map((c) => closingMoment(state, c.id)!);

describe('Tier and milestone cutscenes', () => {
  it('every tier and milestone has one, and none is left over', () => {
    expect(all.filter(([, m]) => !m).map(([id]) => id)).toEqual([]);
    expect(Object.keys(TIER_MOMENTS).length + Object.keys(MILESTONE_MOMENTS).length).toBe(all.length);
  });

  it('has a sentence for screen readers, all names filled in', () => {
    for (const [id, m] of all) { expect(m!.about.length, id).toBeGreaterThan(20); expect(m!.about, id).not.toMatch(/[{}]/); }
  });

  it('uses every word it is given', () => {
    const scenes = Object.values(import.meta.glob('./cinema/moments/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>).join('\n');
    const keys = Object.values(words).filter((w) => typeof w === 'object').flatMap((w) => Object.values(w as Record<string, words.MomentWords>)).flatMap((m) => Object.keys(m.say ?? {}));
    expect(keys.filter((k) => !new RegExp(`say\\.${k}\\b`).test(scenes))).toEqual([]);
  });

  it('has no dialogue: a speech bubble holds a picture or a number, never words', () => {
    for (const [name, code] of Object.entries(import.meta.glob('./cinema/moments/{small,middle,big}.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>)) {
      const spoken = [...code.matchAll(/until: [^,]+, by: [^}]*?text: ([^,}]+)/g)].map((m) => m[1].trim()).filter((t) => !/^'[\d,.]+'$/.test(t));
      expect(spoken, name).toEqual([]);
    }
  });

  it('leaves time to take in each part before the next one', () => {
    for (const [id, m] of all) m!.beats.forEach((at, i) => {
      const until = m!.beats[i + 1] ?? m!.tl.end!;
      expect(until - at, `${id}, part ${i + 1}`).toBeGreaterThanOrEqual(2000);
    });
  });

  it('is over in under 20 seconds', () => {
    for (const [id, m] of all) expect(m!.tl.end!, id).toBeLessThan(20_000);
  });

  it('says a handle wrong in three different ways', () => {
    const wrong = mispronounced('milo');
    expect(new Set([...wrong, 'milo']).size).toBe(4);
  });

  it('keeps the camera of every Chapter\'s card inside its set, so no empty edge shows (upright, 16:9 and a wide phone on its side)', () => {
    const AIM = 0.4; // Stage.aim
    for (const { tl } of [chapterMoment(state), ...chapters]) for (const [vw, vh] of [[125, 270], [480, 270], [600, 270]]) for (const shot of tl.shots) for (const cam of [shot.from, shot.to]) {
      const { w, h } = shot.set ?? tl.set;
      const x = vw < vh * 1.1 ? shot.focus as number : cam.x;
      expect(x - vw / 2).toBeGreaterThanOrEqual(0); expect(x + vw / 2).toBeLessThanOrEqual(w);
      expect(cam.y - vh * AIM).toBeGreaterThanOrEqual(0); expect(cam.y + vh * (1 - AIM)).toBeLessThanOrEqual(h);
    }
  });

  it('runs from start to end without an error, on a wide screen and on a phone', () => {
    for (const [vw, vh] of [[480, 270], [107, 232]]) for (const [id, m] of [...all, ['chapter 1', chapterMoment(state)] as const, ...chapters.map((m, i) => [`chapter ${i + 2}`, m] as const)]) {
      const { tl } = m!;
      let next = 0, S = 0;
      tl.reset?.();
      for (let T = 0; T < tl.end! + 1500; T += 100) {
        S += 0.1;
        const events = tl.events ?? [];
        while (next < events.length && events[next].at <= T) events[next++].run();
        tl.step?.(0.1, S, T);
        if (T % 1200) continue; // the events all run; one frame in twelve is drawn
        const shot = [...tl.shots].reverse().find((x) => x.at <= T)!, set = shot.set ?? tl.set;
        const env = { S, T, shot, ox: 0, oy: 0, vw, vh, dt: 0.1 } as never;
        try {
          for (const l of set.layers) l.draw?.(ctx as never, env);
          shot.overlay?.(ctx as never, vw, vh, env);
          tl.hud?.(ctx as never, env);
        } catch (e) { throw new Error(`${id} at ${T} ms (${shot.id}): ${(e as Error).message}`); }
      }
    }
  }, 20_000);
});
