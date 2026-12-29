// ─────────────────────────────────────────────────────────────
// TOWN FINDS (ADR-104): what is waiting in town today, and picking it
// up. The day decides it (seeded, no saved list): only the day of the
// last one taken is kept. Texts: data/townFinds.ts.
// ─────────────────────────────────────────────────────────────

import { TOWN_FINDS } from '../config/economyConfig';
import { TOWN_FINDS_LIST, type TownFind } from '../data/townFinds';
import { tx } from '../text/language';
import { closedBy } from './features';
import { applyChange } from './helpers';
import { rollFor } from './network';
import { giveReward } from './progress';
import { getHeat, getTier } from './selectors';
import { vanOpen } from './shopping';
import { updateState } from './store';
import type { GameState } from './types';

/** Today's find, if there is one and it hasn't been picked up. */
export function townFind(state: GameState): TownFind | undefined {
  const day = state.player.day;
  if (day < TOWN_FINDS.fromDay || state.progress.townFind === day || rollFor(day, 'town', 71) >= TOWN_FINDS.chance) return undefined;
  // ADR-106: only in shops that are open.
  const list = TOWN_FINDS_LIST.filter((f) => !closedBy(state, { id: 'map', store: f.at }));
  return list[Math.floor(rollFor(day, 'town-what', 72) * list.length)];
}

/** Whether it can be picked up now (the van's needs the Night). */
export const findReady = (state: GameState, find: TownFind): boolean => find.at !== 'van' || vanOpen(state);

/** The player opened a shop: if today's find is there, it is theirs. */
export function pickUpFind(store: string): void {
  updateState((state) => {
    const find = townFind(state);
    if (!find || find.at !== store || !findReady(state, find)) return state;
    let next: GameState = { ...state, progress: { ...state.progress, townFind: state.player.day } };
    let text = '';
    // Someone who is already calm gets tokens instead: a visit always gives something.
    const gives = find.gives === 'calm' && getHeat(state.player) === 0 ? 'tokens' : find.gives;
    if (gives === 'calm') {
      next = { ...next, player: applyChange(next.player, { heat: -TOWN_FINDS.calm }) };
      text = tx('Heat went down', 'Heat turun');
    } else if (gives === 'box') {
      next = { ...next, van: { ...next.van, boxes: { ...next.van.boxes, trunk: (next.van.boxes.trunk ?? 0) + 1 } } };
      text = tx('+1 box', '+1 kotak');
    } else {
      const paid = giveReward(next, gives === 'cash' ? { money: TOWN_FINDS.cash[getTier(state.player)] } : gives === 'tokens' ? { tokens: TOWN_FINDS.tokens } : { fans: 1 });
      next = paid.state;
      text = paid.text;
    }
    return { ...next, toast: `${find.got} ${text}` };
  });
}
