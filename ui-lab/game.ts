// SAFE TEST PAGE: the real game, starting at the Day 6 demo, with the browser's storage
// switched off, so your save and your chosen theme are never read or changed.
// Open http://localhost:5173/ui-lab/game.html and add ?theme=crimson (any theme id) to pick a theme.
import { THEMES, applyTheme, type ThemeId } from '../src/app/uiSettings';

Storage.prototype.getItem = () => null;
Storage.prototype.setItem = () => {};
Storage.prototype.removeItem = () => {};
Storage.prototype.clear = () => {};

await import('../src/main');
const asked = new URLSearchParams(location.search).get('theme');
if (THEMES.some((t) => t.id === asked)) applyTheme(asked as ThemeId);
