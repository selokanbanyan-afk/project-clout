// ─────────────────────────────────────────────────────────────
// THE COLD OPEN, "Overboard" (M13, plan step 2). Text only, no logic.
//
// Seven story cards before the creator, then the title card, then (after
// Start Day 1) the bridge card. The player has no face yet: they are never
// drawn and are called "you". Royale's lines avoid pronouns on purpose.
//
// The cold open is a cutscene (src/story/cinema: its own pixel-art places,
// shots and people). Here are only its words and what is drawn over the
// picture (`screen`): the LIVE badge, its jump at "Content!", the phone.
// Text marks: *italic*, **bold**, ^^the shout^^ (pops in when Royale says it).
// Tokens: {rival}, {rival.handle} (filled from the game, like Brian's messages).
// `backdrop` and `person` are for the plain StoryCard (the bridge and the
// story cards in the tutorial); the cold open doesn't use them.
//
// SAFE TO EDIT: every text here is a PLACEHOLDER (the lead writes the story).
// The cutscene package may replace how these are shown (lead, Dec 18).
// ─────────────────────────────────────────────────────────────

export type StoryBackdrop = { place: string; night: boolean; zoom?: 'wide' | 'close'; flash?: boolean } | 'post' | 'dark';

export type StoryCardDef = {
  id: string;
  backdrop: StoryBackdrop;
  /** Who is drawn (a person id, 'royale' for the story cast), or nobody. */
  person?: { id: string; expression?: string; pose?: string };
  text: string;
  /** Card 6: the post that is shown. */
  post?: { handle: string; caption: string; views: string };
  /** The button; Next unless set. */
  button?: string;
  /** Drawn over the cutscene: the LIVE badge, its jump at "Content!" ('boom'), the phone with the post ('phone'). */
  screen?: ('live' | 'boom' | 'phone')[];
};

export const COLD_OPEN: StoryCardDef[] = [
  { id: 'overboard-1', backdrop: 'dark',
    text: '**The last night of winter.** Out on the water, the *Clout Nine* is lit up like a phone screen at 3 a.m. It\'s Royale\'s end-of-season party. Thirty million followers are watching.' },
  { id: 'overboard-2', backdrop: 'dark',
    text: 'You\'re not a guest. You\'re a temp waiter, carrying a tower of champagne. Your phone is full of videos you\'ve never posted. *One day*, you tell yourself. Not tonight.' },
  { id: 'overboard-3', backdrop: 'dark', screen: ['live'],
    text: 'Royale is live. Royale is *always* live. The chat is flying: *"MOTHER"*, *"who\'s the waiter lol"*. You step around the ring light, and your foot finds the livestream cable.' },
  { id: 'overboard-4', backdrop: 'dark', screen: ['live', 'boom'],
    text: 'Thirty glasses of champagne. Most of it lands on Royale. The stream goes silent. Then Royale looks into the camera and smiles: ^^"Content!"^^' },
  { id: 'overboard-5', backdrop: 'dark',
    text: 'Security doesn\'t even put down their drinks. You go over the rail. The water is very, very cold.' },
  { id: 'overboard-6', backdrop: 'post', screen: ['phone'], post: { handle: '{rival.handle}', caption: 'yacht waiter gets YEETED 💀', views: '40M' },
    text: '{rival} got it all on camera, and posted it first. ***yacht waiter gets YEETED 💀*** By morning: 40 million views. Top comment: *"LMFAOOO what an idiot!"* You\'re fired, unpaid, and your phone has a crack right across the middle.' },
  { id: 'overboard-7', backdrop: 'dark',
    text: '3 a.m. on the dock. Soaked. Nowhere to go. Then a voice: *"…Bro?? It IS you. Good god, you\'re soaked. Come on, I\'ve got a spare room above a bakery. Smells amazing, floor\'s a bit warm."* It\'s Brian. You haven\'t talked in years.' },
];

/** After card 7: the title card, then the creator. */
/** The title line is "small: big" ("But first:" over "who are you?"). */
export const WHO_ARE_YOU: StoryCardDef = { id: 'who-are-you', backdrop: 'dark', text: 'But first: who are you?', button: 'Create your character' };

/** After Start Day 1, over the Studio. Its button starts D1-1. */
export const BRIDGE: StoryCardDef = {
  id: 'bridge', backdrop: { place: 'home', night: false },
  text: '**Spring 1, year 1.** You wake up in Brian\'s spare room. The radiator clanks. Downstairs, someone is already making bread. Your phone buzzes. Then it buzzes again. Then it doesn\'t stop.',
  button: 'Check phone',
};
