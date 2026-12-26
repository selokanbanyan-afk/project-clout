// ─────────────────────────────────────────────────────────────
// MINI-GAMES (Milestone 6, v0.5). Every manual action plays one.
// v0.8 (ADR-071): every action has a game of its own, drawn like the
// rest of the game: the lead's package or ours. The old wireframe
// games (shot, edit, live… duel's old three) are no longer played;
// their ids stay because saves keep mastery by id.
//
// Each game reports a score from 0 to 1, which becomes 0–3 stars
// (config/contentConfig.ts STAR_THRESHOLDS). Difficulty (0–1) rises
// with the creator's tier, practice and the calendar. From day 8 a
// game may have a daily TWIST that changes it and pays more.
// SAFE TO EXPERIMENT: the action → game table and the twist table.
// ─────────────────────────────────────────────────────────────

export type GameId =
  | 'shot' | 'edit' | 'live' | 'duet' | 'brief' | 'unbox' | 'mod'
  | 'change' | 'cafe' | 'belt' | 'pack' | 'route' | 'rail' | 'lights' | 'cards'
  | 'style' | 'clash' | 'hide' | 'recut' | 'duel'
  // v0.8: the mini-game package (public/minigames/, see PACKAGE_GAMES below).
  | 'perfectShot' | 'editBay' | 'goingLive' | 'inSync' | 'pitchPerfect' | 'commentCheck'
  | 'tableService' | 'shelfMemory' | 'qualityControl' | 'returnsRail' | 'flyerRun' | 'styleShowdown'
  // v0.8: our own games in the package's style (public/minigames-ct/).
  | 'quickChange' | 'mysteryBox' | 'tasteTest' | 'gameClip' | 'flatLay' | 'gotcha' | 'lastRep'
  // v0.8: one game each for the jobs, weekly things and one-offs that shared the old wireframe games (ADR-071).
  | 'strikeAPose' | 'artDirector' | 'stackUp' | 'liveWire' | 'towelToss' | 'pushYourLuck' | 'highNote'
  | 'popUpPanic' | 'onTheGrill' | 'exactChange' | 'outrun' | 'damageControl' | 'soundAlike' | 'sneakIn'
  | 'hereKitty' | 'doubleAct' | 'freshCoat' | 'copycat' | 'merchDrop'
  // Dec 22: the brand deal, told in pictures instead of captions (ADR-073).
  | 'storyboard'
  // Dec 26: a middle and a high content type for every niche (ADR-095).
  | 'cutAlong' | 'beadByBead' | 'pieFight' | 'keepItSpinning' | 'iceRun' | 'finalBoss' | 'packItIn' | 'grandTour' | 'keepyUppy' | 'summit';

