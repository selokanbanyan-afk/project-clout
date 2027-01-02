// ─────────────────────────────────────────────────────────────
// DAY-FLOW COMMANDS: the day, one decision at a time (GDD 4.2).
//
//   choose action → (mini-game) → result → [tier celebration]
//   → [event] → next action … → night moderation → sleep
//   → end-of-day check → tally → next day (morning check)
//
// Other command files: shopping.ts (the Map's stores),
// flaunt.ts (likes, offers), style.ts, home.ts, tools.ts.
//
// Content results come from game/performance.ts (Milestone 1); jobs,
// moderation and special actions use the fixed rewards in data/.
// Event selection and outcomes are in game/events.ts (Milestone 4).
// ─────────────────────────────────────────────────────────────

import { homePet, petAccount, petCheck, petMorning, petName, petPerk, petPostPerk, petPosted, petTime, starOf } from './pets';
import { petCaption, petComment } from '../data/pets';
import { fill } from '../text/language';
import { POST_LINES } from '../data/savedLines';
import { tx } from '../text/language';
import { term } from '../text/terms';
import { callbackFor } from '../data/callbacks';
import { brandPiece } from '../data/clothing';
import {
  AUTO_REWARD_MULTIPLIER,
  CHANCE_BASE,
  CHANCE_HEAT_BONUS,
  DAY_SLOTS,
  HEAT_DAILY_COOLING,
  LIKES_SHOWN_AT_RESULT,
  DEBT,
  FOLLOWER_TIERS,
  MAX_EVENTS_PER_DAY,
  MODERATION_COOLING,
  MODERATION_WIN_OVER,
  STAR_MULTIPLIERS,
} from '../config/gameConfig';
import { contentCaption, playerClipSeed } from '../data/videoClips';
import { findLocation } from '../data/locations';
import { STILL_TRENDING, VIEWS_PER_LIKE } from '../config/contentConfig';
import { MODERATION, findAction, type ActionMode, type StatChange } from '../data/actions';
import { BEST_MOVE, type CommentKind } from '../data/comments';
import { findOffer, findBrand, findCreator } from '../data/creators';
import { findEvent, type GameEvent } from '../data/events';
import type { FirstTimeId } from '../data/story/firstTimes';
import { STORY_FEED, type FeedComment, type FeedPost } from '../data/feed';
import { EQUIPMENT_LINES } from '../data/equipment';
import { HOMES, findHome } from '../data/homes';
import { findNiche } from '../data/niches';
import { findBoxTier } from '../data/van';
import { bandwagonFor, measureEngagement, rollPost, rollSidePost, type HeatEntry, type PostMode } from './performance';
import { boostLikes, climbLikes, tickLikes } from './likes';
import { notePlacesState, placeLock } from './places';
import { defaultRng, seededRng } from './rng';
import { storyGap } from './calendarDays';
import { openEverything, openParts, trendFrom } from './features';
import { addToFeed, applyChange, makeComments, newId, queueEvent, sortQueue, sumChanges } from './helpers';
import { addBond, bondAtLeast, castText, rivalPerson, setStance, storyPerson } from './social';
import { morningStories } from './characterStories';
import { chapterReady, closeChapter, morningChapter, questNews, settleQuests } from './mainStory';
import { jobTitle } from '../data/jobGrades';
import { bandShiftNetwork, morningNetwork } from './network';
import { beginTutorial, tutorialSignal as applyTutorialSignal } from './tutorial';
import { bffPost, hangoutDecline, hangoutOutcome, hangoutRefused, morningSocial, nightSocial, spotState } from './hangouts';
import { findSpot, hangoutActionId } from '../data/hangouts';
import { BOND_SET } from '../config/socialConfig';
import { rivalFor, afterActionFeed, creatorPost, likeBacks, morningFeed } from './feed';
import { serveOvernight } from './overnight';
import { MISSED_OFFER, OFFER_RETURN_DAYS } from '../config/flauntConfig';
import { book, bookCallbacks, capGain, chanceCheck, contentCheck, fadeTags, jobCheck, markShown, nightTrouble, outcomeChange, queueDueBooked, rememberTags, reputationNight, rollOutcome, scheduledFor, startMeltdownCap, statCheck, type PostFacts } from './events';
import {
  NIGHT_INDEX,
  calendar,
  choiceAvailable,
  slotsAllow,
  adContractNow,
  adContractPay,
  slotsLeft,
  actionBlockedReason,
  getArchetype,
  activeContracts,
  adRevenue,
  fanTips,
  contractFee,
  contractSlots,
  getDailyFixedCosts,
  getHouseholdTax,
  getFollowers,
  jobPay,
  livingCostPerSlot,
  offerPay,
  wearsBrandPiece,
  getHeat,
  getHeatBand,
  getTier,
  getWeeklyCosts,
  offerFit,
  productionCost,
  streamDonations,
  tierFor,
  undressedHeat,
  royalties,
} from './selectors';
import { boxToFilm, filmRng, openFindState } from './shopping';
import { refitRoom } from './home';
import { createDay, createInitialState, getState, updateState, type NewGameOptions, type StartPoint } from './store';
import type { ActionResult, ComposerOptions, EventResult, GameState, OfferEntry } from './types';
import { growStaff, moderatorNight, staffInRole } from './staff';
import { removeStaffState } from './team';
import { gameFor, recordPlay, starsFor, twistBonus, twistFor } from './minigames';
import { TWISTS } from '../data/minigames';
import { TRENDS, findTrend } from '../data/trends';
import { traitValue } from '../data/traits';
import { FITNESS_RULES, TREND_ROTATION, TREND_TIMING } from '../config/contentConfig';
import { bumpStat, checkProgress, morningProgress, trackAction } from './progress';
import { specialOutcome, weeklySpecials } from './specials';
import { findPerson } from '../data/people';
import { findOuting, outingChoiceLock, outingOutcome } from './outings';
import { beatsRival, markBeat, markJoined, rivalAfter, rivalMorning } from './rivalMove';
import { carriesSeries, partFor, partProblem, seriesCaption, seriesPosted } from './series';
import { closeSmallShow, doFavour, friendNight, spendFavours } from './favours';
import { DAY_IN_LIFE } from '../data/slots';
import { carryFor, carryName, jobPayFactor, leftBy, moodFor } from './slots';
import { AD_CONTRACT, CONTRACTS, VAN_SPECIAL_EFFECTS } from '../config/economyConfig';
import { formatMoney } from '../utils/format';

/** Automatic content skips the composer: these are its settings (the trend match still counts the outfit). */
export const DEFAULT_OPTIONS: ComposerOptions = { tone: 'neutral', pose: 'Stand', location: 'home', music: false, rigPose: 'stand', expression: 'calm' };

// ── Starting and resolving actions ────────────────────────────

/** Start an action: automatic resolves now; manual opens its mini-game first. */
export function startAction(actionId: string, mode: ActionMode, options?: ComposerOptions): void {
  // An action that needs more slots than are left can't start (SD 1.2). The interface blocks it too.
  const action = findAction(actionId);
  const state = getState();
  if (!action || state.flow.phase !== 'idle' || action.def.slots > slotsLeft(state)) return;
  // Tier, reputation, niche and opened specials are checked here too, not only on screen.
  const blocked = actionBlockedReason(state, actionId);
  // ADR-105: a post is made at a place the player has opened.
  const shut = action.kind === 'content' && options && action.def.options.includes('location') ? placeLock(state, options.location)?.why : undefined;
  if (blocked ?? shut) { updateState((s) => ({ ...s, toast: blocked ?? shut! })); return; }
  if (mode === 'manual') {
    updateState((state) => ({ ...state, flow: { phase: 'minigame', actionId, options } }));
  } else {
    updateState((state) => resolveAction(state, actionId, 'auto', options ?? DEFAULT_OPTIONS));
  }
}

/**
 * M11 S4: ask someone to hang out (or on a date) at a spot. One button, fixed effects (R1). If they
 * say no, no slot is spent and the no arrives in the Inbox; if yes, it goes through the one action path.
 */
export function askHangout(personId: string, spotId: string, asDate: boolean): void {
  const state = getState();
  const spot = findSpot(spotId);
  if (!spot || state.flow.phase !== 'idle') return;
  const ok = spotState(state, personId, spot, asDate);
  if (!ok.ok) { updateState((s) => ({ ...s, toast: ok.why })); return; }
  if (Math.random() < hangoutDecline(state, personId)) {
    updateState((s) => ({ ...hangoutRefused(s, personId), toast: tx('They answered in your Inbox.', 'Dia sudah membalas di Inbox.') }));
    return;
  }
  updateState((s) => resolveAction(s, hangoutActionId(spot.id), 'auto', { ...DEFAULT_OPTIONS, withPerson: personId, date: asDate }));
}

/** Out somewhere (ADR-089): the player picks one of the two choices. This spends the slot. */
export function chooseOuting(pick: number): void {
  updateState((state) => {
    if (state.flow.phase !== 'outing') return state;
    const choice = findOuting(state, state.flow.outing)?.choices[pick];
    if (!choice || outingChoiceLock(state, choice)) return state;
    return resolveAction(state, `out-${state.flow.outing}`, 'auto', { ...DEFAULT_OPTIONS, pick });
  });
}

/**
 * The mini-game is over (Milestone 6): its score (0–1) becomes 0–3
 * stars. A number above 1 is read as stars (the old placeholder,
 * kept for tests and the prototype tools).
 */
