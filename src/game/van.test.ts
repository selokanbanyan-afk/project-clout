import { describe, expect, it } from 'vitest';
import { serialize, deserialize, SAVE_VERSION } from './save';
import { buyBox, grantFind, openBox, openFindState, swapForFind, togglePetAccessory, vanOwned, wearPetSkin } from './shopping';
import { createInitialState, getState, updateState } from './store';
const setState = (s: GameState) => updateState(() => s);
import { VAN_POOL } from '../data/vanPool.js';
import { BOX_TIERS } from '../data/van';
import { firstSkin, poolItem, poolPet } from '../data/vanItems';
import { seededRng } from './rng';
import type { GameState } from './types';

// At night: the van only sells then (Dec 20).
const base = (): GameState => { const s = createInitialState('demo'); return { ...s, day: { ...s.day, slotIndex: 3 }, player: { ...s.player, money: 1_000_000 } }; };
const find = (id: string, extra: Partial<Parameters<typeof grantFind>[1]> = {}) => ({ item: poolItem(id)!, rarity: poolItem(id)!.rarity, pet: null, duplicate: false, newSkin: false, tokens: 0, counter: { sinceEpic: 0, sinceLegendary: 0 }, ...extra });

describe('v0.8 · the Yin and Yang Van (shops package)', () => {
  it('has the seven boxes of the game, with the odds of the README', () => {
    expect(VAN_POOL.boxes.map((b) => b.id)).toEqual(BOX_TIERS.map((t) => t.id));
    const odds = Object.fromEntries(VAN_POOL.boxes.map((b) => [b.id, [b.odds.Common, b.odds.Rare, b.odds.Epic, b.odds.Legendary]]));
    expect(odds).toEqual({ glovebox: [100, 0, 0, 0], backseat: [75, 25, 0, 0], trunk: [62, 30, 8, 0], 'roof-rack': [0, 84.7, 15, 0.3], 'secret-compartment': [0, 0, 99.4, 0.6], 'velvet-case': [0, 0, 99, 1], 'under-the-tarp': [0, 0, 98.5, 1.5] });
  });

  it('every find becomes yours where it belongs: clothes, furniture, accessories, pets', () => {
    let s = base();
    const wear = VAN_POOL.items.find((i) => i.group === 'wear')!, furn = VAN_POOL.items.find((i) => i.group === 'furn')!, acc = VAN_POOL.items.find((i) => i.group === 'acc')!, pet = VAN_POOL.items.find((i) => i.group === 'pet')!;
    s = grantFind(s, find(wear.id), 'Glovebox');
    s = grantFind(s, find(furn.id), 'Glovebox');
    s = grantFind(s, find(acc.id), 'Glovebox');
    s = grantFind(s, find(pet.id, { pet: { species: pet.species!, coat: pet.skins![1].id, accessories: [] } }), 'Glovebox');
    expect(s.wardrobe.owned).toContain(wear.id);
    expect(s.owned.storage).toContain(furn.id);
    expect(s.owned.petAccessories).toEqual([acc.accessory]);
    expect(s.owned.pets).toEqual([{ species: pet.species, coat: pet.skins![1].id, accessories: [] }]);
    expect(s.van.collection.map((c) => c.id)).toEqual([wear.id, furn.id, acc.id, pet.id]);
  });

  it('a pet you have again unlocks a skin you don\'t have, not a second pet; tokens only once every skin is found', () => {
    const cat = poolPet('cat')!;
    let s = grantFind(base(), find(cat.id, { pet: { species: 'cat', coat: cat.skins![0].id, accessories: [] } }), 'Glovebox');
    for (let i = 0; i < 40; i++) s = openFindState(s, 'glovebox', seededRng(100 + i));
    expect(s.owned.pets.filter((p) => p.species === 'cat')).toHaveLength(1);
    const owned = vanOwned(s).pets.filter((p) => p.species === 'cat');
    expect(new Set(owned.map((p) => p.coat + (p.shiny ?? ''))).size).toBe(owned.length);
  });

  it('guarantees an Epic or better within 30 boxes of the Trunk', () => {
    let s = base();
    let epic = false;
    for (let i = 0; i < 30 && !epic; i++) { s = openFindState(s, 'trunk', () => 0.0001); epic = ['Epic', 'Legendary'].includes(s.van.lastPull!.rarity); }
    expect(epic).toBe(true);
  });

  it('buys a box into storage and opens it there; swaps tokens in the Collection; dresses a pet', () => {
    setState(base());
    buyBox('glovebox');
    expect(getState().van.boxes.glovebox).toBe(1);
    expect(getState().van.lastPull).toBeNull();
    openBox('glovebox');
    expect(getState().van.boxes.glovebox).toBe(0);
    expect(getState().van.lastPull).not.toBeNull();
    expect(getState().van.collection.length).toBe(1);
    setState({ ...getState(), van: { ...getState().van, tokens: 2000 } });
    const pet = poolPet('cat')!;
    swapForFind(pet.id);
    expect(getState().owned.pets.some((p) => p.species === 'cat')).toBe(true);
    const skin = getState().owned.petSkins.cat[0];
    setState({ ...getState(), owned: { ...getState().owned, petSkins: { cat: [skin, 'calico'] }, petAccessories: ['crown', 'bow', 'scarf'] } });
    wearPetSkin('cat', 'calico');
    expect(getState().owned.pets.find((p) => p.species === 'cat')!.coat).toBe('calico');
    togglePetAccessory('cat', 'crown'); togglePetAccessory('cat', 'bow'); togglePetAccessory('cat', 'scarf');
    expect(getState().owned.pets.find((p) => p.species === 'cat')!.accessories.map((a) => a.id)).toEqual(['crown', 'bow']);
  });

  it('is shut in the Morning, Afternoon and Evening: no boxes, specials or swaps, but kept boxes still open', () => {
    for (const slotIndex of [0, 1, 2]) {
      setState({ ...base(), day: { ...base().day, slotIndex }, van: { ...base().van, tokens: 2000, boxes: { glovebox: 1 } } });
      const before = getState();
      buyBox('glovebox'); swapForFind(poolPet('cat')!.id);
      expect(getState().van.collection).toEqual(before.van.collection);
      expect(getState().player.money).toBe(before.player.money);
      expect(getState().van.tokens).toBe(2000);
      openBox('glovebox');
      expect(getState().van.collection.length).toBe(before.van.collection.length + 1);
    }
  });

  it('an old save loads with its pets (first skin), tokens, counters and finds (save v16)', () => {
    const s = base();
    const old = { ...s, owned: { ...s.owned, pets: ['dog'] as unknown as GameState['owned']['pets'], petSkins: undefined, petAccessories: undefined }, van: { ...s.van, tokens: 37, counters: { trunk: { sinceEpic: 12, sinceLegendary: 40 } }, collection: [{ name: 'Fuzzy-dice lamp', rarity: 'Common' as const, tier: 'Glovebox' }, { name: 'Capybara', rarity: 'Epic' as const, tier: 'Glovebox' }] } };
    const back = deserialize(JSON.stringify({ v: 15, savedAt: '', state: old }))!;
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(16); // v17: Team roster
    expect(back.owned.pets).toEqual([{ species: 'dog', coat: firstSkin('dog'), accessories: [] }, { species: 'capybara', coat: firstSkin('capybara'), accessories: [] }]);
    expect(back.van.tokens).toBe(37);
    expect(back.van.counters.trunk).toEqual({ sinceEpic: 12, sinceLegendary: 40 });
    expect(back.van.collection.map((c) => c.id)).toEqual(['van-fuzzy-dice-lamp', poolPet('capybara')!.id]);
    expect(deserialize(serialize(back))!.owned.pets).toEqual(back.owned.pets);
  });
});
