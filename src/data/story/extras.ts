// ─────────────────────────────────────────────────────────────
// THE CUTSCENES' EXTRAS: unnamed people (a clerk, somebody's nan, the
// photographers) in the tier and milestone cutscenes, in the named
// people's own look format (peopleLooks.ts).
// SAFE TO EDIT: any look here. Keep the names on the left.
// ─────────────────────────────────────────────────────────────

import { PEOPLE_LOOKS as F, type PersonLook } from '../peopleLooks';

/** body, skin tone (1–5), whose face shape to borrow, hair, clothes, beard. */
const look = (body: 'female' | 'male', tone: number, from: string, hair: PersonLook['hair'], wardrobe: string[], beard: string | null = null): PersonLook =>
  ({ body, tone, face: { ...F[from].face, beard }, hair, wardrobe });

export const EXTRAS: Record<string, PersonLook> = {
  clerk: look('female', 3, 'priya', { style: 'high_ponytail', color: 'black' }, ['polo_shirt_green', 'jeans_straight_mid', 'canvas_low_cream']),
  manager: look('male', 1, 'otto', { style: 'side_part', color: 'darkbrown' }, ['shirt_pinstripe_white', 'trousers_wide_pinstripe', 'shoes_derby_black', 'glasses_square_black', 'watch_gold_bracelet'], 'mustache'),
  security: look('male', 5, 'kofi', { style: 'buzz', color: 'black' }, ['jacket_suit_black', 'shirt_white_tie', 'pants_suit_black', 'shoes_derby_black', 'sunglasses_wayfarer'], 'beard'),
  customer: look('female', 1, 'june', { style: 'long_layered', color: 'honey' }, ['coat_long_camel', 'sweater_turtleneck_rust', 'jeans_straight_light', 'boots_chelsea_black', 'bag_crossbody_tan']),
  grandma: look('female', 2, 'hana', { style: 'curtain_bob', color: 'platinum' }, ['cardigan_grandpa_brown', 'skirt_maxi_tiered', 'flats_ballet_black', 'glasses_round_gold', 'necklace_pearls']),
  grandpa: look('male', 4, 'otto', { style: 'side_part', color: 'platinum' }, ['cardigan_grandpa_brown', 'shirt_bowling_retro', 'pants_plaid_grey', 'sneakers_retro_green', 'glasses_round_thick'], 'mustache'),
  mum: look('female', 3, 'imani', { style: 'voluminous_waves', color: 'darkbrown' }, ['sweater_turtleneck_rust', 'trousers_wide_cream', 'flats_ballet_black', 'earrings_gold_hoops']),
  fan: look('female', 4, 'kiki', { style: 'twin_tails', color: 'black' }, ['tee_oversized_daisy', 'shorts_bike_black', 'sneakers_glitter', 'bag_heart_pink', 'bracelet_kandi']),
  'fan-2': look('male', 2, 'dae', { style: 'two_block', color: 'cobalt' }, ['hoodie_sage', 'track_pants_navy', 'sneakers_chunky_black', 'headphones_over_white']),
  photographer: look('male', 3, 'theo', { style: 'man_bun', color: 'black' }, ['jacket_shell_tech', 'tee_basic_white', 'pants_cargo_tech', 'sneakers_tech_black', 'backpack_tech_black'], 'stubble'),
  coworker: look('female', 1, 'wren', { style: 'twin_braids', color: 'chestnut' }, ['tee_basic_white', 'jeans_straight_light', 'canvas_hightop_red', 'tote_canvas']),
  stranger: look('male', 5, 'dez', { style: 'short_twists', color: 'black' }, ['jacket_bomber_olive', 'tee_band_skull', 'jeans_baggy_light', 'sneakers_high_black']),
  rich: look('male', 2, 'hugo', { style: 'slick_back', color: 'platinum' }, ['jacket_suit_black', 'shirt_white_tie', 'pants_suit_black', 'oxfords_brogue_brown', 'watch_gold_bracelet', 'sunglasses_aviator'], 'mustache'),
  kid: look('female', 2, 'bea', { style: 'hime_cut', color: 'black' }, ['tee_baby_cherry', 'skirt_cargo_mini', 'socks_knee_white', 'sneakers_glitter', 'backpack_mini_lilac']),
  chef: look('male', 4, 'marcus', { style: 'short_twists', color: 'black' }, ['tee_basic_white', 'trousers_cargo_olive', 'shoes_derby_black', 'watch_sport_black']),
  // More nans, for the nan network.
  'nan-2': look('female', 5, 'imani', { style: 'voluminous_waves', color: 'platinum' }, ['sweater_turtleneck_rust', 'skirt_maxi_tiered', 'flats_ballet_black', 'glasses_square_black', 'necklace_pearls']),
  'nan-3': look('female', 3, 'priya', { style: 'side_part', color: 'platinum' }, ['blouse_bow_pink', 'trousers_wide_cream', 'flats_ballet_black', 'glasses_round_thick', 'earrings_gold_hoops']),
  'nan-4': look('female', 1, 'june', { style: 'high_ponytail', color: 'platinum' }, ['polo_shirt_green', 'skirt_maxi_tiered', 'flats_ballet_black', 'glasses_square_black', 'necklace_pearls']),
  'nan-5': look('female', 4, 'kiki', { style: 'twin_braids', color: 'platinum' }, ['cardigan_grandpa_brown', 'blouse_bow_pink', 'trousers_wide_cream', 'flats_ballet_black', 'glasses_round_gold']),
};
