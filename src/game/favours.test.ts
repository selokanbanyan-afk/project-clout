// v0.9 (ADR-086): favours.
import { describe, expect, it } from 'vitest';
import { FAVOUR } from '../config/socialConfig';
import { FIRST_DAYS } from '../config/contentConfig';
import { findClothing, paintedShirt } from '../data/clothing';
import { FAVOURS, FAVOUR_SCENE, OWN_LINES, PERSON_FAVOUR, type FavourKind } from '../data/favours';
import { PEOPLE } from '../data/people';
import { TRENDS } from '../data/trends';
import { askFavour, goToSleep, morningOf, startAction } from './commands';
import { doFavour, favourOf, friendNight, spendFavours } from './favours';
import { sizeToCount } from './events';
import { assessPost } from './performance';
import { comingTrendDay } from './selectors';
import { specialOutcome, weeklySpecials } from './specials';
import { createDay, createInitialState, getState, updateState } from './store';
import type { ComposerOptions, GameState } from './types';

const OPTS = { tone: 'neutral', pose: 'Stand', location: 'home', music: false } as unknown as ComposerOptions;
const friends = (score = 20) => Object.fromEntries(Object.keys(PERSON_FAVOUR).map((id) => [id, { score, history: [] }]));
const game = (day = 9, score = 20): GameState => {
  const s = createInitialState('new');
  const player = { ...s.player, day, fans: 2000, haters: 200, money: 500 };
  return { ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], booked: [], specials: [], trend: { tag: '', dayOfTrend: 0 }, tutorial: { ...s.tutorial, step: 'done' }, social: { ...s.social, booked: [], bonds: friends(score) } };
};
const tag = (kind: 'style' | 'topic') => TRENDS.find((t) => t.kind === kind)!;

describe('favours: the lists', () => {
  it('everyone has one, every kind is someone\'s, and the words are short', () => {
    for (const p of PEOPLE) expect(PERSON_FAVOUR[p.id], p.id).toBeDefined();
    expect(new Set(Object.values(PERSON_FAVOUR))).toEqual(new Set(Object.keys(FAVOURS)));
    for (const l of [...Object.values(FAVOURS), ...Object.values(OWN_LINES)]) { expect(l.offer.length, l.offer).toBeLessThanOrEqual(80); expect(l.done.length, l.done).toBeLessThanOrEqual(80); }
    const places = Object.keys(import.meta.glob('../../public/places/*.webp')).map((p) => p.replace(/.*\/|\.webp/g, ''));
    for (const scene of Object.values(FAVOUR_SCENE)) expect(places, scene).toContain(scene);
  });
  it('there is a painted shirt for every style a trend can ask for', () => {
    for (const t of TRENDS.filter((x) => x.kind === 'style')) expect(paintedShirt(t.main), t.main).toMatchObject({ slot: 'Tops', notForSale: true });
  });
});

describe('favours: asking', () => {
  it('opens at Friend, after the first days, once a day, and each kind about once a week', () => {
    expect(favourOf(game(9, 14), 'theo')).toMatchObject({ ready: false, why: 'Friends only' });
    expect(favourOf(game(FIRST_DAYS.newsFrom - 1), 'theo')!.ready).toBe(false);
    const s = doFavour(game(), 'theo');
    expect(favourOf(s, 'nova')).toMatchObject({ ready: false, why: 'One favour a day' });
    const later = (d: number, score = 20): GameState => ({ ...s, player: { ...s.player, day: d }, trend: { tag: '', dayOfTrend: 0 }, social: { ...s.social, bonds: friends(score) } });
    expect(favourOf(later(10), 'nova')!.ready).toBe(true);
    // Felix has the same favour as Theo: it is the kind that rests.
    expect(favourOf(later(10), 'felix')).toMatchObject({ ready: false, why: `Again on Day ${9 + FAVOUR.everyDays}` });
    expect(favourOf(later(9 + FAVOUR.everyDays), 'theo')!.ready).toBe(true);
    expect(favourOf(later(9 + FAVOUR.closeEveryDays), 'theo')!.ready).toBe(false);
    expect(favourOf(later(9 + FAVOUR.closeEveryDays, 35), 'theo')!.ready).toBe(true);
  });
  it('a favour that is not ready changes nothing; their words stay in the chat, read', () => {
    const locked = game(9, 0);
    expect(doFavour(locked, 'theo')).toBe(locked);
    expect(doFavour(game(), 'theo').social.inbox![0]).toMatchObject({ from: 'theo', kind: 'favour', read: true });
  });
});

