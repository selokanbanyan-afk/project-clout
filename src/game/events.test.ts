// Tests for events and reputation (Milestone 4). Run: npm test
// Pure engine functions are tested directly; the day flow runs through the real commands.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { OUTCOME_SIZES, TUTORIAL_DAYS } from '../config/eventsConfig';
import { SPECIALS } from '../data/actions';
import { CHANCE_EVENTS, CONTENT_EVENT_POOL, EVENTS, JOB_EVENT_POOL, findEvent, type GameEvent } from '../data/events';
import { CONTENT, JOBS } from '../data/actions';
import { EVENT_LIBRARY } from '../data/eventLibrary';
import { applyEventChoice, continueAfterEvent, continueAfterResult, continueAfterCelebration, chooseEventOption, goToSleep, moderateAutomatically, startAction, startNextDay } from './commands';
import {
  book,
  chanceCheck,
  contentCheck,
  jobCheck,
  eligible,
  markShown,
  nextBand,
  nightTrouble,
  outcomeChange,
  pickChance,
  queueDueBooked,
  reputationNight,
  rollOutcome,
  scheduledFor,
  sizeToCount,
  statCheck,
} from './events';
import { applyChange, queueEvent } from './helpers';
import { seededRng } from './rng';
import { choiceAvailable, getFollowers, getHeat } from './selectors';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const always = (v: number) => () => v;

/** A quiet state: a new creator on a given day, nothing queued, nothing in the feed. */
function at(day = 11, change: (s: GameState) => GameState = (s) => s): GameState {
  const s = createInitialState('new');
  const player = { ...s.player, day, fans: 2_000, haters: 500, reputationScore: 0.2 };
  return change({ ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], flaunt: { ...s.flaunt, feed: [] } });
}
const withTrouble = (s: GameState, t: Partial<GameState['player']['trouble']>) => ({ ...s, player: { ...s.player, trouble: { Outrage: 0, Legal: 0, Obsession: 0, Burnout: 0, ...t } } });
const queued = (s: GameState) => s.eventQueue.map((q) => q.id);

afterEach(() => vi.restoreAllMocks());

describe('the library (decided Dec 14: doubled, two 3-beat stories)', () => {
  it('has at least 72 new cards, unique ids, and every link points somewhere real', () => {
    expect(EVENT_LIBRARY.length).toBeGreaterThanOrEqual(72);
    const ids = EVENTS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const specials = new Set(SPECIALS.map((s) => s.id));
    for (const e of EVENTS) {
      for (const c of e.choices) {
        for (const o of [c, c.rolled?.bad, c.rolled?.unique]) {
          if (!o) continue;
          if (o.followUp) expect(findEvent(o.followUp), `${e.id} → ${o.followUp}`).toBeDefined();
          if (o.opensSpecial) expect(specials.has(o.opensSpecial), `${e.id} opens ${o.opensSpecial}`).toBe(true);
        }
        // SD 9.13: a verb, four words or fewer.
        expect(c.label.split(/\s+/).length, `${e.id}: "${c.label}"`).toBeLessThanOrEqual(4);
      }
      expect(e.choices.filter((c) => c.requires).length <= 1 || e.hideLocked || e.category === 'scheduled', `${e.id}: at most one locked choice`).toBe(true);
    }
  });

  it('every chance card has a mood, trouble cards a trouble type; 8 Meltdowns cover all four types', () => {
    for (const e of CHANCE_EVENTS) {
      expect(e.mood, e.id).toBeDefined();
      if (e.mood === 'trouble') expect(e.trouble, e.id).toBeDefined();
    }
    const meltdowns = EVENTS.filter((e) => e.id.startsWith('meltdown-'));
    expect(meltdowns).toHaveLength(8);
    expect(new Set(meltdowns.map((m) => m.trouble)).size).toBe(4);
  });

  it('the two stories run 1 → 2 → 3, each booked two days later', () => {
    for (const story of ['jacket', 'grandma']) {
      const one = findEvent(`${story}-1`)!;
      const two = findEvent(`${story}-2`)!;
      expect(one.choices[0].followUp).toBe(`${story}-2`);
      expect(one.choices[0].followUpDays).toBe(2);
      expect(two.choices[0].followUp).toBe(`${story}-3`);
      expect(findEvent(`${story}-3`)).toBeDefined();
    }
  });
});

