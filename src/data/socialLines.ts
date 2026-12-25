// ─────────────────────────────────────────────────────────────
// SOCIAL LINES (M11 S2): the words the relationship panel uses.
// PLACEHOLDER text in the voice of the Social v1 boards (S-D10);
// the team rewrites it when ready. SAFE TO EDIT: any line.
// ─────────────────────────────────────────────────────────────

import type { BondLevel } from '../config/socialConfig';
import type { Stance } from '../game/types';

/** What the next level brings, by the current level (the panel's line under the bond bar). */
export const NEXT_LEVEL: Record<BondLevel, string> = {
  Enemy: 'Disliked at −29. Right now they work against you when they can.',
  Disliked: 'Stranger at −4. Enemy at −30: another clash could push it there.',
  Stranger: 'Acquainted at +5. Like their posts on different days.',
  Acquainted: 'Friend at +15, and then they do you favours. A collab, a request done for them, or siding with them gets you there.',
  Friend: 'Close friend at +30: their favour comes back sooner. Collabs stay likely yes while your Heat is below Danger.',
  'Close friend': 'As close as it gets. Their favour comes back sooner.',
};

/** One line per stance. */
export const STANCE_LINE: Record<Stance, string> = {
  feud: "You're feuding. Every clash is public.",
  ally: 'You made peace. They back you up in comments.',
  frenemy: "Friends in public, rivals in private. It's complicated.",
  nemesis: 'They want you to fail, and they say so.',
};

/** "Right now": one line in their voice, picked by what's going on. The first match wins. */
export const RIGHT_NOW = {
  bestFriend: ['proud of u. also eat something today', 'call me after ur shoot??', 'saw your post. screamed. 10/10 no notes'],
  feud: ['some people should get their own ideas. just saying', 'not mad. just noticing things 👀', 'wore it first. again. as usual'],
  ally: ['ok fine that fit was good. don\'t make it weird', 'we should shoot together sometime fr', 'your comments are WILD today lmao'],
  danger: ['ur comments look scary rn…', 'maybe log off for a bit?', 'not touching this drama sorry bestie'],
  hot: ['things are getting spicy for you huh', 'u ok? the comments are a lot rn'],
  Enemy: ['can\'t stand you honestly', 'blocked you twice in my head'],
  Disliked: ['meh', 'still not over that tbh'],
  Stranger: ['who?', 'have we met?', 'cute feed i guess'],
  Acquainted: ['your last post?? yes', 'ur edits are getting good', 'you keep showing up on my fyp lol'],
  Friend: ['we should shoot together sometime', 'saving that fit idea for us. don\'t steal it', 'your last post made my whole day'],
  'Close friend': ['you and me, next week, coffee. no excuses', 'anything you need. literally anything', 'proud of you. like actually'],
};

/** The words for collab odds (never percentages): by the chance they say no. */
export const ODDS_WORDS = { yes: 'Likely yes', maybe: 'Might say no', no: "Won't right now" };
/** The decline chance at or below which a collab reads "Likely yes", and above which it reads "Won't right now". */
export const ODDS_LINES = { yes: 0.15, no: 0.6 };

/** Archetype names by niche and reputation band (SD 4.7). Unnamed combinations show "niche · band". PLACEHOLDER. */
export const ARCHETYPES: Record<string, string> = {
  'Fashion|Beloved': 'Style Sweetheart',
  'Fashion|Controversial': 'Trend Villain',
};
