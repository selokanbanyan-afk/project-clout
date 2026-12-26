// ─────────────────────────────────────────────────────────────
// INBOX LINES (M11 S3): what people write to the player, and the
// replies the player can pick (there is no text field: brief
// decision 9, package board 26).
//
// Words follow docs/WRITING_GUIDE.md. SAFE TO EDIT: any line, any
// reply label, and the bond each reply gives or costs.
//
// `{name}` in the rival's and Best Friend's lines is the player's
// handle. A line is picked by a fixed hash, not a random roll.
// ─────────────────────────────────────────────────────────────

import type { MessageKind } from '../game/types';
import { TUTORIAL_INVITE } from './story/tutorial';

/** Why a collab was refused, in their words. */
export const COLLAB_NO: Record<'danger' | 'hot' | 'haters' | 'booked' | 'unsure', string[]> = {
  // S-D6: in Danger Heat everyone says no, a Close friend included.
  danger: [
    'i like you, but everyone is so angry with you right now. ask me when it calms down?',
    'sorry, i can\'t while your comments look like this. maybe later',
  ],
  hot: ['people are arguing about you a lot right now. maybe in a few days?', 'can we wait until your comments calm down a bit?'],
  haters: ['sorry, your comments would upset my followers', 'my followers saw your comment section and got worried. not this time'],
  booked: ['i\'m really busy this week, sorry! ask me next week?', 'no time this week, but i\'d like to another time'],
  unsure: ["not yet, sorry. let's get to know each other first?", 'maybe later? i don\'t really know you yet'],
};

export const COLLAB_YES = ["yes, let's do it! i'm ready when you are", 'i\'d love to! tell me when you want to film'];

/** A Beloved creator unfollowing when the player's reputation falls (S-D8). */
export const UNFOLLOW = [
  "hey, i'm unfollowing for now. there's been a lot of drama on your page. no hard feelings",
  'i\'m taking a break from your posts. i hope things calm down for you',
  "i had to unfollow, my followers kept asking me about your drama. sorry 🙏",
];

/** The player unfollowed their rival or their Best Friend. */
export const RIVAL_UNFOLLOWED = [
  'you unfollowed me? okay. i took a screenshot.',
  'i saw that you unfollowed me. was that on purpose?',
];
export const BFF_UNFOLLOWED = [
  'hey, did you just unfollow me?? was that an accident?',
  'it says you don\'t follow me any more. did i do something wrong?',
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
  // A favour (ADR-086) needs no answer.
  favour: [],
  collabYes: [
    { id: 'go', label: 'Let\'s go!', bond: 1, answers: ['see you there!'] },
    { id: 'ok', label: 'Great, thanks', bond: 0, answers: ['👍'] },
  ],
  collabNo: [
    { id: 'noWorries', label: 'No worries!', bond: 1, answers: ['thanks for understanding'] },
    { id: 'yourLoss', label: 'Your loss', bond: -4, answers: ['wow, okay', 'that was a bit rude 🙂'] },
    { id: 'ignore', label: 'Don\'t answer', bond: 0, answers: [] },
  ],
  unfollow: [
    { id: 'fair', label: 'Fair enough', bond: 0, answers: ['thanks for understanding. take care'] },
    { id: 'better', label: 'I\'ll do better', bond: 2, answers: ['i hope so. i liked your old posts'] },
    { id: 'bye', label: 'Bye then', bond: -5, answers: ['wow, okay'] },
  ],
  request: [
    { id: 'onIt', label: 'I\'ll do it', bond: 1, answers: ['thank you so much!']  },
    { id: 'cantNow', label: 'Can\'t this time', bond: -1, answers: ['that\'s okay, maybe next time'], declineRequest: true },
  ],
  thanks: [
    { id: 'anytime', label: 'Anytime!', bond: 1, answers: ['🫶'] },
    { id: 'payMe', label: 'You owe me one', bond: 0, answers: ['haha, fair enough'] },
  ],
  rivalUnfollowed: [
    { id: 'misclick', label: 'It was an accident', bond: 0, answers: ['sure it was. okay, i believe you 🙄'], refollow: true },
    { id: 'meantIt', label: 'I meant it', bond: -5, answers: ['fine. i didn\'t like your posts anyway.'] },
  ],
  bffUnfollowed: [
    { id: 'misclick', label: 'Sorry, wrong button!', bond: 0, answers: ['phew. i was really worried for a second'], refollow: true },
    { id: 'phase', label: 'It was on purpose', bond: -10, answers: ['oh. that really hurts. i thought we were good'] },
  ],
  // ── S4 ──
  hangoutNo: [
    { id: 'okay', label: 'Another time!', bond: 0, answers: ['yes, definitely 🫶'] },
    { id: 'sulk', label: 'Fine.', bond: -2, answers: ['are you annoyed with me?'] },
  ],
  invite: [
    { id: 'in', label: 'I\'m in!', bond: 0, answers: ['great, see you there!'], book: true },
    { id: 'cant', label: 'Can\'t, sorry', bond: 0, answers: ['no problem, next time then'] },
  ],
  missed: [
    { id: 'sorry', label: 'I\'m so sorry!', bond: 1, answers: ['it\'s okay. just let me know next time'] },
    { id: 'busy', label: 'I got busy', bond: -1, answers: ['you could have told me 🙂'] },
  ],
  spark: [
    { id: 'date', label: 'I\'d love a date', bond: 1, answers: ['really? okay. it\'s a date', 'i was so nervous to ask. yes, a date'], spark: 'date' },
    { id: 'friends', label: 'Just as friends', bond: 0, answers: ['oh, okay. friends is good too', 'that\'s fine. thanks for being honest'], spark: 'friends' },
  ],
  officialYes: [
    { id: 'happy', label: '🥰', bond: 1, answers: ['i can\'t stop smiling'] },
  ],
  officialNo: [
    { id: 'okay', label: 'That\'s okay', bond: 0, answers: ['thank you for understanding. i still want to see you'] },
  ],
  breakup: [
    { id: 'okay', label: 'Take care', bond: 0, answers: ['you too.'] },
  ],
  theyEnded: [
    { id: 'okay', label: 'I understand', bond: 1, answers: ['thank you. i\'m really sorry'] },
    { id: 'hurt', label: 'That hurts', bond: -3, answers: ['i know. i\'m sorry.'] },
  ],
  // ── M13: Brian's tutorial ──
  tutorial: [],
  tutorialInvite: TUTORIAL_INVITE.replies.map((r) => ({ id: r.id, label: r.label, bond: 0, answers: [r.answer], book: r.book })),
  rivalCouple: [
    { id: 'thanks', label: 'Thank you', bond: 1, answers: ['you\'re welcome. you do look happy.'] },
    { id: 'jealous', label: 'Are you jealous?', bond: -2, answers: ['of you two? no. don\'t be silly.'] },
  ],
  bffCheckIn: [
    { id: 'love', label: 'Thank you!', bond: 1, answers: ['always. now go and drink some water'] },
    { id: 'fine', label: 'I\'m okay', bond: 0, answers: ['okay, good. i\'m here if you need me'] },
  ],
  bffStory: [
    { id: 'yes', label: 'Of course!', bond: 2, answers: ['thank you! you\'re the best'] },
    { id: 'busy', label: 'Busy, sorry', bond: -1, answers: ['that\'s okay, don\'t worry about it'] },
  ],
};


