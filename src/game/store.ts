// ─────────────────────────────────────────────────────────────
// GAME STORE: holds the current game state and tells the
// interface when it changes.
//
// HANDLE WITH CARE: every part of the interface depends on this.
//   getState()    → read the current state
//   updateState() → replace it with a new version
//   subscribe()   → "call me when the state changes"
// This file knows nothing about React or the page.
// ─────────────────────────────────────────────────────────────

import { HISTORY_LINES } from '../data/savedLines';
import { tx } from '../text/language';
import { RIVAL_MIN_FOLLOWERS } from '../config/flauntConfig';
import { DEFAULT_LOOK, DEFAULT_STARTER, MAYA_LOOK, normalizeLook, type CharacterLook, type StarterOutfit } from '../data/character';
import { tidyOutfit } from '../data/clothing';
import { DEMO_CREATOR, NEW_CREATOR } from '../config/gameConfig';
import { DEMO_FEED } from '../data/feed';
import { findNiche } from '../data/niches';
import { BOX_TIERS } from '../data/van';
import { CREATORS } from '../data/creators';
import { bestFriendIdFor } from '../data/people';
import { BEST_FRIEND_START } from '../config/socialConfig';
import { findTrait, randomTrait } from '../data/traits';
import { MILESTONES } from '../data/goals';
import { settleQuests } from './mainStory';
import { settleGoals } from './progress';
import { watchTutorial } from './tutorial';
import type { DayState, GameState, PlayerStats, Progress, Social, Weekly } from './types';

export function createDay(player: PlayerStats): DayState {
  const heat = player.trouble.Outrage + player.trouble.Legal + player.trouble.Obsession + player.trouble.Burnout;
  return {
    slotIndex: 0,
    log: [],
    moderation: 'scheduled',
    start: { fans: player.fans, haters: player.haters, heat, money: player.money },
    income: 0,
    livingCosts: 0,
    slotsCharged: 0,
    likesToday: 0,
    eventsToday: 0,
    chanceFired: false,
    tags: [],
    settledCosts: null,
  };
}

export type StartPoint = 'demo' | 'new';

/** Choices for a new game (Milestone 6). Missing values: Fashion, a random trait. */
export type NewGameOptions = {
  niche?: string; trait?: string; handle?: string;
  /** M10: the created character and the starter outfit. */
  look?: CharacterLook; outfit?: StarterOutfit;
  /** M13: a new game from the creator plays Brian's tutorial (tips on or off) and remembers the cold open. Tests and the simulations leave it out. */
  tutorial?: { tips: boolean; coldOpen: 'seen' | 'skipped' };
};

/** Fresh progression state (Milestone 6). */
export function emptyProgress(followers: number, day: number): Progress {
  return {
    stats: {},
    goalsDone: {},
    week: { n: -1, ids: [], base: {}, done: [] },
    request: null,
    requestsDone: {},
    requestOffered: {},
    nextRequestDay: day,
    // A creator who starts past some milestones (the day-6 test creator) doesn't replay them.
    milestones: MILESTONES.filter((m) => m.at <= followers).length,
    achievements: [],
    mastery: {},
    peak: followers,
    news: [],
  };
}

export function emptyWeekly(): Weekly {
  return { duel: null, popupWeek: -1, merchWeek: -1 };
}

/** Creators start at their usual multiple of the player's followers (SD 2.9). */
function initialCreators(playerFollowers: number): GameState['flaunt']['creators'] {
  return Object.fromEntries(CREATORS.map((c) => [c.id, { followers: c.fixedFollowers ?? Math.max(c.isRival ? RIVAL_MIN_FOLLOWERS : 0, Math.round(Math.max(50, playerFollowers) * c.followerFactor)), lastPostDay: 0, captionIndex: 0 }]));
}

/**
 * M11: the network and bonds a game starts with. The Best Friend (Beth or Brian, by the
 * player's body) is a Close friend and follows each other with the player from day 1.
 * The demo keeps the rapport Maya had (June 5, Priya 3) as bond.
 */
