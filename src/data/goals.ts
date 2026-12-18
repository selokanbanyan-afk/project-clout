// ─────────────────────────────────────────────────────────────
// PROGRESSION CONTENT (Milestone 6, v0.5). The structure comes from
// the two-shot build; the entries are rewritten for our game (our
// places, content types, jobs, creators and tiers).
//
//   GOALS        a career board: three open at a time, no timers,
//                no streaks (the GDD dropped daily tasks).
//   BRIEFS       three optional weekly challenges from 100 followers.
//   REQUESTS     a creator asks for a particular post or shift.
//   MILESTONES   follower counts between the tiers, each with a gift.
//   ACHIEVEMENTS lifetime feats, 10 tokens each.
//
// Rewards spread across every currency: money, tokens, fans and
// bond (M11: was rapport). Counters live in state.progress.stats (game/progress.ts).
// SAFE TO EXPERIMENT: amounts are placeholders.
// ─────────────────────────────────────────────────────────────

import { PEOPLE } from './people';
import type { GameState } from '../game/types';
import { findHome } from './homes';
import { findOffer } from './creators';

export type Reward = { money?: number; tokens?: number; fans?: number; bond?: { creator: string; points: number; why?: string } };

const st = (k: string) => (s: GameState) => s.progress.stats[k] ?? 0;
const followers = (s: GameState) => s.player.fans + s.player.haters;
const count = (prefix: string) => (s: GameState) => Object.keys(s.progress.stats).filter((k) => k.startsWith(prefix)).length;
// M11: the Best Friend's bond is given, not earned, so it doesn't count towards goals.
const GIVEN = new Set(PEOPLE.filter((p) => p.kind === 'bestFriend').map((p) => p.id));
const bondAtLeast = (min: number) => (s: GameState) => Object.entries(s.social.bonds).filter(([id, b]) => !GIVEN.has(id) && b.score >= min).length;
const minEquipment = (s: GameState) => Math.min(...Object.values(s.owned.equipment));
const homeTier = (s: GameState) => findHome(s.owned.homeId).tier;
const threesIn = (min: number) => (s: GameState) => Object.values(s.progress.mastery).filter((m) => m.threes >= min).length;

/** The screen a goal sends you to when you click it in Goals. */
export type GoalPlace = { id: 'action' | 'flaunt' | 'map' | 'team'; tab?: string; store?: 'clothing' | 'equipment' | 'realestate' | 'van' };
export type Goal = { id: string; text: string; value: (s: GameState) => number; target: number; reward: Reward; hint: string; goesTo?: GoalPlace };