export const GAMES: Record<GameId, { name: string; how: string }> = {
  shot: { name: 'Perfect Shot', how: 'One tap. Catch the moving subject inside the frame.' },
  edit: { name: 'Edit Bay', how: 'Build a timeline of exactly the right length: hook first, payoff last, no duds.' },
  live: { name: 'Going Live', how: 'Four meters drain. Keep them all up, and give the chat what it asks for.' },
  duet: { name: 'Duet', how: 'Hit the notes as they cross the line.' },
  brief: { name: 'The Brief', how: 'You see the brief once. Then deliver it from memory.' },
  unbox: { name: 'Slow Reveal', how: 'Hold to build suspense. Let go in the gold zone.' },
  mod: { name: 'Comment Duty', how: 'Block bots, reply to haters, like fans, before the timer runs out.' },
  change: { name: 'Exact Change', how: 'Work out the change and count it out.' },
  cafe: { name: 'Table Service', how: 'Carry each dish to the table that ordered it.' },
  belt: { name: 'Quality Check', how: 'Grab the faulty items on the belt; leave the good ones.' },
  pack: { name: 'Pack the Crate', how: 'Rotate and fit every parcel with no gaps.' },
  route: { name: 'Street Route', how: 'Reach every door in limited steps without meeting the guard.' },
  rail: { name: 'Returns Rail', how: 'Sort the rail by shade in as few swaps as you can.' },
  lights: { name: 'Lighting Cue', how: 'Watch the sequence, play it back. It grows each round.' },
  cards: { name: 'Push Your Luck', how: 'Higher or lower. Bank it before it bites.' },
  style: { name: 'Style Match', how: 'Dress each model to a one-line brief.' },
  clash: { name: 'Word Clash', how: 'Answer before the room makes up its mind.' },
  hide: { name: 'Freeze!', how: 'Move while they look away. Stop when they look.' },
  recut: { name: 'Re-cut', how: 'Find the song in the clip and cut only that.' },
  duel: { name: 'Flaunt Duel', how: 'A different contest every week. Beat your rival’s score.' },
  // v0.8 package games: names and instructions as the package writes them (the intro also shows its tips).
  perfectShot: { name: 'Perfect Shot', how: 'The client wants one pose per photo. Wait until the model strikes it in the middle of the frame, then tap once.' },
  editBay: { name: 'Edit Bay', how: 'Your footage plays once. Hold to cut while something goes wrong, and let go when it is good again.' },
  goingLive: { name: 'Going Live', how: 'Give chat what it asks for before the comment runs out. One action answers everyone who wants it, so a short wait can win a combo.' },
  inSync: { name: 'In Sync', how: 'Your collab partner leads. When a move reaches the ring, press the same move.' },
  storyboard: { name: 'Storyboard', how: 'The pictures of the brand’s ad got mixed up. Tap them in the order the story goes, then watch your ad play.' },
  pitchPerfect: { name: 'Pitch Perfect', how: 'Read the brief. For every line of the post, pick the caption that sounds like one of the voices the brand wants.' },
  commentCheck: { name: 'Comment Check', how: 'Deal with each comment: like the fans, reply to questions and to critics, block trolls and bots.' },
  tableService: { name: 'Table Service', how: 'Tap a dish to put it on your tray, then tap the customer who ordered it. You can carry two at once.' },
  shelfMemory: { name: 'Shelf Memory', how: 'Listen to the order, then tap the same things on the shelf once the bubble closes. Any order is fine.' },
  qualityControl: { name: 'Quality Control', how: 'A batch rolls in. One product is not like the others: tap it before the time runs out.' },
  returnsRail: { name: 'Returns Rail', how: 'Tap one garment, then another, to swap them. Match the order on the card.' },
  flyerRun: { name: 'Flyer Run', how: 'Step to each board to put up a flyer, then reach the door. Do not bump into the people walking past.' },
  styleShowdown: { name: 'Style Showdown', how: 'Each look has a theme of two styles. Pick the top, bottom, shoes and layer that fit it best, then walk the runway.' },
  // v0.8: our own games in the package's style; the names and instructions are their own (the intro shows their tips too).
  quickChange: { name: 'Quick Change', how: 'Count along with the beat. Cut on the move (the clap, the top of the jump, the half-turn, the hand on the lens) and one outfit becomes the next.' },
  mysteryBox: { name: 'Mystery Box', how: 'Shake it, peel the tape, then lift the lid as slowly as you dare: longer pays more, but let go when it creaks or it flies off.' },
  tasteTest: { name: 'Too Hot to Handle', how: 'Bite to heat up, hold the milk to cool down. The hotter, the more views: stay in the x3 edge, but cross it and you cry.' },
  gameClip: { name: 'Clip That', how: 'Every funny moment leaves stars on the strip. A clip saves what is in the gold part. You only have three: grab this one, or wait for more?' },
  flatLay: { name: 'Flat Lay', how: 'Lay out the product and your props to match the three little pictures, then take the photo. More props, more points. Three photos before the light goes.' },
  gotcha: { name: 'Gotcha', how: 'Bait on a string! Hold to reel it in so they follow it onto the X. The closer it is, the more they want it, but if they reach it they grab it.' },
  lastRep: { name: 'Last Rep', how: 'Hold to do reps, let go to bank them and breathe. In the red zone reps count double, but run out and you lose the whole set.' },
  strikeAPose: { name: 'Strike a Pose', how: 'A shadow falls on the paper. Tap the pose that makes it before the shutter goes.' },
  artDirector: { name: 'Art Director', how: 'The director has a look in mind, and a colour can come up twice. Tap a piece to change its colour, take a photo, and read the notes. Find the look in five photos.' },
  stackUp: { name: 'Stack Up', how: 'Build the pile as high as you can before time runs out. Perfect drops in a row pay more and more; a box that lands half off falls.' },
  liveWire: { name: 'Live Wire', how: 'Tap a cable to turn it. Run power from the generator on the left to every stage light on the right, before the headliner is on.' },
  towelToss: { name: 'Towel Toss', how: 'Pull back anywhere on the picture, aim with the path of dots, and let go. Throw each towel into the basket of its colour.' },
  pushYourLuck: { name: 'Push Your Luck', how: 'Turn cards to grow the pot, and bank it before it goes. The first trouble card is a warning; a second one takes most of the pot.' },
  highNote: { name: 'High Note', how: 'Hold to sing higher, let go to sink. Keep the dot on the melody and catch the stars.' },
  popUpPanic: { name: 'Pop-Up Panic', how: 'Close the pop-ups by their X so the customer’s upload can finish. Never press the big button. The green window is real: press its OK.' },
  onTheGrill: { name: 'On the Grill', how: 'Tap an empty spot to start cooking. When the ring turns gold, tap to flip. Gold again, tap to serve. Wait until it sparkles for crispy, but don’t let it burn.' },
  exactChange: { name: 'Exact Change', how: 'Add up the price tags, look at what they paid, and count out the difference. Then tap the customer to hand it over, before they lose patience.' },
  outrun: { name: 'Outrun', how: 'Tap to jump, hold to jump further, stay low under the birds. Jump at the last moment for a close call: a burst of speed. Reach your ride!' },
  damageControl: { name: 'Damage Control', how: 'Mean comments are coming! Tap a face and every comment with that face goes. Clear more at once to win more people back.' },
  soundAlike: { name: 'Sound-Alike', how: 'Drag on the screen to tune your track: across for pitch, up and down for volume. Hold it on the evidence until it locks.' },
  sneakIn: { name: 'Sneak In', how: 'Every step you take, the guards take one too. Red outlines are where their light falls next: step anywhere else and reach the door.' },
  hereKitty: { name: 'Here, Kitty', how: 'Look in a bush. A wrong one shows how many steps away your pet is (diagonals count as one). Later it creeps a step as you look, so old numbers go grey: they can be one off.' },
  doubleAct: { name: 'Double Act', how: 'You post for two audiences now. Tap the left or right side to change that side’s lane. Catch the hearts, dodge the storm clouds.' },
  freshCoat: { name: 'Fresh Coat', how: 'Your patch starts in the top-left corner. Pick a colour and it takes every neighbour of that colour. Reach a white plus for extra paint. Cover the whole billboard before it runs out.' },
  copycat: { name: 'Copycat', how: 'Watch the routine, dance it back in the same rhythm, then add a move of your own. It keeps growing, so keep the beat.' },
  merchDrop: { name: 'Merch Drop', how: 'Tap a switch to turn it. Send every parcel to the van with its colour and shape. The NEXT sign shows what drops next. Sparkling ones are express: a bit faster, and worth three.' },
  cutAlong: { name: 'Cut Along', how: 'Hold to cut and slide up or down to steer. Keep the scissors on the chalk line, through all three pieces.' },
  beadByBead: { name: 'Bead by Bead', how: 'Draw a line through three or more touching beads of the same colour to sew them on. Finish all three parts of the gown.' },
  pieFight: { name: 'Pie Fight', how: 'Someone pops up in a window? Pie them! But never, ever Grandma. If they hold a pie, get them before they throw it at you.' },
  keepItSpinning: { name: 'Keep It Spinning', how: 'Tap a plate when it starts to wobble, and it spins again. Don’t let any fall: more plates join the show.' },
  iceRun: { name: 'Ice Run', how: 'It’s all ice: swipe to push off, and you slide until something stops you. Reach the flag in every room before the timer ends.' },
  finalBoss: { name: 'Final Boss', how: 'Drag anywhere to steer your ship; it fires by itself. Dodge the pink shots and stay level with the boss to hurt it.' },
  packItIn: { name: 'Pack It In', how: 'Drag everything into the suitcase and leave no gaps. Tap a piece to turn it. Close all three cases before the taxi comes.' },
  grandTour: { name: 'Grand Tour', how: 'Start at the pink hotel and draw one line through every stop. You can’t cross your own line or visit a stop twice.' },
  keepyUppy: { name: 'Keepy-Uppy', how: 'Tap the ball before it lands. Touch it on the left and it flies right, touch it on the right and it flies left. Aim for the stars.' },
  summit: { name: 'Summit', how: 'Tap a hold inside your reach to climb to it. Your grip runs out while you hang, so keep moving and pick a good way up.' },
};

