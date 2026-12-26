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
    id: 'welcome', category: 'scheduled', title: 'Welcome to Flaunt', cast: 'Flaunt mascot',
    expression: 'Delighted', story: 'Your account is live. The internet is watching. Barely.',
    choices: [
      { label: 'Post an intro', outcome: 'Three strangers reply "hiii". One is a bot.', change: {}, size: { fans: 1 } },
      { label: 'Stay mysterious', outcome: 'Nobody notices. Very mysterious. Very quiet.', change: {} },
    ],
  },
  // M13 (plan D1-8): the story card after the first job of a new game. Never drawn by chance and never in
  // SCHEDULE; game/tutorial.ts queues it. Flags starting "story:" go to the story's own flags.
  {
    id: 'yacht-receipt', category: 'scheduled', title: 'Are you {yacht}?', cast: 'A customer',
    expression: 'Shocked', story: 'A customer stares at you all shift. Then they turn their phone around. It\'s the clip.',
    choices: [
      { label: 'Smile and say no', outcome: 'They squint, unconvinced, and tip you anyway.', change: {}, flag: 'story:saidNo' },
      { label: 'Sign their receipt', outcome: 'You sign it "{yacht}". They post it before you hand back the pen.', change: {}, size: { fans: 1 }, flag: 'story:ownedTheMeme' },
    ],
  },
  {
    id: 'valentines', category: 'scheduled', title: "Valentine's Day", cast: 'Couples in the feed',
    expression: 'Happy', story: 'Spring 14. The feed is wall-to-wall couples in matching hoodies.',
    choices: [
      { label: 'Post self-love', outcome: 'It lands. Top reply: "needed this tbh".', change: {}, size: { fans: 2 } },
      { label: 'Roast the couples', outcome: 'Funny. Several couples are, oddly, not laughing.', change: { heat: 10, trouble: 'Outrage' }, size: { fans: 1, haters: 2 } },
    ],
  },

  // ── The rival's feud chain ({rival} is Sasha or Simon, M11) (SD 9.11) ──
  {
    id: 'sasha-copy', category: 'chance', mood: 'trouble', trouble: 'Outrage', title: '{rival} says you copied {rival.him}', cast: '{rival.handle} (rival)',
    expression: 'Shocked', story: '{rival.handle} says your fit is a copy of {rival.hers}. {rival.His} followers are already in your comments.',
    causePost: { authorId: 'sasha', caption: 'copy my fit harder bestie 🙄 #Y2K' },
    reactsTo: ['trend:'], niche: 'Fashion', repeat: 'once', weight: 3,
    choices: [
      { label: 'Apologise publicly', outcome: 'The drama fizzles. {rival} seems… weirdly pleased?', change: { heat: -8 }, size: { fans: -1 }, followUp: 'sasha-collab', followUpDays: 3, feedPost: 'hey {rival.handle} genuinely didn\'t mean to copy, sorry if it came off that way 💕' },
      { label: 'Clap back online', outcome: 'It works. Everyone has picked a side and some popcorn.', change: { heat: 10, trouble: 'Outrage' }, size: { fans: 2, haters: 3 }, followUp: 'sasha-receipts', followUpDays: 3, flag: 'feud:sasha', feedPost: 'wore it first. posted it first. but go off i guess 💅' },
      { label: 'Duet {rival.his} post', outcome: 'You duet {rival.his} accusation wearing the exact fit, eating popcorn. The internet picks you.', change: { heat: 8, trouble: 'Outrage' }, size: { fans: 3, haters: 2 }, requires: ['Infamous'], flag: 'feud:sasha' },
    ],
  },
  {
    id: 'sasha-receipts', category: 'stat', trouble: 'Outrage', title: '{rival} posts receipts', cast: '{rival.handle} (rival)',
    expression: 'Shocked', story: '{rival} posted a slideshow of "proof": nine blurry photos and a red circle. It\'s trending.',
    causePost: { authorId: 'sasha', caption: 'since some of u wanted receipts 🧾 ➡️' },
    choices: [
      { label: 'Go live, explain', outcome: 'A damage-control livestream is now open in Action → Special.', change: {}, opensSpecial: 'damage-control' },
      { label: 'Stay quiet', outcome: 'Top reply: "the silence is LOUD".', change: { heat: 4, trouble: 'Outrage' }, size: { fans: -2 } },
    ],
  },
  {
    id: 'sasha-collab', category: 'stat', title: '{rival} offers a collab', cast: '{rival.handle} (rival)',
    expression: 'Smug', story: 'After your apology, {rival} slides into your DMs: "ok no hard feelings. collab? u could use my audience lol 👀"',
    choices: [
      { label: 'Accept {rival.his} offer', outcome: '{rival} is now a Friend: collabs with {rival.him} are easy.', change: {}, size: { fans: 2 }, flag: 'ally:sasha' },
      { label: 'Politely decline', outcome: '{rival.She} leaves you on read. Classic.', change: {} },
    ],
  },

  // ── Chance events from before M4 ──
  {
    id: 'fan-shows-up', category: 'chance', mood: 'trouble', trouble: 'Obsession', title: 'A fan keeps showing up', cast: 'A very dedicated fan',
    expression: 'Shocked', story: 'The same fan has appeared at your last three filming spots. They brought snacks. Labelled with your name.',
    reactsTo: ['risk:location'],
    choices: [
      { label: 'Change your routine', outcome: 'You lose them, for now. You also lose the snacks.', change: { heat: -4 }, size: { fans: -1 } },
      { label: 'Post location anyway', outcome: 'Great content. Top reply: "bestie that\'s a stalker".', change: { heat: 10, trouble: 'Obsession' }, size: { fans: 2 }, rolled: { bad: { outcome: 'Twelve more fans show up. One of them brought a tent.', change: { heat: 14, trouble: 'Obsession' }, size: { fans: -1 } }, unique: { outcome: 'The fan turns out to be a fashion-school stylist. Free styling for a week.', size: { fans: 3 } } } },
    ],
  },
  {
    id: 'followers-for-sale', category: 'chance', mood: 'trouble', trouble: 'Legal', title: 'Followers for sale', cast: 'Yin and Yang',
    expression: 'Smug', story: 'Yang purrs: "Grow slowly, grow true." Yin pushes a bag across the table: "Or don\'t."',
    repeat: 'season',
    choices: [
      { label: "Take Yang's advice", outcome: 'Yang smiles. That is all you get. It is a nice smile.', change: {} },
      { label: "Buy Yin's followers", outcome: 'Numbers up, and nobody can tell. Yet.', change: { money: -40 }, size: { fans: 3 }, rolled: { bad: { outcome: 'They are bots, and the platform purges them. Plus a few real fans who noticed.', change: { money: -40, heat: 8, trouble: 'Legal' }, size: { fans: -2 } } } },
    ],
  },

  // ── Stat-triggered (SD 9.7, 8.4) ──
  {
    id: 'friends-warning', category: 'stat', title: "A friend's warning", cast: 'An old friend',
    expression: 'Upset', story: 'Heat just passed 50. A friend texts: "hey u good?? ur name is all over my feed and not in a fun way"',
    choices: [
      { label: 'Take a break', outcome: 'You log off for an evening. It helps.', change: { heat: -10 } },
      { label: 'Ignore it', outcome: 'You keep posting. The replies keep getting worse.', change: {}, size: { haters: 1 } },
    ],
  },
  {
    id: 'bills-overdue', category: 'stat', title: 'Bills overdue', cast: 'A stack of envelopes',
    expression: 'Upset', story: 'You have less than $0. After three days in debt, followers start to leave every night. After a week you start to lose your things. The quickest way out is a job.', sticky: true,
    choices: [{ label: 'Got it', outcome: 'From day 3 in debt, followers start to leave.', change: {} }],
  },
  {
    id: 'lifeline', category: 'stat', title: 'A last-ditch lifeline', cast: 'Whoever still picks up',
    expression: 'Upset', story: 'Five days in debt. Your phone has stopped ringing. Then, for once, it rings.', sticky: true, hideLocked: true,
    choices: [
      { label: 'Call friends and family', outcome: 'Debt cleared. They will want a favour later.', change: {}, clearDebt: true, flag: 'favour:family', requires: ['Beloved', 'Relatable'] },
      { label: 'Start a fan fundraiser', outcome: 'Fans chip in. A small drift towards Controversial.', change: {}, size: { haters: 1 }, clearDebt: true, requires: ['Beloved', 'Relatable'], heatMax: 74 },
      { label: "Take Yin's shady deal", outcome: 'Yin clears the debt. He will ask for something dodgy in return.', change: {}, clearDebt: true, flag: 'favour:yin', requires: ['Controversial', 'Infamous'] },
      { label: 'Call a loan shark', outcome: 'Cash now, with interest. They will come to collect.', change: { heat: DEBT.loanSharkLegalHeat, trouble: 'Legal' }, clearDebt: true, flag: 'loan:shark', requires: ['Controversial', 'Infamous'], heatMin: 50 },
      { label: 'Sell your story', outcome: 'A tabloid tell-all. Money now, and the internet is furious.', change: { heat: DEBT.sellStoryOutrage, trouble: 'Outrage' }, clearDebt: true, requires: ['Infamous'], heatMin: 50 },
      { label: 'Refuse help', outcome: 'You put the phone down. Nobody calls twice.', change: {} },
    ],
  },
  {
    id: 'rival-passed', category: 'stat', title: 'You passed {rival.handle}', cast: '{rival.handle} (rival)',
    expression: 'Delighted', story: 'Months of rivalry, and today your follower count is bigger than {rival.hers}. {rival.She} has posted a picture of the sunset captioned "some of us have peace".',
    choices: [
      { label: 'Celebrate quietly', outcome: 'You screenshot it. Just for you. You look at it eleven times.', change: {}, size: { fans: 1 } },
      { label: 'Post about it', outcome: 'The internet loves a comeback; {rival} does not.', change: { heat: 4, trouble: 'Outrage' }, size: { fans: 2, haters: 1 }, feedPost: 'no thoughts just numbers going up 🏆' },
    ],
  },
  {
    id: 'sasha-fan', category: 'stat', title: '{rival} thinks you are a fan now', cast: '{rival.handle} (rival)',
    expression: 'Smug', story: 'You liked {rival.his} post. {rival.She} noticed, screenshotted it, and pinned it.',
    choices: [
      { label: 'Play along', outcome: 'You reply "biggest fan fr". Both fandoms lose it.', change: {}, size: { fans: 1 } },
      { label: 'Deny everything', outcome: 'The denial is funnier than the like. Mostly to other people.', change: {}, size: { haters: 1 } },
    ],
  },
  // M11 S4: dating privately carries a small chance of a rumour (game/hangouts.ts nightSocial).
  {
    id: 'dating-rumour', category: 'stat', title: 'Dating rumours', cast: 'A gossip account',
    expression: 'Shocked', story: 'Someone posted a blurry photo of you on a date. The comments: "WHO IS THAT" "zoom in on the hand??"',
    choices: [
      { label: 'Confirm it', outcome: 'The replies are pure keysmash. You\'re officially a public couple.', change: { heat: 6, trouble: 'Obsession' }, size: { fans: 1 }, flag: 'romance:public' },
      { label: 'No comment', outcome: 'Detectives zoom in on a sleeve for three days.', change: { heat: 3, trouble: 'Obsession' } },
    ],
  },
  {
    id: 'rival-took-deal', category: 'stat', title: '{rival} took your deal', cast: '{rival.handle} (rival)',
    expression: 'Upset', story: 'You missed the due day. The brand went to {rival} instead, and {rival.she} made sure everyone saw.',
    choices: [
      { label: 'Let it go', outcome: 'Quiet, but followers drift to {rival.him}.', change: {}, fanLossShare: 0.04 },
      { label: 'Call it out', outcome: 'Fewer leave, but the quote posts get nasty.', change: { heat: 6, trouble: 'Outrage' }, size: { haters: 1 }, fanLossShare: 0.02 },
    ],
  },
  {
    id: 'debt-asset', category: 'stat', title: 'Something has to go', cast: 'A repo van outside',
    expression: 'Upset', story: 'Seven days in debt. One of your things is taken to cover what you owe. What is lost can come back later.', sticky: true,
    choices: [{ label: 'Let it go', outcome: 'It is gone, for now.', change: {} }],
  },
  {
    id: 'unmoderated', category: 'stat', trouble: 'Obsession', title: 'Unmoderated comments', cast: 'A scam bot in your comments',
    expression: 'Shocked', story: 'Nobody checked the comments last night. A scam bot posted under your name, and some fans fell for it.',
    choices: [
      { label: 'Refund the fans', outcome: 'Expensive, but they stay.', change: { money: -SKIP_RISK.refund } },
      { label: 'Ignore it', outcome: 'Some fans leave. Haters: "imagine getting scammed by a bot lmao".', change: {}, size: { fans: -1, haters: 1 } },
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