/** In order: the board always shows the first three not yet done. */
export const GOALS: Goal[] = [
  { id: 'g-post', text: 'Publish your first post', value: st('posts'), target: 1, reward: { money: 20 }, hint: 'Action → Content', goesTo: { id: 'action', tab: 'content' } },
  { id: 'g-shift', text: 'Finish a job shift', value: st('jobs'), target: 1, reward: { money: 20 }, hint: 'Action → Jobs', goesTo: { id: 'action', tab: 'jobs' } },
  { id: 'g-clothes', text: 'Buy something to wear', value: st('clothes'), target: 1, reward: { money: 25 }, hint: 'Map → Clothing store', goesTo: { id: 'map', store: 'clothing' } },
  { id: 'g-trend', text: 'Ride a trend', value: st('trend'), target: 1, reward: { money: 30 }, hint: 'Wear the trending style, or shoot where it fits' },
  { id: 'g-three', text: 'Get 3 stars in any mini-game', value: st('threes'), target: 1, reward: { tokens: 5 }, hint: 'Manual pays better than Automatic' },
  { id: 'g-gear', text: 'Upgrade any equipment', value: st('gear'), target: 1, reward: { tokens: 5 }, hint: 'Map → Equipment', goesTo: { id: 'map', store: 'equipment' } },
  { id: 'g-mutual', text: 'Get acquainted with a creator', value: bondAtLeast(5), target: 1, reward: { money: 40 }, hint: 'Like their posts on different days' },
  { id: 'g-manual-mod', text: 'Moderate a night yourself', value: st('mods'), target: 1, reward: { tokens: 5 }, hint: 'Night → Moderate → Manual', goesTo: { id: 'action', tab: 'moderation' } },
  { id: 'g-1k', text: 'Reach 1,000 followers', value: followers, target: 1_000, reward: { money: 80 }, hint: 'Good posts, on trend' },
  { id: 'g-jobkinds', text: 'Try 4 different jobs', value: count('j_'), target: 4, reward: { money: 90 }, hint: 'Reputation opens some jobs' },
  { id: 'g-requests', text: 'Finish 3 creator requests', value: st('reqs'), target: 3, reward: { tokens: 15 }, hint: 'Requests arrive in Goals' },
  { id: 'g-move', text: 'Move out of the corner', value: homeTier, target: 2, reward: { tokens: 10 }, hint: 'Map → Real-Estate Office', goesTo: { id: 'map', store: 'realestate' } },
  { id: 'g-videos', text: 'Publish 10 short videos', value: st('c_short-video'), target: 10, reward: { money: 250 }, hint: 'Videos earn ad revenue from 5K' },
  { id: 'g-places', text: 'Post from 4 different places', value: count('l_'), target: 4, reward: { tokens: 10 }, hint: 'Places open as you grow' },
  { id: 'g-10k', text: 'Reach 10,000 followers', value: followers, target: 10_000, reward: { money: 400 }, hint: 'Rising is close' },
  { id: 'g-hire', text: 'Hire someone', value: (s) => s.owned.team.length, target: 1, reward: { money: 200 }, hint: 'Team', goesTo: { id: 'team' } },
  { id: 'g-collab', text: 'Post a collab', value: st('c_collab'), target: 1, reward: { tokens: 20, bond: { creator: 'rio', points: 2 } }, hint: 'Ask a creator you know in Flaunt', goesTo: { id: 'flaunt', tab: 'discover' } },
  { id: 'g-gear4', text: 'Get all equipment to tier 4', value: minEquipment, target: 4, reward: { money: 900 }, hint: 'Every line counts' },
  { id: 'g-duel', text: 'Win a Flaunt Duel', value: st('duels'), target: 1, reward: { tokens: 30 }, hint: 'Weekly, from 25K' },
  { id: 'g-viral', text: 'Have a post go Viral', value: st('virals'), target: 1, reward: { money: 800 }, hint: 'Trend, three stars and luck' },
  { id: 'g-briefs', text: 'Complete 12 weekly briefs', value: st('briefs'), target: 12, reward: { tokens: 40 }, hint: 'See Goals' },
  { id: 'g-100k', text: 'Reach 100,000 followers', value: followers, target: 100_000, reward: { money: 5_000 }, hint: 'Influencer tier' },
  { id: 'g-wardrobe', text: 'Own 25 clothing pieces', value: (s) => s.wardrobe.owned.length, target: 25, reward: { money: 900 }, hint: 'Clothing store', goesTo: { id: 'map', store: 'clothing' } },
  { id: 'g-trends20', text: 'Ride 20 trends', value: st('trend'), target: 20, reward: { tokens: 30 }, hint: 'Style and place both count' },
  { id: 'g-friends', text: 'Make 3 Friends', value: bondAtLeast(15), target: 3, reward: { money: 1_500 }, hint: 'A collab makes them a Friend' },
  { id: 'g-popups', text: 'Run 3 pop-up stalls', value: st('popups'), target: 3, reward: { money: 2_500 }, hint: 'Weekly, from 35K' },
  { id: 'g-gold', text: 'Reach Gold in any mini-game', value: (s) => Math.max(0, ...Object.values(s.progress.mastery).map((m) => m.threes)), target: 25, reward: { money: 3_000 }, hint: '25 three-star runs' },
  { id: 'g-requests10', text: 'Finish 10 creator requests', value: st('reqs'), target: 10, reward: { tokens: 50 }, hint: 'They come back with better pay' },
  { id: 'g-contract', text: 'Fulfil a brand contract', value: (s) => Object.entries(s.flaunt.offers).filter(([id, e]) => e.status === 'done' && findOffer(id)?.contract).length, target: 1, reward: { money: 4_000 }, hint: 'Flaunt → Offers' },
  { id: 'g-collection', text: 'Collect 12 box items', value: (s) => s.van.collection.length, target: 12, reward: { tokens: 80 }, hint: 'The Yin and Yang Van', goesTo: { id: 'map', store: 'van' } },
  { id: 'g-gold3', text: 'Gold in 3 mini-games', value: threesIn(25), target: 3, reward: { tokens: 100 }, hint: '25 three-star runs each' },
  { id: 'g-duels10', text: 'Win 10 Flaunt Duels', value: st('duels'), target: 10, reward: { money: 15_000 }, hint: 'One each week' },
  { id: 'g-home6', text: 'Live in a townhouse or better', value: homeTier, target: 6, reward: { tokens: 100 }, hint: 'Real-Estate Office', goesTo: { id: 'map', store: 'realestate' } },
  { id: 'g-1m', text: 'Reach 1,000,000 followers', value: followers, target: 1_000_000, reward: { money: 40_000 }, hint: 'Celebrity' },
  { id: 'g-gear7', text: 'All equipment at tier 7', value: minEquipment, target: 7, reward: { tokens: 200 }, hint: 'The long haul' },
  { id: 'g-10m', text: 'Reach 10,000,000 followers', value: followers, target: 10_000_000, reward: { money: 300_000 }, hint: 'Icon' },
];