/** Which game each action plays. Find the pet searches the streets (OPEN: no game was designed for it). */
/** v0.8: the twelve actions of the mini-game package play its games; every other action keeps its own until the package's variants arrive. */
export const ACTION_GAME: Record<string, GameId> = {
  photo: 'perfectShot', 'short-video': 'editBay', 'outfit-transition': 'quickChange', 'game-clip': 'gameClip', 'prank-video': 'gotcha', 'taste-test': 'tasteTest', 'workout-challenge': 'lastRep', livestream: 'goingLive', collab: 'inSync', 'brand-deal': 'storyboard', gifted: 'flatLay', unboxing: 'mysteryBox',
  'thrift-flip': 'cutAlong', 'couture-reveal': 'beadByBead', 'pie-fight': 'pieFight', 'comedy-special': 'keepItSpinning', 'speedrun': 'iceRun', 'boss-fight': 'finalBoss', 'pack-with-me': 'packItIn', 'city-in-a-day': 'grandTour', 'keepy-uppy': 'keepyUppy', 'summit-climb': 'summit',
  'convenience-store': 'shelfMemory', 'waiting-tables': 'tableService', factory: 'qualityControl', 'boutique-shift': 'returnsRail', 'paid-photoshoot': 'strikeAPose',
  'lookbook-shoot': 'artDirector', 'charity-drive': 'stackUp', 'festival-crew': 'liveWire', 'flyer-promo': 'flyerRun', 'casino-promo': 'pushYourLuck',
  'open-mic': 'highNote', 'internet-cafe': 'popUpPanic', 'gym-front-desk': 'towelToss', 'street-food-stall': 'onTheGrill',
  moderation: 'commentCheck',
  'hide-from-haters': 'outrun', 'damage-control': 'damageControl', 'copyright-appeal': 'soundAlike', 'sneak-landmark': 'sneakIn', 'find-pet': 'hereKitty',
  expansion: 'doubleAct', 'rebrand-reveal': 'freshCoat', 'runway-walk': 'styleShowdown', 'dance-off': 'copycat', duel: 'duel', 'popup-stall': 'exactChange', 'merch-drop': 'merchDrop',
};

