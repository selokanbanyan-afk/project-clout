// ─────────────────────────────────────────────────────────────
// MINI-GAME RULES (Milestone 6): which game an action plays, how
// hard it is today, today's twist, stars from a score, mastery.
// The games themselves are in flow/minigames/. Pure functions.
// ─────────────────────────────────────────────────────────────

import { FOLLOWER_TIERS } from '../config/gameConfig';
import { MINIGAME_DIFFICULTY, STAR_THRESHOLDS, TWIST_RULES } from '../config/contentConfig';
import { ACTION_GAME, GAME_TWISTS, RANKS, TWISTS, type GameId, type TwistId } from '../data/minigames';
import { traitValue } from '../data/traits';
import { CARRY } from '../config/slotConfig';
import { getTier } from './selectors';
import { carryNow } from './slots';
import type { GameState, Mastery } from './types';

export function gameFor(actionId: string): GameId | undefined {
  return ACTION_GAME[actionId];
}

/** 0–1: harder as the creator grows, practises and the calendar moves on. */
export function difficulty(state: GameState, game: GameId): number {
  const d = MINIGAME_DIFFICULTY;
  const tier = FOLLOWER_TIERS.findIndex((t) => t.name === getTier(state.player));
  const plays = state.progress?.mastery[game]?.plays ?? 0;
  const raw = tier * d.perTier + plays * d.perPlay + Math.min(d.dayCap, state.player.day * d.perDay);
  // v0.9 (ADR-087): straight after a coffee, the next game is a step easier.
  const coffee = carryNow(state)?.kind === 'coffee' ? CARRY.coffee.easier : 0;
  return Math.max(0, Math.min(1, raw - traitValue('easierGames', state.player.trait, 0) - coffee));
}

/** A small stable hash: the same day, game and creator always give the same twist. */
function hash(...parts: (number | string)[]): number {
  let h = 2166136261;
  for (const p of parts.join('|')) h = Math.imul(h ^ p.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10_000) / 10_000;
}

/** Today's twist on a game, or null. Fixed for the day, so backing out doesn't reroll it. */
export function twistFor(state: GameState, game: GameId): TwistId | null {
  const list = GAME_TWISTS[game];
  if (!list || state.player.day < TWIST_RULES.fromDay) return null;
  const r = hash(state.player.handle, state.player.day, game);
  if (r < TWIST_RULES.noneShare) return null;
  return list[Math.min(list.length - 1, Math.floor(((r - TWIST_RULES.noneShare) / (1 - TWIST_RULES.noneShare)) * list.length))];
}

export function twistBonus(twist: TwistId | null): number {
  return twist ? TWISTS[twist].bonus : 1;
}

export function starsFor(score: number): 0 | 1 | 2 | 3 {
  const t = STAR_THRESHOLDS;
  return score >= t.three ? 3 : score >= t.two ? 2 : score >= t.one ? 1 : 0;
}

export function rankOf(threes: number): string {
  let name = RANKS[0].name;
  for (const r of RANKS) if (threes >= r.threes) name = r.name;
  return name;
}

/** One more play of a game; a three-star run also counts towards its rank. */
export function recordPlay(mastery: Mastery, game: GameId, stars: number): Mastery {
  const m = mastery[game] ?? { plays: 0, threes: 0 };
  return { ...mastery, [game]: { plays: m.plays + 1, threes: m.threes + (stars === 3 ? 1 : 0) } };
}
