// ─────────────────────────────────────────────────────────────
// CLOTHES BY BODY (v0.9, ADR-111): the masculine body has its own
// selection in the clothing store.
//
// - MENSWEAR: pieces sold only for the masculine body (and the neutral
//   one, which can buy everything).
// - WOMENS / WOMENS_NAME: what the store leaves out for the masculine
//   body (skirts, dresses, crop tops, heels…). Pieces a player already
//   owns stay in the wardrobe and can still be worn.
// Everything else is sold to every body.
//
// SAFE TO EDIT. [name, category, grade, style, price, the rig's slot and
// piece, colour, second colour, pattern]. Names in Indonesian: text/items.ts.
// Prices are placeholders, as the other clothes' are.
// ─────────────────────────────────────────────────────────────

import type { ClothingSource } from './clothing';

/** The rig's pieces made in a feminine cut, by slot. */
export const WOMENS: Record<string, string[]> = {
  top: ['crop_tee', 'halter', 'corset', 'racer', 'sports_bra', 'tube', 'cami', 'crop_cami', 'babydoll', 'laced_tank', 'puff_crop', 'peasant', 'blouse', 'bow_blouse', 'victorian', 'wrap_top', 'off_shoulder', 'crop_cardigan', 'crop_shirt', 'crop_hoodie', 'bikini', 'plunge', 'tie_crop', 'mesh_crop'],
  outer: ['crop_denim', 'fur', 'shrug', 'bolero'],
  bottom: ['mini', 'pleated', 'midi', 'maxi', 'leggings', 'cargo_skirt', 'tutu', 'aline', 'pleated_midi', 'wrap_skirt', 'pencil', 'long_denim', 'slit', 'tiered', 'bikini_bottom', 'hot_pants', 'micro_skirt'],
  dress: ['swimsuit', 'cutout_suit', 'bodysuit', 'cutout_dress', 'plunge_gown', 'slip', 'skater', 'gown', 'tee_dress', 'polo_dress', 'sweater_dress', 'shirt_dress', 'knit_dress', 'wrap_dress', 'lace_dress', 'bodycon', 'cocktail', 'sundress', 'tea_dress', 'boho', 'babydoll_dress', 'collar_dress', 'tennis_dress', 'halter_maxi', 'ballgown', 'pinafore', 'jumpsuit', 'wide_jumpsuit'],
  socks: ['tights', 'fishnet', 'knee'],
  shoes: ['platforms', 'heels', 'flats', 'mary_janes', 'platform_janes', 'knee_boots', 'thigh_boots', 'platform_sandals', 'strappy_heels', 'platform_heels'],
  hat: ['cat_ears', 'cat_headphones', 'sunhat', 'pillbox'],
  neck: ['choker'],
  ears: ['drops', 'stars'],
  wrist: ['bangles'],
  bag: ['purse', 'shoulder', 'baguette', 'clutch', 'heart'],
  belt: ['corset'],
  gloves: ['lace'],
  hairacc: ['bow', 'big_bow', 'pearls', 'bar', 'butterflies', 'flowers'],
  pin: ['heart'],
  warmers: ['legwarmers'],
  glasses: ['cateye', 'heart'],
};
/** The same by a word in the English name (menswear itself is never left out). */
export const WOMENS_NAME = /dress|skirt|gown|crop|\bcami\b|corset|heels|blouse|bows?\b|tights|leg warmers|bra\b|thigh-high/i;

