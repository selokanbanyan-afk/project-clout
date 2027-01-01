// ─────────────────────────────────────────────────────────────
// PLAY STYLES (v0.9, ADR-090): whole careers played with the game's own
// commands, one row for each way of playing, to see whether one of them
// wins too easily. Everything counts: slots, hangouts, favours, going
// out, the rival, series and the post left cooking overnight.
//
//   npm run simulate:styles                     every style, 224 days, 4 careers
//   npm run simulate:styles -- focused,social   only these
//   --days 900 --seeds 6                        longer, or more careers
//   --without series,rival,cook,favours,slots,lean   leave parts out, to see what each one adds
//
// "×" compares the followers at the end with `everyday`. No UI.
// ─────────────────────────────────────────────────────────────

import { AFFINITY_FACTOR } from '../src/config/contentConfig';
import { CARRY, SLOT_MOOD } from '../src/config/slotConfig';
import { HANGOUT_SPOTS } from '../src/data/hangouts';
import { CONTENT, JOBS, type JobDef, type ToneId } from '../src/data/actions';
import { OFFERS } from '../src/data/creators';
import { EQUIPMENT_LINES } from '../src/data/equipment';
import { findEvent } from '../src/data/events';
import { findMoment, landing } from '../src/data/hangoutMoments';
import { LISTINGS, findHome } from '../src/data/homes';
import type { LocationId } from '../src/data/locations';
import { findNiche } from '../src/data/niches';
import { findSeries } from '../src/data/series';
import { PERSONALITIES } from '../src/data/personalities';
import {
  DEFAULT_OPTIONS, askFavour, askHangout, chooseEventOption, chooseOuting, continueAfterCelebration, continueAfterEvent, continueAfterResult, finishMiniGame,
  finishModeration, goToSleep, moderateAutomatically, moderateManually, skipTonightsModeration, startAction, startNextDay,
} from '../src/game/commands';
import { favourOf } from '../src/game/favours';
import { applyToOffer, collabOdds, requestCollab, toggleLike } from '../src/game/flaunt';
import { chooseDateEnding, hangoutDecline, hangoutPeople, reactToMoment, spotState } from '../src/game/hangouts';
import { moveHome } from '../src/game/home';
import { replyToMessage, repliesFor } from '../src/game/inbox';
import { goOut, outingChoiceLock, findOuting, outingsNow } from '../src/game/outings';
import { leaveCooking, overnightPosts } from '../src/game/overnight';
import { beatsRival, rivalPlan } from '../src/game/rivalMove';
import { seededRng } from '../src/game/rng';
import {
  activeContracts, choiceAvailable, contentRequirements, getDailyFixedCosts, getFollowers, getHeat, getHouseholdTax, getTier, getWeeklyCosts,
  jobPay, livingCostPerSlot, meetsRequirements, offerFit, slotsLeft,
} from '../src/game/selectors';
import { ME, follows } from '../src/game/social';
import { peopleYouMayKnow } from '../src/game/socialView';
import { toggleFollow } from '../src/game/network';
import { chooseCliff, cliffsOpen, newSeriesLock, partProblem, seriesIdeas, seriesPart } from '../src/game/series';
import { buyEquipment } from '../src/game/shopping';
import { hiringFee } from '../src/game/staff';
import { createInitialState, getState, updateState } from '../src/game/store';
import { candidatesFor, hire } from '../src/game/team';
import type { ComposerOptions, GameState } from '../src/game/types';

/**
 * A day is four letters: P post, J job, H hangout, O go out, M moderate the comments
 * (a post once a Moderator does it), - rest.
 * (A letter that can't be done falls back to a post, or a job for J.)
 */
type Style = {
  days: string[];
  tone: ToneId;
  /** Mini-games won like this (0–1); none = Automatic. */
  skill?: [low: number, high: number];
  events: 'careful' | 'drama' | 'random';
  use: { /** Follows and likes people, answers follow-backs; 'collab' also asks for collabs. */ people?: boolean | 'collab'; series?: boolean; rival?: boolean; cook?: ToneId | 'best'; favours?: boolean };
};
const EVERYTHING = { people: 'collab', series: true, rival: true, cook: 'best', favours: true } as const;