export function initialSocial(body: string, isDemo: boolean): Social {
  const bf = bestFriendIdFor(body);
  const bonds: Social['bonds'] = { [bf]: { score: BEST_FRIEND_START, history: [{ day: 1, text: HISTORY_LINES.bestFriends, delta: BEST_FRIEND_START }] } };
  const follows: [string, string][] = [['me', bf], [bf, 'me']];
  if (isDemo) {
    bonds.june = { score: 5, history: [] };
    bonds.priya = { score: 3, history: [] };
    // M11 S2: Maya follows June (mutual), Priya and Theo; Rio follows her and waits for a follow back.
    follows.push(['me', 'june'], ['june', 'me'], ['me', 'priya'], ['me', 'theo'], ['rio', 'me']);
  }
  // M11 S3: the demo has one finished conversation, so the Inbox isn't empty.
  const inbox: Social['inbox'] = isDemo ? [{ id: 'msg-demo-june', day: 4, slot: 'Evening', from: 'june', kind: 'thanks', text: tx('thank you for liking my bread post!! it took me nine tries', 'makasih udah like post roti aku!! itu percobaan kesembilan'), picked: 'anytime', answer: '🫶', read: true }] : [];
  return { follows, bonds, known: isDemo ? ['june', 'priya', 'theo', 'rio', 'sasha', 'lena', 'nova'] : [], moments: [], considerOn: isDemo ? { priya: 7, theo: 7 } : {}, requests: {}, inbox };
}

function followersOf(p: { fans: number; haters: number }): number {
  return p.fans + p.haters;
}

