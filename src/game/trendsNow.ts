// ─────────────────────────────────────────────────────────────
// TODAY'S TRENDS (v0.9, ADR-105). There is one trend everybody sees. A
// better Manager hears about one or two more that run on the same days
// (config/economyConfig.ts MANAGER_TRENDS), so there is more to choose
// from, not more to earn: a post rides only the one it fits best.
// The extra ones are worked out from the day the trend started; nothing
// is saved, and looking again never changes them.
// ─────────────────────────────────────────────────────────────

import { TREND_ROTATION } from '../config/contentConfig';
import { findTrend, TRENDS, type TrendDef } from '../data/trends';
import { seededRng } from './rng';
import { trendsSeen } from './staff';
import type { GameState } from './types';

/** The trends the player can ride today, the one everybody sees first. Empty between trends. */
export function activeTrends(state: GameState): TrendDef[] {
  const { tag, dayOfTrend, last, next } = state.trend;
  const main = tag ? findTrend(state.player.niche, tag) : undefined;
  if (!main) return [];
  const list = [main], more = trendsSeen(state) - 1;
  const rng = seededRng((state.player.day - dayOfTrend) * 733 + 19);
  let pool = TRENDS.filter((t) => t.tag !== tag && t.tag !== last && t.tag !== next);
  const w = (t: TrendDef) => (t.weight ?? 1) * (t.niche === state.player.niche || t.niche === state.player.niche2 ? TREND_ROTATION.ownNiche : TREND_ROTATION.otherNiche);
  for (let i = 0; i < more && pool.length; i++) {
    let r = rng() * pool.reduce((a, t) => a + w(t), 0);
    const pick = pool.find((t) => (r -= w(t)) <= 0) ?? pool[pool.length - 1];
    list.push(pick);
    // Another kind of choice each time: a different main style or topic.
    pool = pool.filter((t) => t.tag !== pick.tag && t.main !== pick.main);
  }
  return list;
}
