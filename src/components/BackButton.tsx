// ─────────────────────────────────────────────────────────────
// BACK BUTTON (v0.9): the one Back in the game. A chevron and where
// it goes ("‹ Action", "‹ Map", "‹ Team"), always top-left.
//   <BackButton to="Team" onBack={() => setRecruiting(null)} />
// `bar` is the window title bar's size (PanelFrame); otherwise it is
// the 44 px page button Flaunt uses.
//
// useBackKey: Escape goes the same way as the Back on screen. Panels
// with a sub-view (Team recruiting, the composer's step 2, a job, a
// shop) call it while the sub-view is open. It listens on document,
// so windows in front (Modal, popovers and the Menu listen on window)
// get Escape first: Modal > popover/Menu > sub-view Back > panel.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { tx } from '../text/language';

type BackButtonProps = { to: string; onBack: () => void; bar?: boolean; className?: string };

export function BackButton({ to, onBack, bar, className = '' }: BackButtonProps) {
  return (
    <button type="button" className={`back-btn ${bar ? 'back-btn--bar' : ''} ${className}`} onClick={onBack} aria-label={tx(`Back to ${to}`, `Kembali ke ${to}`)}>
      <Icon name="back" size={16} />
      <span>{to}</span>
    </button>
  );
}

/** While `active`, Escape calls `back` (and nothing behind it closes). */
export function useBackKey(active: boolean, back: () => void): void {
  const go = useRef(back);
  go.current = back;
  useEffect(() => {
    if (!active) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      go.current();
    };
    document.addEventListener('keydown', esc, true);
    return () => document.removeEventListener('keydown', esc, true);
  }, [active]);
}
