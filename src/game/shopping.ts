// ─────────────────────────────────────────────────────────────
// SHOPPING COMMANDS: the four stores reached from the Map
// (SD chapter 6). Purchases go where they belong (SD 6.2):
//   clothing → the wardrobe (wear it in Style)
//   furniture → Home's storage (place it from Home)
//   equipment → the filming spot
//   box pulls → the collection log
// Prices are placeholders; buying never uses a time slot (OPEN).
// ─────────────────────────────────────────────────────────────

import { findClothing, fitsBody } from '../data/clothing';
import { equipmentTier, type EquipmentLineId } from '../data/equipment';
import { findFurniture } from '../data/furniture';
import { GUARANTEE, ODDS, TOKENS_PER_DUPLICATE, VAN_SPECIALS, findBoxTier, pullName, type Rarity } from '../data/van';
import { MEGA_SALE } from '../config/economyConfig';
import { findHome } from '../data/homes';
import { STUDIO_SET_MIN_HOME_TIER, findStudioSet } from '../data/studioSets';
import { calendar } from './selectors';
import { updateState } from './store';
import { vanThing } from '../data/vanItems';
import { bumpStat } from './progress';
import type { GameState, Van } from './types';

/** Milestone 7: is today Mega Sale Day (Winter 7)? */
export function isMegaSale(state: GameState): boolean {
  const c = calendar(state.player.day);
  return c.season === MEGA_SALE.season && c.dayOfSeason === MEGA_SALE.dayOfSeason;
}

/** What a store item costs today: Mega Sale takes 30% off clothing, furniture and equipment (incl. Studio sets). */
export function storePrice(state: GameState, store: StoreKind, price: number): number {
  return isMegaSale(state) && (MEGA_SALE.stores as readonly string[]).includes(store) ? Math.round(price * (1 - MEGA_SALE.discount)) : price;
}

export type StoreKind = 'clothing' | 'furniture' | 'equipment' | 'van';

function pay(state: GameState, price: number): GameState | null {
  if (state.player.money < price) return null;
  return { ...state, player: { ...state.player, money: state.player.money - price } };
}

function withToast(state: GameState, toast: string): GameState {
  return { ...state, toast };
}

export function buyClothing(id: string): void {
  updateState((state) => {
    const item = findClothing(id);
    if (!item || state.wardrobe.owned.includes(id)) return state;
    if (!fitsBody(item, state.look.body)) return withToast(state, `${item.name} isn't made for your body.`);
    const paid = pay(state, storePrice(state, 'clothing', item.price));
    if (!paid) return withToast(state, 'Not enough money.');
    return withToast(bumpStat({ ...paid, wardrobe: { ...paid.wardrobe, owned: [...paid.wardrobe.owned, id] } }, 'clothes'), `${item.name} is in your wardrobe. Click your character to wear it.`);
  });
}

export function buyFurniture(id: string): void {
  updateState((state) => {
    const item = findFurniture(id);
    if (!item) return state;
    const paid = pay(state, storePrice(state, 'furniture', item.price));
    if (!paid) return withToast(state, 'Not enough money.');
    return withToast({ ...paid, owned: { ...paid.owned, storage: [...paid.owned.storage, id] } }, `${item.name} is in storage. Click a slot in the Studio to place it.`);
  });
}

export function buyEquipment(line: EquipmentLineId): void {
  updateState((state) => {
    const current = state.owned.equipment[line];
    const next = equipmentTier(line, current + 1);
    if (!next) return state;
    const paid = pay(state, storePrice(state, 'equipment', next.price));
    if (!paid) return withToast(state, 'Not enough money.');
    return withToast(bumpStat({ ...paid, owned: { ...paid.owned, equipment: { ...paid.owned.equipment, [line]: current + 1 } } }, 'gear'), 'New gear is at the filming spot.');
  });
}

/** Buy a Studio set (Milestone 7). It can be bought in any home; it goes up only from the City apartment. */
export function buyStudioSetState(state: GameState, id: string): GameState {
  const set = findStudioSet(id);
  if (!set || (state.owned.sets ?? []).includes(id)) return state;
  const paid = pay(state, storePrice(state, 'equipment', set.price));
  if (!paid) return withToast(state, 'Not enough money.');
  const sets = [...(paid.owned.sets ?? []), id];
  const roomy = findHome(paid.owned.homeId).tier >= STUDIO_SET_MIN_HOME_TIER;
  const owned = { ...paid.owned, sets, setUp: roomy && !paid.owned.setUp ? id : paid.owned.setUp ?? null };
  return withToast({ ...paid, owned }, roomy ? `${set.name} bought. Put it up or swap it at the Equipment store.` : `${set.name} bought. It goes up once you live somewhere with room for a set.`);
}

export function buyStudioSet(id: string): void {
  updateState((state) => buyStudioSetState(state, id));
}

