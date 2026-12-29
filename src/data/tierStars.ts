// ─────────────────────────────────────────────────────────────
// TIER STARS (v0.9, ADR-104): the biggest account of each follower
// tier, shown on the Tiers screen (panels/Tiers/TiersPanel.tsx). Their
// followers don't move, so each one is a fixed mark to pass on the way
// to the next tier. The Icon is Royale, from the story.
//
// SAFE TO EDIT: names, handles, lines, looks, follower counts (keep each
// inside its tier; a test checks). Fictional names only.
// ─────────────────────────────────────────────────────────────

import type { TierName } from '../config/gameConfig';
import { tx } from '../text/language';
import type { CharacterFace, CharacterLook } from './character';
import { ROYALE, type StoryPerson } from './people';

export type TierStar = StoryPerson & { followers: number; known: string };

const FACE: CharacterFace = { shape: 'oval', eyes: 'round', iris: 'brown', brows: 'soft', nose: 'button', lips: 'natural', lipColor: null, beard: 'none', marks: [], liner: 'none', shadow: null };
const face = (f: Partial<CharacterFace>): CharacterFace => ({ ...FACE, ...f });
const hair = (id: string, color: string, color2 = color, fx: CharacterLook['hair']['fx'] = 'none') => ({ id, color, color2, fx });

export const TIER_STARS: Record<TierName, TierStar> = {
  Nobody: {
    id: 'star_pip', name: 'Pip', handle: '@pip.posts.daily', followers: 940, known: tx('Posts lunch every day and has never missed one', 'Memposting makan siangnya tiap hari dan belum pernah absen'),
    look: { body: 'neutral', build: 'slim', skin: 'tone5', face: face({ shape: 'round', eyes: 'doe' }), hair: hair('curls', 'copper') },
    wear: ['striped-tee', 'jeans', 'canvas-shoes'],
  },
  Micro: {
    id: 'star_dita', name: 'Dita', handle: '@dita.does.it', followers: 9_300, known: tx('Known all over town for her café reviews', 'Dikenal di seluruh kota karena ulasan kafenya'),
    look: { body: 'feminine', build: 'curvy', skin: 'tone8', face: face({ shape: 'heart', iris: 'dark', lipColor: 'coral' }), hair: hair('buns', 'black') },
    wear: ['k-sweater-oversized-oat', 'k-skirt-pleated-tennis-lilac', 'k-sneakers-white-coral', 'k-glasses-round-thick'],
  },
  Rising: {
    id: 'star_blaze', name: 'Blaze', handle: '@blaze.all.day', followers: 92_000, known: tx('Got famous with one dance and still does that dance', 'Terkenal karena satu tarian, dan masih menarikannya sampai sekarang'),
    look: { body: 'masculine', build: 'slim', skin: 'tone10', face: face({ shape: 'square', eyes: 'almond', iris: 'dark', brows: 'bold' }), hair: hair('two_block', 'cherry') },
    wear: ['k-jacket-oversized-windbreaker', 'k-tee-oversized-star', 'k-pants-parachute-khaki', 'k-sneakers-chunky-black'],
  },
  Influencer: {
    id: 'star_sera', name: 'Sera', handle: '@sera.approved', followers: 910_000, known: tx('If she wears it, it sells out the same day', 'Apa pun yang dia pakai habis terjual hari itu juga'),
    look: { body: 'feminine', build: 'slim', skin: 'tone3', face: face({ eyes: 'cat', iris: 'hazel', brows: 'arched', lipColor: 'wine', liner: 'wing' }), hair: hair('hime', 'plum') },
    wear: ['k-blazer-check-grey', 'k-top-turtleneck-black', 'k-trousers-wide-pinstripe', 'k-loafers-chunky-black', 'k-earrings-pearl-drop'],
  },
  Celebrity: {
    id: 'star_maximo', name: 'Maximo', handle: '@maximo', followers: 9_400_000, known: tx('Has his own perfume, his own game show and three yachts', 'Punya parfum sendiri, acara kuis sendiri, dan tiga yacht'),
    look: { body: 'masculine', build: 'broad', skin: 'tone7', face: face({ shape: 'square', iris: 'amber', brows: 'thick', beard: 'stubble' }), hair: hair('quiff', 'platinum') },
    wear: ['k-jacket-fur-white', 'k-tee-oversized-star', 'k-slacks-grey', 'k-loafers-brown', 'van-gold-chain', 'k-sunglasses-tiny-oval'],
  },
  Icon: { ...ROYALE, followers: 30_000_000, known: tx('The most famous person online, and the owner of the yacht', 'Orang paling terkenal di internet, sekaligus pemilik yacht itu') },
};

export const TIER_STAR_LIST: TierStar[] = Object.values(TIER_STARS);
