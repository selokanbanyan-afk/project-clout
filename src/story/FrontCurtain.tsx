// ─────────────────────────────────────────────────────────────
// FRONT CURTAIN (v0.9): the fade-through between front screens (app/front.ts).
// A night dip into and out of the story, a warm bloom from the bridge into
// the game, and an invisible layer for the plain fades (title ↔ game) so a
// second click can't land mid-fade. Styles: styles/motion-front.css.
//
// It also lifts the page's first-load cover (index.html): once the app is
// drawn and the fonts are in (or after a short wait at most), <html> gets
// data-booted and the cover fades away.
// ─────────────────────────────────────────────────────────────

import { useEffect } from 'react';
import { useCurtain } from '../app/front';

/** The longest the first-load cover waits for the fonts. */
const BOOT_WAIT_MS = 600;

export function FrontCurtain() {
  const curtain = useCurtain();
  useEffect(() => {
    let done = false;
    const boot = () => { if (done) return; done = true; requestAnimationFrame(() => document.documentElement.setAttribute('data-booted', '')); };
    const t = window.setTimeout(boot, BOOT_WAIT_MS);
    void document.fonts?.ready.then(boot);
    return () => window.clearTimeout(t);
  }, []);
  if (!curtain) return null;
  return <div className="fc" data-tone={curtain.tone} data-phase={curtain.phase} aria-hidden="true" />;
}
