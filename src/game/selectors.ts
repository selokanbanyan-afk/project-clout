import { tx } from '../text/language';
import { term } from '../text/terms';
import type { AdContractId } from '../data/adContracts';
import { UNDRESSED_HEAT } from '../config/contentConfig';
import { TYPICAL_DAILY_INCOME } from '../config/eventsConfig';
// ─────────────────────────────────────────────────────────────
// SELECTORS: values worked out from the state, not stored in it.
// e.g. followers = fans + haters; Heat = its four sub-totals.
// (Two copies of a number can drift apart, so we store one.)
// ─────────────────────────────────────────────────────────────

import { findStudioSet } from '../data/studioSets';
import {
  DAY_SLOTS,
  DAYS_PER_SEASON,
  DAYS_PER_WEEK,
  DAYS_PER_YEAR,
  FOLLOWER_TIERS,
  HEAT_ARROW_POINTS,
  HEAT_BANDS,
  HEAT_MAX,
  PETS_UNLOCK_DAY,
  SEASONS,
  TROUBLE_TYPES,
  type HeatBand,
  type ReputationBand,
  type TierName,
  type TroubleType,
} from '../config/gameConfig';
import { findAction, type JobDef, type Requirements, type ContentDef } from '../data/actions';
import { trendPlaces, type LocationId } from '../data/locations';
import { brandPiece, findClothing, itemStyles } from '../data/clothing';
import { OFFERS, findOffer, type OfferDef } from '../data/creators';
import { EQUIPMENT_LINES, equipmentTier } from '../data/equipment';
import { findFurniture } from '../data/furniture';
import { findHome } from '../data/homes';
import { findNiche } from '../data/niches';
import { traitValue } from '../data/traits';
import { BRAND_PIECE, FIRST_DAYS, GAMING_DONATIONS, TRAVEL_RULES, TREND_TIMING } from '../config/contentConfig';
import { findPet } from '../data/pets';
import { staffInRole, managerPay, staffWage } from './staff';
import { activeTrends } from './trendsNow';
import { JOB_GRADES } from '../data/jobGrades';
import { AD_CONTRACT, AD_REVENUE, CONTRACTS, FAME_PAY, FAN_TIPS, JOB_PAY_BY_TIER, JOB_PAY_FLOOR, LIVING_COST_PER_SLOT, MONETISATION_FROM, ROYALTIES, SHOUTOUT_PAY_PER_FOLLOWER, TAX_RATE_BY_HOME_TIER } from '../config/economyConfig';
import type { EventChoice } from '../data/events';

/** Does a band meet a requirement list? Notorious counts as Infamous (Milestone 4, decided Dec 14). */
export function bandMeets(band: ReputationBand, list: readonly ReputationBand[]): boolean {
  return list.includes(band) || (band === 'Notorious' && list.includes('Infamous'));
}

/** Can the player take this event choice? Reputation and Heat conditions (SD 8.4, 9.10). */
/** Can the day still give the slots a choice takes? Never the Night (ADR-104). */
export function slotsAllow(state: GameState, choice: EventChoice): boolean {
  return !choice.costSlots || state.day.slotIndex + choice.costSlots <= NIGHT_INDEX;
}

export function choiceAvailable(player: PlayerStats, choice: EventChoice): boolean {
  if (choice.requires && !bandMeets(player.reputationBand, choice.requires)) return false;
  const heat = getHeat(player);
  if (choice.heatMin !== undefined && heat < choice.heatMin) return false;
  if (choice.heatMax !== undefined && heat > choice.heatMax) return false;
  return true;
}
import { partOpen, trendFrom } from './features';
import type { GameState, PlayerStats } from './types';

// ── Audience ──

export function getFollowers(player: PlayerStats): number {
  return player.fans + player.haters;
}

export function getTier(player: PlayerStats): TierName {
  return tierFor(getFollowers(player));
}

export function tierFor(followers: number): TierName {
  let tier: TierName = FOLLOWER_TIERS[0].name;
  for (const t of FOLLOWER_TIERS) if (followers >= t.minFollowers) tier = t.name;
  return tier;
}

