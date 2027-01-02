// ─────────────────────────────────────────────────────────────
// HANGOUTS, THE BEST FRIEND AND ROMANCE (M11 S4)
//
// Hangouts: a new kind of action (Action → Hangouts). One button with
// fixed effects (R1): time and money (R4) for bond and a little less
// Burnout; no followers. People can say no, like collabs.
//
// Romance (kissing is the limit; nothing sexual): a Close friend who
// is open to it may spark after a hangout; sparks lead to dates; after
// enough dates the player can ask to be official; dates with the
// partner end with Kiss, Hug or Say goodnight. Going public is
// optional. The Best Friend and the rival can be dated, with more
// effort (R2). One partner at a time.
//
// The Best Friend posts, checks in at moments that matter and has a
// five-beat story. Every roll here outside the player's own asks is
// seeded by day and person (`rollFor`), so the rest of the game's
// random rolls never move.
// ─────────────────────────────────────────────────────────────

import { petPerk } from './pets';
import { fill } from '../text/language';
import { HISTORY_LINES, POST_LINES } from '../data/savedLines';
import { tx } from '../text/language';
import { term } from '../text/terms';
import { DAY_SLOTS, REPUTATION_BANDS } from '../config/gameConfig';
import { BFF_FIRST_POST, BFF_POST_EVERY, BOND_LEVELS, HANGOUT, ROMANCE, type BondLevel } from '../config/socialConfig';
import { findCreator } from '../data/creators';
import { PERSONALITY_OF } from '../data/personalities';
import { lean, voice } from './personality';
import { HANGOUT_MOMENTS, REACTIONS, TALK_MOMENTS, findMoment, landing, type HangoutMomentDef } from '../data/hangoutMoments';
import { HANGOUT_SPOTS, findSpot, type HangoutSpot } from '../data/hangouts';
import {
  BFF_CHECK_IN, BFF_STORY, BFF_STORY_GAP, BFF_STORY_START, BREAKUP_SENT, HANGOUT_NO, HANGOUT_NO_DANGER, INVITE, MISSED,
  OFFICIAL_NO, OFFICIAL_YES, RIVAL_COUPLE, SPARK, THEY_ENDED,
} from '../data/inboxLines';
import { findPerson } from '../data/people';
import { REQUESTS } from '../data/goals';
import { capGain } from './events';
import { creatorPost, isActive } from './feed';
import { addToFeed, applyChange, newId, queueEvent } from './helpers';
import { sendMessage } from './inbox';
import { rollFor } from './network';
import { seededRng } from './rng';
import { getFollowers, getHeatBand, getTier } from './selectors';
import { addBond, bestFriendPerson, bondLevel, bondScore, knowsYou, rivalPerson, roleOf, stanceOf } from './social';
import { updateState } from './store';
import { hangoutBondExtra } from './slots';
import { firstDays, partOpen } from './features';
import type { ActionResult, ComposerOptions, GameState, Romance } from './types';

const EVENING = DAY_SLOTS.indexOf('Evening');

export function romanceOf(state: GameState): Romance {
  return state.social.romance ?? { sparks: {}, friendsUntil: {}, dates: {} };
}
function withRomance(state: GameState, change: Partial<Romance>): GameState {
  return { ...state, social: { ...state.social, romance: { ...romanceOf(state), ...change } } };
}

export function levelAtLeast(score: number, need: BondLevel): boolean {
  const min = BOND_LEVELS.find((l) => l.name === need)?.min ?? 0;
  return score >= min;
}

// ── Who and where ──

/** People the player can ask to hang out: the Best Friend, the partner, then everyone known from Acquainted up, closest first. */
export function hangoutPeople(state: GameState): string[] {
  const bf = bestFriendPerson(state).id;
  const partner = romanceOf(state).partner;
  const known = new Set([...(state.social.known ?? []), ...Object.keys(state.social.bonds)]);
  const others = [...known]
    .filter((id) => id !== bf && id !== partner && findCreator(id) && isActive(state, findCreator(id)!) && levelAtLeast(bondScore(state, id), 'Acquainted'))
    .sort((a, b) => bondScore(state, b) - bondScore(state, a));
  return [bf, ...(partner && partner !== bf ? [partner] : []), ...others];
}

