// CINEMA 2 STUDY: card 4 of the cold open (the spill), rebuilt at one pixel density.
// Storage is switched off, so your save and theme are never read or changed.
// Open http://localhost:5173/ui-lab/spill.html
//   ?t=3000       freeze at a moment (milliseconds)
//   ?debug=1      show the shot, the time and any unpainted pixels
//   ?sheet=1      the contact sheet: a frame every 0.2 s
//   ?motion=off   Background motion Off (one still frame); ?theme= any theme id

Storage.prototype.getItem = () => null;
Storage.prototype.setItem = () => {};
Storage.prototype.removeItem = () => {};
Storage.prototype.clear = () => {};

await import('./spill-page');
export {};