export function finishMiniGame(score: number): void {
  updateState((state) => {
    if (state.flow.phase !== 'minigame') return state;
    const stars = score > 1 ? (Math.min(3, Math.round(score)) as 1 | 2 | 3) : starsFor(Math.max(0, Math.min(1, score)));
    return resolveAction(state, state.flow.actionId, 'manual', state.flow.options ?? DEFAULT_OPTIONS, stars, undefined, score > 1 ? undefined : score);
  });
}

/** The player pressed Start on the mini-game's intro (the twist and difficulty are fixed from here). */
export function beginMiniGame(): void {
  updateState((state) => (state.flow.phase === 'minigame' ? { ...state, flow: { ...state.flow, started: true } } : state));
}

/** Leave a mini-game without doing the action. No slot is spent. */
export function cancelMiniGame(): void {
  updateState((state) => afterTurn(state));
}

/** A game saved or left in the middle of an activity: as it was before it (ADR-089). Anything else is unchanged. */
export function stepBack(state: GameState): GameState {
  return ['minigame', 'moderating', 'outing'].includes(state.flow.phase) ? afterTurn(state) : state;
}

/** Manual moderation's outcome, worked out by the mini-game (cooling and haters turned into fans). */
type ModerationOutcome = { cooling: number; converted: number };

/**
 * Every action goes through here (Milestone 2, M2-01): its slots are
 * spent and charged, it is logged, and the after-action check runs.
 */
