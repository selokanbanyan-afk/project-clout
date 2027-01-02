// What every Chapter of the Main Story is made with (ADR-120). Text rules: docs/WRITING_GUIDE.md.
import { tx } from '../../../text/language';
import type { TierName } from '../../../config/gameConfig';
import type { EventChoice, GameEvent } from '../../events';
import type { FeedComment } from '../../feed';
import type { PartPlace } from '../../features';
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
  /** More comments there: an earlier choice coming back (`if`), or a hint. */
  echoes?: { if?: string; comment: FeedComment }[];
  message?: { from: string; text: string; replies: ReplyDef[] };
  card?: GameEvent;
};

/** What a task counts: one of these numbers in `progress.stats` going up, different places posted from, or followers reached. */
export type TaskCount = { stats: string[] } | { places: true } | { followers: true };
/** One line of a quest. `need`: how many, from the moment the quest began (followers: the number to reach). */
export type QuestTask = { text: string; need: number; count: TaskCount; /** Where to do it. */ hint: string; goesTo?: PartPlace };
export type QuestReward = { money?: number; tokens?: number };
/** Things to do in normal play, with no time limit. */
export type Quest = { title: string; why: string; tasks: QuestTask[]; reward: QuestReward };

export type ChapterPart = {
  /** At least this many days after the part before it. */
  gap: number;
  /** The first version that fits plays; the last has no conditions. */
  versions: ChapterBeat[];
  /** Begins with this part. The next part waits until it is done. */
  quest?: Quest;
};

/** Somebody who needs the player's help, on the side. It opens with a card and ends with one; the Chapter never waits for it. */
export type SideQuest = {
  id: string;
  /** Can begin once this many parts have played. */
  after: number;
  start: GameEvent;
  quest: Quest;
  end: GameEvent;
  /** Nobody new to come to the last night (the closing card counts people). */
  alone?: boolean;
};

export type Chapter = {
  id: number;
  title: string;
  /** Starts on this day at the earliest. */
  fromDay: number;
  /** Games that already reached this tier when the Chapter would start leave it out. */
  skipFrom: TierName;
  /** What the player is trying to do, from this many parts on. Always shown in Goals. */
  aims: { from: number; text: string }[];
  /** In Goals, while the next part is on its way. */
  soon: string;
  parts: ChapterPart[];
  sides: SideQuest[];
  /** The closing card: lines about the player's choices (from each list the first that fits), who was there, then the last line. {followers} is a number. */
  close: { memory: { if: string; text: string }[][]; /** By how many side quests were finished, the largest first. */ helped: { atLeast: number; text: string }[]; line: string; button: string; about: string };
};

export const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
/** A Chapter's card. It can't be drawn by chance. */
export const card = (e: Omit<GameEvent, 'category'>): GameEvent => ({ category: 'main', ...e });
export const said = (author: string, kind: FeedComment['kind'], text: string): FeedComment => ({ author, kind, text });

const OUTDOORS = ['park', 'city-park', 'public-park', 'garden', 'beach', 'waterfront', 'camping'].map((id) => `l_${id}`);
const POST: Pick<QuestTask, 'hint' | 'goesTo'> = { hint: tx('Action → Content', 'Action → Konten'), goesTo: { id: 'action', tab: 'content' } };
const n = (need: number, one: string, many: string) => (need === 1 ? one : many);
/** The tasks quests are made of. Every kind of player can do all of them. */
export const TASKS = {
  posts: (need: number): QuestTask => ({ ...POST, need, count: { stats: ['posts'] }, text: tx(`Make ${need} ${n(need, 'post', 'posts')}`, `Buat ${need} post`) }),
  places: (need: number): QuestTask => ({ ...POST, need, count: { places: true }, text: tx(`Post from ${need} different places`, `Posting dari ${need} tempat berbeda`) }),
  outdoors: (need: number): QuestTask => ({ ...POST, need, count: { stats: OUTDOORS }, text: tx(`Make ${need} posts outdoors`, `Buat ${need} post di luar ruangan`) }),
  kind: (need: number): QuestTask => ({ ...POST, need, count: { stats: ['t_wholesome'] }, text: tx(`Make ${need} Wholesome posts`, `Buat ${need} post Wholesome`) }),
  trend: (need: number): QuestTask => ({ ...POST, need, count: { stats: ['trend'] }, text: tx(`Make ${need} ${n(need, 'post', 'posts')} that ${n(need, 'fits', 'fit')} a trend`, `Buat ${need} post yang cocok dengan tren`) }),
  jobs: (need: number): QuestTask => ({ need, count: { stats: ['jobs'] }, text: tx(`Work ${need} ${n(need, 'shift', 'shifts')}`, `Kerja ${need} shift`), hint: tx('Action → Jobs', 'Action → Kerja'), goesTo: { id: 'action', tab: 'jobs' } }),
  waiter: (need: number): QuestTask => ({ need, count: { stats: ['j_waiting-tables'] }, text: tx(`Work ${need} ${n(need, 'shift', 'shifts')} as a waiter`, `Kerja ${need} shift jadi pelayan`), hint: tx('Action → Jobs', 'Action → Kerja'), goesTo: { id: 'action', tab: 'jobs' } }),
  people: (need: number): QuestTask => ({ need, count: { stats: ['outings', 'hangouts'] }, text: tx(`Go out or hang out ${need} ${n(need, 'time', 'times')}`, `Jalan atau nongkrong ${need} kali`), hint: tx('Action → Go out or Hangouts', 'Action → Jalan atau Nongkrong'), goesTo: { id: 'action', tab: 'hangouts' } }),
  clothes: (need: number): QuestTask => ({ need, count: { stats: ['clothes'] }, text: tx(`Buy ${need} ${n(need, 'piece', 'pieces')} of clothing`, `Beli ${need} baju`), hint: tx('Map → Clothing store', 'Map → Toko baju'), goesTo: { id: 'map', store: 'clothing' } }),
  followers: (need: number): QuestTask => ({ need, count: { followers: true }, text: tx(`Reach ${need.toLocaleString('en-US')} followers`, `Capai ${need.toLocaleString('id-ID')} followers`), hint: tx('Posts bring followers', 'Post menambah followers') }),
};