describe('outcome sizes are shares of the audience (O-M2)', () => {
  it('small, medium and large scale with the audience, with minimums for tiny accounts', () => {
    // Milestone 6: sizes run at half strength (OUTCOME_SIZES.strength), minimums too.
    const k = OUTCOME_SIZES.strength;
    expect(sizeToCount(1, 40, 50)).toBe(Math.round(OUTCOME_SIZES.minimum[1] * k));
    expect(sizeToCount(3, 40, 50)).toBe(Math.round(OUTCOME_SIZES.minimum[3] * k));
    // A small ▲ is about a day of organic growth: 0.5% at 100K, at half strength.
    expect(sizeToCount(1, 100_000, 100_000)).toBe(500 * k);
    expect(sizeToCount(-2, 100_000, 100_000)).toBeLessThan(0);
    // No jump at a tier line.
    const below = sizeToCount(1, 9_999, 9_999);
    const above = sizeToCount(1, 10_001, 10_001);
    expect(Math.abs(above - below)).toBeLessThanOrEqual(1);
  });

  it('the gap between sizes widens a little at the top, but not by a lot', () => {
    const ratio = (f: number) => sizeToCount(3, f, f) / sizeToCount(1, f, f);
    expect(ratio(1_000_000)).toBeGreaterThan(ratio(1_000));
    expect(ratio(10_000_000) / ratio(1_000)).toBeLessThanOrEqual(1.31);
    // Small never spreads: exactly the day's-growth share.
    expect(sizeToCount(1, 1_000_000, 1_000_000)).toBe(3_300 * OUTCOME_SIZES.strength);
  });

  it('a loss never takes more than there is, and Meltdown shares apply to fans and haters', () => {
    const p = { ...at().player, fans: 10, haters: 0 };
    expect(outcomeChange(p, { outcome: '', size: { fans: -3 } }).fans).toBe(-10);
    const m = outcomeChange(at().player, { outcome: '', share: { followers: -0.1 } });
    expect(m.fans).toBe(-200);
    expect(m.haters).toBe(-50);
  });
});

describe('rolled "?" choices: good, bad or unique (O-M3)', () => {
  const choice = findEvent('music-claim')!.choices[1];
  it('the roll picks one of the three versions', () => {
    expect(rollOutcome(choice, always(0.1)).variant).toBe('good');
    expect(rollOutcome(choice, always(0.7)).variant).toBe('bad');
    expect(rollOutcome(choice, always(0.99)).variant).toBe('unique');
    expect(rollOutcome(choice, always(0.99)).outcome.opensSpecial).toBe('copyright-appeal');
  });

  it('without a unique version, the top of the roll is bad', () => {
    const c = findEvent('followers-for-sale')!.choices[1];
    expect(rollOutcome(c, always(0.99)).variant).toBe('bad');
  });

  it('the card shows the rolled version and its real change', () => {
    let s = at(11, (s) => ({ ...s, flow: { phase: 'event', eventId: 'music-claim', chosen: null } }));
    s = applyEventChoice(s, 1, always(0.99));
    expect(s.flow.phase === 'event' && s.flow.result?.variant).toBe('unique');
    expect(s.specials).toContain('copyright-appeal');
  });
});

describe('priority: scheduled → stat → chance (SD 9.5)', () => {
  it('the scheduled card plays first; a displaced chance event expires', () => {
    updateState(() => {
      let s = at(14);
      s = queueEvent(queueEvent(queueEvent(s, 'thrift-goldmine'), 'friends-warning'), 'valentines');
      return { ...s, flow: { phase: 'idle' } };
    });
    startAction('photo', 'auto');
    continueAfterResult();
    if (getState().flow.phase === 'milestone') continueAfterCelebration();
    let f = getState().flow;
    expect(f.phase === 'event' && f.eventId).toBe('valentines');
    // The stat card waits; the chance card was displaced and expired.
    expect(getState().eventQueue.map((q) => q.id)).toContain('friends-warning');
    expect(getState().eventQueue.map((q) => q.id)).not.toContain('thrift-goldmine');
  });
});

