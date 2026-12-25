// ─────────────────────────────────────────────────────────────
// SPECIALS WITH THEIR OWN RULES (Milestone 6, v0.5).
//
//   Weekly (two-shot build): the Flaunt Duel against the niche's
//   rival (from 25K), a pop-up stall (from 35K), a merch drop (1M).
//   From events: walk the runway, the festival dance-off.
//   Niche changes (SD 4.9, 4.10): Expansion adds the secondary
//   niche; Rebrand reveal swaps to it or changes niche entirely.
//
// `weeklySpecials` runs each Morning; `specialOutcome` works out what
// a played special does from its mini-game score (0–1).
// ─────────────────────────────────────────────────────────────

import { REBRAND, SECONDARY_NICHE } from '../config/contentConfig';
import { SPECIALS_RULES } from '../config/economyConfig';
import { FAVOUR } from '../config/socialConfig';
import type { StatChange } from '../data/actions';
import { NICHES, findNiche } from '../data/niches';
import { capGain, sizeToCount } from './events';
import { addToFeed, newId } from './helpers';
import { addRapport, bumpStat, referenceIncome, weekOf } from './progress';
import { rivalFor } from './feed';
import { getFollowers, hasReachedTier } from './selectors';
import type { ComposerOptions, GameState } from './types';

export function openSpecial(state: GameState, id: string): GameState {
  return state.specials.includes(id) ? state : { ...state, specials: [...state.specials, id] };
}

/** Can the creator add a secondary niche? (SD 4.9: end of year 1 and Influencer.) */
export function canExpand(state: GameState): boolean {
  return !state.player.niche2 && state.player.day >= SECONDARY_NICHE.unlockDay && hasReachedTier(state.player, SECONDARY_NICHE.unlockTier as never);
}

/** Can the creator rebrand? (SD 4.10: from day 225, then once a year.) */
export function canRebrand(state: GameState): boolean {
  const last = state.player.rebrand.lastDay;
  return state.player.day >= REBRAND.fromDay && (last === null || state.player.day - last >= REBRAND.everyDays);
}

/** A Flaunt Duel for that week, with its score to beat. */
export function openDuel(state: GameState, week: number): GameState {
  const r = SPECIALS_RULES.duel;
  const target = Math.round(r.targetBase + Math.random() * r.targetSpread + Math.min(r.targetDayCap, state.player.day / r.targetDayDivisor));
  return openSpecial({ ...state, weekly: { ...state.weekly, duel: { week, target: Math.min(98, target), done: false } } }, 'duel');
}

/** Morning: open this week's specials; Expansion and Rebrand when their day comes. */
export function weeklySpecials(state: GameState): GameState {
  let next = state;
  const day = state.player.day;
  const week = weekOf(day);
  const followers = getFollowers(state.player);
  const r = SPECIALS_RULES;
  if (followers >= r.duel.from && next.weekly.duel?.week !== week) {
    next = openDuel(next, week);
  }
  if (followers >= r.popup.from && next.weekly.popupWeek !== week) next = openSpecial(next, 'popup-stall');
  if (followers >= r.merch.from && next.weekly.merchWeek !== week) next = openSpecial(next, 'merch-drop');
  if (canExpand(next)) next = openSpecial(next, 'expansion');
  if (canRebrand(next)) next = openSpecial(next, 'rebrand-reveal');
  // Last week's duel that was never played closes.
  if (next.weekly.duel && next.weekly.duel.week !== week && next.specials.includes('duel')) next = { ...next, specials: next.specials.filter((s) => s !== 'duel') };
  return next;
}

/** Fans or haters by event size (1–3), capped like every gain. */
function sized(state: GameState, fans: number, haters = 0): StatChange {
  const f = getFollowers(state.player);
  const c = capGain(state.player, fans ? sizeToCount(fans, Math.max(1, state.player.fans), f) : 0, haters ? sizeToCount(haters, Math.max(1, f), f) : 0);
  return { fans: c.fans || undefined, haters: c.haters || undefined };
}

export type SpecialOutcome = { state: GameState; change: StatChange; text: string };

