// ─────────────────────────────────────────────────────────────
// MINI-GAMES (Milestone 6, v0.5). Every manual action plays one.
// Rules and scoring come from the two-shot build; the look is our
// own wireframe (no art from that build).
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
  | 'quickChange' | 'mysteryBox' | 'tasteTest' | 'gameClip' | 'flatLay' | 'gotcha' | 'lastRep';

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
  mysteryBox: { name: 'Mystery Box', how: 'Shake it when it rattles, then hold to peel the tape and lift the lid. Let go in the gold zone: suspense is the content.' },
  tasteTest: { name: 'Too Hot to Handle', how: 'Bite through every dish and keep the heat in the gold band. A bite\'s heat comes a moment later; hold Sip to cool down, but the milk runs out.' },
  gameClip: { name: 'Clip That', how: 'Something funny will happen. The Clip button saves the last few seconds, so clip after the moment and your reaction, before they slide out of the replay.' },
  flatLay: { name: 'Flat Lay', how: 'Lay the brand\'s product out with your props, seen from above. Meet the brand\'s asks before the light goes, then take the photo.' },
  gotcha: { name: 'Gotcha', how: 'Spring the prank when they stand on the X, never while they look at the camera. Then reveal it while their reaction peaks.' },
  lastRep: { name: 'Last Rep', how: 'Hold to push, let go to breathe. Reps come faster while you\'re fresh. Run out completely and you burn out. Hit the number before the clock runs out.' },
};

/** Which game each action plays. Find the pet searches the streets (OPEN: no game was designed for it). */
/** v0.8: the twelve actions of the mini-game package play its games; every other action keeps its own until the package's variants arrive. */
export const ACTION_GAME: Record<string, GameId> = {
  photo: 'perfectShot', 'short-video': 'editBay', 'outfit-transition': 'quickChange', 'game-clip': 'gameClip', 'prank-video': 'gotcha', 'taste-test': 'tasteTest', 'workout-challenge': 'lastRep', livestream: 'goingLive', collab: 'inSync', 'brand-deal': 'pitchPerfect', gifted: 'flatLay', unboxing: 'mysteryBox',
  'convenience-store': 'shelfMemory', 'waiting-tables': 'tableService', factory: 'qualityControl', 'boutique-shift': 'returnsRail', 'paid-photoshoot': 'shot',
  'lookbook-shoot': 'style', 'charity-drive': 'pack', 'festival-crew': 'lights', 'flyer-promo': 'flyerRun', 'casino-promo': 'cards',
  'open-mic': 'duet', 'internet-cafe': 'belt', 'gym-front-desk': 'lights', 'street-food-stall': 'cafe',
  moderation: 'commentCheck',
  'hide-from-haters': 'hide', 'damage-control': 'clash', 'copyright-appeal': 'recut', 'sneak-landmark': 'hide', 'find-pet': 'route',
  expansion: 'edit', 'rebrand-reveal': 'edit', 'runway-walk': 'styleShowdown', 'dance-off': 'duet', duel: 'duel', 'popup-stall': 'cafe', 'merch-drop': 'pack',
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
};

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
};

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
 * Quality Control, Clip That (a game screen) and Flat Lay (a table from above) draw their own, so they have none. SAFE TO EDIT.
 */
export const PACKAGE_BACKDROP: Partial<Record<GameId, { pic: string; at: string; slot?: number }>> = {
  perfectShot: { pic: 'ct-post-place', at: 'post' },
  editBay: { pic: 'ct-post-place', at: 'post' },
  goingLive: { pic: 'ct-post-place', at: 'post' },
  inSync: { pic: 'ct-post-place', at: 'post' },
  pitchPerfect: { pic: 'ct-post-place', at: 'post' },
  commentCheck: { pic: 'ct-home', at: 'home', slot: 3 },
  tableService: { pic: 'cafe-day', at: 'cafe' },
  shelfMemory: { pic: 'convenience-store-day', at: 'convenience-store' },
  returnsRail: { pic: 'boutique-day', at: 'boutique' },
  styleShowdown: { pic: 'boutique-day', at: 'boutique' },
  flyerRun: { pic: 'night-market-evening', at: 'night-market' },
  quickChange: { pic: 'ct-post-place', at: 'post' },
  mysteryBox: { pic: 'ct-post-place', at: 'post' },
  tasteTest: { pic: 'ct-post-place', at: 'post' },
  gotcha: { pic: 'ct-post-place', at: 'post' },
  lastRep: { pic: 'ct-post-place', at: 'post' },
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
