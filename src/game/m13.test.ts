// v0.8 (M13 follow-up): the town map reads the game's calendar; Home customisation follows SD 7.3.
import { describe, expect, it } from 'vitest';
import { ENGINE_DECO } from '../data/homeSlots';
import { HOMES, HOME_CUSTOMISE, canCustomise } from '../data/homes';
import { SCHEDULE } from '../data/events';
import { calendar } from './selectors';
import { createInitialState } from './store';
import { homeLookOf, moveHomeState, setHomeLookState } from './home';
import { deserialize } from './save';
import { HOLIDAYS, calendarFromDay, lookForCalendar } from '../panels/Map/town-map/town-map';

describe('v0.8 · the town map', () => {
  it('reads the same calendar as the game, and its holidays sit on the game\'s scheduled days', () => {
    for (let day = 1; day <= 112; day++) {
      const c = calendar(day), t = calendarFromDay(day);
      expect([t.season, t.day], String(day)).toEqual([c.season.toLowerCase(), c.dayOfSeason]);
    }
    const look = (season: string, day: number) => lookForCalendar({ season: season.toLowerCase() as 'spring', day }).event;
    for (const s of SCHEDULE) {
      const want = { 'new-year': 'newyear', 'new-years-eve': 'newyear', valentines: 'valentine', halloween: 'halloween', 'gift-season': 'christmas' }[s.id];
      if (want) expect(look(s.season, s.day), s.id).toBe(want);
    }
    expect(look('Autumn', 24)).toBe('none');
    expect(look('Winter', 1)).toBe('none');
    expect(HOLIDAYS.length).toBeGreaterThan(0);
  });
});

describe('v0.8 · Home customisation (SD 7.3)', () => {
  it('unlocks one part per tier, as SD 7.3 and the engine say', () => {
    for (const c of HOME_CUSTOMISE) expect(c.fromTier, c.key).toBe(ENGINE_DECO.unlock[c.key] + 1);
    expect(HOMES.map((h) => HOME_CUSTOMISE.filter((c) => canCustomise(h, c.key)).length)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it('a home keeps its own look; locked parts are refused; a new home starts as built; save v13', () => {
    let s = createInitialState('demo');
    expect(setHomeLookState(s, { wall: 32 })).toBe(s); // the Bedroom corner has nothing to change
    s = { ...s, owned: { ...s.owned, homeId: 'small-apartment' } };
    s = setHomeLookState(s, { wall: 32, floor: 25, lay: 'checker' });
    expect(homeLookOf(s)).toEqual({ wall: 32, floor: 25, lay: 'checker' });
    expect(setHomeLookState(s, { view: 'river' })).toBe(s); // window views come with the City apartment
    s = setHomeLookState(s, { wall: null });
    expect(homeLookOf(s)).toEqual({ floor: 25, lay: 'checker' });
    const moved = moveHomeState({ ...s, player: { ...s.player, money: 100_000 } }, 'city-apartment');
    expect(homeLookOf(moved)).toEqual({});
    const old = createInitialState('demo');
    const { homeLook: _gone, ...owned } = old.owned;
    const v12 = JSON.stringify({ v: 12, savedAt: '', state: { ...old, owned } });
    expect(deserialize(v12)!.owned.homeLook).toEqual({});
  });
});

describe('Dec 18 · the Room above a bakery is the first home', () => {
  it("starts in Brian's spare room, drawn with the Rented room's drawing; tier 2 uses the attic; save v14 swaps the two homes", async () => {
    const { HOMES: homes, findHome: find, homeDrawing } = await import('../data/homes');
    expect(homes[0].id).toBe('bakery-room');
    expect(createInitialState('new').owned.homeId).toBe('bakery-room');
    expect(find('bedroom-corner').tier).toBe(2);
    expect([homeDrawing(1), homeDrawing(2), homeDrawing(3)]).toEqual([1, 0, 2]);
    expect(homes[0].slots.map((s) => s.id)).toEqual(['bed', 'niche1']);
    const old = createInitialState('demo');
    const v13 = (homeId: string) => JSON.stringify({ v: 13, savedAt: '', state: { ...old, owned: { ...old.owned, homeId, homeLook: { [homeId]: { wall: 32 } } } } });
    const a = deserialize(v13('bedroom-corner'))!;
    expect([a.owned.homeId, a.owned.homeLook]).toEqual(['bakery-room', { 'bakery-room': { wall: 32 } }]);
    expect(a.owned.placed).toEqual({ bed: 'single-bed', niche1: 'full-length-mirror' });
    expect(deserialize(v13('bakery-room'))!.owned.homeId).toBe('bedroom-corner');
  });
});
