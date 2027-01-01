// What every Character Story is made with (ADR-119). Text rules: docs/WRITING_GUIDE.md.
import type { TierName, TroubleType } from '../../config/gameConfig';
import type { BondLevel } from '../../config/socialConfig';
import type { Stance } from '../../game/types';
import type { EventChoice, GameEvent } from '../events';
import type { ReplyDef } from '../inboxLines';

/** Whose story: a person's id (data/people.ts), or who they are to this player. */
export type StoryWho = string | 'bestFriend' | 'rival' | 'partner' | 'twins';

/** What a part needs before it plays. Until then the story waits; it never expires and never starts over. */
export type StoryNeeds = {
  bond?: BondLevel;
  tier?: TierName;
  /** Another story is finished (its id), or 'stall': Brian's first one, the bake stall (data/inboxLines.ts BFF_STORY). */
  after?: string;
  /** The rival only: how things stand with them. 'open' = nothing settled yet, or still feuding. */
  stance?: Stance | 'open';
};

type Common = {
  /** Starts with the story's id. */
  id: string;
  needs?: StoryNeeds;
  /** Plays only if the player has this flag (an earlier choice). The last version of a part has none, so one always fits. */
  if?: string;
};
export type StoryMessage = Common & { kind: 'message'; text: string; replies: ReplyDef[] };
export type StoryInvite = Common & { kind: 'invite'; text: string; spot: string };
export type StoryCard = Common & { kind: 'card'; card: GameEvent };
export type StoryPart = StoryMessage | StoryInvite | StoryCard;

export type StoryEnding = {
  id: string;
  if?: string;
  /** The line kept in the shared history. */
  history: string;
  /** Bond at the end. */
  bond: number;
  /** What they post on Flaunt. The twins don't post. */
  post?: string;
  /** How things stand with this person from now on. */
  stance?: Stance;
};

export type CharacterStory = {
  id: string;
  who: StoryWho;
  /** Shown in the relationship panel once it has started. */
  title: string;
  needs?: StoryNeeds;
  /** Doesn't count towards `atOnce`. */
  free?: boolean;
  /** Days between its parts, when more than the usual (config/characterStoryConfig.ts). */
  gap?: number;
  /** In order; a part is one version, or several with the first that fits playing. */
  parts: StoryPart[][];
  /** The first that fits. Each sets the flag `char:<story>:<ending>`, which the later Chapters read. */
  endings: StoryEnding[];
  /** Only for named creators: one message when the bond falls to Disliked, one when it has recovered. */
  fallOut?: { text: string; replies: ReplyDef[] };
  mended?: { text: string; replies: ReplyDef[] };
};

export const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
export const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
/** A reply: id, the button, bond change, their answer. `flag` remembers the choice. */
export const say = (id: string, label: string, bond: number, answer: string, flag?: string): ReplyDef => ({ id, label, bond, answers: [answer], ...(flag ? { flag } : {}) });
/** A card with this person in the picture. The part and the card share the id. */
export const card = (who: StoryWho, e: Omit<GameEvent, 'category' | 'with'>, more: Partial<Common> = {}): StoryCard =>
  ({ ...more, id: e.id, kind: 'card', card: { category: 'story', with: who, ...e } });
export const message = (id: string, text: string, replies: ReplyDef[], more: Partial<Common> = {}): StoryMessage => ({ ...more, id, kind: 'message', text, replies });
export const invite = (id: string, text: string, spot: string, more: Partial<Common> = {}): StoryInvite => ({ ...more, id, kind: 'invite', text, spot });