export type TwistId = 'rush' | 'mirror' | 'long';

export const TWISTS: Record<TwistId, { name: string; note: string; bonus: number }> = {
  rush: { name: 'Rush hour', note: 'Everything is faster. Pays 20% more.', bonus: 1.2 },
  mirror: { name: 'Mirror day', note: 'Something is reversed. Pays 25% more.', bonus: 1.25 },
  long: { name: 'Director’s cut', note: 'A longer round. Pays 30% more.', bonus: 1.3 },
};

/** The twists each game really changes (a game never gets a twist it can't show). */
export const GAME_TWISTS: Partial<Record<GameId, TwistId[]>> = {
  shot: ['rush', 'long'], edit: ['rush', 'mirror', 'long'], live: ['rush', 'mirror', 'long'], duet: ['rush', 'mirror', 'long'],
  brief: ['rush', 'mirror', 'long'], unbox: ['rush', 'long'], change: ['rush', 'mirror', 'long'], cafe: ['rush', 'long'],
  belt: ['rush', 'mirror', 'long'], pack: ['rush', 'long'], route: ['rush', 'mirror', 'long'], rail: ['rush', 'mirror', 'long'],
  lights: ['rush', 'mirror', 'long'], cards: ['mirror'], style: ['rush', 'long'], clash: ['rush', 'long'], hide: ['rush', 'long'], recut: ['rush', 'long'],
  // our kit games (public/minigames-ct/src/kit.js) all know Rush hour: less time and a harder level
  strikeAPose: ['rush'], artDirector: ['rush'], stackUp: ['rush'], liveWire: ['rush'], towelToss: ['rush'],
  pushYourLuck: ['rush'], highNote: ['rush'], popUpPanic: ['rush'], onTheGrill: ['rush'], exactChange: ['rush'],
  outrun: ['rush'], damageControl: ['rush'], soundAlike: ['rush'], sneakIn: ['rush'], hereKitty: ['rush'],
  doubleAct: ['rush'], freshCoat: ['rush'], copycat: ['rush'], merchDrop: ['rush'], storyboard: ['rush'],
  gameClip: ['rush'], flatLay: ['rush'], lastRep: ['rush'], tasteTest: ['rush'],
  cutAlong: ['rush'], beadByBead: ['rush'], pieFight: ['rush'], keepItSpinning: ['rush'], iceRun: ['rush'], finalBoss: ['rush'], packItIn: ['rush'], grandTour: ['rush'], keepyUppy: ['rush'], summit: ['rush'],
};

