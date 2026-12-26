// ─────────────────────────────────────────────────────────────
// PANEL FRAME: the container every panel opens in.
//
// It draws the title bar and close button and positions the
// panel ('sheet' at the side, 'focus' in the middle, 'app' as a
// phone-like window, 'map' as a large overlay). Closing always
// returns to the Studio (Bible 4.6: "back" means close). Panels
// only supply their contents, so all panels look and behave
// consistently, and changing this one file restyles them all.
// ─────────────────────────────────────────────────────────────

import type { ReactNode } from 'react';
import type { PanelPresentation } from '../app/panelTypes';
import './PanelFrame.css';
import { tx } from '../text/language';

type PanelFrameProps = {
  title: string;
  presentation: PanelPresentation;
  onClose: () => void;
  children: ReactNode;
};

export function PanelFrame({ title, presentation, onClose, children }: PanelFrameProps) {
  // E window frame (styles/e2.css): .panel.win with a .wh title bar and a .wb body.
  return (
    <section className={`panel win panel--${presentation} panel-frame--${presentation}`} aria-label={title}>
      <header className="wh">
        <h2>{title}</h2>
        <button type="button" className="x" data-tut="panel.close" onClick={onClose} aria-label={tx('Close', 'Tutup')} />
      </header>
      <div className="wb panel-frame__body">{children}</div>
    </section>
  );
}
