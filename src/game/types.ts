import type { PetWay } from '../data/pets';
import type { AdContractId } from '../data/adContracts';
import type { FavourKind } from '../data/favours';
import type { CarryKind } from '../data/slots';
import type { HomeLook } from '../data/homes';
import type { TutorialStepId } from '../data/story/tutorial';
import type { PartId } from '../data/features';
// ─────────────────────────────────────────────────────────────
// GAME TYPES: the "shape" of the game's data.
//
// A type is a description, not a value: it says what fields
// something must have. TypeScript uses these to warn you when
// code expects a field that doesn't exist.
// ─────────────────────────────────────────────────────────────

import type { DaySlot, ReputationBand, TroubleType } from '../config/gameConfig';
import type { ActionMode, StatChange, ToneId } from '../data/actions';
import type { CharacterLook } from '../data/character';
import type { FeedComment, FeedPost, Reach } from '../data/feed';
import type { EquipmentLineId } from '../data/equipment';
import type { LocationId } from '../data/locations';
import type { Rarity } from '../data/van';
import type { StaffMember } from '../data/team';

/**
 * The profile picture. Separate from the character: changing it
 * never changes how the character looks in the Studio.
 */
/** The profile picture. `character` holds a still of the character's face (`src`), captured at creation and again whenever the player re-picks it. */
export type Avatar = { kind: 'character'; src?: string; /** The framing the still was taken with (PORTRAIT_FRAME); an older framing is retaken once. */ frame?: number } | { kind: 'preset'; id: string } | { kind: 'upload'; src: string };

export type PlayerStats = {
  handle: string;
  avatar: Avatar;
  niche: string;
  day: number;
  money: number;
  fans: number;
  haters: number;
  /** Heat is the sum of these four sub-totals, 0–100 (SD 3.7). */
  trouble: Record<TroubleType, number>;
  reputationBand: ReputationBand;
  /** Reputation score: the hater share, followed slowly (Milestone 4, SD 3.4). The band moves only past its line plus a margin. */
  reputationScore: number;
  /** After a Meltdown, Heat can't pass 99 until this day (SD 3.9). */
  meltdownCapUntil: number | null;
  /** Engagement multiplier, ×0.7 to ×1.5, measured from the last 7 days of posts (SD 2.13, D-05). */
  engagement: number;
  /** Debt (SD 8.4): the day the balance first ended a night below $0 (null = not in debt), the last lifeline, the asset rotation. */
  debt: { since: number | null; lastLifelineDay: number | null; assetTurn: number; /** The day the debt warning last showed (v0.9). */ warnedDay?: number };
  /** Starting trait (Milestone 6, data/traits.ts). */
  trait: string;
  /** Secondary niche, chosen through the Expansion special (SD 4.9; Milestone 6). */
  niche2: string | null;
  /** Rebrand (SD 4.10): the last rebrand day and the "Rebuilding" slowdown. */
  rebrand: { lastDay: number | null; rebuildUntil: number; rebuildMult: number };
};

/** Mini-game practice (Milestone 6): plays and three-star runs per mini-game. */
export type Mastery = Record<string, { plays: number; threes: number }>;

/**
 * Progression (Milestone 6): counters behind goals, briefs and
 * achievements; which goals, briefs, requests and milestones are done.
 */
