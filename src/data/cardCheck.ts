// The fairness rules for event cards, used by the tests of the calendar (ADR-118) and the Character Stories (ADR-119).
import { englishOf } from '../text/language';
import type { EventChoice, GameEvent, Outcome } from './events';

const MULT = [0, 1, 2.5, 5];
const units = (n = 0) => Math.sign(n) * MULT[Math.abs(n)];
type Worth = [fans: number, haters: number, money: number, heat: number, slots: number, bond: number];
const worthOf = (o: Outcome): Worth => [units(o.size?.fans), -units(o.size?.haters), (o.pay ?? 0) + (o.change?.money ?? 0) / 60, -(o.change?.heat ?? 0), 0, o.bond ?? 0];
/** What a choice brings on average. Higher is better in every place. */
function worth(c: EventChoice): Worth {
  const good = worthOf(c), bad = c.rolled ? worthOf(c.rolled.bad) : good, odd = c.rolled?.unique ? worthOf(c.rolled.unique) : good;
  const w = c.rolled ? (c.rolled.unique ? [0.55, 0.35, 0.1] : [0.61, 0.39, 0]) : [1, 0, 0];
  const out = good.map((v, i) => v * w[0] + bad[i] * w[1] + odd[i] * w[2]) as Worth;
  out[4] = -(c.costSlots ?? 0);
  return out;
}
/** One number, to keep a card from giving too much: a large gain of fans needs a price. */
const total = ([f, h, m, heat, s, b]: Worth, bondWorth: number) => f + h * 0.8 + m * 2 + heat * 0.25 + s * 2 + b * bondWorth;
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
export const outcomes = (c: EventChoice) => [c, c.rolled?.bad, c.rolled?.unique].filter((o): o is Outcome => Boolean(o));

/** Everything wrong with a card, in words. */
export function cardProblems(e: GameEvent, bondWorth = 0): string[] {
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
    if (!c.requires && total(worth(c), bondWorth) > 4) say(`"${englishOf(c.label)}" gives too much (${total(worth(c), bondWorth).toFixed(1)}, 4 at most): add a price`);
    if (!c.requires && total(worth(c), bondWorth) < -6) say(`"${englishOf(c.label)}" takes too much (${total(worth(c), bondWorth).toFixed(1)})`);
  }
  // No choice may be simply better than another: something must speak for each.
  const open = e.choices.filter((c) => !c.requires);
  for (const a of open) for (const b of open) {
    if (a === b || b.opensSpecial || (outcomes(b).some((o) => o.followUp) && !outcomes(a).some((o) => o.followUp))) continue;
    const x = worth(a), y = worth(b);
    const other = JSON.stringify(outcomes(a).map((o) => [o.followUp, o.stance])) !== JSON.stringify(outcomes(b).map((o) => [o.followUp, o.stance]));
    if (other) continue;
    if (x.every((v, i) => v >= y[i] - 1e-9) && (x.some((v, i) => v > y[i] + 1e-9) || open.indexOf(a) < open.indexOf(b))) say(`"${englishOf(a.label)}" is never worse than "${englishOf(b.label)}"`);
  }
  return bad;
}
