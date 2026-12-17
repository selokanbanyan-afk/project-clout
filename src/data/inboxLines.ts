// ─────────────────────────────────────────────────────────────
// INBOX LINES (M11 S3): what people write to the player, and the
// replies the player can pick (there is no text field: brief
// decision 9, package board 26).
//
// PLACEHOLDER text in the voice of the Social v1 boards (S-D10);
// the team rewrites it when ready. SAFE TO EDIT: any line, any
// reply label, and the bond each reply gives or costs.
//
// `{name}` in the rival's and Best Friend's lines is the player's
// handle. A line is picked by a fixed hash, not a random roll.
// ─────────────────────────────────────────────────────────────

import type { MessageKind } from '../game/types';

/** Why a collab was refused, in their words. */
export const COLLAB_NO: Record<'danger' | 'hot' | 'haters' | 'booked' | 'unsure', string[]> = {
  // S-D6: in Danger Heat everyone says no, a Close friend included.
  danger: [
    'love you, but your Heat is at Danger right now. my manager would faint. after it cools?',
    'not touching a collab while your comments are on fire. sorry!! ask me again later',
  ],
  hot: ['your Heat is a lot right now. maybe in a few days?', 'things look a bit spicy for you. rain check?'],
  haters: ['your comments would scare my audience, sorry', 'my followers saw your comments and got nervous. not this time'],
  booked: ['fully booked this week!! next one is yours', 'ugh, no time this week. next time for sure'],
  unsure: ["not sure yet, sorry. let's get to know each other first?", 'maybe later? i barely know your stuff yet'],
};

export const COLLAB_YES = ["yes!! let's shoot. collab is ready in your Action tab", 'in. bring snacks. collab is ready in your Action tab'];

/** A Beloved creator unfollowing when the player's reputation falls (S-D8). */
export const UNFOLLOW = [
  "hey. unfollowing for now. your feed's a lot lately. no hard feelings",
  'taking a break from your posts. i hope things calm down for you',
  "had to unfollow, my followers kept asking about your drama. sorry",
];

/** The player unfollowed their rival or their Best Friend (played for laughs). */
export const RIVAL_UNFOLLOWED = [
  'unfollowed me? bold. i screenshotted it. for my records.',
  'you unfollowed me. i will be thinking about this at every red light.',
];
export const BFF_UNFOLLOWED = [
  'did you just UNFOLLOW me??? i am telling your mum',
  'my phone says you unfollowed me. my phone is wrong. right??',
];

export type ReplyDef = {
  id: string;
  label: string;
  /** Bond change with the sender. */
  bond: number;
  /** Their answer (one is picked). */
  answers: string[];
  /** Follow them again (a misclick). */
  refollow?: boolean;
  /** Turn their request down (it leaves the Goals board). */
  declineRequest?: boolean;
  /** S4: book the hangout they invited you to (for the day in the message). */
  book?: boolean;
  /** S4: answer a spark: start dating talk, or stay friends for a while. */
  spark?: 'date' | 'friends';
};