export function bookedWith(state: GameState, id: string) {
  return (state.social.booked ?? []).find((b) => b.who === id && b.day === state.player.day);
}

/** Whether the player can go to this spot with this person now (and as a date), and why not. */
export function spotState(state: GameState, id: string, spot: HangoutSpot, asDate: boolean): { ok: true } | { ok: false; why: string } {
  const r = romanceOf(state);
  const left = DAY_SLOTS.length - state.day.slotIndex;
  if (asDate && !spot.date) return { ok: false, why: tx('Not a date spot', 'Bukan tempat kencan') };
  if (!asDate && spot.dateOnly) return { ok: false, why: tx('Dates only', 'Khusus kencan') };
  if (asDate && !canDate(state, id)) return { ok: false, why: r.partner && r.partner !== id ? tx("You're dating someone", 'Kamu sudah punya pacar') : tx('No romance yet', 'Belum ada rasa suka') };
  const close = roleOf(state, id) === 'bestFriend' || r.partner === id;
  if (!close && !levelAtLeast(bondScore(state, id), spot.needs)) return { ok: false, why: `${tx('Needs', 'Butuh')} ${term(spot.needs)}` };
  if (spot.evening && state.day.slotIndex < EVENING) return { ok: false, why: term('Evening') };
  if (spot.slots > left) return { ok: false, why: tx(`Needs ${spot.slots} slots`, `Butuh ${spot.slots} slot`) };
  if (state.player.money < spot.cost) return { ok: false, why: tx('Not enough money', 'Uangnya belum cukup') };
  if (state.social.hungOut?.[id] === state.player.day) return { ok: false, why: tx('Seen them today', 'Sudah bertemu hari ini') };
  return { ok: true };
}

/** The chance they say no (0–1), in words on screen. The Best Friend and the partner always say yes. */
export function hangoutDecline(state: GameState, id: string): number {
  const r = romanceOf(state);
  if (roleOf(state, id) === 'bestFriend' || r.partner === id || bookedWith(state, id)) return 0;
  const band = getHeatBand(state.player);
  if (band === 'Danger') return 1;
  return Math.min(1, HANGOUT.declineByLevel[bondLevel(bondScore(state, id))] / (lean(id, 'hangout') * petPerk(state, 'Friendly')) + (band === 'Hot' ? HANGOUT.hotAdds : 0));
}

/** They said no (the player keeps the slot): a message instead. */
export function hangoutRefused(state: GameState, id: string): GameState {
  const danger = getHeatBand(state.player) === 'Danger';
  return sendMessage({ ...state, social: { ...state.social, hungOut: { ...(state.social.hungOut ?? {}), [id]: state.player.day } } }, id, 'hangoutNo', danger ? voice(id, 'noisy', HANGOUT_NO_DANGER) : voice(id, 'hangoutNo', HANGOUT_NO));
}

/**
 * The hangout happened (called from the one action path in commands.ts): bond, the cost and Burnout cooling,
 * a date counted, a booked invite kept, and maybe a spark.
 */
