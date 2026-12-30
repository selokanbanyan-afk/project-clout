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

import { tx } from '../text/language';
import type { LocationId } from './locations';
import type { OutingDef } from './outings';

export type RivalOutcome = 'beat' | 'join' | 'ignored';

export const RIVAL_PLACES: LocationId[] = ['museum', 'beach', 'cafe', 'boutique', 'waterfront', 'hotel-lobby', 'cinema', 'florist'];

export const TEASE: Record<RivalOutcome | 'first', string[]> = {
  first: [tx('{place}. tomorrow. don\'t copy me.', '{place}. besok. jangan nyontek.')],
  beat: [tx('{place}. tomorrow. EARLY this time.', '{place}. besok. kali ini PAGI-PAGI.'), tx('{place} tomorrow. don\'t even try to get there first', '{place} besok. jangan coba-coba duluan')],
  join: [tx('{place}. tomorrow. look good this time.', '{place}. besok. kali ini dandan yang bener.'), tx('{place} tomorrow. you can come i guess', '{place} besok. boleh ikut sih')],
  ignored: [tx('{place}. tomorrow. don\'t ignore me this time.', '{place}. besok. kali ini jangan dicuekin.'), tx('{place} tomorrow. you\'ll want to see this', '{place} besok. wajib liat pokoknya')],
};

export const POSTED: Record<RivalOutcome, string[]> = {
  beat: [tx('{place}. this was MY idea', '{place}. ini ide AKU duluan'), tx('{place}, but better', '{place}, tapi lebih bagus')],
  join: [tx('{place} with {player}. we are NOT friends', '{place} bareng {player}. kita BUKAN temen')],
  ignored: [tx('{place}, like i said', '{place}, sesuai janji'), tx('{place}. you missed it', '{place}. rugi yang nggak dateng')],
};

/** What the player reads on the result once it is settled. */
export const RIVAL_NEWS: Record<RivalOutcome, string> = {
  beat: tx('People now think {rival} copied you', 'Sekarang {rival} yang dikira menyontek'),
  join: tx('{rival} mentioned you', '{rival} menyebutmu'),
  ignored: tx('{rival} went without you', '{rival} berangkat tanpa kamu'),
};

export const MEET: Pick<OutingDef, 'see' | 'say' | 'them' | 'choices'> = {
  see: tx('As announced', 'Sesuai pengumuman'), them: ['hips', 'smug'], say: tx('Of course you came. Stand over there.', 'Ya jelas kamu datang. Berdiri di situ.'),
  choices: [
    { label: tx('Hold the camera', 'Pegang kameranya'), reply: tx('You got my good side, so you can be in ONE photo.', 'Fotoku bagus, jadi kamu boleh ikut di SATU foto.'), me: ['phone', 'happy'], then: ['model_stand', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Sneak into the photo', 'Menyelip ke fotonya'), reply: tx('Is that your HAND behind my HEAD?', 'Itu TANGANMU di belakang KEPALAKU?'), me: ['double_peace', 'tongue_out'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ],
};