const STYLES: Record<string, Style> = {
  // The yardstick: two posts and a job, comments at night, a little of everything else now and then.
  everyday: { days: ['PJPM', 'PJPM', 'HPPM'], tone: 'neutral', skill: [0.45, 0.95], events: 'careful', use: { people: true, series: true } },
  poster: { days: ['PPPM'], tone: 'neutral', skill: [0.45, 0.95], events: 'careful', use: {} },
  nightowl: { days: ['PJPP'], tone: 'neutral', skill: [0.45, 0.95], events: 'careful', use: {} },
  worker: { days: ['JJPM'], tone: 'neutral', skill: [0.45, 0.95], events: 'careful', use: {} },
  social: { days: ['HPPM'], tone: 'neutral', skill: [0.45, 0.95], events: 'careful', use: { people: 'collab', favours: true } },
  explorer: { days: ['OPPM', 'POPM'], tone: 'neutral', skill: [0.45, 0.95], events: 'careful', use: { people: true, rival: true } },
  focused: { days: ['PJPM', 'PPPM', 'HPPM'], tone: 'neutral', skill: [0.7, 1], events: 'careful', use: EVERYTHING },
  spicy: { days: ['PJPM'], tone: 'spicy', skill: [0.45, 0.95], events: 'drama', use: { cook: 'spicy' } },
  sweet: { days: ['PJPM', 'HPPM'], tone: 'wholesome', skill: [0.45, 0.95], events: 'careful', use: { people: true, series: true } },
  // Two that try to break it: a collab in every slot, and no brakes at all.
  collabs: { days: ['PPPM'], tone: 'neutral', skill: [0.45, 0.95], events: 'careful', use: { people: 'collab' } },
  burner: { days: ['PPPP'], tone: 'spicy', skill: [0.45, 0.95], events: 'drama', use: { cook: 'spicy' } },
  lazy: { days: ['PJP-', 'JJP-'], tone: 'neutral', events: 'random', use: {} },
};

const value = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const DAYS = Number(value('days') ?? 224);
const SEEDS = Number(value('seeds') ?? 4);
const WITHOUT = new Set((value('without') ?? '').split(','));
const picked = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : Object.keys(STYLES);

if (WITHOUT.has('slots')) {
  Object.assign(SLOT_MOOD, { bond: 0, jobPay: 1, reach: 1, night: { flop: [0.8, 1], fly: [1, 1.2], flopHaters: 0 } });
  Object.assign(CARRY, { uniform: { reach: 1, bond: 0 }, buzz: { jobPay: 1 }, friend: { reach: 1 }, coffee: { easier: 0 }, notes: { haters: 1 }, high: { popular: 1 } });
}
if (WITHOUT.has('lean')) for (const p of Object.values(PERSONALITIES)) for (const k of Object.keys(p.leans)) p.leans[k as keyof typeof p.leans] = 1;

const dailyCosts = (s: GameState) => livingCostPerSlot(s) * 4 + getDailyFixedCosts(s) + getHouseholdTax(s) + getWeeklyCosts(s) / 7;
const skillOf = (st: Style) => (st.skill ? st.skill[0] + Math.random() * (st.skill[1] - st.skill[0]) : 0.5);
/** Which ways of using v0.9's extras actually happened, counted per career. */
let used: Record<string, number> = {};
const count = (what: string) => { used[what] = (used[what] ?? 0) + 1; };

/** Play on through results, events and celebrations until the player is free again. */
function settle(st: Style, rnd: () => number) {
  for (let i = 0; i < 80; i++) {
    const f = getState().flow;
    if (f.phase === 'result') {
      const h = f.result.hangout;
      const moment = findMoment(h?.moment);
      if (h && moment && h.pick === undefined) {
        // Knows them by now: mostly the right reaction.
        const lands = moment.choices.map((c) => landing(moment, c.react, h.with));
        reactToMoment(rnd() < 0.7 ? lands.indexOf('love') : Math.floor(rnd() * 3));
      } else if (h?.endings && !h.ending) chooseDateEnding('hug');
      if (cliffsOpen(getState())) {
        // The ending whose next part can simply be made: a place or a vibe before a time of day or a friend.
        const now = getState().series!.now!;
        const easy = findSeries(now.id)!.turns[now.made - 1].findIndex((t) => t.need.place || t.need.tone);
        chooseCliff(Math.max(0, easy));
      }
      continueAfterResult();
    } else if (f.phase === 'celebration' || f.phase === 'milestone' || f.phase === 'chapter') continueAfterCelebration();
    else if (f.phase === 'event') {
      if (f.chosen !== null) { continueAfterEvent(); continue; }
      const options = findEvent(f.eventId)!.choices.map((c, at) => ({ c, at })).filter(({ c }) => choiceAvailable(getState().player, c));
      if (!options.length) { continueAfterEvent(); continue; }
      const score = ({ c }: (typeof options)[number]) => st.events === 'careful'
        ? (c.size?.fans ?? 0) - 1.2 * (c.size?.haters ?? 0) - (c.change.heat ?? 0) / 5 + (c.change.money ?? 0) / Math.max(200, dailyCosts(getState()) * 3)
        : (c.size?.fans ?? 0) + (c.size?.haters ?? 0) + (c.change.heat ?? 0) / 4;
      chooseEventOption(st.events === 'random' ? options[Math.floor(rnd() * options.length)].at : options.reduce((b, o) => (score(o) > score(b) ? o : b)).at);
    } else if (f.phase === 'minigame') finishMiniGame(skillOf(st));
    else return;
  }
}

