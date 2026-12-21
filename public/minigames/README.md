# Clout Tycoon mini-games (package)

Installed from `clout-tycoon-minigames.zip` (Dec 18, 2026). **Never edit these files:** replace them with a newer package.

- `src/core.js`, `src/props.js` and one file per game: classic scripts that attach to `window.MiniGames`.
- `art/`: the ten background pictures. `minigames.css`: styles, all under `.mg-host`.
- Not copied: `ct-rig.bundle.js` (the game already loads the same rig), `lab.js`, the demo, example and test pages, and the PowerShell scripts.

The game loads and mounts them in `src/flow/minigames/PackageGame.tsx`; which action plays which game is
`ACTION_GAME` in `src/data/minigames.ts` (ADR-061).
