// ─────────────────────────────────────────────────────────────
// ECONOMY SIMULATION (Milestone 5): plays seeded careers through the
// real day commands, with nothing given for free: gear, homes and
// staff are bought only when the policy can pay. Reports money and
// pace for the scenarios the M5 audit listed.
//   grinder      2 posts + the best job each day, buys nothing
//   balanced     buys the cheapest next upgrade once it keeps a week of costs in hand
//   gear-first   equipment before homes
//   home-first   homes before equipment
//   early-team   hires every role as soon as a staff tier opens
//   overspender  buys anything the moment the money is there (no buffer)
// Milestone 7 adds three spending styles on top of balanced's gear, homes and staff:
//   decorator    also fills every slot with the best furniture it can afford (niche items, signature steps)
//   trend-chaser also buys and wears the trending style (best grade it can afford), buys
//                Studio sets, and shoots where and how the trend wants
//   gambler      also spends a tenth of its spare money on Van boxes and uses what comes out
//   all-rounder  decorator and trend-chaser together: the engaged player
// Team pass (v0.5): balanced with a restricted team, to price each role:
//   solo, moderator-only, editor-only, manager-only
// Run: npm run simulate:economy   (add -- --days 448 --seeds 3)
// ─────────────────────────────────────────────────────────────

import { DAYS_PER_YEAR, FOLLOWER_TIERS } from '../src/config/gameConfig';
import { JOBS, type JobDef } from '../src/data/actions';
import { OFFERS } from '../src/data/creators';
import { EQUIPMENT_LINES } from '../src/data/equipment';
import { findEvent } from '../src/data/events';
import { HOMES, LISTINGS, findHome } from '../src/data/homes';
import {
  chooseEventOption,
  continueAfterCelebration,
  continueAfterEvent,
  continueAfterResult,
  finishMiniGame,
  finishModeration,
  moderateManually,
  goToSleep,
  moderateAutomatically,
  startAction,
  startNextDay,
} from '../src/game/commands';
import { applyToOffer } from '../src/game/flaunt';
import { fitsSlot, moveHome, placeItem } from '../src/game/home';
import { CLOTHING, GRADES, findClothing, inStock, type WardrobeSlot } from '../src/data/clothing';
import { FURNITURE, VAN_CATEGORY, findFurniture, furnitureBonus } from '../src/data/furniture';
import type { AnchorId } from '../src/data/homes';
import type { LocationId } from '../src/data/locations';
import { STUDIO_SETS, STUDIO_SET_MIN_HOME_TIER } from '../src/data/studioSets';
import { findTrend } from '../src/data/trends';
import { BOX_TIERS } from '../src/data/van';
import { vanThing } from '../src/data/vanItems';
import { equip } from '../src/game/style';
import { seededRng } from '../src/game/rng';
import {
  activeContracts,
  choiceAvailable,
  getDailyFixedCosts,
  getFollowers,
  getHouseholdTax,
  getTier,
  getWeeklyCosts,
  hasReachedTier,
  jobPay,
  livingCostPerSlot,
  meetsRequirements,
  offerFit,
  slotsLeft,
} from '../src/game/selectors';
import { buyBox, buyClothing, buyEquipment, buyFurniture, buyStudioSet, openBox, storePrice } from '../src/game/shopping';
import { candidatesFor, hire } from '../src/game/team';
import { hiringFee } from '../src/game/staff';
import { createInitialState, getState, updateState } from '../src/game/store';
import type { GameState } from '../src/game/types';

/**
 * Milestone 6: mini-games report a score (0–1). A practised, careful player
 * scores 0.45–0.95: mostly two stars, about a third of the time three.
 */
const playScore = () => 0.45 + Math.random() * 0.5;

