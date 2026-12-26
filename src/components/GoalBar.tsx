// ─────────────────────────────────────────────────────────────
// GOAL BAR (v0.9, ADR-103): how far something is, big enough to read.
// Up to five steps are separate blocks (0 of 3 shows three empty ones);
// more than that is one bar. A goal of one step has no bar until it is done.
// Say the number beside it.
// ─────────────────────────────────────────────────────────────

import './GoalBar.css';

const STEPS_MAX = 5;

export function GoalBar({ value, target, done = false }: { value: number; target: number; done?: boolean }) {
  const v = done ? target : Math.max(0, Math.min(target, value));
  // One step is done or not: an empty bar would only look broken.
  if (target <= 1 && !done) return null;
  if (target <= STEPS_MAX) {
    return <span className={`goal-bar goal-bar--steps ${done ? 'is-done' : ''}`} aria-hidden="true">{Array.from({ length: target }, (_, i) => <i key={i} className={i < v ? 'is-on' : ''} />)}</span>;
  }
  return <span className={`goal-bar ${done ? 'is-done' : ''}`} aria-hidden="true"><i className="is-on" style={{ width: `${(v / target) * 100}%` }} /></span>;
}