function resolveAction(state: GameState, actionId: string, mode: ActionMode, options: ComposerOptions, stars?: number, moderation?: ModerationOutcome, score?: number): GameState {
  const action = findAction(actionId);
  if (!action) return state;
  const slotCount = action.def.slots;
  const slots = DAY_SLOTS.slice(state.day.slotIndex, state.day.slotIndex + slotCount);
  const slotName = slots[0] ?? 'Night';
  // Milestone 6: manual play pays by stars (0–3) and today's twist; Night owls earn more at Night.
  const game = gameFor(actionId);
  const twist = mode === 'manual' && game ? twistFor(state, game) : null;
  const extra = twistBonus(twist) * (slotName === 'Night' ? traitValue('nightReward', state.player.trait, 1) : 1);
  const multiplier = (mode === 'auto' ? AUTO_REWARD_MULTIPLIER : STAR_MULTIPLIERS[(stars ?? 2) as 0 | 1 | 2 | 3] ?? 1) * extra;
  const heatBefore = getHeat(state.player);

  let change: StatChange = {};
  let post: FeedPost | undefined;
  let tags: string[] = [];
  let next = state;
  let pull: ActionResult['pull'];

  let heatEntries: HeatEntry[] = [];
  let specialText: string | undefined;
  let bandwagonChance = 0;
  let hangoutScene: ActionResult['hangout'];
  let outingScene: ActionResult['outing'];
  let petScene: ActionResult['pet'];
  let petHelped: string | undefined;
  const star = action.kind === 'content' ? starOf(state, actionId, options) : undefined;
  const starName = star && petAccount(state, star.species)?.handle;
  // ADR-089: this post is a part of a series, or gets somewhere before the rival.
  const part = action.kind === 'content' && carriesSeries(action.def) ? partFor(state, options) : undefined;
  const series = part && !partProblem(state, part, options) ? part : undefined;
  const first = action.kind === 'content' && carriesSeries(action.def) && beatsRival(state, options.location);
  let cameAlong: string | undefined;
  // ADR-087: what the last action left, if this one uses it, and the slot's mood.
  const usedCarry = carryFor(state, action.kind, mode === 'manual');
  const mood = moodFor(state, action.kind);
  let withFriend: string | undefined;
  let night: 'fly' | 'flop' | undefined;
  let tips = 0;
  let adPay = 0;
  if (action.kind === 'content') {
    const content = action.def;
    const postMode: PostMode = mode === 'auto' ? { kind: 'auto' } : { kind: 'manual', stars: (stars ?? 2) as 0 | 1 | 2 | 3, bonus: extra };
    const roll = rollPost(state, content.id, options, postMode, defaultRng);
    bandwagonChance = bandwagonFor(state, roll.trend)?.accuseChance ?? 0;
    change = { fans: roll.fans, haters: roll.haters };
    heatEntries = roll.heat;
    const location = findLocation(options.location);
    tags = [...roll.tags, `tone:${options.tone}`];
    // v0.8 (M13-3): the caption comes from the place and the tone (data/captions.ts); a video's from its clip
    // (data/videoClips.ts); gifted, brand, collab and unboxing posts keep their own.
    let caption = contentCaption({ actionId: content.id, video: Boolean(content.views) || content.id === 'livestream', niche: state.player.niche, at: location.id, seed: playerClipSeed(state.player.day, state.day.slotIndex), move: options.move }, options.tone);
    let postTags: FeedPost['tags'];

    if (content.id === 'gifted' && options.offerId) {
      const offer = findOffer(options.offerId);
      const brand = offer && findBrand(offer.brandId)?.name;
      caption = tx(`thank you ${brand ?? 'to the brand'}!! i actually love it 💖`, `makasih ${brand ?? 'brand-nya'}!! beneran suka 💖`);
      postTags = ['ad'];
      if (offer?.pay) change = sumChanges(change, { money: Math.round(offerPay(state, offer) * multiplier) });
      next = { ...next, flaunt: { ...next.flaunt, offers: { ...next.flaunt.offers, [options.offerId]: { status: 'done' } } } };
      // Milestone 7: the gift includes the brand's own piece.
      const piece = offer ? brandPiece(offer.brandId) : undefined;
      if (piece && !next.wardrobe.owned.includes(piece.id)) next = { ...next, wardrobe: { ...next.wardrobe, owned: [...next.wardrobe.owned, piece.id] } };
    }
    // Brand contract (Milestone 5): a Brand deal post counts towards the contract's goal; the pay is the nightly fee.
    if (content.id === 'brand-deal' && options.offerId && next.flaunt.offers[options.offerId]?.status === 'active') {
      const offer = findOffer(options.offerId);
      const entry = next.flaunt.offers[options.offerId];
      caption = tx(`they pay me, but i really like it 🫶 #ad ${offer ? findBrand(offer.brandId)?.name ?? '' : ''}`, `dibayar sih, tapi emang bagus 🫶 #ad ${offer ? findBrand(offer.brandId)?.name ?? '' : ''}`);
      postTags = ['ad'];
      const pieceDay = offer && wearsBrandPiece(state, offer.brandId) ? state.player.day : entry.pieceDay;
      next = { ...next, flaunt: { ...next.flaunt, offers: { ...next.flaunt.offers, [options.offerId]: { ...entry, progress: (entry.progress ?? 0) + 1, pieceDay } } } };
    }
    // Ad revenue (Milestone 5): video posts only, from 5K followers, by views.
    const ads = adRevenue(state, roll.views);
    if (ads > 0) change = sumChanges(change, { money: ads });
    // Before that, fans tip a post of your own (ADR-103); a brand's post is paid by the brand.
    tips = content.id === 'gifted' || content.id === 'brand-deal' ? 0 : fanTips(state, mode === 'auto' ? undefined : stars ?? 2, roll.reach);
    if (tips > 0) change = sumChanges(change, { money: tips });
    // ADR-104: the ad contract pays for every post of your own; a loud ad brings haters.
    const ad = content.id === 'gifted' || content.id === 'brand-deal' ? undefined : adContractNow(state);
    if (ad) {
      adPay = adContractPay(state, ad.id, multiplier, roll.reach);
      change = sumChanges(change, { money: adPay, haters: ad.id === 'loud' ? Math.max(1, Math.round(getFollowers(state.player) * AD_CONTRACT.loudHaters)) : 0 });
    }
    // Milestone 6 niche rules: Gaming donations on streams; Travel pays to make every post.
    const donations = content.id === 'livestream' ? streamDonations(state, roll.likesFinal) : 0;
    if (donations > 0) change = sumChanges(change, { money: donations });
    const production = productionCost(state);
    if (production > 0) change = sumChanges(change, { money: -production });
    // Sport: a post straight after another post today adds Burnout Heat (its weakness).
    if (state.player.niche === FITNESS_RULES.niche && state.day.log.some((e) => findAction(e.actionId)?.kind === 'content')) {
      heatEntries = [...heatEntries, { points: FITNESS_RULES.backToBackBurnout, trouble: 'Burnout', label: tx('Back-to-back posts (Sport)', 'Posting beruntun (Olahraga)') }];
    }
    // Van Special (Milestone 7): wearing the cheap "designer" bag on camera, a fan may spot the fake.
    if (Object.values(state.wardrobe.equipped).includes('cheap-designer-bag') && seededRng(state.player.day * 131 + state.day.slotIndex * 17 + 7)() < VAN_SPECIAL_EFFECTS.fakeBagChance) {
      heatEntries = [...heatEntries, { points: VAN_SPECIAL_EFFECTS.fakeBagHeat, trouble: 'Legal', label: tx('A fan noticed your bag is fake', 'Seorang fan sadar tasmu palsu') }];
    }
    // Collab: the partner who accepted in Flaunt is tagged (SD 2.9, 2.15).
    const partner = content.id === 'collab' && state.flaunt.collab && state.flaunt.collab.untilDay >= state.player.day ? findCreator(state.flaunt.collab.creatorId) : undefined;
    if (partner) caption = tx(`finally made something with ${partner.handle} 🫶`, `akhirnya bikin konten bareng ${partner.handle} 🫶`);
    const boxId = content.id === 'unboxing' ? boxToFilm(state, options.boxId) : null;
    if (boxId) {
      // v0.8 (shops package): filmed boxes open with the Van's new rules too.
      // The same numbers the mini-game used to show the find (shopping.filmRng), so the find matches what was filmed.
      next = openFindState({ ...next, van: { ...next.van, boxes: { ...next.van.boxes, [boxId]: next.van.boxes[boxId] - 1 } } }, boxId, filmRng(next, boxId));
      const found = next.van.lastPull!;
      pull = found;
      caption = tx(`opened a ${findBoxTier(boxId).name} box and got ${found.rarity.toUpperCase()} 😳`, `buka box ${findBoxTier(boxId).name}, dapet yang ${term(found.rarity).toUpperCase()} 😳`);
      tags.push(`box:${found.rarity.toLowerCase()}`);
    }
    // ADR-087: straight from a job it is a "day in the life"; after a hangout, the friend is in it.
    if (usedCarry && !postTags && !partner && content.id !== 'unboxing') {
      if (usedCarry.kind === 'uniform') caption = DAY_IN_LIFE.replace('{item}', carryName(usedCarry).toLowerCase());
      if (usedCarry.kind === 'friend') { withFriend = usedCarry.who; caption = `${caption} (${tx('with', 'bareng')} ${findCreator(withFriend ?? '')?.handle ?? tx('a friend', 'temen')})`; }
    }
    if ((roll.reach === 'popular' && petPostPerk(state, content, options) > 1) || (roll.night === 'fly' && petPerk(state, 'Sneaky') > 1)) petHelped = homePet(state)?.species;
    // ADR-122: the pet has the caption; the photo brings you closer.
    if (star) { caption = petCaption(petName(state, star.species), state.player.day); next = petPosted(next, star.species); }
    // ADR-089: a part of a series has its own caption, and the friend it needs is in the picture.
    if (series) {
      caption = seriesCaption(state, series);
      withFriend = series.need.friend ?? withFriend;
    }
    night = roll.night;
    // ADR-086: a raid, a landmark pass or a second wind is used up by the post it helped.
    next = spendFavours(next, content.id, location.id);
    const likesShown = Math.round(roll.likesFinal * LIKES_SHOWN_AT_RESULT);
    post = {
      id: newId('p'),
      author: 'player',
      kind: content.views ? 'video' : content.id === 'livestream' ? 'stream' : content.id === 'gifted' ? 'sponsored' : 'photo',
      day: state.player.day,
      slot: slotName,
      caption,
      trendTag: roll.trend.rides ? `#${roll.trend.tag}` : undefined,
      likes: likesShown,
      likesFinal: roll.likesFinal,
      views: roll.views,
      reach: roll.reach,
      comments: [...(starName ? [{ author: starName, kind: 'fan' as const, text: petComment(state.player.day) }] : []), ...makeComments(options.tone, Math.min(4, Math.max(1, roll.comments)), { player: true, kind: content.views ? 'video' : content.id === 'livestream' ? 'stream' : 'photo', actionId: content.id, at: location.id, trendTag: roll.trend.rides ? roll.trend.tag : undefined, ad: postTags?.includes('ad') })],
      tags: postTags,
      earned: { fans: roll.fans, haters: roll.haters, money: change.money },
      actionId: content.id,
      pose: options.pose,
      rigPose: options.rigPose,
      move: options.move,
      expression: options.expression,
      tone: options.tone,
      stillTrending: roll.reach !== 'ordinary',
      mode,
      stars: mode === 'manual' ? stars ?? 3 : undefined,
      location: location.name,
      commentCount: roll.comments,
      engagementSample: roll.engagementSample,
      outfitIds: roll.outfitIds,
      breakdown: roll.factors.map((f) => ({ label: f.label, value: f.value, acts: f.acts })),
      heat: roll.heat,
      partner: partner?.id,
      withFriend,
      withPet: star?.species,
      shot: { at: location.id, ...(location.id === 'home' ? { home: findHome(state.owned.homeId).tier } : {}) },
    };
  } else if (action.kind === 'job') {
    const job = action.def;
    change = { money: Math.round(jobPay(state, job) * multiplier * jobPayFactor(state)), fans: job.fans ? Math.round(job.fans * multiplier) : undefined };
    if (job.heat) heatEntries = [{ points: job.heat.points, trouble: job.heat.trouble, label: jobTitle(job.id, getTier(state.player)) }];
    tags = job.tags;
    if (job.postsWork) {
      post = {
        id: newId('p'), author: 'player', kind: 'work', day: state.player.day, slot: slotName, caption: fill(POST_LINES.work, { job: jobTitle(job.id, getTier(state.player)) }), tags: ['work'],
        likes: 40, likesFinal: 100, reach: 'ordinary', comments: makeComments('neutral', 2, { player: true, kind: 'work' }), earned: { fans: change.fans ?? 0, haters: 0, money: change.money }, actionId: job.id,
      };
    }
  } else if (action.kind === 'moderation') {
    // Automatic: −4 Heat; Manual: −4 to −8 by stars, and some haters turned into fans (SD 1.6).
    // Sport converts haters faster (its strength, Milestone 6).
    const convertMult = state.player.niche === FITNESS_RULES.niche ? FITNESS_RULES.conversionMult : 1;
    const converted = Math.round((moderation ? moderation.converted : 3) * convertMult);
    change = { heat: -(moderation ? moderation.cooling : MODERATION_COOLING.auto), fans: converted, haters: -converted };
    tags = ['moderation'];
  } else if (action.kind === 'hangout') {
    // M11 S4: a hangout or date: bond, its cost, a little Burnout cooled; no followers.
    const outcome = hangoutOutcome(next, action.def, options);
    next = outcome.state;
    change = outcome.change;
    hangoutScene = outcome.scene;
    tags = ['hangout'];
    cameAlong = hangoutScene.with;
  } else if (action.kind === 'outing') {
    // ADR-089: going out: what the choice did.
    const def = findOuting(state, action.def.id)!;
    const pick = options.pick ?? 0;
    const outcome = outingOutcome(next, def, pick);
    next = def.id === 'rival-meet' ? markJoined(outcome.state) : outcome.state;
    change = outcome.change;
    outingScene = outcome.scene;
    if (def.choices[pick].bond === 'up') cameAlong = def.who;
    tags = ['outing'];
  } else if (action.kind === 'pet') {
    // ADR-122: an hour with the pet: friendship, and less Burnout.
    const outcome = petTime(next, action.def.id);
    next = outcome.state;
    change = outcome.change;
    petScene = outcome.scene;
    tags = ['pet'];
  } else if (action.kind === 'special') {
    const reward = action.def.reward;
    change = { ...reward, fans: reward.fans ? Math.round(reward.fans * multiplier) : undefined };
    next = { ...next, specials: next.specials.filter((id) => id !== actionId) };
    // Milestone 6: specials with their own rules (duel, pop-up, merch, runway, dance-off, expansion, rebrand).
    const outcome = specialOutcome(next, actionId, score ?? (stars ?? 2) / 3, options);
    if (outcome) {
      next = outcome.state;
      change = sumChanges(change, outcome.change);
      specialText = outcome.text;
    }
    next = closeSmallShow(next, actionId);
  }

  // The gain cap (Milestone 6): one action never adds more than a third of the gap to the next tier.
  // Moderation only turns haters into fans (the total stays the same), so it is not capped:
  // capping the fans alone would lose followers.
  if (action.kind !== 'moderation' && ((change.fans ?? 0) > 0 || (change.haters ?? 0) > 0)) {
    const capped = capGain(state.player, change.fans ?? 0, change.haters ?? 0);
    change = { ...change, fans: change.fans !== undefined ? capped.fans : undefined, haters: change.haters !== undefined ? capped.haters : undefined };
    if (post?.earned) post = { ...post, earned: { ...post.earned, fans: change.fans ?? 0, haters: change.haters ?? 0 } };
  }

  const livingCost = livingCostPerSlot(state) * slots.length;
  // Each Heat rise keeps its own trouble type (SD 3.7).
  let player = applyChange(applyChange(next.player, change), { money: -livingCost });
  // Lead, Dec 17: a job, hangout or special while topless or in underwear (posts carry it in their estimate).
  const bare = action.kind !== 'content' && action.kind !== 'moderation' && action.kind !== 'pet' ? undressedHeat(state) : null;
  if (bare) heatEntries = [...heatEntries, bare];
  for (const h of heatEntries) player = applyChange(player, { heat: h.points, trouble: h.trouble });
  const isTonightsModeration = action.kind === 'moderation' && state.day.slotIndex >= NIGHT_INDEX && (state.day.moderation === 'scheduled' || state.day.moderation === 'skipped');

  next = {
    ...next,
    player,
    day: {
      ...next.day,
      slotIndex: next.day.slotIndex + slots.length,
      log: [...next.day.log, { actionId, mode, slots, postId: post?.id, money: change.money ?? 0 }],
      moderation: isTonightsModeration ? 'done' : next.day.moderation,
      income: next.day.income + Math.max(0, change.money ?? 0),
      livingCosts: next.day.livingCosts + livingCost,
      slotsCharged: next.day.slotsCharged + slots.length,
      tags: [...next.day.tags, ...tags],
    },
  };
  // ADR-087: what was left is used up or gone; this action leaves its own for the next slot.
  if (usedCarry) next = { ...next, progress: { ...next.progress, carryUsed: { ...next.progress.carryUsed, [usedCarry.kind]: state.player.day } } };
  const left = leftBy(next, action, cameAlong);
  next = { ...next, day: { ...next.day, carry: left && !left.again ? left : undefined } };
  next = rememberTags(next, tags);

  // Earlier posts today keep climbing (SD 2.3).
  next = climbLikes(next);
  if (post) {
    next = addToFeed(next, [post]);
    if (action.kind === 'content') {
      // Creators who know you may like it back (SD 2.9); a ridden trend is a cue for the rival (SD 2.8).
      next = likeBacks(next, post.id, defaultRng);
      if (post.trendTag) next = { ...next, flaunt: { ...next.flaunt, rivalCue: post.trendTag } };
      // A collab makes the partner a Friend (SD 2.9; M11: bond).
      if (post.partner) next = bondAtLeast({ ...next, flaunt: { ...next.flaunt, collab: null, collabedOn: { ...next.flaunt.collabedOn, [post.partner]: next.player.day } } }, post.partner, BOND_SET.collab, tx('You did a collab', 'Kalian membuat collab'));
    }
    // Engagement is measured from the last 7 days of posts (SD 2.13, D-05).
    if (post.engagementSample !== undefined) next = { ...next, player: { ...next.player, engagement: measureEngagement(next) } };
  }
  next = afterActionFeed(next, defaultRng);
  // ADR-089: the series moves on; the rival's plan happens once its slot has passed.
  if (series) next = seriesPosted(next, series);
  if (first) next = markBeat(next);
  next = rivalAfter(next);

  // Milestone 6: practice (mastery), lifetime counters, the creator request, then goals, briefs, milestones, achievements.
  if (mode === 'manual' && game) next = { ...next, progress: { ...next.progress, mastery: recordPlay(next.progress.mastery, game, stars ?? 0) } };
  next = trackAction(next, { actionId, kind: action.kind, mode, stars, post, options });
  const progressed = checkProgress(next);
  // ADR-121: a Chapter's quest done by this action is paid, and named on the result.
  next = settleQuests(progressed.state);
  const questLines = questNews(progressed.state, next);

  // Tier celebration (SD 9.7), counted with any fans a goal just paid.
  const celebrated = celebrateTierUp(next, state);
  const tierReached = celebrated !== next ? getTier(celebrated.player) : undefined;
  next = celebrated;

  next = afterActionCheck(next, heatBefore, action.kind === 'content' ? actionId : undefined, action.kind === 'job' ? actionId : undefined, bandwagonChance, { slot: slotName, move: options.move, at: options.location });
  // ADR-122: the pet's own cards, when nothing else is waiting.
  next = petCheck(next, action.kind === 'pet' ? ['play'] : action.kind === 'content' && options.location === 'home' ? ['home', ...(star ? ['photo' as const] : []), ...(actionId === 'livestream' ? ['live' as const] : [])] : [], defaultRng);

  const result: ActionResult = {
    actionId,
    mode,
    stars,
    score,
    twist: twist ? TWISTS[twist].name : undefined,
    news: progressed.news.length || questLines.length || specialText ? [...(specialText ? [specialText] : []), ...questLines, ...progressed.news] : undefined,
    change,
    livingCost,
    // Goal, brief and request money is on its own chips, so the big number is this action's own pay.
    cash: next.player.money - state.player.money - ((next.day.goalMoney ?? 0) - (state.day.goalMoney ?? 0)),
    slots,
    heat: heatEntries,
    tierReached,
    pull,
    hangout: hangoutScene,
    outing: outingScene,
    pet: petScene,
    petHelped,
    series: series ? { id: series.def.id, part: series.part } : undefined,
    tips: tips || undefined,
    adPay: adPay || undefined,
    slotNews: { mood, night, used: usedCarry, left },
    post: post ? { id: post.id, likesShown: post.likes, likesFinal: post.likesFinal ?? post.likes, views: post.views, reach: post.reach, comments: post.comments, commentCount: post.commentCount, trendTag: post.trendTag } : undefined,
  };
  return { ...next, flow: { phase: 'result', result } };
}

