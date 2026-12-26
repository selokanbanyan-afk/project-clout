// ─────────────────────────────────────────────────────────────
// ACTIONS (SD chapter 1): everything that uses time slots.
// Four groups: content creation, jobs, moderation, special actions.
//
// SAFE TO EXPERIMENT: add, remove or edit entries; the Action tab
// builds itself from these lists. All numbers are placeholders.
//   - content: describes multipliers for the ESTIMATE; results are
//     rolled inside it (game/estimate.ts).
//   - jobs, moderation, special: a FIXED full reward.
// Automatic earns less (AUTO_REWARD_MULTIPLIER in config).
// ─────────────────────────────────────────────────────────────

import { findSpot, type HangoutSpot } from './hangouts';
import { findLocation } from './locations';
import { OUTINGS } from './outings';
import type { ReputationBand, TierName, TroubleType } from '../config/gameConfig';
import type { ContentKind } from './niches';

export type ActionKind = 'content' | 'job' | 'moderation' | 'special' | 'hangout' | 'outing';
export type ActionMode = 'auto' | 'manual';
export type Level = 'Low' | 'Medium' | 'High' | 'Very high';

/** A change to the player's stats. heat is in points, with the trouble type it adds to. */
export type StatChange = {
  fans?: number;
  haters?: number;
  money?: number;
  heat?: number;
  trouble?: TroubleType;
};

export type Requirements = {
  tier?: TierName;
  reputation?: ReputationBand[];
};

// ── Content ───────────────────────────────────────────────────

export type ContentDef = {
  id: string;
  /** Affinity row it uses; unboxing and gifted posts borrow another's. */
  affinityKind: ContentKind;
  name: string;
  description: string;
  slots: number;
  miniGame: string;
  requires?: Requirements;
  /** Multipliers on the base estimate. */
  fans: number;
  haters: number;
  likes: number;
  /** Video content shows views; about 1 view in 12 becomes a like (SD 2.3). */
  views?: boolean;
  /** What it becomes in Flaunt (SD 1.3). */
  postLabel: string;
  /** Options this content type offers in the composer. */
  options: ('pose' | 'partner' | 'offer' | 'location' | 'music' | 'landmark' | 'topic')[];
  /** false = Automatic only for now (D-07: Short video until its mini-game is designed). */
  manual?: false;
  /** v0.5 (Dec 15): a niche's own content action, shown only to that niche (or a secondary niche). */
  niche?: string;
  /** Only these of the niche's topics suit it (data/trends.ts); left out = all of them. */
  topics?: string[];
};

