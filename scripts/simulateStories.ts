// ───────────────────────────────────────────────────────────
// CHARACTER STORIES OVER FIVE YEARS (ADR-119): on which day each part
// plays, for players who reach the tiers sooner or later and who make
// many friends or few. The real mornings, messages and cards; only the
// followers and the bonds follow a fixed line.
// Run: npm run simulate:stories   (add -- --days 560)
// ───────────────────────────────────────────────────────────

import { CHARACTER_STORIES_LIST } from '../src/data/characters';
import { findEvent } from '../src/data/events';
import { applyEventChoice, morningOf } from '../src/game/commands';
import { repliesFor, replyToMessage } from '../src/game/inbox';
import { seededRng } from '../src/game/rng';
import { choiceAvailable } from '../src/game/selectors';
import { ME, setFollow } from '../src/game/social';
import { createInitialState, getState, updateState } from '../src/game/store';
import type { GameState } from '../src/game/types';

const at = process.argv.indexOf('--days');
const DAYS = at > 0 ? Number(process.argv[at + 1]) : 560;
const NAMED = [...new Set(CHARACTER_STORIES_LIST.map((s) => s.who))].filter((w) => !['bestFriend', 'rival', 'partner', 'twins'].includes(w));

/** Days a tier is reached (ADR-118's simulation), how many named people become friends, and how long each takes to be a Close friend. */
const PLAYERS = {
  'careful, many friends': { tiers: [5, 45, 150, 440, 900], friends: NAMED.length, every: 12, close: 60, partnerOn: 90, answers: 1 },
  'casual, some friends': { tiers: [8, 90, 340, 900, 2000], friends: 4, every: 40, close: 120, partnerOn: 200, answers: 0.6 },
  'fast, few friends': { tiers: [4, 30, 100, 300, 500], friends: 2, every: 30, close: 90, partnerOn: 0, answers: 0.3 },
};
const LINES = [1_000, 10_000, 100_000, 1_000_000, 10_000_000];

for (const [name, who] of Object.entries(PLAYERS)) {
  const rnd = seededRng(name.length * 31);
  updateState(() => createInitialState('new'));
  const log: { day: number; what: string }[] = [];
  let waiting = 0;
  for (let day = 2; day <= DAYS; day++) {
    const tier = who.tiers.filter((d) => d <= day).length;
    updateState((s) => {
      let next: GameState = { ...s, player: { ...s.player, fans: tier ? LINES[tier - 1] * 1.5 : 500, haters: 0, money: 5000, outrage: 0 }, flow: { phase: 'idle' }, eventQueue: [], pendingCelebration: null, pendingMilestone: null };
      const bonds = { ...next.social.bonds };
      NAMED.slice(0, who.friends).forEach((id, i) => {
        const since = day - 10 - i * who.every;
        if (since < 0) return;
        bonds[id] = { ...(bonds[id] ?? { history: [] }), score: Math.max(bonds[id]?.score ?? 0, Math.min(35, (since / who.close) * 35)) };
        if (since === 0) next = setFollow(setFollow(next, ME, id, true), id, ME, true);
      });
      next = { ...next, social: { ...next.social, bonds } };
      if (who.partnerOn === day) next = { ...next, social: { ...next.social, romance: { sparks: {}, friendsUntil: {}, dates: {}, ...next.social.romance, partner: 'kiki', since: day } } };
      return next;
    });
    const before = getState().social.stories ?? {};
    updateState((s) => morningOf(s, day));
    for (const [id, p] of Object.entries(getState().social.stories ?? {})) if (p.day === day && p !== before[id]) log.push({ day, what: `${id} ${p.end ? `→ ${p.end}` : `${p.part} ${p.last}`}` });
    const queued = [...getState().eventQueue.map((q) => q.id), ...(getState().flow.phase === 'event' ? [(getState().flow as { eventId: string }).eventId] : [])];
    for (const id of queued) {
      const event = findEvent(id);
      if (event?.category !== 'story') continue;
      const can = event.choices.map((_, i) => i).filter((i) => choiceAvailable(getState().player, event.choices[i]));
      updateState((s) => ({ ...applyEventChoice({ ...s, flow: { phase: 'event', eventId: id, chosen: null } }, can[Math.floor(rnd() * can.length)], rnd), flow: { phase: 'idle' } }));
    }
    for (const m of getState().social.inbox ?? []) {
      if (m.day !== day || m.kind !== 'story') continue;
      const replies = repliesFor(getState(), m);
      if (rnd() < who.answers && replies.length) replyToMessage(m.id, replies[Math.floor(rnd() * replies.length)].id); else waiting++;
    }
  }
  const done = Object.entries(getState().social.stories ?? {}).filter(([, p]) => p.end);
  const days = log.map((l) => l.day);
  const gaps = days.slice(1).map((d, i) => d - days[i]);
  console.log(`\n${name}: ${log.length} parts, ${done.length} of ${CHARACTER_STORIES_LIST.length} stories finished, longest quiet stretch ${Math.max(...gaps)} days, most on one day ${Math.max(...days.map((d) => days.filter((x) => x === d).length))}, unanswered ${waiting}`);
  for (const s of CHARACTER_STORIES_LIST) {
    const mine = log.filter((l) => l.what.startsWith(`${s.id} `));
    console.log(`  ${s.id.padEnd(18)} ${mine.map((l) => `D${l.day} ${l.what.slice(s.id.length + 1)}`).join(' · ') || '(not started)'}`);
  }
}
