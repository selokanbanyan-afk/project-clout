// ─────────────────────────────────────────────────────────────
// CONTENT PERFORMANCE MODEL (Milestone 1). One model for both the
// estimate the player reads and the result they get, so the two can
// never disagree (SD 1.1: "the result is rolled inside it").
//
//   likes = follower part + discovery part            (SD 2.3)
//     follower part  = fans × follower reach × fan like rate
//     discovery part = discovery base × quality × topic fit × location
//                      quality = affinity × equipment × outfit (grade, repetition)
//   both parts × content × tone × performance × engagement × luck   (SD 4.5)
//   new followers come from the discovery part (SD 2.3)
//   one reach level is rolled: Ordinary, Popular, Viral, Mega (SD 2.4)
//
// assessPost() is deterministic: same state and options, same answer.
// rollPost() is the only place luck enters, through an rng you pass in.
// Every tuning value lives in config/contentConfig.ts.
// ─────────────────────────────────────────────────────────────

import { fill } from '../text/language';
import { FACTOR_LINES } from '../data/savedLines';
import { tx } from '../text/language';
import { term } from '../text/terms';
import { STUDIO_SET_MIN_HOME_TIER, findStudioSet, type StudioSet } from '../data/studioSets';
import {
  AFFINITY_FACTOR,
  BANDWAGON,
  AUTO_SHARE,
  BASE_HATER_SHARE,
  CALIBRATION,
  COMMENTS,
  CONVERSION_FOLLOWERS,
  ENGAGEMENT,
  EQUIPMENT_WEIGHTS,
  FAN_LIKE_RATE,
  FOLLOWER_REACH,
  GRADE_FACTOR,
  VAN_GRADE_FACTOR,
  POST_FATIGUE,
  HATER_SHARE_LIMITS,
  LUCK,
  MEGA_LIKES,
  NICHE_FOLLOWER_BONUS,
  NICHE_HEAT_MULT,
  NICHE_REACH_MULT,
  OUTFIT_REPEAT,
  POPULAR_LIKES_MULT,
  REACH_CAPS,
  REACH_CHANCES,
  REACH_DUE,
  REACH_FOLLOWERS_MULT,
  REACH_MODIFIERS, DANGER_REACH,
  SOUND,
  STAR_SHARES,
  TONE,
  TREND_CONTENT,
  TREND_DAY_DECAY,
  TREND_DISCOVERY_BONUS,
  TREND_REPEAT,
  TREND_WEIGHTS,
  VIEWS_PER_LIKE,
  VIRAL_FOLLOWER_CAP_SHARE,
  SECONDARY_NICHE,
  VIRAL_HATER_SHIFT,
  VIRAL_LIKES,
} from '../config/contentConfig';
import type { TroubleType } from '../config/gameConfig';
import { CONTENT, type ContentDef } from '../data/actions';
import { findClothing } from '../data/clothing';
import { EQUIPMENT_QUALITY } from '../data/equipment';
import { findFurniture, furnitureBonus, type FurnitureItem } from '../data/furniture';
import { findHome } from '../data/homes';
import { HOME_BONUS, VAN_SPECIAL_EFFECTS, homeBonusCap } from '../config/economyConfig';
import { editorQuality } from './staff';
import type { FeedPost, Reach } from '../data/feed';
import { findLocation, trendPlaces } from '../data/locations';
import { findNiche, hybridTag } from '../data/niches';
import { findTrait, traitValue } from '../data/traits';
import { findCreator } from '../data/creators';
import { FAVOUR, PARTNER_EFFECT } from '../config/socialConfig';
import { CARRY, SLOT_MOOD } from '../config/slotConfig';
import { RIVAL_MOVE } from '../config/outingConfig';
import { NIGHT_WORDS, SLOT_MOODS } from '../data/slots';
import { liveFavour, rivalPerson } from './social';
import { petName, petPerk, petPhotoReach, petPostPerk, starOf, starTired } from './pets';
import { beatsRival } from './rivalMove';
import { carriesSeries, partFor, partProblem, seriesReach } from './series';
import { carryFor, carryName, moodFor } from './slots';
import { TOPIC_HEAT, type TrendDef } from '../data/trends';
import type { Rng } from './rng';
import { activeTrends } from './trendsNow';
import { calendar, getFollowers, getTier, getHeatBand, outfitStyles, tierProgress, undressedHeat } from './selectors';
import type { ComposerOptions, GameState } from './types';

// ── Types ─────────────────────────────────────────────────────

/** How the post is made. Manual without stars = not played yet (the estimate covers 1★–3★). */
/** Manual posts carry their stars (0–3) and any extra share from a twist or trait (Milestone 6). */
export type PostMode = { kind: 'auto' } | { kind: 'manual'; stars?: 0 | 1 | 2 | 3; bonus?: number };

/** One factor that moved the post, for the estimate's "why" and My posts' breakdown. */
export type Factor = {
  id: string;
  label: string;
  value: number;
  /** What it multiplies. */
  acts: 'discovery' | 'all' | 'followers' | 'chance';
};

export type HeatEntry = { points: number; trouble: TroubleType; label: string };

