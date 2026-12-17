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
  Acquainted: 'Friend at +15. A collab, a request done for them, or siding with them gets you there.',
  Friend: 'Close friend at +30. Collabs stay likely yes while your Heat is below Danger.',
  'Close friend': 'As close as it gets. They have your back.',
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
  bestFriend: ['proud of u. eat something today', 'call me after your shoot??', 'saw your post. screamed. 10/10'],
  feud: ['some people should get their own ideas', 'not mad. just noticing things', 'wore it first. again'],
  ally: ['ok fine, that fit was good', 'we should shoot together sometime', 'your comments are wild today lol'],
  danger: ['your comments look scary right now', 'maybe lie low for a bit?', 'not touching this drama, sorry'],
  hot: ['things look a bit spicy for you', 'you ok? the comments are a lot'],
  Enemy: ["can't stand you, honestly", 'blocked you twice in my head'],
  Disliked: ['meh', "still not over that, tbh"],
  Stranger: ['who?', 'have we met?', 'cute feed, i guess'],
  Acquainted: ['love your last post', 'your edits are getting good', 'saw you in my feed again!'],
  Friend: ['we should shoot together sometime', 'saving that fit idea for us', 'your last post made my day'],
  'Close friend': ['you and me, next week, coffee?', 'anything you need, just ask', 'proud of you, seriously'],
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
