// The two languages (ADR-102): what a translation must never break.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANGUAGE_KEY } from './language';

/** Every tx('…', '…') in the source, read from the code itself. */
function pairs(): { where: string; en: string; id: string }[] {
  const files = import.meta.glob<string>(['../**/*.ts', '../**/*.tsx', '!../**/*.test.ts', '!../**/*.d.ts'], { query: '?raw', import: 'default', eager: true });
  const str = String.raw`'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"`;
  const call = new RegExp(String.raw`\btx\(\s*(${str})\s*,\s*(${str})\s*,?\s*\)`, 'g');
  return Object.entries(files).flatMap(([f, text]) => [...text.matchAll(call)].map((m) => ({ where: f, en: m[1].slice(1, -1), id: m[2].slice(1, -1) })));
}

/** Loads the game fresh in Indonesian. */
async function inIndonesian() {
  vi.resetModules();
  const store = new Map([[LANGUAGE_KEY, 'id']]);
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
  return { commands: await import('../game/commands'), store: await import('../game/store'), language: await import('./language') };
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe('two languages', () => {
  it('both sides have text, and keep the same {tokens} (Indonesian needs no pronoun tokens)', () => {
    const all = pairs();
    expect(all.length).toBeGreaterThan(1500);
    // {rival} may stand in for {rival.his}, so the rival's name isn't counted; their handle is.
    const tokens = (s: string) => [...new Set(s.match(/\{[a-z][\w.]*\}/gi) ?? [])].filter((t) => t !== '{rival}' && !/\.(she|her|hers|his|him)\}/i.test(t)).sort();
    for (const p of all) {
      if (/^(e?s)$/.test(p.en)) continue; // an English plural ending: Indonesian has none
      expect(p.en.trim() && p.id.trim(), `${p.where}: ${p.en}`).toBeTruthy();
      expect(tokens(p.id), `${p.where}: ${p.en}`).toEqual(tokens(p.en));
    }
  });

  it('Brian says aku and kamu, never gue or lo', () => {
    for (const p of pairs().filter((x) => x.where.endsWith('data/story/tutorial.ts'))) expect(p.id, p.id).not.toMatch(/\b(gue|gw|lo|elu|lu)\b/i);
  });

  it('shared lines follow the speaker: some say gue and lo, everyone else aku and kamu', async () => {
    await inIndonesian();
    const { captioned, spoken, voice } = await import('../game/personality');
    expect(spoken('june', 'Lo mau nggak? Gue bantuin lo.')).toBe('Kamu mau enggak? Aku bantuin kamu.');
    expect(spoken('rio', 'Gue bantuin lo.')).toBe('Gue bantuin lo.');
    expect(spoken('june', 'halo, logo')).toBe('halo, logo');
    expect(captioned('rio', 'pohonnya aja ngeliatin aku')).toBe('pohonnya aja ngeliatin gue');
    expect(captioned('june', 'pohonnya aja ngeliatin aku')).toBe('pohonnya aja ngeliatin aku');
    const { VOICES } = await import('../data/voices');
    for (const key of Object.keys(VOICES.Hype) as (keyof typeof VOICES.Hype)[]) for (const line of voice('brian', key, ['gue'])) expect(line, key).not.toMatch(/\b(gue|gw|lo|elu|lu)\b/i);
  });

  it('two weeks of the game play in Indonesian: no rule depends on the English words', async () => {
    const { commands: c, store, language } = await inIndonesian();
    expect(language.LANGUAGE).toBe('id');
    c.resetGame('new', { tutorial: { tips: false, coldOpen: 'seen' } });
    const get = store.getState;
    const settle = () => {
      for (let i = 0; i < 20; i++) {
        const f = get().flow;
        if (f.phase === 'result') c.continueAfterResult();
        else if (f.phase === 'event') { if (f.chosen === null) c.chooseEventOption(0); else c.continueAfterEvent(); }
        else if (f.phase === 'celebration' || f.phase === 'milestone' || f.phase === 'chapter') c.continueAfterCelebration();
        else break;
      }
    };
    for (let d = 0; d < 14; d++) {
      const day = get().player.day;
      c.startAction('photo', 'auto'); settle();
      c.startAction('convenience-store', 'auto'); settle();
      c.goToSleep(); settle();
      if (get().flow.phase === 'moderation') { c.moderateAutomatically(); settle(); }
      if (get().flow.phase === 'tally') c.startNextDay();
      settle();
      expect(get().player.day, `day ${day} ends`).toBe(day + 1);
    }
    const mine = get().flaunt.feed.filter((p) => p.author === 'player');
    expect(mine.length).toBeGreaterThan(3);
    expect(mine.every((p) => p.shot || p.kind !== 'photo')).toBe(true);
  }, 30_000);
});
