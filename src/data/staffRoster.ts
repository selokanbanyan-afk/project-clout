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

import { tx } from '../text/language';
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
    id: 'staff_ari', name: 'Ari', tier: 1, roles: ['Editor', 'Manager'], note: tx('Has a laptop. It mostly works.', 'Punya laptop. Biasanya menyala.'),
    look: { body: 'neutral', build: 'slim', skin: 'tone3', face: face({ eyes: 'almond' }), hair: hair('crop', 'darkbrown') },
    wear: ['white-tee', 'jeans', 'canvas-shoes'],
  },
  {
    id: 'staff_bea', name: 'Bea', tier: 1, roles: ['Editor'], note: tx('Learned editing from one tutorial, at 2× speed.', 'Belajar mengedit dari satu tutorial, diputar 2×.'),
    look: { body: 'feminine', build: 'curvy', skin: 'tone8', face: face({ shape: 'round', iris: 'dark' }), hair: hair('ponytail', 'black') },
    wear: ['hoodie', 'k-joggers-grey', 'k-sneakers-white-coral'],
  },
  {
    id: 'staff_cal', name: 'Cal', tier: 1, roles: ['Manager'], note: tx('Used to manage a car wash. Very clean deals.', 'Dulu mengelola cucian mobil. Kesepakatannya selalu bersih.'),
    look: { body: 'masculine', build: 'broad', skin: 'tone2', face: face({ shape: 'square', iris: 'blue', brows: 'thick', beard: 'stubble' }), hair: hair('buzz', 'ashbrown') },
    wear: ['polo-shirt', 'cargo-pants', 'canvas-shoes'],
  },
  {
    id: 'staff_dani', name: 'Dani', tier: 1, roles: ['Editor', 'Manager'], note: tx('Replies "noted" to everything.', 'Membalas semuanya dengan "noted".'),
    look: { body: 'feminine', build: 'slim', skin: 'tone11', face: face({ eyes: 'sleepy', iris: 'dark' }), hair: hair('bob', 'black') },
    wear: ['striped-tee', 'k-jeans-straight-black', 'k-flats-ballet-black'],
  },
  {
    id: 'staff_eli', name: 'Eli', tier: 1, roles: ['Manager'], note: tx('Owns one tie and saves it for emergencies.', 'Punya satu dasi, disimpan untuk keadaan darurat.'),
    look: { body: 'masculine', build: 'slim', skin: 'tone6', face: face({ shape: 'square', brows: 'flat', nose: 'straight' }), hair: hair('side_part', 'chestnut') },
    wear: ['k-shirt-oxford-blue', 'k-jeans-skinny-dark', 'k-sneakers-high-black'],
  },
  {
    id: 'staff_fen', name: 'Fen', tier: 1, roles: ['Editor'], note: tx('Exports everything twice. Both files are called "final".', 'Mengekspor semuanya dua kali. Dua-duanya bernama "final".'),
    look: { body: 'neutral', build: 'curvy', skin: 'tone9', face: face({ shape: 'round', eyes: 'doe', iris: 'dark' }), hair: hair('curls', 'darkbrown') },
    wear: ['k-hoodie-sage', 'jeans', 'canvas-shoes'],
  },
  {
    id: 'staff_hana', name: 'Hana', tier: 1, roles: ['Editor', 'Manager'], note: tx('Brings snacks to every meeting, even the video calls.', 'Membawa camilan ke setiap rapat, termasuk yang online.'),
    look: { body: 'feminine', build: 'broad', skin: 'tone4', face: face({ eyes: 'monolid', iris: 'dark' }), hair: hair('long', 'darkbrown') },
    wear: ['k-shirt-chambray-rolled', 'k-jeans-straight-black', 'k-sneakers-white-coral'],
  },

  // ── Tier 2 (from Rising): a bit of personality. One accent piece each ──
  {
    id: 'staff_gio', name: 'Gio', tier: 2, roles: ['Editor'], note: tx('Hears the beat drop before it happens.', 'Sudah mendengar beat drop sebelum berbunyi.'),
    look: { body: 'masculine', build: 'slim', skin: 'tone5', face: face({ eyes: 'almond', brows: 'bold' }), hair: hair('quiff', 'black') },
    wear: ['k-tee-ringer-vintage', 'jeans', 'k-sneakers-retro-green', 'k-headphones-over-white'],
  },
  {
    id: 'staff_ivo', name: 'Ivo', tier: 2, roles: ['Manager'], note: tx('Knows a guy. The guy also knows a guy.', 'Kenal orang dalam. Orang dalamnya juga kenal orang dalam.'),
    look: { body: 'masculine', build: 'broad', skin: 'tone10', face: face({ shape: 'square', iris: 'dark', beard: 'mustache' }), hair: hair('two_block', 'black') },
    wear: ['k-polo-rugby-stripe', 'k-slacks-grey', 'k-loafers-brown', 'k-watch-sport-black'],
  },
  {
    id: 'staff_jules', name: 'Jules', tier: 2, roles: ['Editor'], note: tx('Can make a sneeze look cinematic.', 'Bisa membuat bersin terlihat sinematik.'),
    look: { body: 'neutral', build: 'slim', skin: 'tone1', face: face({ eyes: 'sleepy', iris: 'grey', marks: ['freckles'] }), hair: hair('wolf', 'honey') },
    wear: ['plaid-flannel', 'k-jeans-baggy-light', 'k-sneakers-skate-black', 'k-beanie-black-slouch'],
  },
  {
    id: 'staff_kai', name: 'Kai', tier: 2, roles: ['Manager'], note: tx('Answers emails in under a minute, even at weddings.', 'Membalas email kurang dari semenit, bahkan di pesta pernikahan.'),
    look: { body: 'feminine', build: 'curvy', skin: 'tone7', face: face({ shape: 'heart', iris: 'hazel', lipColor: 'nude' }), hair: hair('buns', 'auburn') },
    wear: ['k-sweater-oversized-oat', 'k-leggings-black', 'k-boots-shearling-tan', 'k-hairbow-red'],
  },
  {
    id: 'staff_mika', name: 'Mika', tier: 2, roles: ['Editor', 'Manager'], note: tx('Color-codes the color codes.', 'Kode warnanya diberi kode warna.'),
    look: { body: 'feminine', build: 'slim', skin: 'tone3', face: face({ eyes: 'monolid', iris: 'dark', marks: ['blush'] }), hair: hair('hime', 'black') },
    wear: ['baby-tee', 'k-skirt-pleated-tennis-lilac', 'k-sneakers-white-coral', 'k-glasses-round-thick'],
  },
  {
    id: 'staff_noor', name: 'Noor', tier: 2, roles: ['Manager', 'Editor'], note: tx('Stretches before every negotiation.', 'Selalu pemanasan dulu sebelum negosiasi.'),
    look: { body: 'neutral', build: 'broad', skin: 'tone12', face: face({ eyes: 'almond', iris: 'dark', lips: 'full' }), hair: hair('locs', 'darkbrown') },
    wear: ['k-shirt-camp-floral', 'k-trousers-wide-cream', 'k-sandals-strappy-tan'],
  },

  // ── Tier 3 (from Influencer): clear style. Statement layers, dyed hair, accessories ──
  {
    id: 'staff_lux', name: 'Lux', tier: 3, roles: ['Moderator', 'Editor'], note: tx('Blocks first, asks never.', 'Memblokir dulu, tidak pernah bertanya.'),
    look: { body: 'feminine', build: 'slim', skin: 'tone6', face: face({ eyes: 'cat', brows: 'sharp', liner: 'wing', lipColor: 'dark' }), hair: hair('emo', 'black', 'cherry', 'streaks') },
    wear: ['k-tee-band-skull', 'k-skirt-mini-leather', 'k-tights-fishnet', 'combat-boots', 'k-choker-spiked', 'k-piercing-septum'],
  },
  {
    id: 'staff_remi', name: 'Remi', tier: 3, roles: ['Manager', 'Editor'], note: tx('Knows every brand manager by name, and their cats too.', 'Hafal nama semua brand manager, juga nama kucing mereka.'),
    look: { body: 'masculine', build: 'slim', skin: 'tone9', face: face({ eyes: 'almond', iris: 'dark', brows: 'bold' }), hair: hair('curly_fade', 'platinum') },
    wear: ['k-jacket-oversized-windbreaker', 'k-tee-oversized-star', 'k-pants-parachute-khaki', 'k-sneakers-chunky-black', 'van-gold-chain', 'k-sunglasses-tiny-oval'],
  },
  {
    id: 'staff_sol', name: 'Sol', tier: 3, roles: ['Editor', 'Moderator'], note: tx('Color grades in their sleep.', 'Color grading sambil tidur.'),
    look: { body: 'neutral', build: 'curvy', skin: 'tone4', face: face({ shape: 'round', eyes: 'doe', marks: ['freckles'], lipColor: 'coral' }), hair: hair('afro_puff', 'pink') },
    wear: ['k-kimono-floral', 'k-top-crochet-cream', 'k-trousers-wide-rust', 'k-sandals-platform-white', 'hoop-earrings', 'k-bracelet-kandi'],
  },
  {
    id: 'staff_tavi', name: 'Tavi', tier: 3, roles: ['Manager'], note: tx('Has a five-year plan for your five-minute videos.', 'Punya rencana lima tahun untuk videomu yang lima menit.'),
    look: { body: 'feminine', build: 'broad', skin: 'tone11', face: face({ shape: 'heart', eyes: 'almond', iris: 'amber', brows: 'arched', lipColor: 'wine' }), hair: hair('box_braids', 'plum') },
    wear: ['k-blazer-check-grey', 'k-top-turtleneck-black', 'k-trousers-wide-pinstripe', 'k-loafers-chunky-black', 'k-glasses-square-black', 'k-earrings-pearl-drop'],
  },
  {
    id: 'staff_wren', name: 'Wren', tier: 3, roles: ['Moderator', 'Editor'], note: tx('Reads 4,000 comments before breakfast.', 'Membaca 4.000 komentar sebelum sarapan.'),
    look: { body: 'feminine', build: 'slim', skin: 'tone2', face: face({ eyes: 'doe', iris: 'blue', marks: ['blush'], lipColor: 'pink' }), hair: hair('twin_tails', 'lavender') },
    wear: ['k-cardigan-cropped-pink', 'k-top-babydoll-lilac', 'k-skirt-pleated-midi', 'k-socks-knee-white', 'k-maryjane-platform-black', 'k-bag-heart-pink', 'butterfly-clips'],
  },
  {
    id: 'staff_vik', name: 'Vik', tier: 3, roles: ['Moderator', 'Manager'], note: tx('Has never lost an argument with a troll.', 'Belum pernah kalah debat dengan troll.'),
    look: { body: 'masculine', build: 'broad', skin: 'tone8', face: face({ shape: 'square', iris: 'green', brows: 'thick', beard: 'goatee' }), hair: hair('undercut', 'teal') },
    wear: ['k-vest-battle-denim', 'k-hoodie-zip-black', 'k-pants-cargo-tech', 'k-sneakers-tech-black', 'k-belt-chain-silver', 'k-bracelet-studded'],
  },
  {
    id: 'staff_uma', name: 'Uma', tier: 3, roles: ['Editor', 'Manager', 'Moderator'], note: tx('Won\'t open an email if the font is wrong.', 'Tidak mau membuka email kalau font-nya salah.'),
    look: { body: 'neutral', build: 'slim', skin: 'tone10', face: face({ eyes: 'cat', iris: 'hazel', liner: 'thin' }), hair: hair('pixie', 'mint') },
    wear: ['k-shirt-bowling-retro', 'k-jorts-baggy', 'van-patterned-socks', 'k-canvas-hightop-red', 'k-bandana-red', 'n-pin-star-teal'],
  },

  // ── Tier 4 (from Celebrity): striking. Big silhouettes, sparkle, unusual hair, lots of extras ──
  {
    id: 'staff_xan_velour', name: 'Xan Velour', tier: 4, roles: ['Editor'], note: tx('Edits live, in one take, wearing a blindfold.', 'Mengedit live, sekali jadi, sambil tutup mata.'),
    look: { body: 'masculine', build: 'slim', skin: 'tone12', face: face({ eyes: 'cat', iris: 'amber', brows: 'sharp', liner: 'wing', marks: ['stars'] }), hair: hair('mohawk', 'cherry', 'black', 'split') },
    wear: ['van-holographic-jacket', 'k-top-mesh-black', 'k-pants-leather-black', 'k-boots-platform-goth', 'van-statement-sunglasses', 'k-necklace-cross-silver', 'n-gloves-fingerless-black', 'n-piercing-brow-lime'],
  },
  {
    id: 'staff_yuki_starr', name: 'Yuki Starr', tier: 4, roles: ['Moderator', 'Editor'], note: tx('Trolls behave just because Yuki is watching.', 'Troll langsung sopan kalau tahu Yuki sedang mengawasi.'),
    look: { body: 'feminine', build: 'curvy', skin: 'tone3', face: face({ shape: 'heart', eyes: 'doe', iris: 'blue', liner: 'wing', shadow: 'lilac', lipColor: 'pink', marks: ['stars'] }), hair: hair('twin_tails', 'pink', 'mint', 'split') },
    wear: ['k-dress-prom-tulle', 'k-coat-puffer-cream', 'k-heels-platform-pink', 'k-ears-cat', 'k-earrings-star-dangle', 'van-angel-wings', 'n-gloves-lace-hot-pink'],
  },
  {
    id: 'staff_zed_monarch', name: 'Zed Monarch', tier: 4, roles: ['Manager'], note: tx('Signed a brand deal before the brand existed.', 'Menandatangani brand deal sebelum brand-nya ada.'),
    look: { body: 'masculine', build: 'broad', skin: 'tone7', face: face({ shape: 'square', eyes: 'sleepy', iris: 'grey', brows: 'bold', beard: 'beard' }), hair: hair('slick', 'silver') },
    wear: ['k-jacket-suit-black', 'k-shirt-satin-black', 'k-pants-suit-black', 'k-shoes-derby-black', 'used-crown', 'k-watch-gold-bracelet', 'k-sunglasses-wayfarer', 'van-gold-chain'],
  },
  {
    id: 'staff_opal_divine', name: 'Opal Divine', tier: 4, roles: ['Manager', 'Moderator'], note: tx('Answers DMs in a voice like velvet.', 'Membalas DM dengan suara sehalus beludru.'),
    look: { body: 'neutral', build: 'slim', skin: 'tone9', face: face({ shape: 'heart', eyes: 'cat', iris: 'green', brows: 'arched', lips: 'full', lipColor: 'berry', liner: 'wing', shadow: 'rose' }), hair: hair('big_curls', 'platinum', 'lavender', 'tips') },
    wear: ['k-dress-cocktail-offshoulder', 'k-boots-thigh-black', 'k-necklace-pearls', 'k-earrings-pearl-drop', 'luxelane-clutch', 'k-headband-velvet', 'n-wrist-bangles-teal'],
  },
  {
    id: 'staff_pia_nova', name: 'Pia Nova', tier: 4, roles: ['Editor', 'Moderator'], note: tx('Thinks in jump cuts.', 'Berpikir dalam jump cut.'),
    look: { body: 'feminine', build: 'broad', skin: 'tone12', face: face({ shape: 'round', eyes: 'almond', iris: 'amber', lips: 'full', lipColor: 'coral', shadow: 'green', marks: ['freckles'] }), hair: hair('afro', 'mint', 'cobalt', 'tips') },
    wear: ['k-jacket-racer-red', 'k-top-tube-holo', 'k-skirt-cargo-mini', 'k-stockings-striped', 'platform-sneakers', 'n-glasses-heart-cobalt', 'k-backpack-mini-lilac', 'n-wrist-cuffs-cherry'],
  },
  {
    id: 'staff_quinn_hex', name: 'Quinn Hex', tier: 4, roles: ['Moderator', 'Manager'], note: tx('Hexed exactly one troll. It worked.', 'Pernah mengutuk satu troll. Berhasil.'),
    look: { body: 'neutral', build: 'curvy', skin: 'tone5', face: face({ eyes: 'droopy', iris: 'grey', brows: 'thin', liner: 'wing', shadow: 'smoke', lipColor: 'black' }), hair: hair('hime', 'black', 'cherry', 'streaks') },
    wear: ['k-coat-trench-black', 'k-blouse-victorian-black', 'k-skirt-tutu-black', 'k-tights-black', 'k-creepers-black', 'k-choker-velvet', 'k-bow-big-black', 'n-wings-bat-teal', 'k-piercing-nose-stud'],
  },
];

export function findRosterPerson(id: string | undefined): RosterPerson | undefined {
  return id ? STAFF_ROSTER.find((p) => p.id === id) : undefined;
}