export type Progress = {
  /** Lifetime counters: posts, jobs, threes, trend rides, places (l_park) and more. */
  stats: Record<string, number>;
  /** Career goals done, with the day. Three open at a time (data/goals.ts). */
  goalsDone: Record<string, number>;
  /** ADR-106: the day each part of the game opened. Missing = everything is open (older saves, the demo). */
  opened?: Partial<Record<PartId, number>>;
  /** This week's three briefs and the counters when the week began. */
  week: { n: number; ids: string[]; base: Record<string, number>; done: string[] };
  /** The creator request waiting to be fulfilled. */
  request: { id: string; until: number; pay: number } | null;
  /** Times each request was fulfilled, and when each was last offered. */
  requestsDone: Record<string, number>;
  requestOffered: Record<string, number>;
  nextRequestDay: number;
  /** How many follower milestones have been reached (index into MILESTONES). */
  milestones: number;
  achievements: string[];
  mastery: Mastery;
  /** Most followers ever: milestones never replay after a fall. */
  peak: number;
  /** Lines to show the player (a goal done, a brief done). Shown on the result and tally screens. */
  news: string[];
  /** v0.9 (ADR-087): the day each kind of carry-over last helped. */
  carryUsed?: Partial<Record<CarryKind, number>>;
  /** v0.9 (ADR-104): the day the last town find was picked up (game/townFinds.ts). */
  townFind?: number;
  /** v0.9 (ADR-104): the ad contract signed last, and its last day. */
  adContract?: { id: AdContractId; until: number };
  /** v0.9 (ADR-104): the player said yes to the waiting creator request: it is a quest. */
  requestAccepted?: string;
};

/** Weekly specials (Milestone 6): the rival duel, the pop-up stall and the merch drop. */
export type Weekly = {
  duel: { week: number; target: number; done: boolean; score?: number; won?: boolean } | null;
  popupWeek: number;
  merchWeek: number;
};

/** The character's appearance (Style), M10: the kit's character format (data/character.ts). Not the profile picture. */
export type Look = CharacterLook;

export type Wardrobe = {
  owned: string[];
  /** Where an item is worn (data/clothing.ts wearKey: a category, or "Accessories:<part>") → item id. Save v11. */
  equipped: Partial<Record<string, string>>;
  /** Saved outfits (three placeholders). */
  outfits: (Partial<Record<string, string>> | null)[];
};

/** v0.8 (save v16): a pet you have (game/vanRules.d.ts). */
export type OwnedPet = { species: string; coat: string; shiny?: string; accessories: { id: string; color?: string }[] };

/** ADR-122: what you and a pet share. Kept by species, also while it is at daycare or lost. */
export type PetCare = {
  name?: string;
  /** Friendship points (config/petConfig.ts PET_LEVELS). */
  bond: number;
  /** The days you last spent time together and last posted it. */
  played?: number;
  posted?: number;
  /** Its own story cards that already came (data/petEvents.ts PET_EVERY). */
  told?: string[];
  /** What it loves and hates, once found out. */
  knows?: { loves?: boolean; hates?: boolean };
};

export type Owned = {
  petCare?: Record<string, PetCare>;
  homeId: string;
  /** What sits on each anchor of the room. */
  /** Slot id (data/homes.ts HomeSlot.id) → item id. Save v8 (M12-3): furniture uses the engine's slot ids. */
  placed: Partial<Record<string, string>>;
  /** Bought furniture not yet placed. */
  storage: string[];
  equipment: Record<EquipmentLineId, number>;
  /** Hired staff, one per role (Milestone 5). */
  team: StaffMember[];
  /**
   * v0.8 (save v16, shops package): one pet per species, wearing one of its skins (or a shiny) and up to two
   * accessories. Pets come from the Yin and Yang Van.
   */
  pets: OwnedPet[];
  /** v0.8 (save v16): the skins found for each species (`*id` for a shiny). Finding a pet again unlocks another. */
  petSkins: Record<string, string[]>;
  /** Pets that ran away before `lostPet` and aren't found yet: they are found after it. */
  alsoLost?: OwnedPet[];
  /** The pet that ran away while in debt, until it is found (special "find-pet"). */
  lostPet?: OwnedPet;
  /** v0.8 (save v16): pet accessories found in the Van (the rig's accessory ids). */
  petAccessories: string[];
  /** Studio sets owned (Milestone 7). */
  sets: string[];
  /** The set standing behind the filming spot, if any (needs the City apartment or bigger). */
  setUp: string | null;
  /** v0.8 (save v13): each home's look, by home id (data/homes.ts HomeLook). Missing = as built. */
  homeLook: Record<string, HomeLook>;
};

