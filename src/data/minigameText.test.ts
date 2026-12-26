// The mini-game package's words (ADR-095): every swap still fits the package's files,
// and the files still parse with either language in them.

import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../text/language';
import { PACKAGE_GAMES } from './minigames';
import { PACKAGE_TEXT, applySwap } from './minigameText';

const sources = import.meta.glob<string>('/public/minigames/src/*.js', { query: '?raw', import: 'default', eager: true });
const source = (file: string) => sources[`/public/minigames/src/${file}.js`] ?? '';

describe('v0.8 · the words of the mini-game package', () => {
  it('covers every package game', () => {
    for (const g of Object.values(PACKAGE_GAMES)) if (!g!.own) expect(PACKAGE_TEXT[g!.file]?.length, g!.file).toBeGreaterThan(0);
  });

  for (const { id: language } of LANGUAGES) {
    it(`finds every text exactly once, and the games still parse (${language})`, () => {
      for (const [file, swaps] of Object.entries(PACKAGE_TEXT)) {
        let text = source(file);
        expect(text, file).not.toBe('');
        for (const swap of swaps) {
          // Against the original file, and against the file as it is by then (no swap may hide another).
          expect(applySwap(source(file), swap, language), `${file}: ${swap.from}`).not.toBeNull();
          const next = applySwap(text, swap, language);
          expect(next, `${file}, after the others: ${swap.from}`).not.toBeNull();
          text = next!;
        }
        expect(() => new Function(text), file).not.toThrow();
      }
    });
  }
});
