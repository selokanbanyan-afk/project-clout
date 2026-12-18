// ─────────────────────────────────────────────────────────────
// PEOPLE (M11 social system, S1; decisions S-D1 to S-D11 in the
// project's claude/v0.7-decision-log.md). Everyone the player can
// know is one Person: a name, a look the v0.6 rig can draw, and
// roles. Everyone here also has a Flaunt account (decision 1:
// relationships need a character model and an account).
//
// The rival is Sasha for a female player and Simon for a male one,
// and is the one rival in every niche (S-D5). The Best Friend is
// Beth or Brian, the same way. The four old niche rivals are
// ordinary creators now.
//
// `repScore` is the account's own hater share, the same measure
// as the player's reputation (S-D4): bandForScore() turns it into
// a band. Ids, handles and captions of the original 11 creators
// are unchanged, so saves and events keep working.
//
// SAFE TO EXPERIMENT: names, handles, bios, captions, niches,
// sizes and reputations are placeholders (names come later).
// ─────────────────────────────────────────────────────────────

import { PEOPLE_LOOKS, type PersonLook } from './peopleLooks';
import { lookFromV06, rigCharacter, type BodyId, type CharacterLook } from './character';

export type PersonKind = 'creator' | 'rival' | 'bestFriend';
export type PostKind = 'photo' | 'video' | 'stream';

export type Account = {
  handle: string;
  niche: string;
  /** The account's own hater share (0–1); its reputation band comes from it. */
  repScore: number;
  /** Followers as a multiple of the player's (rivals track the player, SD 2.8). */
  followerFactor: number;
  /** A fixed follower count instead of a multiple (the Best Friend is small and stays small). */
  fixedFollowers?: number;
  bio: string;
  postKind: PostKind;
  /** PLACEHOLDER captions for generated posts, used in turn. */
  captions: string[];
  /** Posts in the feed's daily rotation (the six creators v0.6 already had). The rest join through following (S2). */
  inRotation?: boolean;
  /** The rival only: captions by the player's niche (the rival works in whatever niche the player does). */
  nicheCaptions?: Record<string, string[]>;
};

/** The rival's habits in each niche, taken from the four niche rivals v0.6 had (copier, rage streamer, critic, guru). */
const RIVAL_NICHE_CAPTIONS: Record<string, string[]> = {
  Comedy: ['original joke (mine) (do not check)', 'did this bit first, probably', 'new sketch, familiar punchline', 'comedy is sharing. mostly yours'],
  Gaming: ['the controller is broken (again)', 'chat is wrong and i can prove it', 'did that strat first. obviously', 'not mad. typing in caps for fun'],
  Travel: ['one star. the napkin was damp', 'been there first. it was better then', 'ate it so you never have to', 'tourist trap review, part 40'],
  Sport: ['link in bio fixes everything', 'abs are a mindset (and a shake)', 'did this workout first, just saying', 'cardio is a scam, buy this'],
};

export type Person = {
  id: string;
  name: string;
  kind: PersonKind;
  /** Which player body this person belongs to (the rival and the Best Friend are one of two). */
  forBody?: 'female' | 'male';
  look: PersonLook;
  account: Account;
  /** M11 S4: open to dating, or not interested (so not everyone is available). */
  romance: 'open' | 'closed';
};

/** M11 S4: people who aren't interested in dating the player. PLACEHOLDER: the team decides. */
const NOT_INTERESTED = new Set(['lena', 'theo', 'otto', 'noor', 'sol', 'felix', 'marcus', 'harsh-critic', 'supplement-guru']);

const P = (id: string, name: string, kind: PersonKind, account: Account, lookId = id, forBody?: 'female' | 'male'): Person =>
  ({ id, name, kind, forBody, look: PEOPLE_LOOKS[lookId], account, romance: NOT_INTERESTED.has(id) ? 'closed' : 'open' });

