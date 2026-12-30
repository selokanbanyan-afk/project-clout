// ─────────────────────────────────────────────────────────────
// MORNING NEWS: what arrived overnight, for the cards at the top of
// the Studio each morning (daytrack/MorningNews.tsx shows them).
//
// A pure function: it compares the evening before with the morning
// after and lists only what is new. Nothing here is saved, and it
// changes nothing. Before FIRST_DAYS.newsFrom there is never any news.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { FIRST_DAYS } from '../config/contentConfig';
import { SPECIALS } from '../data/actions';
import { findBrand, findCreator, findOffer } from '../data/creators';
import { findLocation } from '../data/locations';
import { rivalPerson } from './social';
import { formatChange } from '../utils/format';
import { findPart, type PartId } from '../data/features';
import { openedToday, partOpen } from './features';
import type { GameState } from './types';

export type NewsItem = {
  id: string;
  kind: 'part' | 'message' | 'brand' | 'trend' | 'special' | 'follow' | 'briefs' | 'rival' | 'cooked';
  /** The part that opened. */
  part?: PartId;
  /** Who it is from (a message, a new follower): their face is on the card. */
  who?: string;
  cap: string;
  title: string;
  /** The post it is about (its picture is on the card), and how that went. */
  post?: string;
  tone?: 'good' | 'bad';
};

/** Is ordinary news allowed yet? Before this, only Brian's tutorial speaks. */
export function newsOpen(state: GameState): boolean {
  return state.player.day >= FIRST_DAYS.newsFrom && partOpen(state, 'people');
}

export function morningNews(evening: GameState, morning: GameState): NewsItem[] {
  const day = morning.player.day;
  if (!newsOpen(morning) || day !== evening.player.day + 1) return [];
  const list: NewsItem[] = [];

  // ADR-106: a part of the game that opened this morning.
  for (const id of openedToday(morning)) list.push({ id: `part-${id}`, kind: 'part', part: id, cap: tx('New today', 'Baru hari ini'), title: findPart(id)!.name });

  // ADR-090: the post left running overnight.
  const cooked = morning.flaunt.cooked;
  if (cooked?.day === day) list.push({ id: 'cooked', kind: 'cooked', post: cooked.post, tone: cooked.fans < 0 ? 'bad' : 'good', cap: `${{ cold: tx('Did badly', 'Hasilnya buruk'), warm: tx('Did okay', 'Hasilnya lumayan'), boiled: tx('Did great', 'Hasilnya bagus sekali') }[cooked.result]} · ${formatChange(cooked.fans)} fans`, title: cooked.line });

  // Then a new trend: it is rare, and it can change the day's plan.
  if (morning.trend.tag && morning.trend.dayOfTrend === 1) list.push({ id: `trend-${morning.trend.tag}`, kind: 'trend', cap: tx('New trend', 'Tren baru'), title: `#${morning.trend.tag}` });

  // ADR-089: where the rival will be tomorrow.
  const plan = morning.social.rivalMove?.plan;
  if (plan?.teased === day) list.push({ id: 'rival', kind: 'rival', who: rivalPerson(morning).id, cap: `${rivalPerson(morning).name} · ${tx('tomorrow', 'besok')}`, title: findLocation(plan.place).name });

  // Messages written overnight or this morning, one card a person (the newest is first in the list).
  const seen = new Set<string>();
  for (const m of morning.social.inbox ?? []) {
    const overnight = m.day === day || (m.day === day - 1 && m.slot === 'Night');
    if (!overnight || m.read || m.kind === 'tutorial' || m.kind === 'tutorialInvite' || seen.has(m.from)) continue;
    seen.add(m.from);
    list.push({ id: m.id, kind: 'message', who: m.from, cap: findCreator(m.from)?.handle ?? m.from, title: m.text });
  }

  // Brands that answered an application.
  for (const [id, entry] of Object.entries(morning.flaunt.offers)) {
    if (evening.flaunt.offers[id]?.status !== 'applied' || entry.status === 'applied') continue;
    const brand = findBrand(findOffer(id)?.brandId ?? '')?.name ?? tx('A brand', 'Sebuah brand');
    list.push({ id: `offer-${id}`, kind: 'brand', cap: brand, title: entry.status === 'declined' ? tx('Not this time', 'Belum kali ini') : tx('They said yes!', 'Mereka setuju!') });
  }

  for (const id of morning.specials) {
    if (evening.specials.includes(id)) continue;
    const special = SPECIALS.find((s) => s.id === id);
    if (special) list.push({ id: `special-${id}`, kind: 'special', cap: tx('Special action open', 'Aksi spesial terbuka'), title: special.name });
  }

  // Only people the player was waiting for: strangers who follow would be news nearly every morning.
  const follows = (morning.social.moments ?? []).filter((m) => m.day === day && ['followedBack', 'requestYes'].includes(m.kind));
  if (follows.length) {
    const first = findCreator(follows[0].who)?.handle ?? follows[0].who;
    list.push({ id: 'follows', kind: 'follow', who: follows[0].who, cap: tx('Followed you back', 'Follow kamu balik'), title: follows.length > 1 ? tx(`${first} and ${follows.length - 1} more`, `${first} dan ${follows.length - 1} lainnya`) : first });
  }

  if (morning.progress.week.ids.length && morning.progress.week.n !== evening.progress.week.n) list.push({ id: 'briefs', kind: 'briefs', cap: tx('New this week', 'Baru minggu ini'), title: `${morning.progress.week.ids.length} ${tx('briefs', 'brief')}` });
  return list;
}
