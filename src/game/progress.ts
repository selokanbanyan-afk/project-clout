// ─────────────────────────────────────────────────────────────
// PROGRESSION (Milestone 6, v0.5): counters, the career goal board,
// weekly briefs, creator requests, follower milestones and
// achievements. Content is in data/goals.ts.
//
//   trackAction   after every action: counters, mastery is done
//                 in commands; the waiting request is checked.
//   checkProgress after actions and at Morning: goals, briefs,
//                 milestones and achievements pay out.
//   morningProgress at Morning: a new week's briefs, a new request.
//
// Pure functions: state in, state out.
// ─────────────────────────────────────────────────────────────

import { HISTORY_LINES } from '../data/savedLines';
import { tx } from '../text/language';
import { FIRST_DAYS } from '../config/contentConfig';
import { closeQuest } from './quests';
import { sendMessage } from './inbox';
import { REFERENCE_DAY_INCOME } from '../config/economyConfig';
import { ACHIEVEMENTS, ACHIEVEMENT_TOKENS, BRIEFS, BRIEF_REWARD, GOALS, MILESTONES, REQUESTS, REQUEST_RULES, STORY_REQUESTS, type Request, type Reward } from '../data/goals';
import { findAction, type ActionKind, type ActionMode } from '../data/actions';
import type { FeedPost } from '../data/feed';
import { findCreator } from '../data/creators';
import { addBond, knowsYou } from './social';
import { capGain, sizeToCount } from './events';
import { getFollowers, getTier, outfitStyle } from './selectors';
import { goalClosedBy, opensStepwise, partOpen } from './features';
import type { ComposerOptions, GameState, Progress } from './types';
import { formatMoney } from '../utils/format';

const WEEK = 7;
export const weekOf = (day: number) => Math.floor((day - 1) / WEEK);

/** A typical day's income at this tier (sizes brief and request pay). */
export function referenceIncome(state: GameState): number {
  return REFERENCE_DAY_INCOME[getTier(state.player)];
}

function withProgress(state: GameState, change: Partial<Progress>): GameState {
  return { ...state, progress: { ...state.progress, ...change } };
}

export function bumpStat(state: GameState, key: string, n = 1): GameState {
  const stats = state.progress.stats;
  return withProgress(state, { stats: { ...stats, [key]: (stats[key] ?? 0) + n } });
}

/** Bond with a creator (M11: was rapport), sped up by the Charming trait. */
export function addRapport(state: GameState, creatorId: string, points: number, why?: string): GameState {
  return addBond(state, creatorId, points, why);
}

/** Pay out a reward in any currency. `fans` is an event size (1 = a small ▲), capped like every gain. */
export function giveReward(state: GameState, reward: Reward): { state: GameState; text: string } {
  let next = state;
  const parts: string[] = [];
  if (reward.money) { next = { ...next, player: { ...next.player, money: next.player.money + reward.money }, day: { ...next.day, goalMoney: (next.day.goalMoney ?? 0) + reward.money } }; parts.push(`+${formatMoney(reward.money)}`); }
  if (reward.tokens) { next = { ...next, van: { ...next.van, tokens: next.van.tokens + reward.tokens } }; parts.push(`+${reward.tokens} ${tx('tokens', 'token')}`); }
  if (reward.fans) {
    const followers = getFollowers(next.player);
    const fans = capGain(next.player, sizeToCount(reward.fans, followers, followers), 0).fans;
    next = { ...next, player: { ...next.player, fans: next.player.fans + fans } };
    parts.push(`+${fans} fans`);
  }
  if (reward.bond) {
    next = addBond(next, reward.bond.creator, reward.bond.points, reward.bond.why);
    parts.push(`${tx('closer to', 'makin dekat dengan')} ${findCreator(reward.bond.creator)?.handle ?? reward.bond.creator}`);
  }
  return { state: next, text: parts.join(', ') };
}

// ── After an action ───────────────────────────────────────────

export type ActionInfo = { actionId: string; kind: ActionKind; mode: ActionMode; stars?: number; post?: FeedPost; options: ComposerOptions };

/** Lifetime counters for goals, briefs and achievements. */
export function trackAction(state: GameState, info: ActionInfo): GameState {
  const add: Record<string, number> = {};
  const inc = (k: string) => { add[k] = (add[k] ?? 0) + 1; };
  if (info.mode === 'manual') { inc('manual'); if (info.stars === 3) inc('threes'); }
  if (info.kind === 'content' && info.post) {
    inc('posts');
    inc(`c_${info.actionId}`);
    inc(`l_${info.options.location}`);
    inc(`t_${info.options.tone}`);
    const style = outfitStyle(state);
    if (style) inc(`s_${style.toLowerCase()}`);
    if (info.post.trendTag) inc('trend');
    if (info.post.reach === 'popular') inc('pops');
    if (info.post.reach === 'viral') inc('virals');
    if (info.post.reach === 'mega') inc('megas');
  }
  if (info.kind === 'job') { inc('jobs'); inc(`j_${info.actionId}`); }
  if (info.kind === 'moderation' && info.mode === 'manual') inc('mods');
  if (info.kind === 'special') inc('specials');
  if (info.kind === 'outing') inc('outings');
  if (info.kind === 'pet') inc('pets');
  if (info.kind === 'hangout') { inc('hangouts'); if (info.options.date) inc('dates'); inc(`h_${info.actionId.replace('hangout-', '')}`); }
  const stats = { ...state.progress.stats };
  for (const [k, n] of Object.entries(add)) stats[k] = (stats[k] ?? 0) + n;
  return checkRequest(withProgress(state, { stats }), info);
}