export function hangoutOutcome(state: GameState, spot: HangoutSpot, options: ComposerOptions): { state: GameState; change: { money: number; heat: number; trouble: 'Burnout' }; scene: NonNullable<ActionResult['hangout']> } {
  const who = options.withPerson ?? bestFriendPerson(state).id;
  const day = state.player.day;
  const date = Boolean(options.date && canDate(state, who) && spot.date);
  const booked = bookedWith(state, who);
  const bondFrom = bondScore(state, who);
  let next = addBond(state, who, spot.bond * (date ? ROMANCE.dateBond : 1) + (booked ? HANGOUT.inviteBond : 0) + hangoutBondExtra(state), fill(date ? HISTORY_LINES.date : HISTORY_LINES.hungOut, { place: spot.name }));
  next = {
    ...next,
    social: {
      ...next.social,
      hungOut: { ...(next.social.hungOut ?? {}), [who]: day },
      booked: (next.social.booked ?? []).filter((b) => !(b.who === who && b.day === day)),
    },
  };
  const r = romanceOf(next);
  // v0.9: something happens on the way; a date with the partner also has its ending, after that (ADR-105).
  const endings = date && r.partner === who ? true : undefined;
  const moment = pickMoment(state, who, spot.id);
  next = { ...next, social: { ...next.social, shared: { ...(next.social.shared ?? {}), [seenKey(moment, who)]: day } } };
  if (date) next = withRomance(next, { dates: { ...r.dates, [who]: (r.dates[who] ?? 0) + 1 } });
  // A spark (seeded): after a hangout that wasn't already a date, with someone who can spark.
  if (!date && canSpark(next, who) && rollFor(day, who, 21) < ROMANCE.sparkChance * lean(who, 'spark')) next = sendMessage(next, who, 'spark', voice(who, 'spark', SPARK));
  return {
    state: next,
    change: { money: -spot.cost, heat: spot.burnout + (date ? ROMANCE.dateBurnout : 0), trouble: 'Burnout' },
    scene: { with: who, spot: spot.id, date, slot: state.day.slotIndex, endings, moment: moment.id, bondFrom, bondTo: bondScore(next, who) },
  };
}

/** A lead's own moment is seen once; one from the pool (ADR-090) once for each person. */
const seenKey = (m: HangoutMomentDef, who: string) => (m.who ? m.id : `${m.id}:${who}`);

/**
 * The moment this hangout has (v0.9, ADR-080): one of theirs that fits the place and hasn't played lately; new ones
 * first, in the order they are written. A bad day (`low`) is only shared with a Friend. None left = something to talk
 * about (data/hangoutTalks.ts), the one not heard for the longest: every hangout asks the player something (ADR-104).
 */
export function pickMoment(state: GameState, who: string, spotId: string): HangoutMomentDef {
  const seen = state.social.shared ?? {};
  const own = HANGOUT_MOMENTS.some((m) => m.who === who);
  const fits = HANGOUT_MOMENTS.filter((m) => (own ? m.who === who : m.kind !== undefined && m.kind === PERSONALITY_OF[who]) && (!m.spots || m.spots.includes(spotId)) && (!m.low || levelAtLeast(bondScore(state, who), 'Friend')));
  const at = (m: HangoutMomentDef) => seen[seenKey(m, who)];
  return fits.find((m) => at(m) === undefined)
    ?? fits.filter((m) => state.player.day - at(m) >= HANGOUT.momentAgainDays).sort((a, b) => at(a) - at(b))[0]
    ?? pickTalk(state, who);
}

function pickTalk(state: GameState, who: string): HangoutMomentDef {
  const at = (m: HangoutMomentDef) => state.social.shared?.[seenKey(m, who)] ?? -Infinity;
  // Only talks that matter to them: one reaction they love, one they don't.
  const good = TALK_MOMENTS.filter((m) => { const lands = m.choices.map((c) => landing(m, c.react, who)); return lands.includes('love') && lands.includes('hate'); });
  return (good.length ? good : TALK_MOMENTS).reduce((a, b) => (at(b) < at(a) ? b : a));
}

/** Whether a hangout still waits for the player: a reaction, or a date's ending. */
export function hangoutWaits(scene: NonNullable<ActionResult['hangout']>): boolean {
  return Boolean((scene.endings && !scene.ending) || (findMoment(scene.moment) && scene.pick === undefined));
}

/** The player reacts to the moment: the bond moves by how it lands, and the player learns something about them. */
export function reactToMoment(index: number): void {
  updateState((state) => {
    if (state.flow.phase !== 'result') return state;
    const h = state.flow.result.hangout;
    const moment = findMoment(h?.moment);
    const choice = moment?.choices[index];
    if (!h || !moment || !choice || h.pick !== undefined) return state;
    const how = landing(moment, choice.react, h.with);
    let next = addBond(state, h.with, HANGOUT.moment[how], REACTIONS[choice.react].memory);
    // A bad day says nothing about what they usually like.
    if (!moment.low && how !== 'ok') {
      const known = next.social.learned ?? {};
      next = { ...next, social: { ...next.social, learned: { ...known, [h.with]: { ...known[h.with], [how === 'love' ? 'loves' : 'hates']: true } } } };
    }
    return { ...next, flow: { phase: 'result', result: { ...state.flow.result, hangout: { ...h, pick: index, bondTo: bondScore(next, h.with) } } } };
  });
}