/** What a played special does, from its score (0–1). Unlisted specials keep their fixed reward. */
export function specialOutcome(state: GameState, id: string, score: number, options: ComposerOptions): SpecialOutcome | null {
  const r = SPECIALS_RULES;
  const win = score >= r.winScore;
  const income = referenceIncome(state);
  let next = state;
  // ADR-086: a show a friend got you into is a small one.
  const show = state.social.favours?.small?.includes(id) ? FAVOUR.smallShowSize : 3;
  switch (id) {
    case 'duel': {
      const duel = state.weekly.duel;
      if (!duel) return null;
      const mine = Math.round(score * 100);
      const won = mine >= duel.target;
      const golden = getFollowers(state.player) >= r.duel.goldenFrom;
      const rival = rivalFor(state);
      next = { ...next, weekly: { ...next.weekly, duel: { ...duel, done: true, score: mine, won } } };
      next = addToFeed(next, [{ id: newId('h'), author: 'player', kind: 'headline', day: state.player.day, slot: 'Evening', caption: won ? `${state.player.handle} wins this week's Duel ${mine}–${duel.target}` : `${rival.handle} takes the Duel ${duel.target}–${mine}`, likes: 0, reach: 'ordinary', comments: [] }]);
      if (!won) return { state: next, change: sized(state, 0, 1), text: `${rival.handle} wins, ${duel.target} to ${mine}.` };
      next = bumpStat(next, 'duels');
      const tokens = r.duel.winTokens * (golden ? 2 : 1);
      next = { ...next, van: { ...next.van, tokens: next.van.tokens + tokens } };
      return { state: next, change: sized(state, golden ? 3 : 2), text: `You win, ${mine} to ${duel.target}. +${tokens} tokens.` };
    }
    case 'popup-stall': {
      const money = Math.round(income * (r.popup.base + score * r.popup.perScore));
      next = bumpStat({ ...next, weekly: { ...next.weekly, popupWeek: weekOf(state.player.day) } }, 'popups');
      return { state: next, change: { money, ...(win ? sized(state, 1) : {}) }, text: win ? 'Sold out. You also sold the table.' : 'You sold a few things. Mostly the tablecloth.' };
    }
    case 'merch-drop': {
      const money = Math.round(income * (r.merch.base + score * r.merch.perScore));
      next = bumpStat({ ...next, weekly: { ...next.weekly, merchWeek: weekOf(state.player.day) } }, 'merch');
      return { state: next, change: { money }, text: win ? 'Sold out by lunch.' : 'You have 900 mugs. You live with mugs now.' };
    }
    case 'runway-walk':
      return { state: next, change: win ? sized(state, show) : sized(state, 1, 1), text: win ? 'The front row stood up. One of them on purpose.' : 'You walked the fire exit. With commitment.' };
    case 'dance-off': {
      if (win) next = addRapport(next, 'lena', r.danceOffRapport, 'You won the dance-off together');
      return { state: next, change: win ? sized(state, show) : sized(state, 1), text: win ? 'The crowd chants your handle. Lena wants a rematch.' : 'You invented a new step. It was a fall.' };
    }
    case 'find-pet': {
      // The pet that ran away in debt comes home. Not found: the search stays open for another try.
      const pet = state.owned.lostPet;
      if (!pet) return null;
      if (!win) return { state: openSpecial(next, 'find-pet'), change: {}, text: 'Only paw prints. Look again when you have a free slot.' };
      const { lostPet: _, ...owned } = state.owned;
      const back = owned.pets.some((p) => p.species === pet.species) ? owned.pets : [...owned.pets, pet];
      return { state: { ...next, owned: { ...owned, pets: back } }, change: {}, text: 'Your pet is home. It acts like nothing happened.' };
    }
    case 'expansion': {
      const pick = options.nicheChoice && options.nicheChoice !== state.player.niche ? options.nicheChoice : null;
      if (!pick || !NICHES.some((n) => n.id === pick)) return null;
      next = { ...next, player: { ...next.player, niche2: pick } };
      return { state: next, change: win ? sized(state, 2) : sized(state, 1), text: `${findNiche(pick).name} is now your secondary niche.` };
    }
    case 'rebrand-reveal': {
      const to = options.nicheChoice;
      if (!to || to === state.player.niche || !NICHES.some((n) => n.id === to)) return null;
      const swap = to === state.player.niche2;
      const c = swap ? REBRAND.swap : REBRAND.full;
      // A good reveal softens the loss a little.
      const leave = Math.round(state.player.fans * c.fansLeave * (win ? 0.85 : 1));
      const toHaters = Math.round(leave * c.leaversToHaters);
      const day = state.player.day;
      next = {
        ...next,
        player: {
          ...next.player,
          niche: to,
          niche2: swap ? state.player.niche : state.player.niche2 === to ? null : state.player.niche2,
          rebrand: { lastDay: day, rebuildUntil: day + c.rebuildDays, rebuildMult: c.rebuildMult },
        },
        trend: { ...state.trend, tag: findNiche(to).trendPool[0], dayOfTrend: 1 },
      };
      return { state: next, change: { fans: -leave, haters: toHaters, heat: c.heat, trouble: 'Outrage' }, text: swap ? `${findNiche(to).name} is now your main niche.` : `Rebranded as ${findNiche(to).name}. Rebuilding for ${c.rebuildDays} days.` };
    }
    default:
      return null;
  }
}