export type Van = {
  /** Unopened boxes by tier id. */
  boxes: Record<string, number>;
  tokens: number;
  /** Everything found, once each (v0.8, save v16: with its pool id, data/vanPool.js). */
  collection: { id?: string; name: string; rarity: Rarity; tier: string }[];
  /** Boxes opened since the last Epic+ / Legendary, per tier. */
  counters: Record<string, { sinceEpic: number; sinceLegendary: number }>;
  /** The last box opened. v0.8: `id` is the pool find; `pet` a pet or skin found (`newSkin`: a species you had). */
  lastPull: { id?: string; name: string; rarity: Rarity; tier: string; duplicate: boolean; tokens: number; pet?: OwnedPet; newSkin?: boolean } | null;
};

/** 'active' = a running brand contract (Milestone 5). */
export type OfferStatus = 'open' | 'applied' | 'accepted' | 'active' | 'declined' | 'done' | 'missed';

/** An offer's progress. Contracts add their window and goal progress. */
export type OfferEntry = { status: OfferStatus; dueDay?: number; startDay?: number; progress?: number; paid?: number; /** Milestone 7: last day a contract post wore the brand's piece. */ pieceDay?: number; /** TM-03: the Morning the offer was first seen closed (done, declined or missed). */ closedDay?: number };

/** M11: a stance with a person (the rival's comes from the feud's flags). */
export type Stance = 'feud' | 'ally' | 'frenemy' | 'nemesis';

/** M11: the private relationship with one person (S-D1: −100 to +100). */
export type Bond = {
  score: number;
  /** Shared history, newest first: day, what happened, the bond change. */
  history: { day: number; text: string; delta: number }[];
  lastContact?: number;
  stance?: Stance;
};

/** M11 S2: something that happened in the network, shown at the top of the feed. */
export type NetworkMoment = { id: string; day: number; slot: string; who: string; kind: 'followedBack' | 'followed' | 'requestYes' };

/** M11 S3: what an Inbox message is about; its reply choices come from `data/inboxLines.ts` by kind. */
export type MessageKind =
  | 'collabYes' | 'collabNo' | 'unfollow' | 'request' | 'thanks' | 'rivalUnfollowed' | 'bffUnfollowed'
  // S4
  | 'hangoutNo' | 'invite' | 'missed' | 'spark' | 'officialYes' | 'officialNo' | 'breakup' | 'theyEnded' | 'rivalCouple' | 'bffCheckIn' | 'bffStory'
  // M13: Brian's tutorial runs (copied so they can be reread) and his day-2 invite.
  | 'tutorial' | 'tutorialInvite'
  // v0.9 (ADR-086): what they said when they did you a favour.
  | 'favour'
  // v0.9 (ADR-119): a part of a Character Story; `ref` is the part's id.
  | 'story';

/** M11 S3: one message in the Inbox. A thread is every message from one person. */
export type InboxMessage = {
  id: string;
  day: number;
  slot: string;
  from: string;
  kind: MessageKind;
  text: string;
  /** The reply the player picked (by id), and their answer to it. */
  picked?: string;
  answer?: string;
  read?: boolean;
  /** v0.9 (ADR-104): how a request ended (game/quests.ts). */
  quest?: 'done' | 'missed';
  /** A creator request's id (kind 'request'). */
  ref?: string;
};