/** Places just opened for filming stay open, and the player is told (ADR-105; app/PlacesWatch.tsx). */
export function notePlaces(): void {
  updateState((state) => notePlacesState(state));
}

/**
 * The likes of today's posts climb one small step, with the followers they bring (game/likes.ts, app/LikesTicker.tsx).
 * Those followers can reach a new tier: its cutscene then waits for the next result, so it never interrupts.
 */
export function likesTick(): void {
  updateState((state) => {
    if (state.flow.phase !== 'idle') return state;
    const next = tickLikes(state, defaultRng);
    return next.player.fans > state.player.fans ? celebrateTierUp(next, state) : next;
  });
}

// ── Event checks (SD 9.4) ─────────────────────────────────────

/** After each action: due follow-ups, stat events, and the chance event on chance days (SD 9.4). */
function afterActionCheck(state: GameState, _heatBefore: number, contentId?: string, jobId?: string, bandwagonChance = 0, post?: PostFacts): GameState {
  let next = queueDueBooked(state);
  next = statCheck(next, defaultRng);
  // A shift or a post may bring one of its own cards (a job's, a content type's);
  // then the general chance roll waits for the next action.
  const queuedBefore = next.eventQueue.length;
  next = jobCheck(next, jobId, defaultRng);
  next = contentCheck(next, contentId, defaultRng, bandwagonChance, post);
  if (next.eventQueue.length > queuedBefore) return next;
  return chanceCheck(next, contentId, defaultRng);
}

/** A headline post about the player (SD 2.11), liked through the shared model. */
function headlinePost(state: GameState, slot: FeedPost['slot'], caption: string, milestone = false): FeedPost {
  const rolled = rollSidePost(getFollowers(state.player), defaultRng);
  return { id: newId('h'), author: 'player', kind: 'headline', day: state.player.day, slot, caption, likes: rolled.likes, likesFinal: rolled.likes, reach: rolled.reach, commentCount: rolled.commentCount, comments: makeComments('wholesome', 1, { player: true, milestone }) };
}

/**
 * A new tier: a headline in the feed, and the celebration waits its turn. Only when the followers climb past
 * the best tier so far: falling a tier (a rebrand) is no party, and neither is climbing back to an old one.
 */
export function celebrateTierUp(state: GameState, before: GameState): GameState {
  const now = getFollowers(state.player);
  const rank = (followers: number) => FOLLOWER_TIERS.findIndex((t) => t.name === tierFor(followers));
  if (rank(now) <= rank(Math.max(before.progress.peak, getFollowers(before.player)))) return state;
  const slot = DAY_SLOTS[Math.min(before.day.slotIndex, NIGHT_INDEX)];
  const tier = tierFor(now);
  return addToFeed({ ...state, pendingCelebration: tier, progress: { ...state.progress, peak: Math.max(state.progress.peak, now) } }, [headlinePost(state, slot, fill(POST_LINES.tier, { name: state.player.handle, tier: term(tier) }), true)]);
}

/** Show the highest waiting event (at most one per check point, three a day), or move on. */
function nextEventOrTurn(state: GameState): GameState {
  const queue = sortQueue(state.eventQueue);
  const [first, ...rest] = queue;
  if (first && state.day.eventsToday < MAX_EVENTS_PER_DAY) {
    const event = findEvent(first.id);
    let next: GameState = {
      ...state,
      // Displaced chance events expire; others wait (SD 9.5).
      eventQueue: rest.filter((q) => q.category !== 'chance'),
      day: { ...state.day, eventsToday: state.day.eventsToday + 1 },
      flow: { phase: 'event', eventId: first.id, chosen: null },
    };
    next = markShown(next, first.id);
    // The cause is the creator's own post, liked by their own audience (SD 2.8, 2.11).
    // M11: a cause post by "sasha" is by the player's own rival (Sasha or Simon).
    if (event?.causePost) next = creatorPost(next, event.causePost.authorId === 'sasha' ? rivalPerson(next).id : event.causePost.authorId, defaultRng, { kind: 'event', caption: castText(next, event.causePost.caption), eventId: first.id });
    return next;
  }
  // Daily cap reached: chance events expire, the rest wait for Morning.
  return afterTurn({ ...state, eventQueue: state.day.eventsToday >= MAX_EVENTS_PER_DAY ? queue.filter((q) => q.category !== 'chance') : queue });
}

/** Decide what comes after a result or an event. */
function afterTurn(state: GameState): GameState {
  // ADR-120: a Chapter closes right after its last card (and any tier it brought).
  const closing = chapterReady(state);
  if (closing) return { ...state, flow: { phase: 'chapter', id: closing } };
  if (state.day.slotIndex >= DAY_SLOTS.length) return endOfDay(state);
  if (state.day.slotIndex >= NIGHT_INDEX && state.day.moderation === 'scheduled') return { ...state, flow: { phase: 'moderation' } };
  return { ...state, flow: { phase: 'idle' } };
}

export function continueAfterResult(): void {
  updateState((state) => {
    if (state.pendingCelebration) return { ...state, flow: { phase: 'celebration', tier: state.pendingCelebration }, pendingCelebration: null };
    if (state.pendingMilestone !== null) return { ...state, flow: { phase: 'milestone', index: state.pendingMilestone }, pendingMilestone: null };
    return nextEventOrTurn(state);
  });
}

