// ─────────────────────────────────────────────────────────────
// GOING OUT (v0.9, ADR-089): one slot, no mini-game. Three places, who is
// at each, and a small choice once you are there.
//
//   outingsNow     the places open in this slot (the same until it is spent)
//   findOuting     a meeting by id, the rival's included
//   goOut          walk in (nothing is spent until the choice is made)
//   outingOutcome  what the choice did; commands.resolveAction applies it
// Words: data/outings.ts. Numbers: config/outingConfig.ts.
// ─────────────────────────────────────────────────────────────

import { fill } from '../text/language';
import { HISTORY_LINES } from '../data/savedLines';
import { term } from '../text/terms';
import { tx } from '../text/language';
import { DAY_SLOTS } from '../config/gameConfig';
import { OUTING } from '../config/outingConfig';
import { findCreator } from '../data/creators';
import { REACTIONS } from '../data/hangoutMoments';
import { personalityOf } from './personality';
import { OUTINGS, type OutingChoice, type OutingDef } from '../data/outings';
import { MEET } from '../data/rivalMoves';
import { sizeToCount } from './events';
import { isActive } from './feed';
import { bookedWith } from './hangouts';
import { rollFor } from './network';
import { placeUnlocked } from './places';
import { rivalHere, rivalPlan } from './rivalMove';
import { getFollowers, slotsLeft } from './selectors';
import { hangoutBondExtra, slotsMatter } from './slots';
import type { LocationId } from '../data/locations';
import { addBond, bondScore, rivalPerson } from './social';
import { updateState } from './store';
import type { ActionResult, GameState } from './types';
import type { StatChange } from '../data/actions';

const RIVAL_ID = 'rival-meet';

/** The meeting with this id; the rival's is made from the running plan (or `at`, once the plan is over). */
export function findOuting(state: GameState, id: string, at?: OutingDef['at']): OutingDef | undefined {
  if (id !== RIVAL_ID) return OUTINGS.find((o) => o.id === id);
  const place = at ?? rivalPlan(state)?.place;
  return place ? { ...MEET, who: rivalPerson(state).id, id, at: place, when: [] } : undefined;
}

export type OutingNow = { def: OutingDef; /** The player has met them: their face shows, not a silhouette. */ known: boolean; /** Not yet, and why. */ locked?: string };

const metBefore = (state: GameState, id: string) => bondScore(state, id) >= 5 || (state.social.shared !== undefined && OUTINGS.some((o) => o.who === id && state.social.shared![`out-${o.id}`] !== undefined)) || (state.social.hungOut?.[id] !== undefined);

/** The closed place the player set out for with "Go there", until it opens. */
export const headedTo = (state: GameState): LocationId | undefined => (state.social.headed && !placeUnlocked(state, state.social.headed) ? state.social.headed : undefined);

/** "Go there" on a closed place. */
export const headFor = (id: LocationId): void => updateState((state) => ({ ...state, social: { ...state.social, headed: id } }));