/** The weekly Flaunt Duel: three contests that take turns. SAFE TO EDIT (package games or ours). */
export const DUEL_GAMES: GameId[] = ['styleShowdown', 'copycat', 'damageControl'];

/** The game a play really is: the duel stands for this week's contest. */
export const contestOf = (game: GameId, week: number): GameId => (game === 'duel' ? DUEL_GAMES[week % DUEL_GAMES.length] : game);

/** Mastery ranks by three-star runs. */
export const RANKS: { name: string; threes: number }[] = [
  { name: 'Unranked', threes: 0 },
  { name: 'Bronze', threes: 3 },
  { name: 'Silver', threes: 10 },
  { name: 'Gold', threes: 25 },
  { name: 'Platinum', threes: 60 },
];

// ── v0.8: the mini-game package (Clout Tycoon mini-games, installed in public/minigames/) ──
// Plain-JavaScript games that attach to window.MiniGames; flow/minigames/PackageGame.tsx loads and mounts them.
// They have no daily twists (GAME_TWISTS leaves them out). Never edit the package's files: replace them.

/**
 * Our id → the package's global (MiniGames.<global>) and file (public/minigames/src/<file>.js).
 * `own`: one of our games in the package's style, in public/minigames-ct/src/ (safe to edit, unlike the package).
 */
export const PACKAGE_GAMES: Partial<Record<GameId, { global: string; file: string; own?: boolean }>> = {
  perfectShot: { global: 'perfectShot', file: 'perfect-shot' },
  editBay: { global: 'editBay', file: 'edit-bay' },
  goingLive: { global: 'goingLive', file: 'going-live' },
  inSync: { global: 'inSync', file: 'in-sync' },
  // no longer played: the brand deal is Storyboard now (ADR-073); kept so it can come back by changing ACTION_GAME
  pitchPerfect: { global: 'pitchPerfect', file: 'pitch-perfect' },
  commentCheck: { global: 'commentCheck', file: 'comment-check' },
  tableService: { global: 'tableService', file: 'table-service' },
  shelfMemory: { global: 'shelfMemory', file: 'shelf-memory' },
  qualityControl: { global: 'qualityControl', file: 'quality-control' },
  returnsRail: { global: 'returnsRail', file: 'returns-rail' },
  flyerRun: { global: 'flyerRun', file: 'flyer-run' },
  styleShowdown: { global: 'styleShowdown', file: 'style-showdown' },
  quickChange: { global: 'quickChange', file: 'quick-change', own: true },
  mysteryBox: { global: 'mysteryBox', file: 'mystery-box', own: true },
  tasteTest: { global: 'tasteTest', file: 'taste-test', own: true },
  gameClip: { global: 'gameClip', file: 'game-clip', own: true },
  flatLay: { global: 'flatLay', file: 'flat-lay', own: true },
  gotcha: { global: 'gotcha', file: 'gotcha', own: true },
  lastRep: { global: 'lastRep', file: 'last-rep', own: true },
  strikeAPose: { global: 'strikeAPose', file: 'strike-a-pose', own: true },
  artDirector: { global: 'artDirector', file: 'art-director', own: true },
  stackUp: { global: 'stackUp', file: 'stack-up', own: true },
  liveWire: { global: 'liveWire', file: 'live-wire', own: true },
  towelToss: { global: 'towelToss', file: 'towel-toss', own: true },
  pushYourLuck: { global: 'pushYourLuck', file: 'push-your-luck', own: true },
  highNote: { global: 'highNote', file: 'high-note', own: true },
  popUpPanic: { global: 'popUpPanic', file: 'pop-up-panic', own: true },
  onTheGrill: { global: 'onTheGrill', file: 'on-the-grill', own: true },
  exactChange: { global: 'exactChange', file: 'exact-change', own: true },
  outrun: { global: 'outrun', file: 'outrun', own: true },
  damageControl: { global: 'damageControl', file: 'damage-control', own: true },
  soundAlike: { global: 'soundAlike', file: 'sound-alike', own: true },
  sneakIn: { global: 'sneakIn', file: 'sneak-in', own: true },
  hereKitty: { global: 'hereKitty', file: 'here-kitty', own: true },
  doubleAct: { global: 'doubleAct', file: 'double-act', own: true },
  freshCoat: { global: 'freshCoat', file: 'fresh-coat', own: true },
  copycat: { global: 'copycat', file: 'copycat', own: true },
  merchDrop: { global: 'merchDrop', file: 'merch-drop', own: true },
  storyboard: { global: 'storyboard', file: 'storyboard', own: true },
  cutAlong: { global: 'cutAlong', file: 'cut-along', own: true },
  beadByBead: { global: 'beadByBead', file: 'bead-by-bead', own: true },
  pieFight: { global: 'pieFight', file: 'pie-fight', own: true },
  keepItSpinning: { global: 'keepItSpinning', file: 'keep-it-spinning', own: true },
  iceRun: { global: 'iceRun', file: 'ice-run', own: true },
  finalBoss: { global: 'finalBoss', file: 'final-boss', own: true },
  packItIn: { global: 'packItIn', file: 'pack-it-in', own: true },
  grandTour: { global: 'grandTour', file: 'grand-tour', own: true },
  keepyUppy: { global: 'keepyUppy', file: 'keepy-uppy', own: true },
  summit: { global: 'summit', file: 'summit', own: true },
};

