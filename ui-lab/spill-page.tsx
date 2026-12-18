// ─────────────────────────────────────────────────────────────
// CINEMA 2 STUDY PAGE: card 4 (the spill) with the story's text panel,
// the LIVE badge and the cinema bars, for review. Not part of the game.
// The pictures come from cinema2/ (engine, actors, champagne, the deck,
// and card4.ts, the shot list).
// ─────────────────────────────────────────────────────────────

import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import '../src/styles/theme-e.css';
import '../src/styles/layout.css';
import '../src/styles/e2.css';
import '../src/styles/e2-build.css';
import '../src/styles/e2-motion.css';
import '../src/styles/netspace.css';
import './story.css';
import './spill.css';
import { MOTION_OPTIONS, THEMES, applyTheme, setMotion, startUiSettings, useUiSettings, type MotionSetting, type ThemeId } from '../src/app/uiSettings';
import { installSmoothIcons } from '../src/components/smoothIcons';
import { startSaving } from '../src/game/save';
import { CONTENT_AT, card4 } from './cinema2/card4';
import { allSets, makeCards } from './cinema2/cards';
import { Stage } from './cinema2/engine';

startSaving();
startUiSettings();
installSmoothIcons();
const params = new URLSearchParams(location.search);
const askedTheme = params.get('theme');
if (THEMES.some((t) => t.id === askedTheme)) applyTheme(askedTheme as ThemeId);
const motionAsked = params.get('motion');
if (MOTION_OPTIONS.some((m) => m.id === motionAsked)) setMotion(motionAsked as MotionSetting);
const FROZEN = params.has('t') ? Number(params.get('t')) : null;
const DEBUG = params.get('debug') === '1';
const SHEET = params.get('sheet') === '1';
/** With ?sheet=1, ?card=1–7 picks the card (default 4). */
const SHEET_CARD = Math.max(1, Math.min(7, Number(params.get('card')) || 4));

/** The livestream badge: quiet after the spill, then it explodes at "Content!". */
function LiveHud({ boomAt, run }: { boomAt: number; run: number }) {
  const [boom, setBoom] = useState(false);
  useEffect(() => { setBoom(false); const t = window.setTimeout(() => setBoom(true), boomAt); return () => window.clearTimeout(t); }, [boomAt, run]);
  return (
    <div className={`st-live ${boom ? 'is-boom' : 'is-quiet'}`} aria-hidden="true">
      <div className="st-live__badge"><i />LIVE</div>
      <div className="st-live__count">{boom ? '31.4M' : '30.1M'} watching</div>
      <div className="st-hearts">{Array.from({ length: boom ? 18 : 0 }, (_, i) => <i key={i} style={{ left: `${(i * 23) % 70}%`, animationDelay: `${(i * 0.29) % 2.4}s`, ['--sway' as string]: `${((i * 17) % 30) - 15}px` }}>♥</i>)}</div>
    </div>
  );
}

function Page() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const card = useRef(card4());
  const [run, setRun] = useState(0);
  const [info, setInfo] = useState('');
  const motion = useUiSettings().motion;
  const still = motion !== 'full';
  const at = FROZEN ?? (still ? card.current.tl.still : null);

  useEffect(() => {
    const st = new Stage(canvas.current!);
    st.debug = DEBUG;
    if (DEBUG) Object.assign(window, { __stage: st, __tl: card.current.tl }); // for timing checks
    stage.current = st;
    const fit = () => st.fit(box.current!.clientWidth, box.current!.clientHeight);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box.current!);
    let alive = true;
    st.load(card.current.tl.set).then(() => { if (alive) st.play(card.current.tl, at); });
    return () => { alive = false; ro.disconnect(); st.stop(); };
  }, [at]);

  useEffect(() => { if (run && stage.current) stage.current.play(card.current.tl, at); }, [run, at]);

  useEffect(() => {
    if (!DEBUG) return;
    const t = window.setInterval(() => {
      const st = stage.current as unknown as { T: number; lastShot: number; holes: number; W: number; H: number; scale: number } | null;
      if (!st) return;
      const shot = card.current.tl.shots[Math.max(0, st.lastShot)];
      setInfo(`${shot.id} · ${Math.round(st.T)} ms · frame ${st.W}×${st.H} ×${st.scale} · unpainted ${st.holes}`);
    }, 200);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className={`st e2 sp ${still ? 'is-still' : ''}`} data-step="3">
      <div className="sp-frame" ref={box}><canvas ref={canvas} className="sp-canvas" role="img" aria-label="Champagne flies from the waiter's tray onto Royale" /></div>
      <LiveHud boomAt={at !== null ? (at >= CONTENT_AT ? 0 : 1e9) : CONTENT_AT} run={run} />
      <div className="st-bar st-bar--top" /><div className="st-bar st-bar--bottom" />
      <section className="st-panel" key={`p${run}`} aria-live="polite">
        <div className="st-dots" aria-label="Card 4 of 7">{Array.from({ length: 7 }, (_, i) => <i key={i} className={i === 3 ? 'on' : i < 3 ? 'done' : ''} />)}</div>
        <p className="st-text">Thirty glasses of champagne. Most of it lands on Royale. The stream goes silent. Then Royale looks into the camera and smiles: <b className="st-shout" style={{ animationDelay: `${at !== null ? 0 : CONTENT_AT / 1000}s` }}>“Content!”</b></p>
        <button type="button" className="btn pri st-next" onClick={() => setRun((n) => n + 1)} autoFocus>Replay <span aria-hidden="true">↻</span></button>
      </section>
      {DEBUG && <div className="sp-debug">{info}</div>}
    </div>
  );
}

/** The contact sheet: one frame every 0.2 s, at the frame's own pixels ×2. */
function Sheet() {
  const [frames, setFrames] = useState<{ t: number; src: string; shot: string }[]>([]);
  useEffect(() => {
    const c = document.createElement('canvas');
    const st = new Stage(c);
    st.fit(427, 240, 1);
    const tl = makeCards().cards[SHEET_CARD - 1];
    st.load(...allSets([tl])).then(() => {
      const out: { t: number; src: string; shot: string }[] = [];
      const end = Math.max(...tl.shots.map((x) => x.at)) + 3000;
      for (let t = 0; t <= end; t += 200) {
        const snap = st.snapshot(tl, t);
        const shot = [...tl.shots].reverse().find((s) => s.at <= t)!;
        out.push({ t, src: snap.toDataURL(), shot: shot.id });
      }
      setFrames(out);
    });
  }, []);
  return (
    <div className="sp-sheet">
      <h1>Card {SHEET_CARD} · a frame every 0.2 s</h1>
      {!frames.length && <p>Drawing…</p>}
      <div className="sp-sheet__grid">{frames.map((f) => <figure key={f.t}><img src={f.src} alt="" /><figcaption>{(f.t / 1000).toFixed(1)} s · {f.shot}</figcaption></figure>)}</div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode>{SHEET ? <Sheet /> : <Page />}</StrictMode>);
