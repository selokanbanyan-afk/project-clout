// ─────────────────────────────────────────────────────────────
// THE FIRST MONTH (v0.9, ADR-101): plays the first 28 days as different
// kinds of new players and reports the money, the goals and the day they
// can move out of Brian's spare room.
//   posts     three posts a day, a shift only when money runs out
//   mixed     two posts and a shift a day (the player we balance for)
//   jobs      one post, the rest shifts
//   casual    mixed, but plays the mini-games poorly
//   auto      mixed, everything on Automatic
//   shopper   mixed, and buys something to wear every few days
//   follower  mixed, and does what the goals say first (clothes, gear)
// Run: npm run simulate:start   (add -- --seeds 20 --days 28)
// ─────────────────────────────────────────────────────────────

import { findEvent } from '../src/data/events';
import { CLOTHING, inStock } from '../src/data/clothing';
import { JOBS } from '../src/data/actions';
import { EQUIPMENT_LINES } from '../src/data/equipment';
import { LISTINGS, findHome } from '../src/data/homes';
import { GOALS } from '../src/data/goals';
import { CHAPTERS } from '../src/data/story/chapters';
import { questViews } from '../src/game/mainStory';
import { LOCATIONS } from '../src/data/locations';
import { placeLock } from '../src/game/places';
import { trendCompat } from '../src/game/performance';
import { askHangout, chooseEventOption, chooseOuting, continueAfterCelebration, continueAfterEvent, continueAfterResult, finishMiniGame, finishModeration, goToSleep, moderateAutomatically, skipTonightsModeration, moderateManually, startAction, startNextDay, tutorialSignal } from '../src/game/commands';
import { FURNITURE } from '../src/data/furniture';
import { applyToOffer, toggleLike } from '../src/game/flaunt';
import { fitsSlot, moveHome, placeItem } from '../src/game/home';
import { OFFERS } from '../src/data/creators';
import { spotState } from '../src/game/hangouts';
import { goOut, outingChoiceLock, outingsNow } from '../src/game/outings';
import { chooseCliff, cliffChoices, seriesIdeas, seriesLock, seriesOpening, seriesPart } from '../src/game/series';
import { HANGOUT_SPOTS } from '../src/data/hangouts';
import { bestFriendPerson } from '../src/game/social';
import { closedBy, partOpen } from '../src/game/features';
import { PARTS } from '../src/data/features';
import { openGoals } from '../src/game/progress';
import { seededRng } from '../src/game/rng';
import { choiceAvailable, getFollowers, slotsLeft } from '../src/game/selectors';
import { buyClothing, buyEquipment, buyFurniture, storePrice } from '../src/game/shopping';
import { createInitialState, getState, updateState } from '../src/game/store';

const arg = (name: string, fallback: number) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? Number(process.argv[i + 1]) : fallback; };
const SEEDS = arg('seeds', 20), DAYS = arg('days', 28);

type Style = { posts: number; score: [number, number] | null; clothes?: number; followGoals?: boolean };
const STYLES: Record<string, Style> = {
  posts: { posts: 3, score: [0.45, 0.95] },
  mixed: { posts: 2, score: [0.45, 0.95] },
  jobs: { posts: 1, score: [0.45, 0.95] },
  casual: { posts: 2, score: [0.2, 0.7] },
  auto: { posts: 2, score: null },
  shopper: { posts: 2, score: [0.45, 0.95], clothes: 3 },
  follower: { posts: 2, score: [0.45, 0.95], followGoals: true },
};
/** The shifts anybody can take, in turn. */
const SHIFTS = ['convenience-store', 'waiting-tables'];

function settle() {
  for (let i = 0; i < 40; i++) {
    const f = getState().flow;
    if (f.phase === 'result') { const cliffs = cliffChoices(getState()); if (cliffs) chooseCliff(Math.max(0, cliffs.findIndex((c) => !c.lock && !c.need.slot && !c.need.friend))); continueAfterResult(); }
    else if (f.phase === 'outing') { const def = outingsNow(getState()).find((o) => o.def.id === f.outing)?.def; chooseOuting(def ? Math.max(0, def.choices.findIndex((c) => !outingChoiceLock(getState(), c))) : 0); }
    else if (f.phase === 'celebration' || f.phase === 'milestone' || f.phase === 'chapter') continueAfterCelebration();
    else if (f.phase === 'event') {
      if (f.chosen !== null) { continueAfterEvent(); continue; }
      // A curious player: any choice they can take.
      const open = findEvent(f.eventId)!.choices.map((c, n) => ({ c, n })).filter(({ c }) => choiceAvailable(getState().player, c));
      chooseEventOption(open[Math.floor(Math.random() * open.length)].n);
    } else return;
  }
}