export const CONTENT: ContentDef[] = [
  { id: 'photo', affinityKind: 'photo', name: 'Photo', description: 'Quick and cheap; the everyday staple.', slots: 1, miniGame: 'Perfect Shot', fans: 1, haters: 1, likes: 1, postLabel: 'Photo post: ♥ likes, comments', options: ['pose', 'location', 'landmark'] },
  { id: 'short-video', affinityKind: 'short-video', name: 'Short video', description: 'More effort, more reach.', slots: 1, miniGame: 'Edit Bay', requires: { tier: 'Micro' }, fans: 1.6, haters: 1.3, likes: 1.1, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['pose', 'location', 'music'] },
  { id: 'livestream', affinityKind: 'livestream', name: 'Livestream', description: 'Takes more of the day; huge engagement, and drama spreads fastest here.', slots: 2, miniGame: 'Going Live', requires: { tier: 'Rising' }, fans: 3, haters: 2.5, likes: 2, postLabel: 'Stream recap: peak viewers, ♥ hearts, comments', options: ['pose', 'music'] },
  { id: 'collab', affinityKind: 'collab', name: 'Collab', description: "Borrow a partner's audience, along with their baggage.", slots: 1, miniGame: 'In Sync', requires: { tier: 'Rising' }, fans: 2.5, haters: 1.5, likes: 1.8, postLabel: 'A post on both profiles, partner tagged', options: ['partner', 'pose'] },
  { id: 'brand-deal', affinityKind: 'brand-deal', name: 'Brand deal', description: 'Content made for a sponsor. Money first, credibility at stake.', slots: 1, miniGame: 'Storyboard', requires: { tier: 'Influencer' }, fans: 0.4, haters: 1.2, likes: 0.9, postLabel: 'Sponsored post with #ad', options: ['offer', 'pose'] },
  { id: 'gifted', affinityKind: 'brand-deal', name: 'Gifted post', description: 'An accepted brand offer, due by its day.', slots: 1, miniGame: 'Flat Lay', fans: 0.8, haters: 0.8, likes: 1, postLabel: 'Sponsored post with #ad, brand tagged', options: ['offer', 'pose'] },
  // v0.5 (decided Dec 15): each niche's own content action. Its "topic" option is what the niche's trends are about.
  { id: 'outfit-transition', affinityKind: 'short-video', niche: 'Fashion', name: 'Outfit transition', description: 'One clap, a new outfit. The style you wear is the topic.', slots: 1, miniGame: 'Quick Change', fans: 1.4, haters: 1.1, likes: 1.15, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['pose', 'location', 'music'] },
  { id: 'game-clip', affinityKind: 'short-video', niche: 'Gaming', name: 'Funny game clip', description: 'Your best (worst) moment, clipped. The genre is the topic.', slots: 1, miniGame: 'Clip That', fans: 1.4, haters: 1.1, likes: 1.15, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'music'] },
  { id: 'prank-video', affinityKind: 'short-video', niche: 'Comedy', name: 'Prank video', description: 'Pick a prank. Harsh ones trend, and burn.', slots: 1, miniGame: 'Gotcha', fans: 1.5, haters: 1.4, likes: 1.2, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'landmark'] },
  { id: 'taste-test', affinityKind: 'short-video', niche: 'Travel', name: 'Taste test', description: 'Eat it, rate it, film it. The dish or place is the topic.', slots: 1, miniGame: 'Too Hot to Handle', fans: 1.4, haters: 1.1, likes: 1.15, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'landmark'] },
  { id: 'workout-challenge', affinityKind: 'short-video', niche: 'Sport', name: 'Workout challenge', description: 'Set a challenge, survive it on camera. The workout is the topic.', slots: 1, miniGame: 'Last Rep', fans: 1.4, haters: 1.1, likes: 1.15, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location'] },
  // Dec 26 (ADR-095): two more for every niche: a middle one from Rising, a big one (two slots) from Influencer.
  { id: 'thrift-flip', affinityKind: 'short-video', niche: 'Fashion', name: 'Thrift flip', description: 'Old clothes in, new look out. Steady hands wanted.', slots: 1, miniGame: 'Cut Along', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.25, likes: 1.3, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['pose', 'location', 'music'] },
  { id: 'couture-reveal', affinityKind: 'short-video', niche: 'Fashion', name: 'Couture reveal', description: 'A gown made by you, bead by bead. The big one for Fashion.', slots: 2, miniGame: 'Bead by Bead', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.2, likes: 2.5, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['pose', 'location', 'music'] },
  { id: 'pie-fight', affinityKind: 'short-video', niche: 'Comedy', name: 'Pie fight sketch', description: 'A set, a crowd, and far too much cream.', slots: 1, miniGame: 'Pie Fight', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.6, likes: 1.3, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'music'], topics: ['Wholesome', 'Food', 'Fake-out'] },
  { id: 'comedy-special', affinityKind: 'short-video', niche: 'Comedy', name: 'Comedy special', description: 'Your own stage show, filmed. Nothing may fall.', slots: 2, miniGame: 'Keep It Spinning', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.9, likes: 2.5, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'music'], topics: ['Wholesome', 'Fake-out', 'Scare', 'Harsh'] },
  { id: 'speedrun', affinityKind: 'short-video', niche: 'Gaming', name: 'Speedrun', description: 'One game, one timer, no excuses.', slots: 1, miniGame: 'Ice Run', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.25, likes: 1.3, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'music'], topics: ['Speedrun', 'Retro', 'Rage game', 'Cozy'] },
  { id: 'boss-fight', affinityKind: 'short-video', niche: 'Gaming', name: 'Boss fight', description: 'The hardest boss there is, on camera.', slots: 2, miniGame: 'Final Boss', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.2, likes: 2.5, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'music'], topics: ['Shooter', 'Horror', 'Retro', 'Rage game'] },
  { id: 'pack-with-me', affinityKind: 'short-video', niche: 'Travel', name: 'Pack with me', description: 'One suitcase, a whole trip. It has to close.', slots: 1, miniGame: 'Pack It In', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.25, likes: 1.3, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'music'], topics: ['Hidden gem', 'Landmark tour', 'Street food'] },
  { id: 'city-in-a-day', affinityKind: 'short-video', niche: 'Travel', name: 'City in a day', description: 'Every sight before dark, in one film.', slots: 2, miniGame: 'Grand Tour', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.2, likes: 2.5, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'music'], topics: ['Landmark tour', 'Hidden gem', 'Night market', 'Street food'] },
  { id: 'keepy-uppy', affinityKind: 'short-video', niche: 'Sport', name: 'Keepy-uppy challenge', description: 'Keep the ball up. Everyone will count along.', slots: 1, miniGame: 'Keepy-Uppy', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.25, likes: 1.3, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'music'], topics: ['HIIT', 'Running', 'Dance cardio'] },
  { id: 'summit-climb', affinityKind: 'short-video', niche: 'Sport', name: 'Summit climb', description: 'A real mountain, filmed all the way up.', slots: 2, miniGame: 'Summit', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.2, likes: 2.5, views: true, postLabel: 'Video post: ▶ views, ♥ likes, comments', options: ['topic', 'pose', 'location', 'music'], topics: ['Lifting', 'Running', 'HIIT', 'Yoga'] },
  { id: 'unboxing', affinityKind: 'short-video', name: 'Unboxing', description: 'Open a mystery box on camera. The rarer the pull, the bigger the reaction.', slots: 1, miniGame: 'Mystery Box', fans: 1.2, haters: 0.8, likes: 1.2, views: true, postLabel: "Video post: ▶ views, ♥ likes, the pull's rarity", options: ['pose'] },
];