describe('stat lines fire once and re-arm (SD 3.7, 9.7)', () => {
  it('friends-warning at 50, not again until Heat falls below 40', () => {
    let s = withTrouble(at(), { Outrage: 55 });
    s = statCheck(s, always(0));
    expect(queued(s)).toContain('friends-warning');
    s = { ...s, eventQueue: [] };
    s = statCheck(withTrouble(s, { Outrage: 45 }), always(0));
    s = statCheck(withTrouble(s, { Outrage: 55 }), always(0));
    expect(queued(s)).not.toContain('friends-warning');
    s = statCheck(withTrouble(s, { Outrage: 35 }), always(0));
    s = statCheck(withTrouble(s, { Outrage: 52 }), always(0));
    expect(queued(s)).toContain('friends-warning');
  });

  it('Heat 25 plays "Getting noticed" only sometimes (O-M7), and the line is used either way', () => {
    const miss = statCheck(withTrouble(at(), { Outrage: 26 }), always(0.9));
    expect(queued(miss)).not.toContain('getting-noticed');
    expect(miss.memory.fired).toContain('heat:25');
    expect(queued(statCheck(withTrouble(at(), { Outrage: 26 }), always(0.1)))).toContain('getting-noticed');
  });

  it('the first hater wave plays once; outnumbered when haters pass fans', () => {
    let s = at(11, (s) => ({ ...s, player: { ...s.player, fans: 300, haters: 400 } }));
    s = statCheck(s, always(0.5));
    expect(queued(s)).toEqual(expect.arrayContaining(['first-hater-wave', 'outnumbered']));
    s = markShown({ ...s, eventQueue: [] }, 'first-hater-wave');
    s = statCheck(s, always(0.5));
    expect(queued(s)).toEqual([]);
  });

  it('reputation-gated state events: rich and tempted, the wholesome call, hide from the haters', () => {
    const rich = at(11, (s) => ({ ...s, player: { ...s.player, reputationBand: 'Controversial', money: 5_000 } }));
    expect(queued(statCheck(rich, always(0.5)))).toContain('rich-and-tempted');
    const beloved = at(11, (s) => ({ ...s, player: { ...s.player, reputationBand: 'Beloved', fans: 20_000, haters: 1_000 } }));
    expect(queued(statCheck(beloved, always(0.5)))).toContain('wholesome-call');
    const hide = withTrouble(at(11, (s) => ({ ...s, player: { ...s.player, reputationBand: 'Notorious' } })), { Outrage: 80 });
    expect(queued(statCheck(hide, always(0.5)))).toContain('hide-haters');
  });
});

describe('Meltdowns (SD 3.9)', () => {
  it('the family follows the main trouble type; Heat −40, capped at 99 for a week', () => {
    let s = withTrouble(at(), { Legal: 70, Outrage: 30 });
    s = statCheck(s, always(0.5));
    const id = queued(s).find((q) => q.startsWith('meltdown-'))!;
    expect(findEvent(id)!.trouble).toBe('Legal');

    s = { ...s, eventQueue: [], flow: { phase: 'event', eventId: id, chosen: null } };
    const before = s.player;
    s = applyEventChoice(s, 0, always(0.5));
    expect(getHeat(s.player)).toBe(60);
    if (id === 'meltdown-pixel-jail') expect(s.player.money).toBeLessThan(before.money);
    else expect(getFollowers(s.player)).toBeLessThan(getFollowers(before));

    s = { ...s, player: applyChange(s.player, { heat: 80, trouble: 'Outrage' }) };
    expect(getHeat(s.player)).toBe(99);
    const later = { ...s.player, day: s.player.day + 8 };
    expect(getHeat(applyChange(later, { heat: 5, trouble: 'Outrage' }))).toBe(100);
  });
});

