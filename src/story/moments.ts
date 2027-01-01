// ─────────────────────────────────────────────────────────────
// WHICH CUTSCENE GOES WITH WHICH TIER OR MILESTONE, and who is in it.
// The pictures: cinema/moments/. The words: data/story/moments.ts.
// This file fills in the names and the people from the game.
// ─────────────────────────────────────────────────────────────

import { at as at_, every } from './cinema/sound';
import type { RigCharacter } from '../character/characterAssets';
import { kitWardrobe, lookFromV06, rigCharacter } from '../data/character';
import { findClothing, wearKey } from '../data/clothing';
import { STORY_CAST, findPerson, personCharacter } from '../data/people';
import { EXTRAS } from '../data/story/extras';
import { CHAPTER_1 } from '../data/story/chapterCards';
import { findChapter } from '../data/story/chapters';
import { MILESTONE_WORDS, TIER_WORDS, type MomentWords } from '../data/story/moments';
import { castText, rivalPerson } from '../game/social';
import type { GameState } from '../game/types';
import { FOLLOWER_TIERS } from '../config/gameConfig';
import { counter, type Cast, type Moment } from './cinema/moments/kit';
import { fifty, duel, influencer, laces, nans, queue } from './cinema/moments/middle';
import { celebrity, everywhere, icon, mural, wrongName } from './cinema/moments/big';
import { chapterOne, chapterTwo } from './cinema/moments/chapter';
import { hundred, localFace, micro, rising, theThumb, threeCents } from './cinema/moments/small';

type Make = (c: Cast) => Moment;
export const TIER_MOMENTS: Record<string, Make> = { Micro: micro, Rising: rising, Influencer: influencer, Celebrity: celebrity, Icon: icon };
export const MILESTONE_MOMENTS: Record<number, Make> = { 100: hundred, 500: localFace, 2_500: theThumb, 5_000: threeCents,
  25_000: duel, 35_000: queue, 50_000: fifty, 250_000: nans, 500_000: laces,
  2_500_000: everywhere, 5_000_000: wrongName, 25_000_000: mural };

/** A cutscene ready to play: the picture, and one sentence about it for screen readers. */
export type ReadyMoment = Moment & { about: string };

/** The handle, said wrong three ways: one letter off, the vowels turned round, and nowhere near. */
export function mispronounced(name: string): [string, string, string] {
  const V = 'aeiou', turn = (s: string, n: number) => [...s].map((ch) => { const i = V.indexOf(ch.toLowerCase()); return i < 0 ? ch : V[(i + n) % 5]; }).join('');
  const core = name.slice(0, 10), half = Math.ceil(core.length / 2);
  const swapped = core.slice(half) + core.slice(0, half);
  return [turn(core, 1), `${turn(core, 3)}o`, `${turn(swapped, 2)}son`];
}

/** The player as they look now, a named person, a story person (Royale) or an extra. */
function character(state: GameState, id: string): RigCharacter {
  if (id === 'player') return rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter;
  const person = findPerson(id);
  if (person) return personCharacter(person) as RigCharacter;
  const story = STORY_CAST.find((p) => p.id === id);
  if (story) {
    const worn: Record<string, string> = {};
    for (const itemId of story.wear) { const item = findClothing(itemId); if (item) worn[wearKey(item)] = itemId; }
    return { ...rigCharacter(story.look, kitWardrobe(worn)), dressed: true } as RigCharacter;
  }
  const extra = EXTRAS[id] ?? EXTRAS.stranger;
  return { ...rigCharacter(lookFromV06(extra), extra.wardrobe), dressed: true } as RigCharacter;
}

function castOf(state: GameState, words: MomentWords): { cast: Cast; fill: (s: string) => string } {
  const name = state.player.handle.replace(/[^a-z0-9]/gi, '') || 'you';
  const [w1, w2, w3] = mispronounced(name);
  const fill = (s: string) => castText(state, s).replace(/\{name\}/g, name).replace(/\{wrong1\}/g, w1).replace(/\{wrong2\}/g, w2).replace(/\{wrong3\}/g, w3);
  const who = (id: string) => character(state, id === 'rival' ? rivalPerson(state).id : id);
  return { fill, cast: { you: who('player'), who, name, say: Object.fromEntries(Object.entries(words.say).map(([k, v]) => [k, fill(v)])) } };
}
function ready(state: GameState, make: Make | undefined, words: MomentWords | undefined, at: number): ReadyMoment | null {
  if (!make || !words) return null;
  const { cast, fill } = castOf(state, words), m = make(cast), hud = m.tl.hud;
  // Every cutscene opens with the reason for it: the follower count reaching its number. (The first one IS that story.)
  if (at !== 100) {
    m.tl.hud = (ctx, e) => { hud?.(ctx, e); counter(ctx, e, at); };
    // The counter's sound: ticks as it rolls in (0.35 s), a coin as it lands (1.25 s; kit.counter).
    m.tl.sfx = [...(m.tl.sfx ?? []), ...every('likePop', 350, 1250, 150), at_(1250, 'coin')];
  }
  return { ...m, about: fill(words.about) };
}
/** The picture behind each later Chapter's closing card, by number (ADR-120). */
export const CHAPTER_MOMENTS: Partial<Record<number, Make>> = { 2: chapterTwo };
export function closingMoment(state: GameState, id: number): ReadyMoment | null {
  const make = CHAPTER_MOMENTS[id], about = findChapter(id)?.close.about;
  return make && about ? { ...make(castOf(state, { about, say: {} }).cast), about } : null;
}
/** The picture behind Chapter 1's card. */
export const chapterMoment = (state: GameState): ReadyMoment => ({ ...chapterOne(castOf(state, { about: CHAPTER_1.about, say: {} }).cast), about: CHAPTER_1.about });
export const tierMoment = (state: GameState, tier: string) => ready(state, TIER_MOMENTS[tier], TIER_WORDS[tier], FOLLOWER_TIERS.find((t) => t.name === tier)?.minFollowers ?? 0);
export const milestoneMoment = (state: GameState, at: number) => ready(state, MILESTONE_MOMENTS[at], MILESTONE_WORDS[at], at);
