// ─────────────────────────────────────────────────────────────
// FLOW FRAME: the container for day-flow screens (results,
// events, mini-games, the tally). It covers the whole screen
// with a dim layer, so the player must deal with it before
// doing anything else; there's no close button on purpose.
// ─────────────────────────────────────────────────────────────

import type { ReactNode } from 'react';
import './FlowFrame.css';

type FlowFrameProps = {
  /** Small tag above the title, e.g. "Result" or "Chance event". */
  kicker: string;
  title: string;
  size?: 'card' | 'large';
  children: ReactNode;
};

export function FlowFrame({ kicker, title, size = 'card', children }: FlowFrameProps) {
  return (
    <div className="flow__scrim">
      <section className={`flow flow--${size}`} role="dialog" aria-label={title}>
        <header className="flow__header">
          <span className="flow__kicker">{kicker}</span>
          <h2>{title}</h2>
        </header>
        <div className="flow__body">{children}</div>
      </section>
    </div>
  );
}