/** M11: the network and relationships (the audience stays in PlayerStats). */
export type Social = {
  /** Who follows whom, as (from, to) pairs; the player is "me". Mutual is read from this, never stored. */
  follows: [string, string][];
  bonds: Record<string, Bond>;
  /** S2: the day each person next thinks about following the player. */
  considerOn?: Record<string, number>;
  /** S2: follow-back requests: sent (answer on `answerDay`) or turned down (ask again from `retryDay`). */
  requests?: Record<string, { sentDay: number; answerDay: number } | { noDay: number; retryDay: number }>;
  /** S2: newest first. */
  moments?: NetworkMoment[];
  /** S2: people the player has met (seen in the feed, followed, followed by): who search can find. */
  known?: string[];
  /** S2: whose turn it is among followed creators to post next. */
  followIndex?: number;
  /** S3: messages, newest first. */
  inbox?: InboxMessage[];
  /** S4: the day the player last spent time with each person (once a day). */
  hungOut?: Record<string, number>;
  /** v0.9 (ADR-080): the day each hangout moment last played, by moment id (data/hangoutMoments.ts). */
  shared?: Record<string, number>;
  /** v0.9 (ADR-106): the place the player set out to open ("Go there"): Go out offers it first while it is closed. */
  headed?: LocationId;
  /** v0.9: what the player has found out about people: the reaction they love, the one they can't stand. */
  learned?: Record<string, { loves?: boolean; hates?: boolean }>;
  /** v0.9 (ADR-086): favours (data/favours.ts). `used`: when each kind was last done, and by whom.
   *  `live`: ones waiting to be used, with the last day they count. `small`: specials a friend opened. */
  favours?: {
    used?: Partial<Record<FavourKind, { who: string; day: number }>>;
    live?: Partial<Record<'raid' | 'pass' | 'pep', { who: string; until: number }>>;
    small?: string[];
  };
  /** v0.9 (ADR-089): the rival's next move. `plan`: where and when (a day and a slot); `last`: how the one before went. */
  rivalMove?: RivalMove;
  /** S4: hangouts booked through invites (for one day each). */
  booked?: { who: string; day: number; spot: string }[];
  /** S4: dating. */
  romance?: Romance;
  /** S4: the Best Friend's story beat (0–5) and the check-ins already sent. */
  bff?: { beat: number; beatDay: number; said: string[] };
  /** v0.9 (ADR-119): Character Stories that have started, by story id. */
  stories?: Record<string, StoryProgress>;
};

/** v0.9 (ADR-119): how far a Character Story is (game/characterStories.ts). */
export type StoryProgress = {
  /** Parts already played. */
  part: number;
  /** The day of the latest one, and of the first. */
  day: number;
  since: number;
  /** What came on `day`. */
  last?: 'message' | 'invite' | 'card' | 'end';
  who?: string;
  /** The day you fell out, while it isn't mended. */
  out?: number;
  /** The ending's id, once it is over. */
  end?: string;
};

/** v0.9 (ADR-089): what the rival announced, and what the player did about it (game/rivalMove.ts). */
export type RivalMove = {
  plan?: { place: LocationId; day: number; slot: number; teased: number; beat?: boolean; joined?: boolean };
  last?: 'beat' | 'join' | 'ignored';
  lastPlace?: LocationId;
  /** The day of the latest tease (ADR-118): one for each of RIVAL_MOVE.weekdays, even when a planned card delays it. */
  teased?: number;
};

/** v0.9 (ADR-089): the story being told in three posts (game/series.ts), and the day each one was finished. */
export type SeriesState = {
  /** `made`: parts posted. `picks`: the cliffhanger picked after each; one fewer than `made` = still to pick. */
  now?: { id: string; made: number; picks: number[]; day: number };
  done?: Record<string, number>;
  /** The second cliffhanger of the story just told: its last line follows it. */
  lastPick?: number;
};

/** M11 S4: romance (kissing is the limit). One partner at a time. */
export type Romance = {
  /** People who sparked: the day it happened. */
  sparks: Record<string, number>;
  /** "As friends!": no spark with them until this day. */
  friendsUntil: Record<string, number>;
  /** Dates had, by person. */
  dates: Record<string, number>;
  partner?: string;
  since?: number;
  public?: boolean;
  /** The day "Ask to be official" was last asked, by person (once a day). */
  askedOn?: Record<string, number>;
};