describe('reputation follows the hater share slowly (O-M1, O-M11)', () => {
  it("one bad day doesn't change the band; a bad stretch does, with Fall from grace", () => {
    let s = at(11, (s) => ({ ...s, player: { ...s.player, fans: 400, haters: 600, reputationScore: 0.25 } }));
    s = reputationNight(s).state;
    expect(s.player.reputationBand).toBe('Relatable');
    let nights = 1;
    while (s.player.reputationBand === 'Relatable' && nights < 30) { s = reputationNight(s).state; nights++; }
    expect(s.player.reputationBand).toBe('Controversial');
    expect(nights).toBeGreaterThan(2);
    expect(queued(s)).toContain('fall-from-grace');
  });

  it('the band moves only past the line plus the margin; Notorious from 80%', () => {
    expect(nextBand('Relatable', 0.36)).toBe('Relatable');
    expect(nextBand('Relatable', 0.38)).toBe('Controversial');
    expect(nextBand('Controversial', 0.34)).toBe('Controversial');
    expect(nextBand('Controversial', 0.32)).toBe('Relatable');
    expect(nextBand('Infamous', 0.83)).toBe('Notorious');
  });

  it('getting better plays Redemption', () => {
    let s = at(11, (s) => ({ ...s, player: { ...s.player, fans: 950, haters: 50, reputationScore: 0.36, reputationBand: 'Controversial' } }));
    for (let i = 0; i < 10 && s.player.reputationBand === 'Controversial'; i++) s = reputationNight(s).state;
    expect(queued(s)).toContain('redemption');
  });

  it('Notorious counts as Infamous for requirements', () => {
    const duet = findEvent('sasha-copy')!.choices[2];
    const p = { ...at().player, reputationBand: 'Notorious' as const };
    expect(choiceAvailable(p, duet)).toBe(true);
    expect(choiceAvailable({ ...p, reputationBand: 'Controversial' }, duet)).toBe(false);
  });

  it('daily trouble for edgy reputations, and Heat when the new followers were mostly haters', () => {
    const infamous = nightTrouble(at(11, (s) => ({ ...s, player: { ...s.player, reputationBand: 'Infamous' } })));
    expect(getHeat(infamous.player)).toBe(4);
    const tilt = at(11, (s) => ({ ...s, player: { ...s.player, haters: s.player.haters + 30, fans: s.player.fans + 10 } }));
    expect(getHeat(nightTrouble(tilt).player)).toBe(3);
  });
});

