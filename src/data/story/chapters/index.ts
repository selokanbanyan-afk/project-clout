// The Chapters of the Main Story after Chapter 1, in order (ADR-120). Chapter 1 is Brian's tutorial (data/story/tutorial.ts, chapterCards.ts).
// A new Chapter: its file here, its closing picture in story/moments.ts (CHAPTER_MOMENTS). Everything else comes by itself.
import type { GameEvent } from '../../events';
import { CHAPTER_2 } from './chapter2';
import type { Chapter, ChapterBeat } from './kit';

export type * from './kit';
export { BIO } from './chapter2';

export const CHAPTERS: Chapter[] = [CHAPTER_2];
export const findChapter = (id: number): Chapter | undefined => CHAPTERS.find((c) => c.id === id);

const BEATS: ChapterBeat[] = CHAPTERS.flatMap((c) => c.parts.flatMap((p) => p.versions));
/** A Chapter message by its ref in the Inbox. */
export const chapterText = (ref: string) => BEATS.find((b) => b.id === ref)?.message;
/** Every Chapter card, for the game's list of events. */
export const CHAPTER_EVENTS: GameEvent[] = [...BEATS.flatMap((b) => (b.card ? [b.card] : [])), ...CHAPTERS.flatMap((c) => c.sides.flatMap((s) => [s.start, s.end]))];