type Policy = 'grinder' | 'balanced' | 'gear-first' | 'home-first' | 'early-team' | 'overspender' | 'decorator' | 'trend-chaser' | 'gambler' | 'all-rounder' | 'solo' | 'moderator-only' | 'editor-only' | 'manager-only';
const POLICIES: Policy[] = ['grinder', 'balanced', 'gear-first', 'home-first', 'early-team', 'overspender', 'decorator', 'trend-chaser', 'gambler', 'all-rounder', 'solo', 'moderator-only', 'editor-only', 'manager-only'];
/** Policies that shop like balanced for gear, homes and staff. */
const LIKE_BALANCED: Policy[] = ['balanced', 'decorator', 'trend-chaser', 'gambler', 'all-rounder', 'solo', 'moderator-only', 'editor-only', 'manager-only'];
/** Team pass: which roles a balanced-style policy hires (solo hires none). */
const HIRES: Partial<Record<Policy, string[]>> = { solo: [], 'moderator-only': ['Moderator'], 'editor-only': ['Editor'], 'manager-only': ['Manager'] };

const arg = (name: string, fallback: number) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? Number(process.argv[i + 1]) : fallback;
};
const DAYS = arg('days', DAYS_PER_YEAR * 4);
const SEEDS = arg('seeds', 3);
const TIERS = FOLLOWER_TIERS.map((t) => t.name);

function dailyCosts(s: GameState): number {
  return livingCostPerSlot(s) * 4 + getDailyFixedCosts(s) + getHouseholdTax(s) + getWeeklyCosts(s) / 7;
}

function settle() {
  for (let i = 0; i < 40; i++) {
    const f = getState().flow;
    if (f.phase === 'result') continueAfterResult();
    else if (f.phase === 'celebration' || f.phase === 'milestone') continueAfterCelebration();
    else if (f.phase === 'event') {
      if (f.chosen === null) {
        // A careful player: prefers gains, avoids Heat and haters (as M4's "strong" policy).
        const ev = findEvent(f.eventId)!;
        const opts = ev.choices.map((c, i) => ({ c, i })).filter(({ c }) => choiceAvailable(getState().player, c));
        const score = (c: (typeof opts)[number]['c']) => (c.size?.fans ?? 0) - 1.2 * (c.size?.haters ?? 0) - (c.change.heat ?? 0) / 5 + (c.change.money ?? 0) / Math.max(200, dailyCosts(getState()) * 3) - (c.moneyRange ? 0.5 : 0);
        chooseEventOption(opts.reduce((b, o) => (score(o.c) > score(b.c) ? o : b)).i);
      } else continueAfterEvent();
    } else return;
  }
}

function bestJob(s: GameState, maxSlots: number): JobDef | undefined {
  return JOBS.filter((j) => j.slots <= maxSlots && meetsRequirements(s.player, j.requires) && (!j.niche || j.niche === s.player.niche))
    .sort((a, b) => jobPay(s, b) / b.slots - jobPay(s, a) / a.slots)[0];
}

/** What to buy next: equipment (cheapest next tier among lines) or the cheapest home of the next tier. */
function nextPurchase(s: GameState, policy: Policy): { kind: 'gear' | 'home'; id: string; price: number } | null {
  const gear = EQUIPMENT_LINES.map((l) => ({ kind: 'gear' as const, id: l.id, price: l.tiers[s.owned.equipment[l.id] + 1]?.price ?? Infinity })).sort((a, b) => a.price - b.price)[0];
  const tier = findHome(s.owned.homeId).tier;
  const nextHome = LISTINGS.filter((h) => h.tier === tier + 1).sort((a, b) => a.price - b.price)[0];
  const home = nextHome ? { kind: 'home' as const, id: nextHome.id, price: nextHome.price - Math.round(findHome(s.owned.homeId).price * 0.5) } : null;
  const options = [gear, home].filter((o): o is NonNullable<typeof o> => !!o && Number.isFinite(o.price));
  if (policy === 'gear-first') return gear && Number.isFinite(gear.price) ? gear : home;
  if (policy === 'home-first') return home ?? (Number.isFinite(gear.price) ? gear : null);
  return options.sort((a, b) => a.price - b.price)[0] ?? null;
}

