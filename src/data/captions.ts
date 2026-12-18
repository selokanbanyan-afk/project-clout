// ─────────────────────────────────────────────────────────────
// CAPTIONS BY PLACE AND TONE (v0.8, M13-3; replaces decision B12's one
// fixed caption per place). Picking a place gives a pool of three
// captions, one for each caption tone, and each fits that place: a
// spicy beach post doesn't read like a spicy one at home.
//
// [wholesome, neutral, spicy]. Neutral is the older fixed caption.
// Gifted, brand-deal, collab and unboxing posts keep their own lines
// (game/commands.ts). SAFE TO EXPERIMENT: rewrite any line freely.
// ─────────────────────────────────────────────────────────────

import type { ToneId } from './actions';
import type { LocationId } from './locations';

export const CAPTIONS: Record<LocationId, [string, string, string]> = {
  home: ['slow morning. no notes ☕', 'cozy day in ✨', 'stayed in. ur welcome 😏'],
  park: ['fresh air + my favourite people 🌿', 'touching grass as requested 🌿', 'the grass is greener where i’m standing'],
  thrift: ['someone’s old is my new fave 💛', 'thrifted the whole fit', '$12 and still dressed better than u'],
  street: ['this city fr 🏙️', 'city mode: on 🏙️', 'stopped traffic. literally 🚦'],
  landmark: ['pinch me i’m actually here 🥹', 'had to get the shot 📸', 'they built it as my backdrop tbh'],
  'city-park': ['golden hour + gratitude ☀️', 'golden hour stroll', 'golden hour. golden me.'],
  'public-park': ['picnic w the besties 🧺', 'park day 🌳', 'benches were made for posing'],
  garden: ['watering the flowers and myself 🌸', 'garden era 🌸', 'the roses are jealous. as they should be 🌹'],
  beach: ['sandy toes, happy soul 🐚', 'salt in my hair 🌊', 'sun’s out, standards up 👙'],
  waterfront: ['quiet evening by the water 🌅', 'views for days', 'the view is me. the water is background'],
  camping: ['marshmallows and stars ⛺', 'off grid (for one night) ⛺', 'roughing it. flawlessly'],
  stores: ['just looking (for gifts for u) 🛍️', 'window shopping 🛍️', 'the windows were looking at ME'],
  'cafe-terrace': ['sun + a good book ☕', 'coffee outside ☕', 'iced coffee, icier attitude 🧊'],
  'night-market': ['eating everything w my besties 🏮', 'snack crawl 🏮', 'spicy food, spicier fit 🌶️'],
  'mystery-van': ['fingers crossed for u all 🤞', 'what’s in the box 👀', 'the van chose me tbh'],
  rooftop: ['grateful for this view 🌇', 'above it all 🌇', 'above it all. above u too 🌇'],
  'shopping-mall': ['got my mum something nice 💐', 'mall rat forever', 'every mirror in this mall agrees'],
  'convenience-store': ['snacks for the team 🍫', 'midnight snack run', '3am and still the main character'],
  cafe: ['latte w a friend = best kind of day ☕', 'latte art > me', 'barista wrote their number on it. sorry ☕'],
  restaurant: ['family dinner, full hearts 🍝', 'dinner is served 🍝', 'dressed better than the menu'],
  library: ['quiet afternoon, new fave book 📚', 'shh, studying 📚', 'checked out. the book and mentally'],
  museum: ['art makes me so happy 🖼️', 'museum fit 🖼️', 'they should hang me next 🖼️'],
  gym: ['proud of today ngl 💪', 'leg day (sadly)', 'came for the gains, stayed for the mirrors'],
  office: ['love my team fr 💼', 'corporate baddie', 'out-of-office energy, in-office fit'],
  'real-estate-office': ['one day, a home for my family 🏡', 'manifesting the penthouse', 'tell the penthouse i’m coming'],
  'hotel-lobby': ['little treat for working hard ✨', 'checked in ✨', 'room service? i am the service'],
  cinema: ['movie night w the crew 🍿', 'no spoilers pls 🍿', 'the real show was in row F 🍿'],
  'furniture-store': ['dreaming up a cozy home 🛋️', 'picking my dream couch 🛋️', 'testing every bed in the store 🛏️'],
  boutique: ['supporting small shops today 👗', 'try-on haul 👗', 'the fitting room has never seen this much heat 🔥'],
  'electronics-store': ['saving up for this one 🎧', 'new gear who dis', 'upgraded my setup. and my standards'],
  bakery: ['fresh bread for the neighbours 🥐', 'carbs are self care 🥐', 'fresh out the oven. the bread too 🥐'],
  florist: ['flowers for my grandma 💐', 'bought myself flowers 💐', 'nobody sends me flowers so i bought the shop'],
  'pizza-place': ['pizza night w the fam 🍕', 'one slice, two slice 🍕', 'no thoughts just pizza 🍕'],
};

const TONE_INDEX: Record<ToneId, number> = { wholesome: 0, neutral: 1, spicy: 2 };

/** The caption a post at this place gets in this tone. */
export function captionFor(location: LocationId, tone: ToneId): string {
  return (CAPTIONS[location] ?? CAPTIONS.home)[TONE_INDEX[tone]];
}
