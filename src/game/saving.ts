// ─────────────────────────────────────────────────────────────
// SAVING UP FOR (v0.9, ADR-103): the two big things money is for, always
// in sight: the next home and the next piece of equipment. Worked out
// from what the player owns, so nothing is kept in the save.
//
//   savingFor(state)   home and equipment: what it costs, where to buy it
//
// Pure: state in, plain data out. Shown in Goals and in the Studio's cards.
// ─────────────────────────────────────────────────────────────

import { EQUIPMENT_LINES } from '../data/equipment';
import { GOALS, type Goal, type GoalPlace } from '../data/goals';
import { LISTINGS, findHome } from '../data/homes';
import { closedBy } from './features';
import { moveCost } from './home';
import { storePrice } from './shopping';
import type { GameState } from './types';

export type Saving = { kind: 'home' | 'equipment'; name: string; helps?: string; price: number; have: number; ready: boolean; goesTo: GoalPlace; /** The goal it also reaches. */ goal?: Goal };

export function savingFor(state: GameState): Saving[] {
  const have = Math.max(0, state.player.money);
  const out: Saving[] = [];
  // ADR-106: nothing to save for in a shop that isn't open yet.
  const add = (s: Omit<Saving, 'have' | 'ready'>) => !closedBy(state, s.goesTo) && out.push({ ...s, have: Math.min(have, s.price), ready: have >= s.price });

  // The cheapest home of the next size up.
  const tier = findHome(state.owned.homeId).tier;
  const home = LISTINGS.filter((h) => h.tier === tier + 1).sort((a, b) => a.price - b.price)[0];
  if (home) add({ kind: 'home', name: home.name, price: moveCost(state, home.id), goesTo: { id: 'map', store: 'realestate' }, goal: GOALS.find((g) => g.saving && !state.progress.goalsDone[g.id]) });

  // The cheapest next step of the four lines.
  const step = EQUIPMENT_LINES
    .flatMap((l) => { const next = l.tiers[state.owned.equipment[l.id] + 1]; return next ? [{ name: next.name, helps: l.name, price: storePrice(state, 'equipment', next.price) }] : []; })
    .sort((a, b) => a.price - b.price)[0];
  if (step) add({ kind: 'equipment', ...step, goesTo: { id: 'map', store: 'equipment' } });
  return out;
}