function shop(policy: Policy) {
  if (policy === 'grinder') return;
  for (let guard = 0; guard < 6; guard++) {
    const s = getState();
    if (policy === 'early-team' || (LIKE_BALANCED.includes(policy) && getTier(s.player) !== 'Nobody')) {
      for (const role of ['Moderator', 'Editor', 'Manager'] as const) {
        if (s.owned.team.some((m) => m.role === role)) continue;
        if (HIRES[policy] && !HIRES[policy]!.includes(role)) continue;
        if (LIKE_BALANCED.includes(policy) && role !== 'Moderator' && !['Influencer', 'Celebrity', 'Icon'].includes(getTier(s.player))) continue;
        const c = candidatesFor(s, role)[0];
        if (c && s.player.money > hiringFee(c) + (policy === 'early-team' ? 0 : dailyCosts(s) * 10)) hire(c);
      }
    }
    const st = getState();
    const p = nextPurchase(st, policy);
    if (!p) return;
    const buffer = policy === 'overspender' ? 0 : dailyCosts(st) * 7 + 50;
    if (st.player.money < p.price + buffer) return;
    if (p.kind === 'gear') buyEquipment(p.id as never);
    else moveHome(p.id);
  }
}

// ── Milestone 7 spending styles ──

const buffer = (s: GameState) => dailyCosts(s) * 7 + 50;

/** Decorator: fill empty slots with the best piece it can afford; move signature pieces up a step. */
function decorate() {
  for (let guard = 0; guard < 8; guard++) {
    const s = getState();
    const home = findHome(s.owned.homeId);
    const spare = s.player.money - buffer(s);
    let best: { anchor: AnchorId; id: string; gain: number; price: number } | null = null;
    for (const slot of home.slots) {
      const placedId = s.owned.placed[slot.anchor];
      const placed = placedId ? findFurniture(placedId) : undefined;
      const current = placed ? furnitureBonus(placed) : 0;
      for (const f of FURNITURE) {
        if (f.category === VAN_CATEGORY || (f.niche && f.niche !== s.player.niche) || !fitsSlot(f, slot, home)) continue;
        const price = storePrice(s, 'furniture', f.price);
        const gain = furnitureBonus(f) - current;
        if (gain <= 0.001 || price > spare) continue;
        if (!best || gain / Math.max(1, price) > best.gain / Math.max(1, best.price)) best = { anchor: slot.anchor, id: f.id, gain, price };
      }
    }
    if (!best) return;
    buyFurniture(best.id);
    placeItem(best.anchor, best.id);
  }
}

/** Trend-chaser: wear the trending style, best grade it can afford; buy a Studio set when there's room. */
function chaseTrend() {
  const s = getState();
  const def = findTrend(s.player.niche, s.trend.tag);
  if (def?.kind === 'style') {
    const style = def.main;
    const mine = (st: GameState) => st.wardrobe.owned.map((id) => findClothing(id)!).filter((c) => c && c.style.toLowerCase() === style);
    if (mine(s).length < 2) {
      const shop = CLOTHING.filter((c) => c.style.toLowerCase() === style && inStock(c, s.player.day) && !s.wardrobe.owned.includes(c.id) && hasReachedTier(s.player, GRADES.find((g) => g.grade === c.grade)!.minTier))
        .sort((a, b) => b.price - a.price);
      for (const c of shop) {
        const st = getState();
        if (mine(st).length >= 2) break;
        if (storePrice(st, 'clothing', c.price) <= st.player.money - buffer(st)) buyClothing(c.id);
      }
    }
    const pieces = mine(getState());
    if (pieces.length) {
      for (const slot of Object.keys(getState().wardrobe.equipped) as WardrobeSlot[]) equip(slot, null);
      for (const c of pieces) equip(c.slot, c.id);
    }
  }
  const st = getState();
  if (findHome(st.owned.homeId).tier >= STUDIO_SET_MIN_HOME_TIER) {
    const set = STUDIO_SETS.find((x) => !st.owned.sets.includes(x.id) && x.id === 'green-screen') ?? STUDIO_SETS.find((x) => !st.owned.sets.includes(x.id));
    if (set && !st.owned.sets.includes('green-screen') && storePrice(st, 'equipment', set.price) <= st.player.money - buffer(st)) buyStudioSet(set.id);
  }
}

