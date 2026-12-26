// v0.9 mobile fix: "Desktop site" on a phone (Chrome's Desktop site, Samsung Internet's Desktop
// version, Safari's Request Desktop Website) ignores `width=device-width` and lays the page out about
// 980 px wide, then shrinks it to fit the glass. The layout is chosen by the width of the game's
// container (`@container app`), so the phone showed the desktop layout at a third of its size.
//
// The fix: when a touch screen that is phone-sized shows a page much wider than the screen, the whole
// page is zoomed (CSS `zoom` on <html>) so it is the screen's width again in CSS pixels, and the phone
// layout comes back. It never runs on a desktop (no coarse pointer) or on a phone in its normal mode
// (the page is already the screen's width).
//
// Under root zoom, getBoundingClientRect() and pointer positions are in screen pixels, while CSS
// lengths are multiplied by the zoom. Code that turns a measured box into `left`/`top` divides by
// rootZoom() first (the tutorial pop-ups, the status-row popovers).
//
// If the browser's zoom does not behave that way (checked once after zooming), the zoom is taken back
// and a small notice asks the player to turn Desktop site off instead.

import { tx } from '../text/language';
const NOTICE_ID = 'ct-desktop-site';
const DISMISSED = 'ct-desktop-site-dismissed';

let applied = 1;
let broken = false;

/** The zoom this file put on the page (1 when none): divide measured boxes by it before using them as CSS lengths. */
export function rootZoom(): number {
  return applied;
}

/** How wide the page would be laid out without our zoom, and how wide the screen is in this orientation. */
function widths(): { layout: number; screenWidth: number; phone: boolean } {
  const layout = document.documentElement.clientWidth * applied;
  const short = Math.min(screen.width, screen.height);
  const long = Math.max(screen.width, screen.height);
  // iOS reports the portrait size whatever the orientation; Android swaps them. Read the orientation from the page.
  const landscape = window.matchMedia?.('(orientation: landscape)').matches ?? window.innerWidth > window.innerHeight;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return { layout, screenWidth: landscape ? long : short, phone: coarse && short > 0 && short < 600 };
}

/** The zoom the page needs now (1 = none). */
function wanted(): number {
  const { layout, screenWidth, phone } = widths();
  if (!phone || !screenWidth) return 1;
  // Portrait desktop site is about 2.5× the screen; landscape about 1.15×. Small differences are left alone.
  if (layout < screenWidth * 1.1) return 1;
  return Math.round((layout / screenWidth) * 1000) / 1000;
}

/** After zooming, a probe must measure zoomed (standard CSS zoom, Chromium 128+); otherwise pointer maths would be off. */
function zoomBehaves(z: number): boolean {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:10px;visibility:hidden;pointer-events:none';
  document.documentElement.appendChild(probe);
  const w = probe.getBoundingClientRect().width;
  probe.remove();
  return Math.abs(w - 100 * z) < 2;
}

function setZoom(z: number) {
  applied = z;
  const root = document.documentElement;
  if (z === 1) {
    root.style.removeProperty('zoom');
    delete root.dataset.vpZoom;
  } else {
    root.style.setProperty('zoom', String(z));
    root.dataset.vpZoom = '';
  }
}

function showNotice() {
  if (document.getElementById(NOTICE_ID)) return;
  try { if (sessionStorage.getItem(DISMISSED)) return; } catch { /* storage off: show it */ }
  const note = document.createElement('div');
  note.id = NOTICE_ID;
  note.className = 'vp-notice';
  note.setAttribute('role', 'status');
  const text = document.createElement('span');
  text.textContent = tx('Turn off "Desktop site" for the phone layout', 'Matikan "Situs desktop" untuk tampilan HP');
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Dismiss');
  close.addEventListener('click', () => {
    note.remove();
    try { sessionStorage.setItem(DISMISSED, '1'); } catch { /* storage off */ }
  });
  note.append(text, close);
  document.body.appendChild(note);
}

function hideNotice() {
  document.getElementById(NOTICE_ID)?.remove();
}

function check() {
  const z = wanted();
  if (broken) {
    if (z === 1) hideNotice(); else showNotice();
    return;
  }
  if (Math.abs(z - applied) < 0.01) return;
  setZoom(z);
  if (z !== 1 && !zoomBehaves(z)) {
    broken = true;
    setZoom(1);
    showNotice();
  }
}

let started = false;

/** Runs once (imported from main.tsx); re-checks when the window turns or resizes. */
export function startViewportFix() {
  if (started || typeof window === 'undefined') return;
  started = true;
  check();
  let frame = 0;
  const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(check); };
  window.addEventListener('resize', later);
  window.addEventListener('orientationchange', () => { later(); window.setTimeout(check, 300); });
}

startViewportFix();