describe('chance events (SD 9.8, 9.9)', () => {
  it('none on tutorial days; on later chance days the pool is filtered', () => {
    const tut = chanceCheck(at(2), undefined, always(0));
    expect(tut.day.chanceFired).toBe(false);
    expect(TUTORIAL_DAYS).toBe(3);
    const later = chanceCheck(at(12), undefined, always(0));
    expect(later.day.chanceFired).toBe(true);
    expect(later.eventQueue).toHaveLength(1);
  });

  it('cooldown, once-only stories and cast spacing', () => {
    let s = at(12);
    const thrift = findEvent('thrift-goldmine')!;
    expect(eligible(s, thrift)).toBe(true);
    s = markShown(s, 'thrift-goldmine');
    expect(eligible({ ...s, player: { ...s.player, day: 20 } }, thrift)).toBe(false);
    expect(eligible({ ...s, player: { ...s.player, day: 27 } }, thrift)).toBe(true);
    const jacket = findEvent('jacket-1')!;
    s = markShown(at(12), 'jacket-1');
    expect(eligible({ ...s, player: { ...s.player, day: 200 } }, jacket)).toBe(false);
    // Same cast within three days.
    s = markShown(at(12), 'sasha-receipts');
    const sameCast: GameEvent = { ...thrift, id: 'x', cast: '{rival.handle} (rival)' };
    expect(eligible({ ...s, player: { ...s.player, day: 13 } }, sameCast)).toBe(false);
  });

  it('Heat shapes the mood; the trouble type follows the sub-totals', () => {
    const count = (s: GameState) => {
      const rng = seededRng(7);
      let trouble = 0;
      const types: Record<string, number> = {};
      for (let i = 0; i < 2_000; i++) {
        const e = pickChance(s, rng);
        if (e?.mood === 'trouble') { trouble++; types[e.trouble!] = (types[e.trouble!] ?? 0) + 1; }
      }
      return { share: trouble / 2_000, types };
    };
    const calm = count(at(12));
    const danger = count(withTrouble(at(12), { Legal: 80 }));
    expect(calm.share).toBeGreaterThan(0.22);
    expect(calm.share).toBeLessThan(0.38);
    expect(danger.share).toBeGreaterThan(0.67);
    expect(danger.types.Legal).toBe(Math.max(...Object.values(danger.types)));
  });

  it('fresh action tags make reacting events likelier', () => {
    const rate = (s: GameState) => {
      const rng = seededRng(3);
      let hits = 0;
      for (let i = 0; i < 3_000; i++) if (pickChance(s, rng)?.id === 'cafe-sleuths') hits++;
      return hits;
    };
    const base = withTrouble(at(12), { Obsession: 20 });
    const tagged = { ...base, memory: { ...base.memory, tagWeights: { 'risk:location': 1 } } };
    expect(rate(tagged)).toBeGreaterThan(rate(base) * 1.3);
  });
});

describe('job events (Milestone 4 addition): every job has its own collection', () => {
  it('each job has at least six cards, none of them in the general chance pool', () => {
    for (const j of JOBS) expect(JOB_EVENT_POOL.filter((e) => e.job === j.id).length, j.id).toBeGreaterThanOrEqual(6);
    expect(CHANCE_EVENTS.some((e) => e.job)).toBe(false);
    for (const e of JOB_EVENT_POOL) expect(JOBS.some((j) => j.id === e.job), e.id).toBe(true);
  });

  it("a shift can play only its own job's card, at most once a day, not on tutorial days", () => {
    const s = jobCheck(at(11), 'factory', always(0.1));
    expect(s.eventQueue).toHaveLength(1);
    expect(findEvent(s.eventQueue[0].id)!.job).toBe('factory');
    expect(jobCheck(s, 'factory', always(0.1)).eventQueue).toHaveLength(1);
    expect(jobCheck(at(11), 'factory', always(0.9)).eventQueue).toHaveLength(0);
    expect(jobCheck(at(2), 'factory', always(0.1)).eventQueue).toHaveLength(0);
    expect(jobCheck(at(11), undefined, always(0.1)).eventQueue).toHaveLength(0);
  });

  it('through the day: a job shift shows a job card and the general chance roll waits', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    // The first hater wave (a stat card, higher priority) is already past for this player.
    updateState(() => at(12, (s) => ({ ...s, memory: { ...s.memory, seen: { 'first-hater-wave': 1 } } })));
    startAction('convenience-store', 'auto');
    continueAfterResult();
    if (getState().flow.phase === 'milestone') continueAfterCelebration();
    const f = getState().flow;
    expect(f.phase).toBe('event');
    expect(f.phase === 'event' && findEvent(f.eventId)!.job).toBe('convenience-store');
    expect(getState().day.chanceFired).toBe(false);
  });
});