describe('favours: what they do', () => {
  it('Theo: the tipped trend is the one that comes, on the day he said', () => {
    for (const day of [6, 9, 11, 12]) {
      let s = doFavour({ ...game(day), trend: day === 6 || day === 12 ? { tag: tag('style').tag, dayOfTrend: 2 } : { tag: '', dayOfTrend: 0 } }, 'theo');
      const { next } = s.trend;
      expect(next).toBeTruthy();
      expect(favourOf({ ...s, social: { ...s.social, favours: undefined } }, 'theo')!.why).toBe('You know the next one');
      const on = comingTrendDay(s);
      for (let d = day + 1; d < on; d++) { s = morningOf(s, d); expect(s.trend.next).toBe(next); }
      s = morningOf(s, on);
      expect(s.trend).toMatchObject({ tag: next, dayOfTrend: 1 });
      expect(s.trend.next).toBeUndefined();
    }
  });
  it('Priya: a shirt for the running trend, or for a tipped one', () => {
    const t = tag('style');
    expect(favourOf(game(), 'priya')!.why).toBe('Needs an outfit trend');
    expect(favourOf({ ...game(), trend: { tag: tag('topic').tag, dayOfTrend: 1 } }, 'priya')!.why).toBe('Needs an outfit trend');
    for (const trend of [{ tag: t.tag, dayOfTrend: 1 }, { tag: '', dayOfTrend: 0, next: t.tag }]) {
      const s = doFavour({ ...game(), trend }, 'priya');
      const id = s.wardrobe.owned.find((o) => o.startsWith('painted-'))!;
      expect((findClothing(id)!.styles ?? [findClothing(id)!.style.toLowerCase()])).toContain(t.main);
      expect(favourOf({ ...s, social: { ...s.social, favours: undefined } }, 'priya')!.why).toBe('You have that shirt');
    }
  });
  it('Nova: more people find the next livestream, and only that one', () => {
    const s = doFavour(game(), 'nova');
    const likes = (st: GameState, id: string) => assessPost(st, id, OPTS, { kind: 'auto' }).expected.likes;
    expect(likes(s, 'livestream')).toBeGreaterThan(likes(game(), 'livestream'));
    expect(likes(s, 'photo')).toBe(likes(game(), 'photo'));
    expect(spendFavours(s, 'photo', 'home').social.favours!.live!.raid).toBeDefined();
    expect(likes(spendFavours(s, 'livestream', 'home'), 'livestream')).toBe(likes(game(), 'livestream'));
    const old = { ...s, player: { ...s.player, day: 9 + FAVOUR.raid.days + 1 } };
    expect(assessPost(old, 'livestream', OPTS, { kind: 'auto' }).factors.some((f) => f.id === 'raid')).toBe(false);
  });
  it('Brian: the Night is free, a little Heat cools and some fans are blocked', () => {
    updateState(() => ({ ...game(9, 40), day: { ...game().day, slotIndex: 3 }, flow: { phase: 'moderation' } }));
    askFavour('brian');
    expect(getState().day.moderation).toBe('friend');
    expect(getState().flow.phase).toBe('idle');
    goToSleep();
    expect(getState().toast).toContain('"moderated"');
    expect(getState().flow.phase === 'tally' || getState().flow.phase === 'event').toBe(true);
    const before = doFavour(game(), 'brian');
    expect(friendNight(before).player.fans).toBe(before.player.fans - Math.round(before.player.fans * FAVOUR.cover.blockedFanShare));
    expect(favourOf({ ...game(), day: { ...game().day, moderation: 'staff' } }, 'brian')!.why).toBe('Your moderator has it');
  });
  it('a landmark pass takes away the Heat and the risk of one post today', () => {
    const at = { ...OPTS, location: 'landmark' } as ComposerOptions;
    const plain = assessPost(game(), 'photo', at, { kind: 'auto' }), s = doFavour(game(), 'harsh-critic'), passed = assessPost(s, 'photo', at, { kind: 'auto' });
    expect(plain.heat.some((h) => h.trouble === 'Legal')).toBe(true);
    expect(passed.heat.some((h) => h.trouble === 'Legal')).toBe(false);
    expect(passed.tags).not.toContain('risk:landmark');
    expect(passed.expected.likes).toBe(plain.expected.likes);
    expect(assessPost({ ...s, player: { ...s.player, day: 10 } }, 'photo', at, { kind: 'auto' }).heat.some((h) => h.trouble === 'Legal')).toBe(true);
  });
  it('a second wind: the next post is not tired, the one after is; a real post uses it up', () => {
    expect(favourOf(game(), 'lena')!.why).toBe('After your first post');
    updateState(() => game());
    startAction('photo', 'auto', OPTS);
    updateState((st) => ({ ...st, flow: { phase: 'idle' } }));
    const tired = (st: GameState) => assessPost(st, 'photo', OPTS, { kind: 'auto' }).factors.some((f) => f.id === 'fatigue');
    expect(tired(getState())).toBe(true);
    askFavour('lena');
    expect(tired(getState())).toBe(false);
    startAction('photo', 'auto', OPTS);
    expect(getState().social.favours!.live!.pep).toBeUndefined();
    expect(tired(getState())).toBe(true);
  });
  it('the shows open their special; a friend\'s dance-off is a small one, once', () => {
    const SPECIAL: [string, FavourKind, string][] = [['june', 'stall', 'popup-stall'], ['rio', 'dance', 'dance-off'], ['imani', 'runway', 'runway-walk'], ['sasha', 'duel', 'duel']];
    for (const [who, kind, special] of SPECIAL) {
      expect(PERSON_FAVOUR[who]).toBe(kind);
      const s = doFavour(game(), who);
      expect(s.specials, who).toContain(special);
      expect(favourOf({ ...s, social: { ...s.social, favours: undefined } }, who)!.why).toBe('Already open');
      expect(specialOutcome(s, special, 1, OPTS), who).not.toBeNull();
    }
    const s = doFavour(game(), 'rio');
    expect(specialOutcome(s, 'dance-off', 1, OPTS)!.change.fans).toBe(sizeToCount(FAVOUR.smallShowSize, 2000, 2200));
    expect(specialOutcome(game(), 'dance-off', 1, OPTS)!.change.fans).toBeGreaterThan(specialOutcome(s, 'dance-off', 1, OPTS)!.change.fans!);
  });
  it('a duel asked for on the last day of the week is still there in the morning', () => {
    const s = doFavour(game(14), 'sasha');
    expect(weeklySpecials({ ...s, player: { ...s.player, day: 15 } }).specials).toContain('duel');
  });
});