export function hasReachedTier(player: PlayerStats, required: TierName): boolean {
  const order = FOLLOWER_TIERS.map((t) => t.name as TierName);
  return order.indexOf(getTier(player)) >= order.indexOf(required);
}

/** Progress from the current tier's line to the next: 0–1, and the next tier's name. */
export function tierProgress(player: PlayerStats): { next: string | null; fraction: number; needed: number } {
  const followers = getFollowers(player);
  const index = FOLLOWER_TIERS.findIndex((t) => t.name === getTier(player));
  const current = FOLLOWER_TIERS[index];
  const next = FOLLOWER_TIERS[index + 1];
  if (!next) return { next: null, fraction: 1, needed: 0 };
  return {
    next: next.name,
    fraction: (followers - current.minFollowers) / (next.minFollowers - current.minFollowers),
    needed: next.minFollowers - followers,
  };
}

export function haterShare(player: PlayerStats): number {
  const followers = getFollowers(player);
  return followers ? player.haters / followers : 0;
}

/** Niche × reputation archetype (SD 4.7). */
export function getArchetype(player: PlayerStats): string {
  return findNiche(player.niche).archetypes[player.reputationBand];
}

// ── Heat (SD 3.6) ──

export function getHeat(player: PlayerStats): number {
  return Math.min(HEAT_MAX, TROUBLE_TYPES.reduce((sum, t) => sum + player.trouble[t], 0));
}

export function heatBandFor(heat: number): HeatBand {
  let band: HeatBand = HEAT_BANDS[0].name;
  for (const b of HEAT_BANDS) if (heat >= b.min) band = b.name;
  return band;
}

export function getHeatBand(player: PlayerStats): HeatBand {
  return heatBandFor(getHeat(player));
}

/** The main trouble type: the largest sub-total. */
export function mainTrouble(player: PlayerStats): TroubleType | null {
  let best: TroubleType | null = null;
  for (const t of TROUBLE_TYPES) if (player.trouble[t] > 0 && (!best || player.trouble[t] > player.trouble[best])) best = t;
  return best;
}

// ── Calendar (SD 9.6): 112-day years, four 28-day seasons, 7-day weeks ──

export function calendar(day: number) {
  const year = Math.floor((day - 1) / DAYS_PER_YEAR) + 1;
  const dayOfYear = ((day - 1) % DAYS_PER_YEAR) + 1;
  const seasonIndex = Math.floor((dayOfYear - 1) / DAYS_PER_SEASON);
  const dayOfSeason = ((dayOfYear - 1) % DAYS_PER_SEASON) + 1;
  const dayOfWeek = ((day - 1) % DAYS_PER_WEEK) + 1;
  return {
    year,
    season: SEASONS[seasonIndex],
    dayOfSeason,
    dayOfWeek,
    seasonFraction: dayOfSeason / DAYS_PER_SEASON,
    label: `${term(SEASONS[seasonIndex])} ${dayOfSeason}, ${tx('Year', 'Tahun')} ${year}`,
    weeklyCostsDue: dayOfWeek === DAYS_PER_WEEK,
  };
}

export function petsUnlocked(state: GameState): boolean {
  return state.player.day >= PETS_UNLOCK_DAY;
}

// ── Requirements and slots ──

export function meetsRequirements(player: PlayerStats, requires?: Requirements): boolean {
  if (!requires) return true;
  if (requires.tier && !hasReachedTier(player, requires.tier)) return false;
  if (requires.reputation && !bandMeets(player.reputationBand, requires.reputation)) return false;
  return true;
}

/**
 * A content type's requirements for this creator (Milestone 6):
 * Travel gets Brand deals one tier early (its strength).
 */
export function contentRequirements(player: PlayerStats, content: { id: string; requires?: Requirements }): Requirements | undefined {
  const r = content.requires;
  if (content.id !== 'brand-deal' || player.niche !== TRAVEL_RULES.niche || !r?.tier) return r;
  const i = FOLLOWER_TIERS.findIndex((t) => t.name === r.tier);
  return { ...r, tier: FOLLOWER_TIERS[Math.max(0, i - 1)].name };
}

