// ─────────────────────────────────────────────────────────────
// SOCIAL LINES (M11 S2): the words the relationship panel uses.
// Words follow docs/WRITING_GUIDE.md; never promise what no rule does. SAFE TO EDIT: any line.
// ─────────────────────────────────────────────────────────────

import type { BondLevel } from '../config/socialConfig';
import type { Stance } from '../game/types';

/** What the next level brings, by the current level (the panel's line under the bond bar). */
export const NEXT_LEVEL: Record<BondLevel, string> = {
  Enemy: 'They really dislike you and won\'t hang out. Get back to −29 and they only dislike you.',
  Disliked: 'They don\'t like you much. −4 gets you back to Stranger. At −30 they become an Enemy.',
  Stranger: 'Acquainted at +5, and then you can hang out. Like one of their posts each day to get there.',
  Acquainted: 'Friend at +15, and then they can do you favours. Hang out, or post a collab together.',
  Friend: 'Close friend at +30, and then you can ask for their favour more often. Keep hanging out.',
  'Close friend': 'You can\'t get closer than this. You can ask for their favour more often than a Friend\'s.',
};

/** One line per stance. */
export const STANCE_LINE: Record<Stance, string> = {
  feud: "You're in a public feud with each other.",
  ally: 'You made peace, and now you get along.',
  frenemy: "You get along now, but you haven't forgotten the feud.",
  nemesis: "You're in a public feud, and they can't stand you.",
};

/** "Right now": one line in their voice, picked by what's going on. The first match wins. */
export const RIGHT_NOW = {
  bestFriend: ['i\'m proud of you. have you eaten today?', 'how was your day? tell me everything', 'i saw your last post. it was really good'],
  feud: ['some people should get their own ideas', 'i know you copied me, and so does everyone else', 'i\'m not angry. i\'m just disappointed'],
  ally: ['okay, your last outfit was good. don\'t make it weird', 'i\'m glad we stopped fighting', 'we get along better than i expected'],
  danger: ['your comments look really scary right now', 'maybe stay offline for a bit?', 'i don\'t want to get involved in this, sorry'],
  hot: ['people are arguing about you a lot today', 'are you okay? your comments are getting nasty'],
  Enemy: ['i really can\'t stand you', 'please leave me alone'],
  Disliked: ['i\'d rather not talk to you', 'i\'m still annoyed with you'],
  Stranger: ['sorry, have we met?', 'i don\'t think i know you', 'i\'ve seen your page once or twice'],
  Acquainted: ['i liked your last post', 'your posts are getting better', 'i keep seeing you in my feed'],
  Friend: ['how have you been?', 'you always cheer me up', 'your last post made my day'],
  'Close friend': ['i\'m so glad we\'re friends', 'you can talk to me about anything', 'i\'m really proud of you'],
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
