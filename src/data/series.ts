// ─────────────────────────────────────────────────────────────
// SERIES (v0.9, ADR-089): "to be continued". A post can start a story in
// three parts. Parts 1 and 2 end on one of two cliffhangers the player
// picks, and the pick decides what the next part needs. There is no
// deadline: waiting only cools the audience (config/outingConfig.ts).
//
//   title     the story; every part's caption starts with it
//   opening   part 1's caption
//   turns     what part 1 and part 2 can end on: two each
//     cliff   the button: what just happened
//     next    the next part's caption
//     need    what the next part needs: a place, a time of day, a vibe
//             (caption tone), or a friend who is in the picture
//             ('rival' is the player's own rival; {rival} in the text too)
//   ends      the last line, by the second pick
// PLACEHOLDER text; SAFE TO EDIT. Places: data/locations.ts, none that need a favour.
// ─────────────────────────────────────────────────────────────

import type { DaySlot } from '../config/gameConfig';
import type { ToneId } from './actions';
import type { LocationId } from './locations';

export type SeriesNeed = { place?: LocationId; slot?: DaySlot; tone?: ToneId; friend?: string };
export type SeriesTurn = { cliff: string; next: string; need: SeriesNeed };
export type SeriesDef = { id: string; title: string; scene: LocationId; opening: string; turns: [[SeriesTurn, SeriesTurn], [SeriesTurn, SeriesTurn]]; ends: [string, string] };

export const SERIES_LIST: SeriesDef[] = [
  { id: 'smile', title: 'Teaching Hugo to smile', scene: 'cafe', opening: 'He has not smiled since 2019. I have a plan and a sandwich.', turns: [
    [
      { cliff: 'The lip moved', next: 'It moved again. At the sea.', need: { place: 'beach' } },
      { cliff: 'He asked what a smile is', next: 'So I took him to look at some.', need: { place: 'museum' } },
    ],
    [
      { cliff: 'He laughed. Then denied it', next: 'I need him to do it on camera.', need: { friend: 'harsh-critic' } },
      { cliff: 'He smiled at a dog', next: 'We went back for the dog.', need: { place: 'park' } },
    ],
  ], ends: ['Hugo smiled. The internet asked for proof. We have proof.', 'It was the dog. It was always the dog.'] },
  { id: 'toaster', title: 'My toaster is haunted', scene: 'home', opening: 'It toasted a face. It is not my face.', turns: [
    [
      { cliff: 'It turned itself on', next: 'I waited up for it.', need: { slot: 'Night' } },
      { cliff: 'It wrote "library"', next: 'So I did what the toast said.', need: { place: 'library' } },
    ],
    [
      { cliff: 'The toast said "SELL ME"', next: 'We tried to find it a new home.', need: { place: 'electronics-store' } },
      { cliff: 'The toast said "SORRY"', next: 'I wrote it a kind letter.', need: { tone: 'wholesome' } },
    ],
  ], ends: ['The shop gave it back. It had already unnerved the kettles.', 'We are friends now. It does the edges the way I like.'] },
  { id: 'pigeon', title: 'This pigeon is following me', scene: 'street', opening: 'Three streets. Same pigeon. It has a limp and a grudge.', turns: [
    [
      { cliff: 'It has a friend', next: 'I tried to lose them by the water.', need: { place: 'waterfront' } },
      { cliff: 'It knows my door', next: 'So I left the house first.', need: { slot: 'Morning' } },
    ],
    [
      { cliff: 'It dropped a key', next: 'The key fits a locker. In here.', need: { place: 'gym' } },
      { cliff: 'It dropped a love letter', next: 'It is not addressed to me.', need: { place: 'florist' } },
    ],
  ], ends: ['The locker was full of bread. We have all learned something.', 'It is a boy. No: it is two girls and a very long story. They are happy.'] },
  { id: 'coat', title: 'Whose coat is this', scene: 'thrift', opening: 'Four dollars. There was a note in the pocket: "MEET ME WHERE WE SAID".', turns: [
    [
      { cliff: 'There is a cinema ticket', next: 'I sat in the seat on the ticket.', need: { place: 'cinema' } },
      { cliff: 'It smells of pizza', next: 'I followed the smell. For journalism.', need: { place: 'pizza-place' } },
    ],
    [
      { cliff: 'Somebody waved at the coat', next: 'I waved back. We need to talk about it.', need: { place: 'hotel-lobby' } },
      { cliff: 'Somebody RAN from the coat', next: 'I went where people run to.', need: { slot: 'Evening' } },
    ],
  ], ends: ['It belonged to a retired magician. The other pocket still works.', 'They thought I was their ex. I kept the coat. I kept the ex too, as a pen pal.'] },
  { id: 'nice', title: 'Being nice to {rival} for a week', scene: 'boutique', opening: 'Day one. I said "nice shoes". Security was called.', turns: [
    [
      { cliff: '{rival} said "thanks"', next: 'I need to sit down. Somewhere with cake.', need: { place: 'bakery' } },
      { cliff: '{rival} blocked me. Then unblocked me', next: 'I replied like an adult. Sort of.', need: { tone: 'spicy' } },
    ],
    [
      { cliff: 'A gift arrived. It ticks', next: 'I opened it outside, to be safe.', need: { place: 'city-park' } },
      { cliff: '{rival} wants to be in part 3', next: 'Ground rules were agreed.', need: { friend: 'rival' } },
    ],
  ], ends: ['It was a clock. A nice clock. I do not know what is happening any more.', 'We shook hands. There is a photo. We are both leaning away.'] },
];

export function findSeries(id?: string): SeriesDef | undefined {
  return SERIES_LIST.find((s) => s.id === id);
}