export type TrendCompat = {
  tag: string;
  /** The content type can carry today's trend. */
  content: boolean;
  /** The main tag: the outfit's style (style trends) or the chosen topic (topic trends). */
  main: boolean;
  /** Kept for the composer: the outfit matches a style trend. */
  outfit: boolean;
  location: boolean;
  pose: boolean;
  /** 0–1: main 60% + place 20% + pose 20% (v0.5). 0 = doesn't ride. */
  score: number;
  rides: boolean;
  trendDay: number;
  repeat: boolean;
};

export type Assessment = {
  content: ContentDef;
  mode: PostMode;
  affinity: 1 | 2 | 3;
  trend: TrendCompat;
  outfitRepeated: boolean;
  /** Performance share: Automatic, one star rating, or 1★–3★ when not played yet. */
  share: [number, number];
  /** Expected values at share 1 and luck 1 (before the reach level). */
  expected: { likes: number; newFollowers: number; haterShare: number; ordinaryLikes: number };
  /** The range an Ordinary result lands in, for this mode. */
  range: { likes: [number, number]; fans: [number, number]; haters: [number, number]; views?: [number, number] };
  /** Reach-level chances, low and high (they differ only while the star rating is unknown). */
  chances: { popular: [number, number]; viral: [number, number]; mega: [number, number] };
  heat: HeatEntry[];
  tags: string[];
  factors: Factor[];
  engagement: number;
};

export type PostOutcome = {
  reach: Reach;
  /** ADR-087: posted at Night: it flopped or flew. */
  night?: 'fly' | 'flop';
  likesFinal: number;
  views?: number;
  fans: number;
  haters: number;
  comments: number;
  heat: HeatEntry[];
  tags: string[];
  share: number;
  /** This post's contribution to engagement (SD 2.13), excluding the engagement it used. */
  engagementSample: number;
  factors: Factor[];
  trend: TrendCompat;
  outfitIds: string[];
};

// ── Lookups ───────────────────────────────────────────────────

export function findContent(id: string): ContentDef | undefined {
  return CONTENT.find((c) => c.id === id);
}

/** The player's own content posts, newest last. */
export function playerPosts(state: GameState): FeedPost[] {
  return state.flaunt.feed.filter((p) => p.author === 'player' && p.actionId && findContent(p.actionId));
}

