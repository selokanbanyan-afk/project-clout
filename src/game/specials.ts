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

import { tx } from '../text/language';
import { REBRAND, SECONDARY_NICHE } from '../config/contentConfig';
import { AD_CONTRACT, SPECIALS_RULES } from '../config/economyConfig';
import { FAVOUR } from '../config/socialConfig';
import type { StatChange } from '../data/actions';
import { NICHES, findNiche } from '../data/niches';
import { findAdContract } from '../data/adContracts';
import { capGain, sizeToCount } from './events';
import { addToFeed, newId } from './helpers';
import { addRapport, bumpStat, referenceIncome, weekOf } from './progress';
import { rivalFor } from './feed';
import { adContractNow, adContractPay, getFollowers, hasReachedTier } from './selectors';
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
  // ADR-104: an ad contract can be signed whenever none is running.
  if (followers >= AD_CONTRACT.from && !adContractNow(next)) next = openSpecial(next, 'ad-contract');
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
      next = addToFeed(next, [{ id: newId('h'), author: 'player', kind: 'headline', day: state.player.day, slot: 'Evening', caption: won ? tx(`${state.player.handle} wins this week's Duel ${mine}–${duel.target}`, `${state.player.handle} menang Duel minggu ini ${mine}–${duel.target}`) : tx(`${rival.handle} takes the Duel ${duel.target}–${mine}`, `${rival.handle} menang Duel ${duel.target}–${mine}`), likes: 0, reach: 'ordinary', comments: [] }]);
      if (!won) return { state: next, change: sized(state, 0, 1), text: tx(`${rival.handle} wins, ${duel.target} to ${mine}. Expect a post about it.`, `${rival.handle} menang, ${duel.target} lawan ${mine}. Bersiaplah disindir lewat post.`) };
      next = bumpStat(next, 'duels');
      const tokens = r.duel.winTokens * (golden ? 2 : 1);
      next = { ...next, van: { ...next.van, tokens: next.van.tokens + tokens } };
      return { state: next, change: sized(state, golden ? 3 : 2), text: tx(`You win, ${mine} to ${duel.target}. +${tokens} tokens.`, `Kamu menang, ${mine} lawan ${duel.target}. +${tokens} token.`) };
    }
    case 'popup-stall': {
      const money = Math.round(income * (r.popup.base + score * r.popup.perScore));
      next = bumpStat({ ...next, weekly: { ...next.weekly, popupWeek: weekOf(state.player.day) } }, 'popups');
      return { state: next, change: { money, ...(win ? sized(state, 1) : {}) }, text: win ? tx('Sold out. Someone offered you money for the table too.', 'Habis terjual. Mejanya juga ditawar.') : tx('You sold a few things. One person only wanted the tablecloth.', 'Beberapa barang terjual. Satu orang hanya menginginkan taplaknya.') };
    }
    case 'merch-drop': {
      const money = Math.round(income * (r.merch.base + score * r.merch.perScore));
      next = bumpStat({ ...next, weekly: { ...next.weekly, merchWeek: weekOf(state.player.day) } }, 'merch');
      return { state: next, change: { money }, text: win ? tx('Sold out by lunch. People are asking about a restock.', 'Habis sebelum makan siang. Banyak yang menanyakan restock.') : tx('900 mugs left. Everyone you know is getting a mug this year.', 'Tersisa 900 mug. Tahun ini semua kenalanmu mendapat kado mug.') };
    }
    case 'runway-walk':
      return { state: next, change: win ? sized(state, show) : sized(state, 1, 1), text: win ? tx('The front row stood up and clapped. Your phone won\'t stop buzzing.', 'Barisan depan berdiri dan bertepuk tangan. HP-mu terus bergetar.') : tx('You took a wrong turn and modeled the fire exit. A few people clapped.', 'Kamu salah belok dan berjalan anggun ke pintu darurat. Beberapa orang bertepuk tangan.') };
    case 'dance-off': {
      if (win) next = addRapport(next, 'lena', r.danceOffRapport, tx('You won the dance-off together', 'Kalian memenangkan dance-off bersama'));
      return { state: next, change: win ? sized(state, show) : sized(state, 1), text: win ? tx('The crowd is chanting your handle. Lena is already planning the next one.', 'Penonton meneriakkan namamu. Lena sudah merencanakan yang berikutnya.') : tx('You fell, and kept the beat on the way down. People liked the honesty.', 'Kamu jatuh, tapi tetap mengikuti irama. Penonton menyukai kejujuranmu.') };
    }
    case 'find-pet': {
      // The pet that ran away in debt comes home. Not found: the search stays open for another try.
      const pet = state.owned.lostPet;
      if (!pet) return null;
      if (!win) return { state: openSpecial(next, 'find-pet'), change: {}, text: tx('You found paw prints, and then more paw prints. Look again when you have a free slot.', 'Kamu menemukan jejak kaki, lalu jejak kaki lagi. Cari lagi kalau ada slot kosong.') };
      const { lostPet: _, ...owned } = state.owned;
      const back = owned.pets.some((p) => p.species === pet.species) ? owned.pets : [...owned.pets, pet];
      return { state: { ...next, owned: { ...owned, pets: back } }, change: {}, text: tx('Your pet is home, acting like nothing happened.', 'Peliharaanmu sudah pulang, dan bersikap seolah tidak terjadi apa-apa.') };
    }
    case 'ad-contract': {
      const deal = findAdContract(options.adContract);
      if (!deal) return null;
      const until = state.player.day + AD_CONTRACT.days;
      next = bumpStat({ ...next, progress: { ...next.progress, adContract: { id: deal.id, until } } }, 'ads');
      const pay = adContractPay(state, deal.id);
      return { state: next, change: {}, text: tx(`You signed with ${deal.brand}. Until day ${until}, a normal post pays about $${pay} extra.`, `Kamu menandatangani kontrak dengan ${deal.brand}. Sampai hari ${until}, post biasa mendapat tambahan sekitar $${pay}.`) };
    }
    case 'expansion': {
      const pick = options.nicheChoice && options.nicheChoice !== state.player.niche ? options.nicheChoice : null;
      if (!pick || !NICHES.some((n) => n.id === pick)) return null;
      next = { ...next, player: { ...next.player, niche2: pick } };
      return { state: next, change: win ? sized(state, 2) : sized(state, 1), text: tx(`${findNiche(pick).name} is now your second niche.`, `${findNiche(pick).name} sekarang niche keduamu.`) };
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
      return { state: next, change: { fans: -leave, haters: toHaters, heat: c.heat, trouble: 'Outrage' }, text: swap ? tx(`${findNiche(to).name} is now your main niche.`, `${findNiche(to).name} sekarang niche utamamu.`) : tx(`You're a ${findNiche(to).name} creator now. Winning people back takes ${c.rebuildDays} days.`, `Kamu sekarang kreator ${findNiche(to).name}. Butuh ${c.rebuildDays} hari untuk mengumpulkan penonton lagi.`) };
    }
    default:
      return null;
  }
}
