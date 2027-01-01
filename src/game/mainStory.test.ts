// When the Chapters play and close (ADR-120).
import { describe, expect, it } from 'vitest';
import { MAIN_STORY } from '../config/mainStoryConfig';
import { applyEventChoice, continueAfterCelebration, continueAfterEvent } from './commands';
import { chapterGoal, chapterProgress, chapterReady, closingWords, forceChapter, morningChapter, playerBio } from './mainStory';
import { CHAPTERS } from '../data/story/chapters';
import { repliesFor } from './inbox';
import { createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const game = (day: number, fans: number, more: Partial<GameState> = {}): GameState => {
  const s = createInitialState('new');
  return { ...s, tutorial: { ...s.tutorial, step: 'done' }, player: { ...s.player, day, fans, haters: 0 }, eventQueue: [], flow: { phase: 'idle' }, ...more };
};
const at = (s: GameState, day: number, fans = s.player.fans): GameState => ({ ...s, player: { ...s.player, day, fans }, eventQueue: [] });
const answer = (s: GameState, id: string, choice: number, luck = 0): GameState => ({ ...applyEventChoice({ ...s, eventQueue: s.eventQueue.filter((q) => q.id !== id), flow: { phase: 'event', eventId: id, chosen: null } }, choice, () => luck), flow: { phase: 'idle' } });
const queued = (s: GameState) => s.eventQueue.map((q) => q.id);

describe('Chapter 2', () => {
  it('waits for Brian\'s days to be over', () => {
    expect(morningChapter(game(6, 200)).story.chapters).toBeUndefined();
    const s = game(8, 200);
    expect(morningChapter({ ...s, tutorial: { ...s.tutorial, step: 'd4.wake' as never } }).story.chapters).toBeUndefined();
  });

  it('opens with Royale\'s post and Brian\'s message, which can be answered', () => {
    const s = morningChapter(game(7, 200));
    expect(s.flaunt.feed.some((p) => p.id === 'ch2-royale-joke')).toBe(true);
    const m = (s.social.inbox ?? []).find((x) => x.ref === 'ch2-joke')!;
    expect(repliesFor(s, m)).toHaveLength(3);
    expect(chapterGoal(s)).toMatchObject({ value: 200, target: 1000 });
  });

  it('moves on with followers, or after some days without them', () => {
    const s = morningChapter(game(7, 200));
    expect(queued(morningChapter(at(s, 8, 300)))).toEqual([]);
    expect(queued(morningChapter(at(s, 8, 480)))).toEqual(['ch2-clip']);
    expect(queued(morningChapter(at(s, 7 + MAIN_STORY.longestWait, 200)))).toEqual(['ch2-clip']);
  });

  it('a fast player skips nothing, one part a day, and it closes after the last answer', () => {
    let s = morningChapter(game(7, 900));
    s = answer(morningChapter(at(s, 8, 1500)), 'ch2-clip', 1);
    s = answer(morningChapter(at(s, 9)), 'ch2-again', 2);
    expect(chapterReady(s)).toBeUndefined();
    s = morningChapter(at(s, 10));
    expect(queued(s)).toEqual(['ch2-name-clip']); // the account that was shown the posts
    expect(chapterReady(s)).toBeUndefined();
    updateState(() => ({ ...s, eventQueue: [], flow: { phase: 'event', eventId: 'ch2-name-clip', chosen: null } }));
    updateState((x) => applyEventChoice(x, 1));
    continueAfterEvent();
    if (getState().flow.phase === 'celebration') updateState((x) => ({ ...x, flow: { phase: 'event', eventId: 'ch2-name-clip', chosen: 1 } })), continueAfterEvent();
    expect(getState().flow).toEqual({ phase: 'chapter', id: 2 });
    expect(closingWords(getState(), CHAPTERS[0])).toMatch(/You said no to falling in again\. .*Royale still/);
    expect(playerBio(getState())).toMatch(/I'm/);
    continueAfterCelebration();
    expect(chapterProgress(getState(), 2)?.end).toBe(10);
    expect(getState().flow.phase).toBe('idle');
    expect(chapterGoal(getState())).toBeUndefined();
  });

  it('the last part never comes before Micro', () => {
    const s = { ...game(40, 700) };
    const waiting = { ...s, story: { ...s.story, chapters: { 2: { part: 3, day: 10, from: 200 } } } };
    expect(queued(morningChapter(waiting))).toEqual([]);
  });

  it('a card waits for a day without a planned one, but not for long', () => {
    const s = morningChapter(game(7, 200));
    const busy = (from: GameState, day: number): GameState => ({ ...at(from, day, 900), eventQueue: [{ id: 'flaunties-posters', category: 'scheduled' }] });
    // Also when it becomes ready only on a later day.
    for (const first of [8, 11]) {
      let now = morningChapter(busy(s, first));
      expect(queued(now)).not.toContain('ch2-clip');
      now = morningChapter(busy(now, first + 1));
      expect(queued(now)).not.toContain('ch2-clip');
      expect(queued(morningChapter(at(now, first + 2)))).toContain('ch2-clip');
      expect(queued(morningChapter(busy(now, first + MAIN_STORY.quietDays)))).toContain('ch2-clip');
    }
  });

  it('is left out of a game that is already past it', () => {
    const s = morningChapter(game(60, 20_000));
    expect(chapterProgress(s, 2)).toMatchObject({ skipped: true, end: 60 });
    expect(queued(s)).toEqual([]);
    expect(chapterGoal(s)).toBeUndefined();
  });

  it('the developer tool plays all of it from any game, and starts again after', () => {
    let s = morningChapter(game(60, 20_000));
    for (let i = 0; i < 4; i++) { s = forceChapter(s, 2); if (s.flow.phase === 'event') s = answer(s, s.flow.eventId, 0); }
    s = forceChapter(s, 2);
    expect(s.flow).toEqual({ phase: 'chapter', id: 2 });
    s = forceChapter({ ...s, story: { ...s.story, chapters: { 2: { part: 4, day: 60, from: 0, end: 60 } } } }, 2);
    expect(chapterProgress(s, 2)?.part).toBe(1);
    expect(s.flags.some((f) => f.startsWith('story:ch2'))).toBe(false);
  });
});
