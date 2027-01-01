// ADR-105: words fit the moment, choices don't give away their result, every hangout asks something, and no text assumes the player's gender.
import { describe, expect, it } from 'vitest';
import editBay from '../../public/minigames/src/edit-bay.js?raw';
import packageGame from '../flow/minigames/PackageGame.tsx?raw';
import { DAY_SLOTS } from '../config/gameConfig';
import { ROMANCE } from '../config/socialConfig';
import { CAPTION_TONES } from '../data/actions';
import { CAPTIONS, captionFor } from '../data/captions';
import { CONTENT_MOVES } from '../data/contentMoves';
import { TAKES, takesFor } from '../data/editBayTakes';
import { CONTENT_EVENT_POOL, EVENTS } from '../data/events';
import { castOf, extraFor } from '../data/eventStaging';
import { HANGOUT_SPOTS } from '../data/hangouts';
import { findMoment } from '../data/hangoutMoments';
import { fits, lineText, type Line } from '../data/lines';
import type { LocationId } from '../data/locations';
import { SERIES_LIST } from '../data/series';
import { YACHT_NAME } from '../data/story/tutorial';
import { TRENDS, findTrend } from '../data/trends';
import { CLIPS, clipCaption, contentCaption, playerClipSeed } from '../data/videoClips';
import { DEFAULT_OPTIONS } from './commands';
import { fitsPost } from './events';
import { chooseDateEnding, hangoutOutcome, hangoutWaits, reactToMoment } from './hangouts';
import { deserialize, serialize } from './save';
import { partFor } from './series';
import { createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const seeds = Array.from({ length: 24 }, (_, i) => `s${i}`);
const list = (l: Line | Line[]): Line[] => (Array.isArray(l) ? l : [l]);
/** A line's words before its place is filled in, to find it again in a finished caption. */
const start = (l: Line) => lineText(l).split('{')[0];

describe('words fit the time and the place', () => {
  it('every list of lines has one that always fits', () => {
    for (const [at, set] of Object.entries(CAPTIONS)) for (const lines of set) expect(list(lines).some((l) => typeof l === 'string'), at).toBe(true);
    for (const clip of Object.values(CLIPS)) for (const lines of clip.captions) expect(lines.some((l) => typeof l === 'string'), clip.id).toBe(true);
    for (const [id, set] of Object.entries(TAKES)) expect(set.names.filter((l) => typeof l === 'string').length, id).toBeGreaterThanOrEqual(3);
  });
  it('no caption appears outside its time or place', () => {
    const out: string[] = [];
    for (const slot of DAY_SLOTS) for (const { id: tone } of CAPTION_TONES) {
      const i = ['wholesome', 'neutral', 'spicy'].indexOf(tone);
      for (const at of Object.keys(CAPTIONS) as LocationId[]) {
        const wrong = list(CAPTIONS[at][i]).filter((l) => !fits(l, { slot, at })).map(lineText);
        for (const seed of seeds) { const said = captionFor(at, tone, seed, slot); if (wrong.includes(said)) out.push(`${said} · ${at} ${slot}`); }
        for (const clip of Object.values(CLIPS)) {
          const bad = clip.captions[i].filter((l) => !fits(l, { slot, at })).map(start);
          for (const seed of seeds) { const said = clipCaption(clip, at, tone, seed, slot); if (bad.some((b) => said.startsWith(b))) out.push(`${said} · ${at} ${slot}`); }
        }
      }
    }
    expect(out).toEqual([]);
  });
  it('the player\'s post knows its slot from its seed', () => {
    const said = (slot: number) => Array.from({ length: 60 }, (_, day) => contentCaption({ actionId: 'photo', video: false, niche: 'Fashion', at: 'home', seed: playerClipSeed(day, slot) }, 'wholesome'));
    expect(said(0).some((c) => /morning|breakfast/i.test(c))).toBe(true);
    expect(said(3).some((c) => /morning|breakfast/i.test(c))).toBe(false);
  });
  it('Edit Bay cuts what is being filmed: never a morning at night, and a series says its part', () => {
    const formats = CONTENT_MOVES['short-video'].moves.map((m) => m.id);
    expect(Object.keys(TAKES).sort()).toEqual([...formats].sort());
    for (const move of formats) for (let slot = 0; slot < 4; slot++) for (const at of ['home', 'beach']) {
      const takes = takesFor({ move, slot, at });
      expect(takes).toHaveLength(3);
      if (slot > 0) expect(takes.map((t) => t.name).join()).not.toMatch(/morning/i);
      for (const t of takes) for (const [pose] of t.poses) expect(editBay, pose).toContain(`'${pose}'`);
    }
    expect(takesFor({ move: 'vlog', slot: 0, at: 'home' })[0].name).toBe('Morning routine');
    expect(takesFor({ move: 'dance', slot: 3, at: 'home', part: 2 })[0].name).toBe('Part 2, take 1');
  });
  it('the package code still has every place our load edits change, once', () => {
    expect(packageGame).toContain('shuffle(CLIPS).slice(0, 3)');
    expect(editBay.split('shuffle(CLIPS).slice(0, 3)')).toHaveLength(2);
  });
  it('a post\'s card only follows a post it is about', () => {
    const card = (id: string) => CONTENT_EVENT_POOL.find((e) => e.id === id)!;
    expect(fitsPost(card('video-dance-injury'), { slot: 'Night', move: 'vlog', at: 'home' })).toBe(false);
    expect(fitsPost(card('video-dance-injury'), { slot: 'Night', move: 'dance', at: 'home' })).toBe(true);
    expect(fitsPost(card('photo-golden-hour'), { slot: 'Night', at: 'beach' })).toBe(false);
    for (const content of new Set(CONTENT_EVENT_POOL.map((e) => e.content))) expect(CONTENT_EVENT_POOL.some((e) => e.content === content && !e.when && !e.moves && !e.places && !e.notPlaces), content).toBe(true);
  });
  it('a series starts where its story starts', () => {
    const s = createInitialState('demo');
    for (const def of SERIES_LIST) expect(partFor({ ...s, player: { ...s.player, day: 9 } }, { ...DEFAULT_OPTIONS, series: def.id })?.need.place, def.id).toBe(def.scene);
  });
});

describe('every hangout asks something', () => {
  const base = (): GameState => {
    const s = createInitialState('demo');
    return { ...s, player: { ...s.player, day: 20, money: 5_000 }, social: { ...s.social, bonds: { ...s.social.bonds, june: { score: 60, history: [] } }, romance: { ...s.social.romance, partner: 'june', sparks: { june: 5 }, dates: { june: 3 }, friendsUntil: {} } } } as GameState;
  };
  const go = (s: GameState, spot: (typeof HANGOUT_SPOTS)[number], date: boolean) => hangoutOutcome(s, spot, { ...DEFAULT_OPTIONS, withPerson: 'june', date });

  it('at every spot, on a date with the partner too, again and again', () => {
    for (const spot of HANGOUT_SPOTS) for (const date of [false, true]) {
      let s = base();
      for (let n = 0; n < 12; n++) {
        const out = go(s, spot, date);
        expect(findMoment(out.scene.moment)?.choices, `${spot.id} ${n}`).toHaveLength(3);
        expect(hangoutWaits(out.scene)).toBe(true);
        if (date && spot.date) expect(out.scene.endings).toBe(true);
        s = { ...out.state, player: { ...out.state.player, day: s.player.day + 1 } };
      }
    }
  });
  it('a date with the partner: first the talk, then how it ends', () => {
    const spot = HANGOUT_SPOTS.find((s) => s.date)!;
    const out = go(base(), spot, true);
    updateState(() => ({ ...out.state, flow: { phase: 'result', result: { hangout: out.scene } } } as unknown as GameState));
    const scene = () => (getState().flow as unknown as { result: { hangout: typeof out.scene } }).result.hangout;
    chooseDateEnding('kiss');
    expect(scene().ending).toBeUndefined();
    reactToMoment(0);
    expect(hangoutWaits(scene())).toBe(true);
    chooseDateEnding('kiss');
    expect(scene().ending).toBe('kiss');
    expect(hangoutWaits(scene())).toBe(false);
    expect(ROMANCE.endings.kiss).toBeGreaterThan(0);
  });
});

describe('no text assumes the player\'s gender', () => {
  const GENDERED = /\b(girl|guy|boy|queen|king|bro|dude|cewek|cowok)\b/i;
  it('one nickname for everybody, and plain trend names', () => {
    expect(YACHT_NAME).not.toMatch(GENDERED);
    for (const t of TRENDS) expect(t.tag).not.toMatch(/girl|guy|boy|queen|king(?!g)/i);
  });
  it('an old save gets today\'s names, and old trend tags are still found', () => {
    expect(findTrend('Fashion', '#GoatGirlSummer')?.tag).toBe('GoatSummer');
    expect(findTrend('Sport', 'CleanGirlRun')?.tag).toBe('CleanRun');
    const s = createInitialState('demo');
    const old = { ...s, trend: { ...s.trend, tag: 'GoatGirlSummer' }, flaunt: { ...s.flaunt, feed: s.flaunt.feed.map((p, i) => (i ? p : { ...p, trendTag: '#GoatGirlSummer', comments: [{ author: '@a', kind: 'fan' as const, text: 'WAIT is this Yacht Girl??' }] })) } };
    const back = deserialize(serialize(old))!;
    expect(back.trend.tag).toBe('GoatSummer');
    expect(back.flaunt.feed[0].trendTag).toBe('#GoatSummer');
    expect(back.flaunt.feed[0].comments[0].text).toBe('WAIT is this Yacht Waiter??');
  });
  it('a person the story calls he or she is drawn that way', () => {
    // The first "he" or "she" is someone else in these cards: a person they are looking for, a {token}, or an outcome's stranger.
    const OTHER = ['lifeline', 'tiny-podcast', 'festival-lost-kid', 'taste-queue', 'street-interview-again', 'wrong-package', 'waiter-proposal'];
    for (const e of EVENTS) {
      // A story card's person is drawn as themselves (ADR-119).
      if (castOf(e).kind !== 'person' || e.with || OTHER.includes(e.id) || /\{rival|best friend/i.test(e.cast)) continue;
      const words = e.story.replace(/\{[^}]*\}/g, '');
      const he = /\b(he|him|his)\b/i.test(words), she = /\b(she|her)\b/i.test(words);
      if (he !== she) expect(extraFor(e.id, e.cast, 0, e.stage).look.body, e.id).toBe(he ? 'masculine' : 'feminine');
    }
  });
});