const M = (name: string, slot: ClothingSource['slot'], grade: ClothingSource['grade'], style: string, price: number, piece: string, colour: string, second = '#f4efe8', pattern = 'solid'): ClothingSource => {
  const [s, p] = piece.split('.');
  return { id: `m-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name, slot, grade, style, price, neon: [s, p, colour, second, pattern] };
};

export const MENSWEAR: ClothingSource[] = [
  // Tops
  M('Heavy cotton tee, black', 'Tops', 'Basic', 'minimalist', 18, 'top.big_tee', '#2b2433'),
  M('Boxy pocket tee', 'Tops', 'Basic', 'casual', 20, 'top.big_tee', '#7f9a74'),
  M('Henley shirt', 'Tops', 'Basic', 'vintage', 24, 'top.long_tee', '#c9a67a'),
  M('Gym tank', 'Tops', 'Basic', 'sporty', 18, 'top.tank', '#2f3a6b'),
  M('Skater long sleeve', 'Tops', 'Basic', 'streetwear', 26, 'top.layered_tee', '#2b2433', '#e8e5ee'),
  M('Lumberjack shirt', 'Tops', 'Basic', 'grunge', 28, 'top.shirt', '#a83232', '#2b2433', 'plaid'),
  M('Linen camp shirt', 'Tops', 'Basic', 'cottagecore', 26, 'top.camp_shirt', '#dfeccb', '#6b7a3f'),
  M('Garden check shirt', 'Tops', 'Basic', 'cottagecore', 28, 'top.shirt', '#6b8f5a', '#f4efe8', 'gingham'),
  M('Office shirt', 'Tops', 'Basic', 'formal', 32, 'top.shirt', '#dbe6f7', '#f4efe8'),
  M('Mechanic shirt', 'Tops', 'Basic', 'edgy', 28, 'top.camp_shirt', '#3a3742', '#c0392b'),
  M('Painter\'s work shirt', 'Tops', 'Basic', 'artsy', 26, 'top.shirt', '#3f6fd8', '#f4efe8'),
  M('Football jersey', 'Tops', 'Trendy', 'sporty', 85, 'top.jersey', '#d6334a', '#f4efe8', 'stripes'),
  M('Club rugby shirt', 'Tops', 'Trendy', 'preppy', 95, 'top.rugby', '#2f3a6b', '#f2d27a', 'stripes'),
  M('Frosted-tips mesh jersey', 'Tops', 'Trendy', 'Y2K', 90, 'top.jersey', '#8fd3f4', '#2b2433'),
  M('Bowling shirt', 'Tops', 'Trendy', 'vintage', 100, 'top.camp_shirt', '#2f9a94', '#f4efe8', 'checker'),
  M('Hawaiian shirt', 'Tops', 'Trendy', 'artsy', 90, 'top.camp_shirt', '#ff8a3d', '#f4efe8', 'floral'),
  M('Ranch shirt', 'Tops', 'Trendy', 'cottagecore', 105, 'top.western', '#a5613f', '#f4efe8', 'gingham'),
  M('Charcoal waistcoat', 'Tops', 'Trendy', 'formal', 130, 'top.waistcoat', '#4a4552'),
  M('Golf sweater vest', 'Tops', 'Trendy', 'preppy', 90, 'top.sweater_vest', '#3f6b4a', '#f2d27a', 'checker'),
  M('Merino turtleneck', 'Tops', 'Designer', 'minimalist', 1_400, 'top.turtleneck', '#3a3742'),
  // Bottoms
  M('Relaxed work pants', 'Bottoms', 'Basic', 'casual', 34, 'bottom.straight', '#8a6f4a'),
  M('Carpenter jeans', 'Bottoms', 'Basic', 'streetwear', 38, 'bottom.baggy', '#4a6a9a'),
  M('Boxing shorts', 'Bottoms', 'Basic', 'sporty', 24, 'bottom.gym_shorts', '#d6334a'),
  M('Pressed dress pants', 'Bottoms', 'Basic', 'formal', 40, 'bottom.straight', '#2f3a6b'),
  M('Cargo shorts, khaki', 'Bottoms', 'Basic', 'Y2K', 28, 'bottom.cargo_shorts', '#a99b6d'),
  M('Corduroy pants', 'Bottoms', 'Trendy', 'vintage', 100, 'bottom.straight', '#7a4a35', '#a5613f', 'stripes'),
  M('Baggy skate jeans', 'Bottoms', 'Trendy', 'grunge', 110, 'bottom.baggy', '#4a4552'),
  // One-pieces
  M('Denim work overalls', 'Dresses', 'Basic', 'cottagecore', 45, 'dress.overalls', '#4a6a9a'),
  M('Garage coveralls', 'Dresses', 'Trendy', 'streetwear', 140, 'dress.boiler_suit', '#6b7a3f'),
  M('Race-team coveralls', 'Dresses', 'Trendy', 'edgy', 160, 'dress.boiler_suit', '#c0392b', '#f4efe8'),
  // Outerwear
  M('Waxed field jacket', 'Outerwear', 'Basic', 'casual', 48, 'outer.overshirt', '#6b7a3f'),
  M('Coach jacket', 'Outerwear', 'Basic', 'streetwear', 45, 'outer.windbreaker', '#2b2433'),
  M('Football-club track jacket', 'Outerwear', 'Trendy', 'sporty', 130, 'outer.track', '#2f3a6b', '#f4efe8'),
  M('Letterman jacket', 'Outerwear', 'Trendy', 'preppy', 170, 'outer.varsity', '#7a1f2e', '#f4efe8'),
  M('Black moto jacket', 'Outerwear', 'Trendy', 'edgy', 190, 'outer.biker', '#2b2433'),
  M('Double-breasted overcoat', 'Outerwear', 'Designer', 'formal', 3_200, 'outer.peacoat', '#3a3742'),
  // Shoes
  M('Suede desert boots', 'Shoes', 'Basic', 'casual', 42, 'shoes.chelsea', '#a5744a'),
  M('Leather dress shoes', 'Shoes', 'Basic', 'formal', 48, 'shoes.oxfords', '#4a2f26'),
  M('Basketball high-tops', 'Shoes', 'Trendy', 'sporty', 150, 'shoes.hightops', '#d6334a', '#f4efe8'),
  M('Hiking boots', 'Shoes', 'Trendy', 'grunge', 145, 'shoes.boots', '#7a5a35'),
  // Socks, hats and accessories
  M('Sport crew socks', 'Legwear', 'Basic', 'sporty', 10, 'socks.crew', '#f4efe8', '#2f3a6b'),
  M('Striped tube socks', 'Legwear', 'Trendy', 'vintage', 40, 'socks.striped', '#f4efe8', '#d6334a', 'stripes'),
  M('Black snapback cap', 'Headwear', 'Basic', 'streetwear', 22, 'hat.cap', '#2b2433'),
  M('Fisherman beanie', 'Headwear', 'Basic', 'casual', 20, 'hat.beanie', '#2f3a6b'),
  M('Driver cap', 'Headwear', 'Trendy', 'vintage', 85, 'hat.peaked', '#6f5a48'),
  M('Navy silk tie', 'Accessories', 'Basic', 'formal', 24, 'neck.tie', '#2f3a6b'),
  M('Diver watch', 'Accessories', 'Trendy', 'sporty', 90, 'wrist.watch', '#2b2433', '#3f6fd8'),
  M('Leather messenger bag', 'Accessories', 'Trendy', 'preppy', 110, 'bag.crossbody', '#7a4a35'),
  M('Steel aviators', 'Accessories', 'Trendy', 'casual', 75, 'glasses.aviator', '#8a8796'),
];