export type ToneId = 'wholesome' | 'neutral' | 'spicy';
export const CAPTION_TONES: { id: ToneId; label: string; effect: string }[] = [
  { id: 'wholesome', label: 'Wholesome', effect: 'More fans, a little less engagement' },
  { id: 'neutral', label: 'Neutral', effect: 'No change' },
  { id: 'spicy', label: 'Spicy', effect: 'More haters, more engagement, Heat ▲ Outrage' },
];

// Risky extras (SD 1.3, 1.8) are replaced by shooting locations (data/locations.ts, D-03).
// The trending sound for videos and streams lives in config/contentConfig.ts (SOUND).

// ── Jobs (SD 1.5, 4.4) ────────────────────────────────────────

export type JobDef = {
  id: string;
  name: string;
  description: string;
  slots: number;
  miniGame: string;
  pay: number;
  fans?: number;
  requires?: Requirements;
  niche?: string;
  /** Pro jobs post with a #work tag. */
  postsWork?: boolean;
  tags: string[];
  /** Creator work: pays more as followers grow, from 5K (Milestone 5: economyConfig FAME_PAY). */
  fame?: boolean;
  /** Heat the shift adds (shady promo work, Milestone 5). */
  heat?: { points: number; trouble: TroubleType };
};

export const JOBS: JobDef[] = [
  { id: 'convenience-store', name: 'Convenience-store shift', description: 'Part-time. Short, steady, and nobody follows you for it.', slots: 1, miniGame: 'Shelf Memory', pay: 35, tags: ['job:store'] },
  { id: 'waiting-tables', name: 'Waiting tables', description: 'Everyday work, with the occasional very strange customer.', slots: 1, miniGame: 'Table Service', pay: 40, tags: ['job:waiter', 'place:restaurant'] },
  { id: 'factory', name: 'Factory shift', description: 'A long shift. Pays well, earns no followers.', slots: 2, miniGame: 'Quality Control', pay: 75, tags: ['job:factory'] },
  { id: 'boutique-shift', name: 'Boutique shift', description: 'Fashion niche job. Pays a little less, brings a few followers, and pays more once people know you.', slots: 1, miniGame: 'Returns Rail', pay: 30, fans: 8, niche: 'Fashion', tags: ['job:boutique'], fame: true },
  { id: 'paid-photoshoot', name: 'Paid photoshoot', description: 'Professional work that pays and brings followers. The bigger you are, the bigger the fee.', slots: 2, miniGame: 'Strike a Pose', pay: 220, fans: 120, requires: { tier: 'Rising', reputation: ['Beloved', 'Relatable'] }, postsWork: true, tags: ['job:photoshoot'], fame: true },
  { id: 'lookbook-shoot', name: 'Lookbook shoot', description: 'Fashion niche pro job. The fee follows your following.', slots: 2, miniGame: 'Art Director', pay: 500, fans: 250, niche: 'Fashion', requires: { tier: 'Influencer' }, postsWork: true, tags: ['job:lookbook'], fame: true },
  // Reputation jobs (Milestone 5, decided Dec 14): good reputations get charity and festival work, bad ones get shady promos.
  { id: 'charity-drive', name: 'Charity drive volunteer', description: 'Beloved only. Pays expenses, not much more, but people notice who shows up.', slots: 1, miniGame: 'Stack Up', pay: 25, fans: 15, requires: { reputation: ['Beloved'] }, tags: ['job:charity'] },
  { id: 'festival-crew', name: 'Music festival crew', description: 'A good name gets you backstage work. Long day, good stories.', slots: 2, miniGame: 'Live Wire', pay: 110, fans: 30, requires: { tier: 'Micro', reputation: ['Beloved', 'Relatable'] }, tags: ['job:festival'], fame: true },
  { id: 'flyer-promo', name: 'Sketchy flyer promo', description: 'Controversial or worse. Hand out flyers for a "totally legit" app. Cash in hand, questions not welcome.', slots: 1, miniGame: 'Flyer Run', pay: 60, requires: { reputation: ['Controversial', 'Infamous'] }, tags: ['job:flyer'], heat: { points: 3, trouble: 'Legal' } },
  // Milestone 6: early niche jobs for the four new niches (SD 4.4). Pay like the boutique shift; fame pay from 5K.
  { id: 'open-mic', name: 'Open-mic night', description: 'Comedy niche job. Five minutes, one mic, a room that has seen it all.', slots: 1, miniGame: 'High Note', pay: 30, fans: 8, niche: 'Comedy', tags: ['job:openmic'], fame: true },
  { id: 'internet-cafe', name: 'Internet café shift', description: 'Gaming niche job. Fix the frozen PCs before the regulars riot.', slots: 1, miniGame: 'Pop-Up Panic', pay: 30, fans: 8, niche: 'Gaming', tags: ['job:netcafe'], fame: true },
  { id: 'street-food-stall', name: 'Street-food stall', description: 'Travel niche job (food included). Plates out, orders right, queue happy.', slots: 1, miniGame: 'On the Grill', pay: 30, fans: 8, niche: 'Travel', tags: ['job:streetfood'], fame: true },
  { id: 'gym-front-desk', name: 'Gym front desk', description: 'Sport niche job. Sort the towels by colour, smile at 6am.', slots: 1, miniGame: 'Towel Toss', pay: 30, fans: 8, niche: 'Sport', tags: ['job:gym'], fame: true },
  { id: 'casino-promo', name: 'Casino app promo', description: 'Controversial or worse. Promote a gambling app to your audience. Pays well; regulators are watching.', slots: 1, miniGame: 'Push Your Luck', pay: 220, requires: { tier: 'Rising', reputation: ['Controversial', 'Infamous'] }, tags: ['job:casino'], fame: true, heat: { points: 8, trouble: 'Legal' } },
];

