// ─────────────────────────────────────────────────────────────
// PROTOTYPE TOOLS: shortcuts to moments that are hard to reach by
// playing (Settings → Prototype tools). Wireframe only: these are
// NOT game features and will be removed.
// ─────────────────────────────────────────────────────────────

import { FOLLOWER_TIERS, type ReputationBand } from '../config/gameConfig';
import { findEvent } from '../data/events';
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
