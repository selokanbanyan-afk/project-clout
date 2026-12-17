// ─────────────────────────────────────────────────────────────
// UI LAB · NETSPACE SMOOTH: the real game with saving switched off, for
// trying themes and screens. It adds the proposed look
// (the theme colours shared with the pixel version,
// netspace-smooth.css and the smooth icons) on top of the game's stylesheets.
//
// Open http://localhost:5173/ui-lab/netspace-smooth.html while `npm run dev` runs;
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
import './netspace-smooth.css';
import { smoothIconsCss } from './netspace-smooth-icons';
import { PANELS } from '../src/app/panels';
import { FlauntApp } from './flaunt/FlauntApp';
import { GoalsLinks } from './GoalsLinks';
import { startFlowChecks } from './flow-checks';

Storage.prototype.setItem = () => {};
Storage.prototype.removeItem = () => {};
Storage.prototype.clear = () => {};

const icons = document.createElement('style');
icons.textContent = smoothIconsCss();
document.head.append(icons);

// The reworked Flaunt and the Goals links take the real ones' place, on this page only.
PANELS.find((p) => p.id === 'flaunt')!.component = FlauntApp;
PANELS.find((p) => p.id === 'goals')!.component = GoalsLinks;
startFlowChecks();

startUiSettings();
const asked = new URLSearchParams(location.search).get('theme');
applyTheme(THEMES.some((t) => t.id === asked) ? (asked as ThemeId) : 'nostalgic');

createRoot(document.getElementById('root')!).render(<App />);
