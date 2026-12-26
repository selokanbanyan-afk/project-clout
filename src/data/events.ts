// ─────────────────────────────────────────────────────────────
// EVENTS (SD chapter 9). Three categories, in priority order:
// scheduled → stat-triggered → chance. Cards follow the Bible's
// anatomy (5.5): category tag, trouble-type tag, context, title,
// story, cast art with the player's expression, choices with hints.
//
// Outcomes (Milestone 4):
//   size    fans / haters as ▲ sizes (1 small … 3 large, negative = ▼),
//           a share of the audience (config/eventsConfig.ts OUTCOME_SIZES)
//   change  money, Heat and its type (fixed amounts)
//   share   a percentage of followers / haters / money (Meltdowns, SD 3.9)
//   rolled  "?": the outcome above is the good version; `bad` and `unique`
//           are the other ways it can go (decided Dec 14)
// Hints (▲ ▼, ?, ↻) are worked out from each choice, so they always match.
// The selection rules live in game/events.ts. This file holds the
// cards that existed before M4; the new library is data/eventLibrary.ts,
// each job's own cards are in data/jobEvents.ts and each content type's
// in data/contentEvents.ts.
// SAFE TO EXPERIMENT with the text.
// ─────────────────────────────────────────────────────────────

import { DEBT, SKIP_RISK, type HeatBand, type ReputationBand, type TierName, type TroubleType } from '../config/gameConfig';
import type { StatChange } from './actions';
import { EVENT_LIBRARY } from './eventLibrary';
import { JOB_EVENTS } from './jobEvents';
import { CONTENT_EVENTS } from './contentEvents';
import { CALLBACK_EVENTS } from './callbacks';
import { FLAUNTIES_EVENTS } from './flaunties';

export type EventCategory = 'scheduled' | 'stat' | 'chance';

export const EVENT_PRIORITY: Record<EventCategory, number> = { scheduled: 1, stat: 2, chance: 3 };
export const EVENT_CATEGORY_LABEL: Record<EventCategory, string> = { scheduled: 'On the calendar', stat: 'Because of you', chance: 'Out of the blue' };

/** Fans and haters as sizes: 1 small, 2 medium, 3 large; negative is a loss (▼). */
export type OutcomeSize = { fans?: number; haters?: number };

/** One way a choice can turn out. */
export type Outcome = {
  outcome: string;
  size?: OutcomeSize;
  change?: StatChange;
  /** Money rolled evenly in a range, e.g. [-10_000, 10_000] (Milestone 5: risky offers). Added to any fixed money. */
  moneyRange?: [number, number];
  /** Shares of the audience or money, e.g. { followers: -0.12 } (Meltdowns). */
  share?: { followers?: number; haters?: number; money?: number };
  flag?: string;
  followUp?: string;
  followUpDays?: number;
  opensSpecial?: string;
  feedPost?: string;
};

export type EventChoice = Outcome & {
  /** A verb, four words or fewer (SD 9.13). */
  label: string;
  change: StatChange;
  /** "?": the result is rolled. The fields above are the good version. */
  rolled?: { bad: Outcome; unique?: Outcome };
  /** Shown greyed out with its requirement (at most one per card). Notorious counts as Infamous. */
  requires?: ReputationBand[];
  /** Heat range the choice needs (SD 8.4: lifeline choices). */
  heatMin?: number;
  heatMax?: number;
  /** Rescue: sets the balance back to $0 (SD 8.4, "debt cleared"). */
  clearDebt?: boolean;
  /** A share of fans lost when chosen (Milestone 3: the rival taking a missed deal). */
  fanLossShare?: number;
};

export type EventMood = 'opportunity' | 'comedy' | 'trouble';

