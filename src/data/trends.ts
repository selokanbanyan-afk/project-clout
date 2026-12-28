// ─────────────────────────────────────────────────────────────
// TRENDS (v0.5, decided Dec 15). One shared pool. Every trend
// belongs to a niche: Fashion, Comedy and Gaming's lists come from
// the two-shot build (places mapped to ours), Travel and Sport's are
// generated in the same spirit. Each niche also has topic trends,
// ridden only through its own content action.
//
// Rotation: trends from the player's niche (or secondary niche) come
// up normally; other niches' trends only rarely
// (config/contentConfig.ts TREND_ROTATION).
//
// A trend names:
//   main       an outfit style, or a topic (game genre, prank type,
//              dish or place, workout, style for Fashion's own post)
//   locations  places that fit it
//   poses      poses that fit it
// Score: main 60% + place 20% + pose 20% (TREND_WEIGHTS). Poses
// count (replaces D-02). `weight` makes a trend come round more often.
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { LocationId } from './locations';

export type TrendDef = {
  tag: string;
  niche: string;
  kind: 'style' | 'topic';
  main: string;
  locations: LocationId[];
  poses: string[];
  weight?: number;
};

const S = (niche: string) => (tag: string, style: string, locations: LocationId[], poses: string[]): TrendDef => ({ tag, niche, kind: 'style', main: style.toLowerCase(), locations, poses });
const T = (niche: string) => (tag: string, main: string, locations: LocationId[], poses: string[], weight = 1): TrendDef => ({ tag, niche, kind: 'topic', main, locations, poses, weight });

const fashion = S('Fashion');
const comedy = S('Comedy');
const gaming = S('Gaming');
const travel = S('Travel');
const sport = S('Sport');
const comedyTopic = T('Comedy');
const gamingTopic = T('Gaming');
const travelTopic = T('Travel');
const sportTopic = T('Sport');

/**
 * Places from the two-shot build mapped to ours: café, library → home;
 * mall → street; gallery, rooftop → landmark; beach → park.
 */
