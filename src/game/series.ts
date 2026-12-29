// ─────────────────────────────────────────────────────────────
// SERIES (v0.9, ADR-089): a story told in three posts. Each part ends on
// one of two cliffhangers the player picks; the pick decides what the next
// part needs. No deadline and nothing is lost by waiting: the audience only
// cools a little (this is not a streak).
//
//   seriesPart    the part that can be made next, and what it needs
//   seriesLock    why it can't be made right now
//   seriesReach   how much further it reaches
//   seriesPosted  the part is out (commands.resolveAction)
//   chooseCliff   the player picks how it ends
// Words: data/series.ts. Numbers: config/outingConfig.ts SERIES.
// ─────────────────────────────────────────────────────────────

import { term } from '../text/terms';
import { tx } from '../text/language';
import { BOND_LEVELS } from '../config/socialConfig';
import { DAY_SLOTS } from '../config/gameConfig';
import { SERIES } from '../config/outingConfig';
import { CONTENT, type ContentDef } from '../data/actions';
import { findLocation } from '../data/locations';
import { findPerson } from '../data/people';
import { atPhrase } from '../data/videoClips';
import { SERIES_LIST, findSeries, type SeriesDef, type SeriesNeed } from '../data/series';
import { placeOpen } from './places';
import { contentLock } from './selectors';
import { slotsMatter } from './slots';
import { bondScore, castText, rivalPerson } from './social';
import { updateState } from './store';
import type { ComposerOptions, GameState } from './types';

const FRIEND = BOND_LEVELS.find((l) => l.name === 'Friend')!.min;

export type SeriesPart = { def: SeriesDef; /** 1 to 3. */ part: number; caption: string; need: SeriesNeed };

/** Which kinds of post can carry a story: made at a place the player picks. */
export function carriesSeries(content: ContentDef): boolean {
  return content.options.includes('location');
}

/** The next part of the running series; undefined with none running, or while a cliffhanger is still to be picked. */
export function seriesPart(state: GameState): SeriesPart | undefined {
  const now = state.series?.now;
  const def = findSeries(now?.id);
  if (!now || !def || now.picks.length < now.made) return undefined;
  const turn = def.turns[now.made - 1][now.picks[now.made - 1]];
  const need = turn.need.friend === 'rival' ? { friend: rivalPerson(state).id } : turn.need;
  return { def, part: now.made + 1, caption: castText(state, turn.next), need };
}

/** Part 1 of a new one: its words name the place, so it is filmed there (ADR-105). */
export function seriesOpening(state: GameState, def: SeriesDef): SeriesPart {
  return { def, part: 1, caption: castText(state, def.opening), need: { place: def.scene } };
}

/** The part this post would be (its composer said so), if it still fits the running series. */
export function partFor(state: GameState, options: ComposerOptions): SeriesPart | undefined {
  if (!options.series) return undefined;
  const running = seriesPart(state);
  if (findSeries(state.series?.now?.id)) return running?.def.id === options.series ? running : undefined;
  const def = findSeries(options.series);
  return def && !newSeriesLock(state) ? seriesOpening(state, def) : undefined;
}

/** What a part needs, in a few words. */
export function needWords(need: SeriesNeed): string {
  if (need.place) return tx(`Film it ${atPhrase(need.place)}`, `Rekam ${atPhrase(need.place)}`);
  if (need.slot) return need.slot === 'Night' ? tx('Film it at night', 'Rekam di malam hari') : tx(`Film it in the ${need.slot.toLowerCase()}`, `Rekam di ${term(need.slot).toLowerCase()} hari`);
  if (need.tone) return tx(`Film it with a ${need.tone} caption`, `Rekam dengan caption ${need.tone === 'neutral' ? 'netral' : need.tone}`);
  if (need.friend) return tx(`Film it with ${findPerson(need.friend)?.name}`, `Rekam bersama ${findPerson(need.friend)?.name}`);
  return tx('Anywhere', 'Di mana saja');
}

/** Why the part can't be made in this slot, whatever the composer says (null = it can). */
export function seriesLock(state: GameState, p: SeriesPart): string | null {
  if (p.need.slot && DAY_SLOTS[state.day.slotIndex] !== p.need.slot) return tx(`Only in the ${p.need.slot}`, `Hanya ${term(p.need.slot)}`).replace('in the Night', 'at Night');
  if (p.need.friend && bondScore(state, p.need.friend) < FRIEND) return tx(`Be ${findPerson(p.need.friend)?.name}'s friend first`, `Berteman dulu dengan ${findPerson(p.need.friend)?.name}`);
  return null;
}

/** Why this post isn't the part yet: the lock, or a setting that doesn't fit. */
export function partProblem(state: GameState, p: SeriesPart, options: ComposerOptions): string | null {
  return seriesLock(state, p)
    ?? (p.need.place && options.location !== p.need.place ? tx(`Part ${p.part} is at the ${findLocation(p.need.place).name}`, `Bagian ${p.part} di ${findLocation(p.need.place).name}`) : null)
    ?? (p.need.tone && options.tone !== p.need.tone ? tx(`Part ${p.part} needs a ${p.need.tone} vibe`, `Bagian ${p.part} butuh nada ${p.need.tone === 'neutral' ? 'netral' : p.need.tone}`) : null);
}