/** Weekly briefs: three a week from those unlocked; counters since Monday. Skipping them costs nothing. */
export type Brief = { id: string; text: string; stat: string; target: number; from: number };

export const BRIEFS: Brief[] = [
  { id: 'w-trend', text: 'Ride 3 trends', stat: 'trend', target: 3, from: 100 },
  { id: 'w-three', text: 'Earn 4 three-star results', stat: 'threes', target: 4, from: 100 },
  { id: 'w-jobs', text: 'Work 3 shifts', stat: 'jobs', target: 3, from: 100 },
  { id: 'w-park', text: 'Post twice from the park', stat: 'l_park', target: 2, from: 100 },
  { id: 'w-thrift', text: 'Post twice from the thrift shop', stat: 'l_thrift', target: 2, from: 100 },
  { id: 'w-wholesome', text: 'Publish 4 wholesome posts', stat: 't_wholesome', target: 4, from: 100 },
  { id: 'w-spicy', text: 'Publish 3 spicy posts', stat: 't_spicy', target: 3, from: 500 },
  { id: 'w-mods', text: 'Moderate 3 nights yourself', stat: 'mods', target: 3, from: 100 },
  { id: 'w-street', text: 'Post twice from the city street', stat: 'l_street', target: 2, from: 500 },
  { id: 'w-video', text: 'Publish 3 short videos', stat: 'c_short-video', target: 3, from: 1_000 },
  { id: 'w-popular', text: 'Have 2 posts go Popular', stat: 'pops', target: 2, from: 1_000 },
  { id: 'w-manual', text: 'Play 8 mini-games', stat: 'manual', target: 8, from: 1_000 },
  { id: 'w-live', text: 'Go live twice', stat: 'c_livestream', target: 2, from: 10_000 },
  { id: 'w-collab', text: 'Post a collab', stat: 'c_collab', target: 1, from: 10_000 },
  { id: 'w-duel', text: 'Win this week’s Duel', stat: 'duels', target: 1, from: 25_000 },
  { id: 'w-deal', text: 'Publish 3 contract posts', stat: 'c_brand-deal', target: 3, from: 100_000 },
];

/** What finishing briefs pays: each brief, and a bonus for all three in a week. */
export const BRIEF_REWARD = { incomeShare: 0.35, minMoney: 25, tokens: 4, allThree: { tokens: 12, fans: 1 } };

/**
 * Creator requests: "could you post X for me?". One waits at a time;
 * it is checked against real posts and shifts. Repeats pay 50% more each time.
 */
export type Request = {
  id: string;
  who: string;
  text: string;
  need: { content?: string; location?: string; tone?: string; style?: string; stars?: number; job?: string };
  days: number;
  money: number;
  from: number;
  thanks: string;
};

