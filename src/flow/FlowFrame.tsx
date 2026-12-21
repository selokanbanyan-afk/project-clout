// ─────────────────────────────────────────────────────────────
// FLOW FRAME: the container for day-flow screens (results,
// events, mini-games, the tally). It covers the whole screen
// with a dim layer, so the player must deal with it before
// doing anything else; there's no close button on purpose.
// ─────────────────────────────────────────────────────────────

import { useRef, type ReactNode } from 'react';
import { useScrollTopOn } from '../utils/scrollTop';
import './FlowFrame.css';

type FlowFrameProps = {
  /** Small tag above the title, e.g. "Result" or "Chance event". */
  kicker: string;
  title: string;
  size?: 'card' | 'large' | 'wide';
  /** Shown large at the right of the title bar, e.g. a mini-game's stars. */
  badge?: ReactNode;
  children: ReactNode;
};

export function FlowFrame({ kicker, title, size = 'card', badge, children }: FlowFrameProps) {
  // A new screen (a new title) starts at the top, even when the same card shape is reused.
  const card = useRef<HTMLElement>(null);
  useScrollTopOn(card, `${kicker}|${title}`);
  // E flow card (styles/e2.css): a scrim, then a window with the pink-to-aqua dialog bar.
  return (
    <>
      <div className="scrim" />
      <section ref={card} className={`flow win flow--${size}`} role="dialog" aria-label={title}>
        <header className={`wh dlg ${badge ? 'wh--badge' : ''}`}>
          <span className="tag">{kicker}</span>
          <h2>{title}</h2>
          {badge && <div className="wh__badge">{badge}</div>}
        </header>
        <div className="wb flow__body">{children}</div>
      </section>
    </>
  );
}
