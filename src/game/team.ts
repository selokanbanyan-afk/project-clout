// ─────────────────────────────────────────────────────────────
// TEAM COMMANDS AND RULES (SD chapter 5; Milestone 5, decided Dec 14).
//   candidatesFor  this week's candidates per role, by open staff tier
//   hire / letGo   one of each role; hiring costs a fee
// Wages, growth and role effects are in game/staff.ts.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { term } from '../text/terms';
import { CANDIDATES_PER_ROLE, ROLE_MIN_STAFF_TIER, STAFF_SKILL, STAFF_TIER_OPENS, type StaffTier } from '../config/economyConfig';
import { MOD_BOT_NAMES, MOD_BOT_NOTES, STAFF_NAMES, STAFF_NOTES, type StaffMember, type TeamRole } from '../data/team';
import { seededRng } from './rng';
import { hiringFee, staffInRole } from './staff';
import { NIGHT_INDEX, hasReachedTier } from './selectors';
import { updateState } from './store';
import type { GameState, PlayerStats } from './types';

const TIERS: StaffTier[] = [1, 2, 3, 4];

/** The highest staff tier the creator can hire (0 = none yet). */
export function openStaffTier(player: PlayerStats): number {
  return TIERS.filter((t) => hasReachedTier(player, STAFF_TIER_OPENS[t])).length;
}

function between(rng: () => number, [a, b]: [number, number]): number {
  return Math.round(a + rng() * (b - a));
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * This week's candidates for a role: the best open staff tier first, then
 * lower tiers. They change every week (day 1, 8, 15 …). Deterministic, so
 * the list doesn't reshuffle while the player looks at it.
 */
export function candidatesFor(state: GameState, role: TeamRole): StaffMember[] {
  const top = openStaffTier(state.player);
  if (top === 0) return [];
  const week = Math.floor((state.player.day - 1) / 7);
  const hired = new Set(state.owned.team.map((m) => m.id));
  const list: StaffMember[] = [];
  for (let i = 0; i < CANDIDATES_PER_ROLE; i++) {
    const tier = Math.max(ROLE_MIN_STAFF_TIER[role], top - (i === 0 ? 0 : Math.floor(i / 2) + (i % 2))) as StaffTier;
    if (tier > top) return []; // TM-04: this role isn't hired yet at the open staff tier
    const id = `${role}-w${week}-${i}`;
    if (hired.has(id)) continue;
    const rng = seededRng(hashString(id));
    const startSkill = between(rng, STAFF_SKILL[tier].start);
    const potential = Math.max(startSkill, between(rng, STAFF_SKILL[tier].potential));
    // TM-04: tier-2 Moderators are moderation bots.
    const bot = role === 'Moderator' && tier === 2;
    const names = bot ? MOD_BOT_NAMES : STAFF_NAMES;
    const name = names[Math.floor(rng() * names.length)];
    const notes = bot ? MOD_BOT_NOTES : STAFF_NOTES[role];
    list.push({ id, name, role, tier, skill: startSkill, startSkill, potential, hiredDay: 0, note: notes[Math.floor(rng() * notes.length)] });
  }
  return list;
}

/** Hire a candidate: pays the fee; one person per role (let the current one go first). */
export function hireStaff(state: GameState, candidate: StaffMember): GameState {
  if (state.owned.team.some((m) => m.id === candidate.id)) return state;
  if (candidate.tier > openStaffTier(state.player)) return { ...state, toast: tx('You need a higher follower tier to hire them.', 'Tier followers-mu belum cukup buat rekrut mereka.') };
  if (candidate.tier < ROLE_MIN_STAFF_TIER[candidate.role]) return state;
  if (staffInRole(state, candidate.role)) return { ...state, toast: tx(`You already have a ${candidate.role.toLowerCase()}. Let them go first.`, `Kamu udah punya ${term(candidate.role).toLowerCase()}. Berhentikan dulu yang sekarang.`) };
  const fee = hiringFee(candidate);
  if (state.player.money < fee) return { ...state, toast: tx('Not enough money for the hiring fee.', 'Uangnya kurang buat biaya rekrut.') };
  const member = { ...candidate, hiredDay: state.player.day };
  return {
    ...state,
    player: { ...state.player, money: state.player.money - fee },
    owned: { ...state.owned, team: [...state.owned.team, member] },
    toast: tx(`${member.name} joined as your ${member.role.toLowerCase()} (tier ${member.tier}). Wages are due every week.`, `${member.name} jadi ${term(member.role).toLowerCase()}-mu (tier ${member.tier}). Gaji dibayar tiap minggu.`),
  };
}

export function hire(candidate: StaffMember): void {
  updateState((state) => hireStaff(state, candidate));
}

/**
 * A member leaves (let go, or lost to debt). v0.5 Team pass (TM-02): if the
 * Moderator leaves on a day they were covering, tonight's moderation goes
 * back to the player while the Night slot is still free; if the Night was
 * already used, tonight's comments go unmoderated (the usual skip risk).
 */
export function removeStaffState(state: GameState, memberId: string): GameState {
  const member = state.owned.team.find((m) => m.id === memberId);
  if (!member) return state;
  const team = state.owned.team.filter((m) => m.id !== memberId);
  let day = state.day;
  if (member.role === 'Moderator' && day.moderation === 'staff') day = { ...day, moderation: day.slotIndex <= NIGHT_INDEX ? 'scheduled' : 'skipped' };
  return { ...state, day, owned: { ...state.owned, team } };
}

export function letGo(memberId: string): void {
  updateState((state) => removeStaffState(state, memberId));
}

