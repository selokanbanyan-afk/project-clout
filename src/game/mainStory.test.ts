// When the Chapters play and close (ADR-120).
import { describe, expect, it } from 'vitest';
import { MAIN_STORY } from '../config/mainStoryConfig';
import { applyEventChoice, continueAfterCelebration, continueAfterEvent } from './commands';
import { chapterGoal, chapterProgress, chapterReady, closingWords, forceChapter, forceSide, morningChapter, playerBio, questViews, settleQuests } from './mainStory';
import { CHAPTERS } from '../data/story/chapters';
import { createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const game = (day: number, fans: number, more: Partial<GameState> = {}): GameState => {
  const s = createInitialState('new');
  return { ...s, tutorial: { ...s.tutorial, step: 'done' }, player: { ...s.player, day, fans, haters: 0 }, eventQueue: [], flow: { phase: 'idle' }, ...more };
};
const at = (s: GameState, day: number, fans = s.player.fans): GameState => ({ ...s, player: { ...s.player, day, fans }, eventQueue: [] });
const answer = (s: GameState, id: string, choice: number, luck = 0): GameState => ({ ...applyEventChoice({ ...s, eventQueue: s.eventQueue.filter((q) => q.id !== id), flow: { phase: 'event', eventId: id, chosen: null } }, choice, () => luck), flow: { phase: 'idle' } });
const queued = (s: GameState) => s.eventQueue.map((q) => q.id);

const C = CHAPTERS[0];
/** Normal play that finishes any quest of this Chapter. */
const busyWeek = (s: GameState): GameState => {
  const stats = { ...s.progress.stats };
  for (const k of ['posts', 'jobs', 'j_waiting-tables', 'outings', 'hangouts', 'clothes', 'trend', 't_wholesome', 'l_home', 'l_park', 'l_cafe', 'l_beach']) stats[k] = (stats[k] ?? 0) + 12;
  return settleQuests({ ...s, progress: { ...s.progress, stats } });
};
/** Plays mornings until the part's card comes; side cards on the way are answered. */
function until(s: GameState, part: number): GameState {
  let now = s;
  for (let day = s.player.day + 1; day < s.player.day + 30; day++) {
    now = morningChapter(at(busyWeek(now), day));
    if (chapterProgress(now, 2)!.part === part) return now;
    for (const q of now.eventQueue) now = answer(now, q.id, 0);
  }
  throw new Error(`part ${part} never came`);
}

describe('Chapter 2', () => {
  it('waits for Brian\'s days to be over', () => {
    expect(morningChapter(game(6, 200)).story.chapters).toBeUndefined();
    const s = game(8, 200);
    expect(morningChapter({ ...s, tutorial: { ...s.tutorial, step: 'd4.wake' as never } }).story.chapters).toBeUndefined();
  });

  it('opens with Royale\'s post, a card and a quest', () => {
    const s = morningChapter(game(7, 200));
    expect(s.flaunt.feed.some((p) => p.id === 'ch2-royale-joke')).toBe(true);
    expect(queued(s)).toEqual(['ch2-joke']);
    expect(chapterGoal(s)).toMatchObject({ part: 1, parts: C.parts.length, waiting: false });
    expect(questViews(s)).toHaveLength(1);
    expect(questViews(s)[0].tasks.every((t) => t.value === 0)).toBe(true);
  });

  it('goes on after the quest and the days between, never before', () => {
    const s = morningChapter(game(7, 200));
    expect(queued(morningChapter(at(s, 40)))).toEqual([]); // the quest is still open
    const done = busyWeek(s);
    expect(questViews(done)[0].done).toBe(true);
    expect(done.player.money).toBe(s.player.money + C.parts[0].quest!.reward.money!); // paid once
    expect(busyWeek(done).player.money).toBe(done.player.money);
    expect(queued(morningChapter(at(done, 7 + C.parts[1].gap - 1)))).toEqual([]);
    expect(queued(morningChapter(at(done, 7 + C.parts[1].gap)))).toEqual(['ch2-clip']);
  });

  it('counts only what is done after the quest began', () => {
    const s = game(7, 200);
    const old = morningChapter({ ...s, progress: { ...s.progress, stats: { posts: 50, l_home: 30, l_park: 20 } } });
    const [posts, places] = questViews(old)[0].tasks;
    expect([posts.value, places.value]).toEqual([0, 0]);
    const more = { ...old, progress: { ...old.progress, stats: { posts: 52, l_home: 32, l_park: 20 } } };
    expect(questViews(more)[0].tasks.map((t) => t.value)).toEqual([2, 1]);
  });

  it('sends every task to a screen that exists', () => {
    const tasks = [...C.parts.flatMap((p) => p.quest?.tasks ?? []), ...C.sides.flatMap((x) => x.quest.tasks)];
    for (const t of tasks) if (t.goesTo?.id === 'action') expect(['content', 'jobs', 'hangouts', 'out'], t.text).toContain(t.goesTo.tab);
  });

  it('counts followers that came overnight before it looks for the next part', () => {
    const s = busyWeek(answer(morningChapter(game(7, 200)), 'ch2-joke', 0));
    const waiting = { ...s, story: { ...s.story, chapters: { 2: { v: 2 as const, part: 4, day: 20, told: 20, quest: { base: {} } } } } };
    expect(queued(morningChapter(at(waiting, 27, 1500)))).toEqual(['ch2-again']);
    expect(queued(morningChapter(at(waiting, 27, 900)))).not.toContain('ch2-again');
  });

  it('a side quest comes on a free day, ends with a card and can be finished late', () => {
    let s = answer(until(answer(until(answer(morningChapter(game(7, 2000)), 'ch2-joke', 0), 2), 'ch2-clip', 0), 3), 'ch2-video', 0);
    const day = s.player.day;
    expect(queued(morningChapter(at(s, day + MAIN_STORY.sideGap - 1)))).toEqual([]);
    expect(queued(morningChapter({ ...at(s, day + MAIN_STORY.sideGap), eventQueue: [{ id: 'valentines', category: 'scheduled' }] }))).toEqual(['valentines']);
    s = morningChapter(at(s, day + MAIN_STORY.sideGap));
    expect(queued(s)).toEqual([C.sides[0].start.id]);
    expect(questViews(s).filter((q) => q.side)).toHaveLength(1);
    // The Chapter closes first; the quest stays and still pays.
    s = { ...s, story: { ...s.story, chapters: { 2: { ...chapterProgress(s, 2)!, part: C.parts.length, end: day + 5 } } } };
    expect(questViews(s).map((q) => q.side)).toEqual([true]);
    s = morningChapter(at(busyWeek(s), day + 9));
    expect(queued(s)).toEqual([C.sides[0].end.id]);
    expect(questViews(s)).toEqual([]);
    expect(queued(morningChapter(at(s, day + 20)))).toEqual([]); // and no new one begins
  });

  it('runs about two seasons at the fastest, and closes after the last answer', () => {
    let s = answer(morningChapter(game(7, 2000)), 'ch2-joke', 0);
    for (let part = 2; part < C.parts.length; part++) {
      s = until(s, part);
      const id = s.eventQueue[0].id;
      s = answer(s, id, id.startsWith('ch2-clip') ? 1 : 0);
      if (part === 4) expect(id).toBe('ch2-name-clip'); // the account that was shown the posts
      expect(chapterReady(s)).toBeUndefined();
    }
    s = until(s, C.parts.length);
    expect(queued(s)).toEqual(['ch2-harbor-waiter']);
    expect(s.player.day).toBeGreaterThanOrEqual(50);
    expect(chapterReady(s)).toBeUndefined();
    updateState(() => ({ ...s, eventQueue: [], flow: { phase: 'event', eventId: 'ch2-harbor-waiter', chosen: null } }));
    updateState((x) => applyEventChoice(x, 1));
    continueAfterEvent();
    if (getState().flow.phase === 'celebration') updateState((x) => ({ ...x, flow: { phase: 'event', eventId: 'ch2-harbor-waiter', chosen: 1 } })), continueAfterEvent();
    expect(getState().flow).toEqual({ phase: 'chapter', id: 2 });
    expect(closingWords(getState(), C)).toMatch(/Royale told you the truth about the fall\. .*helped.*Now Royale knows it too/);
    expect(playerBio(getState())).toMatch(/I'm/);
    continueAfterCelebration();
    expect(chapterProgress(getState(), 2)?.end).toBe(s.player.day);
    expect(['idle', 'moderation']).toContain(getState().flow.phase); // choices cost slots, so it can be night
    expect(chapterGoal(getState())).toBeUndefined();
  });

  it('a card waits for a day without a planned one, but not for long', () => {
    const s = busyWeek(answer(morningChapter(game(7, 200)), 'ch2-joke', 0));
    const busy = (from: GameState, day: number): GameState => ({ ...at(from, day, 900), eventQueue: [{ id: 'flaunties-posters', category: 'scheduled' }] });
    // Also when it becomes ready only on a later day.
    for (const first of [11, 15]) {
      let now = morningChapter(busy(s, first));
      expect(queued(now)).not.toContain('ch2-clip');
      now = morningChapter(busy(now, first + 1));
      expect(queued(now)).not.toContain('ch2-clip');
      expect(queued(morningChapter(at(now, first + 2)))).toContain('ch2-clip');
      expect(queued(morningChapter(busy(now, first + MAIN_STORY.quietDays)))).toContain('ch2-clip');
    }
  });

  it('is left out of a game that is already past it', () => {
    const s = morningChapter(game(160, 200_000));
    expect(chapterProgress(s, 2)).toMatchObject({ skipped: true, end: 160 });
    expect(queued(s)).toEqual([]);
    expect(chapterGoal(s)).toBeUndefined();
  });

  it('starts again in a game that had the short version, without its old choices', () => {
    const s = game(20, 3000);
    const old = { ...s, flags: ['story:ch2:own-name', 'other'], story: { ...s.story, chapters: { 2: { part: 4, day: 12, end: 12 } } } };
    const now = morningChapter(old);
    expect(queued(now)).toEqual(['ch2-joke']);
    expect(now.flags).toEqual(['other']);
  });

  it('the developer tools play all of it from any game, and start again after', () => {
    let s = morningChapter(game(160, 200_000));
    for (let i = 0; i < C.parts.length; i++) { s = forceChapter(s, 2); if (s.flow.phase === 'event') s = answer(s, s.flow.eventId, 0); }
    for (let i = 0; i < C.sides.length * 2; i++) { s = forceSide(s, 2); expect(s.flow.phase).toBe('event'); if (s.flow.phase === 'event') s = answer(s, s.flow.eventId, 0); }
    expect(closingWords(s, C)).toMatch(/people you helped were all/);
    s = forceChapter(s, 2);
    expect(s.flow).toEqual({ phase: 'chapter', id: 2 });
    s = forceChapter({ ...s, story: { ...s.story, chapters: { 2: { v: 2, part: C.parts.length, day: 60, end: 60 } } } }, 2);
    expect(chapterProgress(s, 2)?.part).toBe(1);
    expect(s.flags.some((f) => f.startsWith('story:ch2'))).toBe(false);
  });
});
