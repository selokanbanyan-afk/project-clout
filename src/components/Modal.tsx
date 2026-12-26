// ─────────────────────────────────────────────────────────────
// MODAL / DETAIL VIEW: secondary information the player asked for
// (an item's details, a staff member, why something is locked).
// Main screens stay short; the long text lives here.
//   {open && <Modal title="Ring light" onClose={close}>…</Modal>}
// Clicking the dim background, ✕ or Escape closes it. Escape closes only
// the window in front, never the screen behind it.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, type ReactNode } from 'react';
import './Modal.css';
import { tx } from '../text/language';

/** The open windows, the one in front last. */
const open: object[] = [];

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ title, onClose, children }: ModalProps) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const me = {};
    open.push(me);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || open[open.length - 1] !== me) return;
      e.stopImmediatePropagation();
      close.current();
    };
    window.addEventListener('keydown', esc, true);
    return () => { window.removeEventListener('keydown', esc, true); open.splice(open.indexOf(me), 1); };
  }, []);

  // E window (styles/e2.css): same frame as panels, centred over a scrim.
  return (
    <>
      <div className="scrim scrim--modal" onClick={onClose} />
      <div className="flow win modal-win" role="dialog" aria-label={title}>
        <div className="wh">
          <h2>{title}</h2>
          <button type="button" className="x" onClick={onClose} aria-label={tx('Close', 'Tutup')} />
        </div>
        <div className="wb modal__body">{children}</div>
      </div>
    </>
  );
}
