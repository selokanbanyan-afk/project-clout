// ─────────────────────────────────────────────────────────────
// PETS (ADR-122). The first pet at home is the one that matters: it
// helps with one thing, stars in photos and brings its own cards. The
// others wait, and can take its place at any time.
//
//   homePet        the pet that lives with you (none in a home without room)
//   petPerk        how much likelier its personality makes something
//   petBlocked     why you can't spend time with it now
//   petTime        what an hour together does (commands.resolveAction)
//   petPhoto       what a photo of it does to the post's reach
//   petCheck       its cards, after time together or a post from home
// Numbers: config/petConfig.ts. Words: data/pets.ts, data/petEvents.ts.
// ─────────────────────────────────────────────────────────────

import { PET_ACCOUNT, PET_EVENTS, PET_LEVELS, PET_NAME_MAX, PET_PERK, PET_PLAY, PET_POST } from '../config/petConfig';
import { MAX_EVENTS_PER_DAY } from '../config/gameConfig';
import { EVENTS, type GameEvent } from '../data/events';
import { findHome } from '../data/homes';
import { findLocation, type LocationId } from '../data/locations';
import { PET_EVERY, PET_STORY } from '../data/petEvents';
import { PET_TEMPERS, findPet, type PetTemperId, type PetWay } from '../data/pets';
import { tx } from '../text/language';
import { NIGHT_INDEX, getFollowers } from './selectors';
import { queueEvent } from './helpers';
import type { Rng } from './rng';
import type { ActionResult, GameState, OwnedPet, PetCare } from './types';

export const petCare = (state: GameState, species: string): PetCare => state.owned.petCare?.[species] ?? { bond: 0 };
export const petName = (state: GameState, species: string): string => petCare(state, species).name || (findPet(species)?.name ?? species);

export function homePet(state: GameState): OwnedPet | undefined {
  return findHome(state.owned.homeId).petSlots > 0 ? state.owned.pets[0] : undefined;
}

/** 0 New, 1 Friendly, 2 Close, 3 Best friends. */
export const petLevel = (points: number): number => PET_LEVELS.filter((n) => points >= n).length - 1;

/** The {pet} in a text. */
export const withPetName = (state: GameState, text: string): string =>
  text.includes('{pet}') ? text.replace(/\{pet\}/g, () => { const p = homePet(state) ?? state.owned.pets[0]; return p ? petName(state, p.species) : tx('your pet', 'peliharaanmu'); }) : text;

/** 1 = no help. Only for the personality that helps with this. */
export function petPerk(state: GameState, temper: PetTemperId): number {
  const pet = homePet(state);
  return pet && findPet(pet.species)?.temper === temper ? PET_PERK[petLevel(petCare(state, pet.species).bond)] : 1;
}

/** The same for a post going Popular: by its place, its tone or its kind. */
export const petPostPerk = (state: GameState, content: { id: string; views?: unknown }, o: { location: string; tone: string }): number =>
  (findLocation(o.location as LocationId).group === 'outdoors' ? petPerk(state, 'Playful') : 1) * (o.tone === 'wholesome' ? petPerk(state, 'Sweet') : 1) * (content.views || content.id === 'livestream' ? petPerk(state, 'Loud') : 1);

function careFor(state: GameState, species: string, change: Partial<PetCare>, bond = 0): GameState {
  const was = petCare(state, species);
  return { ...state, owned: { ...state.owned, petCare: { ...state.owned.petCare, [species]: { ...was, ...change, bond: was.bond + Math.max(0, bond) } } } };
}

/** An empty name gives back the animal's own. */
export const namePet = (state: GameState, species: string, name: string): GameState => careFor(state, species, { name: name.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, PET_NAME_MAX) || undefined });

/** This one lives with you now; the last one without a place goes to daycare. */
export function bringHome(state: GameState, species: string): GameState {
  const pet = state.owned.pets.find((p) => p.species === species);
  return pet ? { ...state, owned: { ...state.owned, pets: [pet, ...state.owned.pets.filter((p) => p !== pet)] } } : state;
}

/** Its own account on Flaunt: after the last friendship card said yes, for every pet that is a best friend. */
export function petAccount(state: GameState, species: string): { handle: string; followers: number } | undefined {
  const { bond } = petCare(state, species);
  if (!state.flags.includes('pet:account') || petLevel(bond) < PET_LEVELS.length - 1) return undefined;
  const name = petName(state, species).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '') || species;
  return { handle: `@${name}.daily`, followers: Math.round(getFollowers(state.player) * Math.min(PET_ACCOUNT.max, bond * PET_ACCOUNT.perPoint)) };
}

// ── Time together ──