export function describeRequirements(requires?: Requirements): string {
  if (!requires) return tx('None', 'Tidak ada');
  const parts: string[] = [];
  if (requires.tier) parts.push(`${term(requires.tier)}+`);
  if (requires.reputation) parts.push(requires.reputation.map(term).join(tx(' or ', ' atau ')));
  return parts.join(' · ');
}

/** Why a content type is locked (null = open), and where the player can sort it out. */
export type ContentLock = { why: string; fix?: 'van' | 'creators' | 'offers' };

/**
 * A locked content type stays in the list, greyed, with this reason (ADR-079). Running out of slots is not a
 * lock: that is about today, not the action.
 */
export function contentLock(state: GameState, content: ContentDef): ContentLock | null {
  if (content.niche && content.niche !== state.player.niche && content.niche !== state.player.niche2) return { why: tx(`${content.niche} niche only`, `Khusus niche ${term(content.niche)}`) };
  const requires = contentRequirements(state.player, content);
  if (!meetsRequirements(state.player, requires)) return { why: tx(`Unlocks at ${describeRequirements(requires)}`, `Terbuka di ${describeRequirements(requires)}`) };
  if (content.id === 'unboxing' && !Object.values(state.van.boxes).some((n) => n > 0)) return { why: tx('Needs a box from the Van', 'Butuh kotak dari Van'), fix: 'van' };
  if (content.id === 'collab' && !(state.flaunt.collab && state.flaunt.collab.untilDay >= state.player.day)) return { why: tx('Needs a creator who said yes', 'Butuh kreator yang sudah setuju'), fix: 'creators' };
  if (content.id === 'brand-deal' && !activeContracts(state).length) return { why: tx('Needs a brand contract', 'Butuh kontrak brand'), fix: 'offers' };
  if (content.id === 'gifted' && !acceptedOffers(state).length) return { why: tx('Needs a gift offer', 'Butuh tawaran hadiah'), fix: 'offers' };
  return null;
}

/**
 * Why the game itself refuses to start an action (null = allowed). The interface greys these out too,
 * but the rule lives here so no screen or shortcut can skip it: tier and reputation requirements,
 * a niche's own content and jobs, and specials that haven't been opened.
 */
export function actionBlockedReason(state: GameState, actionId: string): string | null {
  const action = findAction(actionId);
  if (!action) return tx('Unknown action', 'Aksi tidak dikenal');
  const ownNiche = (niche?: string) => !niche || niche === state.player.niche || niche === state.player.niche2;
  if (action.kind === 'content') {
    return contentLock(state, action.def)?.why ?? null;
  } else if (action.kind === 'job') {
    if (!ownNiche(action.def.niche)) return tx(`${action.def.niche} niche only`, `Khusus niche ${term(action.def.niche ?? '')}`);
    if (!meetsRequirements(state.player, action.def.requires)) return describeRequirements(action.def.requires);
  } else if (action.kind === 'special') {
    if (!state.specials.includes(actionId)) return tx('Not open yet', 'Belum terbuka');
  }
  return null;
}

export const NIGHT_INDEX = DAY_SLOTS.length - 1;

/** Slots left for actions today. While tonight's moderation is scheduled, Night is taken. */
export function slotsLeft(state: GameState): number {
  const usable = state.day.moderation === 'scheduled' ? NIGHT_INDEX : DAY_SLOTS.length;
  return Math.max(0, usable - state.day.slotIndex);
}

// ── Money ──

/** Charged every night: the home's daily cost, equipment upkeep, furniture upkeep. */
export function getDailyFixedCosts(state: GameState): number {
  const home = findHome(state.owned.homeId).dailyCost;
  const equipment = EQUIPMENT_LINES.reduce((sum, line) => sum + (equipmentTier(line.id, state.owned.equipment[line.id])?.upkeep ?? 0), 0);
  const furniture = Object.values(state.owned.placed).reduce((sum, id) => sum + (id ? findFurniture(id)?.upkeep ?? 0 : 0), 0);
  return home + equipment + furniture;
}