describe('content events (Milestone 4 addition): each content type has its own collection', () => {
  it('every content type has at least five cards, none of them in the general pool', () => {
    for (const c of CONTENT) expect(CONTENT_EVENT_POOL.filter((e) => e.content === c.id).length, c.id).toBeGreaterThanOrEqual(5);
    expect(CHANCE_EVENTS.some((e) => e.content)).toBe(false);
    for (const e of CONTENT_EVENT_POOL) expect(CONTENT.some((c) => c.id === e.content) || e.content === 'bandwagon', e.id).toBe(true);
  });

  it("a post plays only its own type's card, once a day; untied general events remain", () => {
    const s = contentCheck(at(11), 'short-video', always(0.1));
    expect(findEvent(s.eventQueue[0].id)!.content).toBe('short-video');
    expect(contentCheck(s, 'livestream', always(0.1)).eventQueue).toHaveLength(1);
    expect(contentCheck(at(11), 'photo', always(0.9)).eventQueue).toHaveLength(0);
    expect(CHANCE_EVENTS.filter((e) => e.cast.includes('{rival')).length).toBeGreaterThan(0);
  });
});

describe('follow-ups and the calendar', () => {
  it('a story beat waits for its day, then plays after the next action', () => {
    let s = book(at(12), 'jacket-2', 2);
    expect(queued(queueDueBooked(s))).toEqual([]);
    s = { ...s, player: { ...s.player, day: 14 } };
    s = queueDueBooked(s);
    expect(queued(s)).toEqual(['jacket-2']);
    expect(s.booked).toEqual([]);
  });

  it('scheduled dates: Fashion Week for Fashion only, the new year from year 2, nothing on tutorial days', () => {
    expect(scheduledFor(at(), 20)).toEqual(['spring-fashion-week']);
    expect(scheduledFor(at(11, (s) => ({ ...s, player: { ...s.player, niche: 'Gaming' } })), 20)).toEqual([]);
    expect(scheduledFor(at(), 14)).toEqual(['valentines']);
    expect(scheduledFor(at(), 2)).toEqual([]);
    expect(scheduledFor(at(), 113)).toEqual(['new-year']);
    expect(scheduledFor(at(), 84 + 28)).toEqual(['new-years-eve']);
  });
});

describe('integration with the day (M1–M3)', () => {
  it('28 days of play: at most 3 events a day, the queue stays clean, reputation and Heat stay in range', () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRng(42));
    updateState(() => at(4, (s) => ({ ...s, player: { ...s.player, money: 2_000 } })));
    const seenAll: string[] = [];
    const settle = () => {
      for (let i = 0; i < 30; i++) {
        const f = getState().flow;
        if (f.phase === 'result') continueAfterResult();
        else if (f.phase === 'celebration' || f.phase === 'milestone' || f.phase === 'chapter') continueAfterCelebration();
        else if (f.phase === 'event') {
          if (f.chosen === null) {
            seenAll.push(f.eventId);
            const ev = findEvent(f.eventId)!;
            const options = ev.choices.map((c, i) => [c, i] as const).filter(([c]) => choiceAvailable(getState().player, c));
            chooseEventOption(options[Math.floor(Math.random() * options.length)][1]);
          } else continueAfterEvent();
        } else return;
      }
    };
    for (let d = 0; d < 28; d++) {
      settle();
      for (let a = 0; a < 3; a++) {
        if (getState().flow.phase !== 'idle') break;
        startAction(a === 1 ? 'convenience-store' : 'photo', 'auto');
        settle();
      }
      if (getState().flow.phase === 'idle') goToSleep();
      if (getState().flow.phase === 'moderation') moderateAutomatically();
      settle();
      const s = getState();
      expect(s.day.eventsToday).toBeLessThanOrEqual(3);
      expect(getHeat(s.player)).toBeLessThanOrEqual(100);
      expect(s.player.reputationScore).toBeGreaterThanOrEqual(0);
      expect(s.player.reputationScore).toBeLessThanOrEqual(1);
      if (s.flow.phase === 'tally') startNextDay();
    }
    expect(getState().player.day).toBeGreaterThan(28);
    expect(seenAll.length).toBeGreaterThan(5);
    expect(seenAll).toContain('valentines');
    // The Flaunties run from the nomination to exactly one ceremony (ADR-078).
    expect(seenAll).toContain('flaunties-nominated');
    expect(seenAll.filter((id) => ['flaunties-won', 'flaunties-lost', 'flaunties-bought'].includes(id))).toHaveLength(1);
  });
});
