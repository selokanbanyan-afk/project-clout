// ─────────────────────────────────────────────────────────────
// KIT CLOTHING (M10, ADR-028): the Character v0.3 kit pieces the
// game did not sell before, as store items across all four grades.
// Generated once from the M10 clothing list (claude/m10-clothing-list.md);
// names, grades, prices and styles were set by hand there (Dec 16).
// Belts and scarves have no slot of their own and use Jewellery (A4).
// Prices stay inside each grade's range (data/clothing.ts GRADES).
// SAFE TO EXPERIMENT with names, prices and styles; `kit` must stay a kit ID.
// ─────────────────────────────────────────────────────────────

import type { ClothingSource } from './clothing';

const K = (kit: string, name: string, slot: ClothingSource['slot'], grade: ClothingSource['grade'], style: string, price: number): ClothingSource =>
  ({ id: `k-${kit.replace(/_/g, '-')}`, name, slot, grade, style, price, kit });

export const KIT_CLOTHING: ClothingSource[] = [
  // Basic
  K('tank_ribbed_white', 'Ribbed white tank', 'Tops', 'Basic', 'minimalist', 15),
  K('tank_racer_teal', 'Teal racer tank', 'Tops', 'Basic', 'sporty', 22),
  K('tee_oversized_daisy', 'Daisy graphic tee', 'Tops', 'Basic', 'artsy', 30),
  K('tee_oversized_star', 'Washed star graphic tee', 'Tops', 'Basic', 'grunge', 30),
  K('tee_oversized_sunset', 'Retro sunset graphic tee', 'Tops', 'Basic', 'streetwear', 30),
  K('hoodie_sage', 'Sage hoodie', 'Tops', 'Basic', 'casual', 35),
  K('shirt_chambray_rolled', 'Chambray shirt', 'Tops', 'Basic', 'casual', 38),
  K('shirt_oxford_blue', 'Oxford shirt', 'Tops', 'Basic', 'preppy', 40),
  K('shorts_bike_black', 'Bike shorts', 'Bottoms', 'Basic', 'sporty', 22),
  K('shorts_denim_cutoff', 'Cut-off denim shorts', 'Bottoms', 'Basic', 'casual', 25),
  K('shorts_chino_khaki', 'Chino shorts', 'Bottoms', 'Basic', 'preppy', 32),
  K('jeans_skinny_dark', 'Dark skinny jeans', 'Bottoms', 'Basic', 'casual', 35),
  K('jeans_straight_black', 'Black straight jeans', 'Bottoms', 'Basic', 'edgy', 38),
  K('dress_tshirt_stripe', 'Striped T-shirt dress', 'Dresses', 'Basic', 'casual', 40),
  K('jacket_denim_classic', 'Classic denim jacket', 'Outerwear', 'Basic', 'casual', 40),
  K('slides_black', 'Puffy slides', 'Shoes', 'Basic', 'streetwear', 25),
  K('sandals_strappy_tan', 'Strappy tan sandals', 'Shoes', 'Basic', 'cottagecore', 28),
  K('flats_ballet_black', 'Black ballet flats', 'Shoes', 'Basic', 'minimalist', 30),
  K('sneakers_white_coral', 'White sneakers', 'Shoes', 'Basic', 'casual', 35),
  K('backpack_canvas_olive', 'Canvas backpack', 'Bags', 'Basic', 'casual', 35),
  K('bag_crossbody_tan', 'Tan crossbody bag', 'Bags', 'Basic', 'casual', 40),
  K('glasses_square_black', 'Square glasses', 'Eyewear', 'Basic', 'preppy', 30),
  K('hairclip_gold_bar', 'Gold bar clip', 'Headwear', 'Basic', 'minimalist', 15),
  K('hairbow_red', 'Satin ribbon bow', 'Headwear', 'Basic', 'cottagecore', 18),
  K('belt_leather_brown', 'Brown leather belt', 'Jewellery', 'Basic', 'casual', 20),
  K('scarf_chunky_knit', 'Chunky knit scarf', 'Jewellery', 'Basic', 'casual', 25),
  // Trendy
  K('crop_halter_black', 'Ribbed halter crop', 'Tops', 'Trendy', 'Y2K', 65),
  K('hoodie_zip_black', 'Black zip hoodie', 'Tops', 'Trendy', 'edgy', 70),
  K('crop_gingham_puff', 'Gingham puff-sleeve crop', 'Tops', 'Trendy', 'cottagecore', 75),
  K('cami_satin_black', 'Satin lace cami', 'Tops', 'Trendy', 'edgy', 80),
  K('blouse_peasant_floral', 'Floral peasant blouse', 'Tops', 'Trendy', 'cottagecore', 85),
  K('blouse_peterpan_white', 'Peter Pan collar blouse', 'Tops', 'Trendy', 'preppy', 90),
  K('sweater_turtleneck_rust', 'Ribbed turtleneck', 'Tops', 'Trendy', 'minimalist', 90),
  K('cardigan_cropped_babyblue', 'Cropped baby-blue cardigan', 'Tops', 'Trendy', 'Y2K', 95),
  K('shirt_linen_cropped', 'Cropped linen shirt', 'Tops', 'Trendy', 'minimalist', 110),
  K('sweater_cable_cream', 'Cable-knit sweater', 'Tops', 'Trendy', 'vintage', 120),
  K('sweater_mohair_lavender', 'Mohair V-neck', 'Tops', 'Trendy', 'artsy', 160),
  K('shorts_denim_black', 'Black denim shorts', 'Bottoms', 'Trendy', 'edgy', 60),
  K('skirt_aline_linen_sage', 'Sage linen skirt', 'Bottoms', 'Trendy', 'cottagecore', 70),
  K('jeans_skinny_ripped', 'Ripped skinny jeans', 'Bottoms', 'Trendy', 'grunge', 75),
  K('skirt_aline_polka', 'Polka-dot A-line skirt', 'Bottoms', 'Trendy', 'vintage', 80),
  K('skirt_pleated_tennis_lilac', 'Lilac tennis skirt', 'Bottoms', 'Trendy', 'Y2K', 80),
  K('jeans_straight_light', '90s light jeans', 'Bottoms', 'Trendy', 'vintage', 85),
  K('skirt_aline_cord', 'Corduroy A-line skirt', 'Bottoms', 'Trendy', 'vintage', 90),
  K('skirt_mini_leather', 'Faux-leather mini skirt', 'Bottoms', 'Trendy', 'edgy', 95),
  K('skirt_pleated_midi', 'Pleated midi skirt', 'Bottoms', 'Trendy', 'preppy', 100),
  K('skirt_maxi_tiered', 'Tiered boho maxi skirt', 'Bottoms', 'Trendy', 'artsy', 110),
  K('skirt_midi_floral_wrap', 'Floral wrap midi skirt', 'Bottoms', 'Trendy', 'cottagecore', 120),
  K('trousers_wide_cream', 'Cream wide trousers', 'Bottoms', 'Trendy', 'minimalist', 130),
  K('trousers_wide_rust', 'Rust wide trousers', 'Bottoms', 'Trendy', 'artsy', 130),
  K('overalls_denim', 'Denim overalls', 'Dresses', 'Trendy', 'casual', 95),
  K('sundress_gingham_yellow', 'Gingham sundress', 'Dresses', 'Trendy', 'cottagecore', 110),
  K('overalls_cord_pinafore', 'Corduroy pinafore', 'Dresses', 'Trendy', 'vintage', 120),
  K('dress_babydoll_pink', 'Pink babydoll dress', 'Dresses', 'Trendy', 'Y2K', 140),
  K('jumpsuit_utility_khaki', 'Utility jumpsuit', 'Dresses', 'Trendy', 'streetwear', 150),
  K('dress_midi_wrap', 'Wrap midi dress', 'Dresses', 'Trendy', 'cottagecore', 170),
  K('jacket_denim_classic_washed', 'Light-wash denim jacket', 'Outerwear', 'Trendy', 'vintage', 85),
  K('overshirt_sage_cord', 'Sage corduroy overshirt', 'Outerwear', 'Trendy', 'casual', 90),
  K('track_jacket_retro', 'Retro track jacket', 'Outerwear', 'Trendy', 'sporty', 110),
  K('cardigan_long_grey', 'Long grey cardigan', 'Outerwear', 'Trendy', 'minimalist', 120),
  K('jacket_oversized_shacket', 'Check shacket', 'Outerwear', 'Trendy', 'grunge', 120),
  K('jacket_denim_cropped_black', 'Cropped black denim jacket', 'Outerwear', 'Trendy', 'edgy', 130),
  K('jacket_oversized_windbreaker', 'Colour-block windbreaker', 'Outerwear', 'Trendy', 'streetwear', 140),
  K('blazer_check_grey', 'Grey check blazer', 'Outerwear', 'Trendy', 'preppy', 180),
  K('coat_puffer_cream', 'Cropped cream puffer', 'Outerwear', 'Trendy', 'streetwear', 190),
  K('flats_maryjane_red', 'Red Mary Janes', 'Shoes', 'Trendy', 'vintage', 85),
  K('loafers_brown', 'Penny loafers', 'Shoes', 'Trendy', 'preppy', 95),
  K('sneakers_chunky_black', 'Black dad sneakers', 'Shoes', 'Trendy', 'streetwear', 130),
  K('canvas_hightop_red', 'Red canvas high-tops', 'Shoes', 'Trendy', 'vintage', 70),
  K('boots_chelsea_brown', 'Chelsea boots', 'Shoes', 'Trendy', 'minimalist', 180),
  K('backpack_mini_lilac', 'Lilac mini backpack', 'Bags', 'Trendy', 'Y2K', 90),
  K('earrings_star_dangle', 'Star dangle earrings', 'Jewellery', 'Trendy', 'Y2K', 60),
  K('choker_velvet', 'Velvet choker', 'Jewellery', 'Trendy', 'grunge', 60),
  K('watch_sport_black', 'Sport watch', 'Jewellery', 'Trendy', 'sporty', 150),
  K('beret_red', 'Wool beret', 'Headwear', 'Trendy', 'artsy', 70),
  K('sunhat_straw', 'Straw sun hat', 'Headwear', 'Trendy', 'cottagecore', 75),
  K('headphones_over_white', 'White over-ear headphones', 'Headwear', 'Trendy', 'streetwear', 180),
  K('headphones_cat_pink', 'Cat-ear headphones', 'Headwear', 'Trendy', 'Y2K', 200),
  K('headband_velvet', 'Velvet headband', 'Headwear', 'Trendy', 'preppy', 60),
  K('hairclips_pearl', 'Pearl hair clips', 'Headwear', 'Trendy', 'Y2K', 65),
  K('belt_chain_silver', 'Chain belt', 'Jewellery', 'Trendy', 'grunge', 60),
  K('belt_corset_black', 'Corset belt', 'Jewellery', 'Trendy', 'edgy', 90),
  // Designer
  K('shirt_pinstripe_white', 'Pinstripe shirt and tie', 'Tops', 'Designer', 'formal', 1100),
  K('blouse_satin_wrap', 'Satin wrap blouse', 'Tops', 'Designer', 'formal', 1200),
  K('shirt_satin_black', 'Black satin shirt', 'Tops', 'Designer', 'formal', 1400),
  K('skirt_midi_satin', 'Satin slip midi skirt', 'Bottoms', 'Designer', 'formal', 1300),
  K('skirt_maxi_black_slit', 'Black slit maxi skirt', 'Bottoms', 'Designer', 'formal', 1600),
  K('trousers_wide_pinstripe', 'Pinstripe wide trousers', 'Bottoms', 'Designer', 'formal', 1800),
  K('skirt_mini_tweed', 'Tweed mini skirt', 'Bottoms', 'Designer', 'preppy', 2200),
  K('dress_midi_knit', 'Ribbed knit midi dress', 'Dresses', 'Designer', 'minimalist', 1500),
  K('dress_slip_mini_black', 'Satin slip mini dress', 'Dresses', 'Designer', 'edgy', 1900),
  K('dress_sequin_mini', 'Sequin party mini', 'Dresses', 'Designer', 'Y2K', 3200),
  K('coat_peacoat_navy', 'Navy peacoat', 'Outerwear', 'Designer', 'preppy', 2200),
  K('jacket_leather_bomber', 'Leather bomber', 'Outerwear', 'Designer', 'vintage', 2600),
  K('blazer_camel_oversized', 'Oversized camel blazer', 'Outerwear', 'Designer', 'formal', 2900),
  K('coat_long_camel', 'Long camel wool coat', 'Outerwear', 'Designer', 'minimalist', 3800),
  K('shoes_derby_black', 'Derby shoes', 'Shoes', 'Designer', 'formal', 1300),
  K('heels_pump_burgundy', 'Burgundy pumps', 'Shoes', 'Designer', 'formal', 2100),
  K('boots_knee_cognac', 'Knee-high cognac boots', 'Shoes', 'Designer', 'formal', 3400),
  K('bag_shoulder_black', 'Black leather shoulder bag', 'Bags', 'Designer', 'formal', 2500),
  K('earrings_pearl_drop', 'Pearl drop earrings', 'Jewellery', 'Designer', 'formal', 1400),
  K('necklace_pearls', 'Pearl strand', 'Jewellery', 'Designer', 'formal', 2800),
  // Couture
  K('jumpsuit_black_wideleg', 'Evening wide-leg jumpsuit', 'Dresses', 'Couture', 'formal', 24000),
  K('dress_maxi_satin_rust', 'Satin halter maxi', 'Dresses', 'Couture', 'formal', 28000),
  K('dress_cocktail_offshoulder', 'Off-shoulder cocktail dress', 'Dresses', 'Couture', 'formal', 36000),
  K('watch_gold_bracelet', 'Gold bracelet watch', 'Jewellery', 'Couture', 'formal', 22000),
];

