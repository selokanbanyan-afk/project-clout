# Clout Tycoon mini-games: our own, in the package's style

Games we made ourselves, built like the lead's mini-game package (`public/minigames/`): classic scripts that attach to
`window.MiniGames`, use the package's `core.js` helpers and the same character rig, and run in the same shadow root with the
package's `minigames.css`. **Unlike the package, these files are ours: safe to edit.**

- `src/quick-change.js`: Quick Change (Outfit transition). Cut on the move and one outfit becomes the next.
- `src/mystery-box.js`: Mystery Box (Unboxing, filmed). Shake, peel, lift; then the find comes out. The find is given by the
  game (`options.find`) and is the very one the action then opens (`game/shopping.ts` `filmRng`).
- `src/taste-test.js`: Too Hot to Handle (Taste test). Bite to heat up, hold the milk to cool: the hotter, the more views, but cross the edge and you cry.
- `src/game-clip.js`: Clip That (Funny game clip). Three clips, each saves the last few seconds: catch the most stars. The strip shows what comes next.
- `src/flat-lay.js`: Flat Lay (Gifted post). Lay out the brand's product and props to meet the brand's asks.
- `src/gotcha.js`: Gotcha (Prank video). Bait on a string: reel them onto the X, not too close and not too far. The rules are the constants on top: a ? or ! always shows before anything can go wrong, and stays until it is over.
- `src/last-rep.js`: Last Rep (Workout challenge). Hold for reps, let go to bank them. The red zone counts double; run out and the set is lost.
- `src/art.js`: the drawing kit (wood, steel, tiles, felt, light, shading), the convenience store's wall, and the small run-time fixes to the package's props. `ART.keep(name, w, h, draw)` paints a picture once and reuses it.
- `src/kit.js`: the shared frame (card, stage, clock, words, input, the end). Every game but Quick Change and Mystery Box is built on it.
  `K.mark` draws a big ? or ! in a box (squares, no font), `K.RUSH` is how much harder a rush round is, `K.note` plays the next step of a scale, `K.drum` a beat, `s.burst` throws sparks, `s.bump` shakes the picture, `s.pop` shows a short word:
  start a new one by copying the smallest, `double-act.js`. `time` is the most seconds a round may take (45 at most).
- `src/strike-a-pose.js`: Paid photoshoot.
- `src/art-director.js`: Lookbook shoot.
- `src/stack-up.js`: Charity drive.
- `src/live-wire.js`: Festival crew.
- `src/towel-toss.js`: Gym front desk. Throw each towel into the basket of its colour (`SPOT` sets where the baskets stand, `KIND` the colours and shapes).
- `src/push-your-luck.js`: Casino promo.
- `src/high-note.js`: Open mic.
- `src/pop-up-panic.js`: Internet café.
- `src/on-the-grill.js`: Street food stall.
- `src/exact-change.js`: Pop-up stall.
- `src/outrun.js`: Hide from the haters.
- `src/damage-control.js`: Damage-control livestream. Tap a face and every comment with that face goes. More at once pays more; one that reaches you costs a heart.
- `src/sound-alike.js`: Copyright appeal.
- `src/sneak-in.js`: Sneak into the landmark.
- `src/here-kitty.js`: Find the runaway pet.
- `src/double-act.js`: Expansion.
- `src/fresh-coat.js`: Rebrand reveal.
- `src/copycat.js`: Dance-off, and some duels.
- `src/merch-drop.js`: Merch drop.
- `src/storyboard.js`: Storyboard (Brand deal). Tap the ad's shuffled pictures in story order; no reading. New stories go in `STORY`.
- `src/cut-along.js`: Cut Along (Thrift flip, Fashion from Rising): hold to cut and steer the scissors along the chalk line; `PIECES` holds the three garments.
- `src/bead-by-bead.js`: Bead by Bead (Couture reveal, Fashion from Influencer): link beads of one colour to sew the gown; `NEED` is how many of each.
- `src/pie-fight.js`: Pie Fight (Pie fight sketch, Comedy from Rising): pie whoever pops up, never Grandma.
- `src/keep-it-spinning.js`: Keep It Spinning (Comedy special, Comedy from Influencer): tap plates that wobble; `SIZE` sets how fast each slows.
- `src/ice-run.js`: Ice Run (Speedrun, Gaming from Rising): slide on ice to the flag; rooms are made at random and checked. `STEPS` is how long each is.
- `src/final-boss.js`: Final Boss (Boss fight, Gaming from Influencer): dodge and shoot; `PHASE` lists the attacks.
- `src/pack-it-in.js`: Pack It In (Pack with me, Travel from Rising): turn and fit pieces into a case; `CASES` holds the sizes.
- `src/grand-tour.js`: Grand Tour (City in a day, Travel from Influencer): one line through every stop; `MAPS` holds the sizes.
- `src/keepy-uppy.js`: Keepy-Uppy (Keepy-uppy challenge, Sport from Rising): tap the ball; where you touch it decides where it goes.
- `src/summit.js`: Summit (Summit climb, Sport from Influencer): climb from hold to hold before your grip runs out; `REACH` and `TOP`.
- `minigames-ct.css`: the few extra rules (`ct-` names, all under `.mg-host`).

**Text is in two languages** (ADR for the language option): write every line the player sees as `TX('English', 'Indonesian')`. `TX` is `window.CT_TX`,
set by the game before these scripts run; without it (the test page) the text is English. Never compare or look up a translated text: keep an id beside it
(topics, rarities and moves do), and show a topic with `K.topic(id)`. Words drawn in the picture must stay short: about 25 letters across a normal stage,
fewer for signs and buttons. Tips that only matter on a keyboard start with "Keyboard:" in both languages. Voices and glossary: `docs/WRITING_GUIDE.md`.

They are listed in `PACKAGE_GAMES` in `src/data/minigames.ts` with `own: true`, and loaded by `src/flow/minigames/PackageGame.tsx`.

To play one on its own: `npm run dev`, then `/ui-lab/minigames.html?g=stackUp&l=0.4` (`g` from `PACKAGE_GAMES`, `l` the level, 0 to 1).
