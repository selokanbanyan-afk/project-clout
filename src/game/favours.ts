// ─────────────────────────────────────────────────────────────
// FAVOURS (v0.9, ADR-086): a friend does one thing for the player,
// about once a week. Who offers what and the words are data
// (data/favours.ts); the numbers are config (socialConfig.ts FAVOUR).
//
//   favourOf      a person's favour now: ready, or why not
//   doFavour      they do it (commands.askFavour calls this)
//   spendFavours  a post used up a raid, a pass or a second wind
//   friendNight   the night a friend moderated
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { FAVOUR } from '../config/socialConfig';
import { findAction } from '../data/actions';
import { paintedShirt } from '../data/clothing';
import { COVER_REPORT, FAVOURS, OWN_LINES, PERSON_FAVOUR, type FavourDef, type FavourKind } from '../data/favours';
import { findPerson } from '../data/people';
import { findTrend } from '../data/trends';
import { pickTrend } from './commands';
import { firstDays } from './features';
import { applyChange } from './helpers';
import { sendMessage } from './inbox';
import { spoken } from './personality';
import { weekOf } from './progress';
import { comingTrendDay, NIGHT_INDEX, slotsLeft } from './selectors';
import { bestFriendPerson, bondLevel, bondScore, liveFavour } from './social';
import { openDuel, openSpecial } from './specials';
import type { GameState } from './types';

const SPECIAL: Partial<Record<FavourKind, string>> = { stall: 'popup-stall', dance: 'dance-off', runway: 'runway-walk', duel: 'duel' };

export type FavourNow = { kind: FavourKind; def: FavourDef; offer: string; done: string; ready: boolean; /** Why not, in a few words. */ why?: string };

/** The styles worth painting now: the running trend's, then a tipped one's. */
function stylesWanted(state: GameState): string[] {
  return [state.trend.tag, state.trend.next].flatMap((tag) => {
    const def = tag ? findTrend(state.player.niche, tag) : undefined;
    return def?.kind === 'style' ? [def.main] : [];
  });
}

function shirtToPaint(state: GameState) {
  return stylesWanted(state).map(paintedShirt).find((item) => item && !state.wardrobe.owned.includes(item.id));
}

/** Why this favour would be wasted right now; undefined = it helps. */
function noUse(state: GameState, kind: FavourKind): string | undefined {
  const special = SPECIAL[kind];
  if (special) return state.specials.includes(special) ? tx('Already open', 'Sudah terbuka') : undefined;
  switch (kind) {
    case 'tip': return state.trend.next ? tx('You know the next one', 'Kamu sudah tahu yang berikutnya') : undefined;
    case 'paint': return shirtToPaint(state) ? undefined : stylesWanted(state).length ? tx('You have that shirt', 'Kamu sudah punya kausnya') : tx('Needs an outfit trend', 'Butuh tren outfit');
    case 'raid': return liveFavour(state, 'raid') ? tx('Raid waits for your post', 'Raid menunggu post-mu') : undefined;
    case 'cover': return state.day.moderation === 'staff' ? tx('Your moderator has it', 'Sudah diurus moderatormu') : state.day.slotIndex > NIGHT_INDEX || !['scheduled', 'skipped'].includes(state.day.moderation) ? tx('Tonight is done', 'Malam ini sudah beres') : undefined;
    case 'pass': return slotsLeft(state) < 1 ? tx('No slots left', 'Slot habis') : undefined;
    case 'pep': return slotsLeft(state) < 1 ? tx('No slots left', 'Slot habis') : state.day.log.some((e) => findAction(e.actionId)?.kind === 'content') ? undefined : tx('After your first post', 'Setelah post pertamamu');
  }
}

/** The day this kind of favour comes back, for this person (a Close friend's sooner). */
function againOn(state: GameState, kind: FavourKind, id: string): number {
  const used = state.social.favours?.used?.[kind];
  if (!used) return 0;
  return used.day + (bondLevel(bondScore(state, id)) === 'Close friend' ? FAVOUR.closeEveryDays : FAVOUR.everyDays);
}