/** Does this action fulfil the waiting creator request? */
function meets(state: GameState, r: Request, info: ActionInfo): boolean {
  const n = r.need;
  if (n.job) return info.actionId === n.job;
  if (info.kind !== 'content' || !info.post) return false;
  if (n.content && info.actionId !== n.content) return false;
  if (n.location && info.options.location !== n.location) return false;
  if (n.tone && info.options.tone !== n.tone) return false;
  if (n.style && outfitStyle(state)?.toLowerCase() !== n.style) return false;
  if (n.stars && (info.mode !== 'manual' || (info.stars ?? 0) < n.stars)) return false;
  return true;
}

function checkRequest(state: GameState, info: ActionInfo): GameState {
  const waiting = state.progress.request;
  const r = waiting && REQUESTS.find((q) => q.id === waiting.id);
  if (!waiting || !r || state.player.day > waiting.until || !meets(state, r, info)) return state;
  let next = withProgress(state, {
    request: null,
    requestAccepted: undefined,
    nextRequestDay: state.player.day + REQUEST_RULES.gapDays,
    requestsDone: { ...state.progress.requestsDone, [r.id]: (state.progress.requestsDone[r.id] ?? 0) + 1 },
  });
  next = closeQuest(bumpStat(next, 'reqs'), r.id, 'done');
  const paid = giveReward(next, { money: waiting.pay, fans: REQUEST_RULES.fans, bond: { creator: r.who, points: REQUEST_RULES.bond, why: HISTORY_LINES.request } });
  next = sendMessage(paid.state, r.who, 'thanks', [r.thanks]);
  return withProgress(next, { news: [...next.progress.news, `${findCreator(r.who)?.handle ?? r.who}: “${r.thanks}” ${paid.text}`] });
}

// ── Goals, briefs, milestones, achievements ──────────────────

const undone = (state: GameState) => GOALS.filter((g) => !state.progress.goalsDone[g.id]);

/**
 * The three goals on the board now. (Moving out waits in Saving up for instead: game/saving.ts.)
 * ADR-106: while the game is opening, goals of the next two stages that can be done come first; then the ones whose part
 * is still closed (dark, with what opens it).
 */
export function openGoals(state: GameState) {
  const list = undone(state).filter((g) => !g.saving);
  if (!opensStepwise(state)) return list.slice(0, 3);
  const stages = [...new Set(list.map((g) => g.stage))].slice(0, 2);
  const near = list.filter((g) => stages.includes(g.stage)), far = list.filter((g) => !stages.includes(g.stage));
  const shut = (g: (typeof list)[number]) => Boolean(goalClosedBy(state, g));
  return [...near.filter((g) => !shut(g)), ...near.filter(shut), ...far.filter((g) => !shut(g))].slice(0, 3);
}

/** The next goal that is reached: from the board, or one the player has been saving for. */
const reached = (state: GameState) => [...openGoals(state), ...undone(state).filter((g) => g.saving)].find((g) => g.value(state) >= g.target);

/**
 * v0.9 (ADR-097): goals are paid the moment they are reached. Actions check them with the rest (checkProgress);
 * this one runs after every other change (game/store.ts), so buying, hiring or making a friend counts at once.
 */
export function settleGoals(state: GameState): GameState {
  let next = state;
  for (let guard = 0; guard < GOALS.length; guard++) {
    const done = reached(next);
    if (!done) break;
    next = withProgress(next, { goalsDone: { ...next.progress.goalsDone, [done.id]: next.player.day } });
    next = giveReward(next, done.reward).state;
  }
  return next;
}

/**
 * Pay out everything just completed. Returns the state and the lines
 * to show; a reached milestone waits in `pendingMilestone`.
 */