// ── Romance ──

type Need = { bond: number; dates: number };

/** How much it takes to date this person (R2: the Best Friend and the rival take more effort). */
export function romanceNeed(state: GameState, id: string): Need {
  const role = roleOf(state, id);
  return role === 'bestFriend' ? ROMANCE.need.bestFriend : role === 'rival' ? ROMANCE.need.rival : ROMANCE.need.anyone;
}

/** Whether this person is open to dating at all (their data), and not closed for now. */
export function isOpenTo(state: GameState, id: string): boolean {
  const p = findPerson(id);
  if (!p || p.romance === 'closed') return false;
  // The rival only once the feud is settled (ally or frenemy).
  if (roleOf(state, id) === 'rival' && !['ally', 'frenemy'].includes(stanceOf(state, id) ?? '')) return false;
  return (romanceOf(state).friendsUntil[id] ?? 0) <= state.player.day;
}

/** Can a spark happen with them now? Close enough, open, and the player isn't dating anyone. */
export function canSpark(state: GameState, id: string): boolean {
  const r = romanceOf(state);
  return !r.partner && r.sparks[id] === undefined && isOpenTo(state, id) && bondScore(state, id) >= romanceNeed(state, id).bond;
}

/** Can the player take them on a date? After a spark, or with the partner; never someone else while dating. */
export function canDate(state: GameState, id: string): boolean {
  const r = romanceOf(state);
  if (r.partner) return r.partner === id;
  return r.sparks[id] !== undefined;
}

/** "Ask to be official": allowed, and the chance of a no. */
export function officialOdds(state: GameState, id: string): { allowed: boolean; decline: number; why?: string } {
  const r = romanceOf(state);
  const need = romanceNeed(state, id);
  if (r.partner) return { allowed: false, decline: 1, why: r.partner === id ? tx('Already together', 'Sudah pacaran') : tx('You\'re dating someone', 'Kamu sudah punya pacar') };
  if (r.sparks[id] === undefined) return { allowed: false, decline: 1, why: tx('No romance yet', 'Belum ada rasa suka') };
  if ((r.dates[id] ?? 0) < need.dates) return { allowed: false, decline: 1, why: tx(`${need.dates - (r.dates[id] ?? 0)} more date${need.dates - (r.dates[id] ?? 0) === 1 ? '' : 's'}`, `${need.dates - (r.dates[id] ?? 0)} kencan lagi`) };
  if (r.askedOn?.[id] === state.player.day) return { allowed: false, decline: 1, why: tx('Asked today', 'Sudah ditanya hari ini') };
  const over = Math.max(0, bondScore(state, id) - need.bond) / Math.max(1, 100 - need.bond);
  return { allowed: true, decline: Math.max(ROMANCE.minDecline, ROMANCE.officialDecline * (1 - over)) };
}

/** Ask them to be official (no slot). The answer comes as a message. */
export function askOfficial(id: string): void {
  updateState((state) => {
    const odds = officialOdds(state, id);
    if (!odds.allowed) return { ...state, toast: odds.why ?? '' };
    const r = romanceOf(state);
    let next = withRomance(state, { askedOn: { ...(r.askedOn ?? {}), [id]: state.player.day } });
    if (Math.random() < odds.decline) return { ...sendMessage(next, id, 'officialNo', voice(id, 'officialNo', OFFICIAL_NO)), toast: tx(`${handle(id)} answered in your Inbox.`, `${handle(id)} sudah membalas di Inbox.`) };
    next = withRomance(next, { partner: id, since: state.player.day, public: false });
    next = addBond(next, id, 2, HISTORY_LINES.couple);
    return { ...sendMessage(next, id, 'officialYes', voice(id, 'officialYes', OFFICIAL_YES)), toast: tx(`You and ${handle(id)} are together 💞`, `Kamu dan ${handle(id)} jadian 💞`) };
  });
}

