// ─────────────────────────────────────────────────────────────
// SIMULATION (Milestone 1, T-02): checks the content model against
// the documents before anyone plays.
//   1. Ordinary likes per tier vs SD 2.3's table.
//   2. Days to each tier for a strong and a typical player vs SD 3.5.
//   --fit  also searches the calibration values and prints the best.
// Run: npm run simulate   (or: npm run simulate -- --fit)
// No UI; it calls the same model the game uses (game/performance.ts).
// ─────────────────────────────────────────────────────────────

import { CALIBRATION } from '../src/config/contentConfig';
import { FOLLOWER_TIERS } from '../src/config/gameConfig';
import type { FeedPost } from '../src/data/feed';
import { discoveryBaseLikes, followerReach, ordinaryLikes, rollPost } from '../src/game/performance';
import { seededRng, type Rng } from '../src/game/rng';
import { RIVAL, creatorFollowers, easeCreators } from '../src/game/feed';
import { tierFor } from '../src/game/selectors';
import { createInitialState } from '../src/game/store';
import type { ComposerOptions, GameState } from '../src/game/types';

const TABLE = [
  { tier: 'Nobody', followers: 50, likes: 14 },
  { tier: 'Micro', followers: 1_000, likes: 125 },
  { tier: 'Rising', followers: 10_000, likes: 810 },
  { tier: 'Influencer', followers: 100_000, likes: 5_800 },
  { tier: 'Celebrity', followers: 1_000_000, likes: 41_000 },
  { tier: 'Icon', followers: 10_000_000, likes: 310_000 },
];

const TARGETS = {
  strong: { Micro: 5, Rising: 30, Influencer: 115, Celebrity: 360, Icon: 860 },
  typical: { Micro: 7, Rising: 40, Influencer: 140, Celebrity: 430, Icon: 1_000 },
} as const;

type Policy = 'strong' | 'typical' | 'mixed';
const TIERS = ['Micro', 'Rising', 'Influencer', 'Celebrity', 'Icon'] as const;
const STYLES = ['Y2K', 'cottagecore', 'minimalist', 'grunge', 'sporty'];
const OUTFIT_FOR: Record<string, string> = { Y2K: 'baby-tee', cottagecore: 'sundress', minimalist: 'white-tee', grunge: 'beanie', sporty: 'hoodie' };

/** Equipment the player can afford by tier (SD 8.2: priced against each tier's income). Stored 0-based: 0 = tier 1. */
function equipmentTier(tier: string): number {
  return ({ Nobody: 1, Micro: 3, Rising: 5, Influencer: 6, Celebrity: 7, Icon: 8 }[tier] ?? 1) - 1;
}

function runCareer(policy: Policy, rng: Rng, maxDays = 1_200): Record<string, number> {
  let state: GameState = createInitialState('new');
  state = { ...state, flaunt: { ...state.flaunt, feed: [] } };
  const reached: Record<string, number> = {};
  for (let day = 1; day <= maxDays; day++) {
    const tag = STYLES[Math.floor((day - 1) / 3) % STYLES.length];
    const trendDay = ((day - 1) % 3) + 1;
    const tier = tierFor(state.player.fans + state.player.haters);
    const eq = equipmentTier(tier);
    // Strong players dress for the trend every day; typical players about half the days.
    const onTrend = policy === 'strong' || day % 2 === 0;
    // strong: Manual 3★, on trend daily, one Spicy post · mixed: Manual 2★, on trend half the days · typical: Automatic, on trend half the days
    const piece = onTrend ? OUTFIT_FOR[tag] : 'striped-tee';
    state = {
      ...state,
      player: { ...state.player, day },
      trend: { tag, dayOfTrend: trendDay },
      owned: { ...state.owned, equipment: { camera: eq, lighting: eq, audio: eq, editing: eq } },
      wardrobe: { ...state.wardrobe, equipped: { Tops: piece } },
    };
    for (let i = 0; i < 2; i++) {
      const options: ComposerOptions = { tone: i === 1 && policy === 'strong' ? 'spicy' : 'neutral', pose: 'Stand', location: 'home', music: false };
      const mode = policy === 'strong' ? ({ kind: 'manual', stars: 3 } as const) : policy === 'mixed' ? ({ kind: 'manual', stars: 2 } as const) : ({ kind: 'auto' } as const);
      const out = rollPost(state, 'photo', options, mode, rng);
      const post: FeedPost = {
        id: `s${day}-${i}`, author: 'player', kind: 'photo', day, slot: 'Morning', caption: '', likes: out.likesFinal, reach: out.reach, comments: [],
        actionId: 'photo', trendTag: out.trend.rides ? `#${out.trend.tag}` : undefined, engagementSample: out.engagementSample, outfitIds: [],
      };
      const feed = [...state.flaunt.feed, post].slice(-20);
      state = { ...state, player: { ...state.player, fans: state.player.fans + out.fans, haters: state.player.haters + out.haters }, flaunt: { ...state.flaunt, feed } };
    }
    // Next Morning: the rival's numbers update, then overtaking is checked (as in the game).
    state = easeCreators(state);
    const followers = state.player.fans + state.player.haters;
    if (reached.rival === undefined && followers > creatorFollowers(state, RIVAL.id)) reached.rival = day + 1;
    for (const t of FOLLOWER_TIERS) if (followers >= t.minFollowers && reached[t.name] === undefined) reached[t.name] = day;
    if (reached.Icon) break;
  }
  return reached;
}

