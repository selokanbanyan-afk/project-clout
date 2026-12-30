// ─────────────────────────────────────────────────────────────
// PLACES TO FILM (v0.9, ADR-105). Home and the park are open from the
// start. Every other place opens once the player has been there: a shift,
// something bought, a hangout, a meeting out in town, or an insider
// (data/locations.ts OPENS).
//
//   placeOpen   can a post be made there now
//   placeLock   why not, in a few words, and where to sort it out
//   newPlaces   just opened and not told yet; notePlaces keeps them open
//
// "Open" is worked out from what the player did (so old saves keep every
// place they earned), and kept in progress.stats `u_<place>` once told, so
// a friendship that cools never closes a door.
// A place can also open by itself: where the rival waits today, where the
// next part of a series happens, or what a creator asked for. Whoever films
// there then has been there, so it stays open.
// ─────────────────────────────────────────────────────────────

import { BOND_LEVELS } from '../config/socialConfig';
import { findClothing } from '../data/clothing';
import { REQUESTS } from '../data/goals';
import { LOCATIONS, findLocation, type LocationId, type PlaceKey } from '../data/locations';
import { OUTINGS } from '../data/outings';
import { findPerson } from '../data/people';
import { findAction } from '../data/actions';
import { findSpot } from '../data/hangouts';
import { DAY_SLOTS } from '../config/gameConfig';
import { term } from '../text/terms';
import { tx } from '../text/language';
import { closedBy } from './features';
import { rivalPlan } from './rivalMove';
import { seriesPart } from './series';
import { bondScore, liveFavour } from './social';
import type { GameState } from './types';

/** The screen where a place is opened (the interface turns it into a panel). */
export type PlaceGo = { id: 'map' | 'action'; store?: 'clothing' | 'furniture' | 'equipment' | 'van' | 'realestate'; tab?: string; person?: string };

const FIRST_HOME = 'bakery-room';
const stat = (state: GameState, key: string) => state.progress.stats[key] ?? 0;

function bought(state: GameState, what: Extract<PlaceKey, { how: 'buy' }>['what']): boolean {
  switch (what) {
    case 'clothes': return stat(state, 'clothes') > 0;
    case 'designer': return state.wardrobe.owned.some((id) => ['Designer', 'Couture'].includes(findClothing(id)?.grade ?? ''));
    case 'furniture': return state.owned.storage.length > 0 || Object.values(state.owned.placed).some((id) => id && id !== 'single-bed') || state.owned.homeId !== FIRST_HOME;
    case 'gear': return Object.values(state.owned.equipment).some((n) => n > 0);
    case 'box': return state.van.lastPull !== null || Object.values(state.van.boxes).some((n) => n > 0);
    case 'home': return state.owned.homeId !== FIRST_HOME;
  }
}

function has(state: GameState, id: LocationId, key: PlaceKey): boolean {
  switch (key.how) {
    case 'job': return stat(state, `j_${key.id}`) > 0;
    case 'buy': return bought(state, key.what);
    case 'hang': return stat(state, `h_${key.spot}`) > 0;
    case 'meet': return OUTINGS.some((o) => o.at === id && state.social.shared?.[`out-${o.id}`] !== undefined);
    case 'friend': return key.who.some((who) => bondScore(state, who) >= BOND_LEVELS.find((l) => l.name === key.level)!.min);
  }
}

/** Opened for good. */
export function placeUnlocked(state: GameState, id: LocationId): boolean {
  const { opens } = findLocation(id);
  return !opens || stat(state, `u_${id}`) > 0 || stat(state, `l_${id}`) > 0 || opens.some((k) => has(state, id, k));
}

/** Somebody expects a post there now, so the door is open for it. */
export function placeExpected(state: GameState, id: LocationId): boolean {
  const plan = rivalPlan(state);
  if (plan?.place === id && plan.day === state.player.day) return true;
  if (seriesPart(state)?.need.place === id) return true;
  const asked = state.progress.request;
  if (asked && state.player.day <= asked.until && REQUESTS.find((r) => r.id === asked.id)?.need.location === id) return true;
  return id === 'landmark' && Boolean(liveFavour(state, 'pass'));
}

/** The parts of the day it is open in, when that isn't now (the night market by day). */
export function placeHours(state: GameState, id: LocationId): string | null {
  const { when } = findLocation(id);
  if (!when || when.includes(DAY_SLOTS[Math.min(state.day.slotIndex, DAY_SLOTS.length - 1)])) return null;
  const list = when.map((w) => term(w)).join(tx(' and ', ' dan '));
  return tx(`Open in the ${list}`, `Buka ${list}`);
}

export const placeOpen = (state: GameState, id: LocationId): boolean => !placeHours(state, id) && (placeUnlocked(state, id) || placeExpected(state, id));

