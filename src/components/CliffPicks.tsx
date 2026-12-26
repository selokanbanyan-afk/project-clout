// ─────────────────────────────────────────────────────────────
// WHAT THE NEXT PART IS ABOUT (ADR-089, redone in ADR-098): after a part of
// a series the player picks one of two ideas for the next one. Each says what
// it needs (a place, a time, a caption, a friend) and how much further the
// next part reaches, so the pick can be planned. Shown on the result of the
// post, and on the series card if it was left open. Words: data/series.ts.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../app/useGameState';
import { chooseCliff, cliffChoices, needWords } from '../game/series';
import type { SeriesNeed } from '../data/series';
import { Icon, type IconName } from './Icon';
import './CliffPicks.css';
import { tx } from '../text/language';

const NEED_ICON = (n: SeriesNeed): IconName => (n.place ? 'pin' : n.slot ? 'slot' : n.friend ? 'duo' : 'vibe');

export function CliffPicks() {
  const choices = cliffChoices(useGameState());
  if (!choices) return null;
  const { part, reach } = choices[0];
  return (
    <div className="cliff" role="group" aria-label={tx(`What happens in part ${part}?`, `Apa yang terjadi di bagian ${part}?`)}>
      <strong>{tx(`What happens in part ${part}?`, `Apa yang terjadi di bagian ${part}?`)}</strong>
      <span className="cliff__why">{tx('Pick one. You film it later as your next part, and it reaches', 'Pilih satu. Nanti kamu rekam jadi bagian berikutnya, dan jangkauannya')} <b>{Math.round((reach - 1) * 100)}% {tx('more', 'lebih banyak')}</b> {tx('new people', 'orang baru')}.</span>
      <div className="cliff__picks">
        {choices.map((c, i) => (
          <button key={c.text} type="button" className="cliff__pick" onClick={() => chooseCliff(i)}>
            <b>{c.text}</b>
            <span className="cliff__need"><Icon name={NEED_ICON(c.need)} size={16} />{needWords(c.need)}</span>
            {c.lock && <span className="cliff__need is-warn"><Icon name="lock" size={16} />{c.lock}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
