// ─────────────────────────────────────────────────────────────
// MODAL / DETAIL VIEW: secondary information the player asked for
// (an item's details, a staff member, why something is locked).
// Main screens stay short; the long text lives here.
//   {open && <Modal title="Ring light" onClose={close}>…</Modal>}
// Clicking the dim background or ✕ closes it.
// ─────────────────────────────────────────────────────────────

import type { ReactNode } from 'react';
import { Icon } from './Icon';
import './Modal.css';

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div className="modal__backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-label={title} onClick={(event) => event.stopPropagation()}>
        <div className="modal__header">
          <h2>{title}</h2>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}