/** Living costs per slot, by the creator's tier (Milestone 5, E-6: scales steeply). */
export function livingCostPerSlot(state: GameState): number {
  return Math.round(LIVING_COST_PER_SLOT[getTier(state.player)] * traitValue('livingCost', state.player.trait, 1));
}

/** Household value: the home's price plus every piece of furniture owned, placed or stored (Milestone 5), and Studio sets (Milestone 7). */
export function householdValue(state: GameState): number {
  const home = findHome(state.owned.homeId).price;
  const items = [...Object.values(state.owned.placed), ...state.owned.storage];
  const sets = (state.owned.sets ?? []).reduce((sum, id) => sum + (findStudioSet(id)?.price ?? 0), 0);
  return home + sets + items.reduce((sum, id) => sum + (id ? findFurniture(id)?.price ?? 0 : 0), 0);
}

/** Tonight's household tax, like The Sims' bills: household value × the home's tax rate (Milestone 5). */
export function getHouseholdTax(state: GameState): number {
  const home = findHome(state.owned.homeId);
  const rate = home.taxRate ?? TAX_RATE_BY_HOME_TIER[home.tier - 1] ?? 0;
  return Math.round(householdValue(state) * rate);
}

/** Charged on day 7 of each week: team wages and pet food. */
export function getWeeklyCosts(state: GameState): number {
  const wages = state.owned.team.reduce((sum, m) => sum + staffWage(m), 0);
  const food = state.owned.pets.reduce((sum, p) => sum + (findPet(p.species)?.weeklyFood ?? 0), 0);
  return wages + food;
}

// ── Income (Milestone 5) ──

/** From 5K followers, follower-based income starts (decided Dec 14). */
export function isMonetised(player: PlayerStats): boolean {
  return getFollowers(player) >= MONETISATION_FROM;
}

/** How much more a "fame" job pays at this audience size: 1 below 5K, then (followers / 5K) ^ exponent. */
export function fameMultiplier(player: PlayerStats): number {
  const f = getFollowers(player);
  return f < MONETISATION_FROM ? 1 : (f / MONETISATION_FROM) ** FAME_PAY.exponent;
}

/** A job's pay at 2 stars for this creator: by tier for everyday jobs, by followers for fame jobs. */
export function jobPay(state: GameState, job: JobDef): number {
  const byTier = job.id in JOB_GRADES ? JOB_PAY_BY_TIER[getTier(state.player)] : 1;
  const pay = job.pay * Math.max(byTier, job.fame ? fameMultiplier(state.player) : 1);
  // v0.9 (ADR-082): a job always beats the living costs of the slots it takes.
  const floor = job.slots * livingCostPerSlot(state) * JOB_PAY_FLOOR;
  return Math.round(Math.max(pay, floor) * traitValue('jobPay', state.player.trait, 1));
}

/** Royalties (v0.9, ADR-082): what old posts earn tonight, a share of the day's living costs. 0 below 5K followers. */
export function royalties(state: GameState): number {
  if (!isMonetised(state.player)) return 0;
  const { next, fraction } = tierProgress(state.player);
  const share = ROYALTIES.from + (ROYALTIES.to - ROYALTIES.from) * (next ? Math.min(1, Math.max(0, fraction)) : 1);
  return Math.round(DAY_SLOTS.length * livingCostPerSlot(state) * share);
}

/** Ad revenue for a video's views (decided Dec 14: video posts only, from 5K followers). */
export function adRevenue(state: GameState, views: number | undefined): number {
  if (!views || !isMonetised(state.player)) return 0;
  return Math.round((views / 1000) * AD_REVENUE.perThousandViews);
}

/** v0.9 (ADR-103): what fans tip for a post while the account earns no ad money yet. `stars` undefined = Auto-post. */
export function fanTips(state: GameState, stars: number | undefined, reach: 'ordinary' | 'popular' | 'viral' | 'mega' = 'ordinary'): number {
  if (isMonetised(state.player)) return 0;
  const base = stars === undefined ? FAN_TIPS.auto : FAN_TIPS.byStars[stars] ?? 0;
  return Math.round(base * (reach === 'ordinary' ? 1 : reach === 'popular' ? FAN_TIPS.popular : FAN_TIPS.viral));
}

