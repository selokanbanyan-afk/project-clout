// ─────────────────────────────────────────────────────────────
// TITLE SCREEN (M13): shown every time the game opens.
//
// - The theme's own scene behind (the game's .scene and .bg layers), so
//   every theme gets its title screen for free. A browser bar of its own
//   ("flaunt.net / sign on") with the Theme button, as in the game.
// - The name is one constant (GAME_NAME), set as a chrome wordmark in the
//   display font; change the name and the wordmark follows.
// - Continue (only with a save) is the primary button, with the save in
//   one line under it (a still face, the handle, tier, date); New Game is
//   primary without a save and asks first when there is one. Settings
//   opens the game's Settings sheet over the title. Enter presses the
//   primary button. In dev builds a small button opens the Day 6 demo.
// - Continue: the menu lifts away and the game comes in part by part
//   (v0.9: the fade-through in app/front.ts; times from motion.json),
//   after the game loader if anything is still loading (ADR-081).
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from 'react';
import { confirmNewGame } from '../app/newGame';
import { enterGame } from '../app/preload';
import { useGameState } from '../app/useGameState';
import { THEMES, applyTheme, useUiSettings } from '../app/uiSettings';
import { themeOwned } from '../app/themeShop';
import type { PanelRequest } from '../app/panelTypes';
import { CharacterView } from '../character/CharacterView';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { LanguageButtons } from '../panels/Settings/LanguageControl';
import { kitWardrobe } from '../data/character';
import { resetGame } from '../game/commands';
import { createInitialState } from '../game/store';
import { beginSaving, hasSave, resumeGame, setAsideGame } from '../game/save';
import MOTION from '../assets/ui/motion.json';
import { calendar, getTier } from '../game/selectors';
import './title.css';
import { tx } from '../text/language';
import { term } from '../text/terms';

/** The working title. Change it here and the wordmark follows (first word large, the rest spaced below). */
const GAME_NAME = 'Clout Tycoon';
const VERSION = 'v0.9 prototype';
/** Swatch colours: each theme's own plate and action tokens (as the Appearance cards do). */
const TH_CLASS: Record<string, string> = { light: 'th-light', dark: 'th-dark', nebula: 'th-nebula', 'netspace-classic': 'th-net', 'sugar-gloss-classic': 'th-sugar', 'cyber-sigil': 'th-sigil', 'sugar-gloss': 'th-sugar', 'night-terminal': 'th-term', nostalgic: 'th-nostalgic', aero: 'th-aero', metro: 'th-metro', crimson: 'th-crimson' };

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

/** The save's picture, always still (the game's Avatar animates a character that has no face picture yet). */
function SaveFace() {
  const { player, look, wardrobe } = useGameState();
  const worn = useMemo(() => kitWardrobe(wardrobe.equipped), [wardrobe.equipped]);
  if (player.avatar.kind !== 'character' || player.avatar.src) return <Avatar avatar={player.avatar} size={28} />;
  return <span className="tt-save__still"><CharacterView look={look} wardrobe={worn} activity={{ kind: 'still' }} view="head" scale={1} label="" /></span>;
}

