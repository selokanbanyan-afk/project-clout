// ─────────────────────────────────────────────────────────────
// TOMORROW (v0.9, ADR-080): what the next day already holds, for the
// strip at the end of the tally. Three pictures at most, and only true
// things: an empty night shows no strip. Read only.
//
// `own` marks what the player set up (a booked hangout, a choice coming
// back, a post still climbing). If there is one, it always makes the cut.
// ─────────────────────────────────────────────────────────────

import { term } from '../text/terms';
import { tx } from '../text/language';
import { STILL_TRENDING, TREND_TIMING } from '../config/contentConfig';
import { findBrand, findOffer } from '../data/creators';
import { findEvent } from '../data/events';
import { findSpot } from '../data/hangouts';
import { findPerson } from '../data/people';
import { formatCompact } from '../utils/format';
import { scheduledFor } from './events';
import { castText, rivalPerson } from './social';
import { findLocation } from '../data/locations';
import { nextTrendDay, tierProgress } from './selectors';
import { findPart } from '../data/features';
import { opensTomorrow, partOpen } from './features';
import type { GameState } from './types';

export type TomorrowHook = {
  id: string;
  /** Someone's face, or a picture. */
  person?: string;
  icon?: 'mail' | 'trophy' | 'star' | 'trend' | 'viral' | 'deal' | 'followers' | 'box' | 'calendar';
  title: string;
  sub: string;
  own?: boolean;
};

export const TOMORROW_MAX = 3;
/** "Almost there" shows once this share of the way to the next tier is done. */
const NEAR_TIER = 0.9;

export function tomorrowHooks(state: GameState): TomorrowHook[] {
  const day = state.player.day + 1;
  const list: TomorrowHook[] = [];
  const name = (id: string) => findPerson(id)?.name ?? id;

  // ADR-106: the part of the game that opens tomorrow.
  const part = opensTomorrow(state);
  if (part) list.push({ id: `part-${part}`, icon: 'star', title: findPart(part)!.name, sub: tx('Opens', 'Buka') });
  for (const b of (state.social.booked ?? []).filter((x) => x.day === day)) {
    list.push({ id: `hangout-${b.who}`, person: b.who, title: name(b.who), sub: findSpot(b.spot)?.name ?? tx('Hangout', 'Nongkrong'), own: true });
  }
  const plan = state.social.rivalMove?.plan;
  if (plan?.day === day) list.push({ id: 'rival', person: rivalPerson(state).id, title: rivalPerson(state).name, sub: findLocation(plan.place).name });
  // A past choice coming back: why, never what.
  for (const b of state.booked.filter((x) => x.day <= day).slice(0, 1)) {
    list.push({ id: `back-${b.id}`, icon: 'mail', title: '?', sub: castText(state, findEvent(b.id)?.because ?? tx('Something you started', 'Sesuatu yang kamu mulai')), own: true });
  }
  for (const id of scheduledFor(state, day).slice(0, 1)) {
    // The Flaunties keep their secrets: no card title, only that it is awards time.
    const award = id.startsWith('flaunties');
    const night = ['flaunties-won', 'flaunties-lost', 'flaunties-bought'].includes(id);
    list.push({ id: `date-${id}`, icon: award ? 'trophy' : 'calendar', title: award ? (night ? tx('Awards night', 'Malam penghargaan') : id === 'flaunties-nominated' ? '?' : 'The Flaunties') : findEvent(id)?.title ?? '?', sub: id === 'flaunties-nominated' ? tx('A gold envelope', 'Amplop emas') : tx('On the calendar', 'Ada di kalender') });
  }
  const applied = Object.entries(state.flaunt.offers).find(([, e]) => e.status === 'applied');
  if (applied) list.push({ id: 'brand', icon: 'mail', title: findBrand(findOffer(applied[0])?.brandId ?? '')?.name ?? tx('A brand', 'Sebuah brand'), sub: tx('Will answer', 'Bakal jawab'), own: true });
  for (const [id, r] of Object.entries(state.social.requests ?? {})) {
    if ('answerDay' in r && r.answerDay <= day) { list.push({ id: `follow-${id}`, person: id, title: name(id), sub: tx('Will answer', 'Bakal jawab'), own: true }); break; }
  }
  const due = Object.entries(state.flaunt.offers).find(([, e]) => (e.status === 'accepted' || e.status === 'active') && e.dueDay === day);
  if (due) list.push({ id: 'due', icon: 'deal', title: findBrand(findOffer(due[0])?.brandId ?? '')?.name ?? tx('Brand deal', 'Brand deal'), sub: tx('Last day to deliver', 'Hari terakhir setor') });
  const collab = state.flaunt.collab;
  if (collab && collab.untilDay >= day) list.push({ id: 'collab', person: collab.creatorId, title: name(collab.creatorId), sub: tx('Ready to collab', 'Siap collab'), own: true });
  if (state.flaunt.feed.some((p) => p.author === 'player' && p.stillTrending && day - p.day >= 1 && day - p.day <= STILL_TRENDING.days)) {
    list.push({ id: 'climbing', icon: 'viral', title: tx('Your post', 'Post-mu'), sub: tx('Still climbing', 'Masih naik'), own: true });
  }
  if (!state.trend.tag && nextTrendDay(state) === day && partOpen(state, 'trend')) list.push({ id: 'trend', icon: 'trend', title: state.trend.next ? `#${state.trend.next}` : tx('New trend', 'Tren baru'), sub: tx('Starts', 'Mulai'), ...(state.trend.next ? { own: true } : {}) });
  else if (state.trend.tag && state.trend.dayOfTrend === TREND_TIMING.lastsDays - 1) list.push({ id: 'trend', icon: 'trend', title: `#${state.trend.tag}`, sub: tx('Last day', 'Hari terakhir') });
  const tier = tierProgress(state.player);
  if (tier.next && tier.fraction >= NEAR_TIER) list.push({ id: 'tier', icon: 'followers', title: term(tier.next), sub: tx(`${formatCompact(tier.needed)} to go`, `${formatCompact(tier.needed)} lagi`), own: true });
  if (Object.values(state.van.boxes).some((n) => n > 0)) list.push({ id: 'box', icon: 'box', title: tx('Your box', 'Kotakmu'), sub: tx('Still shut', 'Belum dibuka'), own: true });

  const top = list.slice(0, TOMORROW_MAX);
  const mine = list.find((h) => h.own);
  if (mine && !top.some((h) => h.own)) top[top.length - 1] = mine;
  return top;
}