export function createInitialState(start: StartPoint = 'demo', options: NewGameOptions = {}): GameState {
  const base = start === 'demo' ? DEMO_CREATOR : NEW_CREATOR;
  // The day-6 test creator gets a random trait (Dec 15); a new creator gets the chosen one.
  // Under the test runner nobody gets a trait unless a test asks for one, so results stay repeatable.
  const testing = Boolean((globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.VITEST);
  const trait = options.trait && findTrait(options.trait) ? options.trait : testing ? 'none' : randomTrait();
  const startShare = start === 'new' ? findTrait(trait)?.startHaterShare : undefined;
  const followers0 = base.fans + base.haters;
  const haters = startShare !== undefined ? Math.round(followers0 * startShare) : base.haters;
  const player: PlayerStats = {
    ...base,
    handle: options.handle ?? base.handle,
    haters,
    fans: followers0 - haters,
    trait,
    niche2: null,
    rebrand: { lastDay: null, rebuildUntil: 0, rebuildMult: 1 },
    trouble: { ...base.trouble },
    avatar: { kind: 'character' },
    niche: options.niche ?? 'Fashion',
    engagement: start === 'demo' ? 1.1 : 1,
    debt: { since: null, lastLifelineDay: null, assetTurn: 0 },
    reputationScore: haters / Math.max(1, followers0),
    meltdownCapUntil: null,
  };
  const niche = findNiche(player.niche);
  const counters: GameState['van']['counters'] = {};
  for (const t of BOX_TIERS) counters[t.id] = { sinceEpic: 0, sinceLegendary: 0 };

  const isDemo = start === 'demo';
  return {
    player,
    look: isDemo ? MAYA_LOOK : normalizeLook(options.look ?? DEFAULT_LOOK),
    wardrobe: isDemo
      ? {
          owned: ['white-tee', 'jeans', 'canvas-shoes', 'baby-tee', 'denim-mini', 'platform-sneakers', 'butterfly-clips', 'hoop-earrings'],
          equipped: { Tops: 'baby-tee', Bottoms: 'denim-mini', Shoes: 'platform-sneakers', 'Accessories:hairacc': 'butterfly-clips' },
          outfits: [{ Tops: 'baby-tee', Bottoms: 'denim-mini', Shoes: 'platform-sneakers', 'Accessories:hairacc': 'butterfly-clips' }, { Tops: 'white-tee', Bottoms: 'jeans', Shoes: 'canvas-shoes' }, null],
        }
      : (() => {
          // M10 (A2): a new creator owns and wears the starter pieces they chose: one T-shirt, bottom and pair of shoes.
          const equipped = { ...DEFAULT_STARTER, ...(options.outfit ?? {}) };
          return { owned: Object.values(equipped).filter((id): id is string => Boolean(id)), equipped, outfits: [null, null, null] };
        })(),
    owned: {
      homeId: 'bakery-room', // Brian's spare room (Dec 18)
      placed: isDemo ? { bed: 'single-bed', niche1: 'full-length-mirror' } : { bed: 'single-bed' },
      storage: [],
      equipment: { camera: 0, lighting: 0, audio: 0, editing: 0 },
      team: [],
      pets: [],
      petSkins: {},
      petAccessories: [],
      sets: [],
      setUp: null,
      homeLook: {},
    },
    van: { boxes: {}, tokens: 0, collection: [], counters, lastPull: null },
    flaunt: {
      feed: isDemo ? DEMO_FEED.map((p) => ({ ...p, comments: [...p.comments] })) : [],
      liked: [],
      likedOn: {},
      offers: {},
      seen: isDemo ? 6 : 0,
      nextPoolIndex: 0,
      creators: initialCreators(followersOf(player)),
      // The first day starts without a Morning hook, so it gets its creator posts from the after-action hook (SD 2.7).
      creatorQuota: { day: player.day, left: 4 },
      rivalCue: null,
      rivalPassed: false,
      brandPausedUntil: {},
      collab: null,
      collabAskedOn: {},
    },
    social: initialSocial(isDemo ? MAYA_LOOK.body : normalizeLook(options.look ?? DEFAULT_LOOK).body, isDemo),
    trend: isDemo && niche.id === 'Fashion' ? { tag: 'Y2K', dayOfTrend: 2 } : start === 'new' ? { tag: '', dayOfTrend: 0 } : { tag: niche.trendPool[0], dayOfTrend: 1 },
    day: createDay(player),
    flow: { phase: 'idle' },
    // M13 (decision 8): the tutorial's bridge card and Brian replace the Welcome event for new games from the creator.
    eventQueue: start === 'new' && !options.tutorial ? [{ id: 'welcome', category: 'scheduled' }] : [],
    specials: [],
    flags: [],
    booked: [],
    // The demo creator is already past the first hater wave and Heat 25: those cards don't replay.
    memory: isDemo ? { seen: { 'first-hater-wave': 0 }, seenSeason: {}, castSeen: {}, fired: ['heat:25'], tagWeights: {} } : { seen: {}, seenSeason: {}, castSeen: {}, fired: [], tagWeights: {} },
    // ADR-106: a new player's game opens a part at a time.
    progress: { ...emptyProgress(followers0, base.day), ...(start === 'new' && options.tutorial ? { opened: {} } : {}) },
    weekly: emptyWeekly(),
    pendingMilestone: null,
    pendingCelebration: null,
    toast: null,
    tutorial: start === 'new' && options.tutorial ? { step: 'd1.wake', tips: options.tutorial.tips, seen: ['d1.wake'] } : { step: 'done', tips: false, seen: [] },
    story: { coldOpen: start === 'new' && options.tutorial ? options.tutorial.coldOpen : 'legacy', flags: [] },
  };
}

/**
 * Fill in anything an older save is missing (Milestone 6): new
 * fields get their fresh defaults, so old saves keep loading.
 */
export function withDefaults(saved: GameState): GameState {
  const fresh = createInitialState('demo');
  const player = { ...fresh.player, ...saved.player, trait: saved.player.trait ?? fresh.player.trait };
  const followers = player.fans + player.haters;
  return {
    ...fresh,
    ...saved,
    player,
    look: normalizeLook(saved.look),
    // ADR-105: a save from before the rule may wear a dress and a top at once.
    wardrobe: { ...fresh.wardrobe, ...saved.wardrobe, equipped: tidyOutfit(saved.wardrobe?.equipped ?? {}), outfits: (saved.wardrobe?.outfits ?? fresh.wardrobe.outfits).map((o) => o && tidyOutfit(o)) },
    progress: { ...emptyProgress(followers, player.day), ...(saved.progress ?? {}) },
    weekly: { ...emptyWeekly(), ...(saved.weekly ?? {}) },
    pendingMilestone: saved.pendingMilestone ?? null,
    // ADR-106: the tutorial's days moved. A game saved in the middle of the old one is simply past it.
    tutorial: saved.tutorial && saved.tutorial.step !== 'done' && !saved.progress?.opened ? { ...saved.tutorial, step: 'done', after: undefined } : saved.tutorial ?? fresh.tutorial,
  };
}

let state: GameState = createInitialState('demo');
const listeners = new Set<() => void>();

export function getState(): GameState {
  return state;
}

/**
 * Replace the state with a new version made from the old one.
 * Always return a NEW object rather than editing the old one;
 * that's how the interface notices something changed.
 */
export function updateState(change: (current: GameState) => GameState): void {
  const prev = state;
  // M13: Brian's tutorial notices what happened (game/tutorial.ts); it does nothing once the tutorial is done.
  const next = watchTutorial(prev, change(prev));
  // Between actions, a goal is done the moment it is reached (ADR-097).
  state = next.flow.phase === 'idle' && prev.flow.phase === 'idle' && next !== prev ? settleQuests(settleGoals(next)) : next;
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
