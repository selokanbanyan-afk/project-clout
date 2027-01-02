// ─────────────────────────────────────────────────────────────
// PROTOTYPE TOOLS: shortcuts to moments that are hard to reach by
// playing (Settings → Prototype tools). Wireframe only: these are
// NOT game features and will be removed.
// ─────────────────────────────────────────────────────────────

import { findCreator } from '../data/creators';
import { PERSON_FAVOUR } from '../data/favours';
import { isActive } from './feed';
import { rivalTease } from './rivalMove';
import { findStory } from '../data/characters';
import { forceChapter, forceSide } from './mainStory';
import { forceStory } from './characterStories';
import { setStance, storyPerson } from './social';
import { FOLLOWER_TIERS, type ReputationBand } from '../config/gameConfig';
import { findEvent } from '../data/events';
import { HOMES, findHome } from '../data/homes';
import { PETS } from '../data/pets';
import { firstSkin } from '../data/vanItems';
import { PET_LEVELS } from '../config/petConfig';
import { homePet, petCare } from './pets';
import { morningOf } from './commands';
import { addToFeed, newId } from './helpers';
import { getFollowers } from './selectors';
import { updateState } from './store';

/** Show an event card right now. */
export function triggerEvent(eventId: string): void {
  updateState((state) => (findEvent(eventId) ? { ...state, flow: { phase: 'event', eventId, chosen: null } } : state));
}

/** Jump the followers to the next tier line and play its celebration. */
export function triggerNextTier(): void {
  updateState((state) => {
    const followers = getFollowers(state.player);
    const next = FOLLOWER_TIERS.find((t) => t.minFollowers > followers);
    if (!next) return state;
    const add = next.minFollowers - followers + 10;
    const player = { ...state.player, fans: state.player.fans + Math.round(add * 0.75), haters: state.player.haters + Math.round(add * 0.25) };
    const withPost = addToFeed({ ...state, player }, [
      { id: newId('h'), author: 'player', kind: 'headline', day: player.day, slot: 'Morning', caption: `${next.name} tier reached! Thank you! 🎉`, likes: 500, reach: 'popular', comments: [] },
    ]);
    return { ...withPost, flow: { phase: 'celebration', tier: next.name } };
  });
}

/** Jump to a day's Morning (e.g. day 29, Summer 1, when pets unlock). */
export function jumpToDay(day: number): void {
  updateState((state) => morningOf(state, day));
}

export function addMoney(amount: number): void {
  updateState((state) => ({ ...state, player: { ...state.player, money: state.player.money + amount } }));
}

export function setReputation(band: ReputationBand): void {
  updateState((state) => ({ ...state, player: { ...state.player, reputationBand: band } }));
}

/** Set Heat by setting the Outrage sub-total (the others are kept). */
export function setHeat(total: number): void {
  updateState((state) => {
    const others = state.player.trouble.Legal + state.player.trouble.Obsession + state.player.trouble.Burnout;
    return { ...state, player: { ...state.player, trouble: { ...state.player.trouble, Outrage: Math.max(0, total - others) } } };
  });
}

/** M11 S4: skip to romance with June: Close friend, a spark and enough dates to ask to be official. */
export function sparkWithJune(): void {
  updateState((state) => {
    const r = state.social.romance ?? { sparks: {}, friendsUntil: {}, dates: {} };
    const june = state.social.bonds.june ?? { score: 0, history: [] };
    return {
      ...state,
      social: {
        ...state.social,
        bonds: { ...state.social.bonds, june: { ...june, score: Math.max(june.score, 45) } },
        romance: { ...r, sparks: { ...r.sparks, june: state.player.day }, dates: { ...r.dates, june: Math.max(r.dates.june ?? 0, 2) } },
      },
      toast: 'June sparked. Ask her to be official from her profile.',
    };
  });
}