export type Flaunt = {
  feed: FeedPost[];
  /** v0.9 (ADR-090): the post left running overnight, and how last night's went (game/overnight.ts). */
  cooking?: { post: string; day: number };
  cooked?: { post: string; day: number; result: 'cold' | 'warm' | 'boiled'; fans: number; line: string };
  liked: string[];
  /** Day each creator was last liked (likes raise bond at most +1 a day). */
  likedOn: Record<string, number>;
  offers: Record<string, OfferEntry>;
  /** How many feed items the player has seen (the dock shows the rest as new). */
  seen: number;
  /** Whose turn it is among the other creators (not the rival) to post next. */
  nextPoolIndex: number;
  /** Milestone 3: each creator's followers and last post day, kept in state (SD 2.8, 2.9). */
  creators: Record<string, { followers: number; lastPostDay: number; captionIndex: number }>;
  /** Other creators' posts still due today (SD 2.7: 3–5 a day). */
  creatorQuota: { day: number; left: number; /** M11 S2: creator posts made today (followed accounts fill two in three). */ made?: number };
  /** A trend the player just rode; the rival may copy it on her next post (SD 2.8). */
  rivalCue: string | null;
  /** The player has passed the rival (the stat event fired). */
  rivalPassed: boolean;
  /** Brands paused after a missed due day, until this day (SD 2.10). */
  brandPausedUntil: Record<string, number>;
  /** An accepted collab request: who, and the last day it can be made (SD 2.9). */
  collab: { creatorId: string; untilDay: number } | null;
  /** Creators asked for a collab today (one ask a day each). */
  collabAskedOn: Record<string, number>;
  /** v0.9 (ADR-090): the day of the last collab with each person. */
  collabedOn?: Record<string, number>;
};

/** One action the player took today. */
export type DayLogEntry = {
  actionId: string;
  mode: ActionMode;
  slots: DaySlot[];
  postId?: string;
  /** Money this action earned (M9 cash breakdown). Optional: entries from older saves have none. */
  money?: number;
};

/** v0.9 (ADR-087): what the last action left for the next slot (data/slots.ts): a job's item, or the friend who came along. */
export type Carry = { kind: CarryKind; job?: string; who?: string };

export type DayState = {
  /** Index into DAY_SLOTS of the next free slot; = DAY_SLOTS.length when the day is used up. */
  slotIndex: number;
  log: DayLogEntry[];
  /** v0.9 (ADR-104): slots an event took, with its title. */
  takenBy?: Partial<Record<DaySlot, string>>;
  /** v0.9 (ADR-087): only the next action can use it. Optional: older saves have none. */
  carry?: Carry;
  /** 'staff' = a Moderator handles tonight; the Night slot is free for an action (Milestone 5). */
  /** 'friend' = a friend covers tonight as a favour (ADR-086). */
  moderation: 'scheduled' | 'skipped' | 'done' | 'staff' | 'friend';
  start: { fans: number; haters: number; heat: number; money: number };
  income: number;
  livingCosts: number;
  /** Slots whose living cost has been taken today (each slot once, used or passed). */
  slotsCharged: number;
  likesToday: number;
  eventsToday: number;
  chanceFired: boolean;
  /** A job event has played (or been queued) today: at most one a day (Milestone 4). */
  jobEventFired?: boolean;
  /** A content event has played (or been queued) today: at most one a day (Milestone 4). */
  contentEventFired?: boolean;
  /** Action tags from today, read by chance events (SD 1.8). */
  tags: string[];
  /** The end-of-day check has played its one event (SD 9.4: one per check point). */
  endEventShown?: boolean;
  /** Tonight's reputation drift, for the tally (Milestone 4). */
  reputationDrift?: 'up' | 'down' | 'flat';
  /** The end-of-day costs, once settled (null until then). */
  settledCosts: { fixed: number; weekly: number; tax: number } | null;
  /** Brand contract fees paid tonight (Milestone 5). */
  contractPay?: number;
  /** What old posts earned tonight (v0.9, ADR-082). */
  royalties?: number;
  /** Money from goals, briefs, requests and milestone gifts today (v0.9: its own line in the tally). */
  goalMoney?: number;
  /** Money gained or lost in today's events. */
  eventMoney?: number;
};