/** After a tier celebration, a milestone or a Chapter's closing card: a milestone that was waiting, then events; after a Chapter, the day goes on. */
export function continueAfterCelebration(): void {
  updateState((state) => {
    if (state.flow.phase === 'chapter') return afterTurn(closeChapter(state, state.flow.id));
    if (state.pendingMilestone !== null) return { ...state, flow: { phase: 'milestone', index: state.pendingMilestone }, pendingMilestone: null };
    return nextEventOrTurn(state);
  });
}

/**
 * Pick one of an event's choices: roll it if it has "?", apply what it
 * does (sizes are shares of the audience, Milestone 4) and show the outcome.
 * The stat check runs again after the choice (SD 9.4).
 */
export function chooseEventOption(index: number): void {
  updateState((state) => applyEventChoice(state, index));
}

export function applyEventChoice(state: GameState, index: number, rng = defaultRng): GameState {
  if (state.flow.phase !== 'event' || state.flow.chosen !== null) return state;
  const event = findEvent(state.flow.eventId);
  const choice = event?.choices[index];
  if (!event || !choice || !choiceAvailable(state.player, choice) || !slotsAllow(state, choice)) return state;

  const { variant, outcome } = rollOutcome(choice, rng);
  const change = outcomeChange(state.player, outcome, rng);
  let next: GameState = { ...state, player: applyChange(state.player, change) };
  // Debt (SD 8.4): a rescue clears the balance; any lifeline choice, Refuse included, counts as used.
  if (choice.clearDebt && next.player.money < 0) next = { ...next, player: { ...next.player, money: 0, debt: { ...next.player.debt, since: null } } };
  if (event.id === 'lifeline') next = { ...next, player: { ...next.player, debt: { ...next.player.debt, lastLifelineDay: next.player.day } } };
  if (event.id === 'debt-asset') next = loseAsset(next);
  if (event.id.startsWith('meltdown-')) next = bumpStat({ ...next, player: startMeltdownCap(next.player) }, 'melts');
  if (outcome.opensSpecial && !next.specials.includes(outcome.opensSpecial)) next = { ...next, specials: [...next.specials, outcome.opensSpecial] };
  if (outcome.followUp) next = book(next, outcome.followUp, storyGap(outcome.followUp, next.player.day) ?? outcome.followUpDays ?? 0);
  if (outcome.flag && !next.flags.includes(outcome.flag)) next = { ...next, flags: [...next.flags, outcome.flag] };
  // ADR-104: slots the choice takes, and likes on the latest posts.
  if (choice.costSlots) {
    const from = next.day.slotIndex;
    const taken = Object.fromEntries(DAY_SLOTS.slice(from, from + choice.costSlots).map((s) => [s, castText(next, event.title)]));
    next = { ...next, day: { ...next.day, slotIndex: from + choice.costSlots, takenBy: { ...next.day.takenBy, ...taken }, carry: undefined } };
  }
  if (outcome.likesBoost) {
    const k = outcome.likesBoost;
    next = { ...next, flaunt: { ...next.flaunt, feed: next.flaunt.feed.map((p) => (p.author === 'player' && p.day >= next.player.day - 1 && p.kind !== 'headline' ? boostLikes(p, k) : p)) } };
  }
  // Siding with the rival makes them a Friend (M11: the player's own rival, Sasha or Simon).
  if (outcome.flag === 'ally:sasha') next = bondAtLeast(next, rivalPerson(next).id, BOND_SET.ally, tx('You and your rival made peace', 'Kamu dan rivalmu berdamai'));
  // ADR-119: a Character Story's card changes the bond with its person, and how things stand with the rival.
  const about = storyPerson(next, event.with);
  if (about && outcome.stance) next = setStance(next, about, outcome.stance);
  if (about && outcome.bond) next = addBond(next, about, outcome.bond, castText(next, `${event.title}: ${choice.label}`));
  if (choice.fanLossShare) next = { ...next, player: { ...next.player, fans: Math.round(next.player.fans * (1 - choice.fanLossShare)) } };
  if (outcome.feedPost) {
    // Outcome posts follow the same rules as any post and carry the choice's mood (SD 2.11).
    const tone = (change.haters ?? 0) > 0 ? 'spicy' : 'wholesome';
    const rolled = rollSidePost(getFollowers(next.player), defaultRng, { tone });
    next = addToFeed(next, [{ id: newId('e'), author: 'player', kind: 'event', day: next.player.day, slot: DAY_SLOTS[Math.min(next.day.slotIndex, NIGHT_INDEX)], caption: castText(next, outcome.feedPost), likes: rolled.likes, likesFinal: rolled.likes, reach: rolled.reach, commentCount: rolled.commentCount, comments: makeComments(tone, 2, { player: true, kind: 'event' }), eventId: event.id, tone }]);
  }
  // A Meltdown or a band change is news (SD 2.11).
  if (event.id.startsWith('meltdown-')) next = addToFeed(next, [headlinePost(next, DAY_SLOTS[Math.min(next.day.slotIndex, NIGHT_INDEX)], fill(POST_LINES.meltdown, { event: castText(next, event.title) }))]);
  next = statCheck(next, rng);
  next = celebrateTierUp(next, state);
  // The tally shows what the day's events cost or paid.
  next = { ...next, day: { ...next.day, eventMoney: (next.day.eventMoney ?? 0) + next.player.money - state.player.money } };
  next = bookCallbacks(next);
  const result: EventResult = { variant, outcome: castText(next, outcome.outcome), change, followUp: outcome.followUp ?? callbackFor(outcome.flag)?.event, feedPost: Boolean(outcome.feedPost), opensSpecial: outcome.opensSpecial, ...(about && outcome.bond ? { bond: { who: about, up: outcome.bond > 0 } } : {}) };
  return { ...next, flow: { phase: 'event', eventId: event.id, chosen: index, result } };
}

/** A notice: one button and nothing it changes. It closes on that button, with no second page (ADR-097). */
export function isNotice(event: GameEvent): boolean {
  const [only, more] = event.choices;
  return !more && event.id !== 'debt-asset' && !Object.keys(only.change).length && !only.share && !only.size && !only.rolled && !only.followUp && !only.flag;
}

export function closeNotice(): void {
  updateState((state) => applyEventChoice(state, 0));
  continueAfterEvent();
}

export function continueAfterEvent(): void {
  // An event's fans can reach a new tier too: it is celebrated before the day goes on.
  updateState((state) => (state.pendingCelebration ? { ...state, flow: { phase: 'celebration', tier: state.pendingCelebration }, pendingCelebration: null } : afterTurn(state)));
}

// ── Night moderation (SD 1.6, 2.12) ───────────────────────────

export function moderateAutomatically(): void {
  updateState((state) => resolveAction(state, MODERATION.id, 'auto', DEFAULT_OPTIONS));
}

/** Comments waiting for moderation: today's own posts only (SD 1.6, 2.12). */
export function commentsToModerate(state: GameState): FeedComment[] {
  return state.flaunt.feed.filter((p) => p.author === 'player' && p.day === state.player.day).flatMap((p) => p.comments);
}

/** Manual moderation: the Block / Reply / Like mini-game on today's comments. Nothing to moderate: no mini-game (T-03). */
export function moderateManually(): void {
  updateState((state) => {
    const comments = commentsToModerate(state);
    if (!comments.length) return state;
    return { ...state, flow: { phase: 'moderating', comments: comments.slice(0, 6), index: 0, correct: 0 } };
  });
}

export function moderationPick(move: 'Block' | 'Reply' | 'Like'): void {
  updateState((state) => {
    if (state.flow.phase !== 'moderating') return state;
    const { comments, index, correct } = state.flow;
    const right = BEST_MOVE[comments[index].kind as CommentKind] === move;
    const nextIndex = index + 1;
    if (nextIndex < comments.length) return { ...state, flow: { ...state.flow, index: nextIndex, correct: correct + (right ? 1 : 0) } };

    return moderationResult(state, (correct + (right ? 1 : 0)) / comments.length);
  });
}

/**
 * Comment Duty's result (Milestone 6, two-shot build): the score (0–1)
 * cools Heat by 4 to 8 and wins over 0.4% to 2.4% of the haters.
 */
function moderationResult(state: GameState, score: number): GameState {
  const q = Math.max(0, Math.min(1, score));
  const cooling = Math.round(MODERATION_COOLING.auto + q * (MODERATION_COOLING.manualMax - MODERATION_COOLING.auto));
  const converted = Math.round(state.player.haters * (MODERATION_WIN_OVER.base + MODERATION_WIN_OVER.perScore * q));
  return resolveAction(state, MODERATION.id, 'manual', DEFAULT_OPTIONS, starsFor(q), { cooling, converted }, q);
}

/** The timed Comment Duty mini-game is over (Milestone 6). */
export function finishModeration(score: number): void {
  updateState((state) => (state.flow.phase === 'moderating' ? moderationResult(state, score) : state));
}

/** Skip tonight's moderation: frees the Night slot, at a risk (SD 1.6). */
export function skipTonightsModeration(): void {
  updateState((state) => afterTurn({ ...state, day: { ...state.day, moderation: 'skipped' } }));
}

export function restoreTonightsModeration(): void {
  updateState((state) => (state.day.slotIndex < NIGHT_INDEX ? { ...state, day: { ...state.day, moderation: staffInRole(state, 'Moderator') ? 'staff' : 'scheduled' } } : state));
}

