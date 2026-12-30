// ─────────────────────────────────────────────────────────────
// STAFF RULES (Milestone 5): wages, growth and what each role does.
// Pure functions with no store access, so selectors and the content
// model can use them. Commands are in game/team.ts.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { HIRING_FEE_WEEKS, MANAGER_ESTIMATES, MANAGER_TRENDS, MODERATOR_MISTAKE, ROLE_WAGE_MULT, STAFF_EFFECT, STAFF_GROWTH_PER_WEEK, STAFF_WAGE } from '../config/economyConfig';
import type { EstimatePart } from '../config/economyConfig';
import { MODERATION_WIN_OVER } from '../config/gameConfig';
import type { StaffMember, TeamRole } from '../data/team';
import type { GameState } from './types';

/** Weekly wage: rises from the tier's starting wage to its top wage as skill grows to potential. */
export function staffWage(m: Pick<StaffMember, 'tier' | 'role' | 'skill' | 'startSkill' | 'potential'>): number {
  const [low, high] = STAFF_WAGE[m.tier];
  const progress = m.potential > m.startSkill ? Math.min(1, Math.max(0, (m.skill - m.startSkill) / (m.potential - m.startSkill))) : 0;
  return Math.round((low + (high - low) * progress) * ROLE_WAGE_MULT[m.role]);
}

export function hiringFee(m: Pick<StaffMember, 'tier' | 'role'>): number {
  return Math.round(STAFF_WAGE[m.tier][0] * ROLE_WAGE_MULT[m.role] * HIRING_FEE_WEEKS);
}

export function staffInRole(state: GameState, role: TeamRole): StaffMember | undefined {
  return state.owned.team.find((m) => m.role === role);
}

/** Payday growth: every member gains skill up to their potential. */
export function growStaff(team: StaffMember[]): StaffMember[] {
  return team.map((m) => ({ ...m, skill: Math.min(m.potential, m.skill + STAFF_GROWTH_PER_WEEK) }));
}

// ── Effects ──

/** Editor: post quality multiplier (1 = no editor). */
export function editorQuality(state: GameState): number {
  const e = staffInRole(state, 'Editor');
  return e ? 1 + e.skill * STAFF_EFFECT.editorQualityPerSkill : 1;
}

/** Manager: pay multiplier for contracts and shout-outs (1 = no manager). */
export function managerPay(state: GameState): number {
  const m = staffInRole(state, 'Manager');
  return m ? 1 + m.skill * STAFF_EFFECT.managerPayPerSkill : 1;
}

/** Moderator's night: Heat cooled (4–10) and a share of haters won over, both from skill (TM-01: the share is Comment Duty's at a score of skill/100). */
export function moderatorNight(state: GameState, roll?: number): { cooling: number; converted: number; misblocked: number; mistake: boolean } | null {
  const m = staffInRole(state, 'Moderator');
  if (!m) return null;
  const { coolingMin, coolingMax } = STAFF_EFFECT.moderator;
  const share = MODERATION_WIN_OVER.base + MODERATION_WIN_OVER.perScore * (m.skill / 100);
  const cooling = Math.round(coolingMin + ((coolingMax - coolingMin) * m.skill) / 100);
  // TM-04: a botched night (roll given by the end of day; none = a normal night, for estimates and tests).
  if (roll !== undefined && roll < moderatorMistakeChance(m)) {
    return { cooling: Math.round(cooling * MODERATOR_MISTAKE.coolingShare), converted: 0, misblocked: Math.round(state.player.fans * MODERATOR_MISTAKE.misblockedFanShare), mistake: true };
  }
  return { cooling, converted: Math.round(state.player.haters * share), misblocked: 0, mistake: false };
}

/** ADR-105: the parts of an estimate a Manager like this can tell (config MANAGER_ESTIMATES). */
export function managerSees(m: Pick<StaffMember, 'tier' | 'skill'> | undefined): EstimatePart[] {
  const { base, byTier, earlyAtSkill } = MANAGER_ESTIMATES;
  if (!m) return base;
  const below = Object.keys(byTier).map(Number).filter((t) => t <= m.tier).flatMap((t) => byTier[t]);
  return [...base, ...below, ...(m.skill >= earlyAtSkill && byTier[m.tier + 1] ? [byTier[m.tier + 1][0]] : [])];
}
export const estimatesSeen = (state: GameState): EstimatePart[] => managerSees(staffInRole(state, 'Manager'));

