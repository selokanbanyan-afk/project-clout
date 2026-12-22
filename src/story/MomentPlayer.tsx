// ─────────────────────────────────────────────────────────────
// MOMENT PLAYER: a tier or milestone cutscene, then its title card.
//
// The pictures tell the story: there is no text under them (lead, Dec 21).
// It plays by itself; a click (or Enter / Space / →) jumps to the next
// part; after the last one the title slams in with what is now open and
// the gift. "Skip" goes straight to the title. Background motion Off:
// one still per part, moved on by clicks. Screen readers hear one
// sentence about it. The look is the cold open's (coldopen.css) plus moments.css.
// v0.9: it fades in over the game (the picture fades up once it is drawn)
// and fades out again before the game goes on (motion-front.css).
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useUiSettings } from '../app/uiSettings';
import MOTION from '../assets/ui/motion.json';
import { allSets } from './cinema/cards';
import { Stage } from './cinema/engine';
import type { ReadyMoment } from './moments';
import './coldopen.css';
import './moments.css';

const CLICK_GAP_MS = 250;
/** The fade out before the game goes on (the same as --motion-scene-out). */
const LEAVE_MS = MOTION.transitions_v09.scene_out_ms;

export function MomentPlayer({ moment, kicker, title, children, button = 'Keep going', onDone }: {
  moment: ReadyMoment;
  /** Over the title: "New tier", "500 followers". */
  kicker: string; title: string;
  /** Under the title: who says something, what is now open, the gift. */
  children?: ReactNode;
  button?: string; onDone: () => void;
}) {
  const { tl, beats, about } = moment;
  const still = useUiSettings().motion === 'off';
  const part = useRef(0);
  const [card, setCard] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null);
  const lastClick = useRef(0);

  useEffect(() => {
    const st = new Stage(canvas.current!), box = root.current!;
    stage.current = st;
    const fit = () => st.fit(box.clientWidth, box.clientHeight);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    let alive = true, timer = 0;
    st.load(...allSets([tl])).then(() => {
      if (!alive) return;
      st.play(tl, still ? stillAt(moment, 0) : null);
      setLoaded(true);
      // The picture leads: the parts and the title follow its clock.
      if (!still) timer = window.setInterval(() => {
        const t = st.time;
        let i = 0;
        while (i + 1 < beats.length && beats[i + 1] <= t) i++;
        part.current = i;
        if (t >= tl.end!) setCard(true);
      }, 60);
    });
    return () => { alive = false; window.clearInterval(timer); ro.disconnect(); st.stop(); stage.current = null; };
  }, [tl, beats, still]);

  const jump = (to: number) => stage.current?.play(tl, null, to);
  const advance = () => {
    const now = performance.now();
    if (card || now - lastClick.current < CLICK_GAP_MS) return;
    lastClick.current = now;
    if (part.current + 1 < beats.length) { part.current++; if (still) stage.current?.play(tl, stillAt(moment, part.current)); else jump(beats[part.current]); }
    else { if (!still) jump(tl.end!); setCard(true); }
  };
  const skip = () => { if (!still) jump(tl.end!); setCard(true); };
  // Keep going: fade out, then the game goes on (at once with motion off: no animation to wait for).
  const leaveTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);
  const finish = () => {
    if (leaving) return;
    if (still) { onDone(); return; }
    setLeaving(true);
    leaveTimer.current = window.setTimeout(onDone, LEAVE_MS);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (card || e.target instanceof HTMLButtonElement) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); advance(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  return (
    <div className={`st st--moment ${still ? 'is-still' : ''} ${card ? 'is-card' : 'is-tap'} ${leaving ? 'is-leaving' : ''}`} ref={root} role="dialog" aria-modal="true" aria-label={title}
      onClick={(e) => { if (!(e.target as HTMLElement).closest('button')) advance(); }}>
      <div className={`st-back ${loaded ? '' : 'is-off'}`}>
        <canvas ref={canvas} className="st-cine" role="img" aria-label={about} />
        <div className="st-vignette" />
      </div>
      <div className="st-bar st-bar--top" /><div className="st-bar st-bar--bottom" />
      {!card && <div className="st-top"><button type="button" className="st-skip" onClick={skip}>Skip <span aria-hidden="true">»</span></button></div>}
      {card && (
        <div className="mo-card">
          <span className="mo-kicker">{kicker}</span>
          <h2 className="mo-title" aria-label={title}>{title.split(' ').map((w, i) => <span key={i} aria-hidden="true" style={{ animationDelay: `${i * 130}ms` }}>{w}</span>)}</h2>
          {children && <div className="mo-body">{children}</div>}
          <button type="button" className="btn pri lg mo-go" onClick={finish} autoFocus>{button}</button>
        </div>
      )}
    </div>
  );
}

/** With motion off, the picture for a part: a moment into it, so the parts stay in story order. */
const stillAt = (m: ReadyMoment, i: number) => Math.min(m.beats[i] + 1600, m.tl.end!);