/** ADR-086: a friend for each favour (data/favours.ts), and every favour ready again. */
export function befriendAll(): void {
  updateState((state) => {
    const ids = Object.keys(PERSON_FAVOUR).filter((id) => findCreator(id) && isActive(state, findCreator(id)!));
    const bonds = { ...state.social.bonds };
    for (const id of ids) bonds[id] = { ...(bonds[id] ?? { history: [] }), score: Math.max(20, bonds[id]?.score ?? 0) };
    return { ...state, social: { ...state.social, bonds, favours: undefined }, toast: 'Everyone is a friend. See Action › Hangouts.' };
  });
}

/** ADR-089: the rival teases a plan for tomorrow, now. */
export function teaseRival(): void {
  updateState((state) => ({ ...rivalTease({ ...state, social: { ...state.social, rivalMove: { ...state.social.rivalMove, plan: undefined } } }), toast: 'The rival has a plan. See the Today column.' }));
}

/** ADR-120: the next part of a Chapter, now; after the last one, its closing card. */
export function playChapter(id: number): void {
  updateState((state) => forceChapter(state, id));
}

/** ADR-121: the next side quest card of a Chapter, now (its start, then its end). */
export function playSide(id: number): void {
  updateState((state) => forceSide(state, id));
}

/** ADR-122: a pet at home (the next species each time), with a home that has room. */
export function giveNextPet(): void {
  updateState((state) => {
    const next = PETS.find((p) => !state.owned.pets.some((q) => q.species === p.id));
    if (!next) return state;
    const homeId = findHome(state.owned.homeId).petSlots ? state.owned.homeId : HOMES.find((h) => h.petSlots > 0)!.id;
    return { ...state, owned: { ...state.owned, homeId, pets: [{ species: next.id, coat: firstSkin(next.id), accessories: [] }, ...state.owned.pets] } };
  });
}
/** ADR-122: the pet that lives with you reaches the next friendship level, and is rested. */
export function befriendPet(): void {
  updateState((state) => {
    const pet = homePet(state);
    if (!pet) return state;
    const care = petCare(state, pet.species);
    return { ...state, owned: { ...state.owned, petCare: { ...state.owned.petCare, [pet.species]: { ...care, played: undefined, bond: PET_LEVELS.find((n) => n > care.bond) ?? care.bond } } } };
  });
}

/** ADR-119: the next part of a Character Story, now. With nobody to be the partner, June is. */
export function playStory(id: string): void {
  updateState((state) => {
    const story = findStory(id);
    if (!story) return state;
    let next = state;
    if (story.who === 'partner' && !storyPerson(next, 'partner')) next = { ...next, social: { ...next.social, romance: { sparks: {}, friendsUntil: {}, dates: {}, ...next.social.romance, partner: 'june', since: next.player.day } } };
    const stance = story.needs?.stance;
    const who = storyPerson(next, story.who);
    if (who && stance && stance !== 'open') next = setStance(next, who, stance);
    const played = forceStory(next, story);
    const p = played.social.stories?.[id];
    return { ...played, toast: p?.end ? `${id}: ending "${p.end}"` : `${id}: part ${p?.part} of ${story.parts.length}${p?.last === 'card' ? '' : ', in the Inbox'}` };
  });
}

/** ADR-089: no running series and no wait, so one can start now. */
export function freshSeries(): void {
  updateState((state) => ({ ...state, series: undefined, toast: 'A new series can start. See Action › Content.' }));
}

/** Preview 17 checks: jump to a day slot (0 Morning … 3 Night). */
export function setSlot(slotIndex: number): void {
  updateState((state) => ({ ...state, day: { ...state.day, slotIndex: Math.min(3, Math.max(0, slotIndex)) } }));
}

/** Preview 17 checks: move into the first listing of a tier, with its first look. */
export function moveToTier(tier: number): void {
  updateState((state) => {
    const home = HOMES.find((h) => h.tier === tier);
    return home ? { ...state, owned: { ...state.owned, homeId: home.id } } : state;
  });
}

/** Preview 17 checks: every equipment line at one level (0–7). */
export function setEquipment(level: number): void {
  updateState((state) => ({ ...state, owned: { ...state.owned, equipment: { camera: level, lighting: level, audio: level, editing: level } } }));
}
