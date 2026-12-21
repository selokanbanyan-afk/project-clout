# Clout Tycoon mini-games: our own, in the package's style

Games we made ourselves, built like the lead's mini-game package (`public/minigames/`): classic scripts that attach to
`window.MiniGames`, use the package's `core.js` helpers and the same character rig, and run in the same shadow root with the
package's `minigames.css`. **Unlike the package, these files are ours: safe to edit.**

- `src/quick-change.js`: Quick Change (Outfit transition). Cut on the move and one outfit becomes the next.
- `src/mystery-box.js`: Mystery Box (Unboxing, filmed). Shake, peel, lift; then the find comes out. The find is given by the
  game (`options.find`) and is the very one the action then opens (`game/shopping.ts` `filmRng`).
- `minigames-ct.css`: the few extra rules (`ct-` names, all under `.mg-host`).

They are listed in `PACKAGE_GAMES` in `src/data/minigames.ts` with `own: true`, and loaded by `src/flow/minigames/PackageGame.tsx`.