/**
 * Options set in the post composer (SD 1.3). There is no "ride the
 * trend" switch (D-02): trend compatibility is worked out from the
 * content type, outfit and location (performance.trendCompat). The
 * pose is cosmetic.
 */
export type ComposerOptions = {
  tone: ToneId;
  pose: string;
  location: LocationId;
  /** Trending sound (the old "popular music" extra), videos and streams. */
  music: boolean;
  partnerId?: string;
  offerId?: string;
  /** With a secondary niche: which niche the post is made for (SD 4.9, Milestone 6). */
  forNiche?: 'primary' | 'secondary';
  /** A niche content action's topic (a genre, prank, dish, workout), v0.5. */
  topic?: string;
  /** Expansion and Rebrand reveal: the niche chosen before playing (Milestone 6). */
  nicheChoice?: string;
  /** v0.9 (ADR-104): the sponsor picked for an ad contract. */
  adContract?: AdContractId;
  /** M10 expansion: the Character v0.6 pose (data/look.ts POSE_FAMILIES); `pose` holds its trend name. Cosmetic. */
  rigPose?: string;
  /** v0.9 (ADR-096): what happens in a video, stream or collab (data/contentMoves.ts), in place of a pose. */
  move?: string;
  /** M10 expansion: the face in this post (one of the 13 expressions). Cosmetic. */
  expression?: string;
  /** Unboxing: which box from storage to open on camera (data/van.ts tier id). */
  boxId?: string;
  /** ADR-122: a photo at home starring the pet that lives with you. */
  withPet?: boolean;
  /** M11 S4: a hangout's person, and whether it is a date. */
  withPerson?: string;
  date?: boolean;
  /** v0.9 (ADR-089): the choice picked on an outing, and the series this post is a part of. */
  pick?: number;
  series?: string;
};

export type ActionResult = {
  actionId: string;
  mode: ActionMode;
  stars?: number;
  /** The mini-game's raw score, 0–1 (Milestone 6). */
  score?: number;
  /** Today's twist on this mini-game, if one paid extra. */
  twist?: string;
  /** Goals, briefs and requests completed by this action. */
  news?: string[];
  change: StatChange;
  livingCost: number;
  /** What the action did to the cash in all: pay, living cost and rewards (optional: older saves lack it). */
  cash?: number;
  slots: DaySlot[];
  post?: { id: string; likesShown: number; likesFinal: number; views?: number; reach: Reach; comments: FeedComment[]; commentCount?: number; trendTag?: string };
  /** v0.9 (ADR-087): the slot's mood and the carry-over that helped, what the night did, and what is left for the next slot. */
  /** v0.9 (ADR-103): what fans tipped for this post (part of `change.money`). */
  tips?: number;
  /** v0.9 (ADR-104): what the ad contract paid for this post (part of `change.money`). */
  adPay?: number;
  slotNews?: { mood?: DaySlot; night?: 'fly' | 'flop'; used?: Carry; left?: Carry & { again?: number } };
  /** v0.9 (ADR-089): an outing: which meeting, where, the choice picked and what it did. */
  outing?: { id: string; at: LocationId; pick: number; slot: number; bondFrom: number; bondTo: number; item?: string };
  /** ADR-122: the pet (species) whose personality helped this post do well. */
  petHelped?: string;
  /** ADR-122: time with the pet: what you did, and the friendship before and after. */
  pet?: { species: string; way: PetWay; loved?: boolean; hated?: boolean; from: number; to: number };
  /** v0.9 (ADR-089): the part of a series this post was. */
  series?: { id: string; part: number };
  /** Heat the action added, one entry per source and trouble type (SD 3.7). */
  heat?: { points: number; trouble: TroubleType; label: string }[];
  pull?: Van['lastPull'];
  tierReached?: string;
  /** M11 S4: a hangout or date, for the scene; `ending` is picked on a date with the partner (Kiss, Hug, Goodnight). */
  hangout?: { with: string; spot: string; date: boolean; endings?: boolean; ending?: string; /** v0.8: the day slot it happened in (the result shows after the slot moves on). */ slot?: number; /** v0.9: the moment that plays (data/hangoutMoments.ts) and the choice picked. */ moment?: string; pick?: number; /** v0.9: the bond before and after. */ bondFrom?: number; bondTo?: number };
};