/** ADR-105: how many trends a Manager like this knows of at once. */
export function managerTrends(m: Pick<StaffMember, 'tier' | 'skill'> | undefined): number {
  if (!m) return MANAGER_TRENDS.none;
  const { tier, skill } = MANAGER_TRENDS.moreAtSkill;
  return (MANAGER_TRENDS.byTier[m.tier] ?? MANAGER_TRENDS.none) + (m.tier === tier && m.skill >= skill ? 1 : 0);
}
export const trendsSeen = (state: GameState): number => managerTrends(staffInRole(state, 'Manager'));

const PART_WORDS: Record<EstimatePart, string> = {
  likes: tx('likes', 'likes'), fans: 'fans', money: tx('money', 'uang'), haters: 'haters', views: tx('views', 'views'), heat: 'Heat', viral: tx('chance to go viral', 'peluang viral'), why: tx('the reasons', 'alasannya'),
};
/** "Predicts likes, fans and money. Knows 2 trends." */
export function managerKnows(m: Pick<StaffMember, 'tier' | 'skill'>): string {
  const n = managerTrends(m);
  return `${tx('Predicts', 'Bisa memperkirakan')} ${managerSees(m).map((p) => PART_WORDS[p]).join(', ')}. ${tx(n === 1 ? 'Knows 1 trend at a time.' : `Knows ${n} trends at a time.`, `Tahu ${n} tren sekaligus.`)}`;
}

/** TM-04: the chance a Moderator botches a night: by staff tier, less with skill. */
export function moderatorMistakeChance(m: Pick<StaffMember, 'tier' | 'skill'>): number {
  return MODERATOR_MISTAKE.chanceByTier[m.tier] * (1 - m.skill / 100);
}

/** What a member does at their current skill, as one short value for a stat chip (the Team cards). */
export function staffEffectValue(m: Pick<StaffMember, 'role' | 'skill' | 'tier'>): string {
  if (m.role === 'Editor') return `+${(m.skill * STAFF_EFFECT.editorQualityPerSkill * 100).toFixed(1)}%`;
  if (m.role === 'Manager') return `+${(m.skill * STAFF_EFFECT.managerPayPerSkill * 100).toFixed(1)}%`;
  const { coolingMin, coolingMax } = STAFF_EFFECT.moderator;
  return `−${Math.round(coolingMin + ((coolingMax - coolingMin) * m.skill) / 100)}`;
}

/** What a member does at their current skill, in words (the Team screen). */
export function staffEffectText(m: Pick<StaffMember, 'role' | 'skill' | 'tier'>): string {
  if (m.role === 'Editor') return `${tx('Post quality', 'Kualitas post')} +${(m.skill * STAFF_EFFECT.editorQualityPerSkill * 100).toFixed(1)}%`;
  if (m.role === 'Manager') return `${managerKnows(m)} ${tx('One more contract slot. Contracts and shout-outs pay', 'Menambah satu slot kontrak. Bayaran kontrak dan shout-out')} +${(m.skill * STAFF_EFFECT.managerPayPerSkill * 100).toFixed(1)}%`;
  const { coolingMin, coolingMax } = STAFF_EFFECT.moderator;
  const share = (MODERATION_WIN_OVER.base + MODERATION_WIN_OVER.perScore * (m.skill / 100)) * 100;
  return tx(`Moderates every night, so the Night slot is free. Heat −${Math.round(coolingMin + ((coolingMax - coolingMin) * m.skill) / 100)}, turns ${share.toFixed(1)}% of haters into fans, makes mistakes on ${Math.round(moderatorMistakeChance(m) * 100)}% of nights`, `Memoderasi setiap malam, jadi slot Malam bebas. Heat −${Math.round(coolingMin + ((coolingMax - coolingMin) * m.skill) / 100)}, ${share.toFixed(1)}% haters jadi fans, ada kesalahan di ${Math.round(moderatorMistakeChance(m) * 100)}% malam`);
}