/** The ad contract running now (ADR-104), if any. */
export function adContractNow(state: GameState): { id: AdContractId; until: number } | undefined {
  const c = state.progress.adContract;
  return c && state.player.day <= c.until ? c : undefined;
}

/** What a contract pays for one post: by tier, the kind of sponsor, how far the post went and how well it was made (1 = an average post). */
export function adContractPay(state: GameState, id: AdContractId, made = 1, reach: 'ordinary' | 'popular' | 'viral' | 'mega' = 'ordinary'): number {
  return Math.round(AD_CONTRACT.perPost[getTier(state.player)] * AD_CONTRACT[id][reach] * made);
}

/** Donations on every stream, from 5K followers, by the stream's hearts. Gaming's strength (Milestone 6) is its better rate. */
export function streamDonations(state: GameState, likes: number): number {
  if (!isMonetised(state.player)) return 0;
  return Math.round((likes / 1000) * (state.player.niche === GAMING_DONATIONS.niche ? GAMING_DONATIONS.perThousandLikes : GAMING_DONATIONS.otherPerThousandLikes));
}

/** Travel's weakness (Milestone 6): every post costs this much to make. */
export function productionCost(state: GameState): number {
  if (state.player.niche !== TRAVEL_RULES.niche) return 0;
  return TRAVEL_RULES.productionCost[getTier(state.player)] ?? 0;
}

/** One-off offer pay (a paid shout-out): the larger of its base fee and its per-follower fee, lifted by a Manager. */
export function offerPay(state: GameState, offer: OfferDef): number {
  if (!offer.pay) return 0;
  const scaled = Math.max(offer.pay, getFollowers(state.player) * (offer.payPerFollower ?? SHOUTOUT_PAY_PER_FOLLOWER));
  return Math.round(scaled * managerPay(state) * nicheBrandMult(state) * brandPieceMult(state, offer.brandId));
}

/** Milestone 7 (M7-08): wearing a brand's own piece adds a small share to that brand's pay. */
export function wearsBrandPiece(state: GameState, brandId: string): boolean {
  const piece = brandPiece(brandId);
  return Boolean(piece && Object.values(state.wardrobe.equipped).includes(piece.id));
}

export function brandPieceMult(state: GameState, brandId: string): number {
  return wearsBrandPiece(state, brandId) ? 1 + BRAND_PIECE.bonus : 1;
}

/** Travel's strength: bigger sponsor deals (Milestone 6). */
export function nicheBrandMult(state: GameState): number {
  return state.player.niche === TRAVEL_RULES.niche ? TRAVEL_RULES.brandPayMult : 1;
}

/** A brand contract's nightly fee: followers × its rate, lifted by a Manager. */
export function contractFee(state: GameState, offer: OfferDef): number {
  if (!offer.contract) return 0;
  // Milestone 7: a contract post made today in the brand's piece lifts tonight's fee a little.
  const piece = state.flaunt.offers[offer.id]?.pieceDay === state.player.day ? 1 + BRAND_PIECE.bonus : 1;
  return Math.round(getFollowers(state.player) * offer.contract.feePerFollower * managerPay(state) * nicheBrandMult(state) * piece);
}

/** How many brand contracts can run at once (a Manager adds one). */
export function contractSlots(state: GameState): number {
  return CONTRACTS.slots + (staffInRole(state, 'Manager') ? CONTRACTS.managerExtraSlots : 0);
}

export function activeContracts(state: GameState): OfferDef[] {
  return OFFERS.filter((o) => o.contract && state.flaunt.offers[o.id]?.status === 'active');
}

// ── Outfit and trend ──

/** The outfit's main style: the most common style tag among equipped pieces. */
/**
 * The outfit's styles (Dec 16, M10 expansion: an item can have several styles). Every worn item counts once
 * for each style it carries; the outfit's styles are the ones the most items share (ties all count).
 */
