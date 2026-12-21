# Clout Tycoon mini-games: our own, in the package's style

Games we made ourselves, built like the lead's mini-game package (`public/minigames/`): classic scripts that attach to
`window.MiniGames`, use the package's `core.js` helpers and the same character rig, and run in the same shadow root with the
package's `minigames.css`. **Unlike the package, these files are ours: safe to edit.**

- `src/quick-change.js`: Quick Change (Outfit transition). Cut on the move and one outfit becomes the next.
- `src/mystery-box.js`: Mystery Box (Unboxing, filmed). Shake, peel, lift; then the find comes out. The find is given by the
  game (`options.find`) and is the very one the action then opens (`game/shopping.ts` `filmRng`).
- `src/taste-test.js`: Too Hot to Handle (Taste test). Bite through the dishes, keep the heat in the gold band; Sip cools.
- `src/game-clip.js`: Clip That (Funny game clip). Clip after the funny moment, before it slides out of the replay.
- `src/flat-lay.js`: Flat Lay (Gifted post). Lay out the brand's product and props to meet the brand's asks.
- `src/gotcha.js`: Gotcha (Prank video). Spring the prank on the X while they aren't looking, then reveal it at the peak.
- `src/last-rep.js`: Last Rep (Workout challenge). Hold to push, let go to breathe; hit the number without burning out.
- `minigames-ct.css`: the few extra rules (`ct-` names, all under `.mg-host`).

They are listed in `PACKAGE_GAMES` in `src/data/minigames.ts` with `own: true`, and loaded by `src/flow/minigames/PackageGame.tsx`.
