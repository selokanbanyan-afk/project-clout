// ─────────────────────────────────────────────────────────────
// STAFF ROSTER (v0.8 Team pass): the people who can be hired, by
// staff tier. Each is a Neon look plus what they wear, the same
// shape as the story cast (data/people.ts StoryPerson), so the rig
// draws them (character/PersonPic.tsx; preview: ui-lab/team.html).
//
// How a tier looks (lead, Dec 21):
//   Tier 1  bland: plain tee or hoodie, jeans, natural hair, no accessories
//   Tier 2  a bit of personality: one accent piece
//   Tier 3  clear style: statement outerwear, dyed hair, accessories
//   Tier 4  striking: bold silhouettes, sparkle, unusual hair, several accessories
//
// game/team.ts candidatesFor picks this week's candidates from here
// (by tier and role); tier-2 Moderators stay the bots (data/team.ts),
// so people offered as Moderators start at tier 3.
//
// SAFE TO EDIT: names, notes, looks and clothes. Rules (checked by
// staffRoster.test.ts): ids are snake_case, start with "staff_", are
// never reused or renamed (saves keep them); every look option and
// clothing id must exist; one piece per wardrobe slot.
// Names and notes are PLACEHOLDERS; fictional names only.
// ─────────────────────────────────────────────────────────────

import type { StaffTier } from '../config/economyConfig';
import type { CharacterFace, CharacterLook } from './character';
import type { TeamRole } from './team';

export type RosterPerson = {
  /** Stable id (snake_case, "staff_…"): saved on hired staff, never reused. */
  id: string;
  name: string;
  tier: StaffTier;
  /** The roles they can be offered for. */
  roles: TeamRole[];
  /** One short line, shown on their card's detail. */
  note: string;
  look: CharacterLook;
  /** Clothing ids (data/clothing.ts), one per wardrobe slot. */
  wear: string[];
};

/** A plain face: the starting point every look changes a little. */
const FACE: CharacterFace = { shape: 'oval', eyes: 'round', iris: 'brown', brows: 'soft', nose: 'button', lips: 'natural', lipColor: null, beard: 'none', marks: [], liner: 'none', shadow: null };
const face = (f: Partial<CharacterFace>): CharacterFace => ({ ...FACE, ...f });
const hair = (id: string, color: string, color2 = color, fx: CharacterLook['hair']['fx'] = 'none') => ({ id, color, color2, fx });