export const PEOPLE: Person[] = [
  // ── The rival (one, by the player's body; S-D5) ──
  P('sasha', 'Sasha', 'rival', { handle: '@sasha.slays', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: 'The copy accuser. Always wears it first. Allegedly.', postKind: 'photo', captions: ['trend? i AM the trend 💅', 'wore it first. as usual. receipts in my highlights', 'new fit, same queen. stay mad', 'if you saw this somewhere else… it was here first 🙂'], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'sasha', 'female'),
  P('simon', 'Simon', 'rival', { handle: '@simon.says.so', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: 'Did it first. Did it better. Will tell you about it.', postKind: 'photo', captions: ['trend? i AM the trend', 'wore it first. as usual', 'new fit, same king', 'if you saw this somewhere else, it was here first'], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'simon', 'male'),

  // ── The Best Friend (one, by the player's body; S-D5). Small, posts snacks and pets. ──
  P('beth', 'Beth', 'bestFriend', { handle: '@beth.bakes.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: 'Snacks, my cat, and your biggest fan.', postKind: 'photo', captions: ['made 40 cookies, ate 39', 'cat refused the new bed', 'proud of my friend (you know who)', 'rainy day soup'] }, 'beth', 'female'),
  P('brian', 'Brian', 'bestFriend', { handle: '@brian.eats.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: 'Snacks, my dog, and your biggest fan.', postKind: 'photo', captions: ['made 40 cookies, ate 39. no regrets', 'dog refused the new bed. he chose the floor', 'proud of my friend (you know who) 🥹', 'rainy day soup szn'] }, 'brian', 'male'),

  // ── The creators v0.6 already had (unchanged; the first six post in rotation) ──
  P('lena', 'Lena', 'creator', { handle: '@lena.lifts', niche: 'Sport', repScore: 0.08, followerFactor: 1.1, bio: 'Morning workouts and very loud protein shakes.', postKind: 'video', inRotation: true, captions: ['10-minute desk stretch, ur spine will thank me', 'leg day. emotionally and physically', 'protein shake taste test (i am in pain)', '6am run. why do i do this to myself'] }),
  P('rio', 'Rio', 'creator', { handle: '@rio.creates', niche: 'Comedy', repScore: 0.22, followerFactor: 0.8, bio: 'Murals, bits and the occasional mural bit.', postKind: 'video', inRotation: true, captions: ['painted a mural of my landlord (affectionate) (mostly)', 'rating pigeons out of 10. this one is a 2', 'this bit took 9 hours pls laugh', 'my cat reviews my art and she is NOT kind'] }),
  P('priya', 'Priya', 'creator', { handle: '@priya.paints', niche: 'Fashion', repScore: 0.08, followerFactor: 0.6, bio: 'Hand-painted denim. Slow fashion, fast replies.', postKind: 'photo', inRotation: true, captions: ['drying rack full of painted tees', 'hand-painted denim, round two', 'slow fashion, fast coffee', 'paint on everything i own'] }),
  P('june', 'June', 'creator', { handle: '@june.blooms', niche: 'Fashion', repScore: 0.2, followerFactor: 1.0, bio: 'Cottagecore every day of the year.', postKind: 'photo', inRotation: true, captions: ['picnic fit, no picnic', 'linen season never ends', 'found the perfect meadow', 'flowers in my bag again'] }),
  P('nova', 'Nova', 'creator', { handle: '@nova.void', niche: 'Gaming', repScore: 0.4, followerFactor: 2.4, bio: 'Big name. Bigger opinions.', postKind: 'stream', inRotation: true, captions: ['stream recap: 9 hours, 0 wins, 1 breakdown', 'hot take incoming. u won\'t like it', 'new setup tour (rgb on everything)', 'chat chose violence again'] }),
  P('theo', 'Theo', 'creator', { handle: '@theo.drip', niche: 'Fashion', repScore: 0.2, followerFactor: 0.9, bio: 'Streetwear, sneakers, more sneakers.', postKind: 'video', inRotation: true, captions: ['rating my sneakers out of 10 (all 10s)', 'fit check: streetwear edition', 'thrift haul, no regrets', 'laces: a deep dive'] }),

  // ── The old niche rivals, now ordinary creators (S-D5); handles kept ──
  P('joke-thief', 'Jax', 'creator', { handle: '@stolen.bits', niche: 'Comedy', repScore: 0.45, followerFactor: 1.3, bio: 'Posts your bit an hour later, louder.', postKind: 'video', captions: ['original joke (mine) (do not check)', 'did this bit first. probably. don\'t look it up', 'new sketch, familiar punchline 🤫', 'comedy is sharing. mostly yours'] }, 'jax'),
  P('rage-streamer', 'Zed', 'creator', { handle: '@rage.quit.rex', niche: 'Gaming', repScore: 0.6, followerFactor: 1.4, bio: 'Loses loudly, every night.', postKind: 'stream', captions: ['the controller is broken (again) (not my fault)', '11 hour stream, 11 broken things', 'chat is wrong and i can PROVE it', 'NOT MAD. TYPING IN CAPS FOR FUN'] }, 'zed'),
  P('harsh-critic', 'Hugo', 'creator', { handle: '@zero.stars.ever', niche: 'Travel', repScore: 0.42, followerFactor: 1.2, bio: 'Hates everything. Two stars is a compliment.', postKind: 'video', captions: ['one star. the napkin was damp', 'overrated: this whole city', 'ate it so you never have to', 'tourist trap review, part 40'] }, 'hugo'),
  P('supplement-guru', 'Dez', 'creator', { handle: '@shake.guru', niche: 'Sport', repScore: 0.48, followerFactor: 1.6, bio: 'Every problem is a shake.', postKind: 'video', captions: ['link in bio fixes literally everything', 'abs are a mindset (and a shake) 💪', 'my secret? code GURU10 🙏', 'cardio is a SCAM. buy this instead'] }, 'dez'),

  // ── New in v0.7 (Character v0.6's cast). PLACEHOLDER accounts. ──
  P('hana', 'Hana', 'creator', { handle: '@hana.min', niche: 'Fashion', repScore: 0.1, followerFactor: 0.7, bio: 'Three colours, one wardrobe, zero clutter.', postKind: 'photo', captions: ['capsule wardrobe, week 12', 'beige is a personality', 'folded everything twice', 'quiet fit, loud coffee'] }),
  P('imani', 'Imani', 'creator', { handle: '@imani.elegance', niche: 'Fashion', repScore: 0.09, followerFactor: 1.6, bio: 'Tailoring is a love language.', postKind: 'photo', captions: ['gala prep, part one', 'the perfect hem exists', 'pearls on a Tuesday', 'gown fitting, deep breaths'] }),
  P('felix', 'Felix', 'creator', { handle: '@felix.found.it', niche: 'Fashion', repScore: 0.18, followerFactor: 0.5, bio: 'Everything I wear is older than me.', postKind: 'video', captions: ['1974 jacket, 2 dollars', 'thrift run, again', 'my record player outfit', 'vintage tag tour'] }),
  P('kofi', 'Kofi', 'creator', { handle: '@kofi.suits', niche: 'Fashion', repScore: 0.1, followerFactor: 2.0, bio: 'Suits, shoes, standards.', postKind: 'photo', captions: ['double-breasted Monday', 'shoe shine ASMR', 'how a lapel should sit', 'tie knots ranked'] }),
  P('min', 'Min', 'creator', { handle: '@min.layers', niche: 'Fashion', repScore: 0.2, followerFactor: 1.4, bio: 'Layers on layers on layers.', postKind: 'video', captions: ['five layers, one outfit', 'seoul street fits', 'oversized everything', 'fit check in the rain'] }),
  P('kiki', 'Kiki', 'creator', { handle: '@kiki.glitter', niche: 'Fashion', repScore: 0.38, followerFactor: 1.1, bio: 'Glitter is a neutral.', postKind: 'video', captions: ['y2k haul no regrets ✨', 'butterfly clips forever and ever', 'glitter got everywhere again. it\'s in my soul now', 'flip phone fit check 📱'] }),
  P('lux', 'Lux', 'creator', { handle: '@lux.lace', niche: 'Fashion', repScore: 0.6, followerFactor: 1.8, bio: 'Bows and studs. Fight me.', postKind: 'photo', captions: ['lace and leather', 'bows on boots', 'pretty and mean', 'coquette, but punk'] }),
  P('dae', 'Dae', 'creator', { handle: '@dae.edge', niche: 'Gaming', repScore: 0.36, followerFactor: 1.2, bio: 'Ranked grind, sharp fits.', postKind: 'stream', captions: ['ranked until sunrise', 'new keyboard who dis', 'clutched it, obviously', 'setup glow-up'] }),
  P('raven', 'Raven', 'creator', { handle: '@raven.rolls', niche: 'Gaming', repScore: 0.2, followerFactor: 0.7, bio: 'Cosy horror games and black candles.', postKind: 'stream', captions: ['spooky game, cosy chat', 'jumped so hard', 'candle count: 14', 'night stream energy'] }),
  P('ash', 'Ash', 'creator', { handle: '@ash.afk', niche: 'Gaming', repScore: 0.26, followerFactor: 0.3, bio: 'Small streamer, big feelings.', postKind: 'stream', captions: ['12 viewers and they are all legends fr', 'emo playlist + boss fight = peak', 'lost again. wrote a song about it', 'afk (crying)'] }),
  P('sam', 'Sam', 'creator', { handle: '@sam.says.hi', niche: 'Comedy', repScore: 0.15, followerFactor: 0.4, bio: 'Gentle bits about everyday nonsense.', postKind: 'video', captions: ['my plant has opinions', 'grocery store villain arc', 'trying to fold a fitted sheet', 'neighbour updates, part 9'] }),
  P('bea', 'Bea', 'creator', { handle: '@bea.giggles', niche: 'Comedy', repScore: 0.1, followerFactor: 0.6, bio: 'Preppy outside, chaos inside.', postKind: 'video', captions: ['tennis club gossip (fake)', 'my planner judged me', 'headband tier list', 'trying a cartwheel at 27'] }),
  P('ivy', 'Ivy', 'creator', { handle: '@ivy.after.dark', niche: 'Comedy', repScore: 0.4, followerFactor: 0.9, bio: 'Haunted cottage, dark jokes.', postKind: 'video', captions: ['my ghost roommate update', 'baking for the void', 'cottage but make it cursed', 'roasting my own garden'] }),
  P('cruz', 'Cruz', 'creator', { handle: '@cruz.control', niche: 'Comedy', repScore: 0.24, followerFactor: 1.5, bio: 'Sketches with my abuela as co-star.', postKind: 'video', captions: ['abuela reviews my fit', 'sketch: the group chat', 'when the aux cord betrays you', 'family dinner bits'] }),
  P('arjun', 'Arjun', 'creator', { handle: '@arjun.abroad', niche: 'Travel', repScore: 0.16, followerFactor: 0.9, bio: 'Carry-on only. Always.', postKind: 'video', captions: ['packed for 10 days in 1 bag', 'airport fit, gate 42', 'trying every bakery in town', 'train window views'] }),
  P('wren', 'Wren', 'creator', { handle: '@wren.wanders', niche: 'Travel', repScore: 0.06, followerFactor: 0.5, bio: 'Small towns, slow trains, big skies.', postKind: 'photo', captions: ['hike to the hidden lake', 'village market haul', 'map on the floor again', 'cabin morning'] }),
  P('sol', 'Sol', 'creator', { handle: '@sol.signal', niche: 'Travel', repScore: 0.22, followerFactor: 1.3, bio: 'Gadgets, airports, sunsets.', postKind: 'video', captions: ['travel tech I actually use', 'jet lag speedrun', 'sunset from seat 23A', 'the perfect day bag'] }),
  P('otto', 'Otto', 'creator', { handle: '@otto.postcards', niche: 'Travel', repScore: 0.08, followerFactor: 0.8, bio: 'One postcard from every town.', postKind: 'photo', captions: ['postcard 212', 'old hotel, new favourite', 'tram rides ranked', 'lost, happily'] }),
  P('noor', 'Noor', 'creator', { handle: '@noor.sketches', niche: 'Travel', repScore: 0.12, followerFactor: 0.6, bio: 'I draw the places I eat.', postKind: 'photo', captions: ['sketchbook: street food edition', 'drew the whole menu', 'market colours', 'tea in three cities'] }),
  P('marcus', 'Marcus', 'creator', { handle: '@marcus.moves', niche: 'Sport', repScore: 0.18, followerFactor: 2.4, bio: 'Hoops, sprints, early alarms.', postKind: 'video', captions: ['5am court session', 'sprint splits, week 6', 'recovery day (lies)', 'one-on-one, who is next'] }),
  P('tori', 'Tori', 'creator', { handle: '@tori.trains', niche: 'Sport', repScore: 0.08, followerFactor: 1.0, bio: 'Track, braids and big encouragement.', postKind: 'video', captions: ['track day!', 'braids that survive sprints', 'you can do one more', 'stretch with me'] }),
];

export function findPerson(id: string): Person | undefined {
  return PEOPLE.find((p) => p.id === id);
}

/**
 * The player's rival: Sasha for every player (lead, Dec 17; replaces S-D5's rival by body).
 * Simon is kept for the rivals planned per tier (not built yet). The body is still passed
 * so a later rule can use it.
 */
export function rivalIdFor(_body?: string): string {
  return 'sasha';
}

/** The player's Best Friend: Brian for every player (lead, Dec 17). Beth is kept, unused for now. */
export function bestFriendIdFor(_body?: string): string {
  return 'brian';
}

const drawnLooks = new Map<string, ReturnType<typeof rigCharacter> & { dressed: boolean }>();
/** A person as the drawing code takes them: their v0.6 look in Neon terms (M12-4), and what they wear. */
export function personCharacter(p: Person): ReturnType<typeof rigCharacter> & { dressed: boolean } {
  let hit = drawnLooks.get(p.id);
  if (!hit) { hit = { ...rigCharacter(lookFromV06(p.look), p.look.wardrobe), dressed: true }; drawnLooks.set(p.id, hit); }
  return hit;
}

/** A person's body type (Feminine, Masculine or Neutral), from their converted look: shown on their profile. */
export function personBody(id: string): BodyId | undefined {
  const p = findPerson(id);
  return p ? personCharacter(p).look.body : undefined;
}

/** A person's pronouns, for text that names the rival or the Best Friend. */
export function pronounsFor(p: Person): { she: string; her: string; hers: string } {
  return p.look.body === 'male' ? { she: 'he', her: 'him', hers: 'his' } : { she: 'she', her: 'her', hers: 'her' };
}

// ── The story cast (M13): people in the story who have no Flaunt account yet ──

/** Someone the story draws (a Neon look and what they wear) but who is not in the network. */
export type StoryPerson = { id: string; name: string; handle: string; look: CharacterLook; wear: string[] };

/**
 * Royale (M13 cold open): an Icon, about 30 million followers. A look, a name and a handle (for the
 * story's post on day 1, data/feed.ts STORY_FEED); the account, more posts and pronouns come with Chapter 2. Glamorous, a little too much (decision 4).
 * PLACEHOLDER: the lead approves the look from a picture.
 */
export const ROYALE: StoryPerson = {
  id: 'royale', name: 'Royale', handle: '@royale',
  look: {
    body: 'neutral', build: 'slim', skin: 'tone7',
    face: { shape: 'heart', eyes: 'cat', iris: 'amber', brows: 'sharp', nose: 'button', lips: 'full', lipColor: 'red', beard: 'none', marks: ['stars'], liner: 'wing', shadow: 'rose' },
    hair: { id: 'big_curls', color: 'platinum', color2: 'pink', fx: 'tips' },
  },
  wear: ['k-dress-sequin-mini', 'k-jacket-fur-white', 'k-heels-pump-burgundy', 'van-statement-sunglasses', 'k-necklace-pearls', 'k-watch-gold-bracelet'],
};

export const STORY_CAST: StoryPerson[] = [ROYALE];
