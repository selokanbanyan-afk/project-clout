// ─────────────────────────────────────────────────────────────
// LOADING SCREENS (v0.9, ADR-081). What each one waits for is in
// app/preload.ts; the bar's rules in app/loadProgress.ts; the numbers
// in config/loadingConfig.ts; the look in story/loading.css.
//
// - MenuLoader: the first thing on screen, once per page (the front
//   'boot'). A small pixel sparkle and a stepped bar on the same dark as
//   the page's first cover (index.html), so the two run together. When
//   it is done, or after menuTimeoutMs whatever is left, it shows "Tap to
//   start": that tap (a click or any key) is the gesture browsers need
//   for sound, so the title music starts with it, and the loader fades
//   out over the title. A tap while it is still loading is remembered.
// - GameLoader: after New Game or Continue from the title (the front
//   'loading'): a phone charging, one icon per step (music, places,
//   story, room, mini-games) that lights up when it is ready, and one bar.
//   It goes on by itself when all of it is really here, and never before
//   (ADR-093). While a download is being repeated it says so.
// Pictures, not words (ADR-011): the only text is a pixel label.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from 'react';
import { bootToTitle, finishLoading, useBootShown, useFront } from '../app/front';
import { canFinish, gameReady, overall, type StepStatus } from '../app/loadProgress';
import { currentGameLoad, startMenuLoad, type LoadRun } from '../app/preload';
import { Icon, type IconName } from '../components/Icon';
import { LOADING, type LoadStepId } from '../config/loadingConfig';
import { retrying } from '../utils/download';
import './loading.css';
import { tx } from '../text/language';

/** The bar is drawn in whole blocks, like a pixel progress bar. */
const BLOCKS = 12;
const STEP_LOOK: Record<LoadStepId, { icon: IconName; label: string }> = {
  look: { icon: 'theme', label: tx('Look', 'Tampilan') },
  music: { icon: 'sound', label: tx('Music', 'Musik') },
  scenes: { icon: 'town', label: tx('Places', 'Tempat') },
  story: { icon: 'clip', label: tx('Story', 'Cerita') },
  room: { icon: 'home', label: tx('Room', 'Kamar') },
  games: { icon: 'game', label: 'Mini-games' },
  shops: { icon: 'shops', label: tx('Shops', 'Toko') },
};

/** Reads a run every tick: the bar (0 to 1), each step, and whether it can end. */
function useRun(run: LoadRun | null, ends: (steps: StepStatus[], startedAt: number, now: number) => boolean): { p: number; steps: StepStatus[]; done: boolean } {
  const read = () => {
    if (!run) return { p: 1, steps: [] as StepStatus[], done: true };
    const now = performance.now();
    const steps = run.status();
    const done = ends(steps, run.startedAt, now);
    return { p: done && steps.every((s) => s.done) ? 1 : overall(steps, now), steps, done };
  };
  const [view, setView] = useState(read);
  useEffect(() => {
    if (!run) return;
    const t = window.setInterval(() => {
      const next = read();
      setView(next);
      if (next.done) window.clearInterval(t);
    }, LOADING.tickMs);
    return () => window.clearInterval(t);
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps
  return view;
}

function Bar({ p }: { p: number }) {
  // The last block lights only when everything is here.
  const lit = p >= 1 ? BLOCKS : Math.min(BLOCKS - 1, Math.round(p * BLOCKS));
  return (
    <div className="ld-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}>
      {Array.from({ length: BLOCKS }, (_, i) => <i key={i} className={i < lit ? 'on' : ''} />)}
    </div>
  );
}

// ── The main-menu loader ──

export function MenuLoader() {
  const shown = useBootShown();
  const front = useFront();
  if (!shown) return null;
  return <MenuLoaderView leaving={front !== 'boot'} />;
}

/** The title can come without everything: the game loader waits for the rest. */
const menuEnds = (steps: StepStatus[], startedAt: number, now: number) => canFinish(steps, startedAt, now, LOADING.menuTimeoutMs);

function MenuLoaderView({ leaving }: { leaving: boolean }) {
  const run = useMemo(() => startMenuLoad(), []);
  const { p, done } = useRun(run, menuEnds);
  const early = useRef(false);
  const start = () => { if (leaving) return; if (done) bootToTitle(); else early.current = true; };
  const startRef = useRef(start);
  startRef.current = start;
  // A tap that came while it was still loading: on as soon as it's ready.
  useEffect(() => { if (done && early.current) bootToTitle(); }, [done]);
  // Any key starts too (Enter, Space, a letter…), but not Tab, a modifier or a held key repeating.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      e.preventDefault();
      startRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={`ld ld--menu ${leaving ? 'is-leaving' : ''}`} data-ready={done ? '' : undefined} data-screen="loading-menu"
      role="button" tabIndex={0} aria-label={done ? tx('Tap to start', 'Ketuk untuk mulai') : tx('Loading', 'Memuat')} data-sfx="none" onClick={start}>
      <div className="ld-center">
        <i className="ld-spark" aria-hidden="true" />
        {done ? <span className="ld-tap">{tx('Tap to start', 'Ketuk untuk mulai')}</span> : <><Bar p={p} /><span className="ld-label">{tx('Loading', 'Memuat')}</span></>}
      </div>
    </div>
  );
}

// ── The game loader ──

export function GameLoader() {
  const run = useMemo(() => currentGameLoad(), []);
  const { p, steps, done } = useRun(run, gameReady);
  const slow = !done && retrying();
  const shownAt = useRef(performance.now());
  // Done: on to the cold open or the game, but never before it has been up for gameMinMs (no flicker).
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(finishLoading, Math.max(0, LOADING.gameMinMs - (performance.now() - shownAt.current)));
    return () => window.clearTimeout(t);
  }, [done]);
  const charge = Math.min(4, Math.floor(p * 4 + 0.001)); // the battery's four bars

  return (
    <div className="ld ld--game" data-screen="loading-game" role="status" aria-label={tx('Loading the game', 'Memuat game')} aria-busy={!done}>
      <div className="ld-center">
        <div className="ld-phone" aria-hidden="true">
          <div className="ld-phone__screen">
            <span className="ld-batt" data-charge={charge}><i /><i /><i /><i /></span>
            <i className="ld-bolt" />
          </div>
        </div>
        <ol className="ld-steps">
          {(run?.ids ?? []).map((id) => {
            const s = steps.find((x) => x.id === id);
            const state = s?.done ? 'done' : s?.since !== null && s?.since !== undefined ? 'work' : 'wait';
            return (
              <li key={id} className="ld-step" data-state={state} title={STEP_LOOK[id].label} aria-label={`${STEP_LOOK[id].label}: ${state === 'done' ? tx('ready', 'siap') : tx('loading', 'memuat')}`}>
                <Icon name={STEP_LOOK[id].icon} size={16} />
                <i className="ld-step__tick" aria-hidden="true" />
              </li>
            );
          })}
        </ol>
        <Bar p={p} />
        <span className="ld-label">{slow ? <>{tx('Slow connection.', 'Koneksi lambat.')}<br />{tx('Trying again', 'Mencoba lagi')}</> : tx('Loading', 'Memuat')}</span>
      </div>
    </div>
  );
}