/** Ask a friend for their favour (ADR-086). Covering the Night frees it, so the turn is worked out again. */
export function askFavour(id: string): void {
  updateState((state) => {
    const next = doFavour(state, id);
    if (next === state || state.flow.phase !== 'moderation') return next;
    // Asked from the Night's card, which closes: their words come as a message on screen.
    return afterTurn({ ...next, toast: `${findPerson(id)?.name}: “${next.social.inbox?.[0].text}”` });
  });
}

/** Go to sleep now, leaving free slots unused. Moderation still runs if scheduled. */
export function goToSleep(): void {
  updateState((state) => {
    const slotIndex = state.day.moderation === 'scheduled' ? Math.max(state.day.slotIndex, NIGHT_INDEX) : DAY_SLOTS.length;
    return afterTurn({ ...state, day: { ...state.day, slotIndex } });
  });
}

// ── End of day and the next Morning ───────────────────────────

/**
 * End-of-day check (SD 9.4), after night moderation. Settles once:
 * living costs for slots that passed unused (T-01), upkeep, weekly bills
 * on day 7, Heat cooling, final likes, the skip-moderation risk (T-02)
 * and debt (SD 8.4). At most one event plays here (one per check point);
 * the rest wait for Morning. Then the tally.
 */
function endOfDay(state: GameState): GameState {
  let next = state;
  if (!next.day.settledCosts) {
    const unpaidSlots = Math.max(0, DAY_SLOTS.length - next.day.slotsCharged);
    const living = unpaidSlots * livingCostPerSlot(next);
    const fixed = getDailyFixedCosts(next);
    const payday = calendar(next.player.day).weeklyCostsDue;
    const weekly = payday ? getWeeklyCosts(next) : 0;
    // Household tax, like The Sims' bills (Milestone 5).
    const tax = getHouseholdTax(next);
    // A Moderator handles tonight's comments (Milestone 5): Heat cooled and haters won over by skill.
    const staffNight = next.day.moderation === 'staff' ? moderatorNight(next, seededRng(next.player.day * 7_919 + 13)()) : null;
    const staffConverted = staffNight ? Math.round(staffNight.converted * (next.player.niche === FITNESS_RULES.niche ? FITNESS_RULES.conversionMult : 1)) : 0;
    // Their night counts for the weekly brief too (ADR-083).
    if (staffNight) next = { ...next, progress: { ...next.progress, stats: { ...next.progress.stats, mods: (next.progress.stats.mods ?? 0) + 1 } }, player: applyChange(next.player, { heat: -staffNight.cooling, fans: staffConverted - staffNight.misblocked, haters: staffNight.misblocked - staffConverted }) };
    // ADR-086: a friend covered tonight. Badly.
    if (next.day.moderation === 'friend') next = friendNight(next);
    // TM-04: a botched night is reported.
    if (staffNight?.mistake) next = { ...next, toast: tx(`${staffInRole(next, 'Moderator')?.name ?? 'Your moderator'} blocked the wrong people tonight. ${staffNight.misblocked} fans became haters.`, `${staffInRole(next, 'Moderator')?.name ?? 'Moderatormu'} salah memblokir orang malam ini. ${staffNight.misblocked} fans jadi haters.`) };
    // ADR-089: the rival went where they said, even if the player slept through it.
    next = rivalAfter({ ...next, day: { ...next.day, slotIndex: DAY_SLOTS.length } });
    // Brand contracts pay every night they run; the goal is checked on the last night (Milestone 5).
    next = settleContracts(next);
    // v0.9 (ADR-082): old posts keep earning a little, from 5K followers.
    const earned = royalties(next);
    if (earned) next = { ...next, player: { ...next.player, money: next.player.money + earned }, day: { ...next.day, royalties: earned } };
    // Van Special (Milestone 7): the cursed hamster wheel, now and then a noise complaint.
    const noisy = Object.values(next.owned.placed).includes('cursed-wheel') && seededRng(next.player.day * 977 + 3)() < VAN_SPECIAL_EFFECTS.wheelChance;
    const fine = noisy ? VAN_SPECIAL_EFFECTS.wheelFine : 0;
    if (noisy) next = { ...next, toast: tx(`Your hamster ran in its wheel all night and the neighbors complained. You paid ${formatMoney(fine)}.`, `Hamstermu berlari di rodanya semalaman dan tetangga mengeluh. Kamu membayar ${formatMoney(fine)}.`) };
    // Daily trouble and the hater tilt come before the night's cooling (SD 3.4, 3.7).
    next = nightTrouble({ ...next, player: applyChange(next.player, { money: -(living + fixed + weekly + tax + fine) }) });
    const quiet = findHome(next.owned.homeId).perk;
    const cooling = HEAT_DAILY_COOLING + (quiet?.kind === 'quiet' ? quiet.value : 0) + traitValue('nightCooling', next.player.trait, 0);
    const player = applyChange(next.player, { heat: -cooling });
    next = climbLikes({ ...next, player }, true);
    // Payday: staff grow a little each week, up to their potential.
    if (payday && next.owned.team.length) next = { ...next, owned: { ...next.owned, team: growStaff(next.owned.team) } };
    const likesToday = next.flaunt.feed.filter((p) => p.author === 'player' && p.day === next.player.day).reduce((s, p) => s + p.likes, 0);
    next = { ...next, day: { ...next.day, settledCosts: { fixed: fixed + fine, weekly, tax }, likesToday, livingCosts: next.day.livingCosts + living, slotsCharged: DAY_SLOTS.length } };

    // Skipping moderation carries a risk (SD 1.6): the chance roll, read at the end of the day.
    if (next.day.moderation === 'skipped' && Math.random() < CHANCE_BASE + CHANCE_HEAT_BONUS[getHeatBand(next.player)]) next = queueEvent(next, 'unmoderated');
    next = debtCheck(next);
    // M11 S4: missed hangouts, a partner who has had enough, rumours about a private couple.
    next = nightSocial(next);
    // Reputation follows the hater share slowly (SD 3.4, O-M11).
    const bandBefore = next.player.reputationBand;
    const rep = reputationNight(next);
    next = { ...rep.state, day: { ...rep.state.day, reputationDrift: rep.drift } };
    // M11 S3 (S-D8): a fall to Controversial or worse costs Beloved followers and draws Controversial ones.
    if (rep.changed === 'worse') next = bandShiftNetwork(next, bandBefore);
    if (rep.changed) next = addToFeed(next, [headlinePost(next, 'Night', fill(rep.changed === 'worse' ? POST_LINES.disliked : POST_LINES.liked, { name: next.player.handle, band: term(next.player.reputationBand) }))]);
    // ADR-105: the day's last likes can bring the followers for a new tier: it is celebrated after the next result.
    next = celebrateTierUp(next, state);
  }
  if (!next.day.endEventShown && next.eventQueue.length > 0 && next.day.eventsToday < MAX_EVENTS_PER_DAY) {
    const [first, ...rest] = sortQueue(next.eventQueue);
    return markShown({ ...next, eventQueue: rest, day: { ...next.day, endEventShown: true, eventsToday: next.day.eventsToday + 1 }, flow: { phase: 'event', eventId: first.id, chosen: null } }, first.id);
  }
  const p = next.player;
  const costs = next.day.settledCosts ?? { fixed: 0, weekly: 0, tax: 0 };
  return {
    ...next,
    flow: {
      phase: 'tally',
      tally: {
        day: p.day,
        fansChange: p.fans - next.day.start.fans,
        hatersChange: p.haters - next.day.start.haters,
        followersEnd: getFollowers(p),
        likesToday: next.day.likesToday,
        income: next.day.income,
        livingCosts: next.day.livingCosts,
        fixedCosts: costs.fixed,
        weeklyCosts: costs.weekly,
        tax: costs.tax,
        moneyStart: next.day.start.money,
        moneyEnd: p.money,
        goalMoney: next.day.goalMoney ?? 0,
        royalties: next.day.royalties ?? 0,
        eventMoney: next.day.eventMoney ?? 0,
        heatStart: next.day.start.heat,
        heatEnd: getHeat(p),
        reputation: p.reputationBand,
        reputationDrift: next.day.reputationDrift ?? 'flat',
        reputationScore: p.reputationScore,
        archetype: getArchetype(p),
      },
    },
  };
}

/**
 * Brand contracts at night (Milestone 5): each active contract pays its fee
 * (followers × rate, lifted by a Manager). On its last night the goal is
 * checked: met → a bonus of a few days' fees; missed → the contract ends,
 * fans leave and the brand pauses for a season (M3's missed offer).
 */