/**
 * The most seconds one round may take (an average player needs 15 to 41). Our kit games stop themselves at their own `time`,
 * which may never be higher (public/minigames-ct/src/kit.js K.MAX; a test checks both).
 */
export const ROUND_LIMIT = 45;

/**
 * Package games whose hardest levels run far past ROUND_LIMIT (more customers, more walking in). Their level stops
 * here, because the package itself is never edited. Measured with an average player: Shelf Memory took 91 s at level 1
 * and takes about 45 s at this one; Style Showdown 58 s and about 44 s. SAFE TO EDIT.
 */
export const PACKAGE_LEVEL_MAX: Partial<Record<GameId, number>> = { shelfMemory: 0.24, styleShowdown: 0.45 };

/** The package's ten background pictures (public/minigames/art/<name>.png). */
export const PACKAGE_ART = [
  'beach-day', 'boutique-day', 'cafe-day', 'cafe-terrace-day', 'city-park-afternoon', 'convenience-store-day',
  'night-market-evening', 'public-park-day', 'rooftop-evening', 'stores-day',
] as const;

/**
 * v0.8 (lead, Dec 18): every package background is drawn by the scene engine for where the player is and the
 * time of day, in place of the package's fixed pictures (the package's pictures are the same engine's places).
 * - `pic`: the picture name the game asks for (content games are given it as their `place`).
 * - `at`: 'post' = the post's place (home or location), 'home' = the player's home, else the engine's place id.
 * - `slot`: a fixed day slot (night moderation happens at night); otherwise the slot being played.
 * - `backdrop: 'pattern'` (draft, Dec 21): a calm patterned background in the theme's colours instead of the
 *   busy picture, so the game's own pieces stand out. `pattern` picks the marks (dots by default).
 *   Turn it on or off for a game by changing this one value.
 * - `backdrop: 'drawn'` (Dec 22, ADR-072): the calm shop wall from our art kit (`art.js`), for Shelf Memory.
 * Quality Control, Clip That (a game screen) and Flat Lay (a table from above) draw their own, so they have none. SAFE TO EDIT.
 */