// ── Moderation (SD 1.6) ───────────────────────────────────────

export const MODERATION = {
  id: 'moderation',
  name: 'Moderation session',
  description: 'Work through your comments: Block, Reply or Like. Cools Heat and can turn haters into fans.',
  slots: 1,
  miniGame: 'Comment Check',
};

// ── Special actions (SD 1.7) ──────────────────────────────────

export type SpecialDef = {
  id: string;
  name: string;
  openedBy: string;
  miniGame: string;
  /** 4 = the whole day. */
  slots: number;
  reward: StatChange;
};

export const SPECIALS: SpecialDef[] = [
  { id: 'hide-from-haters', name: 'Hide from the haters', openedBy: 'Infamous with Heat 75+', miniGame: 'Outrun', slots: 1, reward: { heat: -10 } },
  { id: 'damage-control', name: 'Damage-control livestream', openedBy: 'A scandal or receipts video', miniGame: 'Damage Control', slots: 2, reward: { fans: 40, heat: -15 } },
  { id: 'copyright-appeal', name: 'Copyright appeal', openedBy: 'A copyright strike', miniGame: 'Sound-Alike', slots: 1, reward: { heat: -10 } },
  { id: 'sneak-landmark', name: 'Sneak into the landmark', openedBy: 'The landmark event', miniGame: 'Sneak In', slots: 1, reward: { fans: 120, heat: 20, trouble: 'Legal' } },
  { id: 'find-pet', name: 'Find the runaway pet', openedBy: 'A pet runs away, or comes back', miniGame: 'Here, Kitty', slots: 1, reward: { fans: 20 } },
  { id: 'expansion', name: 'Expansion', openedBy: 'Choosing a secondary niche', miniGame: 'Double Act', slots: 1, reward: { fans: 50 } },
  // Milestone 6: weekly and event specials (two-shot build).
  { id: 'runway-walk', name: 'Walk the runway', openedBy: 'Fashion Week events', miniGame: 'Style Showdown', slots: 1, reward: {} },
  { id: 'dance-off', name: 'Festival dance-off', openedBy: 'Festival events', miniGame: 'Copycat', slots: 1, reward: {} },
  { id: 'duel', name: 'Flaunt Duel', openedBy: 'Every week from 25K followers', miniGame: 'Flaunt Duel', slots: 1, reward: {} },
  { id: 'popup-stall', name: 'Pop-up stall', openedBy: 'Every week from 35K followers', miniGame: 'Exact Change', slots: 1, reward: {} },
  { id: 'merch-drop', name: 'Merch drop', openedBy: 'Every week from 1M followers', miniGame: 'Merch Drop', slots: 1, reward: {} },
  { id: 'rebrand-reveal', name: 'Rebrand reveal', openedBy: 'Choosing to rebrand', miniGame: 'Fresh Coat', slots: 4, reward: {} },
];

