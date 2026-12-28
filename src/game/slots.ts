// ─────────────────────────────────────────────────────────────
// SLOTS THAT MATTER (v0.9, ADR-087). Each time of day is good at one
// thing, and an action leaves something only the next slot can use.
// Nothing is planned or locked in: the player just picks what comes next.
//
//   moodNow      what the current slot is good at
//   carryNow     what the last action left
//   carryFor     the same, if this kind of action uses it
//   leftBy       what an action leaves
// Read only; commands.resolveAction applies it.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { FIRST_DAYS } from '../config/contentConfig';
import { DAY_SLOTS, type DaySlot } from '../config/gameConfig';
import { CARRY, SLOT_MOOD } from '../config/slotConfig';
import type { AnyAction } from '../data/actions';
import { findPerson } from '../data/people';
import { CARRIES, JOB_ITEM, SLOT_MOODS, type CarryKind, type SlotUse } from '../data/slots';
import type { Carry, GameState } from './types';

type ActionKind = AnyAction['kind'];
const USE: Partial<Record<ActionKind, SlotUse>> = { content: 'content', job: 'jobs', hangout: 'hangouts', outing: 'hangouts' };

/** The first days stay simple: Brian explains the day before its slots differ. */
export function slotsMatter(state: GameState): boolean {
  return state.player.day >= FIRST_DAYS.newsFrom && !(state.tutorial.step !== 'done' && state.player.day <= 3);
}

export function moodNow(state: GameState): DaySlot | undefined {
  return slotsMatter(state) ? DAY_SLOTS[state.day.slotIndex] : undefined;
}

/** The slot's mood, if it helps this kind of action. */
export function moodFor(state: GameState, kind: ActionKind): DaySlot | undefined {
  const slot = moodNow(state);
  return slot && SLOT_MOODS[slot].helps === USE[kind] ? slot : undefined;
}

export function carryNow(state: GameState): Carry | undefined {
  return state.day.slotIndex < DAY_SLOTS.length ? state.day.carry : undefined;
}

/** What the last action left, if this action uses it. Coffee needs a mini-game to help with. */
export function carryFor(state: GameState, kind: ActionKind, manual = true): Carry | undefined {
  const carry = carryNow(state);
  if (!carry) return undefined;
  if (carry.kind === 'coffee') return manual && kind !== 'hangout' ? carry : undefined;
  const use = USE[kind];
  return use && CARRIES[carry.kind].helps.includes(use) ? carry : undefined;
}

const has = (state: GameState, kind: ActionKind, carry: CarryKind) => carryFor(state, kind)?.kind === carry;

/** Job pay: the Afternoon, and being recognised. */
export function jobPayFactor(state: GameState): number {
  return (moodFor(state, 'job') === 'Afternoon' ? SLOT_MOOD.jobPay : 1) * (has(state, 'job', 'buzz') ? CARRY.buzz.jobPay : 1);
}

/** Extra bond from a hangout: the Morning, and turning up in work clothes. */
export function hangoutBondExtra(state: GameState): number {
  return (moodFor(state, 'hangout') === 'Morning' ? SLOT_MOOD.bond : 0) + (has(state, 'hangout', 'uniform') ? CARRY.uniform.bond : 0);
}

export function carryName(carry: Carry): string {
  return CARRIES[carry.kind].name
    .replace('{item}', JOB_ITEM[carry.job ?? ''] ?? tx('Work clothes', 'Baju kerja'))
    .replace('{who}', findPerson(carry.who ?? '')?.name ?? tx('A friend', 'Teman'));
}

/** The first day this one can help again; undefined = now. */
function restingUntil(state: GameState, kind: CarryKind): number | undefined {
  const used = state.progress.carryUsed?.[kind];
  return used !== undefined && used + CARRY.againDays > state.player.day ? used + CARRY.againDays : undefined;
}

export type LeftBehind = Carry & { /** It was used lately: nothing this time, back on this day. */ again?: number };

/**
 * What this action leaves for the next slot. `state` is the state after it (so what it just used is resting).
 * Coffee that is resting leaves the friend instead. Nothing after the last slot, or in the first days.
 */
export function leftBy(state: GameState, action: AnyAction, who?: string): LeftBehind | undefined {
  if (!slotsMatter(state) || state.day.slotIndex >= DAY_SLOTS.length) return undefined;
  const list: Carry[] =
    action.kind === 'job' ? [{ kind: 'uniform', job: action.def.id }]
    : action.kind === 'content' ? [{ kind: 'buzz' }]
    : action.kind === 'hangout' ? [...(action.def.id === 'coffee' ? [{ kind: 'coffee' as const }] : []), { kind: 'friend', who }]
    // Only someone who likes how it went comes along.
    : action.kind === 'outing' ? (who ? [{ kind: 'friend', who }] : [])
    : action.kind === 'moderation' ? [{ kind: 'notes' }]
    // A special people watched. Signing a contract is not one: it leaves nothing.
    : action.kind === 'special' && !action.def.miniGame ? []
    : [{ kind: 'high' }];
  const ready = list.find((c) => restingUntil(state, c.kind) === undefined);
  if (!list.length) return undefined;
  return ready ?? { ...list[0], again: restingUntil(state, list[0].kind) };
}
