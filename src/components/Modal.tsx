// ─────────────────────────────────────────────────────────────
// MODAL / DETAIL VIEW: secondary information the player asked for
// (an item's details, a staff member, why something is locked).
// Main screens stay short; the long text lives here.
//   {open && <Modal title="Ring light" onClose={close}>…</Modal>}
// Clicking the dim background, ✕ or Escape closes it. Escape closes only
// the window in front, never the screen behind it.
//
// v0.9 (transitions): the window pops in and fades out
// (styles/motion-nav.css). Callers simply stop rendering it, so on the
// way out a copy of it is left in its place for its fade, then removed
// (not with motion Off). When one window replaces another at once
// (Team: Hire → the confirmation), the dim background stays as it is
// instead of dropping and fading in again. Focus moves to the window's
// title, and back to what had it when the window closes.
// ─────────────────────────────────────────────────────────────

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { NAV_MS, navMs } from './navMotion';
import './Modal.css';
import { tx } from '../text/language';

/** The open windows, the one in front last. */
const open: object[] = [];

/** The window that closed last, and when: a window opening in the same moment replaces it. */
let closing: { win: HTMLElement; at: number } | null = null;
/** A replacing window keeps the dim background: the closing one leaves no fading copy of it. */
let replaced = false;

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** Leaves a copy of a closing window (and its scrim) to fade out where it was. */
function leaveGhosts(scrim: HTMLElement | null, win: HTMLElement | null) {
  const parent = win?.parentNode;
  if (!win || !parent) return;
  const ms = navMs(NAV_MS.popoverClose);
  if (ms <= 0) return;
  // Checked once React has finished: a window only re-mounted (development's double effects) is still in place.
  queueMicrotask(() => {
    const keepScrim = !replaced;
    replaced = false;
    if (win.isConnected || !parent.isConnected) return;
    const ghosts = [keepScrim ? scrim : null, win].filter((n): n is HTMLElement => Boolean(n)).map((node) => {
      const ghost = node.cloneNode(true) as HTMLElement;
      ghost.setAttribute('data-leaving', '');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.removeAttribute('role');
      ghost.inert = true;
      parent.appendChild(ghost);
      return ghost;
    });
    window.setTimeout(() => ghosts.forEach((g) => g.remove()), ms);
  });
}

export function Modal({ title, onClose, children }: ModalProps) {
  const close = useRef(onClose);
  close.current = onClose;
  const scrim = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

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

  // Arriving: replacing a window that just closed keeps its dim background; focus moves to the title.
  // Leaving: a fading copy stays behind for a moment; focus goes back.
  useLayoutEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const w = win.current;
    const s = scrim.current;
    if (closing && closing.win !== w && performance.now() - closing.at < 50) {
      replaced = true;
      w?.setAttribute('data-continue', '');
      s?.setAttribute('data-continue', '');
    }
    closing = null;
    heading.current?.focus({ preventScroll: true });
    return () => {
      if (w) closing = { win: w, at: performance.now() };
      leaveGhosts(s, w);
      if (before && before !== document.body && before.isConnected && (!w || w.contains(document.activeElement) || document.activeElement === document.body)) before.focus({ preventScroll: true });
    };
  }, []);

  // E window (styles/e2.css): same frame as panels, centred over a scrim.
  return (
    <>
      <div ref={scrim} className="scrim scrim--modal" onClick={onClose} />
      <div ref={win} className="flow win modal-win" role="dialog" aria-label={title}>
        <div className="wh">
          <h2 ref={heading} tabIndex={-1}>{title}</h2>
          <button type="button" className="x" onClick={onClose} aria-label={tx('Close', 'Tutup')} />
        </div>
        <div className="wb modal__body">{children}</div>
      </div>
    </>
  );
}
