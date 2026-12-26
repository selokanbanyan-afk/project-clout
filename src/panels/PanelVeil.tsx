// ─────────────────────────────────────────────────────────────
// PANEL VEIL (v0.9, ADR-100): a window that opens before its pictures are
// here is covered by a small loading screen until they are, so nothing
// pops in piece by piece. Normally it never shows: the game's loading
// screen has already brought everything. PanelFrame mounts it.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import { LOADING } from '../config/loadingConfig';
import { retrying } from '../utils/download';
import { tx } from '../text/language';
import './PanelVeil.css';

/** Pictures and scenes that aren't there yet. */
function waiting(body: HTMLElement): boolean {
  const area = body.getBoundingClientRect();
  const inSight = (el: Element) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > area.top && r.top < area.bottom; };
  // Every picture, those further down too (nothing pops in while scrolling); a scene is only drawn while it is in sight.
  return [...body.querySelectorAll('img')].some((i) => !i.complete && i.loading !== 'lazy') || [...body.querySelectorAll('.scene-view__frame:not([data-drawn])')].some(inSight);
}

export function PanelVeil() {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<'off' | 'loading' | 'slow'>('off');
  useEffect(() => {
    const body = ref.current?.parentElement;
    if (!body) return;
    const from = performance.now();
    let calm = 0;
    const t = window.setInterval(() => {
      const slow = retrying(), late = performance.now() - from > LOADING.veilMaxMs;
      if (waiting(body) && (slow || !late)) { calm = 0; setView(slow ? 'slow' : 'loading'); return; }
      setView('off');
      // Everything stayed ready for a moment: done looking.
      if (++calm > 3) window.clearInterval(t);
    }, LOADING.veilAfterMs);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div ref={ref} className="panel-veil" data-on={view === 'off' ? undefined : ''} role="status">
      {view !== 'off' && <><i className="panel-veil__dots" aria-hidden="true"><b /><b /><b /></i><span>{view === 'slow' ? tx('Slow connection. Trying again', 'Koneksi lambat. Mencoba lagi') : tx('Loading', 'Memuat')}</span></>}
    </div>
  );
}