function averageDays(policy: Policy, seeds = 3): Record<string, number> {
  const runs = Array.from({ length: seeds }, (_, s) => runCareer(policy, seededRng(1000 + s)));
  const out: Record<string, number> = {};
  for (const t of TIERS) {
    const days = runs.map((r) => r[t]).filter((d): d is number => d !== undefined);
    out[t] = days.length === seeds ? Math.round(days.reduce((a, b) => a + b, 0) / seeds) : NaN;
  }
  return out;
}

function pacingError(days: Record<string, number>, targets: Record<string, number>): number {
  return TIERS.reduce((sum, t) => sum + (Number.isNaN(days[t]) ? 9 : Math.log(days[t] / targets[t]) ** 2), 0);
}

function likesTable() {
  console.log('\nOrdinary likes per post (SD 2.3, hater share 25%)');
  console.log('tier        followers   target    model   diff   follower reach');
  for (const row of TABLE) {
    const model = ordinaryLikes(row.followers);
    const diff = ((model / row.likes - 1) * 100).toFixed(0).padStart(4);
    console.log(`${row.tier.padEnd(11)} ${String(row.followers).padStart(9)} ${String(row.likes).padStart(8)} ${String(Math.round(model)).padStart(8)}   ${diff}%   ${(followerReach(row.followers) * 100).toFixed(1)}%`);
  }
}

function fitDiscovery() {
  // Least squares in log space on the likes the follower part leaves to discovery.
  const pts = TABLE.map((r) => {
    const fanPart = ordinaryLikes(r.followers) - discoveryBaseLikes(r.followers);
    return { x: Math.log(r.followers), y: Math.log(Math.max(1, r.likes - fanPart)) };
  });
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  const slope = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / pts.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  CALIBRATION.discoveryExponent = Math.round(slope * 100) / 100;
  CALIBRATION.discoveryBase = Math.round(Math.exp(my - slope * mx) * 100) / 100;
}

/** Fit each tier segment in turn: the conversion at its upper point so best play reaches that tier on its target day. */
function fitConversion() {
  const pts = CALIBRATION.conversion;
  for (let k = 1; k < pts.length; k++) {
    const tier = TIERS[k - 1];
    let lo = 0.005;
    let hi = 20;
    for (let step = 0; step < 24; step++) {
      const mid = Math.sqrt(lo * hi);
      for (let j = k; j < pts.length; j++) pts[j] = mid;
      const day = averageDays('strong', 3)[tier];
      if (Number.isNaN(day) || day > TARGETS.strong[tier]) lo = mid; else hi = mid;
    }
    pts[k] = Math.round(Math.sqrt(lo * hi) * 1000) / 1000;
  }
  // The first point: Micro is fitted with the second; keep the start equal to it unless the fit asks for more.
}

function pacingTable() {
  console.log('\nDays to each tier (SD 3.5), average of 3 seeded careers');
  console.log('strong = Manual 3★, on trend daily · mixed = Manual 2★, on trend half the days · automatic = Automatic, on trend half the days');
  console.log('tier         strong (target)   mixed (typical target)   automatic');
  const strong = averageDays('strong');
  const mixed = averageDays('mixed');
  const typical = averageDays('typical');
  for (const t of TIERS) {
    console.log(`${t.padEnd(11)} ${String(strong[t]).padStart(6)} (${TARGETS.strong[t]})`.padEnd(30) + `${String(mixed[t]).padStart(6)} (${TARGETS.typical[t]})`.padEnd(25) + `${String(typical[t]).padStart(6)}`);
  }
  console.log('(NaN = not reached within 1,200 days)');
  const rival = [1000, 1001, 1002].map((seed) => runCareer('strong', seededRng(seed)).rival);
  console.log(`Strong play passes @${RIVAL.id} on day ${rival.join(' / ')} (SD 2.8: around Celebrity, days 358–857)`);
}

if (process.argv.includes('--fit')) {
  fitDiscovery();
  fitConversion();
  console.log('Fitted CALIBRATION (copy into config/contentConfig.ts):');
  console.log(JSON.stringify(CALIBRATION, null, 2));
}
likesTable();
pacingTable();