/** Going public (R3, optional; no slot): a couple post, shippers' fans and Obsession Heat, some haters; the rival has thoughts. */
export function goPublic(): void {
  updateState((state) => {
    const r = romanceOf(state);
    if (!r.partner || r.public) return state;
    const partner = r.partner;
    const followers = getFollowers(state.player);
    // Through the gain cap like every other follower gain, so it can't skip a tier.
    const { fans, haters } = capGain(state.player, Math.round(followers * ROMANCE.publicFans), Math.round(followers * ROMANCE.publicFans * ROMANCE.publicHaters));
    const player = applyChange(applyChange(state.player, { fans, haters }), { heat: ROMANCE.publicHeat, trouble: 'Obsession' });
    const slot = DAY_SLOTS[Math.min(state.day.slotIndex, DAY_SLOTS.length - 1)];
    let next = addToFeed({ ...state, player }, [{
      id: newId('p'), author: 'player', kind: 'photo', day: state.player.day, slot, caption: fill(POST_LINES.couple, { who: handle(partner) }),
      likes: Math.round(followers * 0.08), likesFinal: Math.round(followers * 0.12), reach: 'popular', comments: [], commentCount: Math.round(followers * 0.01),
      earned: { fans, haters }, partner,
    }]);
    next = withRomance(next, { public: true });
    const rival = rivalPerson(next).id;
    if (partner !== rival) next = sendMessage(next, rival, 'rivalCouple', RIVAL_COUPLE);
    return { ...next, toast: tx(`You went public with ${handle(partner)}.`, `Kamu mengumumkan hubunganmu dengan ${handle(partner)}.`) };
  });
}

/** End it (the player's choice; asked to confirm on screen). */
export function breakUp(): void {
  updateState((state) => {
    const r = romanceOf(state);
    if (!r.partner) return state;
    const ex = r.partner;
    let next = endRelationship(state, ex, tx('You broke up', 'Kalian putus'));
    next = sendMessage(next, ex, 'breakup', BREAKUP_SENT);
    return { ...next, toast: tx(`You and ${handle(ex)} broke up.`, `Kamu dan ${handle(ex)} putus.`) };
  });
}

function endRelationship(state: GameState, ex: string, why: string): GameState {
  const r = romanceOf(state);
  const sparks = { ...r.sparks };
  delete sparks[ex];
  let next = withRomance(state, { partner: undefined, since: undefined, public: undefined, sparks, dates: { ...r.dates, [ex]: 0 }, friendsUntil: { ...r.friendsUntil, [ex]: state.player.day + ROMANCE.friendsDays } });
  next = addBond(next, ex, ROMANCE.breakupBond, why);
  // A public couple's break-up makes noise.
  if (r.public) next = { ...next, player: applyChange(next.player, { heat: ROMANCE.publicBreakupHeat, trouble: 'Outrage' }) };
  return next;
}

/** On a date with the partner: how it ends (Kiss, Hug or Say goodnight; kissing is the limit). */
export function chooseDateEnding(ending: 'kiss' | 'hug' | 'goodnight'): void {
  updateState((state) => {
    if (state.flow.phase !== 'result') return state;
    const h = state.flow.result.hangout;
    // What they said is answered first (ADR-105); a save from before had no moment on such a date.
    if (!h?.endings || h.ending || (findMoment(h.moment) && h.pick === undefined)) return state;
    const next = addBond(state, h.with, ROMANCE.endings[ending], ending === 'kiss' ? HISTORY_LINES.kiss : ending === 'hug' ? HISTORY_LINES.hug : undefined);
    return { ...next, flow: { phase: 'result', result: { ...state.flow.result, hangout: { ...h, ending, bondTo: bondScore(next, h.with) } } } };
  });
}

