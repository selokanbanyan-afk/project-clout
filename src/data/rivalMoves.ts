// ─────────────────────────────────────────────────────────────
// SASHA'S NEXT MOVE (v0.9, ADR-089): about twice a week the rival says
// where the next post will be. The player can get there first, join in, or
// ignore it, and the rival remembers.
//
//   RIVAL_PLACES  where; none that add Heat, so being first costs nothing else
//   TEASE         the post the morning before, by how the last one went
//   POSTED        the rival's own post afterwards
//   MEET          joining in: a meeting like those in data/outings.ts
// {place} is the place's name. PLACEHOLDER text; SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import type { LocationId } from './locations';
import type { OutingDef } from './outings';

export type RivalOutcome = 'beat' | 'join' | 'ignored';

export const RIVAL_PLACES: LocationId[] = ['museum', 'beach', 'cafe', 'boutique', 'waterfront', 'hotel-lobby', 'cinema', 'florist'];

export const TEASE: Record<RivalOutcome | 'first', string[]> = {
  first: ['{place}. tomorrow. don\'t copy me.'],
  beat: ['{place}. tomorrow. EARLY this time. you know who you are.', 'new plan: {place}, tomorrow, before certain people wake up'],
  join: ['{place}. tomorrow. bring the good side of your face.', '{place} tomorrow. some of you may stand near me'],
  ignored: ['{place}. tomorrow. since NOBODY noticed last time.', 'tomorrow: {place}. this is the big one. please look'],
};

export const POSTED: Record<RivalOutcome, string[]> = {
  beat: ['{place}. MY idea. check the dates. actually don\'t', '{place}, but done properly'],
  join: ['{place} with {player}. we are NOT friends. nice light though'],
  ignored: ['{place}. as promised. to absolutely everyone', '{place}. you had one day to stop me'],
};

/** What the player reads on the result once it is settled. */
export const RIVAL_NEWS: Record<RivalOutcome, string> = {
  beat: '{rival} looks like the copy now',
  join: '{rival} mentioned you',
  ignored: '{rival} went without you',
};

export const MEET: Pick<OutingDef, 'see' | 'say' | 'them' | 'choices'> = {
  see: 'As announced', them: ['hips', 'smug'], say: 'You came. Obviously you came. Stand there. No. There. Do not touch the light.',
  choices: [
    { label: 'Hold the camera', reply: 'Hm. You got my angle. You are allowed to be in ONE.', me: ['phone', 'happy'], then: ['model_stand', 'delighted'], bond: 'up', react: 'cheer' },
    { label: 'Photobomb', reply: 'Is that your HAND? Behind my HEAD? It has more likes than my face!', me: ['double_peace', 'tongue_out'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ],
};
