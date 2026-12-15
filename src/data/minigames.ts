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
  | 'style' | 'clash' | 'hide' | 'recut' | 'duel';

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
};

/** Which game each action plays. Gifted posts are photos; Find the pet searches the streets (OPEN: no game was designed for it). */
export const ACTION_GAME: Record<string, GameId> = {
  photo: 'shot', 'short-video': 'edit', 'outfit-transition': 'edit', 'game-clip': 'shot', 'prank-video': 'hide', 'taste-test': 'unbox', 'workout-challenge': 'duet', livestream: 'live', collab: 'duet', 'brand-deal': 'brief', gifted: 'shot', unboxing: 'unbox',
  'convenience-store': 'change', 'waiting-tables': 'cafe', factory: 'belt', 'boutique-shift': 'rail', 'paid-photoshoot': 'shot',
  'lookbook-shoot': 'style', 'charity-drive': 'pack', 'festival-crew': 'lights', 'flyer-promo': 'route', 'casino-promo': 'cards',
  'open-mic': 'duet', 'internet-cafe': 'belt', 'gym-front-desk': 'lights', 'street-food-stall': 'cafe',
  moderation: 'mod',
  'hide-from-haters': 'hide', 'damage-control': 'clash', 'copyright-appeal': 'recut', 'sneak-landmark': 'hide', 'find-pet': 'route',
  expansion: 'edit', 'rebrand-reveal': 'edit', 'runway-walk': 'style', 'dance-off': 'duet', duel: 'duel', 'popup-stall': 'cafe', 'merch-drop': 'pack',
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
