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
import { Icon } from '../components/Icon';
import './PanelFrame.css';

type PanelFrameProps = {
  title: string;
  presentation: PanelPresentation;
  onClose: () => void;
  children: ReactNode;
};

export function PanelFrame({ title, presentation, onClose, children }: PanelFrameProps) {
  return (
    <section className={`panel-frame panel-frame--${presentation}`} aria-label={title}>
      <header className="panel-frame__header">
        <h2>{title}</h2>
        <button type="button" className="panel-frame__close" onClick={onClose} aria-label="Close">
          <Icon name="close" size={18} />
        </button>
      </header>
      <div className="panel-frame__body">{children}</div>
    </section>
  );
}