// ── Lookups ───────────────────────────────────────────────────

export type AnyAction =
  | { kind: 'content'; def: ContentDef }
  | { kind: 'job'; def: JobDef }
  | { kind: 'moderation'; def: typeof MODERATION }
  | { kind: 'special'; def: SpecialDef }
  | { kind: 'hangout'; def: HangoutSpot }
  | { kind: 'outing'; def: { id: string; name: string; slots: number } };

export function findAction(id: string): AnyAction | undefined {
  const content = CONTENT.find((c) => c.id === id);
  if (content) return { kind: 'content', def: content };
  const job = JOBS.find((j) => j.id === id);
  if (job) return { kind: 'job', def: job };
  if (id === MODERATION.id) return { kind: 'moderation', def: MODERATION };
  const special = SPECIALS.find((s) => s.id === id);
  if (special) return { kind: 'special', def: special };
  // M11 S4: a hangout at a spot ("hangout-park").
  const spot = id.startsWith('hangout-') ? findSpot(id.slice('hangout-'.length)) : undefined;
  if (spot) return { kind: 'hangout', def: spot };
  // v0.9 (ADR-089): an outing ("out-jacket"), named after its place.
  if (id.startsWith('out-')) {
    const outing = OUTINGS.find((o) => o.id === id.slice('out-'.length));
    return { kind: 'outing', def: { id: id.slice('out-'.length), name: outing ? findLocation(outing.at).name : 'Went out', slots: 1 } };
  }
  return undefined;
}

export function actionName(id: string): string {
  return findAction(id)?.def.name ?? id;
}
