// ─────────────────────────────────────────────────────────────
// PANEL FRAME: the container every panel opens in.
//
// It draws the title bar and close button and positions the
// panel ('sheet' at the side, 'focus' in the middle, 'app' as a
// phone-like window, 'map' as a large overlay). Panels only supply
// their contents, so all panels look and behave consistently, and
// changing this one file restyles them all.
//
// v0.9 (transitions):
//   - `back`: where the panel was opened from. A Back button ("‹ Action")
//     shows before the title; X and Escape go the same way (App.tsx).
//   - `enter`: how it arrives. 'open' unrolls (a new kind of view),
//     'swap' fades in over the panel it replaces (same kind of view).
//   - `leaving`: kept on screen while it fades out, then App removes it.
//     It can't be clicked or focused meanwhile (inert).
//   - Focus: the title bar takes focus when the panel opens, and the
//     control that opened it gets it back when it closes.
// ─────────────────────────────────────────────────────────────

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Leaving } from './leaving';
import type { PanelPresentation } from '../app/panelTypes';
import { BackButton } from '../components/BackButton';
import { showPart, useHelp } from '../components/partTopic';
import '../components/PartWindow.css';
import { PanelVeil } from './PanelVeil';
import './PanelFrame.css';
import { tx } from '../text/language';

type PanelFrameProps = {
  title: string;
  presentation: PanelPresentation;
  onClose: () => void;
  /** Where Back goes ("Action"); null = no Back, X closes to the Studio. */
  back?: string | null;
  enter?: 'open' | 'swap';
  leaving?: 'close' | 'swap';
  /** Called when the leaving fade has finished (App removes the panel then; it also has a fallback timer). */
  onLeft?: () => void;
  children: ReactNode;
};

/** The control that had focus before any panel opened (restored when the last one closes). */
let opener: HTMLElement | null = null;

export function PanelFrame({ title, presentation, onClose, back, enter = 'open', leaving, onLeft, children }: PanelFrameProps) {
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  // ADR-106: the "?" explains the part of the game this window belongs to.
  const help = useHelp();

  // Focus: remember what opened the panel and move to the title (keyboard and screen readers start here).
  useLayoutEffect(() => {
    const active = document.activeElement as HTMLElement | null;
    if (active && active !== document.body && !active.closest('.app > .panel')) opener = active;
    // Only take focus when it was on a control (a click or a key), so a tap on a phone shows no ring.
    if (active && active !== document.body && heading.current) heading.current.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!leaving) return;
    // Leaving to the Studio: give focus back to the control that opened the panel, if it is still there.
    const inside = root.current?.contains(document.activeElement);
    if (leaving === 'close' && (inside || document.activeElement === document.body) && opener?.isConnected) opener.focus({ preventScroll: true });
    else if (inside) (document.activeElement as HTMLElement | null)?.blur();
  }, [leaving]);

  // E window frame (styles/e2.css): .panel.win with a .wh title bar and a .wb body.
  return (
    <section
      ref={root}
      className={`panel win panel--${presentation} panel-frame--${presentation}`}
      aria-label={title}
      data-enter={leaving ? undefined : enter}
      data-leaving={leaving}
      inert={leaving ? true : undefined}
      onAnimationEnd={(e) => { if (leaving && e.target === e.currentTarget) onLeft?.(); }}
    >
      <header className="wh">
        {back && <BackButton bar to={back} onBack={onClose} />}
        <h2 ref={heading} tabIndex={-1}>{title}</h2>
        {help && !leaving && <button type="button" className="help" onClick={() => showPart(help)} aria-label={tx('What is this?', 'Ini apa?')} title={tx('What is this?', 'Ini apa?')}>?</button>}
        <button type="button" className="x" data-tut="panel.close" onClick={onClose} aria-label={back ? tx(`Close, back to ${back}`, `Tutup, kembali ke ${back}`) : tx('Close', 'Tutup')} />
      </header>
      <div className="wb panel-frame__body"><Leaving value={Boolean(leaving)}>{children}</Leaving></div>
      {/* A shop inside the Map is a new title in the same frame: look again. */}
      {!leaving && <PanelVeil key={title} />}
    </section>
  );
}
