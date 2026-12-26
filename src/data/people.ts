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

/** The rival's captions in each niche: competitive, and always first. */
const RIVAL_NICHE_CAPTIONS: Record<string, string[]> = {
  Comedy: ['i wrote this joke myself, just so you know', 'i did this joke first', 'new sketch, and this one\'s all mine', 'everyone\'s doing my jokes this week'],
  Gaming: ['stream recap: i won most of them', 'chat said i couldn\'t do it. i did', 'i was using that strategy months ago', 'lost one game, not talking about it'],
  Travel: ['i was here before it got popular', 'worth the trip? only if you go early like me', 'took me an hour to get this view with nobody in it', 'my honest review of this place'],
  Sport: ['my morning workout, try to keep up', 'i was doing this workout before it was a trend', 'new personal best today', 'rest day, but i still look good'],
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
  P('sasha', 'Sasha', 'rival', { handle: '@sasha.slays', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: 'I post it first. Everyone else copies me.', postKind: 'photo', captions: ['new outfit today, and yes, i styled it myself', 'i wore this last month, just so everyone knows', 'took 200 photos to get this one', 'if you\'ve seen this look somewhere else, i did it first'], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'sasha', 'female'),
  P('simon', 'Simon', 'rival', { handle: '@simon.says.so', niche: 'Fashion', repScore: 0.42, followerFactor: 1.5, bio: 'First to every trend, and happy to remind you.', postKind: 'photo', captions: ['new outfit today, styled it myself', 'i wore this last month, just so everyone knows', 'took me an hour to get this photo', 'if you\'ve seen this look somewhere else, i did it first'], nicheCaptions: RIVAL_NICHE_CAPTIONS }, 'simon', 'male'),

  // ── The Best Friend (one, by the player's body; S-D5). Small, posts snacks and pets. ──
  P('beth', 'Beth', 'bestFriend', { handle: '@beth.bakes.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: 'I bake, I love my cat, and I\'m proud of my best friend.', postKind: 'photo', captions: ['made 40 cookies and ate far too many', 'my cat refuses to use her new bed', 'so proud of my best friend this week', 'rainy day, so i made soup'] }, 'beth', 'female'),
  P('brian', 'Brian', 'bestFriend', { handle: '@brian.eats.stuff', niche: 'Snacks & pets', repScore: 0.05, followerFactor: 0, fixedFollowers: 312, bio: 'I work at a bakery. Snacks, my dog and my best friend.', postKind: 'photo', captions: ['made 40 cookies and ate far too many', 'my dog refuses to use his new bed. he likes the floor', 'so proud of my best friend this week 🥹', 'rainy day, so i made soup'] }, 'brian', 'male'),

  // ── The creators v0.6 already had (unchanged; the first six post in rotation) ──
  P('lena', 'Lena', 'creator', { handle: '@lena.lifts', niche: 'Sport', repScore: 0.08, followerFactor: 1.1, bio: 'Morning workouts you can do at home.', postKind: 'video', inRotation: true, captions: ['10-minute stretch for anyone who sits at a desk', 'leg day. stairs are going to hurt tomorrow', 'trying a new protein shake so you don\'t have to', '6am run done. i nearly stayed in bed'] }),
  P('rio', 'Rio', 'creator', { handle: '@rio.creates', niche: 'Comedy', repScore: 0.22, followerFactor: 0.8, bio: 'I paint murals and film funny videos about it.', postKind: 'video', inRotation: true, captions: ['painted my landlord on a wall. he found it', 'rating the pigeons in my park out of 10', 'this sketch took 9 hours, please laugh', 'showing my cat my new painting'] }),
  P('priya', 'Priya', 'creator', { handle: '@priya.paints', niche: 'Fashion', repScore: 0.08, followerFactor: 0.6, bio: 'I paint denim by hand. One piece at a time.', postKind: 'photo', inRotation: true, captions: ['today\'s painted tees are drying', 'hand-painted denim, round two', 'this jacket took me a whole week', 'there is paint on everything i own'] }),
  P('june', 'June', 'creator', { handle: '@june.blooms', niche: 'Fashion', repScore: 0.2, followerFactor: 1.0, bio: 'Flowers, linen dresses and slow weekends.', postKind: 'photo', inRotation: true, captions: ['dressed for a picnic today', 'linen again, it\'s just so comfortable', 'found the prettiest meadow this morning', 'brought flowers home again'] }),
  P('nova', 'Nova', 'creator', { handle: '@nova.void', niche: 'Gaming', repScore: 0.4, followerFactor: 2.4, bio: 'Full-time streamer with a lot of opinions.', postKind: 'stream', inRotation: true, captions: ['stream recap: 9 hours, 0 wins', 'i have an opinion about this game and you won\'t like it', 'new setup tour, everything lights up', 'chat was so mean to me today'] }),
  P('theo', 'Theo', 'creator', { handle: '@theo.drip', niche: 'Fashion', repScore: 0.2, followerFactor: 0.9, bio: 'Streetwear and far too many sneakers.', postKind: 'video', inRotation: true, captions: ['rating every pair of sneakers i own', 'outfit check, streetwear edition', 'everything i found at the thrift shop today', 'how i lace my sneakers'] }),

  // ── The old niche rivals, now ordinary creators (S-D5); handles kept ──
  P('joke-thief', 'Jax', 'creator', { handle: '@stolen.bits', niche: 'Comedy', repScore: 0.45, followerFactor: 1.3, bio: 'Comedy videos. Some of the jokes are even mine.', postKind: 'video', captions: ['new joke, i definitely wrote this one', 'before you say it, i did this joke first', 'new sketch, you may have heard this one', 'if you recognise this joke, no you don\'t'] }, 'jax'),
  P('rage-streamer', 'Zed', 'creator', { handle: '@rage.quit.rex', niche: 'Gaming', repScore: 0.6, followerFactor: 1.4, bio: 'I play hard games and lose my temper every night.', postKind: 'stream', captions: ['broke another controller. not my fault', '11 hours live and i still didn\'t beat the boss', 'chat says i\'m bad at this. chat is WRONG', 'I\'M NOT ANGRY, I JUST TYPE LIKE THIS'] }, 'zed'),
  P('harsh-critic', 'Hugo', 'creator', { handle: '@zero.stars.ever', niche: 'Travel', repScore: 0.42, followerFactor: 1.2, bio: 'Honest travel and food reviews. I rarely give five stars.', postKind: 'video', captions: ['one star. the table was sticky', 'this city is overrated and here\'s why', 'i ate here so you don\'t have to', 'is this tourist spot worth it? no'] }, 'hugo'),
  P('supplement-guru', 'Dez', 'creator', { handle: '@shake.guru', niche: 'Sport', repScore: 0.48, followerFactor: 1.6, bio: 'Fitness tips and the shakes I sell.', postKind: 'video', captions: ['the shake i drink every morning, link in bio', 'how i got abs, and the shake that helped 💪', 'use code GURU10 for my shakes', 'stop doing cardio and try this instead'] }, 'dez'),

  // ── New in v0.7 (Character v0.6's cast). PLACEHOLDER accounts. ──
  P('hana', 'Hana', 'creator', { handle: '@hana.min', niche: 'Fashion', repScore: 0.1, followerFactor: 0.7, bio: 'A small wardrobe, three colours, no clutter.', postKind: 'photo', captions: ['12 weeks with the same 20 pieces', 'wearing beige again, no regrets', 'folded my whole wardrobe today', 'simple outfit, strong coffee'] }),
  P('imani', 'Imani', 'creator', { handle: '@imani.elegance', niche: 'Fashion', repScore: 0.09, followerFactor: 1.6, bio: 'Tailoring, gowns and getting the fit right.', postKind: 'photo', captions: ['getting ready for the gala, part one', 'finally found the perfect hem length', 'wearing pearls on a normal tuesday', 'gown fitting today and i\'m nervous'] }),
  P('felix', 'Felix', 'creator', { handle: '@felix.found.it', niche: 'Fashion', repScore: 0.18, followerFactor: 0.5, bio: 'Vintage clothes, all older than me.', postKind: 'video', captions: ['1974 jacket, found for 2 dollars', 'what i found at the thrift shop today', 'an outfit to match my record player', 'how to date vintage clothes by the label'] }),
  P('kofi', 'Kofi', 'creator', { handle: '@kofi.suits', niche: 'Fashion', repScore: 0.1, followerFactor: 2.0, bio: 'Suits, shoes and how to wear them well.', postKind: 'photo', captions: ['double-breasted suit for monday', 'how i polish my shoes', 'how a lapel should sit', 'my favourite tie knots, ranked'] }),
  P('min', 'Min', 'creator', { handle: '@min.layers', niche: 'Fashion', repScore: 0.2, followerFactor: 1.4, bio: 'Outfits with a lot of layers.', postKind: 'video', captions: ['five layers, one outfit', 'street style in seoul', 'everything i\'m wearing is oversized', 'outfit check in the rain'] }),
  P('kiki', 'Kiki', 'creator', { handle: '@kiki.glitter', niche: 'Fashion', repScore: 0.38, followerFactor: 1.1, bio: 'Y2K outfits and a lot of glitter.', postKind: 'video', captions: ['everything from my y2k haul ✨', 'butterfly clips are back and i\'m so happy', 'i found glitter in my bed again', 'outfit check on my old flip phone 📱'] }),
  P('lux', 'Lux', 'creator', { handle: '@lux.lace', niche: 'Fashion', repScore: 0.6, followerFactor: 1.8, bio: 'Lace, leather and a lot of bows.', postKind: 'photo', captions: ['lace and leather today', 'put bows on my boots', 'pretty outfit, bad mood', 'coquette, but make it punk'] }),
  P('dae', 'Dae', 'creator', { handle: '@dae.edge', niche: 'Gaming', repScore: 0.36, followerFactor: 1.2, bio: 'Ranked games and good outfits, live most nights.', postKind: 'stream', captions: ['playing ranked until sunrise', 'new keyboard, sounds amazing', 'won that round with one second left', 'my setup, before and after'] }),
  P('raven', 'Raven', 'creator', { handle: '@raven.rolls', niche: 'Gaming', repScore: 0.2, followerFactor: 0.7, bio: 'Horror games with the lights off. Come and say hi.', postKind: 'stream', captions: ['scary game, cosy chat', 'that jump scare got me so badly', 'lit all my candles for tonight\'s stream', 'who\'s still awake with me?'] }),
  P('ash', 'Ash', 'creator', { handle: '@ash.afk', niche: 'Gaming', repScore: 0.26, followerFactor: 0.3, bio: 'Small streamer. Thank you for being here.', postKind: 'stream', captions: ['12 people watched tonight, thank you all', 'sad playlist and a boss fight tonight', 'lost again, but i nearly had it', 'taking a short break, back soon'] }),
  P('sam', 'Sam', 'creator', { handle: '@sam.says.hi', niche: 'Comedy', repScore: 0.15, followerFactor: 0.4, bio: 'Gentle comedy about everyday life.', postKind: 'video', captions: ['i think my plant is unhappy with me', 'me at the supermarket when i forgot my list', 'trying to fold a fitted sheet', 'my neighbour is at it again, part 9'] }),
  P('bea', 'Bea', 'creator', { handle: '@bea.giggles', niche: 'Comedy', repScore: 0.1, followerFactor: 0.6, bio: 'I look organised. I am not.', postKind: 'video', captions: ['fake gossip from the tennis club', 'i bought a planner and never opened it', 'ranking all my headbands', 'trying a cartwheel at 27'] }),
  P('ivy', 'Ivy', 'creator', { handle: '@ivy.after.dark', niche: 'Comedy', repScore: 0.4, followerFactor: 0.9, bio: 'Dark jokes from an old cottage.', postKind: 'video', captions: ['i think my cottage is haunted, an update', 'baking at midnight again', 'my cottage, but as a horror film', 'making fun of my own garden'] }),
  P('cruz', 'Cruz', 'creator', { handle: '@cruz.control', niche: 'Comedy', repScore: 0.24, followerFactor: 1.5, bio: 'Sketches with my abuela.', postKind: 'video', captions: ['abuela reviews my outfit', 'sketch: the family group chat', 'when your friend picks the music in the car', 'every family dinner ever'] }),
  P('arjun', 'Arjun', 'creator', { handle: '@arjun.abroad', niche: 'Travel', repScore: 0.16, followerFactor: 0.9, bio: 'Travelling the world with one small bag.', postKind: 'video', captions: ['packed for 10 days in one bag', 'airport outfit, gate 42', 'trying every bakery in town', 'the view from my train window'] }),
  P('wren', 'Wren', 'creator', { handle: '@wren.wanders', niche: 'Travel', repScore: 0.06, followerFactor: 0.5, bio: 'Small towns, slow trains and long hikes.', postKind: 'photo', captions: ['hiked to a hidden lake today', 'everything i bought at the village market', 'planning the next trip', 'morning at the cabin'] }),
  P('sol', 'Sol', 'creator', { handle: '@sol.signal', niche: 'Travel', repScore: 0.22, followerFactor: 1.3, bio: 'Travel gadgets that are worth the money.', postKind: 'video', captions: ['travel tech i actually use', 'how i get over jet lag', 'sunset from seat 23A', 'what\'s in my travel bag'] }),
  P('otto', 'Otto', 'creator', { handle: '@otto.postcards', niche: 'Travel', repScore: 0.08, followerFactor: 0.8, bio: 'I send a postcard from every town I visit.', postKind: 'photo', captions: ['postcard number 212', 'found a lovely old hotel', 'my favourite tram rides, ranked', 'got lost today and enjoyed it'] }),
  P('noor', 'Noor', 'creator', { handle: '@noor.sketches', niche: 'Travel', repScore: 0.12, followerFactor: 0.6, bio: 'I draw the places I eat.', postKind: 'photo', captions: ['street food pages from my sketchbook', 'i drew the whole menu', 'colours from today\'s market', 'tea in three cities'] }),
  P('marcus', 'Marcus', 'creator', { handle: '@marcus.moves', niche: 'Sport', repScore: 0.18, followerFactor: 2.4, bio: 'Basketball, sprints and early mornings.', postKind: 'video', captions: ['on the court at 5am', 'sprint times, week 6', 'rest day. i still went for a run', 'who wants to play one-on-one?'] }),
  P('tori', 'Tori', 'creator', { handle: '@tori.trains', niche: 'Sport', repScore: 0.08, followerFactor: 1.0, bio: 'Track runner. You can do more than you think.', postKind: 'video', captions: ['track day!', 'braids that stay in when you sprint', 'you can do one more', 'stretch with me'] }),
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
