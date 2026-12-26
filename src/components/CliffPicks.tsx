// ─────────────────────────────────────────────────────────────
// CLIFFHANGER (ADR-089): how this part of a series ends. Two buttons;
// the pick decides what the next part needs (data/series.ts). Shown on
// the result of the post, and on the series card if it was left open.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../app/useGameState';
import { chooseCliff, cliffsOpen } from '../game/series';
import './CliffPicks.css';

export function CliffPicks() {
  const cliffs = cliffsOpen(useGameState());
  if (!cliffs) return null;
  return (
    <div className="cliff" role="group" aria-label="How this part ends">
      <strong>To be continued…</strong>
      <div className="cliff__picks">
        {cliffs.map((text, i) => <button key={text} type="button" className="cliff__pick" onClick={() => chooseCliff(i)}>{text}</button>)}
      </div>
    </div>
  );
}
