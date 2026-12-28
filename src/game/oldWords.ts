// ─────────────────────────────────────────────────────────────
// OLD WORDS IN A SAVE (ADR-105): posts and comments are saved as text,
// so a name that changed later stays in them. `freshWords` puts today's
// names in when a save is loaded (save.ts deserialize): the player's
// nickname, once "Yacht Girl / Guy / Kid" by body, and renamed trends.
// ─────────────────────────────────────────────────────────────

import { YACHT_NAME } from '../data/story/tutorial';
import { trendName } from '../data/trends';
import type { GameState } from './types';

const OLD_YACHT = /Yacht (Guy|Girl|Kid)|(Cowok|Cewek|Bocah) Yacht/g;
const words = (text: string): string => text.replace(OLD_YACHT, YACHT_NAME);
const tag = (t: string): string => (t.startsWith('#') ? `#${trendName(t)}` : trendName(t));

export function freshWords(state: GameState): GameState {
  const { trend, flaunt } = state;
  return {
    ...state,
    trend: { ...trend, tag: tag(trend.tag ?? ''), ...(trend.next ? { next: tag(trend.next) } : {}), ...(trend.last ? { last: tag(trend.last) } : {}) },
    flaunt: {
      ...flaunt,
      feed: (flaunt.feed ?? []).map((p) => ({ ...p, caption: words(p.caption ?? ''), ...(p.trendTag ? { trendTag: tag(p.trendTag) } : {}), comments: (p.comments ?? []).map((c) => ({ ...c, text: words(c.text) })) })),
    },
  };
}