export function settleContracts(state: GameState): GameState {
  let next = state;
  const today = next.player.day;
  let paid = 0;
  for (const offer of activeContracts(next)) {
    const entry = next.flaunt.offers[offer.id];
    const contract = offer.contract!;
    const fee = contractFee(next, offer);
    paid += fee;
    let updated: OfferEntry = { ...entry, paid: (entry.paid ?? 0) + fee };
    let toast = next.toast;
    let player = next.player;
    let pausedUntil = next.flaunt.brandPausedUntil;
    if (today >= (entry.dueDay ?? today)) {
      if ((entry.progress ?? 0) >= contract.posts) {
        const bonus = fee * CONTRACTS.completionBonusDays;
        paid += bonus;
        updated = { ...updated, status: 'done', paid: (updated.paid ?? 0) + bonus };
        toast = tx(`${findBrand(offer.brandId)?.name ?? 'Brand'} contract complete: ${formatMoney(bonus)} bonus.`, `Kontrak ${findBrand(offer.brandId)?.name ?? 'brand'} selesai: bonus ${formatMoney(bonus)}.`);
      } else {
        const lost = Math.round(player.fans * CONTRACTS.missedFanShare);
        player = { ...player, fans: player.fans - lost };
        pausedUntil = { ...pausedUntil, [offer.brandId]: today + MISSED_OFFER.pauseDays };
        updated = { ...updated, status: 'missed' };
        toast = tx(`You missed a contract goal, so the brand stopped paying you. ${lost} fans left, and the brand won't work with you for a season.`, `Target kontrak tidak tercapai, jadi brand berhenti membayarmu. ${lost} fans pergi, dan brand itu tidak mau bekerja sama selama satu musim.`);
      }
    }
    next = { ...next, player, toast, flaunt: { ...next.flaunt, brandPausedUntil: pausedUntil, offers: { ...next.flaunt.offers, [offer.id]: updated } } };
  }
  if (!paid) return next;
  return { ...next, player: { ...next.player, money: next.player.money + paid }, day: { ...next.day, income: next.day.income + paid, contractPay: (next.day.contractPay ?? 0) + paid } };
}

/** Debt (SD 8.4): day 0 warning, followers fall from day 3, lifeline on day 5, an asset every two days from day 7. */
export function debtCheck(state: GameState): GameState {
  let next = state;
  const p = next.player;
  const today = p.day;
  if (p.money >= 0) return p.debt.since === null ? next : bumpStat({ ...next, player: { ...p, debt: { ...p.debt, since: null } } }, 'recovered');

  const since = p.debt.since ?? today;
  const days = today - since;
  let player = { ...p, debt: { ...p.debt, since } };
  // The warning explains debt; dipping in and out of it doesn't repeat it for a while (ADR-097).
  if (days === 0 && (p.debt.warnedDay === undefined || today - p.debt.warnedDay >= DEBT.warnAgainDays)) {
    next = queueEvent(next, 'bills-overdue');
    player = { ...player, debt: { ...player.debt, warnedDay: today } };
  }
  if (days >= DEBT.lossFromDay) {
    player = { ...player, fans: Math.max(0, player.fans - Math.round(player.fans * DEBT.fanLossShare)), haters: Math.max(0, player.haters - Math.round(player.haters * DEBT.haterLossShare)) };
  }
  const last = p.debt.lastLifelineDay;
  if (days === DEBT.lifelineDay && (last === null || today - last >= DEBT.lifelineCooldownDays)) next = queueEvent(next, 'lifeline');
  if (days >= DEBT.assetFromDay && (days - DEBT.assetFromDay) % DEBT.assetEveryDays === 0 && nextAsset(next) !== null) next = queueEvent(next, 'debt-asset');
  return { ...next, player };
}

const ASSET_ORDER = ['equipment', 'team', 'pet', 'home'] as const;
type AssetKind = (typeof ASSET_ORDER)[number];

/** The next asset debt can take, in SD 8.4's order, rotating, skipping what the player doesn't have. */
function nextAsset(state: GameState): AssetKind | null {
  for (let i = 0; i < ASSET_ORDER.length; i++) {
    const kind = ASSET_ORDER[(state.player.debt.assetTurn + i) % ASSET_ORDER.length];
    if (kind === 'equipment' && Object.values(state.owned.equipment).some((t) => t > 0)) return kind;
    if (kind === 'team' && state.owned.team.length > 0) return kind;
    if (kind === 'pet' && state.owned.pets.length > 0) return kind;
    if (kind === 'home' && findHome(state.owned.homeId).tier > 1) return kind;
  }
  return null;
}

/** Take one asset (SD 8.4): equipment repossessed, a team member leaves, a pet runs away, or the home drops a tier. */
export function loseAsset(state: GameState): GameState {
  const kind = nextAsset(state);
  if (!kind) return state;
  const turn = (ASSET_ORDER.indexOf(kind) + 1) % ASSET_ORDER.length;
  const owned = { ...state.owned };
  let toast = '';
  if (kind === 'equipment') {
    const line = EQUIPMENT_LINES.reduce((best, l) => (owned.equipment[l.id] > owned.equipment[best.id] ? l : best), EQUIPMENT_LINES[0]);
    owned.equipment = { ...owned.equipment, [line.id]: owned.equipment[line.id] - 1 };
    toast = tx(`You're in debt, so your ${line.name} went down one tier`, `Karena utang, ${line.name}-mu turun satu tier`);
  } else if (kind === 'team') {
    // The most recent hire leaves; a Moderator covering tonight hands moderation back (TM-02).
    const leaving = owned.team[owned.team.length - 1];
    const after = removeStaffState({ ...state, owned }, leaving.id);
    return { ...after, player: { ...after.player, debt: { ...after.player.debt, assetTurn: turn } }, toast: tx(`${leaving.name}, your ${leaving.role.toLowerCase()}, quit because you couldn't pay them.`, `${leaving.name}, ${term(leaving.role).toLowerCase()}-mu, berhenti karena kamu tidak bisa membayarnya.`) };
  } else if (kind === 'pet') {
    // The pet is remembered: "Find the runaway pet" (Action → Special) brings it home (game/specials.ts).
    const lostPet = owned.pets[owned.pets.length - 1];
    owned.pets = owned.pets.slice(0, -1);
    const specials = state.specials.includes('find-pet') ? state.specials : [...state.specials, 'find-pet'];
    return { ...state, owned: { ...owned, lostPet, ...(owned.lostPet ? { alsoLost: [...(owned.alsoLost ?? []), owned.lostPet] } : {}) }, specials, player: { ...state.player, debt: { ...state.player.debt, assetTurn: turn } }, toast: tx(`${petName(state, lostPet.species)} ran away! Look for your pet in Action → Special.`, `${petName(state, lostPet.species)} kabur! Cari di Action → Spesial.`) };
  } else {
    const current = findHome(owned.homeId);
    const lower = HOMES.find((h) => h.tier === current.tier - 1) ?? current;
    Object.assign(owned, refitRoom(owned, lower));
    toast = tx(`You're in debt, so you moved to ${lower.name}`, `Karena utang, kamu pindah ke ${lower.name}`);
  }
  return { ...state, owned, player: { ...state.player, debt: { ...state.player.debt, assetTurn: turn } }, toast };
}

/** From the tally: start the next day and run the Morning check (SD 9.4). */
export function startNextDay(): void {
  updateState((state) => morningOf(state, state.player.day + 1));
}