export type BackdropPattern = 'dots' | 'stripes' | 'checker';
export const PACKAGE_BACKDROP: Partial<Record<GameId, { pic: string; at: string; slot?: number; backdrop?: 'scene' | 'pattern' | 'drawn'; pattern?: BackdropPattern }>> = {
  perfectShot: { pic: 'ct-post-place', at: 'post' },
  editBay: { pic: 'ct-post-place', at: 'post' },
  goingLive: { pic: 'ct-post-place', at: 'post' },
  inSync: { pic: 'ct-post-place', at: 'post' },
  pitchPerfect: { pic: 'ct-post-place', at: 'post' },
  storyboard: { pic: 'ct-post-place', at: 'post' },
  commentCheck: { pic: 'ct-home', at: 'home', slot: 3 },
  tableService: { pic: 'cafe-day', at: 'cafe' },
  shelfMemory: { pic: 'convenience-store-day', at: 'convenience-store', backdrop: 'drawn' },
  returnsRail: { pic: 'boutique-day', at: 'boutique' },
  styleShowdown: { pic: 'boutique-day', at: 'boutique' },
  flyerRun: { pic: 'night-market-evening', at: 'night-market' },
  quickChange: { pic: 'ct-post-place', at: 'post' },
  mysteryBox: { pic: 'ct-post-place', at: 'post' },
  tasteTest: { pic: 'ct-post-place', at: 'post' },
  gotcha: { pic: 'ct-post-place', at: 'post' },
  lastRep: { pic: 'ct-post-place', at: 'post' },
  keepyUppy: { pic: 'ct-post-place', at: 'post' },
  // jobs, weekly things and one-offs: each at its own place (pop-ups, waves, the museum board and the two roads draw their own)
  strikeAPose: { pic: 'ct-strike-a-pose', at: 'museum' },
  artDirector: { pic: 'ct-art-director', at: 'boutique' },
  stackUp: { pic: 'ct-stack-up', at: 'public-park' },
  liveWire: { pic: 'ct-live-wire', at: 'city-park', slot: 2 },
  towelToss: { pic: 'ct-towel-toss', at: 'gym' },
  pushYourLuck: { pic: 'ct-push-your-luck', at: 'hotel-lobby' },
  highNote: { pic: 'ct-high-note', at: 'rooftop', slot: 2 },
  onTheGrill: { pic: 'ct-on-the-grill', at: 'night-market' },
  exactChange: { pic: 'ct-exact-change', at: 'stores' },
  outrun: { pic: 'ct-outrun', at: 'city-park' },
  damageControl: { pic: 'ct-damage-control', at: 'home' },
  hereKitty: { pic: 'ct-here-kitty', at: 'garden' },
  freshCoat: { pic: 'ct-fresh-coat', at: 'stores' },
  copycat: { pic: 'ct-copycat', at: 'night-market', slot: 2 },
  merchDrop: { pic: 'ct-merch-drop', at: 'stores' },
};

/**
 * Fallback if the scene engine can't draw: the content games' background from the post's place: the package's own picture of the same place, or the
 * closest one. Places missing here use the game's default. SAFE TO EDIT.
 */
export const PACKAGE_PLACE: Record<string, string> = {
  'city-park': 'city-park-afternoon', 'public-park': 'public-park-day', park: 'public-park-day', garden: 'public-park-day', camping: 'public-park-day',
  beach: 'beach-day', waterfront: 'beach-day',
  stores: 'stores-day', street: 'stores-day', landmark: 'stores-day', 'shopping-mall': 'stores-day', 'mystery-van': 'stores-day',
  'cafe-terrace': 'cafe-terrace-day', cafe: 'cafe-terrace-day', restaurant: 'cafe-terrace-day', bakery: 'cafe-terrace-day', 'pizza-place': 'cafe-terrace-day',
  'night-market': 'night-market-evening', rooftop: 'rooftop-evening',
  boutique: 'boutique-day', thrift: 'boutique-day', florist: 'boutique-day',
};

/**
 * Content games played at the player's home (Dec 21, gameplay fix): nobody walks through the flat and no animal
 * crosses the shot (Perfect Shot's passers-by and pets, Edit Bay's passers-by and pet bloopers), and the
 * home picture behind them has no pets. Going Live keeps the player's own pet: showing it is one of chat's asks.
 * SAFE TO EDIT: remove a game to bring its passers-by back.
 */
export const QUIET_AT_HOME: GameId[] = ['perfectShot', 'editBay', 'shot'];
