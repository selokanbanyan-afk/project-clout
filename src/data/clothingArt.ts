// ─────────────────────────────────────────────────────────────
// CLOTHES THE RIG HAD NO DRAWING FOR (v0.8, shops package, ADR-064).
// Each is drawn as the closest rig piece in its own colours, with its
// details painted over it by character/neon/ct-shop-art.js (the
// `art` name). Both tables are the package's own (STAND_IN in its
// demo's 09-shop-logic.js; CTRig.vanWear), copied as data.
// data/character.ts kitWardrobe uses them.
// ─────────────────────────────────────────────────────────────

/** A rig piece: [slot, piece, colour, second colour, pattern], and the painted details' name if any. */
export type ArtedPiece = { neon: [string, string, string, string | null, string]; art?: string };

/** Kit pieces with no exact rig drawing (they used to show "Art coming"): by kit id. */
const STAND_IN: Record<string, [string, string, string, string | null, string]> = { pin_pocketpixel: ['pin', 'heart', '#3fd0e8', '#2b2433', 'solid'], sneakers_glitter: ['shoes', 'sneakers', '#e86fb8', '#f4efe8', 'solid'], socks_patterned: ['socks', 'knee', '#e0457b', '#f4efe8', 'solid'], tee_oversized_sunset: ['top', 'big_tee', '#3a3468', '#f4efe8', 'solid'], pants_bondage_tartan: ['bottom', 'cargo', '#c22f45', '#2b2433', 'plaid'], pants_pleated_cream: ['bottom', 'wide', '#f0e4cc', '#cbb58e', 'solid'], dress_tartan_punk: ['dress', 'skater', '#c22f45', '#2b2433', 'plaid'], cardigan_cropped_pink: ['top', 'crop_cardigan', '#ff9ac4', '#ffffff', 'solid'], jacket_shell_tech: ['outer', 'windbreaker', '#3a4481', '#9ad04a', 'block'], vest_battle_denim: ['outer', 'vest', '#4b6ea8', '#e9e6f2', 'solid'], vest_suit_grey: ['outer', 'waistcoat', '#8a8796', '#f4efe8', 'pinstripe'], flats_bow_pink: ['shoes', 'flats', '#ff9ac4', '#ffffff', 'solid'], shirt_white_tie: ['top', 'shirt', '#f7f4ee', '#b02a3c', 'solid'], vest_utility_tech: ['outer', 'puffer_vest', '#6b7a3f', '#2b2433', 'solid'], pants_leather_black: ['bottom', 'skinny', '#2b2433', '#4a4358', 'solid'], jacket_racer_red: ['outer', 'biker', '#d6334a', '#f4efe8', 'block'] };

/** The Yin and Yang Van's clothes, by the game's item id: [slot, piece, colour, second colour, pattern, painted details]. */
const VAN_WEAR: Record<string, [string, string, string, string | null, string, string?]> = {"van-basic-shirt":["top","tee","#f7f6f8",null,"solid"],"van-patterned-socks":["socks","knee","#e0457b","#f4efe8","solid","socks_patterned"],"van-bucket-hat":["hat","bucket","#e3d4bd","#d6cce9","solid"],"van-slightly-used-crown":["hat","crown","#ecc762","#d55763","solid"],"van-statement-sunglasses":["glasses","heart","#f2487a",null,"solid"],"van-silk-scarf":["neck","silk","#5ab1bc","#f7f1ea","solid"],"van-gold-chain":["neck","chain","#ecc762",null,"solid"],"van-velvet-blazer":["outer","blazer","#7b2d52",null,"solid"],"van-holographic-jacket":["outer","bomber","#b8f0e0","#f7f1ea","sparkle"],"van-glitter-sneakers":["shoes","sneakers","#e86fb8","#f4efe8","solid","sneakers_glitter"],"van-angel-wings":["wings","angel","#e8e5ee",null,"solid"],"van-suspiciously-cheap-designer-bag":["bag","purse","#c87b54","#ecc762","solid"]};

/** How to draw a piece the rig has no drawing for, or undefined (it has one). */
export function artedPiece(id: string, kit?: string): ArtedPiece | undefined {
  if (kit && STAND_IN[kit]) return { neon: STAND_IN[kit], art: kit };
  const v = VAN_WEAR[id];
  return v ? { neon: [v[0], v[1], v[2], v[3], v[4]], art: v[5] } : undefined;
}

/** True when a kit piece is drawn by a stand-in (so it isn't missing art any more). */
export const hasStandIn = (kit: string): boolean => kit in STAND_IN;
