// ─────────────────────────────────────────────────────────────
// MODAL / DETAIL VIEW: secondary information the player asked for
// (an item's details, a staff member, why something is locked).
// Main screens stay short; the long text lives here.
//   {open && <Modal title="Ring light" onClose={close}>…</Modal>}
// Clicking the dim background or ✕ closes it.
// ─────────────────────────────────────────────────────────────

import type { ReactNode } from 'react';
import './Modal.css';

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ title, onClose, children }: ModalProps) {
  // E window (styles/e2.css): same frame as panels, centred over a scrim.
  return (
    <>
      <div className="scrim scrim--modal" onClick={onClose} />
      <div className="flow win modal-win" role="dialog" aria-label={title}>
        <div className="wh">
          <h2>{title}</h2>
          <button type="button" className="x" onClick={onClose} aria-label="Close" />
        </div>
        <div className="wb modal__body">{children}</div>
      </div>
    </>
  );
}
