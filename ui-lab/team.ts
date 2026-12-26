// TEAM ROSTER PREVIEW (v0.8): every hireable person in data/staffRoster.ts,
// drawn by the Neon rig, grouped by staff tier, so the team can judge the looks.
// The browser's storage is switched off: your save and theme are never read or changed.
// Open http://localhost:5173/ui-lab/team.html
//   ?scale=3   draw the figures bigger (whole numbers only; default 2)
// The storage switch has to happen before the game's files load, so the page itself loads afterwards.

Storage.prototype.getItem = () => null;
Storage.prototype.setItem = () => {};
Storage.prototype.removeItem = () => {};
Storage.prototype.clear = () => {};

await import('./team-roster');
export {};