export function favourOf(state: GameState, id: string): FavourNow | null {
  const kind = PERSON_FAVOUR[id];
  if (!kind) return null;
  const def = FAVOURS[kind];
  const { day } = state.player;
  const again = againOn(state, kind, id);
  const why = firstDays(state) ? tx('After your first days', 'Setelah hari-hari pertamamu')
    : bondScore(state, id) < FAVOUR.minBond ? tx('Friends only', 'Khusus teman')
    : again > day ? tx(`Again on Day ${again}`, `Bisa lagi Hari ${again}`)
    : Object.values(state.social.favours?.used ?? {}).some((u) => u?.day === day) ? tx('One favor a day', 'Satu bantuan per hari')
    : noUse(state, kind);
  return { kind, def, ...(OWN_LINES[id] ?? { offer: spoken(id, def.offer), done: spoken(id, def.done) }), ready: !why, why };
}

/** The friend who could cover tonight: the Best Friend. */
export function coverFriend(state: GameState) {
  const { id, name } = bestFriendPerson(state);
  return { id, name, favour: favourOf(state, id)! };
}

/** What the player has after the favour, in a few words. */
export function favourGot(state: GameState, kind: FavourKind): string {
  const shirt = stylesWanted(state).map(paintedShirt).find((item) => item && state.wardrobe.owned.includes(item.id));
  return FAVOURS[kind].got
    .replace('{trend}', state.trend.next ?? '')
    .replace('{day}', String(kind === 'raid' ? state.social.favours?.live?.raid?.until ?? '' : comingTrendDay(state)))
    .replace('{item}', shirt?.name ?? '');
}

/** They do it. Nothing changes if they can't right now. */
export function doFavour(state: GameState, id: string): GameState {
  const now = favourOf(state, id);
  if (!now?.ready) return state;
  const { day } = state.player;
  const { kind } = now;
  const shirt = kind === 'paint' ? shirtToPaint(state) : undefined;
  const had = state.social.favours ?? {};
  const live = kind === 'raid' || kind === 'pass' || kind === 'pep'
    ? { ...had.live, [kind]: { who: id, until: kind === 'raid' ? day + FAVOUR.raid.days : day } } : had.live;
  let next: GameState = { ...state, social: { ...state.social, favours: { ...had, live, used: { ...had.used, [kind]: { who: id, day } } } } };
  const special = SPECIAL[kind];
  if (kind === 'tip') next = { ...next, trend: { ...next.trend, next: pickTrend(next.player, next.trend.tag || next.trend.last || '') } };
  if (shirt) next = { ...next, wardrobe: { ...next.wardrobe, owned: [...next.wardrobe.owned, shirt.id] } };
  if (kind === 'cover') next = { ...next, day: { ...next.day, moderation: 'friend' } };
  // Tomorrow's week, so a duel asked for on a week's last day is still there in the morning.
  if (kind === 'duel') next = openDuel(next, weekOf(day + 1));
  else if (special) next = openSpecial(next, special);
  if (kind === 'dance' || kind === 'runway') next = { ...next, social: { ...next.social, favours: { ...next.social.favours, small: [...(had.small ?? []), special!] } } };
  // Their words stay in the chat, already read: the player has just seen them.
  next = sendMessage(next, id, 'favour', [now.done]);
  const [message, ...rest] = next.social.inbox ?? [];
  return { ...next, social: { ...next.social, inbox: [{ ...message, read: true }, ...rest] } };
}

/** A post used up the favours that helped it. */
export function spendFavours(state: GameState, contentId: string, locationId: string): GameState {
  const live = state.social.favours?.live;
  if (!live) return state;
  const left = { ...live };
  if (contentId === 'livestream') delete left.raid;
  if (locationId === 'landmark') delete left.pass;
  delete left.pep;
  return { ...state, social: { ...state.social, favours: { ...state.social.favours, live: left } } };
}

/** A small show has been played: the next one an event opens is full size. */
export function closeSmallShow(state: GameState, specialId: string): GameState {
  const small = state.social.favours?.small;
  return small?.includes(specialId) ? { ...state, social: { ...state.social, favours: { ...state.social.favours, small: small.filter((s) => s !== specialId) } } } : state;
}

/** The night a friend moderated: a little Heat cooled, a few fans blocked by accident. */
export function friendNight(state: GameState): GameState {
  const who = findPerson(state.social.favours?.used?.cover?.who ?? '')?.name ?? tx('Your friend', 'Temanmu');
  const n = Math.min(state.player.fans, Math.max(1, Math.round(state.player.fans * FAVOUR.cover.blockedFanShare)));
  return {
    ...state,
    player: applyChange(state.player, { heat: -FAVOUR.cover.cooling, fans: -n }),
    toast: COVER_REPORT.replace('{name}', who).replace('{n}', n.toLocaleString('en-US')).replace('1 fans', '1 fan'),
  };
}