/** A spark answered in the Inbox: dating talk begins, or friends for a while. */
export function answerSpark(state: GameState, id: string, answer: 'date' | 'friends'): GameState {
  const r = romanceOf(state);
  if (answer === 'date') return withRomance(state, { sparks: { ...r.sparks, [id]: state.player.day } });
  return withRomance(state, { friendsUntil: { ...r.friendsUntil, [id]: state.player.day + ROMANCE.friendsDays } });
}

/** An invite answered "I'm in": booked for the day the message names (the next day). */
export function bookInvite(state: GameState, id: string, day: number, spot: string): GameState {
  return { ...state, social: { ...state.social, booked: [...(state.social.booked ?? []).filter((b) => b.who !== id), { who: id, day, spot }] } };
}

// ── Morning and night ──

/**
 * Each Morning (S4): the Best Friend posts every few days, checks in at moments that matter and moves
 * their story on; a Friend may invite the player for tomorrow.
 */
export function morningSocial(state: GameState): GameState {
  let next = state;
  const day = state.player.day;
  const bf = bestFriendPerson(state).id;

  next = bffPost(next, bf);
  // M13 (M13-D25): during Brian's tutorial he doesn't check in and nobody invites at random;
  // his own invite (D2-6) is the tutorial's.
  // ADR-076: without the tutorial, nobody writes before FIRST_DAYS.newsFrom either.
  if (firstDays(next)) return next;
  next = bffCheckIns(next, bf);
  next = bffStory(next, bf);

  // One invite at most a day, from a Friend or closer (not the partner's job to ask; they can, too).
  const friends = hangoutPeople(next).filter((id) => id !== bf && levelAtLeast(bondScore(next, id), 'Friend') && knowsYou(next, id) && !(next.social.booked ?? []).some((b) => b.who === id));
  for (const id of friends) {
    if (rollFor(day, id, 31) < HANGOUT.inviteChance * lean(id, 'invite')) {
      const spot = HANGOUT_SPOTS[Math.floor(rollFor(day, id, 32) * 3)];
      next = inviteMessage(next, id, spot, day + 1);
      break;
    }
  }
  return next;
}

/** Whether the Best Friend posts today: day 1, then every few days (M13-D22). */
export function bffPostsOn(day: number): boolean {
  return day >= BFF_FIRST_POST && (day - BFF_FIRST_POST) % BFF_POST_EVERY === 0;
}

/** The Best Friend's post for today, if today is a posting day (seeded by the day, never the main stream). */
export function bffPost(state: GameState, bf = bestFriendPerson(state).id): GameState {
  const day = state.player.day;
  if (!bffPostsOn(day) || state.flaunt.feed.some((p) => p.author === bf && p.day === day)) return state;
  return creatorPost(state, bf, seededRng(day * 977 + 13), { comments: [] });
}

function inviteMessage(state: GameState, id: string, spot: HangoutSpot, forDay: number, text?: string): GameState {
  const lines = text ? [text] : voice(id, 'invite', INVITE).map((l) => l.replace('{spot}', spot.name.toLowerCase()));
  const sent = sendMessage(state, id, 'invite', lines, `${spot.id}@${forDay}`);
  return sent;
}

/** The Best Friend checks in, once for each moment. */
function bffCheckIns(state: GameState, bf: string): GameState {
  const said = state.social.bff?.said ?? [];
  const say = (key: string, lines: string[], tier?: string): GameState => {
    const text = lines.map((l) => l.replace('{tier}', tier ?? ''));
    const sent = sendMessage(state, bf, 'bffCheckIn', text, key.split(':')[0]);
    return { ...sent, social: { ...sent.social, bff: { beat: state.social.bff?.beat ?? 0, beatDay: state.social.bff?.beatDay ?? 0, said: [...said, key] } } };
  };
  const tier = getTier(state.player);
  if (tier !== 'Nobody' && !said.includes(`tier:${tier}`)) return say(`tier:${tier}`, BFF_CHECK_IN.tier, term(tier));
  const band = getHeatBand(state.player);
  if (band === 'Danger' && !said.includes('danger')) return say('danger', BFF_CHECK_IN.danger);
  if (band === 'Hot' && !said.includes('hot')) return say('hot', BFF_CHECK_IN.hot);
  if (state.player.money < 0 && !said.includes('debt')) return say('debt', BFF_CHECK_IN.debt);
  if ((state.progress.stats.c_collab ?? 0) > 0 && !said.includes('collab')) return say('collab', BFF_CHECK_IN.collab);
  if (REPUTATION_BANDS.indexOf(state.player.reputationBand) >= 2 && !said.includes('fall')) return say('fall', BFF_CHECK_IN.fall);
  return state;
}

