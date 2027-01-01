// The calendar's cards (ADR-118): every card is fair, short and drawn; every tier has enough of them; and the days are spaced out.
import { describe, expect, it } from 'vitest';
import { CALENDAR_DATES, MIN_GAP, STORY_GAPS } from '../../config/calendarConfig';
import { FOLLOWER_TIERS } from '../../config/gameConfig';
import { englishOf } from '../../text/language';
import { castOf } from '../eventStaging';
import type { EventChoice, GameEvent, Outcome } from '../events';
import { TIER_LIFE } from '../tierLife';
import { COLD_HOLIDAYS } from './holidaysCold';
import { WARM_HOLIDAYS } from './holidaysWarm';
import { NICHE_DAYS } from './nicheDays';
import { FAME_STORIES } from './storiesFame';
import { TOWN_STORIES } from './storiesTown';
import { CALENDAR_POOLS, SEASON_STORIES, storyBeat } from '.';

const FILES: Record<string, GameEvent[]> = {
  storiesTown: TOWN_STORIES.flatMap((s) => s.cards), storiesFame: FAME_STORIES.flatMap((s) => s.cards),
  holidaysWarm: Object.values(WARM_HOLIDAYS).flat(), holidaysCold: Object.values(COLD_HOLIDAYS).flat(),
  nicheDays: Object.values(NICHE_DAYS).flat(), tierLife: TIER_LIFE,
};
const MULT = [0, 1, 2.5, 5];
const units = (n = 0) => Math.sign(n) * MULT[Math.abs(n)];
type Worth = [fans: number, haters: number, money: number, heat: number, slots: number];
const worthOf = (o: Outcome): Worth => [units(o.size?.fans), -units(o.size?.haters), (o.pay ?? 0) + (o.change?.money ?? 0) / 60, -(o.change?.heat ?? 0), 0];
/** What a choice brings on average. Higher is better in every place. */
function worth(c: EventChoice): Worth {
  const good = worthOf(c), bad = c.rolled ? worthOf(c.rolled.bad) : good, odd = c.rolled?.unique ? worthOf(c.rolled.unique) : good;
  const w = c.rolled ? (c.rolled.unique ? [0.55, 0.35, 0.1] : [0.61, 0.39, 0]) : [1, 0, 0];
  const out = good.map((v, i) => v * w[0] + bad[i] * w[1] + odd[i] * w[2]) as Worth;
  out[4] = -(c.costSlots ?? 0);
  return out;
}
/** One number, to keep a card from giving too much: a large gain of fans needs a price. */
const total = ([f, h, m, heat, s]: Worth) => f + h * 0.8 + m * 2 + heat * 0.25 + s * 2;
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const outcomes = (c: EventChoice) => [c, c.rolled?.bad, c.rolled?.unique].filter((o): o is Outcome => Boolean(o));

/** Everything wrong with a card, in words. */
function problems(e: GameEvent): string[] {
  const bad: string[] = [];
  const say = (t: string) => bad.push(`${e.id}: ${t}`);
  const all = [e.title, e.story, e.cast, ...e.choices.flatMap((c) => [c.label, ...outcomes(c).flatMap((o) => [o.outcome, o.feedPost ?? ''])])].map(englishOf);
  if (all.some((t) => /—|–/.test(t))) say('a dash');
  if (all.some((t) => /royale|yacht|clout nine/i.test(t))) say('mentions Royale or the yacht (that is the main story\'s)');
  if (all.some((t) => /your (cat|dog|pet)\b/i.test(t))) say('the player may have no pet');
  if (words(englishOf(e.title)) > 6) say('title over 6 words');
  if (words(englishOf(e.story)) > 28) say(`story has ${words(englishOf(e.story))} words (28 at most)`);
  if (e.choices.length < 2 || e.choices.length > 4) say('needs 2 to 4 choices');
  for (const c of e.choices) {
    if (words(englishOf(c.label)) > 4) say(`button over 4 words: ${englishOf(c.label)}`);
    for (const o of outcomes(c)) if (words(englishOf(o.outcome)) > 24) say(`result has ${words(englishOf(o.outcome))} words (24 at most): ${englishOf(c.label)}`);
    if (Math.abs(c.change.heat ?? 0) > 12) say('Heat over 12');
    if ((c.change.heat ?? 0) > 0 && !c.change.trouble) say('Heat without a trouble type');
    if (!c.requires && total(worth(c)) > 4) say(`"${englishOf(c.label)}" gives too much (${total(worth(c)).toFixed(1)}, 4 at most): add a price`);
    if (!c.requires && total(worth(c)) < -6) say(`"${englishOf(c.label)}" takes too much (${total(worth(c)).toFixed(1)})`);
  }
  // No choice may be simply better than another: something must speak for each.
  const open = e.choices.filter((c) => !c.requires);
  for (const a of open) for (const b of open) {
    if (a === b || b.opensSpecial || (outcomes(b).some((o) => o.followUp) && !outcomes(a).some((o) => o.followUp))) continue;
    const x = worth(a), y = worth(b);
    const other = JSON.stringify(outcomes(a).map((o) => o.followUp)) !== JSON.stringify(outcomes(b).map((o) => o.followUp));
    if (other) continue;
    if (x.every((v, i) => v >= y[i] - 1e-9) && (x.some((v, i) => v > y[i] + 1e-9) || open.indexOf(a) < open.indexOf(b))) say(`"${englishOf(a.label)}" is never worse than "${englishOf(b.label)}"`);
  }
  return bad;
}