/** Where and how the trend-chaser shoots today. */
function trendOptions(s: GameState) {
  const def = findTrend(s.player.niche, s.trend.tag);
  const set = s.owned.setUp ? STUDIO_SETS.find((x) => x.id === s.owned.setUp) : undefined;
  const homeMatch = def && (def.locations.includes('home') || (findHome(s.owned.homeId).tier >= STUDIO_SET_MIN_HOME_TIER && set?.standsFor.some((p) => def.locations.includes(p))));
  const safe = def?.locations.find((l) => l === 'park' || l === 'thrift');
  return { tone: 'neutral' as const, pose: def?.poses[0] ?? 'Stand', location: (homeMatch || !safe ? 'home' : safe) as LocationId, music: false };
}

/** Gambler: a tenth of spare money on the dearest box it can afford; uses the pulls. */
function gamble() {
  const s = getState();
  const spare = s.player.money - buffer(s);
  const tier = [...BOX_TIERS].reverse().find((t) => t.price <= spare / 10);
  if (!tier) return;
  buyBox(tier.id);
  openBox(tier.id);
  const st = getState();
  const pull = st.van.lastPull;
  const thing = pull ? vanThing(pull.name) : null;
  if (!thing || pull?.duplicate) return;
  if (thing.kind === 'furniture') {
    const home = findHome(st.owned.homeId);
    const f = findFurniture(thing.id)!;
    const slot = home.slots.filter((sl) => fitsSlot(f, sl, home)).sort((a, b) => (st.owned.placed[a.anchor] ? 1 : 0) - (st.owned.placed[b.anchor] ? 1 : 0))[0];
    const placed = slot && st.owned.placed[slot.anchor] ? findFurniture(st.owned.placed[slot.anchor]!) : undefined;
    if (slot && (!placed || furnitureBonus(placed) < furnitureBonus(f))) placeItem(slot.anchor, f.id);
  } else if (thing.kind === 'clothing') {
    const c = findClothing(thing.id)!;
    equip(c.slot, c.id);
  }
}

function contracts() {
  const s = getState();
  for (const o of OFFERS) {
    if (!o.contract || s.flaunt.offers[o.id]) continue;
    if (offerFit(s, o) !== 'low' && activeContracts(s).length === 0) applyToOffer(o.id);
  }
}

type Run = { tierDays: Record<string, number>; debtDays: number; daily: { tier: string; income: number; costs: number; net: number }[]; endMoney: number; endFollowers: number; home: string; gear: number; team: number };

function career(policy: Policy, seed: number): Run {
  Math.random = seededRng(seed);
  updateState(() => ({ ...createInitialState('new'), eventQueue: [] }));
  const tierDays: Record<string, number> = {};
  const daily: Run['daily'] = [];
  let debtDays = 0;
  for (let d = 0; d < DAYS; d++) {
    settle();
    shop(policy);
    if (policy === 'decorator' || policy === 'all-rounder') decorate();
    if (policy === 'trend-chaser' || policy === 'all-rounder') chaseTrend();
    if (policy === 'gambler') gamble();
    contracts();
    // Two posts (photo, manual 3★; a short video once Micro); the rest of the slots go to the best job,
    // or to Brand deal posts while a contract's goal is behind.
    let posts = 0;
    for (let guard = 0; guard < 6 && getState().flow.phase === 'idle' && slotsLeft(getState()) > 0; guard++) {
      const s = getState();
      const contract = activeContracts(s)[0];
      const behind = contract && (s.flaunt.offers[contract.id].progress ?? 0) < contract.contract!.posts;
      if (behind && slotsLeft(s) >= 1) startAction('brand-deal', 'auto', { tone: 'neutral', pose: 'Stand', location: 'home', music: false, offerId: contract.id });
      else if (posts < 2) {
        const video = posts === 1 && getTier(s.player) !== 'Nobody';
        if (video) startAction('short-video', 'auto');
        else { startAction('photo', 'manual', policy === 'trend-chaser' || policy === 'all-rounder' ? trendOptions(s) : { tone: 'neutral', pose: 'Stand', location: 'home', music: false }); finishMiniGame(playScore()); }
        posts++;
      } else {
        const j = bestJob(s, slotsLeft(s));
        if (!j) break;
        if (j.slots > slotsLeft(s)) break;
        startAction(j.id, 'manual'); finishMiniGame(playScore());
      }
      settle();
    }
    if (getState().flow.phase === 'idle') goToSleep();
    // Team pass: the player plays Comment Duty like any mini-game (manual moderation); with nothing to moderate, Automatic.
    if (getState().flow.phase === 'moderation') {
      moderateManually();
      if (getState().flow.phase === 'moderating') finishModeration(playScore());
      else moderateAutomatically();
    }
    settle();
    const s = getState();
    if (s.flow.phase === 'tally') {
      const t = s.flow.tally;
      const costs = t.livingCosts + t.fixedCosts + t.weeklyCosts + t.tax;
      daily.push({ tier: getTier(s.player), income: t.income, costs, net: t.income - costs });
      if (t.moneyEnd < 0) debtDays++;
      startNextDay();
    }
    const tier = getTier(getState().player);
    if (tierDays[tier] === undefined) tierDays[tier] = getState().player.day;
  }
  const e = getState();
  return { tierDays, debtDays, daily, endMoney: e.player.money, endFollowers: getFollowers(e.player), home: findHome(e.owned.homeId).name, gear: Object.values(e.owned.equipment).reduce((a, b) => a + b + 1, 0) / 4, team: e.owned.team.length };
}