export type GameEvent = {
  id: string;
  category: EventCategory;
  trouble?: TroubleType;
  /** Chance events: opportunity and comedy, or trouble (SD 9.8 Heat mood). */
  mood?: EventMood;
  title: string;
  story: string;
  /** Who appears in the cast art; also used for cast spacing. */
  cast: string;
  /** The player's face on the card. */
  expression: string;
  /** Why it is here: the past choice that brought it back, shown on the card (data/callbacks.ts). */
  because?: string;
  sticky?: boolean;
  /** Choices the player can't take are hidden instead of shown locked (SD 8.4: the lifeline's choices are "shown to" some players). */
  hideLocked?: boolean;
  /** Public events: the post that caused it, shown in the feed before the card. */
  causePost?: { authorId: string; caption: string };
  // ── Eligibility and repeat rules (SD 9.3, 9.9) ──
  /** Action tags this event reacts to: weighted up while they're fresh (SD 9.8). */
  reactsTo?: string[];
  minTier?: TierName;
  bands?: ReputationBand[];
  heatBands?: HeatBand[];
  niche?: string;
  needsFlag?: string;
  notFlag?: string;
  /** The Flaunties (data/flaunties.ts): how many "vote:" flags the player has. */
  needsVotes?: { atLeast?: number; below?: number };
  /** 'once' ever, once a 'season', or a cooldown in days. Chance events default to the chance cooldown. */
  repeat?: 'once' | 'season' | number;
  /** Content events: the content type id. These play only after posting that type (contentCheck). */
  content?: string;
  /** Job events: the job id. These play only after a shift of that job (jobCheck), never from the general chance pool. */
  job?: string;
  /** Relative weight among eligible chance events (default 1). */
  weight?: number;
  choices: EventChoice[];
};

