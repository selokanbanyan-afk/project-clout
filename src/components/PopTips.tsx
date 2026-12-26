// ─────────────────────────────────────────────────────────────
// POP TIPS (v0.9, ADR-099): what an icon, a number or a mark means.
// One layer for the whole game: anything with a `title` (or data-tip)
// shows it in a bubble of ours, on every kind of screen:
//   mouse   point at it for a moment
//   finger  tap it; on something that does things when tapped, hold it
//   keyboard  move the focus to it
// The words are the title's; data/glossary.ts adds what the thing is.
// While the bubble is up the browser's own tooltip is kept away.
// ─────────────────────────────────────────────────────────────

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { rootZoom } from '../app/viewportFix';
import { GLOSSARY } from '../data/glossary';
import { englishOf } from '../text/language';
import './PopTips.css';

const HOVER_MS = 220;
const HOLD_MS = 420;
/** A tapped tip leaves by itself after this long (ms), or at the next tap. */
const STAY_MS = 4000;
const PRESSABLE = 'button, a[href], select, input, summary, [role="tab"], [role="radio"], [role="option"]';

type Tip = { el: HTMLElement; head: string; text: string };

function tipOf(target: EventTarget | null): Tip | null {
  const el = target instanceof Element ? target.closest<HTMLElement>('[title], [data-tip]') : null;
  if (!el || el.closest('.pop-tip')) return null;
  const words = (el.getAttribute('title') || el.dataset.tip || '').trim();
  if (!words) return null;
  const key = words.split(/[:(]/)[0].trim();
  const meaning = GLOSSARY[englishOf(words)] ?? GLOSSARY[englishOf(key)];
  if (meaning) return { el, head: words, text: meaning };
  // A title that only repeats what the thing already says tells nothing.
  if (words === el.textContent?.trim()) return null;
  return { el, head: '', text: words };
}

export function PopTips() {
  const [tip, setTip] = useState<Tip | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer = 0, away = 0;
    let start: { x: number; y: number } | null = null;
    let over: Element | null = null;
    let held = false;
    let shown: { el: HTMLElement; title: string } | null = null;

    const hide = () => {
      window.clearTimeout(timer); window.clearTimeout(away);
      if (shown) { if (!shown.el.hasAttribute('title')) shown.el.setAttribute('title', shown.title); shown = null; }
      setTip(null);
    };
    const show = (t: Tip, stay = 0) => {
      hide();
      const title = t.el.getAttribute('title');
      if (title) { shown = { el: t.el, title }; t.el.removeAttribute('title'); }
      setTip(t);
      if (stay) away = window.setTimeout(hide, stay);
    };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const t = tipOf(e.target);
      if ((t?.el ?? null) === over) return;
      if (shown && over && shown.el === over && over.contains(e.target as Node)) return;
      over = t?.el ?? null;
      hide();
      if (t) timer = window.setTimeout(() => show(t), HOVER_MS);
    };
    const onDown = (e: PointerEvent) => {
      hide(); over = null; held = false;
      if (e.pointerType === 'mouse') return;
      start = { x: e.clientX, y: e.clientY };
      const t = tipOf(e.target);
      if (t) timer = window.setTimeout(() => { held = true; show(t, STAY_MS); }, HOLD_MS);
    };
    const onMove = (e: PointerEvent) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) { window.clearTimeout(timer); start = null; }
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || !start) return;
      start = null;
      if (held) return;
      window.clearTimeout(timer);
      // A tap on something that does nothing itself (or can't be used now) explains it.
      const press = (e.target as Element | null)?.closest?.(PRESSABLE);
      if (press && !press.matches(':disabled, [aria-disabled="true"]')) return;
      const t = tipOf(e.target);
      if (t) show(t, STAY_MS);
    };
    // Holding a button explains it instead of pressing it.
    const onClick = (e: MouseEvent) => { if (held) { held = false; e.preventDefault(); e.stopPropagation(); } };
    const onMenu = (e: Event) => { if (held || start) e.preventDefault(); };
    const onFocus = (e: FocusEvent) => { const el = e.target as HTMLElement; if (el.matches?.(':focus-visible')) { const t = tipOf(el); if (t?.el === el) timer = window.setTimeout(() => show(t, STAY_MS), HOVER_MS); } };

    const on = window.addEventListener, off = window.removeEventListener;
    on('pointerover', onOver, true); on('pointerdown', onDown, true); on('pointermove', onMove, true); on('pointerup', onUp, true);
    on('pointercancel', hide, true); on('click', onClick, true); on('contextmenu', onMenu, true); on('scroll', hide, true); on('focusin', onFocus); on('focusout', hide); on('blur', hide);
    return () => {
      hide();
      off('pointerover', onOver, true); off('pointerdown', onDown, true); off('pointermove', onMove, true); off('pointerup', onUp, true);
      off('pointercancel', hide, true); off('click', onClick, true); off('contextmenu', onMenu, true); off('scroll', hide, true); off('focusin', onFocus); off('focusout', hide); off('blur', hide);
    };
  }, []);

  // Over its thing, or under it when there is no room; always on screen.
  useLayoutEffect(() => {
    const node = box.current;
    if (!tip || !node) return;
    const z = rootZoom();
    let r = tip.el.getBoundingClientRect();
    if (!r.width && tip.el.firstElementChild) r = tip.el.firstElementChild.getBoundingClientRect();
    const w = node.offsetWidth, h = node.offsetHeight, W = window.innerWidth / z, H = window.innerHeight / z;
    const above = r.top / z - h - 8;
    node.style.left = `${Math.max(8, Math.min(W - w - 8, (r.left + r.width / 2) / z - w / 2))}px`;
    node.style.top = `${above >= 8 ? above : Math.min(H - h - 8, r.bottom / z + 8)}px`;
  }, [tip]);

  if (!tip) return null;
  return <div ref={box} className="pop-tip" role="tooltip">{tip.head && <b>{tip.head}</b>}{tip.text}</div>;
}