export function outfitStyles(state: GameState): string[] {
  const counts: Record<string, number> = {};
  for (const id of Object.values(state.wardrobe.equipped)) {
    const item = id ? findClothing(id) : undefined;
    if (item) for (const st of itemStyles(item)) counts[st] = (counts[st] ?? 0) + 1;
  }
  const top = Math.max(0, ...Object.values(counts));
  return top ? Object.keys(counts).filter((k) => counts[k] === top) : [];
}

/** The outfit's leading style, for display: the first of its styles. */
export function outfitStyle(state: GameState): string | null {
  return outfitStyles(state)[0] ?? null;
}

export function wearsTrend(state: GameState): boolean {
  const styles = outfitStyles(state);
  return activeTrends(state).some((def) => def.kind === 'style' && styles.includes(def.main));
}

/** Does a shooting location suit today's trend? (v0.5: from data/trends.ts; trendCompat in game/performance.ts.) */
export function locationFitsTrend(state: GameState, location: LocationId): boolean {
  return Boolean(trendOfPlace(state, location));
}
/** ADR-105: which of today's trends a place, a pose, a piece of clothing or a topic suits (its tag, or undefined). */
export const trendOfPlace = (state: GameState, location: LocationId) => activeTrends(state).find((d) => trendPlaces(location).some((p) => d.locations.includes(p)))?.tag;
export const trendOfPose = (state: GameState, pose: string) => activeTrends(state).find((d) => d.poses.includes(pose))?.tag;
export const trendOfTopic = (state: GameState, topic: string) => activeTrends(state).find((d) => d.kind === 'topic' && d.main === topic)?.tag;
export const trendOfItem = (state: GameState, item: { style: string; styles?: string[] }) => activeTrends(state).find((d) => d.kind === 'style' && (item.styles ?? [item.style.toLowerCase()]).includes(d.main))?.tag;

/** Does a pose suit today's trend? (v0.5: poses count, decided Dec 15.) */
export function poseFitsTrend(state: GameState, pose: string): boolean {
  return Boolean(trendOfPose(state, pose));
}

/** Today's trend topic, when the trend is about a topic (a genre, a prank, a dish, a workout). */
export function trendTopic(state: GameState): string | null {
  return activeTrends(state).find((d) => d.kind === 'topic')?.main ?? null;
}

// ── Flaunt ──

/** Placeholder fit rating for a brand offer (SD 2.10): low, good or great. */
export function offerFit(state: GameState, offer: OfferDef): 'low' | 'good' | 'great' {
  const p = state.player;
  if (!hasReachedTier(p, offer.minTier)) return 'low';
  const heatOk = ['Calm', 'Buzzing'].includes(getHeatBand(p));
  switch (offer.fitRule) {
    case 'family':
      return ['Beloved', 'Relatable'].includes(p.reputationBand) ? (heatOk ? 'great' : 'good') : 'low';
    case 'fashion-trend':
      return p.niche === 'Fashion' ? (wearsTrend(state) ? 'great' : 'good') : 'low';
    case 'edgy':
      return bandMeets(p.reputationBand, ['Controversial', 'Infamous']) ? 'good' : 'low';
    case 'couture':
      return heatOk && p.niche === 'Fashion' ? 'good' : 'low';
    case 'reviewer':
      return 'low';
  }
}

/** Accepted one-off offers waiting to be posted as a Gifted post (contracts are separate). */
export function acceptedOffers(state: GameState): OfferDef[] {
  return OFFERS.filter((o) => !o.contract && state.flaunt.offers[o.id]?.status === 'accepted');
}

export function newFeedCount(state: GameState): number {
  if (!partOpen(state, 'people')) return 0;
  // Newest first. Posts from the calm first days never count (ADR-076), so day 3 doesn't open with a pile.
  return state.flaunt.feed.slice(0, Math.max(0, state.flaunt.feed.length - state.flaunt.seen)).filter((p) => p.day >= FIRST_DAYS.newsFrom).length;
}

export function findOfferStatus(state: GameState, offerId: string) {
  return state.flaunt.offers[offerId] ?? { status: 'open' as const };
}

export { findOffer };

// ── Event hints (SD 9.10) ──

function arrows(n: number): string {
  return n === 1 ? '▲' : n === 2 ? '▲▲' : '▲▲▲';
}