function bestJob(s: GameState): JobDef | undefined {
  return JOBS.filter((j) => j.slots === 1 && meetsRequirements(s.player, j.requires) && (!j.niche || j.niche === s.player.niche)).sort((a, b) => jobPay(s, b) - jobPay(s, a))[0];
}

/** The best post for this niche; the second best every other time. */
function contentFor(s: GameState, n: number) {
  const affinity = findNiche(s.player.niche).affinity as Record<string, 1 | 2 | 3>;
  const list = CONTENT
    .filter((c) => !c.conditional && c.id !== 'brand-deal' && c.id !== 'collab' && c.slots === 1 && (!c.niche || c.niche === s.player.niche) && meetsRequirements(s.player, contentRequirements(s.player, c)))
    .sort((a, b) => (AFFINITY_FACTOR[affinity[b.affinityKind] ?? 2] ?? 1) * b.fans - (AFFINITY_FACTOR[affinity[a.affinityKind] ?? 2] ?? 1) * a.fans);
  return list[Math.min(n % 2, list.length - 1)];
}

function act(st: Style, id: string, options: ComposerOptions) {
  startAction(id, st.skill ? 'manual' : 'auto', options);
  if (getState().flow.phase === 'minigame') finishMiniGame(skillOf(st));
}

function makePost(st: Style, n: number) {
  const s = getState();
  let options: ComposerOptions = { ...DEFAULT_OPTIONS, tone: st.tone };
  const contract = activeContracts(s)[0];
  if (contract && (s.flaunt.offers[contract.id].progress ?? 0) < contract.contract!.posts) { act(st, 'brand-deal', { ...options, offerId: contract.id }); return; }
  if (s.flaunt.collab && s.flaunt.collab.untilDay >= s.player.day) {
    act(st, 'collab', { ...options, partnerId: s.flaunt.collab.creatorId });
    if (!getState().flaunt.collab) { count('collab'); return; }
  }
  let id = contentFor(s, n).id;
  const plan = rivalPlan(s);
  if (st.use.rival && !WITHOUT.has('rival') && plan && beatsRival(s, plan.place)) { options = { ...options, location: plan.place }; if (!CONTENT.find((c) => c.id === id)?.options.includes('location')) id = 'photo'; count('rival'); }
  else if (st.use.series && !WITHOUT.has('series')) {
    const part = seriesPart(s);
    if (part) {
      const fit = { ...options, series: part.def.id, location: (part.need.place ?? 'home') as LocationId, tone: part.need.tone ?? st.tone };
      if (!partProblem(s, part, fit)) { options = fit; id = 'photo'; count('series'); }
    } else if (!s.series?.now && !newSeriesLock(s)) { options = { ...options, series: seriesIdeas(s)[0].id }; id = 'photo'; count('series'); }
  }
  act(st, id, options);
}

function hangOut(st: Style, rnd: () => number): boolean {
  for (const who of hangoutPeople(getState())) {
    const s = getState();
    if (rnd() < 0.35 || hangoutDecline(s, who) > 0.6) continue;
    const spot = HANGOUT_SPOTS.filter((x) => x.slots === 1 && x.cost <= Math.max(0, s.player.money) * 0.1 && spotState(s, who, x, false).ok).sort((a, b) => b.bond - a.bond)[0];
    if (!spot) continue;
    const before = s.day.slotIndex;
    askHangout(who, spot.id, false);
    if (getState().flow.phase === 'result' || getState().day.slotIndex !== before) { count('hangout'); return true; }
  }
  return false;
}

