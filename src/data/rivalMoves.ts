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
  beat: [tx('{place}. tomorrow. EARLY this time. you know who you are.', '{place}. besok. kali ini PAGI-PAGI. yang ngerasa, ngerasa aja.'), tx('new plan: {place}, tomorrow, before certain people wake up', 'rencana baru: {place}, besok, sebelum orang tertentu bangun')],
  join: [tx('{place}. tomorrow. bring the good side of your face.', '{place}. besok. bawa sisi mukamu yang bagus.'), tx('{place} tomorrow. some of you may stand near me', '{place} besok. sebagian dari kalian boleh berdiri di dekatku')],
  ignored: [tx('{place}. tomorrow. since NOBODY noticed last time.', '{place}. besok. soalnya kemarin NGGAK ADA yang ngeh.'), tx('tomorrow: {place}. this is the big one. please look', 'besok: {place}. yang ini beneran gede. lihat dong')],
};

export const POSTED: Record<RivalOutcome, string[]> = {
  beat: [tx('{place}. MY idea. check the dates. actually don\'t', '{place}. ideKU. cek tanggalnya. eh jangan deh'), tx('{place}, but done properly', '{place}, tapi versi yang bener')],
  join: [tx('{place} with {player}. we are NOT friends. nice light though', '{place} bareng {player}. kita BUKAN temen. cahayanya bagus sih')],
  ignored: [tx('{place}. as promised. to absolutely everyone', '{place}. sesuai janji. buat semuanya'), tx('{place}. you had one day to stop me', '{place}. kamu punya waktu sehari buat nyegah aku')],
};

/** What the player reads on the result once it is settled. */
export const RIVAL_NEWS: Record<RivalOutcome, string> = {
  beat: tx('People now think {rival} copied you', 'Sekarang {rival} yang dikira menyontek'),
  join: tx('{rival} mentioned you', '{rival} menyebutmu'),
  ignored: tx('{rival} went without you', '{rival} berangkat tanpa kamu'),
};

export const MEET: Pick<OutingDef, 'see' | 'say' | 'them' | 'choices'> = {
  see: tx('As announced', 'Sesuai pengumuman'), them: ['hips', 'smug'], say: tx('Of course you came. Stand over there, and don\'t touch the light.', 'Tentu saja kamu datang. Berdiri di situ, dan jangan sentuh lampunya.'),
  choices: [
    { label: tx('Hold the camera', 'Pegang kameranya'), reply: tx('You got my good angle, so you\'re allowed to be in ONE photo.', 'Sisi terbaikku dapat, jadi kamu boleh ikut di SATU foto.'), me: ['phone', 'happy'], then: ['model_stand', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Sneak into the photo', 'Menyelip ke fotonya'), reply: tx('Is that your HAND behind my HEAD? It has more likes than my face!', 'Itu TANGANMU di belakang KEPALAKU? Like-nya lebih banyak dari mukaku!'), me: ['double_peace', 'tongue_out'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ],
};
