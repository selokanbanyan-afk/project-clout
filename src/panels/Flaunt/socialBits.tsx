// ─────────────────────────────────────────────────────────────
// BOND BAR (M11 S2): how close you are to someone, drawn with the
// Social v1 package's classes (social.css, scoped under .sx).
// Rows, buttons and the follow button are in Rows.tsx.
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { BOND_LEVELS } from '../../config/socialConfig';

const TICKS: number[] = BOND_LEVELS.slice(0, -1).map((l) => l.min);

/** The bond bar: −100 … +100 with zero always visible; ticks at the level lines (S-D1). */
export function BondBar({ score }: { score: number }) {
  const v = Math.max(-100, Math.min(100, score));
  return (
    <>
      <div className="bond-bar" style={{ ['--v' as string]: v }} role="meter" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={v} aria-label={tx('Bond', 'Kedekatan')}>
        {TICKS.map((t) => <i key={t} className="bond-bar__tick" style={{ left: `${(t + 100) / 2}%` }} />)}
        {v !== 0 && <i className={`bond-bar__fill bond-bar__fill--${v > 0 ? 'pos' : 'neg'}`} />}
        <i className="bond-bar__zero" />
        <i className="bond-bar__knob" />
      </div>
      <div className="bond-scale"><span>−100</span><span>0</span><span>+100</span></div>
    </>
  );
}

/** The chip style for a level: positive, negative or Stranger. */
export function bondTone(score: number): 'pos' | 'neg' | 'zero' {
  return score >= 5 ? 'pos' : score <= -5 ? 'neg' : 'zero';
}