for (const [file, cards] of Object.entries(FILES)) {
  describe(file, () => {
    it('has fair, short cards', () => { expect(cards.flatMap(problems)).toEqual([]); });
    it('shows somebody in most of its pictures', () => {
      const alone = cards.filter((e) => castOf(e).kind !== 'person').map((e) => e.id);
      expect(alone.length, `nobody walks in: ${alone.join(', ')}`).toBeLessThanOrEqual(cards.length * 0.4);
    });
  });
}

const TIERS = FOLLOWER_TIERS.map((t) => t.name);
const fits = (e: { minTier?: string; maxTier?: string }, tier: string) => TIERS.indexOf(tier as never) >= (e.minTier ? TIERS.indexOf(e.minTier as never) : 0) && TIERS.indexOf(tier as never) <= (e.maxTier ? TIERS.indexOf(e.maxTier as never) : 9);

describe('five years', () => {
  it('every tier has enough cards for every date, so nothing repeats in five years', () => {
    for (const d of CALENDAR_DATES) for (const tier of TIERS) {
      if (d.pool === 'season-story') continue;
      const need = d.toYear === 1 ? 1 : 5 - ((d.fromYear ?? 1) - 1);
      const have = (CALENDAR_POOLS[d.pool] ?? []).filter((e) => fits(e, tier) && e.id !== d.first).length + (d.first ? 1 : 0);
      expect(have, `${d.pool} for ${tier}`).toBeGreaterThanOrEqual(need);
    }
    for (const tier of TIERS) {
      expect(SEASON_STORIES.filter((s) => fits(s, tier)).length, `stories for ${tier}`).toBeGreaterThanOrEqual(6);
      expect(TIER_LIFE.filter((e) => fits(e, tier)).length, `tier life for ${tier}`).toBeGreaterThanOrEqual(8);
    }
    expect(SEASON_STORIES.length).toBeGreaterThanOrEqual(19);
  });

  it('planned days keep their distance, in every season and for every niche', () => {
    const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
    for (const niche of ['Fashion', 'Comedy', 'Gaming', 'Travel', 'Sport']) {
      const days: number[] = [];
      for (let day = 21; day <= 560; day++) {
        const season = SEASONS[Math.floor((day - 1) / 28) % 4], of = ((day - 1) % 28) + 1, year = Math.floor((day - 1) / 112) + 1;
        const dates = CALENDAR_DATES.filter((d) => d.season === season && d.day === of && year >= (d.fromYear ?? 1) && year <= (d.toYear ?? 99) && (!d.niche || d.niche === niche));
        expect(dates.length, `${season} ${of}`).toBeLessThanOrEqual(1);
        if (dates[0]) days.push(day);
        if (dates[0]?.pool === 'season-story') { const [a, b] = STORY_GAPS[season as 'Spring']; days.push(day + a, day + a + b); }
      }
      days.sort((a, b) => a - b);
      // New Year's Eve and New Year's Day are neighbors on every calendar.
      const close = days.slice(1).map((d, i) => d - days[i]).filter((g, i) => g < MIN_GAP && days[i] % 112 !== 0);
      expect(close, niche).toEqual([]);
      expect(Math.max(...days.slice(1).map((d, i) => d - days[i])), niche).toBeLessThanOrEqual(12);
    }
  });

  it('season stories: three beats, every link leads somewhere, every card can be reached', () => {
    for (const s of SEASON_STORIES) {
      const ids = new Set(s.cards.map((e) => e.id));
      const reached = new Set([s.cards[0].id]);
      for (const e of s.cards) {
        expect(e.id.startsWith(s.id), e.id).toBe(true);
        const to = e.choices.flatMap(outcomes).flatMap((o) => o.followUp ?? []);
        for (const id of to) { expect(ids.has(id), `${e.id} → ${id}`).toBe(true); reached.add(id); }
        if (e === s.cards[0]) { expect(to.length, e.id).toBeGreaterThan(0); expect(e.category).toBe('scheduled'); }
        else { expect(e.category).toBe('stat'); expect(e.because, e.id).toBeTruthy(); expect(to.length > 0, `${e.id}: beat ${storyBeat(e.id)}`).toBe(storyBeat(e.id) === 1); }
      }
      expect([...ids].filter((id) => !reached.has(id))).toEqual([]);
      expect(s.cards.length, s.id).toBeGreaterThanOrEqual(4);
    }
  });
});