const CORE_EVENTS: GameEvent[] = [
  // ── Scheduled ──
  {
    id: 'welcome', category: 'scheduled', title: 'Welcome to Flaunt', cast: 'The Flaunt app',
    expression: 'Delighted', story: 'Your Flaunt account is live, but hardly anyone follows it yet. Do you want to introduce yourself?',
    choices: [
      { label: 'Post an intro', outcome: 'You say hello and tell people what you plan to post. Your first few fans follow you.', change: {}, size: { fans: 1 } },
      { label: 'Wait for now', outcome: 'You decide to post when you have something to show. Nothing changes yet.', change: {} },
    ],
  },
  // M13 (plan D1-8): the story card after the first job of a new game. Never drawn by chance and never in
  // SCHEDULE; game/tutorial.ts queues it. Flags starting "story:" go to the story's own flags.
  {
    id: 'yacht-receipt', category: 'scheduled', title: 'Are you {yacht}?', cast: 'A customer',
    expression: 'Shocked', story: 'A customer has been looking at you all shift. Now they turn their phone around and show you the clip of you falling off the yacht. "Is this you?"',
    choices: [
      { label: 'Smile and say no', outcome: 'They let it go, but they don\'t believe you. You may see them again.', change: {}, flag: 'story:saidNo' },
      { label: 'Sign their receipt', outcome: 'You sign it "{yacht}", the name the internet gave you. They post a photo of it, and a few people follow you. They\'re keeping the receipt.', change: {}, size: { fans: 1 }, flag: 'story:ownedTheMeme' },
    ],
  },
  {
    id: 'valentines', category: 'scheduled', title: "Valentine's Day", cast: 'Couples all over the feed',
    expression: 'Happy', story: 'It\'s Valentine\'s Day and your feed is full of couples. Your followers are waiting to see what you post.',
    choices: [
      { label: 'Post about self-love', outcome: 'You post about being happy on your own. One fan writes "needed this today, thank you", and new people follow you.', change: {}, size: { fans: 2 } },
      { label: 'Make fun of couples', outcome: 'Some people find it funny and follow you. A lot more think you\'re being mean, and the comments turn angry.', change: { heat: 10, trouble: 'Outrage' }, size: { fans: 1, haters: 2 } },
    ],
  },

  // ── The rival's feud chain ({rival} is Sasha or Simon, M11) (SD 9.11) ──
  {
    id: 'sasha-copy', category: 'chance', mood: 'trouble', trouble: 'Outrage', title: '{rival} says you copied {rival.him}', cast: '{rival.handle} (rival)',
    expression: 'Shocked', story: '{rival}, the creator who posted your yacht clip, says you copied {rival.his} outfit. {rival.His} followers are leaving angry comments on your photo. How do you answer?',
    causePost: { authorId: 'sasha', caption: 'so we\'re just copying my outfits now? ok 🙄 #Y2K' },
    reactsTo: ['trend:'], niche: 'Fashion', repeat: 'once', weight: 3,
    choices: [
      { label: 'Apologise publicly', outcome: 'The angry comments slow down. A few of your fans leave because they think you did nothing wrong. {rival} liked your apology and may get in touch.', change: { heat: -8 }, size: { fans: -1 }, followUp: 'sasha-collab', followUpDays: 3, feedPost: 'hey {rival.handle}, i really didn\'t mean to copy you. sorry if it came across that way 💕' },
      { label: 'Argue back online', outcome: 'Plenty of people follow you to watch the argument. Even more of them are on {rival}\'s side, and {rival.she} says {rival.she} has proof.', change: { heat: 10, trouble: 'Outrage' }, size: { fans: 2, haters: 3 }, followUp: 'sasha-receipts', followUpDays: 3, flag: 'feud:sasha', feedPost: 'i bought this outfit weeks ago and posted it first. check the dates 💅' },
      { label: 'Duet {rival.his} post', outcome: 'You film yourself next to {rival.his} post, wearing the same outfit and smiling. It gets you a lot of new fans, and {rival.his} fans are furious.', change: { heat: 8, trouble: 'Outrage' }, size: { fans: 3, haters: 2 }, requires: ['Infamous'], flag: 'feud:sasha' },
    ],
  },
  {
    id: 'sasha-receipts', category: 'stat', trouble: 'Outrage', title: '{rival} posts "proof"', cast: '{rival.handle} (rival)',
    expression: 'Shocked', story: 'After you argued with {rival} about the outfit, {rival.she} posted photos to prove you copied {rival.him}. Lots of people are sharing them. Do you give your side?',
    causePost: { authorId: 'sasha', caption: 'some of you asked for proof that they copied me, so here it is 🧾 ➡️' },
    choices: [
      { label: 'Explain it live', outcome: 'You plan a livestream to tell your side. Damage-control livestream is now open in Action → Special.', change: {}, opensSpecial: 'damage-control' },
      { label: 'Stay quiet', outcome: 'People take your silence as a yes. Some of your fans believe {rival} and unfollow you.', change: { heat: 4, trouble: 'Outrage' }, size: { fans: -2 } },
    ],
  },
  {
    id: 'sasha-collab', category: 'stat', title: '{rival} offers a collab', cast: '{rival.handle} (rival)',
    expression: 'Smug', story: 'You apologised to {rival} about the outfit, and now {rival.she} sends you a DM: "thanks for saying sorry. no hard feelings. want to do a collab? my followers would like you"',
    choices: [
      { label: 'Accept the collab', outcome: 'You and {rival} are on good terms now, so {rival.she}\'ll be easier to work with. Some of {rival.his} followers start following you too.', change: {}, size: { fans: 2 }, flag: 'ally:sasha' },
      { label: 'Politely decline', outcome: 'You thank {rival.him} and say no. {rival.She} reads the message and doesn\'t reply.', change: {} },
    ],
  },

  // ── Chance events from before M4 ──
  {
    id: 'fan-shows-up', category: 'chance', mood: 'trouble', trouble: 'Obsession', title: 'A fan keeps showing up', cast: 'A fan who keeps turning up',
    expression: 'Shocked', story: 'The same fan has been at the last three places you filmed. You never told anyone where you\'d be. They\'re friendly, but it\'s starting to worry you.',
    reactsTo: ['risk:location'],
    choices: [
      { label: 'Change your routine', outcome: 'You film in new places and stop seeing them. A few fans complain that you\'re harder to meet.', change: { heat: -4 }, size: { fans: -1 } },
      { label: 'Share your location anyway', outcome: 'Fans love knowing where you are, and more people follow you. Others warn you that this isn\'t safe.', change: { heat: 10, trouble: 'Obsession' }, size: { fans: 2 }, rolled: { bad: { outcome: 'A crowd of fans turns up and you have to stop filming. Some go home annoyed and unfollow you.', change: { heat: 14, trouble: 'Obsession' }, size: { fans: -1 } }, unique: { outcome: 'It turns out this fan runs a popular fan page. They post about how kind you were, and lots of people follow you.', size: { fans: 3 } } } },
    ],
  },
  {
    id: 'followers-for-sale', category: 'chance', mood: 'trouble', trouble: 'Legal', title: 'Followers for sale', cast: 'Yin and Yang, the cats from the mystery van',
    expression: 'Smug', story: 'Yin and Yang, the two cats who sell mystery boxes from their van, have advice. Yin offers to sell you new followers for $40. Yang says to grow slowly and keep it honest.',
    repeat: 'season',
    choices: [
      { label: "Take Yang's advice", outcome: 'You keep your $40 and your real followers.', change: {} },
      { label: "Buy Yin's followers", outcome: 'You pay $40 and your follower count jumps. Nobody seems to notice where they came from.', change: { money: -40 }, size: { fans: 3 }, rolled: { bad: { outcome: 'The followers were fake and Flaunt deletes them. Some real fans find out you paid for them and leave too.', change: { money: -40, heat: 8, trouble: 'Legal' }, size: { fans: -2 } } } },
    ],
  },

  // ── Stat-triggered (SD 9.7, 8.4) ──
  {
    id: 'friends-warning', category: 'stat', title: "A friend's warning", cast: 'A friend who is worried about you',
    expression: 'Upset', story: 'Your Heat just passed 50: a lot of people are talking about you, and most of it isn\'t kind. A friend comes to check on you: "Are you OK? Your name is all over my feed."',
    choices: [
      { label: 'Take a break', outcome: 'You stay off your phone for the evening. With nothing new to argue about, people calm down a bit.', change: { heat: -10 } },
      { label: 'Ignore it', outcome: 'You carry on as normal. The rude comments continue and you pick up some new haters.', change: {}, size: { haters: 1 } },
    ],
  },
  {
    id: 'bills-overdue', category: 'stat', title: 'You\'re in debt', cast: 'Unpaid bills on the table',
    expression: 'Upset', story: 'You have less than $0. You can still play as normal, but get back above $0 soon: after three days in debt you lose followers every night, and after a week you start losing your things. The quickest way out is a work shift: Action, then Jobs.', sticky: true,
    choices: [{ label: 'Got it', outcome: 'The debt is gone as soon as you have more than $0.', change: {} }],
  },
  {
    id: 'lifeline', category: 'stat', title: 'Help with your debt', cast: 'The people you could call for help',
    expression: 'Upset', story: 'You\'ve been in debt for five days and you can\'t cover it alone. You can ask for help, but it won\'t come for free. Who do you call?', sticky: true, hideLocked: true,
    choices: [
      { label: 'Call friends and family', outcome: 'Your family pays your debt. They\'re happy to help, but they\'ll ask you for a favour later.', change: {}, clearDebt: true, flag: 'favour:family', requires: ['Beloved', 'Relatable'] },
      { label: 'Start a fan fundraiser', outcome: 'Your fans donate enough to clear your debt. Some people say you shouldn\'t ask followers for money, and you get a few new haters.', change: {}, size: { haters: 1 }, clearDebt: true, requires: ['Beloved', 'Relatable'], heatMax: 74 },
      { label: "Take Yin's shady deal", outcome: 'Yin, the cat from the mystery van, pays your debt. He says he\'ll want a favour, and that it won\'t be completely legal.', change: {}, clearDebt: true, flag: 'favour:yin', requires: ['Controversial', 'Infamous'] },
      { label: 'Call a loan shark', outcome: 'He pays your debt today. In a few days he\'ll come to collect it, with interest.', change: { heat: DEBT.loanSharkLegalHeat, trouble: 'Legal' }, clearDebt: true, flag: 'loan:shark', requires: ['Controversial', 'Infamous'], heatMin: 50 },
      { label: 'Sell your story', outcome: 'A tabloid pays enough to clear your debt. The article makes you look awful, and people are furious with you.', change: { heat: DEBT.sellStoryOutrage, trouble: 'Outrage' }, clearDebt: true, requires: ['Infamous'], heatMin: 50 },
      { label: 'Refuse help', outcome: 'You say no to everyone and stay in debt. You\'ll have to earn the money yourself.', change: {} },
    ],
  },
  {
    id: 'rival-passed', category: 'stat', title: 'You passed {rival.handle}', cast: '{rival.handle} (rival)',
    expression: 'Delighted', story: 'You now have more followers than {rival}, the creator who posted your yacht clip. {rival.She} has already posted that "numbers don\'t matter".',
    choices: [
      { label: 'Celebrate quietly', outcome: 'You save a screenshot and don\'t post about it. Some people notice anyway and follow you.', change: {}, size: { fans: 1 } },
      { label: 'Post about it', outcome: 'Your fans are proud of you and new people follow. {rival}\'s fans think you\'re showing off.', change: { heat: 4, trouble: 'Outrage' }, size: { fans: 2, haters: 1 }, feedPost: 'can\'t believe how many of you are here now. thank you 🏆' },
    ],
  },
  {
    id: 'sasha-fan', category: 'stat', title: '{rival} noticed your like', cast: '{rival.handle} (rival)',
    expression: 'Smug', story: 'You liked one of {rival}\'s posts. {rival.She} shared a screenshot of it with the words "look who\'s a fan now". People are waiting for your reply.',
    choices: [
      { label: 'Play along', outcome: 'You reply "guilty, it was a good post". People like that you took it well, and a few of them follow you.', change: {}, size: { fans: 1 } },
      { label: 'Deny everything', outcome: 'You say your thumb slipped. {rival}\'s fans don\'t believe you and tease you in the comments.', change: {}, size: { haters: 1 } },
    ],
  },
  // M11 S4: dating privately carries a small chance of a rumour (game/hangouts.ts nightSocial).
  {
    id: 'dating-rumour', category: 'stat', title: 'Dating rumours', cast: 'A gossip account',
    expression: 'Shocked', story: 'A gossip account posted a blurry photo of you on a date. Everyone is asking who you\'re with. You\'ve kept it private until now.',
    choices: [
      { label: 'Confirm it', outcome: 'Now everyone knows you\'re a couple. Many fans are happy for you and new people follow, but some get too interested in your private life.', change: { heat: 6, trouble: 'Obsession' }, size: { fans: 1 }, flag: 'romance:public' },
      { label: 'Say nothing', outcome: 'You keep it private. People keep guessing, and some look through your old posts for clues.', change: { heat: 3, trouble: 'Obsession' } },
    ],
  },
  {
    id: 'rival-took-deal', category: 'stat', title: '{rival} took your deal', cast: '{rival.handle} (rival)',
    expression: 'Upset', story: 'You missed the deadline on your brand deal, so the brand gave it to {rival}. {rival.She} has posted about it and mentioned being on time.',
    choices: [
      { label: 'Let it go', outcome: 'You don\'t reply. Some of your followers go over to {rival.him}.', change: {}, fanLossShare: 0.04 },
      { label: 'Call {rival.him} out', outcome: 'You post that {rival.she} took your deal. Fewer followers leave, but {rival.his} fans come to your comments to argue.', change: { heat: 6, trouble: 'Outrage' }, size: { haters: 1 }, fanLossShare: 0.02 },
    ],
  },
  {
    id: 'debt-asset', category: 'stat', title: 'You\'re losing something', cast: 'A repo van outside',
    expression: 'Upset', story: 'You\'ve been in debt for a week or more, and you can\'t keep everything. You\'ll lose equipment, a team member, a pet or your home. You can work your way back later.', sticky: true,
    choices: [{ label: 'Let it go', outcome: 'It\'s gone. Get back above $0 so you don\'t lose anything else.', change: {} }],
  },
  {
    id: 'unmoderated', category: 'stat', trouble: 'Obsession', title: 'A scammer in your comments', cast: 'A scam bot in your comments',
    expression: 'Shocked', story: 'Nobody checked your comments last night. A bot pretended to be you and asked fans for money, and some of them paid. They want to know what you\'ll do.',
    choices: [
      { label: 'Refund the fans', outcome: 'You pay them back from your own money. They\'re grateful and nobody leaves.', change: { money: -SKIP_RISK.refund } },
      { label: 'Ignore it', outcome: 'The fans who lost money tell everyone. Some fans leave, and a few people start posting against you.', change: {}, size: { fans: -1, haters: 1 } },
    ],
  },
];