export type DayTally = {
  day: number;
  fansChange: number;
  hatersChange: number;
  followersEnd: number;
  likesToday: number;
  income: number;
  livingCosts: number;
  fixedCosts: number;
  weeklyCosts: number;
  /** Household tax tonight (Milestone 5). */
  tax: number;
  /** Money when the day began and when it ended: the difference is "Net today". */
  moneyStart: number;
  moneyEnd: number;
  /** Optional: a tally saved before v0.9's royalties has none. */
  royalties?: number;
  goalMoney: number;
  eventMoney: number;
  heatStart: number;
  heatEnd: number;
  reputation: ReputationBand;
  /** Which way reputation moved tonight: towards Beloved (up), towards Notorious (down), or neither. */
  reputationDrift: 'up' | 'down' | 'flat';
  reputationScore: number;
  archetype: string;
};

/**
 * The DAY FLOW: which step of the day is on screen.
 *   idle        → the player chooses the next action
 *   minigame    → the manual version of an action
 *   result      → what an action did (and its post in Flaunt)
 *   celebration → a follower tier was crossed
 *   event       → an event card (chosen = picked choice, once picked)
 *   outing      → out somewhere: a small choice before the slot is spent (ADR-089)
 *   moderation  → tonight's moderation: manual, automatic or skip
 *   moderating  → the Block / Reply / Like mini-game
 *   tally       → end-of-day summary
 */
export type FlowState =
  | { phase: 'idle' }
  | { phase: 'minigame'; actionId: string; options?: ComposerOptions; started?: boolean }
  | { phase: 'result'; result: ActionResult }
  | { phase: 'celebration'; tier: string }
  | { phase: 'milestone'; index: number }
  /** ADR-120: a Chapter's closing card. */
  | { phase: 'chapter'; id: number }
  | { phase: 'event'; eventId: string; chosen: number | null; result?: EventResult }
  | { phase: 'outing'; outing: string }
  | { phase: 'moderation' }
  | { phase: 'moderating'; comments: FeedComment[]; index: number; correct: number }
  | { phase: 'tally'; tally: DayTally };

/** How a picked choice turned out: the rolled version and what actually changed (Milestone 4). */
export type EventResult = { variant: 'good' | 'bad' | 'unique'; outcome: string; change: StatChange; followUp?: string; feedPost?: boolean; opensSpecial?: string; /** ADR-119: whose bond with the player it moved, and which way. */ bond?: { who: string; up: boolean } };

/** What the event engine remembers (SD 9.9): when each event and cast last appeared, armed lines, fresh action tags. */
export type EventMemory = {
  seen: Record<string, number>;
  seenSeason: Record<string, string>;
  castSeen: Record<string, number>;
  /** Stat lines that have fired and wait to re-arm (Heat 25 / 50 / 75, outnumbered). */
  fired: string[];
  /** Action tags, 1 when used, fading each night (SD 9.8). */
  tagWeights: Record<string, number>;
};

