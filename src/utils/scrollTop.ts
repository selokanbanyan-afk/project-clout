// ─────────────────────────────────────────────────────────────
// BACK TO THE TOP: new content starts at the top of its scroll box.
//
// The rule (lead, Dec 18): new content starts at the top; coming back
// to something you already saw keeps your place. So a new creator step,
// a new tab, a store, the composer's second step and every new flow
// screen start at the top; Flaunt (which remembers each tab's place),
// "← Map" and updates on the screen you're already on do not.
//
// useScrollTopOn(ref, key): when `key` changes, every scroll box in the
// window around `ref` (its panel, flow card or store) goes back to the
// top. A "scroll box" is any element that has been scrolled, so this
// needs no class names.
// ─────────────────────────────────────────────────────────────

import { useLayoutEffect, useRef, type RefObject } from 'react';

/** The window whose scroll boxes go back to the top: the panel or the flow card. */
const FRAME = '.panel, .flow';

export function scrollToTop(el: Element | null): void {
  const frame = el?.closest(FRAME) ?? el;
  if (!frame) return;
  if (frame.scrollTop > 0) frame.scrollTop = 0;
  for (const d of frame.querySelectorAll('*')) if (d.scrollTop > 0) d.scrollTop = 0;
}

/** Back to the top when `key` changes (not on the first render: a fresh box is at the top already). */
export function useScrollTopOn(ref: RefObject<Element | null>, key: unknown): void {
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    scrollToTop(ref.current);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}