export const STAFF_ROSTER: RosterPerson[] = [
  // ── Tier 1 (from Micro): bland. Basics, natural hair, nothing extra ──
  {
    id: 'staff_ari', name: 'Ari', tier: 1, roles: ['Editor', 'Manager'], note: 'Has a laptop. It mostly works.',
    look: { body: 'neutral', build: 'slim', skin: 'tone3', face: face({ eyes: 'almond' }), hair: hair('crop', 'darkbrown') },
    wear: ['white-tee', 'jeans', 'canvas-shoes'],
  },
  {
    id: 'staff_bea', name: 'Bea', tier: 1, roles: ['Editor'], note: 'Learned editing from one tutorial. At 2× speed.',
    look: { body: 'feminine', build: 'curvy', skin: 'tone8', face: face({ shape: 'round', iris: 'dark' }), hair: hair('ponytail', 'black') },
    wear: ['hoodie', 'k-joggers-grey', 'k-sneakers-white-coral'],
  },
  {
    id: 'staff_cal', name: 'Cal', tier: 1, roles: ['Manager'], note: 'Used to manage a car wash. Very clean deals.',
    look: { body: 'masculine', build: 'broad', skin: 'tone2', face: face({ shape: 'square', iris: 'blue', brows: 'thick', beard: 'stubble' }), hair: hair('buzz', 'ashbrown') },
    wear: ['polo-shirt', 'cargo-pants', 'canvas-shoes'],
  },
  {
    id: 'staff_dani', name: 'Dani', tier: 1, roles: ['Editor', 'Manager'], note: 'Replies "noted" to everything.',
    look: { body: 'feminine', build: 'slim', skin: 'tone11', face: face({ eyes: 'sleepy', iris: 'dark' }), hair: hair('bob', 'black') },
    wear: ['striped-tee', 'k-jeans-straight-black', 'k-flats-ballet-black'],
  },
  {
    id: 'staff_eli', name: 'Eli', tier: 1, roles: ['Manager'], note: 'Owns one tie. It is for emergencies.',
    look: { body: 'masculine', build: 'slim', skin: 'tone6', face: face({ shape: 'square', brows: 'flat', nose: 'straight' }), hair: hair('side_part', 'chestnut') },
    wear: ['k-shirt-oxford-blue', 'k-jeans-skinny-dark', 'k-sneakers-high-black'],
  },
  {
    id: 'staff_fen', name: 'Fen', tier: 1, roles: ['Editor'], note: 'Exports everything twice. Just in case.',
    look: { body: 'neutral', build: 'curvy', skin: 'tone9', face: face({ shape: 'round', eyes: 'doe', iris: 'dark' }), hair: hair('curls', 'darkbrown') },
    wear: ['k-hoodie-sage', 'jeans', 'canvas-shoes'],
  },
  {
    id: 'staff_hana', name: 'Hana', tier: 1, roles: ['Editor', 'Manager'], note: 'Brings snacks to every meeting.',
    look: { body: 'feminine', build: 'broad', skin: 'tone4', face: face({ eyes: 'monolid', iris: 'dark' }), hair: hair('long', 'darkbrown') },
    wear: ['k-shirt-chambray-rolled', 'k-jeans-straight-black', 'k-sneakers-white-coral'],
  },

  // ── Tier 2 (from Rising): a bit of personality. One accent piece each ──
  {
    id: 'staff_gio', name: 'Gio', tier: 2, roles: ['Editor'], note: 'Hears the beat drop before it happens.',
    look: { body: 'masculine', build: 'slim', skin: 'tone5', face: face({ eyes: 'almond', brows: 'bold' }), hair: hair('quiff', 'black') },
    wear: ['k-tee-ringer-vintage', 'jeans', 'k-sneakers-retro-green', 'k-headphones-over-white'],
  },
  {
    id: 'staff_ivo', name: 'Ivo', tier: 2, roles: ['Manager'], note: 'Knows a guy. The guy also knows a guy.',
    look: { body: 'masculine', build: 'broad', skin: 'tone10', face: face({ shape: 'square', iris: 'dark', beard: 'mustache' }), hair: hair('two_block', 'black') },
    wear: ['k-polo-rugby-stripe', 'k-slacks-grey', 'k-loafers-brown', 'k-watch-sport-black'],
  },
  {
    id: 'staff_jules', name: 'Jules', tier: 2, roles: ['Editor'], note: 'Can make a sneeze look cinematic.',
    look: { body: 'neutral', build: 'slim', skin: 'tone1', face: face({ eyes: 'sleepy', iris: 'grey', marks: ['freckles'] }), hair: hair('wolf', 'honey') },
    wear: ['plaid-flannel', 'k-jeans-baggy-light', 'k-sneakers-skate-black', 'k-beanie-black-slouch'],
  },
  {
    id: 'staff_kai', name: 'Kai', tier: 2, roles: ['Manager'], note: 'Answers emails in under a minute.',
    look: { body: 'feminine', build: 'curvy', skin: 'tone7', face: face({ shape: 'heart', iris: 'hazel', lipColor: 'nude' }), hair: hair('buns', 'auburn') },
    wear: ['k-sweater-oversized-oat', 'k-leggings-black', 'k-boots-shearling-tan', 'k-hairbow-red'],
  },
  {
    id: 'staff_mika', name: 'Mika', tier: 2, roles: ['Editor', 'Manager'], note: 'Colour-codes the colour codes.',
    look: { body: 'feminine', build: 'slim', skin: 'tone3', face: face({ eyes: 'monolid', iris: 'dark', marks: ['blush'] }), hair: hair('hime', 'black') },
    wear: ['baby-tee', 'k-skirt-pleated-tennis-lilac', 'k-sneakers-white-coral', 'k-glasses-round-thick'],
  },
  {
    id: 'staff_noor', name: 'Noor', tier: 2, roles: ['Manager', 'Editor'], note: 'Negotiates like it is a sport.',
    look: { body: 'neutral', build: 'broad', skin: 'tone12', face: face({ eyes: 'almond', iris: 'dark', lips: 'full' }), hair: hair('locs', 'darkbrown') },
    wear: ['k-shirt-camp-floral', 'k-trousers-wide-cream', 'k-sandals-strappy-tan'],
  },

  // ── Tier 3 (from Influencer): clear style. Statement layers, dyed hair, accessories ──
  {
    id: 'staff_lux', name: 'Lux', tier: 3, roles: ['Moderator', 'Editor'], note: 'Blocks first, asks never.',
    look: { body: 'feminine', build: 'slim', skin: 'tone6', face: face({ eyes: 'cat', brows: 'sharp', liner: 'wing', lipColor: 'dark' }), hair: hair('emo', 'black', 'cherry', 'streaks') },
    wear: ['k-tee-band-skull', 'k-skirt-mini-leather', 'k-tights-fishnet', 'combat-boots', 'k-choker-spiked', 'k-piercing-septum'],
  },
  {
    id: 'staff_remi', name: 'Remi', tier: 3, roles: ['Manager', 'Editor'], note: 'Knows every brand manager by first name.',
    look: { body: 'masculine', build: 'slim', skin: 'tone9', face: face({ eyes: 'almond', iris: 'dark', brows: 'bold' }), hair: hair('curly_fade', 'platinum') },
    wear: ['k-jacket-oversized-windbreaker', 'k-tee-oversized-star', 'k-pants-parachute-khaki', 'k-sneakers-chunky-black', 'van-gold-chain', 'k-sunglasses-tiny-oval'],
  },
  {
    id: 'staff_sol', name: 'Sol', tier: 3, roles: ['Editor', 'Moderator'], note: 'Colour grades in their sleep.',
    look: { body: 'neutral', build: 'curvy', skin: 'tone4', face: face({ shape: 'round', eyes: 'doe', marks: ['freckles'], lipColor: 'coral' }), hair: hair('afro_puff', 'pink') },
    wear: ['k-kimono-floral', 'k-top-crochet-cream', 'k-trousers-wide-rust', 'k-sandals-platform-white', 'hoop-earrings', 'k-bracelet-kandi'],
  },
  {
    id: 'staff_tavi', name: 'Tavi', tier: 3, roles: ['Manager'], note: 'Has a five-year plan for your five-minute videos.',
    look: { body: 'feminine', build: 'broad', skin: 'tone11', face: face({ shape: 'heart', eyes: 'almond', iris: 'amber', brows: 'arched', lipColor: 'wine' }), hair: hair('box_braids', 'plum') },
    wear: ['k-blazer-check-grey', 'k-top-turtleneck-black', 'k-trousers-wide-pinstripe', 'k-loafers-chunky-black', 'k-glasses-square-black', 'k-earrings-pearl-drop'],
  },
  {
    id: 'staff_wren', name: 'Wren', tier: 3, roles: ['Moderator', 'Editor'], note: 'Reads 4,000 comments before breakfast.',
    look: { body: 'feminine', build: 'slim', skin: 'tone2', face: face({ eyes: 'doe', iris: 'blue', marks: ['blush'], lipColor: 'pink' }), hair: hair('twin_tails', 'lavender') },
    wear: ['k-cardigan-cropped-pink', 'k-top-babydoll-lilac', 'k-skirt-pleated-midi', 'k-socks-knee-white', 'k-maryjane-platform-black', 'k-bag-heart-pink', 'butterfly-clips'],
  },
  {
    id: 'staff_vik', name: 'Vik', tier: 3, roles: ['Moderator', 'Manager'], note: 'Has never lost an argument with a troll.',
    look: { body: 'masculine', build: 'broad', skin: 'tone8', face: face({ shape: 'square', iris: 'green', brows: 'thick', beard: 'goatee' }), hair: hair('undercut', 'teal') },
    wear: ['k-vest-battle-denim', 'k-hoodie-zip-black', 'k-pants-cargo-tech', 'k-sneakers-tech-black', 'k-belt-chain-silver', 'k-bracelet-studded'],
  },
  {
    id: 'staff_uma', name: 'Uma', tier: 3, roles: ['Editor', 'Manager', 'Moderator'], note: 'Has opinions about fonts. Strong ones.',
    look: { body: 'neutral', build: 'slim', skin: 'tone10', face: face({ eyes: 'cat', iris: 'hazel', liner: 'thin' }), hair: hair('pixie', 'mint') },
    wear: ['k-shirt-bowling-retro', 'k-jorts-baggy', 'van-patterned-socks', 'k-canvas-hightop-red', 'k-bandana-red', 'n-pin-star-teal'],
  },

  // ── Tier 4 (from Celebrity): striking. Big silhouettes, sparkle, unusual hair, lots of extras ──
  {
    id: 'staff_xan_velour', name: 'Xan Velour', tier: 4, roles: ['Editor'], note: 'Edits in one take. Live. Blindfolded.',
    look: { body: 'masculine', build: 'slim', skin: 'tone12', face: face({ eyes: 'cat', iris: 'amber', brows: 'sharp', liner: 'wing', marks: ['stars'] }), hair: hair('mohawk', 'cherry', 'black', 'split') },
    wear: ['van-holographic-jacket', 'k-top-mesh-black', 'k-pants-leather-black', 'k-boots-platform-goth', 'van-statement-sunglasses', 'k-necklace-cross-silver', 'n-gloves-fingerless-black', 'n-piercing-brow-lime'],
  },
  {
    id: 'staff_yuki_starr', name: 'Yuki Starr', tier: 4, roles: ['Moderator', 'Editor'], note: 'Trolls behave just because they are watching.',
    look: { body: 'feminine', build: 'curvy', skin: 'tone3', face: face({ shape: 'heart', eyes: 'doe', iris: 'blue', liner: 'wing', shadow: 'lilac', lipColor: 'pink', marks: ['stars'] }), hair: hair('twin_tails', 'pink', 'mint', 'split') },
    wear: ['k-dress-prom-tulle', 'k-coat-puffer-cream', 'k-heels-platform-pink', 'k-ears-cat', 'k-earrings-star-dangle', 'van-angel-wings', 'n-gloves-lace-hot-pink'],
  },
  {
    id: 'staff_zed_monarch', name: 'Zed Monarch', tier: 4, roles: ['Manager'], note: 'Signed a brand deal before the brand existed.',
    look: { body: 'masculine', build: 'broad', skin: 'tone7', face: face({ shape: 'square', eyes: 'sleepy', iris: 'grey', brows: 'bold', beard: 'beard' }), hair: hair('slick', 'silver') },
    wear: ['k-jacket-suit-black', 'k-shirt-satin-black', 'k-pants-suit-black', 'k-shoes-derby-black', 'used-crown', 'k-watch-gold-bracelet', 'k-sunglasses-wayfarer', 'van-gold-chain'],
  },
  {
    id: 'staff_opal_divine', name: 'Opal Divine', tier: 4, roles: ['Manager', 'Moderator'], note: 'Answers DMs in a voice like velvet.',
    look: { body: 'neutral', build: 'slim', skin: 'tone9', face: face({ shape: 'heart', eyes: 'cat', iris: 'green', brows: 'arched', lips: 'full', lipColor: 'berry', liner: 'wing', shadow: 'rose' }), hair: hair('big_curls', 'platinum', 'lavender', 'tips') },
    wear: ['k-dress-cocktail-offshoulder', 'k-boots-thigh-black', 'k-necklace-pearls', 'k-earrings-pearl-drop', 'luxelane-clutch', 'k-headband-velvet', 'n-wrist-bangles-teal'],
  },
  {
    id: 'staff_pia_nova', name: 'Pia Nova', tier: 4, roles: ['Editor', 'Moderator'], note: 'Thinks in jump cuts.',
    look: { body: 'feminine', build: 'broad', skin: 'tone12', face: face({ shape: 'round', eyes: 'almond', iris: 'amber', lips: 'full', lipColor: 'coral', shadow: 'green', marks: ['freckles'] }), hair: hair('afro', 'mint', 'cobalt', 'tips') },
    wear: ['k-jacket-racer-red', 'k-top-tube-holo', 'k-skirt-cargo-mini', 'k-stockings-striped', 'platform-sneakers', 'n-glasses-heart-cobalt', 'k-backpack-mini-lilac', 'n-wrist-cuffs-cherry'],
  },
  {
    id: 'staff_quinn_hex', name: 'Quinn Hex', tier: 4, roles: ['Moderator', 'Manager'], note: 'Hexed exactly one troll. It worked.',
    look: { body: 'neutral', build: 'curvy', skin: 'tone5', face: face({ eyes: 'droopy', iris: 'grey', brows: 'thin', liner: 'wing', shadow: 'smoke', lipColor: 'black' }), hair: hair('hime', 'black', 'cherry', 'streaks') },
    wear: ['k-coat-trench-black', 'k-blouse-victorian-black', 'k-skirt-tutu-black', 'k-tights-black', 'k-creepers-black', 'k-choker-velvet', 'k-bow-big-black', 'n-wings-bat-teal', 'k-piercing-nose-stud'],
  },
];

export function findRosterPerson(id: string | undefined): RosterPerson | undefined {
  return id ? STAFF_ROSTER.find((p) => p.id === id) : undefined;
}