function goSomewhere(rnd: () => number): boolean {
  const open = outingsNow(getState()).filter((o) => !o.locked);
  if (!open.length) return false;
  goOut(open[Math.floor(rnd() * open.length)].def.id);
  const f = getState().flow;
  if (f.phase !== 'outing') return false;
  const choices = findOuting(getState(), f.outing)!.choices.map((c, at) => ({ c, at })).filter(({ c }) => !outingChoiceLock(getState(), c));
  chooseOuting(choices[Math.floor(rnd() * choices.length)].at);
  count('outing');
  return true;
}

/** Between slots: shopping, staff, contracts, favours and the Inbox. */
function errands(st: Style) {
  for (let i = 0; i < 6; i++) {
    const s = getState();
    if (getTier(s.player) !== 'Nobody') for (const role of ['Moderator', 'Editor', 'Manager'] as const) {
      if (s.owned.team.some((m) => m.role === role) || (role !== 'Moderator' && !['Influencer', 'Celebrity', 'Icon'].includes(getTier(s.player)))) continue;
      const c = candidatesFor(s, role)[0];
      if (c && getState().player.money > hiringFee(c) + dailyCosts(s) * 10) hire(c);
    }
    const now = getState();
    const gear = EQUIPMENT_LINES.map((l) => ({ buy: () => buyEquipment(l.id), price: l.tiers[now.owned.equipment[l.id] + 1]?.price ?? Infinity })).sort((a, b) => a.price - b.price)[0];
    const next = LISTINGS.filter((h) => h.tier === findHome(now.owned.homeId).tier + 1).sort((a, b) => a.price - b.price)[0];
    const home = next ? { buy: () => moveHome(next.id), price: next.price - Math.round(findHome(now.owned.homeId).price * 0.5) } : { buy: () => {}, price: Infinity };
    const pick = gear.price <= home.price ? gear : home;
    if (!Number.isFinite(pick.price) || now.player.money < pick.price + dailyCosts(now) * 7 + 50) break;
    pick.buy();
  }
  for (const o of OFFERS) {
    const s = getState();
    if (o.contract && !s.flaunt.offers[o.id] && offerFit(s, o) !== 'low' && activeContracts(s).length === 0) applyToOffer(o.id);
  }
  if (st.use.people) {
    // Someone new to follow every few days, and a like for everyone followed.
    const s = getState();
    if (s.player.day % 3 === 0 && s.day.slotIndex === 0) { const next = peopleYouMayKnow(s).find((p) => !follows(s, ME, p.id)); if (next) toggleFollow(next.id); }
    for (const p of s.flaunt.feed) if (p.author !== 'player' && p.day === s.player.day && follows(s, ME, p.author) && !s.flaunt.liked.includes(p.id)) toggleLike(p.id);
    if (st.use.people === 'collab' && !WITHOUT.has('collab') && !getState().flaunt.collab) for (const id of hangoutPeople(getState())) {
      const odds = collabOdds(getState(), id);
      if (odds.allowed && odds.decline < 0.5) { requestCollab(id); count('asked'); break; }
    }
  }
  if (st.use.favours && !WITHOUT.has('favours')) for (const id of hangoutPeople(getState())) if (favourOf(getState(), id)?.ready) { askFavour(id); count('favour'); break; }
  for (const m of (getState().social.inbox ?? []).slice(0, 6)) {
    const reply = repliesFor(getState(), m).find((r) => !r.book && r.spark !== 'date' && r.bond >= 0);
    if (reply) replyToMessage(m.id, reply.id);
  }
}

type Run = { tierDay: Record<string, number>; followers: number; money: number; debtDays: number; heat: number; haters: number; meltdowns: number; bond: number; used: Record<string, number> };