/** Why a new series can't start (null = it can). */
export function newSeriesLock(state: GameState): string | null {
  if (!slotsMatter(state)) return tx('After your first days', 'Setelah hari-hari pertamamu');
  // A story that no longer exists (its data was replaced) doesn't hold up a new one.
  if (state.series?.now && findSeries(state.series.now.id)) return tx('One at a time', 'Satu per satu');
  const last = Math.max(0, ...Object.values(state.series?.done ?? {}));
  return last && state.player.day < last + SERIES.restDays ? tx(`Again on Day ${last + SERIES.restDays}`, `Bisa lagi Hari ${last + SERIES.restDays}`) : null;
}

/** The ideas to start from, three at most: those whose place is open first (home always is), then the ones not told yet, then the oldest. */
export function seriesIdeas(state: GameState): SeriesDef[] {
  const done = state.series?.done ?? {};
  const shut = (d: SeriesDef) => Number(!placeOpen(state, d.scene));
  return [...SERIES_LIST].sort((a, b) => shut(a) - shut(b) || (done[a.id] ?? 0) - (done[b.id] ?? 0)).slice(0, 3);
}

/** How much further this part reaches: more with every part, a little less the longer the audience waits. */
export function seriesReach(state: GameState, part: number): number {
  const full = SERIES.reach[part - 1] ?? 1;
  const gap = state.player.day - (state.series?.now?.day ?? state.player.day);
  return part === 1 ? full : Math.max(SERIES.least, full - Math.max(0, gap - SERIES.freshDays) * SERIES.coolPerDay);
}

/** The kind of post a part opens with in the composer: a short video if it is unlocked, else a photo. */
export function seriesContent(state: GameState): string {
  const video = CONTENT.find((c) => c.id === 'short-video')!;
  return video.manual !== false && !contentLock(state, video) ? 'short-video' : 'photo';
}

export function seriesTitle(state: GameState, def: SeriesDef): string {
  return castText(state, def.title);
}

export function seriesCaption(state: GameState, p: SeriesPart): string {
  return `${seriesTitle(state, p.def)}, ${tx('part', 'bagian')} ${p.part}: ${p.caption}`;
}

/** The part is out. After part 3 the story is told; before that a cliffhanger is to be picked. */
export function seriesPosted(state: GameState, p: SeriesPart): GameState {
  const { day } = state.player;
  if (p.part >= SERIES.reach.length) return { ...state, series: { done: { ...state.series?.done, [p.def.id]: day }, lastPick: state.series?.now?.picks[1] ?? 0 } };
  const picks = state.series?.now?.picks ?? [];
  return { ...state, series: { ...state.series, now: { id: p.def.id, made: p.part, picks, day } } };
}

/** The two ways the last part can end, while the player hasn't picked one. */
export function cliffsOpen(state: GameState): string[] | undefined {
  const now = state.series?.now;
  if (!now || now.picks.length >= now.made) return undefined;
  return findSeries(now.id)?.turns[now.made - 1].map((t) => castText(state, t.cliff));
}

/** The same two endings with what each asks of the next part (never what it brings, ADR-105). */
export function cliffChoices(state: GameState): { text: string; need: SeriesNeed; lock: string | null; part: number }[] | undefined {
  const cliffs = cliffsOpen(state);
  const now = state.series?.now;
  const def = findSeries(now?.id);
  if (!cliffs || !now || !def) return undefined;
  return def.turns[now.made - 1].map((_, i) => {
    const next = seriesPart({ ...state, series: { ...state.series, now: { ...now, picks: [...now.picks, i] } } })!;
    // The time of day is no lock here: it is for another slot anyway.
    return { text: cliffs[i], need: next.need, lock: next.need.friend ? seriesLock(state, next) : null, part: next.part };
  });
}

/** The last line of a story that has been told: it goes by the second pick. */
export function seriesEnding(state: GameState, id: string): string | undefined {
  const def = findSeries(id);
  return def && castText(state, def.ends[state.series?.lastPick ?? 0]);
}

/** On the result: how this part ends. */
export function chooseCliff(index: number): void {
  updateState((state) => {
    const now = state.series?.now;
    if (!now || now.picks.length >= now.made || !findSeries(now.id)?.turns[now.made - 1][index]) return state;
    return { ...state, series: { ...state.series, now: { ...now, picks: [...now.picks, index] } } };
  });
}

/** Leave the story there. It counts as told, so another can start. */
export function endSeries(): void {
  updateState((state) => (state.series?.now ? { ...state, series: { done: { ...state.series.done, [state.series.now.id]: state.player.day } } } : state));
}