/** The Best Friend's story: five beats, one every few days from day 4. */
function bffStory(state: GameState, bf: string): GameState {
  const b = state.social.bff ?? { beat: 0, beatDay: 0, said: [] };
  if (b.beat >= BFF_STORY.length) return state;
  const due = b.beat === 0 ? BFF_STORY_START : b.beatDay + BFF_STORY_GAP;
  if (state.player.day < due) return state;
  const beat = BFF_STORY[b.beat];
  // ADR-106: the request waits until requests are open, so it is a real one.
  if (beat.kind === 'request' && !partOpen(state, 'requests')) return state;
  let next = state;
  if (beat.kind === 'request') {
    const req = REQUESTS.find((r) => r.id === `bff-stall-${bf}`);
    // The stall request takes the Goals board only when it's free; otherwise it's just a message.
    if (req && !next.progress.request) {
      next = { ...next, progress: { ...next.progress, request: { id: req.id, until: state.player.day + req.days, pay: req.money } } };
      next = sendMessage(next, bf, 'request', [beat.text], req.id);
    } else next = sendMessage(next, bf, 'bffStory', [beat.text], beat.topic);
  } else if (beat.kind === 'invite') {
    next = inviteMessage(next, bf, findSpot(beat.spot)!, state.player.day + 1, beat.text);
  } else next = sendMessage(next, bf, 'bffStory', [beat.text], beat.topic);
  return { ...next, social: { ...next.social, bff: { ...b, said: next.social.bff?.said ?? b.said, beat: b.beat + 1, beatDay: state.player.day } } };
}

/**
 * Each night (S4): a booked hangout that didn't happen costs bond and they write; a partner whose bond
 * fell below Friend ends it; a private couple may be rumoured about.
 */
export function nightSocial(state: GameState): GameState {
  let next = state;
  const day = state.player.day;
  // A confirmed rumour (event choice) makes the couple public.
  if (next.flags.includes('romance:public')) {
    next = { ...next, flags: next.flags.filter((f) => f !== 'romance:public') };
    if (romanceOf(next).partner) next = withRomance(next, { public: true });
  }
  const missed = (next.social.booked ?? []).filter((b) => b.day === day);
  for (const b of missed) {
    const spot = findSpot(b.spot);
    next = addBond(next, b.who, HANGOUT.missedBond, HISTORY_LINES.missed);
    next = sendMessage(next, b.who, 'missed', voice(b.who, 'missed', MISSED).map((l) => l.replace('{spot}', (spot?.name ?? 'there').toLowerCase())));
  }
  next = { ...next, social: { ...next.social, booked: (next.social.booked ?? []).filter((b) => b.day > day) } };

  const r = romanceOf(next);
  if (r.partner && bondScore(next, r.partner) < ROMANCE.breakBelow) {
    const ex = r.partner;
    next = sendMessage(endRelationship(next, ex, HISTORY_LINES.theyEnded), ex, 'theyEnded', THEY_ENDED);
  } else if (r.partner && !r.public && rollFor(day, r.partner, 41) < ROMANCE.rumourChance && !next.eventQueue.some((e) => e.id === 'dating-rumour')) {
    next = queueEvent(next, 'dating-rumour');
  }
  return next;
}

function handle(id: string): string {
  return findCreator(id)?.handle ?? id;
}

/** For the interface: is this the player's partner? */
export function isPartner(state: GameState, id: string): boolean {
  return romanceOf(state).partner === id;
}