export function petBlocked(state: GameState): string | null {
  const pet = homePet(state);
  if (!pet) return state.owned.pets.length ? tx('Needs a home with room for a pet', 'Butuh rumah yang punya tempat untuk peliharaan') : tx('Needs a pet', 'Butuh peliharaan');
  // Once a day for all of them together: changing the pet doesn't give another turn.
  const today = Object.entries(state.owned.petCare ?? {}).find(([, c]) => c.played === state.player.day)?.[0];
  return today ? tx(`${petName(state, today)} is tired today`, `${petName(state, today)} capek hari ini`) : null;
}

export function petTime(state: GameState, way: PetWay): { state: GameState; change: { heat: number; trouble: 'Burnout' }; scene: NonNullable<ActionResult['pet']> } {
  const { species } = homePet(state)!;
  const temper = PET_TEMPERS[findPet(species)!.temper], care = petCare(state, species);
  const loved = temper.loves === way, hated = temper.hates === way;
  const next = careFor(state, species, { played: state.player.day, knows: { ...care.knows, ...(loved ? { loves: true } : {}), ...(hated ? { hates: true } : {}) } }, PET_PLAY.bond + (loved ? PET_PLAY.loved : hated ? PET_PLAY.hated : 0));
  return { state: next, change: { heat: PET_PLAY.heat, trouble: 'Burnout' }, scene: { species, way, loved, hated, from: care.bond, to: petCare(next, species).bond } };
}

// ── Photos ──

/** Can this post star the pet? Photos at home only: that is where it is drawn. */
export const canStar = (state: GameState, contentId: string): boolean => contentId === 'photo' && Boolean(homePet(state));
/** The pet in this post, if it stars one. */
export const starOf = (state: GameState, contentId: string, o: { withPet?: boolean; location: string }): OwnedPet | undefined => (o.withPet && o.location === 'home' && canStar(state, contentId) ? homePet(state) : undefined);

/** People saw a photo of any of your pets in the last days: one more reaches fewer. */
export const starTired = (state: GameState): boolean => Object.values(state.owned.petCare ?? {}).some((c) => c.posted !== undefined && state.player.day - c.posted < PET_POST.restDays);

export function petPhotoReach(state: GameState, species: string): number {
  if (starTired(state)) return PET_POST.tired;
  return PET_POST.reach[petLevel(petCare(state, species).bond)] + PET_POST.rare[findPet(species)?.tier ?? 'common'] + (petAccount(state, species) ? PET_POST.account : 0);
}

export const petPosted = (state: GameState, species: string): GameState => careFor(state, species, { posted: state.player.day }, starTired(state) ? 0 : PET_POST.bond);

// ── Cards ──

const seen = (state: GameState, id: string) => state.memory.seen[id];
const waiting = (state: GameState, id: string) => seen(state, id) === undefined && !state.eventQueue.some((q) => q.id === id);

/** The next one-time card that is due: the first night, then one for each friendship level. */
export function petStoryDue(state: GameState): GameEvent | undefined {
  const pet = homePet(state);
  if (!pet) return undefined;
  const { bond, told = [] } = petCare(state, pet.species);
  return PET_STORY.slice(0, petLevel(bond) + 1).find((e) => (PET_EVERY.includes(e.id) ? !told.includes(e.id) : waiting(state, e.id)));
}

function tell(state: GameState, e: GameEvent): GameState {
  const { species } = homePet(state)!;
  return queueEvent(careFor(state, species, { told: [...(petCare(state, species).told ?? []), e.id] }), e.id);
}

/** Morning: a new pet's first night. */
export const petMorning = (state: GameState): GameState => {
  const due = petStoryDue(state);
  return due && due.id === PET_STORY[0].id && !state.eventQueue.length ? tell(state, due) : state;
};

/** One of the pet's cards, if it is time for one. */
export function petCheck(state: GameState, when: NonNullable<GameEvent['pet']>['when'], rng: Rng): GameState {
  const pet = homePet(state), { day } = state.player;
  if (!pet || !when.length || state.eventQueue.length || state.day.eventsToday >= MAX_EVENTS_PER_DAY) return state;
  const due = petStoryDue(state);
  if (due) return tell(state, due);
  const cards = EVENTS.filter((e) => e.pet?.when.length);
  if (cards.some((e) => day - (seen(state, e.id) ?? -99) < PET_EVENTS.gapDays) || rng() >= PET_EVENTS.chance) return state;
  const temper = findPet(pet.species)!.temper;
  const room = NIGHT_INDEX - state.day.slotIndex;
  const fit = cards.filter((e) => e.choices.every((c) => (c.costSlots ?? 0) <= room) && e.pet!.when.some((w) => when.includes(w)) && (!e.pet!.tempers || e.pet!.tempers.includes(temper)) && day - (seen(state, e.id) ?? -99) >= PET_EVENTS.againDays);
  return fit.length ? queueEvent(state, fit[Math.floor(rng() * fit.length)].id) : state;
}