export const EVENTS: GameEvent[] = [...CORE_EVENTS, ...EVENT_LIBRARY, ...JOB_EVENTS, ...CONTENT_EVENTS, ...CALLBACK_EVENTS, ...FLAUNTIES_EVENTS];

export function findEvent(id: string): GameEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}

/** Every general chance event, for the selection rules in game/events.ts (SD 9.8–9.9). Job events have their own pool. */
export const CHANCE_EVENTS: GameEvent[] = EVENTS.filter((e) => e.category === 'chance' && !e.job && !e.content);
/** Job events by job id (Milestone 4 addition). */
export const JOB_EVENT_POOL: GameEvent[] = EVENTS.filter((e) => e.job);
/** Content events by content type (Milestone 4 addition). */
export const CONTENT_EVENT_POOL: GameEvent[] = EVENTS.filter((e) => e.content);

/** Scheduled events by date (SD 9.6): season, day of season, first year, last year (optional), niche. */
export type ScheduleEntry = { id: string; season: 'Spring' | 'Summer' | 'Autumn' | 'Winter'; day: number; fromYear: number; toYear?: number; niche?: string };
export const SCHEDULE: ScheduleEntry[] = [
  { id: 'welcome', season: 'Spring', day: 1, fromYear: 1, toYear: 1 },
  { id: 'new-year', season: 'Spring', day: 1, fromYear: 2 },
  // The Flaunties (v0.9, ADR-078): something planned every day from 12 to 20, in the first year only.
  { id: 'flaunties-nominated', season: 'Spring', day: 12, fromYear: 1, toYear: 1 },
  { id: 'flaunties-posters', season: 'Spring', day: 13, fromYear: 1, toYear: 1 },
  { id: 'valentines', season: 'Spring', day: 14, fromYear: 1 },
  { id: 'flaunties-cupcakes', season: 'Spring', day: 15, fromYear: 1, toYear: 1 },
  { id: 'flaunties-radio', season: 'Spring', day: 16, fromYear: 1, toYear: 1 },
  { id: 'flaunties-outfit', season: 'Spring', day: 17, fromYear: 1, toYear: 1 },
  { id: 'flaunties-poll', season: 'Spring', day: 18, fromYear: 1, toYear: 1 },
  { id: 'flaunties-won', season: 'Spring', day: 19, fromYear: 1, toYear: 1 },
  { id: 'flaunties-lost', season: 'Spring', day: 19, fromYear: 1, toYear: 1 },
  { id: 'flaunties-bought', season: 'Spring', day: 19, fromYear: 1, toYear: 1 },
  // Fashion has its Fashion Week on Day 20.
  ...['Comedy', 'Gaming', 'Travel', 'Sport'].map((niche): ScheduleEntry => ({ id: 'flaunties-after', season: 'Spring', day: 20, fromYear: 1, toYear: 1, niche })),
  { id: 'spring-fashion-week', season: 'Spring', day: 20, fromYear: 1, niche: 'Fashion' },
  { id: 'halloween', season: 'Autumn', day: 28, fromYear: 1 },
  { id: 'mega-sale', season: 'Winter', day: 7, fromYear: 1 },
  { id: 'gift-season', season: 'Winter', day: 24, fromYear: 1 },
  { id: 'new-years-eve', season: 'Winter', day: 28, fromYear: 1 },
];