/** Kit art for the items that existed before M10 (A3). "close" pieces stand in until exact art exists. */
export const KIT_ART: Record<string, string> = {
  'white-tee': 'tee_basic_white',
  'striped-tee': 'tee_breton_stripe',
  'jeans': 'jeans_straight_mid',
  'joggers': 'track_pants_navy', // close: track pants with stripes
  'sundress': 'sundress_blue_floral',
  'hoodie': 'hoodie_heather_grey',
  'canvas-shoes': 'canvas_low_cream',
  'hoop-earrings': 'earrings_gold_hoops',
  'round-glasses': 'glasses_round_gold',
  'beanie': 'beanie_mustard',
  'baby-tee': 'crop_baby_tee',
  'denim-mini': 'skirt_mini_denim',
  'platform-sneakers': 'sneakers_chunky_pink', // close: chunky sneakers, no platform
  'prairie-dress': 'dress_maxi_boho', // close: tiered boho maxi
  'plaid-flannel': 'shirt_flannel_plaid', // close: exact (kit draws it as a top)
  'combat-boots': 'boots_combat_black',
  'tinted-shades': 'sunglasses_cateye', // close: black cat-eye, not tinted
  'baguette-bag': 'bag_baguette_lilac',
  'tennis-skirt': 'skirt_pleated_tennis',
  'chain-necklace': 'necklace_gold_chain',
  'knit-cardigan': 'cardigan_chunky_cream',
  'cardigan-vest': 'cardigan_vneck_mustard', // close: a cardigan with sleeves, not a vest
  'cargo-pants': 'trousers_cargo_olive',
  'polo-shirt': 'polo_shirt_green',
  'tea-dress': 'dress_tea_floral',
  'oversized-hoodie': 'hoodie_oversized_pink', // close: pastel hoodie with no logo
  'pleated-skirt': 'skirt_pleated_tartan',
  'leather-jacket': 'jacket_leather_biker', // close: biker jacket, not cropped
  'designer-blazer': 'blazer_black_tailored',
  'designer-heels': 'heels_strappy_black',
  'couture-gown': 'gown_emerald_ball',
  'sunny-soda-cap': 'cap_baseball_navy', // close: plain navy cap, no logo
  'edgewave-shades': 'sunglasses_aviator', // close: gold aviators
  'van-basic-shirt': 'tee_ribbed_cream', // close: ribbed tee
  'van-bucket-hat': 'bucket_hat_check',
  'van-statement-sunglasses': 'sunglasses_cateye', // close: shares art with Tinted shades
  'van-silk-scarf': 'scarf_silk_neck',
  'van-velvet-blazer': 'blazer_tailored_burgundy', // close: burgundy blazer, not velvet
  'van-gold-chain': 'necklace_gold_chain', // close: shares art with Chain necklace
};