/** The parts of the day someone can be met at a place (none = all day). */
const meetTimes = (id: LocationId) => {
  const times = DAY_SLOTS.filter((s) => OUTINGS.some((o) => o.at === id && o.when.includes(s)));
  return times.length === DAY_SLOTS.length ? '' : times.map((t) => term(t)).join(tx(' or ', ' atau '));
};

const BUY_WORDS: Record<Extract<PlaceKey, { how: 'buy' }>['what'], { why: string; go: PlaceGo }> = {
  clothes: { why: tx('Buy any clothes', 'Beli baju apa saja'), go: { id: 'map', store: 'clothing' } },
  designer: { why: tx('Buy a Designer piece', 'Beli baju Designer'), go: { id: 'map', store: 'clothing' } },
  furniture: { why: tx('Buy any furniture', 'Beli furnitur apa saja'), go: { id: 'map', store: 'furniture' } },
  gear: { why: tx('Buy any equipment', 'Beli peralatan apa saja'), go: { id: 'map', store: 'equipment' } },
  box: { why: tx('Buy a box at the Van', 'Beli kotak di Van'), go: { id: 'map', store: 'van' } },
  home: { why: tx('Move to a new home', 'Pindah rumah'), go: { id: 'map', store: 'realestate' } },
};

/** One way in, in a few words, and the screen where it is done. */
export function keyWords(key: PlaceKey, id?: LocationId): { why: string; /** With the parts of the day it can be done in. */ when?: string; go: PlaceGo } {
  switch (key.how) {
    case 'job': return { why: tx(`Work a shift: ${findAction(key.id)?.def.name}`, `Kerja dulu: ${findAction(key.id)?.def.name}`), go: { id: 'action', tab: 'jobs' } };
    case 'buy': return BUY_WORDS[key.what];
    case 'hang': return { why: tx(`Hang out: ${findSpot(key.spot)?.name}`, `Nongkrong: ${findSpot(key.spot)?.name}`), go: { id: 'action', tab: 'hangouts' } };
    case 'meet': {
      const at = findLocation(id ?? 'home'), times = meetTimes(at.id);
      const why = tx(`Go out to the ${at.name}`, `Pergi ke ${at.name}`);
      return { why, when: times && `${why} (${times})`, go: { id: 'action', tab: 'out' } };
    }
    case 'friend': {
      const names = key.who.map((w) => findPerson(w)?.name ?? w), list = names.length > 1 ? `${names.slice(0, -1).join(', ')} ${tx('or', 'atau')} ${names.at(-1)}` : names[0];
      return {
        why: key.level === 'Friend' ? tx(`Be friends with ${list}`, `Berteman dengan ${list}`) : tx(`Get to know ${list}`, `Kenali ${list}`),
        go: { id: 'action', tab: 'hangouts', person: key.who[0] },
      };
    }
  }
}

/** Why a place is closed (null = open), every way in, and where to start. A job of another niche isn't offered. */
export function placeLock(state: GameState, id: LocationId): { why: string; all: string[]; go?: PlaceGo } | null {
  if (placeOpen(state, id)) return null;
  const hours = placeHours(state, id);
  if (hours && (placeUnlocked(state, id) || placeExpected(state, id))) return { why: hours, all: [hours] };
  const mine = (k: PlaceKey) => {
    const niche = k.how === 'job' ? (findAction(k.id)?.def as { niche?: string } | undefined)?.niche : undefined;
    return !niche || niche === state.player.niche || niche === state.player.niche2;
  };
  const keys = findLocation(id).opens!.filter(mine).map((k) => keyWords(k, id)).sort((a, b) => Number(Boolean(closedBy(state, a.go))) - Number(Boolean(closedBy(state, b.go))));
  return { ...keys[0], all: keys.map((k) => k.when || k.why) };
}

/** Opened, and the player hasn't been told. */
export function newPlaces(state: GameState): LocationId[] {
  return LOCATIONS.filter((l) => l.opens && !stat(state, `u_${l.id}`) && placeUnlocked(state, l.id)).map((l) => l.id);
}

/** Keeps the new ones open for good, and says so (`quiet`: an old save's first time, no message). */
export function notePlacesState(state: GameState, quiet = false): GameState {
  const fresh = newPlaces(state);
  if (!fresh.length) return state;
  const stats = { ...state.progress.stats, ...Object.fromEntries(fresh.map((id) => [`u_${id}`, 1])) };
  const names = fresh.map((id) => findLocation(id).name).join(', ');
  return { ...state, progress: { ...state.progress, stats }, toast: quiet ? state.toast : tx(...(fresh.length > 3 ? [`${fresh.length} places are open for filming now`, `${fresh.length} tempat sekarang bisa dipakai rekam`] : [`New place to film: ${names}`, `Tempat baru untuk rekam: ${names}`]) as [string, string]) };
}
