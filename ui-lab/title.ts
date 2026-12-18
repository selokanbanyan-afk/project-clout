// TITLE SCREEN STUDY (M13): the title screen on its own test page, with the browser's storage
// switched off, so your save and your chosen theme are never read or changed.
// Open http://localhost:5173/ui-lab/title.html
//   ?theme=crimson   pick a theme (any theme id)
//   ?save=0          a first launch: no save, New Game only
// The storage switch has to happen before the game's files load, so the page itself loads afterwards.

Storage.prototype.getItem = () => null;
Storage.prototype.setItem = () => {};
Storage.prototype.removeItem = () => {};
Storage.prototype.clear = () => {};

await import('./title-screen');
export {};