export function TitleScreen({ onOpen }: { onOpen: (r: PanelRequest | null) => void }) {
  const state = useGameState();
  const saved = hasSave();
  const cal = calendar(state.player.day);
  const tier = getTier(state.player);
  const ui = useUiSettings();
  const [themes, setThemesNow] = useState(false);
  // The theme list fades out as it closes (v0.9); with motion off it just goes.
  const [themesLeaving, setThemesLeaving] = useState(false);
  const themesTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(themesTimer.current), []);
  const setThemes = (open: boolean) => {
    window.clearTimeout(themesTimer.current);
    setThemesLeaving(false);
    if (open || document.documentElement.getAttribute('data-motion') === 'off') { setThemesNow(open); return; }
    setThemesLeaving(true);
    themesTimer.current = window.setTimeout(() => { setThemesNow(false); setThemesLeaving(false); }, MOTION.transitions_v09.popover_close_ms);
  };

  // v0.9: each one fades through (app/front.ts); what changes the game happens at the switch, out of sight.
  // ADR-081: through the game loader first, unless everything it needs is already there (app/preload.ts).
  const newGame = () => confirmNewGame(() => enterGame('new', () => { setAsideGame(); onOpen(null); }));
  const resume = () => enterGame('continue', () => { resumeGame(); onOpen(null); });
  const demo = () => enterGame('continue', () => { resetGame('demo'); beginSaving(); onOpen(null); }, createInitialState('demo'));
  const primary = saved ? resume : newGame;

  // Enter presses the primary button; Escape closes the theme list.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return; // a key held down from the loader's "Tap to start" doesn't press Continue too
      if (e.key === 'Escape' && themes) { e.preventDefault(); setThemes(false); }
      if (e.key === 'Enter' && !themes && !(e.target instanceof HTMLButtonElement) && !document.querySelector('.app > .panel, [role="alertdialog"]')) { e.preventDefault(); primary(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="tt" data-screen="title" role="dialog" aria-label={GAME_NAME}>
      <div className="tt-glow" aria-hidden="true" />
      <header className="bar tt-bar">
        <span className="logo">{GAME_NAME}</span>
        <span className="url" aria-label={tx('Address: sign on', 'Alamat: masuk')}><b>flaunt.net</b><span className="mu">/ {tx('sign on', 'masuk')}</span></span>
        <button type="button" className={`tool th ${themes ? 'on' : ''}`} aria-pressed={themes} onClick={() => setThemes(!themes || themesLeaving)}>
          <span className="knob"><span className="sw" /></span>
          <span className="tl">{tx('Theme', 'Tema')}</span>
        </button>
      </header>

      <main className="tt-main">
        <div className="tt-col">
          <Wordmark name={GAME_NAME} />
          <p className="tt-tag">{tx('a life sim about getting famous online', 'game simulasi tentang menjadi terkenal di internet')}</p>

          <section className="tt-card" aria-label={tx('Main menu', 'Menu utama')}>
            {saved ? (
              <>
                <button type="button" className="btn pri lg tt-continue" onClick={resume} autoFocus>
                  <span>{tx('Continue', 'Lanjutkan')}</span><kbd className="tt-key" aria-hidden="true">Enter</kbd>
                </button>
                <div className="tt-save">
                  <span className="tt-save__av"><SaveFace /></span>
                  <b>{state.player.handle}</b><span className="tt-dot" />
                  <span>{term(tier)}</span><span className="tt-dot" />
                  <span>{term(cal.season)} {cal.dayOfSeason}, {tx('year', 'tahun')} {cal.year}</span>
                </div>
              </>
            ) : (
              // A first launch: New Game is the big button, alone on its row.
              <button type="button" className="btn pri lg tt-continue" onClick={newGame} autoFocus>
                <span>{tx('New Game', 'Game Baru')}</span><kbd className="tt-key" aria-hidden="true">Enter</kbd>
              </button>
            )}
            <div className="tt-row">
              {saved && <button type="button" className="btn tt-grow" onClick={newGame}><Icon name="star" size={16} />{tx(tx('New Game', 'Game Baru'), 'Game Baru')}</button>}
              <button type="button" className="btn tt-grow" onClick={() => onOpen({ id: 'settings' })}><Icon name="settings" size={16} />{tx(tx('Settings', 'Pengaturan'), 'Pengaturan')}</button>
            </div>
            <div className="tt-lang"><LanguageButtons /></div>
            {import.meta.env.DEV && <button type="button" className="btn ter tt-demo" onClick={demo}>Demo (Day 6)</button>}
          </section>
        </div>
      </main>

      <footer className="tt-foot">{VERSION}</footer>

      {/* Theme: the bar's own button, as in the game. */}
      {themes && (
        <div className={`tt-pop win ${themesLeaving ? 'is-leaving' : ''}`} role="dialog" aria-label={tx('Theme', 'Tema')}>
          {THEMES.map((t) => (
            <button key={t.id} type="button" className={`tt-theme ${ui.theme === t.id ? 'on' : ''}`} disabled={!themeOwned(t.id)} onClick={() => applyTheme(t.id)}>
              <span className={`tt-theme__sw ${TH_CLASS[t.id] ?? ''}`} />{t.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