export const REQUESTS: Request[] = [
  { id: 'june-park', who: 'june', text: 'The park looks lonely. Could you post something wholesome from there?', need: { location: 'park', tone: 'wholesome' }, days: 4, money: 35, from: 0, thanks: 'The ducks are strutting now. Thank you!' },
  { id: 'priya-thrift', who: 'priya', text: 'My favourite thrift shop is struggling. One post from inside?', need: { location: 'thrift' }, days: 5, money: 45, from: 0, thanks: 'They sold eleven lamps. Eleven!' },
  { id: 'rio-home', who: 'rio', text: 'Post something from home so I feel less alone about never leaving mine.', need: { location: 'home' }, days: 4, money: 25, from: 0, thanks: 'Felt seen. Went back to bed.' },
  { id: 'lena-three', who: 'lena', text: 'I need a 3-star post for my "how to try hard" talk. Can you make one?', need: { stars: 3 }, days: 5, money: 60, from: 100, thanks: 'Slide 14 made someone gasp.' },
  { id: 'theo-street', who: 'theo', text: 'The street needs a fit. Post from the city street. Standards.', need: { location: 'street' }, days: 5, money: 70, from: 500, thanks: 'Solid 8. I do not give 8s.' },
  { id: 'june-cottage', who: 'june', text: 'Wear something cottagecore for me? The flowers deserve it.', need: { style: 'cottagecore' }, days: 6, money: 60, from: 500, thanks: 'I pressed a flower in your honour.' },
  { id: 'nova-spicy', who: 'nova', text: 'Post something spicy. The timeline is too polite today.', need: { tone: 'spicy' }, days: 3, money: 80, from: 1_000, thanks: 'Chaos restored. You are welcome.' },
  { id: 'rio-video', who: 'rio', text: 'Make a short video, any topic. I want to learn how you cut.', need: { content: 'short-video' }, days: 5, money: 90, from: 1_000, thanks: 'I paused it 40 times. Learned a lot.' },
  { id: 'priya-cafe', who: 'priya', text: 'Can you wait tables for a shift? My cousin’s café is short-staffed.', need: { job: 'waiting-tables' }, days: 4, money: 70, from: 500, thanks: 'Cousin says you tip yourself well.' },
  { id: 'lena-sporty', who: 'lena', text: 'Sporty fit, any post. Show them it is a lifestyle.', need: { style: 'sporty' }, days: 6, money: 120, from: 2_500, thanks: 'Hydrate. Proud of you.' },
  { id: 'theo-minimal', who: 'theo', text: 'Go minimalist for one post. Less is drip.', need: { style: 'minimalist' }, days: 5, money: 150, from: 5_000, thanks: 'Beautifully nothing.' },
  { id: 'nova-live', who: 'nova', text: 'Go live. I want to raid your stream with my chat.', need: { content: 'livestream' }, days: 6, money: 400, from: 10_000, thanks: 'My chat says you are "mid but nice". High praise.' },
  { id: 'june-collab', who: 'june', text: 'Make a collab with anyone. Friendship is content!', need: { content: 'collab' }, days: 7, money: 500, from: 10_000, thanks: 'I made bread to celebrate.' },
  // M11 S4: the Best Friend's story asks for this one (never drawn at random: see `STORY_REQUESTS`).
  { id: 'bff-stall-beth', who: 'beth', text: 'Could you post from the city street this week? The stall is right there.', need: { location: 'street' }, days: 5, money: 0, from: 0, thanks: 'Three people came because of you. THREE.' },
  { id: 'bff-stall-brian', who: 'brian', text: 'Could you post from the city street this week? The stall is right there.', need: { location: 'street' }, days: 5, money: 0, from: 0, thanks: 'Three people came because of you. THREE.' },
  { id: 'rio-wholesome-three', who: 'rio', text: 'A wholesome 3-star post, please. My mum is watching.', need: { tone: 'wholesome', stars: 3 }, days: 5, money: 600, from: 25_000, thanks: 'Mum cried. In a good way.' },
];

/** Requests only the Best Friend's story gives (M11 S4). */
export const STORY_REQUESTS = new Set(['bff-stall-beth', 'bff-stall-brian']);

/** Requests: one every few days after the last; a creator's request returns after 25 days. */
export const REQUEST_RULES = { gapDays: 3, repeatAfterDays: 25, incomeShare: 0.5, repeatRaise: 0.5, bond: 3, fans: 1 };

/** Follower milestones between the tiers (the tiers keep their own celebration). Unlock lines describe our game. */
export type Milestone = { at: number; name: string; unlocks: string[]; who: string; say: string; gift: Reward };

