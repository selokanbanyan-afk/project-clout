// ─────────────────────────────────────────────────────────────
// TITLE SCREEN STUDY (M13 plan, "Title screen"). A design for review,
// not yet part of the game: nothing in src/ uses it.
//
// - The theme's own scene behind (the same .scene and .bg layers as the
//   game), so every theme gets its title screen for free.
// - The address bar stays in place: Continue keeps the bar and the game
//   screen settles in under it, as if the page loaded.
// - The name is one constant (GAME_NAME), set as a chrome wordmark in the
//   display font; change the name and the wordmark follows.
// - Continue (only with a save) is the primary button, with the save in
//   one line under it; New Game is primary without a save. Enter presses
//   the primary button; Escape does nothing (except close a window).
// ─────────────────────────────────────────────────────────────

import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import '../src/styles/theme-e.css';
import '../src/styles/layout.css';
import '../src/styles/e2.css';
import '../src/styles/e2-build.css';
import '../src/styles/e2-motion.css';
import '../src/styles/e2-scenes.css';
import '../src/styles/netspace.css';
import './title.css';
import { App } from '../src/app/App';
import { THEMES, applyTheme, startUiSettings, useUiSettings, type ThemeId } from '../src/app/uiSettings';
import { useGameState } from '../src/app/useGameState';
import { CharacterView } from '../src/character/CharacterView';
import { Avatar } from '../src/components/Avatar';
import { Icon } from '../src/components/Icon';
import { installSmoothIcons } from '../src/components/smoothIcons';
import { kitWardrobe } from '../src/data/character';
import { exportCode, startSaving } from '../src/game/save';
import { calendar, tierFor } from '../src/game/selectors';
import { getState } from '../src/game/store';
import { MotionControl } from '../src/panels/Settings/MotionControl';

/** The working title. Change it here and the wordmark follows (first word large, the rest spaced below). */
const GAME_NAME = 'Clout Tycoon';
const VERSION = 'v0.8 prototype';
const SCENE_LAYERS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** Swatch colours: each theme's own plate and action tokens (as the Appearance cards do). */
const TH_CLASS: Record<string, string> = { nebula: 'th-nebula', 'netspace-classic': 'th-net', 'sugar-gloss-classic': 'th-sugar', 'cyber-sigil': 'th-sigil', 'sugar-gloss': 'th-sugar', 'night-terminal': 'th-term', nostalgic: 'th-nostalgic', aero: 'th-aero', metro: 'th-metro', crimson: 'th-crimson' };

startSaving(); // storage is off on this page: this is the Day 6 demo, standing in for "a save"
startUiSettings();
installSmoothIcons();
const asked = new URLSearchParams(location.search).get('theme');
if (THEMES.some((t) => t.id === asked)) applyTheme(asked as ThemeId);
const HAS_SAVE = new URLSearchParams(location.search).get('save') !== '0';

/** The wordmark: the first word big in chrome, the rest letter-spaced to the same width. */
function Wordmark({ name }: { name: string }) {
  const [top, ...rest] = name.toUpperCase().split(' ');
  return (
    <h1 className="tt-mark" aria-label={name}>
      <span className="tt-mark__top" aria-hidden="true">
        {[...top].map((c, i) => <span key={i} style={{ ['--i' as string]: i }}>{c}</span>)}
      </span>
      {rest.length > 0 && <span className="tt-mark__sub" aria-hidden="true">{[...rest.join(' ')].map((c, i) => <span key={i}>{c}</span>)}</span>}
      <i className="tt-mark__spark" aria-hidden="true" />
    </h1>
  );
}

/**
 * The save's picture, always still. The game's Avatar draws the character live (idle animation) while a save
 * has no face picture yet; the title screen shows a still face instead.
 */
function SaveFace() {
  const { player, look, wardrobe } = useGameState();
  const worn = useMemo(() => kitWardrobe(wardrobe.equipped), [wardrobe.equipped]);
  if (player.avatar.kind !== 'character' || player.avatar.src) return <Avatar avatar={player.avatar} size={28} />;
  return <span className="tt-save__still"><CharacterView look={look} wardrobe={worn} activity={{ kind: 'still' }} view="head" scale={1} label="" /></span>;
}

type Screen = 'title' | 'leaving' | 'game' | 'story';