function clamp(value: number, [low, high]: [number, number]): number {
  return Math.min(high, Math.max(low, value));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

// ── Audience curves (SD 2.3) ──────────────────────────────────

/** Share of followers who see a post: 60% at Nobody (50) down to 7% at Icon (10M). */
export function followerReach(followers: number): number {
  const k = Math.log(FOLLOWER_REACH.atNobody / FOLLOWER_REACH.atIcon) / Math.log(10_000_000 / 50);
  return FOLLOWER_REACH.atNobody * Math.pow(Math.max(50, followers) / 50, -k);
}

export function discoveryBaseLikes(followers: number): number {
  return CALIBRATION.discoveryBase * Math.pow(Math.max(50, followers), CALIBRATION.discoveryExponent);
}

/** New followers per discovery like, interpolated (log scale) between the tier points. */
export function followerConversion(followers: number): number {
  const f = Math.min(CONVERSION_FOLLOWERS[CONVERSION_FOLLOWERS.length - 1], Math.max(50, followers));
  const points = CALIBRATION.conversion;
  for (let i = 0; i < CONVERSION_FOLLOWERS.length - 1; i++) {
    const a = CONVERSION_FOLLOWERS[i];
    const b = CONVERSION_FOLLOWERS[i + 1];
    if (f <= b) {
      const t = Math.log(f / a) / Math.log(b / a);
      return Math.exp(Math.log(points[i]) + t * (Math.log(points[i + 1]) - Math.log(points[i])));
    }
  }
  return points[points.length - 1];
}

/** An ordinary post: neutral factors, full share, average luck (SD 2.3's table, hater share 25%). */
export function ordinaryLikes(followers: number, haterShare = 0.25): number {
  const fans = followers * (1 - haterShare);
  return fans * followerReach(followers) * FAN_LIKE_RATE + discoveryBaseLikes(followers);
}

// ── Factors ───────────────────────────────────────────────────

/**
 * The furniture part of the home bonus for a set of placed pieces (niche pieces only for the player's niches),
 * capped by the home's tier. v0.8: also what the Home Store shows before you buy (panels/Map/FurnitureStore.tsx).
 */
export function furnitureBonusOf(state: GameState, placed: Partial<Record<string, string>>): number {
  let bonus = 0;
  for (const id of Object.values(placed)) {
    const item = id ? findFurniture(id) : undefined;
    if (!item || (item.niche && item.niche !== state.player.niche && item.niche !== state.player.niche2)) continue;
    bonus += item.special ? specialBonus(item, state.player.day) : furnitureBonus(item);
  }
  return Math.min(homeBonusCap(findHome(state.owned.homeId).tier), bonus);
}

/**
 * Home factor (Milestone 5, decided Dec 14: better homes → more slots → niche
 * bonuses): every placed piece adds its bonus (niche pieces only for their
 * niche), capped by the home's tier (Milestone 7); the listing's perk adds to photos or videos.
 */
export function homeFactor(state: GameState, contentId: string): number {
  const home = findHome(state.owned.homeId);
  let bonus = furnitureBonusOf(state, state.owned.placed);
  const perk = home.perk;
  const photo = contentId === 'photo' || contentId === 'gifted';
  const video = contentId === 'short-video' || contentId === 'unboxing' || contentId === 'livestream';
  if (perk && ((perk.kind === 'photo' && photo) || (perk.kind === 'video' && video))) bonus += perk.value;
  return 1 + bonus;
}

export function equipmentFactor(state: GameState, contentId: string): number {
  const w = EQUIPMENT_WEIGHTS[contentId] ?? EQUIPMENT_WEIGHTS.photo;
  const q = (line: keyof typeof w) => EQUIPMENT_QUALITY[state.owned.equipment[line]] ?? 1;
  const total = w.camera + w.lighting + w.audio + w.editing || 1;
  return (w.camera * q('camera') + w.lighting * q('lighting') + w.audio * q('audio') + w.editing * q('editing')) / total;
}

export function wornIds(state: GameState): string[] {
  return Object.values(state.wardrobe.equipped).filter((id): id is string => Boolean(id));
}

/** Average grade factor of the worn pieces (D-06). */
export function gradeFactor(state: GameState): number {
  const ids = wornIds(state);
  if (!ids.length) return 1;
  return ids.reduce((sum, id) => {
    const item = findClothing(id);
    // Van finds are graded by rarity (v0.5).
    return sum + (item?.rarity ? VAN_GRADE_FACTOR[item.rarity] : GRADE_FACTOR[item?.grade ?? 'Basic'] ?? 1);
  }, 0) / ids.length;
}

/** Was this outfit posted too recently? (GDD 7.2, SD 4.4: the Fashion weakness) */
export function outfitRepeated(state: GameState): boolean {
  const ids = wornIds(state);
  if (!ids.length) return false;
  const today = state.player.day;
  return playerPosts(state).some((p) => {
    if (!p.outfitIds?.length || today - p.day > OUTFIT_REPEAT.days) return false;
    const same = ids.filter((id) => p.outfitIds!.includes(id)).length;
    return same / ids.length >= OUTFIT_REPEAT.overlap;
  });
}

/** Van Specials' own rules (Milestone 7, M7-10): what a special piece adds today. */
export function specialBonus(item: FurnitureItem, day: number): number {
  const e = VAN_SPECIAL_EFFECTS;
  const small = HOME_BONUS.furniture.small;
  switch (item.special) {
    case 'haunted': {
      const c = calendar(day);
      return small + (c.season === e.hauntedFrom.season && c.dayOfSeason >= e.hauntedFrom.dayOfSeason ? e.hauntedHalloween : 0);
    }
    case 'fertiliser':
      return e.fertiliserSteps[(day * 37) % e.fertiliserSteps.length];
    case 'mirror':
      return day % 2 === 1 ? e.mirrorOddDays : 0;
    case 'wheel':
      return small;
    default:
      return 0;
  }
}

/** The Studio set standing behind the filming spot, if the home has room for it (Milestone 7). */
export function activeStudioSet(state: GameState): StudioSet | undefined {
  if (findHome(state.owned.homeId).tier < STUDIO_SET_MIN_HOME_TIER) return undefined;
  return findStudioSet(state.owned.setUp);
}

/** Bandwagoning (TB-02): this tier's Heat and accusation chance when a post rides a trend at a mid-to-high match, else null. */
export function bandwagonFor(state: GameState, trend: TrendCompat): { heat: number; accuseChance: number } | null {
  if (!trend.rides || trend.score < BANDWAGON.minScore) return null;
  return BANDWAGON.byTier[getTier(state.player)] ?? null;
}

/**
 * Trend compatibility from content type, outfit style and location (D-02). Pose never counts. With more than one trend
 * known (a good Manager, ADR-105), a post rides only the one it fits best; they never add up.
 */
export function trendCompat(state: GameState, contentId: string, options: ComposerOptions): TrendCompat {
  const all = activeTrends(state).map((def) => compatWith(state, contentId, options, def));
  if (!all.length) return compatWith(state, contentId, options, undefined);
  return all.reduce((a, b) => (trendMultiplier(b) > trendMultiplier(a) ? b : a));
}

function compatWith(state: GameState, contentId: string, options: ComposerOptions, def: TrendDef | undefined): TrendCompat {
  const tag = def?.tag ?? state.trend.tag;
  const content = TREND_CONTENT.includes(contentId);
  // Dec 16 (M10 expansion): the outfit matches if the trend's style is among its styles.
  const outfit = def?.kind === 'style' && outfitStyles(state).includes(def.main);
  // A topic trend is ridden by choosing its topic in the niche's own content action.
  const main = def ? (def.kind === 'style' ? outfit : options.topic === def.main && (findContent(contentId)?.options.includes('topic') ?? false)) : false;
  // Milestone 7: a Studio set at home stands in for the places it shows (no reach, no Heat).
  const set = options.location === 'home' ? activeStudioSet(state) : undefined;
  const location = Boolean(def && (trendPlaces(options.location).some((p) => def.locations.includes(p)) || set?.standsFor.some((p) => def.locations.includes(p))));
  const pose = Boolean(def?.poses.includes(options.pose));
  const raw = (main ? TREND_WEIGHTS.main : 0) + (location ? TREND_WEIGHTS.location : 0) + (pose ? TREND_WEIGHTS.pose : 0);
  const score = content ? Math.min(1, raw) : 0;
  const today = state.player.day;
  const lower = tag.toLowerCase();
  const repeat = playerPosts(state).some((p) => p.trendTag?.toLowerCase() === `#${lower}` && today - p.day < TREND_REPEAT.days);
  return { tag, content, main, outfit, location, pose, score, rides: score > 0, trendDay: state.trend.dayOfTrend, repeat };
}

/** Multiplier on discovery from riding the trend: weight × day decay × repeat penalty. */
function trendMultiplier(t: TrendCompat): number {
  if (!t.rides) return 1;
  const decay = TREND_DAY_DECAY[t.trendDay] ?? TREND_DAY_DECAY[3];
  return 1 + TREND_DISCOVERY_BONUS * t.score * decay * (t.repeat ? TREND_REPEAT.bonusShare : 1);
}

/** Engagement measured from the last 7 days of posts (SD 2.13, D-05). 1 with no posts. */
export function measureEngagement(state: GameState): number {
  const today = state.player.day;
  const samples = playerPosts(state)
    .filter((p) => p.engagementSample !== undefined && today - p.day < ENGAGEMENT.windowDays)
    .map((p) => clamp(p.engagementSample!, ENGAGEMENT.sampleClamp));
  if (!samples.length) return 1;
  return round2(clamp(samples.reduce((a, b) => a + b, 0) / samples.length, [ENGAGEMENT.min, ENGAGEMENT.max]));
}

/** Would this be the third (or more) post of the same type in a row? */
function sameTypeRun(state: GameState, contentId: string): boolean {
  const last = playerPosts(state).slice(-(ENGAGEMENT.sameTypeRun - 1));
  return last.length === ENGAGEMENT.sameTypeRun - 1 && last.every((p) => p.actionId === contentId);
}

function shareRange(mode: PostMode): [number, number] {
  if (mode.kind === 'auto') return [AUTO_SHARE, AUTO_SHARE];
  const bonus = mode.bonus ?? 1;
  if (mode.stars !== undefined) return [STAR_SHARES[mode.stars] * bonus, STAR_SHARES[mode.stars] * bonus];
  return [Math.min(...Object.values(STAR_SHARES)) * bonus, Math.max(...Object.values(STAR_SHARES)) * bonus];
}

// ── Assess: the estimate (deterministic) ──────────────────────

/**
 * M11 S3 (S-D4): the agreed collab partner's effect on a Collab post. Their size lifts discovery
 * (×(1 + 0.5 × their followers ÷ yours), at most ×2); a poor reputation adds haters and Heat but also engagement.
 */
export function partnerEffect(state: GameState, contentId: string) {
  const collab = state.flaunt.collab;
  if (contentId !== 'collab' || !collab || collab.untilDay < state.player.day) return null;
  const partner = findCreator(collab.creatorId);
  if (!partner) return null;
  const theirs = state.flaunt.creators[partner.id]?.followers ?? 0;
  const reach = Math.min(PARTNER_EFFECT.max, 1 + (PARTNER_EFFECT.weight * theirs) / Math.max(1, getFollowers(state.player)));
  return { partner, reach, band: PARTNER_EFFECT.byBand[partner.repBand] };
}

/** v0.9 (ADR-086): a friend's raid on this livestream: their viewers find you, by their size against yours. */
export function raidEffect(state: GameState, contentId: string): { name: string; reach: number } | null {
  const raid = contentId === 'livestream' ? liveFavour(state, 'raid') : undefined;
  const who = raid && findCreator(raid.who);
  if (!who) return null;
  const theirs = state.flaunt.creators[who.id]?.followers ?? 0;
  return { name: who.handle, reach: Math.min(FAVOUR.raid.max, 1 + (FAVOUR.raid.weight * theirs) / Math.max(1, getFollowers(state.player))) };
}

export function assessPost(state: GameState, contentId: string, options: ComposerOptions, mode: PostMode): Assessment {
  const content = findContent(contentId) ?? CONTENT[0];
  const player = state.player;
  const followers = getFollowers(player);
  // Milestone 6: a post can be made for the secondary niche (SD 4.9), at 80% of its affinity.
  const primary = findNiche(player.niche);
  const secondary = options.forNiche === 'secondary' && player.niche2 ? findNiche(player.niche2) : null;
  const niche = secondary ?? primary;
  const affinity = niche.affinity[content.affinityKind];
  const location = findLocation(options.location);
  const tone = TONE[options.tone];
  const music = options.music && content.options.includes('music');

  const trend = trendCompat(state, content.id, options);
  const repeated = outfitRepeated(state);
  const factors: Factor[] = [];
  const add = (f: Factor) => { factors.push({ ...f, value: round2(f.value) }); return f.value; };

  // Quality and topic fit act on discovery (SD 2.3).
  const fAffinity = secondary
    ? add({ id: 'affinity', label: fill(FACTOR_LINES.secondNiche, { niche: secondary.name, dots: '●'.repeat(affinity) }), value: AFFINITY_FACTOR[affinity] ** SECONDARY_NICHE.affinityStrength, acts: 'discovery' })
    : add({ id: 'affinity', label: fill(FACTOR_LINES.niche, { dots: '●'.repeat(affinity) }), value: AFFINITY_FACTOR[affinity], acts: 'discovery' });
  // A post that suits both niches earns the hybrid bonus (SD 4.9).
  const hybrid = hybridTag(player.niche, player.niche2);
  const suitsBoth = player.niche2 && primary.affinity[content.affinityKind] >= 2 && findNiche(player.niche2).affinity[content.affinityKind] >= 2;
  const fHybrid = hybrid && suitsBoth ? add({ id: 'hybrid', label: `Hybrid: ${hybrid}`, value: SECONDARY_NICHE.hybridBonus, acts: 'discovery' }) : 1;
  // Trait (Milestone 6): Edgy reaches further with Spicy captions.
  const traitReach = options.tone === 'spicy' ? traitValue('spicyReach', player.trait, 1) : 1;
  const fTrait = traitReach !== 1 ? add({ id: 'trait', label: fill(FACTOR_LINES.trait, { trait: findTrait(player.trait)?.name ?? '' }), value: traitReach, acts: 'discovery' }) : 1;
  const fEquipment = add({ id: 'equipment', label: FACTOR_LINES.equipment, value: equipmentFactor(state, content.id), acts: 'discovery' });
  const fGrade = add({ id: 'grade', label: FACTOR_LINES.grade, value: gradeFactor(state), acts: 'discovery' });
  const fRepeat = repeated ? add({ id: 'outfit-repeat', label: FACTOR_LINES.repeat, value: OUTFIT_REPEAT.discovery, acts: 'discovery' }) : 1;
  const fTrend = trend.rides
    ? add({ id: 'trend', label: fill(trend.repeat ? FACTOR_LINES.trendAgain : FACTOR_LINES.trend, { tag: trend.tag ?? '', day: trend.trendDay }), value: trendMultiplier(trend), acts: 'discovery' })
    : 1;
  const fLocation = location.reach !== 1 ? add({ id: 'location', label: location.name, value: location.reach, acts: 'discovery' }) : 1;
  // Post fatigue (v0.5, decided Dec 15): each post after the first today reaches fewer new people.
  const postsToday = playerPosts(state).filter((p) => p.day === player.day && p.kind !== 'headline' && p.kind !== 'work').length;
  // ADR-086: a friend's second wind: this post counts as the day's first.
  const fFatigue = postsToday && !liveFavour(state, 'pep') ? add({ id: 'fatigue', label: fill(FACTOR_LINES.fatigue, { n: postsToday + 1 }), value: POST_FATIGUE[Math.min(POST_FATIGUE.length - 1, postsToday)], acts: 'discovery' }) : 1;
  // Milestone 5: the home (placed furniture, niche items, signature pieces, the listing's perk) and an Editor lift quality.
  const homeLift = homeFactor(state, content.id);
  const fHome = homeLift !== 1 ? add({ id: 'home', label: FACTOR_LINES.home, value: homeLift, acts: 'discovery' }) : 1;
  const editorLift = editorQuality(state);
  const fEditor = editorLift !== 1 ? add({ id: 'editor', label: FACTOR_LINES.editor, value: editorLift, acts: 'discovery' }) : 1;
  const partner = partnerEffect(state, content.id);
  const fPartner = partner && partner.reach !== 1 ? add({ id: 'partner', label: fill(FACTOR_LINES.collab, { who: partner.partner.handle }), value: partner.reach, acts: 'discovery' }) : 1;
  const raid = raidEffect(state, content.id);
  const fRaid = raid ? add({ id: 'raid', label: fill(FACTOR_LINES.raid, { who: raid.name }), value: raid.reach, acts: 'discovery' }) : 1;

  // ADR-087: Prime time, and what the last action left (still in work clothes, a friend in the picture).
  const mood = moodFor(state, 'content');
  const fSlot = mood === 'Evening' ? add({ id: 'slot', label: `${term('Evening')}: ${SLOT_MOODS.Evening.name}`, value: SLOT_MOOD.reach, acts: 'discovery' }) : 1;
  const carry = carryFor(state, 'content', mode.kind === 'manual');
  const carryReach = carry?.kind === 'uniform' ? CARRY.uniform.reach : carry?.kind === 'friend' ? CARRY.friend.reach : 1;
  const fCarry = carry && carryReach !== 1 ? add({ id: 'carry', label: carryName(carry), value: carryReach, acts: 'discovery' }) : 1;

  // ADR-089: there before the rival, and the part of a series people waited for.
  const fFirst = carriesSeries(content) && beatsRival(state, options.location) ? add({ id: 'first', label: fill(FACTOR_LINES.first, { who: rivalPerson(state).name }), value: RIVAL_MOVE.beatReach, acts: 'discovery' }) : 1;
  const part = carriesSeries(content) ? partFor(state, options) : undefined;
  const partLift = part && !partProblem(state, part, options) ? seriesReach(state, part.part) : 1;
  const fSeries = partLift !== 1 ? add({ id: 'series', label: fill(FACTOR_LINES.series, { n: part!.part }), value: partLift, acts: 'discovery' }) : 1;

  // ADR-122: a photo starring the pet. Everyone likes one; the next one too soon, less.
  const star = starOf(state, content.id, options);
  const fPet = star ? add({ id: 'pet', label: fill(starTired(state) ? FACTOR_LINES.petAgain : FACTOR_LINES.pet, { pet: petName(state, star.species) }), value: petPhotoReach(state, star.species), acts: 'discovery' }) : 1;

  // ADR-090: Hot Heat gets you noticed (the chances below); in Danger the feed hides you.
  const fDanger = getHeatBand(player) === 'Danger' ? add({ id: 'danger', label: FACTOR_LINES.danger, value: DANGER_REACH, acts: 'discovery' }) : 1;

  // Content, tone and sound act on the whole post.
  const fContent = content.likes !== 1 ? add({ id: 'content', label: content.name, value: content.likes, acts: 'all' }) : content.likes;
  const fTone = tone.likes !== 1 ? add({ id: 'tone', label: `${tx(options.tone[0].toUpperCase() + options.tone.slice(1), { wholesome: 'Wholesome', neutral: 'Netral', spicy: 'Spicy' }[options.tone])}: caption`, value: tone.likes, acts: 'all' }) : 1;
  const fSound = music ? add({ id: 'sound', label: FACTOR_LINES.sound, value: SOUND.likes, acts: 'all' }) : 1;
  const engagement = measureEngagement(state);
  const fEngagement = add({ id: 'engagement', label: FACTOR_LINES.engagement, value: engagement, acts: 'all' });
  const fBuzz = partner?.band ? add({ id: 'partner-buzz', label: fill(FACTOR_LINES.crowd, { who: partner.partner.handle, band: term(partner.partner.repBand) }), value: partner.band.engagement, acts: 'all' }) : 1;

  const followerBonus = NICHE_FOLLOWER_BONUS[niche.name]?.[content.id] ?? 1;
  if (followerBonus !== 1) add({ id: 'niche-strength', label: fill(FACTOR_LINES.strength, { niche: niche.name }), value: followerBonus, acts: 'followers' });
  // Rebuilding after a rebrand (SD 4.10): follower gains are slower for a while.
  const rebuilding = player.rebrand && player.day <= player.rebrand.rebuildUntil ? player.rebrand.rebuildMult : 1;
  if (rebuilding !== 1) add({ id: 'rebuilding', label: FACTOR_LINES.rebuilding, value: rebuilding, acts: 'followers' });

  const fans = player.fans;
  const followerPart = fans * followerReach(followers) * FAN_LIKE_RATE;
  const discoveryPart = discoveryBaseLikes(followers) * fAffinity * fEquipment * fGrade * fRepeat * fTrend * fLocation * fHome * fEditor * fHybrid * fTrait * fFatigue * fPartner * fRaid * fSlot * fCarry * fFirst * fSeries * fPet * fDanger;
  const whole = fContent * fTone * fSound * fEngagement * fBuzz;
  const likes = (followerPart + discoveryPart) * whole;
  const newFollowers = discoveryPart * followerConversion(followers) * content.fans * followerBonus * rebuilding * fTone * fEngagement * fBuzz;
  const ordinary = ordinaryLikes(followers, followers ? player.haters / followers : 0.25);

  let haterShare = BASE_HATER_SHARE + tone.haterShift + (repeated ? OUTFIT_REPEAT.haterShift : 0);
  haterShare = clamp(haterShare * (content.haters / Math.max(0.1, content.fans)) ** 0.25 + (partner?.band?.haterShift ?? 0), HATER_SHARE_LIMITS);
  if (carry?.kind === 'notes') haterShare = clamp(haterShare * CARRY.notes.haters, HATER_SHARE_LIMITS);

  const share = shareRange(mode);
  // ADR-087: at Night a post flops or flies, so its range is wide.
  const wild = mood === 'Night' ? SLOT_MOOD.night : undefined;
  const lo = share[0] * (wild ? wild.flop[0] : LUCK[0]);
  const hi = share[1] * (wild ? wild.fly[1] : LUCK[1]);
  const range = {
    likes: [Math.round(likes * lo), Math.round(likes * hi)] as [number, number],
    fans: [Math.round(newFollowers * lo * (1 - haterShare)), Math.round(newFollowers * hi * (1 - haterShare))] as [number, number],
    haters: [Math.round(newFollowers * lo * haterShare), Math.round(newFollowers * hi * haterShare)] as [number, number],
    views: content.views ? ([Math.round(likes * lo * VIEWS_PER_LIKE), Math.round(likes * hi * VIEWS_PER_LIKE)] as [number, number]) : undefined,
  };

  // Reach-level chances (SD 2.4).
  let mult = 1;
  if (trend.rides) mult *= REACH_MODIFIERS.trend;
  if (options.tone === 'spicy') mult *= REACH_MODIFIERS.spicy;
  if (getHeatBand(player) === 'Hot') mult *= REACH_MODIFIERS.hot;
  mult *= NICHE_REACH_MULT[primary.name] ?? 1;
  mult *= dueFor(state);
  const starLow = mode.kind === 'manual' && mode.stars === 3 ? REACH_MODIFIERS.threeStar : 1;
  const starHigh = mode.kind === 'manual' && (mode.stars === 3 || mode.stars === undefined) ? REACH_MODIFIERS.threeStar : 1;
  const chance = (base: number, cap: number, s: number) => Math.min(cap, base * mult * s);
  // ADR-122: the pet's personality makes one kind of post go Popular more often.
  const perk = petPostPerk(state, content, options);
  const crowd = (carry?.kind === 'high' ? CARRY.high.popular : 1) * perk;
  const chances = {
    popular: [chance(REACH_CHANCES.popular, REACH_CAPS.popular, starLow * crowd), chance(REACH_CHANCES.popular, REACH_CAPS.popular, starHigh * crowd)] as [number, number],
    viral: [chance(REACH_CHANCES.viral, REACH_CAPS.viral, starLow), chance(REACH_CHANCES.viral, REACH_CAPS.viral, starHigh)] as [number, number],
    mega: [chance(REACH_CHANCES.mega, REACH_CAPS.mega, starLow), chance(REACH_CHANCES.mega, REACH_CAPS.mega, starHigh)] as [number, number],
  };

  // Heat: one entry per source, each with its own trouble type (SD 3.7).
  const heat: HeatEntry[] = [];
  const heatMult = (t: TroubleType) => (NICHE_HEAT_MULT[primary.name]?.all ?? 1) * (NICHE_HEAT_MULT[primary.name]?.[t] ?? 1);
  if (options.tone === 'spicy') heat.push({ points: Math.round(TONE.spicy.heat * heatMult(TONE.spicy.trouble)), trouble: TONE.spicy.trouble, label: tx('Spicy caption', 'Caption Spicy') });
  // ADR-086: with a friend's pass, the landmark's guard looks the other way.
  const passed = location.id === 'landmark' && Boolean(liveFavour(state, 'pass'));
  if (location.heat && !passed) heat.push({ points: Math.round(location.heat.points * heatMult(location.heat.trouble)), trouble: location.heat.trouble, label: location.name });
  if (music) heat.push({ points: Math.round(SOUND.heat * heatMult(SOUND.trouble)), trouble: SOUND.trouble, label: FACTOR_LINES.sound });
  // v0.5: some topics carry Heat (a harsh prank burns).
  const topicHeat = options.topic && content.options.includes('topic') ? TOPIC_HEAT[options.topic] : undefined;
  if (topicHeat) heat.push({ points: Math.round(topicHeat.points * heatMult(topicHeat.trouble)), trouble: topicHeat.trouble, label: tx(`${options.topic} topic`, `Topik ${term(options.topic ?? '')}`) });
  // Dec 15 (TB-02): from Influencer, riding a trend hard looks like bandwagoning.
  const band = bandwagonFor(state, trend);
  if (band) heat.push({ points: Math.round(band.heat * heatMult('Outrage')), trouble: 'Outrage', label: tx('Jumping on every trend', 'Ikut-ikutan tren') });
  if (partner?.band) heat.push({ points: Math.round(partner.band.heat * heatMult('Outrage')), trouble: 'Outrage', label: fill(FACTOR_LINES.collab, { who: partner.partner.handle }) });
  // Lead, Dec 17: posting in your underwear or topless.
  const bare = undressedHeat(state);
  if (bare) heat.push(bare);

  const tags = [`content:${content.id}`, ...(location.tag && !passed ? [location.tag] : []), ...(music ? [SOUND.tag] : []), ...(repeated ? ['outfit:repeated'] : [])];

  return {
    content,
    mode,
    affinity,
    trend,
    outfitRepeated: repeated,
    share,
    expected: { likes, newFollowers, haterShare, ordinaryLikes: ordinary },
    range,
    chances,
    heat,
    tags,
    factors,
    engagement,
  };
}

// ── Roll: the result (the only randomness) ────────────────────

export function rollPost(state: GameState, contentId: string, options: ComposerOptions, mode: PostMode, rng: Rng): PostOutcome {
  const a = assessPost(state, contentId, options, mode);
  const followers = getFollowers(state.player);
  const share = a.share[0];
  const factors = [...a.factors];
  if (mode.kind === 'auto') factors.push({ id: 'share', label: FACTOR_LINES.automatic, value: share, acts: 'all' });
  else factors.push({ id: 'share', label: `Mini-game ${'★'.repeat(mode.stars ?? 3) || '0★'}`, value: share, acts: 'all' });

  // The reach level (one roll).
  const r = rng();
  const c = a.chances;
  const reach: Reach = r < c.mega[0] ? 'mega' : r < c.mega[0] + c.viral[0] ? 'viral' : r < c.mega[0] + c.viral[0] + c.popular[0] ? 'popular' : 'ordinary';

  // Luck inside the range.
  const roll = rng();
  // ADR-087: at Night, the lower half of the roll flops and the upper half flies. ADR-122: with a Sneaky pet, more of it flies.
  const half = 0.5 / petPerk(state, 'Sneaky');
  const night = moodFor(state, 'content') === 'Night' ? (roll < half ? 'flop' : 'fly') : undefined;
  const [from, to] = night ? SLOT_MOOD.night[night] : LUCK;
  const luck = from + (night === 'flop' ? roll / half : night ? (roll - half) / (1 - half) : roll) * (to - from);
  if (night) factors.push({ id: 'slot', label: NIGHT_WORDS[night], value: round2(luck), acts: 'all' });
  const ordinaryLikes = a.expected.likes * share * luck;
  let newFollowers = a.expected.newFollowers * share * luck;
  let likesFinal = ordinaryLikes;
  let haterShare = night === 'flop' ? clamp(a.expected.haterShare + SLOT_MOOD.night.flopHaters, HATER_SHARE_LIMITS) : a.expected.haterShare;

  if (reach === 'popular') {
    likesFinal = ordinaryLikes * POPULAR_LIKES_MULT;
    newFollowers *= REACH_FOLLOWERS_MULT.popular;
  }
  if (reach === 'viral' || reach === 'mega') {
    const spec = reach === 'viral' ? VIRAL_LIKES : MEGA_LIKES;
    likesFinal = Math.max(spec.min, followers * (spec.low + rng() * (spec.high - spec.low)));
    // Likes are uncapped; followers are not: at most a third of the gap to the next tier.
    const gap = tierProgress(state.player).needed || followers;
    newFollowers = Math.min(newFollowers * REACH_FOLLOWERS_MULT[reach], gap * VIRAL_FOLLOWER_CAP_SHARE);
    haterShare = clamp(haterShare + VIRAL_HATER_SHIFT, HATER_SHARE_LIMITS);
  }

  likesFinal = Math.round(likesFinal);
  const total = Math.round(newFollowers);
  const haters = Math.round(total * haterShare);
  const fans = total - haters;
  const comments = Math.round(likesFinal * COMMENTS.perLike + haters * COMMENTS.perHater);

  // Engagement sample: this post against an ordinary one, without the engagement it used (SD 2.13).
  const ordinaryComments = a.expected.ordinaryLikes * COMMENTS.perLike;
  let sample =
    (likesFinal / Math.max(0.01, a.engagement) + comments * ENGAGEMENT.commentWeight) /
    Math.max(1, a.expected.ordinaryLikes + ordinaryComments * ENGAGEMENT.commentWeight);
  if (sameTypeRun(state, a.content.id)) sample *= ENGAGEMENT.sameTypePenalty;
  if (a.outfitRepeated) sample *= OUTFIT_REPEAT.engagement;

  return {
    reach,
    likesFinal,
    views: a.content.views ? likesFinal * VIEWS_PER_LIKE : undefined,
    fans,
    haters,
    comments,
    night,
    heat: a.heat,
    tags: [...a.tags, ...(a.trend.rides ? [`trend:${a.trend.tag.toLowerCase()}`] : [])],
    share,
    engagementSample: round2(sample),
    factors,
    trend: a.trend,
    outfitIds: wornIds(state),
  };
}

// ── Posts by others, and event posts (Milestone 3) ────────────

export type SidePost = { likes: number; reach: Reach; views?: number; commentCount: number };

/** ADR-104: how much likelier a hit is after a run of ordinary posts (1 = no run). The feed is newest first. */
export function dueFor(state: GameState): number {
  const mine = state.flaunt.feed.filter((p) => p.author === 'player' && p.engagementSample !== undefined);
  const hit = mine.findIndex((p) => p.reach !== 'ordinary');
  return Math.min(REACH_DUE.most, 1 + (hit < 0 ? mine.length : hit) * REACH_DUE.perPost);
}

/**
 * Likes for a post that isn't a content action: another creator's post
 * (on their followers) or an event or headline post (on the player's).
 * Same curve, luck and reach levels as the player's content, without the
 * player's personal factors (equipment, outfit, stars, engagement), so
 * Flaunt never runs a second likes model (SD 2.11: "event posts follow
 * the same rules as any post"). The tone carries an outcome's mood.
 */
export function rollSidePost(followers: number, rng: Rng, opts: { tone?: keyof typeof TONE; video?: boolean } = {}): SidePost {
  const tone = TONE[opts.tone ?? 'neutral'];
  const spicy = opts.tone === 'spicy' ? REACH_MODIFIERS.spicy : 1;
  const r = rng();
  const mega = REACH_CHANCES.mega;
  const viral = Math.min(REACH_CAPS.viral, REACH_CHANCES.viral * spicy);
  const popular = Math.min(REACH_CAPS.popular, REACH_CHANCES.popular * spicy);
  const reach: Reach = r < mega ? 'mega' : r < mega + viral ? 'viral' : r < mega + viral + popular ? 'popular' : 'ordinary';
  const luck = LUCK[0] + rng() * (LUCK[1] - LUCK[0]);
  let likes = ordinaryLikes(followers) * tone.likes * luck;
  if (reach === 'popular') likes *= POPULAR_LIKES_MULT;
  if (reach === 'viral') likes = Math.max(VIRAL_LIKES.min, followers * (VIRAL_LIKES.low + rng() * (VIRAL_LIKES.high - VIRAL_LIKES.low)));
  if (reach === 'mega') likes = Math.max(MEGA_LIKES.min, followers * (MEGA_LIKES.low + rng() * (MEGA_LIKES.high - MEGA_LIKES.low)));
  const rounded = Math.round(likes);
  // Spicy outcomes draw the haters' comments (SD 2.11: a clap-back draws lots of comments).
  const haterComments = opts.tone === 'spicy' ? rounded * COMMENTS.perLike * 2 : 0;
  return { likes: rounded, reach, views: opts.video ? rounded * VIEWS_PER_LIKE : undefined, commentCount: Math.round(rounded * COMMENTS.perLike + haterComments) };
}