export function buyBox(tierId: string): void {
  updateState((state) => {
    const tier = findBoxTier(tierId);
    const paid = pay(state, tier.price);
    if (!paid) return withToast(state, 'Not enough money.');
    const boxes = { ...paid.van.boxes, [tierId]: (paid.van.boxes[tierId] ?? 0) + 1 };
    return withToast({ ...paid, van: { ...paid.van, boxes } }, `A ${tier.name} box. Open it here, or film it as Unboxing content.`);
  });
}

/** Van Specials (Milestone 7): a real item. Clothing goes to the wardrobe (once), furniture to storage. */
export function buyVanSpecialState(state: GameState, id: string): GameState {
  const special = VAN_SPECIALS.find((s) => s.id === id);
  if (!special) return state;
  if (special.gives === 'clothing' && state.wardrobe.owned.includes(id)) return withToast(state, `You already own the ${special.name.toLowerCase()}.`);
  const paid = pay(state, special.price);
  if (!paid) return withToast(state, 'Not enough money.');
  if (special.gives === 'clothing') return withToast({ ...paid, wardrobe: { ...paid.wardrobe, owned: [...paid.wardrobe.owned, id] } }, `${special.name} is in your wardrobe. Yang purrs. Yin says nothing.`);
  return withToast({ ...paid, owned: { ...paid.owned, storage: [...paid.owned.storage, id] } }, `${special.name} is in storage. Yang purrs. Yin says nothing.`);
}

export function buyVanSpecial(id: string): void {
  updateState((state) => buyVanSpecialState(state, id));
}

/** Roll a pull from a tier: equal odds in every tier, with bad-luck protection (SD 6.10, 6.13). */
/**
 * A new pull becomes a real item (v0.5): clothing to the wardrobe,
 * furniture to Home's storage. Pets stay in the collection for now;
 * duplicates are tokens (already paid in rollPull).
 */
export function grantPull(state: GameState, pull: NonNullable<Van['lastPull']>): GameState {
  if (pull.duplicate) return state;
  const thing = vanThing(pull.name);
  if (thing?.kind === 'clothing' && !state.wardrobe.owned.includes(thing.id)) return { ...state, wardrobe: { ...state.wardrobe, owned: [...state.wardrobe.owned, thing.id] } };
  if (thing?.kind === 'furniture') return { ...state, owned: { ...state.owned, storage: [...state.owned.storage, thing.id] } };
  return state;
}

export function rollPull(van: Van, tierId: string): { van: Van; pull: NonNullable<Van['lastPull']> } {
  const tier = findBoxTier(tierId);
  const counter = van.counters[tierId] ?? { sinceEpic: 0, sinceLegendary: 0 };

  let rarity: Rarity;
  if (counter.sinceLegendary + 1 >= GUARANTEE.legendaryWithin) rarity = 'Legendary';
  else if (counter.sinceEpic + 1 >= GUARANTEE.epicWithin) rarity = 'Epic';
  else {
    const r = Math.random();
    let acc = 0;
    rarity = 'Common';
    for (const o of ODDS) {
      acc += o.chance;
      if (r < acc) { rarity = o.rarity; break; }
    }
  }

  const name = pullName(tier, rarity);
  const duplicate = van.collection.some((c) => c.name === name);
  const tokens = duplicate ? TOKENS_PER_DUPLICATE[rarity] * tier.index : 0;
  const isEpicPlus = rarity === 'Epic' || rarity === 'Legendary';
  const pull = { name, rarity, tier: tier.name, duplicate, tokens };

  return {
    pull,
    van: {
      ...van,
      tokens: van.tokens + tokens,
      collection: duplicate ? van.collection : [...van.collection, { name, rarity, tier: tier.name }],
      counters: {
        ...van.counters,
        [tierId]: {
          sinceEpic: isEpicPlus ? 0 : counter.sinceEpic + 1,
          sinceLegendary: rarity === 'Legendary' ? 0 : counter.sinceLegendary + 1,
        },
      },
      lastPull: pull,
    },
  };
}

/** Open a box privately: no slot (SD 6.9). */
export function openBox(tierId: string): void {
  updateState((state) => {
    if (!state.van.boxes[tierId]) return state;
    const boxes = { ...state.van.boxes, [tierId]: state.van.boxes[tierId] - 1 };
    const { van, pull } = rollPull({ ...state.van, boxes }, tierId);
    return grantPull({ ...state, van }, pull);
  });
}

/** Set a box aside to film as Unboxing content (one slot, in the Action tab). */
export function filmBox(tierId: string): void {
  updateState((state) => {
    if (!state.van.boxes[tierId] || state.van.toFilm) return state;
    const boxes = { ...state.van.boxes, [tierId]: state.van.boxes[tierId] - 1 };
    return withToast({ ...state, van: { ...state.van, boxes, toFilm: tierId } }, 'Ready to film: Action → Content → Unboxing.');
  });
}

export function clearLastPull(): void {
  updateState((state) => ({ ...state, van: { ...state.van, lastPull: null } }));
}

export function clearToast(): void {
  updateState((state) => (state.toast ? { ...state, toast: null } : state));
}
