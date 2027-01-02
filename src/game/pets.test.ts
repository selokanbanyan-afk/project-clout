import { describe, expect, it } from 'vitest';
import { PET_EVENTS, PET_LEVELS, PET_PERK, PET_PLAY, PET_POST } from '../config/petConfig';
import { cardProblems } from '../data/cardCheck';
import { findEvent } from '../data/events';
import { HOMES } from '../data/homes';
import { PET_CARDS, PET_EVERY, PET_STORY } from '../data/petEvents';
import { PETS, PET_TEMPERS, PET_WAYS, type PetTemperId, type PetWay } from '../data/pets';
import { DEFAULT_OPTIONS, startAction } from './commands';
import { bringHome, homePet, namePet, petBlocked, petCare, petCheck, petMorning, petName, petPerk, petPosted, petTime, withPetName } from './pets';
import { assessPost, rollPost } from './performance';
import { vanOwned } from './shopping';
import { specialOutcome } from './specials';
import { deserialize, serialize } from './save';
import { createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const setState = (s: GameState) => updateState(() => s);
const ROOMY = HOMES.find((h) => h.petSlots === 1)!.id;
const pet = (species: string) => ({ species, coat: 'x', accessories: [] });
function game(species: string[] = ['dog'], homeId = ROOMY, bond = 0): GameState {
  const s = createInitialState('new');
  return {
    ...s, tutorial: { ...s.tutorial, step: 'done' }, flow: { phase: 'idle' }, eventQueue: [],
    player: { ...s.player, day: 40, fans: 2_000, money: 500 }, day: { ...s.day, slotIndex: 0, eventsToday: 0 },
    owned: { ...s.owned, homeId, pets: species.map(pet), petCare: Object.fromEntries(species.map((p) => [p, { bond }])) },
  };
}
const seenStory = (s: GameState): GameState => ({ ...s, owned: { ...s.owned, petCare: Object.fromEntries(Object.entries(s.owned.petCare ?? {}).map(([k, c]) => [k, { ...c, told: PET_EVERY }])) }, memory: { ...s.memory, seen: { ...s.memory.seen, ...Object.fromEntries(PET_STORY.map((e) => [e.id, 1])) } } });
const first = (t: PetTemperId) => PETS.find((p) => p.temper === t)!.id;

describe('pets (ADR-122)', () => {
  it('only the first pet lives with you, and only in a home with room', () => {
    expect(homePet(game(['dog', 'cat']))?.species).toBe('dog');
    expect(homePet(bringHome(game(['dog', 'cat']), 'cat'))?.species).toBe('cat');
    expect(homePet(game(['dog'], HOMES[0].id))).toBeUndefined();
    expect(petBlocked(game([]))).toBeTruthy();
  });

  it('an hour together spends one slot, brings friendship and cools Burnout; once a day', () => {
    setState(seenStory(game()));
    startAction('pet-play', 'auto', DEFAULT_OPTIONS);
    const s = getState();
    expect(s.day.slotIndex).toBe(1);
    expect(s.flow.phase === 'result' && s.flow.result.pet).toMatchObject({ species: 'dog', way: 'play', loved: true, from: 0, to: PET_PLAY.bond + PET_PLAY.loved });
    expect(petCare(s, 'dog').knows?.loves).toBe(true);
    setState({ ...s, flow: { phase: 'idle' } });
    startAction('pet-cuddle', 'auto', DEFAULT_OPTIONS);
    expect(getState().day.slotIndex).toBe(1);
  });

  it('every way is loved by someone and never lowers the friendship', () => {
    const loved = new Set(Object.values(PET_TEMPERS).map((t) => t.loves));
    expect(loved.size).toBe(Object.keys(PET_WAYS).length);
    for (const p of PETS) for (const way of Object.keys(PET_WAYS) as PetWay[]) expect(petTime(game([p.id]), way).scene.to).toBeGreaterThan(0);
  });

  it('each personality helps with its own thing only, more with friendship', () => {
    for (const t of Object.keys(PET_TEMPERS) as PetTemperId[]) {
      expect(petPerk(game([first(t)]), t)).toBe(PET_PERK[0]);
      expect(petPerk(game([first(t)], ROOMY, PET_LEVELS[3]), t)).toBe(PET_PERK[3]);
      expect(petPerk(game([first(t)]), t === 'Calm' ? 'Sweet' : 'Calm')).toBe(1);
    }
    const park = { ...DEFAULT_OPTIONS, location: 'park' as const };
    const popular = (s: GameState) => assessPost(s, 'photo', park, { kind: 'auto' }).chances.popular[0];
    expect(popular(game(['dog'])) / popular(game([]))).toBeCloseTo(PET_PERK[0], 5);
    expect(popular(game(['cat']))).toBe(popular(game([])));
  });

  it('at night, a Sneaky pet makes more posts fly, and nothing else about the roll changes', () => {
    const night = (ids: string[]) => { const s = game(ids); return { ...s, day: { ...s.day, slotIndex: 3 } }; };
    const at = (s: GameState, roll: number) => { const r = [0.999, roll]; return rollPost(s, 'photo', DEFAULT_OPTIONS, { kind: 'auto' }, () => r.shift() ?? 0.5).night; };
    expect([at(night([]), 0.47), at(night(['cat']), 0.47), at(night(['cat']), 0.2)]).toEqual(['flop', 'fly', 'flop']);
  });

  it('a photo starring the pet reaches more people, fewer if it comes too soon, and only at home', () => {
    const s = game(), o = { ...DEFAULT_OPTIONS, withPet: true };
    const factor = (g: GameState, opt = o) => assessPost(g, 'photo', opt, { kind: 'auto' }).factors.find((f) => f.id === 'pet')?.value;
    expect(factor(s)).toBe(PET_POST.reach[0]);
    expect(factor(petPosted(s, 'dog'))).toBe(PET_POST.tired);
    expect(factor(s, { ...o, location: 'park' })).toBeUndefined();
    setState(seenStory(s));
    startAction('photo', 'auto', o);
    const post = getState().flaunt.feed.find((p) => p.actionId === 'photo' && p.author === 'player')!;
    expect(post.withPet).toBe('dog');
    expect(post.caption).toContain(petName(s, 'dog'));
    expect(petCare(getState(), 'dog').bond).toBe(PET_POST.bond);
  });

  it('the first night comes in the morning, and one card for each friendship level', () => {
    expect(petMorning(game()).eventQueue.map((q) => q.id)).toEqual(['pet-first']);
    expect(petMorning(game([])).eventQueue).toEqual([]);
    let s = { ...game(['dog'], ROOMY, PET_LEVELS[2]) };
    const got: string[] = [];
    for (let i = 0; i < 4; i++) {
      s = petCheck(s, ['play'], () => 0.99);
      const id = s.eventQueue[0]?.id;
      if (id) { got.push(id); s = { ...s, eventQueue: [], memory: { ...s.memory, seen: { ...s.memory.seen, [id]: s.player.day } } }; }
    }
    expect(got).toEqual(PET_STORY.slice(0, 3).map((e) => e.id));
  });

  it('other cards fit the personality, keep their distance, and need a pet at home', () => {
    const s = seenStory(game(['turtle']));
    for (let i = 0; i < 60; i++) {
      const id = petCheck(s, ['play', 'home'], () => (i ? i / 60 * PET_EVENTS.chance : 0)).eventQueue[0]?.id;
      const only = id && findEvent(id)!.pet!.tempers;
      expect(id).toBeTruthy();
      if (only) expect(only).toContain('Calm');
    }
    expect(petCheck({ ...s, memory: { ...s.memory, seen: { ...s.memory.seen, 'pet-sock': 38 } } }, ['play'], () => 0).eventQueue).toEqual([]);
    expect(petCheck(seenStory(game(['dog'], HOMES[0].id)), ['play'], () => 0).eventQueue).toEqual([]);
  });

  it('the next pet has its own first night, but the big cards come once in a game', () => {
    const s = bringHome(seenStory(game(['dog', 'cat'], ROOMY, PET_LEVELS[3])), 'cat');
    const second = { ...s, owned: { ...s.owned, petCare: { ...s.owned.petCare, cat: { bond: PET_LEVELS[3] } } } };
    const a = petMorning(second);
    expect(a.eventQueue.map((q) => q.id)).toEqual(['pet-first']);
    const b = petCheck({ ...a, eventQueue: [] }, ['play'], () => 0.99);
    expect(b.eventQueue.map((q) => q.id)).toEqual(['pet-trick']);
    expect(petCheck({ ...b, eventQueue: [] }, ['play'], () => 0.99).eventQueue).toEqual([]);
  });

  it('changing the pet gives no second turn, and a photo of any pet tires the next one', () => {
    const s = petPosted(petTime(game(['dog', 'cat']), 'play').state, 'dog');
    const other = bringHome(s, 'cat');
    expect(petBlocked(other)).toContain(petName(s, 'dog'));
    expect(assessPost(other, 'photo', { ...DEFAULT_OPTIONS, withPet: true }, { kind: 'auto' }).factors.find((f) => f.id === 'pet')?.value).toBe(PET_POST.tired);
  });

  it('a pet given away can be found again, and two runaways are found one after the other', () => {
    const s = game(['dog']);
    const skins = { dog: ['a', 'b'] };
    expect(vanOwned({ ...s, owned: { ...s.owned, petSkins: skins } }).pets).toHaveLength(2);
    expect(vanOwned({ ...s, owned: { ...s.owned, pets: [], petSkins: skins } }).pets).toHaveLength(0);
    const lost = { ...s, specials: [], owned: { ...s.owned, pets: [], lostPet: pet('dog'), alsoLost: [pet('cat')] } };
    const one = specialOutcome(lost, 'find-pet', 1, DEFAULT_OPTIONS)!.state;
    expect([one.owned.pets.map((p) => p.species), one.owned.lostPet?.species, one.specials]).toEqual([['dog'], 'cat', ['find-pet']]);
    const two = specialOutcome({ ...one, specials: [] }, 'find-pet', 1, DEFAULT_OPTIONS)!.state;
    expect([two.owned.pets.map((p) => p.species), two.owned.lostPet, two.specials]).toEqual([['dog', 'cat'], undefined, []]);
  });

  it('every personality has cards for time together', () => {
    for (const t of Object.keys(PET_TEMPERS) as PetTemperId[]) {
      expect(PET_CARDS.filter((e) => e.pet!.when.includes('play') && (!e.pet!.tempers || e.pet!.tempers.includes(t))).length, t).toBeGreaterThan(2);
    }
  });

  it('the cards follow the rules for cards', () => {
    expect(PET_CARDS.flatMap((e) => cardProblems(e)).filter((p) => !p.includes('may have no pet'))).toEqual([]);
  });

  it('a name is short, can\'t break a text, and is saved', () => {
    const s = namePet(game(), 'dog', '  {pet}  Mochi the very long one ');
    expect(petName(s, 'dog')).toBe('pet Mochi th');
    expect(withPetName(namePet(s, 'dog', 'Mochi'), 'Hi {pet}')).toBe('Hi Mochi');
    expect(petName(namePet(s, 'dog', ' '), 'dog')).toBe(petName(game(), 'dog'));
    const back = deserialize(serialize(namePet(s, 'dog', 'Mochi')))!;
    expect(petName(back, 'dog')).toBe('Mochi');
  });
});