function TitleScreen({ hasSave, onContinue, onNewGame }: { hasSave: boolean; onContinue: () => void; onNewGame: () => void }) {
  const state = useGameState();
  const [win, setWin] = useState<null | 'settings' | 'theme' | 'confirm'>(null);
  const [copied, setCopied] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const cal = calendar(state.player.day);
  const tier = tierFor(state.player.fans + state.player.haters);
  const ui = useUiSettings();

  const newGame = () => (hasSave ? setWin('confirm') : onNewGame());
  const primary = hasSave ? onContinue : newGame;

  // Enter presses the primary button; Escape only closes a window.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && win) { e.preventDefault(); setWin(null); }
      if (e.key === 'Enter' && !win && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); primary(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  useEffect(() => { if (win === 'confirm') cancelRef.current?.focus(); }, [win]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(exportCode(getState())); } catch { /* the page may not allow the clipboard */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <header className="bar tt-bar">
        <span className="logo">{GAME_NAME}</span>
        <span className="url" aria-label="Address: sign on">
          <b>flaunt.net</b>
          <span className="mu">/ sign on</span>
        </span>
        <button type="button" className={`tool th ${win === 'theme' ? 'on' : ''}`} aria-pressed={win === 'theme'} onClick={() => setWin(win === 'theme' ? null : 'theme')}>
          <span className="knob"><span className="sw" /></span>
          <span className="tl">Theme</span>
        </button>
      </header>

      <main className="tt-main">
        <div className="tt-col">
          <Wordmark name={GAME_NAME} />
          <p className="tt-tag">a life sim about the business of attention</p>

          <section className="tt-card" aria-label="Main menu">
            {hasSave && (
              <>
                <button type="button" className="btn pri lg tt-continue" onClick={onContinue} autoFocus>
                  <span>Continue</span>
                  <kbd className="tt-key" aria-hidden="true">Enter</kbd>
                </button>
                <div className="tt-save">
                  <span className="tt-save__av"><SaveFace /></span>
                  <b>{state.player.handle}</b>
                  <span className="tt-dot" />
                  <span>{tier}</span>
                  <span className="tt-dot" />
                  <span>{cal.season} {cal.dayOfSeason}, year {cal.year}</span>
                </div>
              </>
            )}
            {/* A first launch: New Game is the big button, alone on its row. */}
            {!hasSave && (
              <button type="button" className="btn pri lg tt-continue" onClick={newGame} autoFocus>
                <span>New Game</span>
                <kbd className="tt-key" aria-hidden="true">Enter</kbd>
              </button>
            )}
            <div className="tt-row">
              {hasSave && (
                <button type="button" className="btn tt-grow" onClick={newGame}>
                  <Icon name="star" size={16} />New Game
                </button>
              )}
              <button type="button" className="btn tt-grow" onClick={() => setWin('settings')}>
                <Icon name="settings" size={16} />Settings
              </button>
            </div>
          </section>
        </div>

      </main>

      <footer className="tt-foot">{VERSION}</footer>

      {/* Theme: the bar's own button, as in the game. */}
      {win === 'theme' && (
        <div className="tt-pop win" role="dialog" aria-label="Theme">
          {THEMES.map((t) => (
            <button key={t.id} type="button" className={`tt-theme ${ui.theme === t.id ? 'on' : ''}`} onClick={() => applyTheme(t.id)}>
              <span className={`tt-theme__sw ${TH_CLASS[t.id]}`} />{t.name}
            </button>
          ))}
        </div>
      )}

      {win && win !== 'theme' && <div className="tt-veil" onClick={() => setWin(null)} />}

      {/* Settings: in the game this is the real Settings panel; here, its two everyday rows. */}
      {win === 'settings' && (
        <div className="tt-dlg win" role="dialog" aria-label="Settings">
          <div className="wh"><h2>Settings</h2><button type="button" className="x" aria-label="Close" onClick={() => setWin(null)} /></div>
          <div className="tt-dlg__body">
            <h3 className="tt-h3">Theme</h3>
            <div className="tt-themes">
              {THEMES.map((t) => (
                <button key={t.id} type="button" className={`tt-theme ${ui.theme === t.id ? 'on' : ''}`} onClick={() => applyTheme(t.id)}>
                  <span className={`tt-theme__sw ${TH_CLASS[t.id]}`} />{t.name}
                </button>
              ))}
            </div>
            <h3 className="tt-h3">Background motion</h3>
            <MotionControl />
          </div>
        </div>
      )}

      {win === 'confirm' && (
        <div className="tt-dlg tt-dlg--sm win" role="alertdialog" aria-labelledby="tt-cf-t" aria-describedby="tt-cf-b">
          <div className="wh"><h2 id="tt-cf-t">Start a new game?</h2></div>
          <div className="tt-dlg__body">
            <p id="tt-cf-b" className="tt-p">Your current game will be replaced. Copy a save code first if you want to keep it.</p>
            <div className="tt-actions">
              <button type="button" className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy save code'}</button>
              <button type="button" className="btn pri" onClick={() => { setWin(null); onNewGame(); }}>Start new game</button>
              <button type="button" className="btn ter" ref={cancelRef} onClick={() => setWin(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** What New Game leads to: the cold open, which is the next piece. */
function StoryStub({ onBack }: { onBack: () => void }) {
  return (
    <div className="tt-story">
      <p className="tt-story__t">The cold open plays here.</p>
      <button type="button" className="btn" onClick={onBack}>Back to the title</button>
    </div>
  );
}

function TitleLab() {
  const [screen, setScreen] = useState<Screen>('title');
  // Continue: the title lifts away (about 0.3 s), then the game settles in under the same address bar.
  const go = () => { setScreen('leaving'); window.setTimeout(() => setScreen('game'), 320); };
  if (screen === 'game') return <div className="tt-enter"><App /></div>;
  return (
    <div className="game e2 tt" data-screen={screen}>
      <div className="scene" aria-hidden="true">{SCENE_LAYERS.map((i) => <i key={i} className="scene__layer" />)}</div>
      <div className="bg" aria-hidden="true"><i className="bg-c" /><i className="bg-a" /><i className="bg-b" /><i className="bg-d" /><i className="bg-g" /><i className="bg-e" /></div>
      <div className="tt-glow" aria-hidden="true" />
      {screen === 'story'
        ? <StoryStub onBack={() => setScreen('title')} />
        : <TitleScreen hasSave={HAS_SAVE} onContinue={go} onNewGame={() => setScreen('story')} />}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><TitleLab /></StrictMode>);
