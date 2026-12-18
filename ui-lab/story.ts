// COLD OPEN STUDY (M13 "Overboard"): the story cards on their own test page, with the browser's
// storage switched off, so your save and your chosen theme are never read or changed.
// Open http://localhost:5173/ui-lab/story.html
//   ?theme=crimson   pick a theme (any theme id)
//   ?motion=off      try Background motion Off (or reduced)
//   ?t=2500          freeze each card at that moment (milliseconds), to check a shot
//   ?card=3          start at a card (1–7; 8 = "who are you?", 9 = the bridge card, 10 = the chapter card)
// The storage switch has to happen before the game's files load, so the page itself loads afterwards.

Storage.prototype.getItem = () => null;
Storage.prototype.setItem = () => {};
Storage.prototype.removeItem = () => {};
Storage.prototype.clear = () => {};

await import('./story-player');
export {};