export const TRENDS: TrendDef[] = [
  // Fashion (two-shot build)
  fashion('JustADay', 'casual', ['home', 'park'], ['Stand', 'Wave']),
  fashion('GrandmaCore', 'vintage', ['thrift', 'home'], ['Stand']),
  fashion('QueueLife', 'streetwear', ['street'], ['Phone']),
  fashion('GoatSummer', 'cottagecore', ['park', 'home'], ['Wave']),
  fashion('LoudQuiet', 'grunge', ['street', 'thrift'], ['Hips']),
  fashion('GameFace', 'sporty', ['park'], ['Wave']),
  fashion('Y2K', 'Y2K', ['street', 'home'], ['Phone', 'Hips']),
  fashion('BeigeFlag', 'minimalist', ['landmark', 'home'], ['Stand']),
  fashion('PrepTalk', 'preppy', ['home', 'street'], ['Stand']),
  fashion('WetPaint', 'artsy', ['landmark', 'street'], ['Hips']),
  fashion('VillainEra', 'edgy', ['landmark', 'street'], ['Hips']),
  fashion('OverdressedMonday', 'formal', ['landmark', 'home'], ['Stand', 'Phone']),
  // Comedy (two-shot build), then its prank topics
  comedy('DeadpanChallenge', 'minimalist', ['home'], ['Stand']),
  comedy('OfficeGoblin', 'formal', ['home'], ['Phone']),
  comedy('GrandpaReacts', 'vintage', ['thrift', 'park'], ['Stand']),
  comedy('WrongNumber', 'casual', ['home', 'street'], ['Phone']),
  comedy('SportsButNot', 'sporty', ['park'], ['Wave']),
  comedy('ArtCritic', 'artsy', ['landmark', 'street'], ['Hips']),
  comedy('TooCoolBus', 'streetwear', ['street'], ['Stand']),
  comedy('VillainMonologue', 'edgy', ['landmark', 'home'], ['Hips']),
  comedy('PoshPicnic', 'preppy', ['park', 'home'], ['Wave']),
  comedy('EmoWeather', 'grunge', ['street', 'park'], ['Stand']),
  comedyTopic('WholesomePrank', 'Wholesome', ['park', 'home'], ['Wave']),
  comedyTopic('FakeOut', 'Fake-out', ['street'], ['Phone']),
  comedyTopic('FoodPrank', 'Food', ['home', 'thrift'], ['Hips']),
  comedyTopic('JumpScare', 'Scare', ['street', 'park'], ['Stand']),
  // Harsh pranks trend often and carry very high Heat (TOPIC_HEAT).
  comedyTopic('TooFar', 'Harsh', ['street', 'landmark'], ['Phone', 'Hips'], 2.5),
  // Gaming (two-shot build), then its genre topics
  gaming('BlorboQuest', 'casual', ['home'], ['Phone']),
  gaming('RetroRun', 'vintage', ['home', 'thrift'], ['Stand']),
  gaming('SweatyLobby', 'sporty', ['home', 'park'], ['Hips']),
  gaming('BossDrip', 'streetwear', ['street'], ['Stand']),
  gaming('CosyFarm', 'cottagecore', ['park', 'home'], ['Wave']),
  gaming('GlitchCore', 'edgy', ['landmark', 'home'], ['Phone']),
  gaming('LanPartyChic', 'Y2K', ['home', 'street'], ['Wave']),
  gaming('LoreMaster', 'preppy', ['home', 'landmark'], ['Stand']),
  gaming('PixelArtist', 'artsy', ['landmark', 'home'], ['Phone']),
  gamingTopic('HorrorNight', 'Horror', ['home'], ['Phone']),
  gamingTopic('CozyGames', 'Cozy', ['home'], ['Wave']),
  gamingTopic('Clutch', 'Shooter', ['home'], ['Phone']),
  gamingTopic('Speedrun', 'Speedrun', ['home'], ['Stand']),
  gamingTopic('RetroRevival', 'Retro', ['thrift', 'home'], ['Stand']),
  gamingTopic('RageQuit', 'Rage game', ['home'], ['Hips'], 1.3),
  // Travel (generated in the same spirit; food included), then its dish and place topics
  travel('AirportFit', 'casual', ['street'], ['Phone']),
  travel('PackLight', 'minimalist', ['home'], ['Stand']),
  travel('CafeHopping', 'artsy', ['street', 'home'], ['Phone']),
  travel('Wanderlust', 'cottagecore', ['park', 'landmark'], ['Wave']),
  travel('DinnerReservation', 'formal', ['landmark', 'street'], ['Stand', 'Hips']),
  travel('MarketFind', 'vintage', ['thrift', 'street'], ['Hips']),
  travelTopic('StreetEats', 'Street food', ['street'], ['Phone']),
  travelTopic('HiddenGem', 'Hidden gem', ['park', 'thrift'], ['Wave']),
  travelTopic('SpicyChallenge', 'Spicy challenge', ['home', 'street'], ['Hips']),
  travelTopic('NightMarket', 'Night market', ['street'], ['Phone', 'Stand']),
  travelTopic('BigView', 'Landmark tour', ['landmark'], ['Wave', 'Stand']),
  travelTopic('GrandmasRecipe', 'Home cooking', ['home'], ['Stand']),
  // Sport (generated in the same spirit), then its workout topics
  sport('GymFit', 'sporty', ['home', 'park'], ['Hips']),
  sport('RestDay', 'casual', ['home'], ['Phone']),
  sport('MatchDay', 'streetwear', ['street', 'landmark'], ['Wave']),
  sport('CleanRun', 'minimalist', ['park'], ['Stand']),
  sport('VarsityVibes', 'preppy', ['park', 'street'], ['Wave']),
  sportTopic('HIIT', 'HIIT', ['park', 'home'], ['Stand']),
  sportTopic('MorningYoga', 'Yoga', ['park', 'home'], ['Stand']),
  sportTopic('5K', 'Running', ['park', 'street'], ['Wave']),
  sportTopic('PR', 'Lifting', ['home'], ['Hips']),
  sportTopic('DanceCardio', 'Dance cardio', ['home', 'street'], ['Wave', 'Hips']),
];

/** A niche's own trends (style and topic). */
export function trendsOf(niche: string): TrendDef[] {
  return TRENDS.filter((t) => t.niche === niche);
}

/** Kept for callers that read a niche's list. */
export const NICHE_TRENDS: Record<string, TrendDef[]> = Object.fromEntries(['Fashion', 'Comedy', 'Gaming', 'Travel', 'Sport'].map((n) => [n, trendsOf(n)]));

/**
 * Topics a niche content action offers. Fashion's own post is about the outfit's style,
 * so it has none; the others come from their topic trends.
 */
export function topicsFor(niche: string, only?: string[]): string[] {
  return [...new Set(trendsOf(niche).filter((t) => t.kind === 'topic' && (!only || only.includes(t.main))).map((t) => t.main))];
}

/** Tags that got a new name (ADR-105): old saves still have the old one. */
const RENAMED: Record<string, string> = { goatgirlsummer: 'GoatSummer', cleangirlrun: 'CleanRun' };
/** A tag without its #, under its present name. */
export function trendName(tag: string): string {
  const plain = tag.replace(/^#/, '');
  return RENAMED[plain.toLowerCase()] ?? plain;
}

/** Any trend, from any niche (today's trend may come from another niche). The niche argument is kept for old callers. */
export function findTrend(_niche: string, tag: string): TrendDef | undefined {
  const name = trendName(tag).toLowerCase();
  return TRENDS.find((t) => t.tag.toLowerCase() === name);
}

/** Topics that add Heat whenever they're posted (OPEN amounts). */
export const TOPIC_HEAT: Record<string, { points: number; trouble: 'Outrage' | 'Legal' | 'Obsession' | 'Burnout' }> = {
  Harsh: { points: 18, trouble: 'Outrage' },
  'Rage game': { points: 4, trouble: 'Burnout' },
  'Spicy challenge': { points: 3, trouble: 'Burnout' },
};