// ── S4 ──

export const HANGOUT_NO = ['not today, sorry. another time?', 'i can\'t today, sorry!', 'maybe another day? i\'m really tired'];
export const HANGOUT_NO_DANGER = ["i'm sorry, i can't be seen with you while everyone's this angry. let it calm down first?"];
/** `{spot}` is the spot's name in lower case ("park walk", "coffee", "arcade trip"). */
export const INVITE = ['{spot} tomorrow? i\'d love to see you', 'are you free tomorrow? {spot}?', 'i really need a break. {spot} tomorrow?'];
export const MISSED = ['i waited for you for our {spot}. are you okay?', 'did you forget our {spot}? i was there for ages'];
export const SPARK = ['i had a really nice time today. do you want to go out again, just us?', 'today was so fun. can i take you out again, like a date?'];
export const OFFICIAL_YES = ['yes! i\'ve been hoping you\'d ask', "yes. i'm really happy you asked me"];
export const OFFICIAL_NO = ["i really like you. i'm just not ready for that yet.", "can we keep it like this a bit longer?"];
export const BREAKUP_SENT = ['i understand. thank you for being honest.'];
export const THEY_ENDED = ["i think we should stop seeing each other. it's not working anymore.", "i don't feel close to you any more. i think we should break up. i'm sorry."];
export const RIVAL_COUPLE = ['i saw your couple photo. it\'s cute. i would have used better light, though.', 'so you two are together. congratulations, i suppose.'];

/** The Best Friend checking in, once each. `{tier}` is the player's new tier. Replies: "Thank you!" or "I'm okay". */
export const BFF_CHECK_IN: Record<string, string[]> = {
  tier: ['you just reached {tier}!! i\'m so proud of you. are you coping with it all?'],
  hot: ['your comments are getting a bit nasty today. are you okay?'],
  danger: ['people are being really horrible to you online. please take it easy for a few days. i\'m here'],
  debt: ['hey, i know you\'re in debt right now. a few job shifts would help. you\'ll get through it'],
  collab: ['i just saw your first collab! you were so good in it. how do you feel?'],
  fall: ['i\'ve seen what people are saying about you. i still think you\'re great. are you okay?'],
};

/**
 * The Best Friend's story: five beats, a few days apart (`Beat`). Each ends with something to answer,
 * because the replies are "Of course!" and "Busy, sorry" (the request and the invite have their own).
 */
export const BFF_STORY = [
  { kind: 'message', text: 'big news! i\'m opening a cookie stall at weekends. i\'m so nervous. can i tell you about it later?' },
  { kind: 'request', text: 'could you post from the city street this week? my cookie stall is there and nobody knows about it yet' },
  { kind: 'invite', text: 'my cookie stall opens tomorrow! will you come for a coffee with me? i could use the support', spot: 'coffee' },
  { kind: 'message', text: 'someone gave my stall one star because there were "too many cookies". can i complain to you for a minute?' },
  { kind: 'message', text: 'we sold every single cookie today!! i can\'t believe it. can i call you tonight and tell you everything? 😭' },
] as const;
/** Days between story beats, after the first (from day `BFF_STORY_START`). */
export const BFF_STORY_START = 4;
export const BFF_STORY_GAP = 5;

/** The Best Friend's posts. */
export const BFF_POSTS = ['made 40 cookies and ate far too many', 'my dog refuses to use his new bed. he likes the floor', 'so proud of my best friend this week 🥹', 'rainy day, so i made soup', 'up at 6am baking for the stall', 'my dog sits by the oven every time i bake'];