/** Set up the Morning of a given day: trend, brand answers, feed, scheduled events. */
export function morningOf(state: GameState, day: number): GameState {
  const player = { ...state.player, day };
  const niche = findNiche(player.niche);
  let next: GameState = { ...state, player, day: createDay(player), flow: { phase: 'idle' } };
  // ADR-106: what is due today opens first, so the rest of the morning can use it.
  next = openParts(next, state.player.day);
  // A Moderator takes tonight's moderation, so the Night is free for an action (Milestone 5).
  if (staffInRole(next, 'Moderator')) next = { ...next, day: { ...next.day, moderation: 'staff' } };

  // Trends run once a week for three days (TREND_TIMING); the days between are quiet.
  // v0.5: a new trend is a weighted pick from the niche's trends (harsh pranks come round more often), never the last one again.
  // None before FIRST_DAYS.trendFrom (ADR-076).
  const firstTrend = trendFrom(state);
  const phase = (day - firstTrend) % TREND_TIMING.everyDays;
  const running = day >= firstTrend && phase < TREND_TIMING.lastsDays;
  const starts = phase === 0 || (running && !state.trend.tag);
  const tag = !running ? '' : starts ? state.trend.next ?? pickTrend(player, state.trend.tag || state.trend.last || '') : state.trend.tag;
  // ADR-086: a trend a friend tipped off is the one that comes.
  next = { ...next, trend: { tag, dayOfTrend: !running ? 0 : starts ? 1 : state.trend.dayOfTrend + 1, last: tag || state.trend.tag || state.trend.last, ...(state.trend.next && !starts ? { next: state.trend.next } : {}) } };

  // Brand answers arrive in the Morning: great and good fit accepted, low declined (SD 2.10).
  const offers = { ...next.flaunt.offers };
  const missedBrands: string[] = [];
  let wardrobe = next.wardrobe;
  for (const [id, entry] of Object.entries(offers)) {
    const offer = findOffer(id);
    if (!offer) continue;
    if (entry.status === 'applied') {
      const fit = offerFit(next, offer);
      if (fit === 'low') offers[id] = { status: 'declined' };
      else if (offer.contract) {
        // A contract starts the morning it's accepted, if a contract slot is free (Milestone 5).
        const running = Object.entries(offers).filter(([oid, e]) => e.status === 'active' && findOffer(oid)?.contract).length;
        offers[id] = running < contractSlots(next) ? { status: 'active', startDay: day, dueDay: day + offer.contract.days - 1, progress: 0, paid: 0 } : { status: 'declined' };
      } else {
        offers[id] = { status: 'accepted', dueDay: day + offer.dueInDays };
        if (offer.giftItemId && !wardrobe.owned.includes(offer.giftItemId)) wardrobe = { ...wardrobe, owned: [...wardrobe.owned, offer.giftItemId] };
      }
    } else if (entry.status === 'accepted' && entry.dueDay !== undefined && entry.dueDay < day) {
      // Missed due day (SD 2.10; decided Dec 14): the brand pauses for a season, fans leave, and the rival may take the deal.
      offers[id] = { status: 'missed' };
      missedBrands.push(offer.brandId);
    }
  }
  // TM-03: closed offers (done, declined, missed) come back a season later, with a feed post.
  const returning: string[] = [];
  for (const [id, entry] of Object.entries(offers)) {
    if (entry.status !== 'done' && entry.status !== 'declined' && entry.status !== 'missed') continue;
    if (entry.closedDay === undefined) offers[id] = { ...entry, closedDay: day };
    else if (day - entry.closedDay >= OFFER_RETURN_DAYS) {
      delete offers[id];
      returning.push(id);
    }
  }
  next = { ...next, wardrobe, flaunt: { ...next.flaunt, offers } };
  for (const id of returning) {
    const offer = findOffer(id);
    const brand = offer ? findBrand(offer.brandId) : undefined;
    if (offer && brand) next = addToFeed(next, [{ id: newId('o'), author: offer.brandId, kind: 'offer', day, slot: 'Morning', caption: fill(POST_LINES.offer, { brand: brand.name, type: term(offer.type).toLowerCase() }), likes: 0, reach: 'ordinary', comments: [], offerId: id }]);
  }
  for (const brandId of missedBrands) {
    const lost = Math.round(next.player.fans * MISSED_OFFER.fanLossShare);
    next = {
      ...next,
      player: { ...next.player, fans: next.player.fans - lost },
      flaunt: { ...next.flaunt, brandPausedUntil: { ...next.flaunt.brandPausedUntil, [brandId]: day + MISSED_OFFER.pauseDays } },
      toast: tx(`You missed a brand's deadline. ${lost} fans left, and the brand won't send you offers for a season.`, `Kamu melewati batas waktu brand. ${lost} fans pergi, dan brand itu tidak memberi tawaran selama satu musim.`),
    };
    if (Math.random() < MISSED_OFFER.rivalTakesChance) {
      const brand = findBrand(brandId);
      next = creatorPost(next, rivalFor(next).id, defaultRng, { kind: 'sponsored', tags: ['ad'], caption: fill(POST_LINES.rivalDeal, { brand: brand?.name ?? 'a brand' }), eventId: 'rival-took-deal' });
      next = queueEvent(next, 'rival-took-deal');
    }
  }

  // Still trending (SD 2.3): Popular-or-better posts keep gaining likes and a few followers for two more days.
  // ADR-090: the post left running overnight comes in first, before the slow climb of older ones.
  next = serveOvernight(next);
  let gainFans = 0;
  let gainHaters = 0;
  const feed = next.flaunt.feed.map((p) => {
    if (p.author !== 'player' || !p.stillTrending) return p;
    const age = day - p.day;
    if (age > STILL_TRENDING.days) return { ...p, stillTrending: false };
    if (age < 1) return p;
    const base = p.likesFinal ?? p.likes;
    const extra = Math.round(base * STILL_TRENDING.likesShare);
    gainFans += Math.round((p.earned?.fans ?? 0) * STILL_TRENDING.followersShare);
    gainHaters += Math.round((p.earned?.haters ?? 0) * STILL_TRENDING.followersShare);
    return { ...p, likes: p.likes + extra, likesFinal: base + extra, views: p.views ? p.views + extra * VIEWS_PER_LIKE : p.views };
  });
  next = { ...next, flaunt: { ...next.flaunt, feed }, player: { ...next.player, fans: next.player.fans + gainFans, haters: next.player.haters + gainHaters } };
  next = { ...next, player: { ...next.player, engagement: measureEngagement(next) }, day: { ...next.day, start: { ...next.day.start, fans: next.player.fans, haters: next.player.haters } } };

  // Posts that kept climbing overnight can reach a new tier: it is celebrated first thing in the morning.
  next = celebrateTierUp(next, state);

  if (tag) next = addToFeed(next, [{ id: newId('t'), author: 'flaunt', kind: 'trend', day, slot: 'Morning', caption: fill(POST_LINES.trend, { niche: term(findTrend(niche.id, tag)?.niche ?? niche.id) }), trendTag: `#${tag}`, likes: 0, reach: 'ordinary', comments: [] }]);
  next = morningFeed(next, defaultRng);
  // M11 S2: follow-backs, requests answered, creators who follow on their own (seeded per day and person).
  next = morningNetwork(next);
  // M11 S4: the Best Friend (posts, check-ins, story) and invites.
  next = morningSocial(next);
  // ADR-089: about twice a week the rival says where the next post will be.
  next = rivalMorning(next);

  // Milestone 6: this week's briefs, a creator request, and the weekly specials.
  next = morningProgress(next);
  next = weeklySpecials(next);

  // Action tags fade each night (SD 9.8); scheduled events by date (SD 9.6).
  next = fadeTags(next);
  for (const id of scheduledFor(next, day)) next = queueEvent(next, id);
  // Past choices that will come back (data/callbacks.ts); also picks up choices made in older saves.
  next = bookCallbacks(next);
  // ADR-120: the Main Story goes first, then the Character Stories fit around it.
  next = morningChapter(next);
  // ADR-119: Character Stories, once the day's planned cards are known.
  next = morningStories(next);
  // ADR-122: a new pet's first night, on a day with no other card.
  next = petMorning(next);
  if (next.pendingCelebration) return { ...next, flow: { phase: 'celebration', tier: next.pendingCelebration }, pendingCelebration: null };
  if (next.pendingMilestone !== null) return { ...next, flow: { phase: 'milestone', index: next.pendingMilestone }, pendingMilestone: null };
  return next.eventQueue.length > 0 ? nextEventOrTurn(next) : next;
}

/**
 * The next trend (decided Dec 15): a weighted pick from the shared pool,
 * never today's again. The player's niches' trends come up normally;
 * other niches' trends only rarely (TREND_ROTATION).
 */
export function pickTrend(player: { niche: string; niche2: string | null }, current: string, rng: () => number = defaultRng): string {
  const list = TRENDS.filter((t) => t.tag !== current);
  const w = (t: (typeof TRENDS)[number]) => (t.weight ?? 1) * (t.niche === player.niche || t.niche === player.niche2 ? TREND_ROTATION.ownNiche : TREND_ROTATION.otherNiche);
  let r = rng() * list.reduce((a, t) => a + w(t), 0);
  for (const t of list) { r -= w(t); if (r <= 0) return t.tag; }
  return list[list.length - 1]?.tag ?? current;
}

/** Open every part of the game now (Menu › Guide, for players who know it; the developer tools). */
export function openAllParts(): void {
  updateState((state) => openEverything(state));
}

/** Start over (Settings → Prototype tools, or Profile). */
export function resetGame(start: StartPoint = 'demo', options: NewGameOptions = {}): void {
  updateState(() => {
    // Milestone 6: the first day gets its week's briefs, a request and any weekly specials, as a Morning would.
    const fresh = weeklySpecials(morningProgress(createInitialState(start, options)));
    // M13-D22: the Best Friend's first post is there on the first morning.
    // Lead, Dec 18: after the cold open, Sasha's clip and Royale's post sit above it (the newest show first).
    if (start !== 'new') return fresh;
    const withBff = bffPost(fresh);
    const told = options.tutorial ? { ...withBff, flaunt: { ...withBff.flaunt, feed: [...withBff.flaunt.feed, ...STORY_FEED.map((p) => ({ ...p, comments: [...p.comments] }))] } } : withBff;
    return nextEventOrTurn(beginTutorial(told));
  });
}

/** Replace the game with a loaded one (a backup or a save code, Milestone 6). */
export function loadGame(state: GameState): void {
  updateState(() => state);
}

// ── M13: Brian's tutorial ─────────────────────────────────────

/** Tell the tutorial something happened in the interface: a panel opened or closed, Create pressed, a run of lines read… */
export function tutorialSignal(signal: string): void {
  updateState((state) => applyTutorialSignal(state, signal));
}

/** A first-time explanation was read (data/story/firstTimes.ts): it never shows again in this game. */
export function seeFirstTime(id: FirstTimeId): void {
  updateState((state) => (state.tutorial.seen.includes(`first:${id}`) ? state : { ...state, tutorial: { ...state.tutorial, seen: [...state.tutorial.seen, `first:${id}`] } }));
}

/** Show Brian's tips (Settings › Guide), or stop them ("Skip tutorial"). The story plays either way. */
export function setTutorialTips(on: boolean): void {
  updateState((state) => ({ ...state, tutorial: { ...state.tutorial, tips: on, after: on ? state.tutorial.after : undefined } }));
}

/** The profile picture's framing. Raise it when HEAD_VIEW changes, so stills taken with the old framing are retaken once. */
export const PORTRAIT_FRAME = 3;

/** Store the captured still of the character's face, if the profile picture is still the character. */
export function setCharacterPortrait(src: string): void {
  updateState((state) => (state.player.avatar.kind === 'character' ? { ...state, player: { ...state.player, avatar: { kind: 'character', src, frame: PORTRAIT_FRAME } } } : state));
}

/** Change the profile picture and handle (Profile → Edit profile). Never touches the character. */
export function updateProfile(handle: string, avatar: GameState['player']['avatar']): void {
  updateState((state) => ({ ...state, player: { ...state.player, handle, avatar } }));
}
