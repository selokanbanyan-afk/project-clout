// ADR-119: when Character Stories play, wait, break off and end.
import { describe, expect, it } from 'vitest';
import { CHARACTER_STORIES as RULES } from '../config/characterStoryConfig';
import { CHARACTER_STORIES_LIST, findStory, type CharacterStory } from '../data/characters';
import { BFF_STORY } from '../data/inboxLines';
import { datesOn } from './calendarDays';
import { forceStory, missing, morningStories, nextPart, playPart, storiesWith } from './characterStories';
import { applyEventChoice } from './commands';
import { repliesFor, sendMessage } from './inbox';
import { castText, ME, setFollow, setStance, stanceOf } from './social';
import { createDay, createInitialState } from './store';
import type { GameState } from './types';

const LINES = { Nobody: 500, Micro: 2_000, Rising: 20_000, Influencer: 200_000, Celebrity: 2e6, Icon: 2e7 };
const at = (day: number, tier: keyof typeof LINES = 'Nobody'): GameState => {
  const s = createInitialState('new');
  const player = { ...s.player, day, fans: LINES[tier], haters: 0, money: 5000 };
  return { ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], booked: [], flags: [] };
};
const friend = (s: GameState, id: string, score: number): GameState => {
  const next = { ...s, social: { ...s.social, bonds: { ...s.social.bonds, [id]: { ...(s.social.bonds[id] ?? { history: [] }), score } } } };
  return setFollow(setFollow(next, ME, id, true), id, ME, true);
};
const on = (s: GameState, day: number): GameState => ({ ...s, player: { ...s.player, day }, eventQueue: [] });
/** The first day from `from` on with no planned card. */
const free = (s: GameState, from: number): number => (datesOn(s, from).length ? free(s, from + 1) : from);
const progress = (s: GameState, id: string) => s.social.stories?.[id];
const NAMED = CHARACTER_STORIES_LIST.filter((s) => s.fallOut && !s.needs?.tier);

describe('when a story plays', () => {
  it('waits for a bond with a mutual follow, and never before its first day', () => {
    const s = NAMED[0];
    const day = free(at(30), 30);
    expect(morningStories(at(day)).social.stories).toBeUndefined();
    expect(progress(morningStories(friend(at(day), s.who, 20)), s.id)?.part).toBe(1);
    expect(morningStories(friend(at(RULES.fromDay - 1), s.who, 20)).social.stories).toBeUndefined();
    const stranger = friend(at(day), s.who, 20);
    expect(morningStories({ ...stranger, social: { ...stranger.social, follows: [] } }).social.stories).toBeUndefined();
  });

  it('keeps days between parts, pauses when the bond is too low, and goes on where it was', () => {
    const s = NAMED[0];
    const day = free(at(30), 30);
    let g = playPart(friend(at(day), s.who, 20), s);
    expect(progress(morningStories(on(g, day + RULES.gap - 1)), s.id)?.part).toBe(1);
    const later = free(g, day + RULES.gap);
    g = friend(g, s.who, 6);
    expect(progress(morningStories(on(g, later)), s.id)?.part).toBe(1);
    expect(storiesWith(g, s.who)[0].line).toMatch(/closer/);
    expect(progress(morningStories(on(friend(g, s.who, 40), later)), s.id)?.part).toBe(2);
  });

  it('has at most two counted stories going, one card a day, and none on a planned day', () => {
    let g = at(30, 'Icon');
    for (const s of CHARACTER_STORIES_LIST) if (s.fallOut) g = friend(g, s.who, 40);
    g = { ...g, social: { ...g.social, bff: { beat: BFF_STORY.length, beatDay: 20, said: [] } } };
    for (let day = 30; day < 560; day++) {
      const before = g.social.stories ?? {};
      g = morningStories(on(g, day));
      const now = g.social.stories ?? {};
      const moved = Object.entries(now).filter(([id, p]) => p !== before[id]).map(([, p]) => p);
      const cards = moved.filter((p) => p.last === 'card').length;
      expect(cards).toBeLessThanOrEqual(1);
      if (datesOn(g, day).length) expect(cards, `day ${day}`).toBe(0);
      expect(moved.filter((p) => p.last === 'message' || p.last === 'invite').length).toBeLessThanOrEqual(2);
      const going = CHARACTER_STORIES_LIST.filter((s) => !s.free && now[s.id] && !now[s.id].end && missing(g, s, nextPart(g, s)?.needs) === null);
      expect(going.length, `day ${day}: ${going.map((s) => s.id)}`).toBeLessThanOrEqual(2);
    }
    // Everyone's story is over by then, but the partner's (there is none) and the rival's other endings.
    const left = CHARACTER_STORIES_LIST.filter((s) => !progress(g, s.id)?.end).map((s) => s.who);
    expect(left.filter((w) => w !== 'partner' && w !== 'rival')).toEqual([]);
  });

  it('waits in Danger Heat', () => {
    const g = friend(at(free(at(30), 30)), NAMED[0].who, 20);
    expect(morningStories({ ...g, player: { ...g.player, trouble: { ...g.player.trouble, Outrage: 90 } } }).social.stories).toBeUndefined();
  });

  it('breaks off when the bond falls to Disliked, and can be mended', () => {
    const s = NAMED[0];
    let g = playPart(friend(at(40), s.who, 20), s);
    g = morningStories(on(friend(g, s.who, -10), 46));
    expect(progress(g, s.id)?.out).toBe(46);
    expect(g.social.inbox?.[0].ref).toBe(`${s.id}:fallOut`);
    expect(progress(morningStories(on(g, 60)), s.id)?.part).toBe(1);
    g = morningStories(on(friend(g, s.who, 3), 61));
    expect(progress(g, s.id)?.out).toBeUndefined();
    expect(g.social.inbox?.[0].ref).toBe(`${s.id}:mended`);
  });
});