function career(st: Style, seed: number): Run {
  Math.random = seededRng(seed);
  const rnd = seededRng(seed + 777);
  used = {};
  updateState(() => ({ ...createInitialState('new', { niche: 'Fashion', trait: 'none' as never }), eventQueue: [] }));
  const run: Run = { tierDay: {}, followers: 0, money: 0, debtDays: 0, heat: 0, haters: 0, meltdowns: 0, bond: 0, used };
  for (let d = 0; d < DAYS; d++) {
    settle(st, rnd);
    let posts = 0;
    for (const letter of st.days[d % st.days.length]) {
      settle(st, rnd);
      if (getState().flow.phase !== 'idle' || slotsLeft(getState()) < 1 || letter === '-') break;
      // With a Moderator on the team the Night is free: one more post.
      if (letter === 'M' && getState().day.moderation !== 'staff') break;
      errands(st);
      const job = letter === 'J' ? bestJob(getState()) : undefined;
      if (job) act(st, job.id, DEFAULT_OPTIONS);
      else if (!(letter === 'H' && hangOut(st, rnd)) && !(letter === 'O' && goSomewhere(rnd))) makePost(st, posts++);
    }
    settle(st, rnd);
    if (getState().flow.phase === 'idle') goToSleep();
    if (getState().flow.phase === 'moderation') {
      if (st.days[0].includes('M') && st.skill) { moderateManually(); if (getState().flow.phase === 'moderating') finishModeration(skillOf(st)); else moderateAutomatically(); }
      else if (st.skill) { skipTonightsModeration(); if (getState().flow.phase === 'moderation') moderateAutomatically(); }
      else moderateAutomatically();
    }
    settle(st, rnd);
    if (getState().flow.phase === 'idle') goToSleep();
    settle(st, rnd);
    const s = getState();
    if (s.flow.phase !== 'tally') throw new Error(`Day ${s.player.day} did not end: ${s.flow.phase}`);
    if (s.flow.tally.moneyEnd < 0) run.debtDays++;
    if (st.use.cook && !WITHOUT.has('cook')) { const p = overnightPosts(s)[0]; if (p) { leaveCooking(p.id); count('cook'); } }
    startNextDay();
    const { player } = getState();
    run.tierDay[getTier(player)] ??= player.day;
    run.heat += getHeat(player) / DAYS;
  }
  const end = getState();
  const bonds = Object.values(end.social.bonds).map((b) => b.score);
  return { ...run, followers: getFollowers(end.player), money: end.player.money, haters: end.player.haters / Math.max(1, getFollowers(end.player)), bond: bonds.filter((b) => b >= 15).length, used };
}

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const TIERS = ['Micro', 'Rising', 'Influencer', 'Celebrity', 'Icon'];

console.log(`${DAYS} days, ${SEEDS} careers each, middle one shown${WITHOUT.has('') ? '' : ` · without ${[...WITHOUT].join(', ')}`}`);
console.log(`style      ${TIERS.map((t) => t.slice(0, 6).padStart(7)).join('')}    followers      ×       money  debt  heat haters friends  used per career`);
let yard = 0;
for (const name of picked) {
  const style = STYLES[name];
  if (!style) { console.log(`No style called ${name}. There are: ${Object.keys(STYLES).join(', ')}`); continue; }
  const runs = Array.from({ length: SEEDS }, (_, i) => career(style, 5000 + i));
  const mid = (f: (r: Run) => number) => median(runs.map(f));
  // The typical growth over careers: seeds differ a lot, so their middle in log space.
  const followers = Math.round(Math.exp(runs.reduce((sum, r) => sum + Math.log(Math.max(1, r.followers)), 0) / runs.length));
  if (name === 'everyday' || !yard) yard = followers;
  const uses = [...new Set(runs.flatMap((r) => Object.keys(r.used)))].map((k) => `${k} ${Math.round(runs.reduce((sum, r) => sum + (r.used[k] ?? 0), 0) / runs.length)}`).join(', ');
  console.log(
    name.padEnd(11) + TIERS.map((t) => { const at = runs.map((r) => r.tierDay[t] ?? Infinity); const m = median(at); return (Number.isFinite(m) ? String(m) : '-').padStart(7); }).join('')
    + followers.toLocaleString('en-US').padStart(13) + (followers / yard).toFixed(2).padStart(7) + mid((r) => r.money).toLocaleString('en-US').padStart(12)
    + String(mid((r) => r.debtDays)).padStart(6) + mid((r) => r.heat).toFixed(0).padStart(6) + `${(mid((r) => r.haters) * 100).toFixed(0)}%`.padStart(7) + String(mid((r) => r.bond)).padStart(8) + `  ${uses}`,
  );
}