function act(id: string, style: Style) {
  if (!style.score) startAction(id, 'auto');
  else { startAction(id, 'manual', id === 'photo' || id === 'short-video' ? { tone: 'neutral', pose: 'Stand', location: 'home', music: false } : undefined); finishMiniGame(style.score[0] + Math.random() * (style.score[1] - style.score[0])); }
  settle();
}

/** What the board asks for that costs a slot: true when one was used. */
function doGoal(style: Style, want: (id: string) => boolean): boolean {
  const s = getState(), left = slotsLeft(s);
  const used = () => { settle(); return slotsLeft(getState()) < left; };
  if (want('g-hangout') && partOpen(s, 'hangouts')) {
    const bf = bestFriendPerson(s).id, spot = HANGOUT_SPOTS.filter((x) => spotState(s, bf, x, false).ok).sort((a, b) => a.cost - b.cost || a.slots - b.slots)[0];
    if (spot) { askHangout(bf, spot.id, false); if (used()) return true; }
  }
  if (want('g-out') && partOpen(s, 'out')) { const o = outingsNow(s).find((x) => !x.locked); if (o) { goOut(o.def.id); if (used()) return true; } }
  if (want('g-series') && partOpen(s, 'series')) {
    const part = seriesPart(s) ?? seriesIdeas(s).map((d) => seriesOpening(s, d))[0];
    if (part && !seriesLock(s, part)) {
      startAction('photo', 'manual', { tone: part.need.tone ?? 'neutral', pose: 'Stand', location: part.need.place ?? (Math.random() < 0.5 ? 'home' : 'park'), music: false, series: part.def.id });
      finishMiniGame(style.score ? style.score[1] : 0.6);
      if (used()) return true;
    }
  }
  return false;
}

/** ADR-121: one slot for a quest of the story: true when one was used. Posts count by themselves. */
function doQuest(style: Style): boolean {
  const s = getState(), left = slotsLeft(s), used = () => { settle(); return slotsLeft(getState()) < left; };
  for (const t of questViews(s).filter((q) => !q.done).flatMap((q) => q.tasks).filter((x) => x.value < x.need)) {
    const keys = 'stats' in t.count ? t.count.stats : [];
    if (keys.includes('outings')) {
      const o = partOpen(s, 'out') ? outingsNow(s).find((x) => !x.locked) : undefined;
      if (o) { goOut(o.def.id); if (used()) return true; }
      const bf = bestFriendPerson(s).id, spot = partOpen(s, 'hangouts') ? HANGOUT_SPOTS.filter((x) => spotState(s, bf, x, false).ok).sort((a, b) => a.cost - b.cost || a.slots - b.slots)[0] : undefined;
      if (spot) { askHangout(bf, spot.id, false); if (used()) return true; }
    } else if (keys.includes('jobs') || keys.includes('j_waiting-tables')) { act('waiting-tables', style); return true; }
    else if (keys.includes('clothes')) {
      const c = CLOTHING.filter((x) => inStock(x, s.player.day) && !s.wardrobe.owned.includes(x.id)).sort((a, b) => a.price - b.price)[0];
      if (c && storePrice(s, 'clothing', c.price) < s.player.money - 20) buyClothing(c.id);
    } else if ('places' in t.count || keys.includes('l_park') || keys.includes('t_wholesome') || keys.includes('trend')) {
      const open = LOCATIONS.filter((l) => !placeLock(s, l.id) && (!keys.includes('l_park') || l.group === 'outdoors'));
      const shot = (l: (typeof LOCATIONS)[number]) => ({ tone: 'wholesome' as const, pose: 'Stand', location: l.id, music: false });
      const fit = keys.includes('trend') ? open.find((l) => trendCompat(s, 'photo', shot(l)).rides) : undefined;
      if (keys.includes('trend') && !fit) continue;
      startAction('photo', 'manual', shot(fit ?? open[s.player.day % open.length]));
      finishMiniGame(style.score ? style.score[1] : 0.6);
      if (used()) return true;
    }
  }
  return false;
}