const median = (xs: number[]) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : NaN);
const money = (v: number) => (Number.isNaN(v) ? '–' : `$${Math.round(v).toLocaleString('en-US')}`);

console.log(`Economy simulation: ${DAYS} days (${(DAYS / DAYS_PER_YEAR).toFixed(1)} years), ${SEEDS} seeds per policy, gear and homes bought, no money floor.\n`);
console.log('policy        Micro  Rising  Influ.  Celeb.  debt days  end money     followers   home / gear tier / staff');
const all: Record<string, Run[]> = {};
for (const policy of POLICIES) {
  const runs = Array.from({ length: SEEDS }, (_, i) => career(policy, 3_000 + i));
  all[policy] = runs;
  const td = (t: string) => {
    const xs = runs.map((r) => r.tierDays[t]).filter((x): x is number => x !== undefined);
    return xs.length === SEEDS ? String(Math.round(xs.reduce((a, b) => a + b, 0) / SEEDS)) : `${xs.length}/${SEEDS}`;
  };
  const r0 = runs[0];
  console.log(
    `${policy.padEnd(13)}${td('Micro').padStart(6)}${td('Rising').padStart(8)}${td('Influencer').padStart(8)}${td('Celebrity').padStart(8)}` +
      `${String(Math.round(runs.reduce((s, r) => s + r.debtDays, 0) / SEEDS)).padStart(11)}${money(median(runs.map((r) => r.endMoney))).padStart(14)}${Math.round(median(runs.map((r) => r.endFollowers))).toLocaleString('en-US').padStart(12)}   ${r0.home} / ${r0.gear.toFixed(1)} / ${r0.team}`,
  );
}

for (const who of ['balanced', 'all-rounder'] as const) {
  console.log(`\n${who === 'balanced' ? 'Balanced player' : 'All-rounder (Milestone 7)'}, by tier: median daily income, costs, expense share, and how much income swings (middle 80% of days)`);
  console.log('tier         days  income    costs    share   income 10th–90th pct   days with net < 0');
  for (const t of TIERS) {
    const rows = all[who].flatMap((r) => r.daily.filter((d) => d.tier === t));
    if (!rows.length) continue;
    const inc = rows.map((r) => r.income).sort((a, b) => a - b);
    const p = (q: number) => inc[Math.floor(q * (inc.length - 1))];
    const mi = median(inc);
    const mc = median(rows.map((r) => r.costs));
    console.log(`${t.padEnd(11)}${String(rows.length).padStart(6)}${money(mi).padStart(9)}${money(mc).padStart(9)}${`${Math.round((mc / Math.max(1, mi)) * 100)}%`.padStart(8)}   ${`${money(p(0.1))} – ${money(p(0.9))}`.padEnd(22)}${`${Math.round((rows.filter((r) => r.net < 0).length / rows.length) * 100)}%`.padStart(8)}`);
  }
}
console.log('\nSD 3.5 pace (free gear, M1 model): Micro 5 · Rising 30 · Influencer 115 · Celebrity 360. Decided Dec 14: with bought gear, pacing is slower.');