/** Three places for this slot: different people, different places, new meetings first. Seeded, so looking again changes nothing. */
export function outingsNow(state: GameState): OutingNow[] {
  const slotIndex = Math.min(state.day.slotIndex, DAY_SLOTS.length - 1);
  const slot = DAY_SLOTS[slotIndex];
  // ADR-079: what can't be done now is still shown, darkened, with the reason.
  const shut = !slotsMatter(state) ? tx('After your first days', 'Setelah hari-hari pertamamu') : slotsLeft(state) < 1 ? tx('No slots left', 'Slot habis') : undefined;
  const { day } = state.player;
  const seen = (o: OutingDef) => state.social.shared?.[`out-${o.id}`];
  const free = OUTINGS.filter((o) => {
    const c = findCreator(o.who);
    return o.when.includes(slot) && c && isActive(state, c) && state.social.hungOut?.[o.who] !== day && !bookedWith(state, o.who)
      && !o.choices.some((ch) => ch.item && state.wardrobe.owned.includes(ch.item));
  });
  const order = (o: OutingDef) => rollFor(day * DAY_SLOTS.length + slotIndex, o.id, 41);
  const rested = free.filter((o) => { const d = seen(o); return d === undefined || day - d >= OUTING.againDays; }).sort((a, b) => Number(placeUnlocked(state, a.at)) - Number(placeUnlocked(state, b.at)) || order(a) - order(b)); // Places not opened for filming yet come first (ADR-105).
  // Too few left: the ones seen longest ago.
  const rest = free.filter((o) => !rested.includes(o)).sort((a, b) => seen(a)! - seen(b)!);
  const picked: OutingDef[] = [];
  const plan = rivalPlan(state);
  const rival = plan && plan.day === day && !plan.joined ? findOuting(state, RIVAL_ID) : undefined;
  if (rival) picked.push(rival);
  // ADR-106: "Go there" on a closed place: whoever is there now is always one of the three.
  const headed = headedTo(state), theirs = headed && free.find((o) => o.at === headed);
  if (theirs) picked.push(theirs);
  for (const o of [...rested, ...rest]) {
    if (picked.length >= OUTING.places) break;
    if (!picked.some((p) => p.who === o.who || p.at === o.at)) picked.push(o);
  }
  return picked.map((def) => ({
    def, known: def === rival || metBefore(state, def.who),
    locked: shut ?? (def === rival && !rivalHere(state) ? tx(`This ${DAY_SLOTS[plan!.slot]}`, `${term(DAY_SLOTS[plan!.slot])} ini`) : undefined),
  }));
}

/** Walk in. The slot is spent by the choice, not here. */
export function goOut(id: string): void {
  updateState((state) => {
    if (state.flow.phase !== 'idle' || slotsLeft(state) < 1) return state;
    const here = outingsNow(state).find((o) => o.def.id === id && !o.locked);
    return here ? { ...state, flow: { phase: 'outing', outing: id } } : state;
  });
}

/** A choice the player can't pay for (null = it can be picked). */
export function outingChoiceLock(state: GameState, choice: OutingChoice): string | null {
  return choice.pays && state.player.money < choice.pays ? tx('Not enough money', 'Uangnya belum cukup') : null;
}

/** What the choice did: the bond, what it gave, what it cost. */
export function outingOutcome(state: GameState, def: OutingDef, pick: number): { state: GameState; change: StatChange; scene: NonNullable<ActionResult['outing']>; news: string[] } {
  const choice = def.choices[pick];
  const { who } = def;
  const day = state.player.day;
  const bondFrom = bondScore(state, who);
  const loved = Boolean(choice.react && personalityOf(who)?.loves === choice.react);
  const up = choice.bond === 'up';
  const points = (choice.bond ? OUTING.bond[choice.bond] : 0) + (up ? hangoutBondExtra(state) + (loved ? OUTING.loveBond : 0) : 0);
  let next = addBond(state, who, points, choice.react && up ? REACTIONS[choice.react].memory : fill(HISTORY_LINES.ranInto, { what: choice.label.toLowerCase() }));
  const learned = next.social.learned ?? {};
  next = {
    ...next,
    social: {
      ...next.social,
      hungOut: { ...next.social.hungOut, [who]: day },
      shared: { ...next.social.shared, [`out-${def.id}`]: day },
      known: next.social.known?.includes(who) ? next.social.known : [...(next.social.known ?? []), who],
      ...(loved ? { learned: { ...learned, [who]: { ...learned[who], loves: true } } } : {}),
    },
  };
  const followers = getFollowers(state.player);
  const change: StatChange = {};
  if (choice.gives === 'followers') change.fans = sizeToCount(OUTING.gives.followers, Math.max(1, state.player.fans), followers);
  const money = (choice.gives === 'cash' ? OUTING.gives.cash : 0) - (choice.pays ?? 0);
  if (money) change.money = money;
  if (choice.gives === 'calm') { change.heat = OUTING.gives.calm; change.trouble = 'Burnout'; }
  if (choice.item && !next.wardrobe.owned.includes(choice.item)) next = { ...next, wardrobe: { ...next.wardrobe, owned: [...next.wardrobe.owned, choice.item] } };
  return { state: next, change, news: [], scene: { id: def.id, at: def.at, pick, slot: state.day.slotIndex, bondFrom, bondTo: bondScore(next, who), item: choice.item } };
}
