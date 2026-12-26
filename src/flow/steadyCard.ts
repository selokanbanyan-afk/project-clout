// ─────────────────────────────────────────────────────────────
// STEADY CARD (v0.9, ADR-095): a pop-up is placed once, in the middle
// of the screen, and stays exactly there while it is up. It used to be
// centred again on every change of height, so a hint appearing in a
// mini-game or an outcome after a choice moved the whole window.
// ─────────────────────────────────────────────────────────────

import { useLayoutEffect, type RefObject } from 'react';

/** Something new fills the card (a mini-game starts): the card is placed once more. Sent by the content (settleCard). */
const SETTLE = 'flow-settle';
export function settleCard(inside: Element | null): void {
  inside?.dispatchEvent(new Event(SETTLE, { bubbles: true }));
}

/**
 * A card is placed once, in the middle, and then stays there (ADR-095). What happens inside never moves it:
 * its top edge is fixed, it never gets shorter, and when more has to fit it only grows downwards, at once.
 * Two things place it again: a new screen size, and settleCard (a mini-game taking the intro's place).
 */
export function useSteadyCard(box: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    let card: HTMLElement | null = null;
    let tallest = 0;
    let top = 0;
    let screen = '';
    /** Where the tallest card allowed (its max-height) would start and end. */
    let limit = { top: 0, bottom: 0 };
    const watch = new ResizeObserver(() => fit());

    const area = () => {
      const app = card?.offsetParent as HTMLElement | null;
      return app ? { w: app.clientWidth, h: app.clientHeight } : null;
    };
    /** In the middle, as the stylesheet puts it; then held there in pixels. */
    const place = () => {
      const a = area();
      if (!card || !a) return;
      for (const k of ['top', 'min-height', 'transform']) card.style.removeProperty(k);
      screen = `${a.w}x${a.h}`;
      const middle = card.offsetTop;
      card.style.height = '9999px';
      const most = card.offsetHeight;
      card.style.removeProperty('height');
      limit = { top: middle - most / 2, bottom: middle + most / 2 };
      tallest = card.offsetHeight;
      top = Math.round(middle - tallest / 2);
      hold();
    };
    const hold = () => {
      if (!card) return;
      card.style.top = `${top}px`;
      card.style.transform = 'translateX(-50%)';
      card.style.minHeight = `${tallest}px`;
    };
    const fit = () => {
      const a = area();
      if (!card || !a) return;
      if (`${a.w}x${a.h}` !== screen) { place(); return; }
      const h = card.offsetHeight;
      if (h <= tallest) return;
      tallest = h;
      // Only when there is no room left below does it move up, by just what is missing.
      top = Math.round(Math.max(limit.top, Math.min(top, limit.bottom - h)));
      hold();
    };
    const attach = () => {
      const next = box.current?.querySelector<HTMLElement>(':scope > .flow') ?? null;
      if (next === card) return;
      watch.disconnect();
      card = next;
      if (!card) return;
      place();
      watch.observe(card);
      if (card.offsetParent) watch.observe(card.offsetParent);
    };
    attach();
    // The screen inside may swap its whole card (rare): follow it.
    const el = box.current;
    const swaps = new MutationObserver(attach);
    if (el) { swaps.observe(el, { childList: true }); el.addEventListener(SETTLE, place); }
    return () => { watch.disconnect(); swaps.disconnect(); el?.removeEventListener(SETTLE, place); };
  }, [box]);
}