export type BookedEvent = { id: string; day: number };

export type QueuedEvent = { id: string; category: 'scheduled' | 'main' | 'story' | 'stat' | 'chance' };

/** Today's trend. `tag` is '' on quiet days between trends (TREND_TIMING, Dec 16); `last` remembers the previous trend so the next differs. */
/** `next`: the coming trend, once a friend has tipped it off (ADR-086). */
export type TrendState = { tag: string; dayOfTrend: number; last?: string; next?: string };

/** Everything the game needs to remember. One object, one place. */
/** M13: Brian's tutorial (days 1 to 5, ADR-106). `step` is the step in progress; 'done' once Chapter 1's card closes (or for old saves). */
export type TutorialState = {
  step: TutorialStepId | 'done';
  /** Show Brian's tips: pop-ups, pointers and the first-post lock (C3; Settings › Guide). */
  tips: boolean;
  /** Steps reached, in order (Settings › Guide lists them). */
  seen: (TutorialStepId | `first:${string}`)[];
  /** A step whose closing lines are still to be shown (D1-5, D1-8, D1-11, D3-1). */
  after?: TutorialStepId;
  /** How many people the player followed when D2-4 started. */
  follows?: number;
};

/** A quest of a Chapter: the counters when it began, and the day it was done (ADR-121). */
export type QuestProgress = { base: Record<string, number>; done?: number };

/** How far a Chapter is (ADR-120, ADR-121). */
export type ChapterProgress = {
  /** 2: the Chapters with quests. Without it, an older game's Chapter: it starts again. */
  v?: 2;
  /** Parts played. */
  part: number;
  /** The day the last one played. */
  day: number;
  /** The last day one of its cards came, side quests too. */
  told?: number;
  /** The quest of the last part. */
  quest?: QuestProgress;
  /** Side quests by id. `end`: the day its last card came. */
  sides?: Record<string, QuestProgress & { end?: number }>;
  /** The next part's card is ready since this day, but the days had planned cards. */
  due?: number;
  /** The day it closed. */
  end?: number;
  /** An older game was already past it: it never played. */
  skipped?: boolean;
};

/** M13: the story so far; `chapters` since ADR-120. */
export type StoryState = {
  coldOpen: 'seen' | 'skipped' | 'legacy';
  /** The player's first post (read by Chapter 5). */
  firstPost?: string;
  /** 'ownedTheMeme', 'saidNo', … */
  flags: string[];
  /** ADR-120: progress by Chapter number, from Chapter 2. */
  chapters?: Record<number, ChapterProgress>;
};

export type GameState = {
  player: PlayerStats;
  look: Look;
  wardrobe: Wardrobe;
  owned: Owned;
  van: Van;
  flaunt: Flaunt;
  /** M11: follows and bonds with named people. */
  social: Social;
  /** v0.9 (ADR-089). Optional: older saves have none. */
  series?: SeriesState;
  trend: TrendState;
  day: DayState;
  flow: FlowState;
  /** Events waiting to be shown, highest priority first. */
  eventQueue: QueuedEvent[];
  /** Special actions currently opened by events. */
  specials: string[];
  /** Memory flags set by event choices (SD 9.11). */
  flags: string[];
  /** Follow-up events booked by choices; they fire after the next action at stat priority (SD 9.5). */
  booked: BookedEvent[];
  memory: EventMemory;
  /** Goals, briefs, requests, milestones, achievements, mastery (Milestone 6). */
  progress: Progress;
  weekly: Weekly;
  /** A follower milestone waiting to be shown after the current result (Milestone 6). */
  pendingMilestone: number | null;
  /** A tier celebration waiting to play after the current result. */
  pendingCelebration: string | null;
  /** A short message for the player (toast), e.g. after buying something. */
  toast: string | null;
  /** M13: Brian's tutorial and the story (save v15). */
  tutorial: TutorialState;
  story: StoryState;
};
