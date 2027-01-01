// What every Chapter of the Main Story is made with (ADR-120). Text rules: docs/WRITING_GUIDE.md.
import type { TierName } from '../../../config/gameConfig';
import type { EventChoice, GameEvent } from '../../events';
import type { FeedComment } from '../../feed';
import type { ReplyDef } from '../../inboxLines';

/** A post that goes up with a part. `author`: 'royale' or a person's id. Names in the text are filled in. */
export type ChapterPost = { id: string; author: string; caption: string; cinema?: 'yeet' | 'content' | 'live'; likes: number; comments: FeedComment[] };

/** One version of a part. A part can bring a post, a message and a card at once, all on one morning. */
export type ChapterBeat = {
  /** The message's or the card's own id, and what the save remembers. */
  id: string;
  /** Plays only if the player has this flag (an earlier choice). */
  if?: string;
  /** Plays only for a player with a Controversial reputation or worse. */
  rough?: boolean;
  posts?: ChapterPost[];
  /** A comment under the player's newest post. */
  comment?: FeedComment;
  message?: { from: string; text: string; replies: ReplyDef[] };
  card?: GameEvent;
};

export type ChapterPart = {
  /** How far through the tier (0 to 1, from where the Chapter began to the next tier). 1 = the next tier is reached. */
  at: number;
  /** The first version that fits plays; the last has no conditions. */
  versions: ChapterBeat[];
};

export type Chapter = {
  id: number;
  title: string;
  /** Starts on this day at the earliest, and in this tier. */
  fromDay: number;
  tier: TierName;
  /** Reaching this tier lets the last part play. */
  until: TierName;
  /** Games that are already past this tier when the Chapter would start leave it out. */
  skipFrom: TierName;
  /** In Goals, while the Chapter is going on. */
  goal: { text: string; why: string; /** Once the tier is reached and the last part is still to come. */ soon: string };
  parts: ChapterPart[];
  /** The closing card: one line about a choice the player made (the first that fits), then the last line. {followers} is a number. */
  close: { memory: { if: string; text: string }[]; line: string; button: string; about: string };
};

export const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
/** A Chapter's card. It can't be drawn by chance. */
export const card = (e: Omit<GameEvent, 'category'>): GameEvent => ({ category: 'main', ...e });
export const said = (author: string, kind: FeedComment['kind'], text: string): FeedComment => ({ author, kind, text });
