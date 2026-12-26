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
  home: ['slow morning at home ☕', 'cosy day in ✨', 'stayed in and still look this good 😏'],
  park: ['fresh air makes everything better 🌿', 'a walk in the park 🌿', 'best view in the park? you’re looking at it'],
  thrift: ['gave some old clothes a new home 💛', 'thrift shop day', 'dressed better than you for $12'],
  street: ['love walking around this city 🏙️', 'out in the city 🏙️', 'yes, everyone was staring 🚦'],
  landmark: ['can’t believe i’m really here 🥹', 'had to get the photo 📸', 'the landmark is nice too i guess'],
  'city-park': ['so grateful for days like this ☀️', 'sunny day in the city park', 'the sun came out just for me'],
  'public-park': ['best kind of afternoon 🧺', 'park day 🌳', 'took over the whole park for this photo'],
  garden: ['so many flowers today 🌸', 'a day in the garden 🌸', 'prettier than the roses, sorry 🌹'],
  beach: ['sandy toes and a happy heart 🐚', 'beach day 🌊', 'this beach has never looked better 👙'],
  waterfront: ['quiet evening by the water 🌅', 'down by the water', 'nobody is looking at the water in this one'],
  camping: ['one night under the stars ⛺', 'camping trip ⛺', 'no shower for two days and still cute'],
  stores: ['looking for a gift for my best friend 🛍️', 'window shopping 🛍️', 'i’ll take one of everything'],
  'cafe-terrace': ['coffee in the sun ☕', 'coffee outside ☕', 'coffee first. then i’ll read your comments 🧊'],
  'night-market': ['trying everything with my friends 🏮', 'night market snacks 🏮', 'the hottest thing at this market 🌶️'],
  'mystery-van': ['hope you get a good one too 🤞', 'what’s in the box? 👀', 'if it’s good i’m keeping it, don’t ask'],
  rooftop: ['so grateful for this view 🌇', 'up on the roof 🌇', 'looking down on my haters from here 🌇'],
  'shopping-mall': ['found something nice for my mum 💐', 'mall day', 'caught myself in every mirror. no regrets'],
  'convenience-store': ['snacks for everyone at home 🍫', 'quick snack run', 'even my snack run looks better than yours'],
  cafe: ['coffee and a good chat ☕', 'coffee break ☕', 'too good looking for this queue ☕'],
  restaurant: ['good food with people i love 🍝', 'dinner is served 🍝', 'i’m the best looking thing on this table'],
  library: ['quiet afternoon with a good book 📚', 'study day 📚', 'you should try reading sometime 📚'],
  museum: ['so much beautiful art here 🖼️', 'day at the gallery 🖼️', 'they should hang me on the wall next 🖼️'],
  gym: ['proud of myself for showing up today 💪', 'gym day', 'while you were in bed'],
  office: ['grateful for this team 💼', 'office day', 'the best dressed person in this meeting'],
  'real-estate-office': ['one day i’ll buy my mum a house 🏡', 'looking at apartments', 'i want the penthouse and i’ll get it'],
  'hotel-lobby': ['a small treat after a long week ✨', 'checked in ✨', 'the lobby looks better with me in it'],
  cinema: ['movie night with friends 🍿', 'movie night, no spoilers please 🍿', 'if you talk during the film we’re not friends 🍿'],
  'furniture-store': ['dreaming of a cosy home 🛋️', 'looking for a new sofa 🛋️', 'lying on every bed in this store 🛏️'],
  boutique: ['supporting a small shop today 👗', 'trying things on 👗', 'this fitting room has never seen better 🔥'],
  'electronics-store': ['saving up for this one 🎧', 'looking at new gear', 'my setup is about to be better than yours'],
  bakery: ['fresh bread for my neighbours 🥐', 'bakery stop 🥐', 'i’m not sharing any of this 🥐'],
  florist: ['flowers for my grandma 💐', 'bought myself flowers 💐', 'buy your own flowers, i did'],
  'pizza-place': ['pizza night with my favourite people 🍕', 'pizza night 🍕', 'pineapple on pizza is good. argue with me 🍕'],
};

const TONE_INDEX: Record<ToneId, number> = { wholesome: 0, neutral: 1, spicy: 2 };

/** The caption a post at this place gets in this tone. */
export function captionFor(location: LocationId, tone: ToneId): string {
  return (CAPTIONS[location] ?? CAPTIONS.home)[TONE_INDEX[tone]];
}
