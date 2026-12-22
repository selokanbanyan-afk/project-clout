// BRIAN'S TUTORIAL, TEST PAGE: the real game on a new Day 1 with Brian's tips on (the redesign is
// installed in src/story/TutorialLayer.tsx since Dec 18). Storage is switched off, so your save and
// theme are never read or changed. Add ?theme=crimson (any theme id) to pick a theme.
import { THEMES, applyTheme, type ThemeId } from '../src/app/uiSettings';

Storage.prototype.getItem = () => null;
Storage.prototype.setItem = () => {};
Storage.prototype.removeItem = () => {};
Storage.prototype.clear = () => {};

await import('../src/main');
const { resetGame } = await import('../src/game/commands');
const { hideTitle } = await import('../src/app/front');
resetGame('new', { niche: 'Fashion', handle: 'new.face', tutorial: { tips: true, coldOpen: 'seen' } });
hideTitle();

const asked = new URLSearchParams(location.search).get('theme');
if (THEMES.some((t) => t.id === asked)) applyTheme(asked as ThemeId);