/** Reply choices by message kind: two or three each. */
export const REPLIES: Record<MessageKind, ReplyDef[]> = {
  collabYes: [
    { id: 'go', label: "Let's go!", bond: 1, answers: ['see you there!!'] },
    { id: 'ok', label: 'Cool, thanks', bond: 0, answers: ['👍'] },
  ],
  collabNo: [
    { id: 'noWorries', label: 'No worries!', bond: 1, answers: ['you are the best. next time for real'] },
    { id: 'yourLoss', label: 'Your loss', bond: -4, answers: ['wow. ok.', 'noted.'] },
    { id: 'ignore', label: 'Ignore', bond: 0, answers: [] },
  ],
  unfollow: [
    { id: 'fair', label: 'Fair enough', bond: 0, answers: ['thanks for getting it. take care'] },
    { id: 'better', label: "I'll do better", bond: 2, answers: ['i hope so. i liked your old stuff'] },
    { id: 'bye', label: 'Bye then', bond: -5, answers: ['wow. ok.'] },
  ],
  request: [
    { id: 'onIt', label: 'On it!', bond: 1, answers: ['yay!! no rush. well, some rush'] },
    { id: 'cantNow', label: "Can't this time", bond: -1, answers: ['no worries, maybe next time'], declineRequest: true },
  ],
  thanks: [
    { id: 'anytime', label: 'Anytime!', bond: 1, answers: ['🫶'] },
    { id: 'payMe', label: 'You owe me one', bond: 0, answers: ['adding it to my tab. my tab is long'] },
  ],
  rivalUnfollowed: [
    { id: 'misclick', label: 'Misclick', bond: 0, answers: ['sure. a "misclick". i will allow it.'], refollow: true },
    { id: 'meantIt', label: 'I meant it', bond: -5, answers: ['cool cool cool. my followers will hear about this. in a vague post.'] },
  ],
  bffUnfollowed: [
    { id: 'misclick', label: 'Misclick, sorry!', bond: 0, answers: ['phew. i had already drafted a sad post'], refollow: true },
    { id: 'phase', label: "It's a phase", bond: -10, answers: ['i am still liking every post. out of spite.'] },
  ],
  // ── S4 ──
  hangoutNo: [
    { id: 'okay', label: 'Another time!', bond: 0, answers: ['for sure 🫶'] },
    { id: 'sulk', label: 'Fine.', bond: -2, answers: ['ok?? dramatic'] },
  ],
  invite: [
    { id: 'in', label: "I'm in!", bond: 0, answers: ['yay!! see you there'], book: true },
    { id: 'cant', label: "Can't, sorry", bond: 0, answers: ['next time then'] },
  ],
  missed: [
    { id: 'sorry', label: 'So sorry!', bond: 1, answers: ['ok. you owe me a coffee'] },
    { id: 'busy', label: 'Got busy', bond: -1, answers: ['yeah. i noticed.'] },
  ],
  spark: [
    { id: 'date', label: 'Like a date?', bond: 1, answers: ['...yeah. like a date.', 'maybe. yes. a date.'], spark: 'date' },
    { id: 'friends', label: 'As friends!', bond: 0, answers: ['totally. friends. obviously.', 'right! yes. friends.'], spark: 'friends' },
  ],
  officialYes: [
    { id: 'happy', label: '🥰', bond: 1, answers: ['ok i am going to scream into a pillow now'] },
  ],
  officialNo: [
    { id: 'okay', label: "That's okay", bond: 0, answers: ['thank you for getting it. still want to hang out?'] },
  ],
  breakup: [
    { id: 'okay', label: 'Take care', bond: 0, answers: ['you too.'] },
  ],
  theyEnded: [
    { id: 'okay', label: 'I understand', bond: 1, answers: ['thank you. really.'] },
    { id: 'hurt', label: 'Wow.', bond: -3, answers: ['i know. sorry.'] },
  ],
  rivalCouple: [
    { id: 'thanks', label: 'Thanks?', bond: 1, answers: ['you are welcome. i guess.'] },
    { id: 'jealous', label: 'Jealous?', bond: -2, answers: ['absolutely not. goodbye.'] },
  ],
  bffCheckIn: [
    { id: 'love', label: 'Love you!', bond: 1, answers: ['love you more. go drink water'] },
    { id: 'fine', label: "I'm fine", bond: 0, answers: ['ok. i am here if not'] },
  ],
  bffStory: [
    { id: 'yes', label: 'Of course!', bond: 2, answers: ['best friend ever. objectively.'] },
    { id: 'busy', label: 'Busy, sorry', bond: -1, answers: ['ok. no worries. kind of worries.'] },
  ],
};

/** A note under a finished conversation. */
export const NO_REPLY_NEEDED = 'No reply needed.';

// ── S4 ──

export const HANGOUT_NO = ['ugh, not today. rain check?', 'cannot today, sorry!!', 'maybe another day?'];
export const HANGOUT_NO_DANGER = ["love you but i can't be seen with you right now. let it cool down?"];
/** `{spot}` is the spot's name. */
export const INVITE = ['{spot} tomorrow? my treat. kind of.', 'free tomorrow? {spot}?', 'need a break. {spot} tomorrow?'];
export const MISSED = ['waited for you at {spot}. you ok?', 'so... {spot}? no?'];
export const SPARK = ['that was... nice. again sometime, just us?', 'today was really fun. like, really fun. again soon?'];
export const OFFICIAL_YES = ['YES. obviously yes. i have been waiting.', "yes!! ok. we're a thing. wow."];
export const OFFICIAL_NO = ["i really like you. i'm just not ready for that yet.", "can we keep it like this a bit longer?"];
export const BREAKUP_SENT = ['i understand. thank you for being honest.'];
export const THEY_ENDED = ["i think we should stop seeing each other. it's not working anymore.", "i'm ending it. i'm sorry."];
export const RIVAL_COUPLE = ['saw your couple post. cute. i would have done it better.', 'congrats i guess. the lighting was bad.'];

/** The Best Friend checking in, once each. `{name}` is the player's handle. */
export const BFF_CHECK_IN: Record<string, string[]> = {
  tier: ['{name} is a {tier} now?? i am telling everyone at the bakery'],
  hot: ['your comments are spicy today. you ok?'],
  danger: ['hey. the internet is being a lot. want me to come over?'],
  debt: ['lunch is on me this week. no arguing.'],
  collab: ['first collab!! you are basically famous'],
  fall: ['people are being mean about you. i still think you are the best'],
};

/** The Best Friend's story: five beats, a few days apart (`Beat`). */
export const BFF_STORY = [
  { kind: 'message', text: 'BIG NEWS. i am opening a weekend bake stall. cookies. cat not included.' },
  { kind: 'request', text: 'could you post from the city street this week? the stall is right there and nobody knows it yet' },
  { kind: 'invite', text: 'opening day tomorrow!! come to the stall? coffee on me', spot: 'coffee' },
  { kind: 'message', text: 'someone left a 1-star review. "too many cookies". how is that a problem' },
  { kind: 'message', text: 'WE SOLD OUT. every cookie. thank you for posting about us 😭' },
] as const;
/** Days between story beats, after the first (from day `BFF_STORY_START`). */
export const BFF_STORY_START = 4;
export const BFF_STORY_GAP = 5;

/** The Best Friend's posts. */
export const BFF_POSTS = ['made 40 cookies, ate 39', 'cat refused the new bed. again', 'proud of my friend (you know who)', 'rainy day soup', 'stall prep at 6am. send coffee', 'the cat has opinions about my baking'];