export function checkProgress(state: GameState): { state: GameState; news: string[] } {
  let next = withProgress(state, { news: [] });
  const news: string[] = [...state.progress.news];
  const pay = (reward: Reward, line: string) => { const r = giveReward(next, reward); next = r.state; news.push(`${line} · ${r.text}`); };

  // Goals: a finished goal frees its place for the next one, so check until nothing more is done.
  for (let guard = 0; guard < GOALS.length; guard++) {
    const done = reached(next);
    if (!done) break;
    next = withProgress(next, { goalsDone: { ...next.progress.goalsDone, [done.id]: next.player.day } });
    pay(done.reward, `${tx('Goal', 'Target')}: ${done.text}`);
  }

  // Briefs: counted from the week's start.
  const week = next.progress.week;
  for (const id of week.ids) {
    const b = BRIEFS.find((x) => x.id === id);
    if (!b || week.done.includes(id)) continue;
    if ((next.progress.stats[b.stat] ?? 0) - (week.base[b.stat] ?? 0) < b.target) continue;
    next = withProgress(next, { week: { ...next.progress.week, done: [...next.progress.week.done, id] } });
    next = bumpStat(next, 'briefs');
    pay({ money: Math.round(Math.max(BRIEF_REWARD.minMoney, referenceIncome(next) * BRIEF_REWARD.incomeShare)), tokens: BRIEF_REWARD.tokens }, `${tx('Brief', 'Brief')}: ${b.text}`);
    if (next.progress.week.done.length === 3) pay(BRIEF_REWARD.allThree, tx('All three briefs this week', 'Ketiga brief minggu ini'));
  }

  // Milestones: by the most followers ever, so a dip never replays one. One shows at a time.
  const peak = Math.max(next.progress.peak, getFollowers(next.player));
  next = withProgress(next, { peak });
  const m = MILESTONES[next.progress.milestones];
  if (m && peak >= m.at && next.pendingMilestone === null) {
    next = withProgress(next, { milestones: next.progress.milestones + 1 });
    const r = giveReward(next, m.gift);
    next = { ...r.state, pendingMilestone: next.progress.milestones - 1 };
  }

  // Achievements.
  for (const a of ACHIEVEMENTS) {
    if (next.progress.achievements.includes(a.id) || !a.done(next)) continue;
    next = withProgress(next, { achievements: [...next.progress.achievements, a.id] });
    pay({ tokens: ACHIEVEMENT_TOKENS }, `${tx('Achievement', 'Pencapaian')}: ${a.name}`);
  }
  return { state: next, news };
}

// ── Morning ──────────────────────────────────────────────────

/** A stable order for this week (no randomness, so reloading never rerolls the briefs). */
function weekShuffle<T extends { id: string }>(list: T[], week: number): T[] {
  const key = (id: string) => { let h = 7 + week * 131; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 100_003; return h; };
  return [...list].sort((a, b) => key(a.id) - key(b.id));
}

/** Morning: a new week brings three briefs; a new creator request may arrive. */
export function morningProgress(state: GameState): GameState {
  let next = state;
  const day = state.player.day;
  const followers = getFollowers(state.player);
  const week = weekOf(day);
  if (week !== state.progress.week.n && followers >= 100 && partOpen(state, 'requests')) {
    const ids = weekShuffle(BRIEFS.filter((b) => followers >= b.from), week).slice(0, 3).map((b) => b.id);
    next = withProgress(next, { week: { n: week, ids, base: { ...next.progress.stats }, done: [] } });
  }
  // An expired request is dropped quietly.
  const waiting = next.progress.request;
  if (waiting && day > waiting.until) next = closeQuest(withProgress(next, { request: null, requestAccepted: undefined, nextRequestDay: day + 1 }), waiting.id, 'missed');
  if (!next.progress.request && day >= FIRST_DAYS.newsFrom && partOpen(state, 'requests') && day >= next.progress.nextRequestDay) next = offerRequest(next);
  // Anything finished overnight waits in progress.news and shows with the next action's result.
  const checked = checkProgress(next);
  return withProgress(checked.state, { news: checked.news });
}

function offerRequest(state: GameState): GameState {
  const day = state.player.day;
  const followers = getFollowers(state.player);
  const open = REQUESTS.filter((r) => !STORY_REQUESTS.has(r.id) && knowsYou(state, r.who) && followers >= r.from && day - (state.progress.requestOffered[r.id] ?? -99) >= REQUEST_RULES.repeatAfterDays && (!r.need.job || findAction(r.need.job)));
  if (!open.length) return state;
  const fresh = open.filter((r) => !state.progress.requestsDone[r.id]);
  const pool = fresh.length ? fresh : open;
  const r = pool[day % pool.length];
  const times = state.progress.requestsDone[r.id] ?? 0;
  const pay = Math.round(Math.max(r.money, referenceIncome(state) * REQUEST_RULES.incomeShare) * (1 + times * REQUEST_RULES.repeatRaise));
  // M11 S3: the request arrives as a message from them.
  const asked = sendMessage(state, r.who, 'request', [r.text], r.id);
  return withProgress(asked, { request: { id: r.id, until: day + r.days, pay }, requestOffered: { ...state.progress.requestOffered, [r.id]: day } });
}