function play(style: Style, seed: number) {
  Math.random = seededRng(seed);
  // ADR-106: the game opens a part at a time, as for a real new player (Brian's tips off).
  updateState(() => ({ ...createInitialState('new', { tutorial: { tips: false, coldOpen: 'seen' } }), eventQueue: [] }));
  const open = (store: string) => !closedBy(getState(), { id: 'map', store });
  const cash: number[] = [], goals: Record<string, number> = {};
  let moved = 0, debt = 0;
  const chapter: number[] = []; // the day each part of Chapter 2 played, then the day it closed (ADR-120)
  let micro = 0;
  for (let day = 1; day <= DAYS; day++) {
    if (getState().tutorial.step === 'd5.chapter') tutorialSignal('chapter');
    const told = getState().story.chapters?.[2];
    if (told && told.part > chapter.length) chapter.push(day);
    settle();
    if (getFollowers(getState().player) >= 1000) micro ||= day;
    const s = getState();
    const want = (id: string) => Boolean(style.followGoals) && openGoals(getState()).some((g) => g.id.startsWith(id));
    const spare = s.player.money - 40;
    if (open('clothing') && ((style.clothes && day % style.clothes === 0) || (want('g-clothes')))) {
      const c = CLOTHING.filter((x) => inStock(x, s.player.day) && !s.wardrobe.owned.includes(x.id)).sort((a, b) => a.price - b.price)[Math.floor(Math.random() * 5)];
      if (c && storePrice(s, 'clothing', c.price) < spare) buyClothing(c.id);
    }
    if (want('g-gear') && open('equipment')) {
      const l = EQUIPMENT_LINES.map((x) => ({ id: x.id, price: x.tiers[getState().owned.equipment[x.id] + 1].price })).sort((a, b) => a.price - b.price)[0];
      if (l.price < getState().player.money - 40) buyEquipment(l.id);
    }
    if (want('g-room') && open('furniture')) {
      const h = findHome(getState().owned.homeId), money = getState().player.money - 40;
      const pick = FURNITURE.filter((x) => (!x.niche || x.niche === s.player.niche) && x.price > 0 && x.price < money).sort((a, b) => a.price - b.price)
        .flatMap((x) => { const slot = h.slots.find((sl) => !getState().owned.placed[sl.id] && fitsSlot(x, sl, h)); return slot ? [{ x, slot }] : []; })[0];
      if (pick) { buyFurniture(pick.x.id); placeItem(pick.slot.id, pick.x.id); }
    }
    if (want('g-mutual')) for (const f of getState().flaunt.feed.filter((x) => x.author !== 'player' && !getState().flaunt.liked.includes(x.id)).slice(0, 6)) toggleLike(f.id);
    if (want('g-offer') && partOpen(getState(), 'offers')) for (const o of OFFERS) if (Object.keys(getState().flaunt.offers).length === 0) applyToOffer(o.id);
    const home = LISTINGS.filter((h) => h.tier === 2).sort((a, b) => a.price - b.price)[0];
    if (!moved && open('realestate') && getState().player.money >= home.price + 60) { moveHome(home.id); if (findHome(getState().owned.homeId).tier === 2) moved = day; }
    let posts = 0, shifts = 0;
    if (getState().flow.phase === 'idle' && slotsLeft(getState()) > 1 && getState().player.money > 20 && doQuest(style)) shifts++;
    while (getState().flow.phase === 'idle' && slotsLeft(getState()) > 0 && posts + shifts < 3) {
      if (style.followGoals && posts > 0 && doGoal(style, want)) { shifts++; continue; }
      const broke = getState().player.money < 30 && shifts === 0;
      if (posts < style.posts && !broke) { act(posts === 1 && getFollowers(getState().player) >= 1000 ? 'short-video' : 'photo', style); posts++; }
      else {
        // Four kinds of work for that goal: the two everyday shifts, the niche's own, and the long one.
        const st = getState(), fresh = want('g-jobkinds') && [JOBS.find((j) => j.niche === st.player.niche && !j.requires)?.id, slotsLeft(st) >= 2 ? 'factory' : undefined].find((id) => id && !st.progress.stats[`j_${id}`]);
        act(fresh || SHIFTS[(day + shifts) % 2], style); shifts++;
      }
    }
    if (getState().flow.phase === 'idle') goToSleep();
    // Twice: an event after the last action can bring the comments up first.
    for (let i = 0; i < 2 && getState().flow.phase === 'moderation'; i++) {
      if (style.score) { moderateManually(); finishModeration(style.score[0] + Math.random() * (style.score[1] - style.score[0])); }
      else moderateAutomatically();
      if (getState().flow.phase === 'moderation') skipTonightsModeration(); // no comments tonight
      settle();
      if (getState().flow.phase === 'idle') goToSleep();
    }
    settle();
    if (getState().player.money < 0) debt++;
    cash.push(getState().player.money);
    for (const g of Object.keys(getState().progress.goalsDone)) goals[g] ??= day;
    if (getState().flow.phase === 'tally') startNextDay();
  }
  return { micro, chapter, closed: getState().story.chapters?.[2]?.end, helped: Object.values(getState().story.chapters?.[2]?.sides ?? {}).filter((q) => q.done).length, opened: { ...getState().progress.opened }, cash, moved, debt, goals, followers: getFollowers(getState().player) };
}