export const MILESTONES: Milestone[] = [
  { at: 100, name: 'First hundred', unlocks: ['Weekly briefs (optional challenges)'], who: 'june', say: 'A hundred people! That is a whole wedding.', gift: { money: 40 } },
  { at: 500, name: 'Local face', unlocks: ['More creator requests'], who: 'priya', say: 'Someone at the shop asked if I know you. I said yes!', gift: { tokens: 10 } },
  { at: 2_500, name: 'Regular on the feed', unlocks: ['Festival crew job (Beloved or Relatable)'], who: 'theo', say: 'You were on my feed twice and I did not mute you. Growth.', gift: { money: 120 } },
  { at: 5_000, name: 'Paid attention', unlocks: ['Fame pay: some jobs pay by audience', 'Ad revenue on videos'], who: 'lena', say: 'Five thousand! Drink water, then send an invoice.', gift: { money: 200 } },
  { at: 25_000, name: 'Worth competing with', unlocks: ['The weekly Flaunt Duel against your rival'], who: 'rival', say: 'Cute numbers. Duel me. I am very free.', gift: { tokens: 30 } },
  { at: 35_000, name: 'Queue material', unlocks: ['The weekly pop-up stall'], who: 'rio', say: 'People queue for you now. I queued once. For bread.', gift: { money: 900 } },
  { at: 50_000, name: 'Above the crowd', unlocks: ['Better creator requests'], who: 'nova', say: 'Fifty K. You are now officially annoying to compete with.', gift: { money: 1_500, tokens: 10 } },
  { at: 250_000, name: 'Household handle', unlocks: ['Bigger brand contracts'], who: 'june', say: 'My nan knows your name. She does not know mine.', gift: { money: 8_000 } },
  { at: 500_000, name: 'Half a million', unlocks: ['Rarer creator requests'], who: 'theo', say: 'Half a million. That is a lot of laces.', gift: { money: 15_000, tokens: 40 } },
  { at: 2_500_000, name: 'Everywhere', unlocks: ['Golden Duel stakes'], who: 'rival', say: 'Fine. You are good. Do not tell anyone I said that.', gift: { tokens: 80 } },
  { at: 5_000_000, name: 'A name people mispronounce', unlocks: [], who: 'lena', say: 'Five million! Rest days count as training.', gift: { money: 120_000 } },
  { at: 25_000_000, name: 'Household word', unlocks: [], who: 'rio', say: 'Someone painted a mural of you. It is not me. I am jealous.', gift: { money: 600_000, tokens: 150 } },
];

export type Achievement = { id: string; name: string; text: string; done: (s: GameState) => boolean };

export const ACHIEVEMENT_TOKENS = 10;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'a-first', name: 'Hello, internet', text: 'Publish a post', done: (s) => st('posts')(s) > 0 },
  { id: 'a-50', name: 'Content machine', text: 'Publish 50 posts', done: (s) => st('posts')(s) >= 50 },
  { id: 'a-250', name: 'Please sleep', text: 'Publish 250 posts', done: (s) => st('posts')(s) >= 250 },
  { id: 'a-viral', name: 'Everywhere at once', text: 'Go Viral', done: (s) => st('virals')(s) > 0 },
  { id: 'a-mega', name: 'The whole internet', text: 'Go Mega-viral', done: (s) => st('megas')(s) > 0 },
  { id: 'a-melt', name: 'Character development', text: 'Survive a Meltdown', done: (s) => st('melts')(s) > 0 },
  { id: 'a-debt', name: 'Out of the red', text: 'Recover from debt', done: (s) => st('recovered')(s) > 0 },
  { id: 'a-jobs', name: 'Employee of the month', text: 'Work 25 shifts', done: (s) => st('jobs')(s) >= 25 },
  { id: 'a-rich', name: 'Comfortable', text: 'Hold $100,000', done: (s) => s.player.money >= 100_000 },
  { id: 'a-wardrobe', name: 'Nothing to wear', text: 'Own 30 clothing pieces', done: (s) => s.wardrobe.owned.length >= 30 },
  { id: 'a-friends', name: 'Inner circle', text: 'Make 5 Friends', done: (s) => bondAtLeast(15)(s) >= 5 },
  { id: 'a-legendary', name: 'The 1.5%', text: 'Pull a Legendary', done: (s) => s.van.collection.some((c) => c.rarity === 'Legendary') },
  { id: 'a-100', name: 'Day 100', text: 'Reach day 100', done: (s) => s.player.day >= 100 },
  { id: 'a-year', name: 'Anniversary', text: 'Play a full year', done: (s) => s.player.day >= 113 },
  { id: 'a-platinum', name: 'Platinum hands', text: 'Platinum in a mini-game', done: (s) => threesIn(60)(s) > 0 },
  { id: 'a-villain', name: 'Love to hate', text: 'Become Infamous', done: (s) => ['Infamous', 'Notorious'].includes(s.player.reputationBand) },
  { id: 'a-saint', name: 'Nobody’s enemy', text: 'Be Beloved at 10K followers', done: (s) => s.player.reputationBand === 'Beloved' && followers(s) >= 10_000 },
  { id: 'a-duels', name: 'Undisputed', text: 'Win 5 Duels', done: (s) => st('duels')(s) >= 5 },
  { id: 'a-hybrid', name: 'Two hats', text: 'Add a secondary niche', done: (s) => Boolean(s.player.niche2) },
];
