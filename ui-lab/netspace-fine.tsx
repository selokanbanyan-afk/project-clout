// ─────────────────────────────────────────────────────────────
// UI LAB · NETSPACE FINE PIXEL: the real game with saving switched off, for
// trying themes and screens. It adds the proposed look
// (the theme colours, netspace-fine.css and pixel-frames.ts) on top of the game's stylesheets.
//
// Open http://localhost:5173/ui-lab/netspace-fine.html while `npm run dev` runs;
// add ?theme=crimson (any theme id) to start in a theme.
// It plays the Day 6 demo. Nothing is saved: this page can't write to the
// browser's storage, so your saves and your chosen theme are safe.
// ─────────────────────────────────────────────────────────────

import { createRoot } from 'react-dom/client';
import { App } from '../src/app/App';
import { THEMES, applyTheme, startUiSettings, type ThemeId } from '../src/app/uiSettings';
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import '../src/styles/theme-e.css';
import '../src/styles/layout.css';
import '../src/styles/e2.css';
import '../src/styles/e2-build.css';
import '../src/styles/e2-motion.css';
import '../src/styles/e2-scenes.css';
import './netspace-pixel-tokens.css';
import './netspace-fine.css';
import { startPixelFrames } from './pixel-frames';

Storage.prototype.setItem = () => {};
Storage.prototype.removeItem = () => {};
Storage.prototype.clear = () => {};

startUiSettings();
const asked = new URLSearchParams(location.search).get('theme');
applyTheme(THEMES.some((t) => t.id === asked) ? (asked as ThemeId) : 'nebula');

createRoot(document.getElementById('root')!).render(<App />);
startPixelFrames();