describe('the review\'s findings hold', () => {
  it('somebody you no longer follow falls out without writing', () => {
    const s = NAMED[0];
    const g = friend(playPart(friend(at(40), s.who, 20), s), s.who, -10);
    const gone = morningStories(on({ ...g, social: { ...g.social, follows: [] } }, 46));
    expect(progress(gone, s.id)?.out).toBe(46);
    expect(gone.social.inbox?.some((m) => m.ref === `${s.id}:fallOut`) ?? false).toBe(false);
  });
  it('a card waits on a day with a booked one', () => {
    const talk = findStory('rival-talk')!;
    const day = free(at(200), 200);
    const g = at(day, 'Influencer');
    expect(progress(morningStories(g), talk.id)?.part).toBe(1);
    expect(progress(morningStories({ ...g, booked: [{ id: 'welcome', day }] }), talk.id)).toBeUndefined();
  });
  it('a story message can be answered after another message, and its choice is remembered', () => {
    const s = CHARACTER_STORIES_LIST.find((x) => x.fallOut && x.parts[0][0].kind === 'message')!;
    const g = sendMessage(playPart(friend(at(40, 'Icon'), s.who, 40), s), s.who, 'thanks', ['hi']);
    expect(repliesFor(g, g.social.inbox![1]).length).toBeGreaterThan(1);
  });
  it('peace with the rival cancels what was left of the feud', () => {
    const g = setStance({ ...at(60), flags: ['feud:sasha'], booked: [{ id: 'sasha-collab', day: 62 }] }, 'sasha', 'ally');
    expect(g.booked).toEqual([]);
  });
  it('a finished story with a partner keeps their name after a breakup', () => {
    const story = findStory('partner-friends')!;
    let g: GameState = { ...at(60), social: { ...at(60).social, romance: { sparks: {}, friendsUntil: {}, dates: {}, partner: 'june', since: 30 } } };
    for (let i = 0; i <= story.parts.length; i++) g = { ...forceStory(g, story), flow: { phase: 'idle' } };
    const before = storiesWith(g, 'june')[0].line;
    expect(storiesWith({ ...g, social: { ...g.social, romance: { ...g.social.romance!, partner: 'kiki' } } }, 'june')[0].line).toBe(before);
  });
  it('is not played when the partner is the Best Friend', () => {
    const g: GameState = { ...at(60), social: { ...at(60).social, romance: { sparks: {}, friendsUntil: {}, dates: {}, partner: 'brian', since: 30 } } };
    expect(progress(morningStories(g), 'partner-friends')).toBeUndefined();
  });
});

describe('what a story leaves', () => {
  const tell = (s: CharacterStory, pick: number): GameState => {
    let g = at(40, 'Icon');
    if (s.fallOut) g = friend(g, s.who, 20);
    if (s.who === 'partner') g = { ...g, social: { ...g.social, romance: { sparks: {}, friendsUntil: {}, dates: {}, partner: 'june', since: 30 } } };
    for (let i = 0; i <= s.parts.length; i++) {
      g = forceStory(g, s);
      if (g.flow.phase === 'event') g = { ...applyEventChoice(g, pick % 2, () => 0.5), flow: { phase: 'idle' } };
    }
    return g;
  };
  it('every story ends with its flag, and with a line in the shared history and a post', () => {
    for (const s of CHARACTER_STORIES_LIST) for (const pick of [0, 1]) {
      const g = tell(s, pick);
      const end = progress(g, s.id)?.end;
      expect(end, s.id).toBeTruthy();
      expect(g.flags).toContain(`char:${s.id}:${end}`);
      const who = progress(g, s.id)?.who;
      if (!who) continue;
      const line = castText(g, s.endings.find((e) => e.id === end)!.history);
      expect(g.social.bonds[who].history[0].text, s.id).toBe(line);
      expect(line).not.toMatch(/[{}]/);
      expect(g.flaunt.feed.some((p) => p.author === who && p.caption === castText(g, s.endings.find((e) => e.id === end)!.post!)), s.id).toBe(true);
    }
  });

  it('settles how things stand with the rival, over an old feud', () => {
    const talk = findStory('rival-talk')!;
    const seen = new Set<string | null>();
    for (const pick of [0, 1, 2]) {
      const g = forceStory({ ...at(200, 'Influencer'), flags: ['feud:sasha'] }, talk);
      seen.add(stanceOf(applyEventChoice(g, pick, () => 0.5), 'sasha'));
    }
    expect([...seen].sort()).toEqual(['ally', 'frenemy', 'nemesis']);
    const war = setStance(at(200), 'sasha', 'nemesis');
    expect(war.social.bonds.sasha.score).toBeLessThanOrEqual(-30);
    expect(stanceOf(setStance(war, 'sasha', 'frenemy'), 'sasha')).toBe('frenemy');
  });
});