const mid = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
console.log(`First ${DAYS} days, ${SEEDS} players each. Money at the end of the day (middle player).\n`);
console.log('player    day3   day7  day10  day14  day20    end   debt days   moves out (earliest / middle / latest)   followers');
let follower: ReturnType<typeof play>[] = [];
const everyone: ReturnType<typeof play>[] = [];
for (const [name, style] of Object.entries(STYLES)) {
  const runs = Array.from({ length: SEEDS }, (_, i) => play(style, 500 + i));
  if (name === 'follower') follower = runs;
  everyone.push(...runs);
  const at = (d: number) => String(mid(runs.map((r) => r.cash[Math.min(DAYS, d) - 1]))).padStart(7);
  const m = runs.map((r) => r.moved || 99).sort((a, b) => a - b), day = (d: number) => (d === 99 ? 'never' : `day ${d}`);
  console.log(`${name.padEnd(8)}${at(3)}${at(7)}${at(10)}${at(14)}${at(20)}${at(DAYS)}   ${mid(runs.map((r) => r.debt))}   ${day(m[0])} / ${day(mid(m))} / ${day(m.at(-1)!)}   ${mid(runs.map((r) => r.followers))}`);
}
console.log('\nGoals of "follower": the day the middle player reaches each');
console.log(GOALS.map((g) => { const d = mid(follower.map((r) => r.goals[g.id] ?? 99)); return d === 99 ? null : `day ${String(d).padStart(2)}  ${g.text}`; }).filter(Boolean).join('\n'));

console.log('\nWhen each part opens (earliest / middle / latest of all players)');
console.log(PARTS.map((p) => { const d = everyone.map((r) => (r.opened as Record<string, number>)[p.id] ?? 99).sort((a, b) => a - b); return `day ${String(d[0]).padStart(2)} / ${String(mid(d)).padStart(2)} / ${String(d.at(-1)).padStart(2)}  ${p.name}`; }).join('\n'));

console.log('\nChapter 2: the day each part plays (earliest / middle / latest), and the day it closes');
for (const name of Object.keys(STYLES)) {
  const runs = everyone.slice(Object.keys(STYLES).indexOf(name) * SEEDS).slice(0, SEEDS);
  const show = (xs: (number | undefined)[]) => { const d = xs.map((x) => x || 99).sort((a, b) => a - b); return [d[0], mid(d), d.at(-1)!].map((x) => (x === 99 ? 'later' : x)).join('/'); };
  console.log(`${name.padEnd(9)} 1,000 followers ${show(runs.map((r) => r.micro)).padEnd(11)} parts ${CHAPTERS[0].parts.map((_, i) => show(runs.map((r) => r.chapter[i])).padEnd(9)).join(' ')} closes ${show(runs.map((r) => r.closed))}  side quests ${show(runs.map((r) => r.helped))}`);
}