function sizeOfHeat(points: number): number {
  const v = Math.abs(points);
  return v <= HEAT_ARROW_POINTS[1] ? 1 : v <= HEAT_ARROW_POINTS[2] ? 2 : 3;
}

/**
 * What a choice says before it is made (lead, Dec 28; ADR-104): only what it takes from the player for certain, a fixed
 * price or slots. What comes of it is never shown: it is told after choosing.
 */
export function choiceCost(choice: EventChoice, player?: PlayerStats): { money?: string; slots?: number } {
  const pays = (choice.change.money ?? 0) + (choice.pay && player ? payFor(player, choice.pay) : 0);
  return { money: pays < 0 && !choice.hiddenCost ? `$${(-pays).toLocaleString('en-US')}` : undefined, slots: choice.costSlots };
}

/** Days of a typical day's income at the player's tier, as money in round numbers (ADR-118). */
export function payFor(player: PlayerStats, days: number): number {
  const raw = Math.abs(days) * TYPICAL_DAILY_INCOME[getTier(player)];
  const step = raw < 100 ? 5 : raw < 1_000 ? 10 : raw < 10_000 ? 100 : 1_000;
  return Math.sign(days) * Math.max(step, Math.round(raw / step) * step);
}

// ── Profile ──

/** Handle rules (placeholder): 3–20 letters, numbers, "." or "_", shown with a leading @. */
export function checkHandle(raw: string): { handle: string; error: string | null } {
  const name = raw.trim().replace(/^@+/, '');
  const handle = `@${name}`;
  if (name.length < 3) return { handle, error: tx('At least 3 characters.', 'Minimal 3 karakter.') };
  if (name.length > 20) return { handle, error: tx('At most 20 characters.', 'Maksimal 20 karakter.') };
  if (!/^[A-Za-z0-9._]+$/.test(name)) return { handle, error: tx('Only letters, numbers, "." and "_".', 'Hanya huruf, angka, "." dan "_".') };
  return { handle, error: null };
}

/** Heat change as arrows (▲ to ▲▲▲, ▼ to ▼▼▼): the exact number stays in Flaunt Stats. */
export function heatArrows(points: number): string {
  const a = arrows(sizeOfHeat(points));
  return points < 0 ? a.replace(/▲/g, '▼') : a;
}

/** The day the next trend starts (TREND_TIMING, Dec 16): today when one is running. */
export function nextTrendDay(state: GameState): number {
  return state.trend.tag ? state.player.day : comingTrendDay(state);
}

/** The day the trend after this one starts, whether or not one is running. */
export function comingTrendDay(state: GameState): number {
  const { day } = state.player;
  const from = trendFrom(state);
  if (day < from) return from;
  const every = TREND_TIMING.everyDays;
  return day + (every - ((day - from) % every));
}

/** Does this item count for today's style trend? (Items can carry several styles, Dec 16.) */
export function itemRidesTrend(state: GameState, item: { style: string; styles?: string[] }): boolean {
  return Boolean(trendOfItem(state, item));
}

/** Is the player out in their underwear (lead, Dec 17)? 'topless', 'underwear', 'both' or null. */
export function undressed(state: GameState): 'topless' | 'underwear' | 'both' | null {
  const w = state.wardrobe.equipped;
  const dress = Boolean(w.Dresses);
  const top = dress || Boolean(w.Tops) || Boolean(w.Outerwear);
  const bottom = dress || Boolean(w.Bottoms);
  return !top && !bottom ? 'both' : !top ? 'topless' : !bottom ? 'underwear' : null;
}

/** The Heat entry for going out undressed, or null. */
export function undressedHeat(state: GameState): { points: number; trouble: 'Legal'; label: string } | null {
  const u = undressed(state);
  if (!u) return null;
  const label = u === 'both' ? tx('Out in your underwear, no top', 'Keluar memakai dalaman, tanpa atasan') : u === 'topless' ? tx('Out without a top', 'Keluar tanpa atasan') : tx('Out in your underwear', 'Keluar memakai dalaman');
  return { points: UNDRESSED_HEAT[u], trouble: UNDRESSED_HEAT.trouble, label };
}
