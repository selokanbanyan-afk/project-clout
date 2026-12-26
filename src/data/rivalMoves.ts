// ─────────────────────────────────────────────────────────────
// SASHA'S NEXT MOVE (v0.9, ADR-089): about twice a week the rival says
// where the next post will be. The player can get there first, join in, or
// ignore it, and the rival remembers.
//
//   RIVAL_PLACES  where; none that add Heat, so being first costs nothing else
//   TEASE         the post the morning before, by how the last one went
//   POSTED        the rival's own post afterwards
//   MEET          joining in: a meeting like those in data/outings.ts
// {place} is the place's name. Words follow docs/WRITING_GUIDE.md. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import type { LocationId } from './locations';
import type { OutingDef } from './outings';

export type RivalOutcome = 'beat' | 'join' | 'ignored';

export const RIVAL_PLACES: LocationId[] = ['museum', 'beach', 'cafe', 'boutique', 'waterfront', 'hotel-lobby', 'cinema', 'florist'];

export const TEASE: Record<RivalOutcome | 'first', string[]> = {
  first: ['i\'m posting from the {place} tomorrow. please don\'t copy me.'],
  beat: ['the {place} tomorrow, and i\'m going earlier this time. you know who you are.', 'i\'ll be at the {place} tomorrow, before certain people get there first again'],
  join: ['i\'m at the {place} tomorrow. last time was fun, so come along if you like.', 'shooting at the {place} tomorrow. you can join me again, i suppose'],
  ignored: ['i\'ll be at the {place} tomorrow. hardly anyone noticed last time, so don\'t miss it.', 'tomorrow i\'m posting from the {place}. i\'ve planned it all week'],
};

export const POSTED: Record<RivalOutcome, string[]> = {
  beat: ['at the {place}. someone got here before me, but it was my idea.', 'the {place}, the way i planned it. i did say i was coming here'],
  join: ['at the {place} with {player}. we actually had a nice time'],
  ignored: ['at the {place}, just like i said', 'the {place} was beautiful today. you should have come'],
};

/** What the player reads on the result once it is settled. */
export const RIVAL_NEWS: Record<RivalOutcome, string> = {
  beat: 'You posted there first, so {rival} looks like the copycat',
  join: '{rival} mentioned you in a post',
  ignored: '{rival} posted without you',
};

export const MEET: Pick<OutingDef, 'see' | 'say' | 'them' | 'choices'> = {
  see: 'Taking photos, as announced', them: ['hips', 'smug'], say: 'You came. I did say I\'d be here. Are you going to help, or just watch?',
  choices: [
    { label: 'Take photos of Sasha', reply: 'These are actually good. Fine, you can be in one with me.', me: ['phone', 'happy'], then: ['model_stand', 'delighted'], bond: 'up', react: 'cheer' },
    { label: 'Jump into the photo', reply: 'You ruined my shot! And people like it more than the one without you?!', me: ['double_peace', 'tongue_out'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ],
};
