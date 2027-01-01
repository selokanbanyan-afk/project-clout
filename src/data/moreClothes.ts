// ─────────────────────────────────────────────────────────────
// MORE CLOTHES (v0.9, ADR-112): more colors of everyday pieces, the
// Premium grade (hundreds of dollars), and more Designer and Couture.
//
// Three lists, by who the store sells them to (the neutral body can
// buy all three): FOR_ALL, FOR_MEN (masculine) and FOR_WOMEN (feminine).
// SAFE TO EDIT. Each row: [name, category, grade, style, price, the rig's
// slot and piece, color, second color, pattern]. 'star' and 'heart' are one picture on a top's chest; 'stars'
// and 'hearts' cover a one-piece, pants or a jacket (character/moreCuts.ts). Names in Indonesian:
// text/items.ts ("Piece, color" needs only the piece there).
// Prices are placeholders, as the other clothes' are.
// ─────────────────────────────────────────────────────────────

import type { ClothingSource } from './clothing';

const HEX: Record<string, string> = {
  black: '#2b2433', white: '#f7f6f8', cream: '#f4efe8', navy: '#2f3a6b', grey: '#8a8796', charcoal: '#4a4552', brown: '#7a4a35', tan: '#c9a67a', olive: '#6b7a3f', 'forest green': '#3f6b4a',
  sage: '#a9bf9a', cobalt: '#3f6fd8', 'sky blue': '#8fc4f0', 'light blue': '#8fb0d8', red: '#c8323f', burgundy: '#7a1f2e', rust: '#b5583a', mustard: '#dba63d', 'light pink': '#f7b8d0', 'hot pink': '#f2487a', lilac: '#b48ae0', purple: '#6b4a9a', orange: '#ff8a3d', teal: '#2f9a94',
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');

type Slot = ClothingSource['slot'];
type Grade = ClothingSource['grade'];
const list = (prefix: string) => {
  /** One piece. */
  const one = (name: string, slot: Slot, grade: Grade, style: string, price: number, piece: string, color: string, second = '#f4efe8', pattern = 'solid'): ClothingSource => {
    const [s, p] = piece.split('.');
    return { id: `${prefix}-${slug(name)}`, name, slot, grade, style, price, neon: [s, p, HEX[color] ?? color, HEX[second] ?? second, pattern] };
  };
  /** The same piece in several colors: "Name, color". */
  const colors = (name: string, slot: Slot, grade: Grade, style: string, price: number, piece: string, names: string[], second?: string, pattern?: string) =>
    names.map((c) => one(`${name}, ${c}`, slot, grade, style, price, piece, c, second, pattern));
  return { one, colors };
};
const A = list('u'), M = list('mm'), W = list('w');

export const FOR_ALL: ClothingSource[] = [
  // Everyday colors
  ...A.colors('Everyday tee', 'Tops', 'Basic', 'casual', 16, 'top.tee', ['charcoal', 'navy', 'red', 'sage', 'sky blue', 'mustard']),
  ...A.colors('Ringer tee', 'Tops', 'Basic', 'vintage', 20, 'top.ringer', ['red', 'forest green', 'navy']),
  ...A.colors('Fleece hoodie', 'Tops', 'Basic', 'streetwear', 36, 'top.hoodie', ['cream', 'burgundy', 'forest green', 'navy', 'lilac']),
  ...A.colors('Crewneck sweater', 'Tops', 'Basic', 'preppy', 34, 'top.sweater', ['navy', 'cream', 'rust']),
  ...A.colors('Straight jeans', 'Bottoms', 'Basic', 'casual', 38, 'bottom.straight', ['light blue', 'charcoal', 'cream']),
  ...A.colors('Fleece joggers', 'Bottoms', 'Basic', 'sporty', 30, 'bottom.joggers', ['navy', 'burgundy', 'cream']),
  ...A.colors('Canvas sneakers', 'Shoes', 'Basic', 'casual', 32, 'shoes.sneakers', ['red', 'navy', 'forest green']),
  ...A.colors('Logo cap', 'Headwear', 'Basic', 'sporty', 20, 'hat.cap', ['cream', 'red', 'forest green']),
  ...A.colors('Ribbed beanie', 'Headwear', 'Basic', 'grunge', 18, 'hat.beanie', ['charcoal', 'rust', 'cream']),
  // Trendy
  A.one('Flame hoodie', 'Tops', 'Trendy', 'edgy', 110, 'top.hoodie', 'black', 'orange', 'tiedye'),
  A.one('Checkered skate slip-ons', 'Shoes', 'Trendy', 'streetwear', 90, 'shoes.slip_ons', 'black', 'white', 'checker'),
  A.one('Neon windbreaker', 'Outerwear', 'Trendy', 'vintage', 150, 'outer.windbreaker', 'teal', 'hot pink'),
  // Premium
  A.one('Japanese denim jeans', 'Bottoms', 'Premium', 'vintage', 280, 'bottom.straight', '#33446e', 'tan'),
  A.one('Heavyweight logo hoodie', 'Tops', 'Premium', 'streetwear', 240, 'top.hoodie', 'grey', 'black'),
  A.one('Lambswool sweater', 'Tops', 'Premium', 'cottagecore', 260, 'top.sweater', 'sage', 'cream'),
  A.one('Goose-down parka', 'Outerwear', 'Premium', 'casual', 780, 'outer.parka', 'olive', 'tan'),
  A.one('Real leather biker jacket', 'Outerwear', 'Premium', 'edgy', 650, 'outer.biker', '#3b2a2a', 'grey'),
  A.one('Tailored trench coat', 'Outerwear', 'Premium', 'minimalist', 690, 'outer.trench', 'tan', 'brown'),
  A.one('Varsity jacket with leather sleeves', 'Outerwear', 'Premium', 'preppy', 420, 'outer.varsity', 'forest green', 'cream'),
  A.one('Limited running shoes', 'Shoes', 'Premium', 'sporty', 220, 'shoes.chunky', 'white', 'orange'),
  A.one('Collector high-tops', 'Shoes', 'Premium', 'streetwear', 340, 'shoes.hightops', 'purple', 'mustard'),
  A.one('Handmade Chelsea boots', 'Shoes', 'Premium', 'minimalist', 380, 'shoes.chelsea', 'black', 'charcoal'),
  A.one('Wool bucket hat', 'Headwear', 'Premium', 'artsy', 160, 'hat.bucket', 'burgundy', 'tan'),
  A.one('Studio headphones', 'Headwear', 'Premium', 'artsy', 320, 'hat.headphones', 'cream', 'rust'),
  A.one('Silver chain', 'Accessories', 'Premium', 'edgy', 260, 'neck.chain', '#c9ccd6', '#8a8796'),
  A.one('Automatic watch', 'Accessories', 'Premium', 'formal', 680, 'wrist.watch', 'brown', '#e8c98a'),
  A.one('Leather backpack', 'Accessories', 'Premium', 'casual', 360, 'bag.backpack', 'brown', 'tan'),
  // Designer
  A.one('Designer logo tee', 'Tops', 'Designer', 'streetwear', 1_050, 'top.big_tee', 'white', 'red'),
  A.one('Cashmere hoodie', 'Tops', 'Designer', 'casual', 1_900, 'top.hoodie', 'tan', 'cream'),
  A.one('Runway sneakers', 'Shoes', 'Designer', 'sporty', 1_200, 'shoes.chunky', 'black', '#9ad04a'),
  A.one('Designer puffer', 'Outerwear', 'Designer', 'streetwear', 2_900, 'outer.puffer', '#e8c04a', 'black'),
  A.one('Shearling coat', 'Outerwear', 'Designer', 'vintage', 4_600, 'outer.sherpa', 'brown', 'cream'),
  A.one('Designer shield shades', 'Accessories', 'Designer', 'Y2K', 1_100, 'glasses.visor', 'black', 'purple'),
  // Couture
  A.one('Hand-painted couture coat', 'Outerwear', 'Couture', 'artsy', 38_000, 'outer.trench', 'cream', 'cobalt', 'tiedye'),
  A.one('Crystal biker jacket', 'Outerwear', 'Couture', 'edgy', 46_000, 'outer.biker', '#c9ccd6', '#8fc4f0', 'stars'),
  A.one('Diamond chain', 'Accessories', 'Couture', 'streetwear', 60_000, 'neck.chain', '#e6f3ff', '#8fc4f0'),
  A.one('Gold-stitched sneakers', 'Shoes', 'Couture', 'streetwear', 24_000, 'shoes.sneakers', 'white', '#e8c04a'),
  A.one('Archive runway hoodie', 'Tops', 'Couture', 'streetwear', 22_000, 'top.hoodie', 'black', 'red', 'star'),
  // Pants, overalls, socks (Jan 1)
  ...A.colors('Ripped jeans', 'Bottoms', 'Basic', 'grunge', 38, 'bottom.ripped', ['light blue', 'black', 'white']),
  ...A.colors('Side-stripe track pants', 'Bottoms', 'Basic', 'sporty', 32, 'bottom.joggers', ['black', 'cobalt', 'forest green'], 'white'),
  ...A.colors('Long denim shorts', 'Bottoms', 'Basic', 'casual', 28, 'bottom.long_shorts', ['light blue', 'charcoal', 'cream']),
  ...A.colors('Short overalls', 'Dresses', 'Basic', 'casual', 38, 'dress.short_overalls', ['light blue', 'charcoal', 'cream']),
  ...A.colors('Wide-leg overalls', 'Dresses', 'Basic', 'vintage', 40, 'dress.wide_overalls', ['navy', 'tan', 'olive']),
  ...A.colors('Cotton ankle socks', 'Legwear', 'Basic', 'casual', 15, 'socks.ankle', ['white', 'black', 'light pink', 'sky blue']),
  ...A.colors('Everyday crew socks', 'Legwear', 'Basic', 'casual', 16, 'socks.crew', ['black', 'grey', 'red', 'navy', 'forest green']),
  ...A.colors('Football socks', 'Legwear', 'Basic', 'sporty', 20, 'socks.knee', ['red', 'cobalt', 'mustard'], 'white'),
  ...A.colors('Nylon parachute pants', 'Bottoms', 'Trendy', 'streetwear', 95, 'bottom.parachute', ['black', 'sage', 'purple']),
  A.one('Green tie-dye baggy jeans', 'Bottoms', 'Trendy', 'streetwear', 120, 'bottom.baggy', 'olive', 'tan', 'tiedye'),
  A.one('Bleached flared jeans', 'Bottoms', 'Trendy', 'vintage', 115, 'bottom.flare', 'light blue', 'white', 'tiedye'),
  A.one('Checkered wide pants', 'Bottoms', 'Trendy', 'edgy', 110, 'bottom.wide', 'black', 'white', 'checker'),
  A.one('Cargo overalls', 'Dresses', 'Trendy', 'streetwear', 135, 'dress.cargo_overalls', 'olive', 'tan'),
  A.one('Cuffed work overalls', 'Dresses', 'Trendy', 'vintage', 120, 'dress.cuffed_overalls', 'rust', 'tan'),
  A.one('Flared overalls', 'Dresses', 'Trendy', 'vintage', 130, 'dress.flared_overalls', '#5671a6', 'cream'),
  A.one('Frayed short overalls', 'Dresses', 'Trendy', 'grunge', 95, 'dress.frayed_overalls', 'black', 'grey'),
  A.one('Plaid overalls', 'Dresses', 'Trendy', 'grunge', 125, 'dress.overalls', 'red', 'black', 'plaid'),
  A.one('Tie-dye overalls', 'Dresses', 'Trendy', 'artsy', 140, 'dress.wide_overalls', 'lilac', 'sky blue', 'tiedye'),
  A.one('Checkered short overalls', 'Dresses', 'Trendy', 'Y2K', 105, 'dress.short_overalls', 'black', 'hot pink', 'checker'),
  A.one('Checkered skate socks', 'Legwear', 'Trendy', 'streetwear', 60, 'socks.crew', 'white', 'black', 'checker'),
  A.one('Argyle knee socks', 'Legwear', 'Trendy', 'preppy', 65, 'socks.knee', 'burgundy', 'cream', 'argyle'),
  A.one('Heart socks', 'Legwear', 'Trendy', 'Y2K', 60, 'socks.crew', 'white', 'red', 'heart'),
  A.one('Starry knee socks', 'Legwear', 'Trendy', 'artsy', 65, 'socks.knee', 'navy', 'mustard', 'star'),
  A.one('Tie-dye socks', 'Legwear', 'Trendy', 'artsy', 65, 'socks.crew', 'sky blue', 'hot pink', 'tiedye'),
  A.one('Polka-dot socks', 'Legwear', 'Trendy', 'vintage', 60, 'socks.crew', 'mustard', 'white', 'dots'),
  A.one('Leopard socks', 'Legwear', 'Trendy', 'edgy', 70, 'socks.crew', 'tan', '#3b2430', 'leopard'),
  A.one('Daisy socks', 'Legwear', 'Trendy', 'cottagecore', 65, 'socks.knee', 'sage', 'white', 'floral'),
  A.one('Pinstripe wide-leg pants', 'Bottoms', 'Premium', 'formal', 330, 'bottom.wide', 'charcoal', 'grey', 'pinstripe'),
  A.one('Suede flared pants', 'Bottoms', 'Premium', 'vintage', 390, 'bottom.flare', 'brown', 'tan'),
  A.one('Real leather overalls', 'Dresses', 'Premium', 'edgy', 640, 'dress.overalls', '#3b2a2a', 'grey'),
  A.one('Japanese denim overalls', 'Dresses', 'Premium', 'vintage', 390, 'dress.wide_overalls', '#33446e', 'tan'),
  A.one('Ski overalls', 'Dresses', 'Premium', 'sporty', 480, 'dress.cuffed_overalls', 'cobalt', 'white'),
  A.one('Merino wool socks', 'Legwear', 'Premium', 'minimalist', 150, 'socks.crew', 'olive', 'tan'),
  A.one('Silk dress socks', 'Legwear', 'Premium', 'formal', 180, 'socks.crew', 'black', 'burgundy', 'dots'),
  A.one('Cashmere knee socks', 'Legwear', 'Premium', 'cottagecore', 220, 'socks.knee', 'cream', 'tan'),
  A.one('Designer leopard jeans', 'Bottoms', 'Designer', 'edgy', 2_400, 'bottom.baggy', 'tan', 'brown', 'leopard'),
  A.one('Designer track pants', 'Bottoms', 'Designer', 'sporty', 1_350, 'bottom.joggers', 'burgundy', '#e8c98a'),
  A.one('Designer cargo overalls', 'Dresses', 'Designer', 'streetwear', 2_300, 'dress.cargo_overalls', 'sage', 'olive'),
  A.one('Monogram overalls', 'Dresses', 'Designer', 'preppy', 2_900, 'dress.overalls', 'brown', '#e8c98a', 'argyle'),
  A.one('Designer logo socks', 'Legwear', 'Designer', 'streetwear', 1_000, 'socks.crew', 'black', '#e8c04a', 'star'),
  A.one('Monogram knee socks', 'Legwear', 'Designer', 'preppy', 1_200, 'socks.knee', 'brown', '#e8c98a', 'argyle'),
  A.one('Crystal denim overalls', 'Dresses', 'Couture', 'Y2K', 34_000, 'dress.wide_overalls', 'sky blue', 'white', 'stars'),
  A.one('Gold satin overalls', 'Dresses', 'Couture', 'artsy', 41_000, 'dress.flared_overalls', '#d8a93a', '#fff0c0', 'floral'),
  A.one('Gold-thread socks', 'Legwear', 'Couture', 'formal', 20_000, 'socks.crew', 'white', '#e8c04a', 'argyle'),
];

export const FOR_MEN: ClothingSource[] = [
  // Everyday colors
  ...M.colors('Heavy cotton tee', 'Tops', 'Basic', 'minimalist', 18, 'top.big_tee', ['white', 'charcoal', 'forest green', 'rust']),
  ...M.colors('Cotton polo', 'Tops', 'Basic', 'preppy', 26, 'top.polo', ['white', 'navy', 'burgundy', 'forest green']),
  ...M.colors('Oxford shirt', 'Tops', 'Basic', 'formal', 34, 'top.shirt', ['white', 'light pink', 'charcoal']),
  ...M.colors('Flannel shirt', 'Tops', 'Basic', 'grunge', 30, 'top.shirt', ['forest green', 'mustard', 'cobalt'], 'black', 'plaid'),
  ...M.colors('Cotton chinos', 'Bottoms', 'Basic', 'preppy', 34, 'bottom.straight', ['tan', 'olive', 'navy']),
  ...M.colors('Cargo pants', 'Bottoms', 'Basic', 'streetwear', 38, 'bottom.cargo', ['black', 'tan', 'charcoal']),
  ...M.colors('Gym shorts', 'Bottoms', 'Basic', 'sporty', 22, 'bottom.gym_shorts', ['black', 'grey', 'cobalt']),
  ...M.colors('Denim overalls', 'Dresses', 'Basic', 'casual', 48, 'dress.overalls', ['black', 'light blue']),
  ...M.colors('Coach jacket', 'Outerwear', 'Basic', 'streetwear', 45, 'outer.windbreaker', ['navy', 'forest green']),
  // Trendy
  M.one('Canvas painter overalls', 'Dresses', 'Trendy', 'artsy', 120, 'dress.overalls', 'cream', 'tan'),
  M.one('Striped railroad overalls', 'Dresses', 'Trendy', 'vintage', 130, 'dress.overalls', '#5671a6', 'cream', 'stripes'),
  M.one('Leopard camp shirt', 'Tops', 'Trendy', 'edgy', 95, 'top.camp_shirt', 'tan', 'brown', 'leopard'),
  M.one('Tie-dye surf tee', 'Tops', 'Trendy', 'artsy', 70, 'top.big_tee', 'sky blue', 'hot pink', 'tiedye'),
  // Premium
  M.one('Egyptian cotton shirt', 'Tops', 'Premium', 'formal', 220, 'top.shirt', 'white', 'light blue'),
  M.one('Silk camp shirt', 'Tops', 'Premium', 'vintage', 290, 'top.camp_shirt', 'burgundy', '#e8c98a', 'floral'),
  M.one('Merino polo', 'Tops', 'Premium', 'preppy', 210, 'top.polo', 'charcoal', 'cream'),
  M.one('Fisherman cable sweater', 'Tops', 'Premium', 'preppy', 280, 'top.sweater', 'cream', 'navy'),
  M.one('Authentic team jersey', 'Tops', 'Premium', 'sporty', 180, 'top.jersey', 'navy', 'orange', 'stripes'),
  M.one('Tweed waistcoat', 'Tops', 'Premium', 'vintage', 320, 'top.waistcoat', 'brown', 'tan', 'plaid'),
  M.one('Wool dress pants', 'Bottoms', 'Premium', 'formal', 310, 'bottom.straight', 'charcoal', 'grey'),
  M.one('Technical cargo pants', 'Bottoms', 'Premium', 'streetwear', 350, 'bottom.cargo', 'black', 'grey'),
  M.one('Fitted leather pants', 'Bottoms', 'Premium', 'edgy', 480, 'bottom.skinny', 'black', 'charcoal'),
  M.one('Selvedge denim overalls', 'Dresses', 'Premium', 'vintage', 340, 'dress.overalls', '#33446e', 'tan'),
  M.one('Racing suit', 'Dresses', 'Premium', 'sporty', 620, 'dress.boiler_suit', 'cobalt', 'white'),
  M.one('Wool blazer', 'Outerwear', 'Premium', 'formal', 590, 'outer.blazer', 'navy', '#e8c98a'),
  M.one('Suede bomber', 'Outerwear', 'Premium', 'vintage', 720, 'outer.bomber', 'tan', 'brown'),
  M.one('Waxed rain parka', 'Outerwear', 'Premium', 'grunge', 460, 'outer.parka', 'forest green', 'brown'),
  M.one('Italian leather loafers', 'Shoes', 'Premium', 'preppy', 420, 'shoes.loafers', 'brown', 'tan'),
  M.one('Patent leather oxfords', 'Shoes', 'Premium', 'formal', 450, 'shoes.oxfords', 'black', 'grey'),
  M.one('Snakeskin-print cowboy boots', 'Shoes', 'Premium', 'edgy', 560, 'shoes.cowboy', 'tan', 'black'),
  M.one('Silk tie', 'Accessories', 'Premium', 'formal', 150, 'neck.tie', 'burgundy', '#e8c98a', 'dots'),
  M.one('Leather briefcase bag', 'Accessories', 'Premium', 'formal', 520, 'bag.crossbody', 'black', 'grey'),
  // Designer
  M.one('Designer silk shirt', 'Tops', 'Designer', 'edgy', 1_600, 'top.camp_shirt', 'black', '#e8c04a', 'leopard'),
  M.one('Designer knit polo', 'Tops', 'Designer', 'preppy', 1_300, 'top.polo', 'tan', 'brown', 'checker'),
  M.one('Logo football jersey', 'Tops', 'Designer', 'sporty', 1_150, 'top.jersey', 'black', '#e8c04a', 'stripes'),
  M.one('Cashmere cable sweater', 'Tops', 'Designer', 'cottagecore', 1_800, 'top.sweater', 'light blue', 'cream'),
  M.one('Designer cargo pants', 'Bottoms', 'Designer', 'streetwear', 1_500, 'bottom.cargo', 'sage', 'olive'),
  M.one('Tuxedo pants', 'Bottoms', 'Designer', 'formal', 1_700, 'bottom.straight', 'black', 'grey'),
  M.one('Patchwork designer jeans', 'Bottoms', 'Designer', 'artsy', 2_200, 'bottom.baggy', 'light blue', 'navy', 'plaid'),
  M.one('Designer coveralls', 'Dresses', 'Designer', 'streetwear', 2_600, 'dress.boiler_suit', 'cream', 'black'),
  M.one('Velvet dinner jacket', 'Outerwear', 'Designer', 'formal', 3_800, 'outer.blazer', 'burgundy', 'black'),
  M.one('Monogram varsity jacket', 'Outerwear', 'Designer', 'preppy', 3_400, 'outer.varsity', 'black', '#e8c98a'),
  M.one('Calf leather boots', 'Shoes', 'Designer', 'grunge', 1_900, 'shoes.boots', 'black', 'charcoal'),
  M.one('Velvet slippers', 'Shoes', 'Designer', 'vintage', 1_400, 'shoes.loafers', 'purple', '#e8c04a'),
  M.one('Monogram travel bag', 'Accessories', 'Designer', 'casual', 2_800, 'bag.tote', 'brown', '#e8c98a', 'checker'),
  // Couture
  M.one('Couture tuxedo jacket', 'Outerwear', 'Couture', 'formal', 42_000, 'outer.blazer', 'black', 'white'),
  M.one('White-tie tailcoat', 'Outerwear', 'Couture', 'vintage', 55_000, 'outer.coat', 'black', '#e8c98a'),
  M.one('Gold brocade blazer', 'Outerwear', 'Couture', 'artsy', 48_000, 'outer.blazer', '#d8a93a', 'black', 'floral'),
  M.one('Embroidered silk shirt', 'Tops', 'Couture', 'vintage', 21_000, 'top.shirt', 'teal', '#e8c98a', 'floral'),
  M.one('Couture waistcoat', 'Tops', 'Couture', 'formal', 24_000, 'top.waistcoat', 'purple', '#e8c98a', 'dots'),
  M.one('Hand-tailored dress pants', 'Bottoms', 'Couture', 'formal', 23_000, 'bottom.straight', '#1f2a4a', 'grey'),
  M.one('Crystal denim jeans', 'Bottoms', 'Couture', 'Y2K', 26_000, 'bottom.baggy', 'sky blue', 'white', 'stars'),
  M.one('Couture stage suit', 'Dresses', 'Couture', 'edgy', 64_000, 'dress.boiler_suit', 'black', '#e8c04a', 'stars'),
  M.one('Bespoke leather oxfords', 'Shoes', 'Couture', 'formal', 20_000, 'shoes.oxfords', 'burgundy', 'brown'),
  // Overalls and coveralls (Jan 1)
  ...M.colors('Mechanic coveralls', 'Dresses', 'Basic', 'casual', 40, 'dress.boiler_suit', ['navy', 'grey', 'rust']),
  ...M.colors('Summer coveralls', 'Dresses', 'Basic', 'casual', 36, 'dress.romper', ['tan', 'sage', 'navy']),
  M.one('Hawaiian coveralls', 'Dresses', 'Trendy', 'artsy', 120, 'dress.romper', 'teal', 'cream', 'floral'),
  M.one('Hickory-stripe overalls', 'Dresses', 'Premium', 'vintage', 310, 'dress.cuffed_overalls', 'cream', '#33446e', 'pinstripe'),
];

export const FOR_WOMEN: ClothingSource[] = [
  // Everyday colors
  ...W.colors('Cropped tee', 'Tops', 'Basic', 'Y2K', 16, 'top.crop_tee', ['black', 'light pink', 'sky blue', 'red']),
  ...W.colors('Ribbed cami', 'Tops', 'Basic', 'casual', 16, 'top.cami', ['black', 'sage', 'light pink']),
  ...W.colors('Cotton blouse', 'Tops', 'Basic', 'cottagecore', 30, 'top.blouse', ['cream', 'sky blue', 'lilac']),
  ...W.colors('Soft leggings', 'Bottoms', 'Basic', 'sporty', 24, 'bottom.leggings', ['navy', 'burgundy', 'sage']),
  ...W.colors('Denim mini skirt', 'Bottoms', 'Basic', 'Y2K', 30, 'bottom.mini', ['black', 'light blue', 'light pink']),
  ...W.colors('Pleated skirt', 'Bottoms', 'Basic', 'preppy', 34, 'bottom.pleated', ['navy', 'burgundy', 'light pink']),
  ...W.colors('Cotton sundress', 'Dresses', 'Basic', 'cottagecore', 40, 'dress.sundress', ['sky blue', 'light pink', 'sage', 'red']),
  ...W.colors('Skater dress', 'Dresses', 'Basic', 'casual', 40, 'dress.skater', ['black', 'burgundy', 'teal']),
  ...W.colors('Denim dungarees', 'Dresses', 'Basic', 'casual', 46, 'dress.overalls', ['black', 'light pink']),
  ...W.colors('Ballet shoes', 'Shoes', 'Basic', 'cottagecore', 30, 'shoes.flats', ['light pink', 'red', 'cream']),
  // Trendy
  W.one('Strawberry sundress', 'Dresses', 'Trendy', 'cottagecore', 120, 'dress.sundress', 'light pink', 'red', 'hearts'),
  W.one('Leopard mini skirt', 'Bottoms', 'Trendy', 'edgy', 85, 'bottom.mini', 'tan', 'brown', 'leopard'),
  W.one('Checked pinafore', 'Dresses', 'Trendy', 'preppy', 115, 'dress.pinafore', 'burgundy', 'cream', 'gingham'),
  W.one('Star crop hoodie', 'Tops', 'Trendy', 'Y2K', 90, 'top.crop_hoodie', 'lilac', 'white', 'star'),
  // Premium
  W.one('Silk blouse', 'Tops', 'Premium', 'formal', 240, 'top.blouse', 'white', '#e8c98a'),
  W.one('Satin corset top', 'Tops', 'Premium', 'edgy', 280, 'top.corset', 'burgundy', 'black'),
  W.one('Cashmere wrap top', 'Tops', 'Premium', 'minimalist', 230, 'top.wrap_top', 'tan', 'cream'),
  W.one('Lace peasant blouse', 'Tops', 'Premium', 'cottagecore', 190, 'top.peasant', 'cream', 'tan'),
  W.one('Wool cardigan', 'Tops', 'Premium', 'preppy', 260, 'top.cardigan', 'light pink', 'white'),
  W.one('Satin midi skirt', 'Bottoms', 'Premium', 'minimalist', 220, 'bottom.midi', 'mustard', 'cream'),
  W.one('Leather mini skirt', 'Bottoms', 'Premium', 'edgy', 310, 'bottom.mini', 'black', 'charcoal'),
  W.one('Tailored flared pants', 'Bottoms', 'Premium', 'vintage', 290, 'bottom.flare', 'rust', 'tan'),
  W.one('Studio leggings', 'Bottoms', 'Premium', 'sporty', 150, 'bottom.leggings', 'purple', 'lilac'),
  W.one('Linen maxi dress', 'Dresses', 'Premium', 'cottagecore', 340, 'dress.boho', 'sage', 'cream', 'floral'),
  W.one('Velvet slip dress', 'Dresses', 'Premium', 'vintage', 380, 'dress.slip', 'forest green', 'black'),
  W.one('Party sequin dress', 'Dresses', 'Premium', 'Y2K', 520, 'dress.bodycon', 'hot pink', 'white', 'stars'),
  W.one('Little black dress', 'Dresses', 'Premium', 'formal', 450, 'dress.cocktail', 'black', 'charcoal'),
  W.one('White denim overalls', 'Dresses', 'Premium', 'streetwear', 330, 'dress.overalls', 'white', 'tan'),
  W.one('Faux fur jacket', 'Outerwear', 'Premium', 'Y2K', 480, 'outer.fur', 'light pink', 'white'),
  W.one('Camel wool coat', 'Outerwear', 'Premium', 'formal', 740, 'outer.coat', 'tan', 'brown'),
  W.one('Suede knee boots', 'Shoes', 'Premium', 'vintage', 430, 'shoes.knee_boots', 'brown', 'tan'),
  W.one('Satin party heels', 'Shoes', 'Premium', 'formal', 360, 'shoes.strappy_heels', 'hot pink', '#e8c98a'),
  W.one('Leather shoulder bag', 'Accessories', 'Premium', 'minimalist', 390, 'bag.shoulder', 'burgundy', '#e8c98a'),
  W.one('Freshwater pearls', 'Accessories', 'Premium', 'preppy', 270, 'neck.pearls', '#fdf6ec', '#e8dcc8'),
  // Designer
  W.one('Designer bow blouse', 'Tops', 'Designer', 'preppy', 1_450, 'top.bow_blouse', 'light pink', 'black'),
  W.one('Runway corset', 'Tops', 'Designer', 'Y2K', 2_100, 'top.corset', 'sky blue', 'white', 'floral'),
  W.one('Designer tennis skirt', 'Bottoms', 'Designer', 'sporty', 1_250, 'bottom.pleated', 'white', 'forest green'),
  W.one('Printed silk skirt', 'Bottoms', 'Designer', 'artsy', 1_750, 'bottom.midi', 'cobalt', 'orange', 'tiedye'),
  W.one('Tweed mini dress', 'Dresses', 'Designer', 'preppy', 3_300, 'dress.collar_dress', 'light pink', 'black', 'checker'),
  W.one('Designer wrap dress', 'Dresses', 'Designer', 'vintage', 2_400, 'dress.wrap_dress', 'teal', 'cream', 'leopard'),
  W.one('Designer maxi dress', 'Dresses', 'Designer', 'cottagecore', 3_600, 'dress.boho', 'cream', 'hot pink', 'floral'),
  W.one('Red-carpet jumpsuit', 'Dresses', 'Designer', 'formal', 4_200, 'dress.wide_jumpsuit', 'red', '#e8c04a'),
  W.one('Designer faux fur coat', 'Outerwear', 'Designer', 'edgy', 4_400, 'outer.fur', 'cream', 'black', 'leopard'),
  W.one('Designer platform heels', 'Shoes', 'Designer', 'Y2K', 1_600, 'shoes.platform_heels', 'purple', 'lilac'),
  W.one('Designer thigh boots', 'Shoes', 'Designer', 'edgy', 2_700, 'shoes.thigh_boots', 'black', 'charcoal'),
  W.one('Quilted chain bag', 'Accessories', 'Designer', 'formal', 4_800, 'bag.purse', 'black', '#e8c04a'),
  // Couture
  W.one('Couture ballgown', 'Dresses', 'Couture', 'cottagecore', 72_000, 'dress.ballgown', 'light pink', 'white', 'floral'),
  W.one('Midnight star gown', 'Dresses', 'Couture', 'artsy', 58_000, 'dress.gown', 'navy', '#e8c98a', 'stars'),
  W.one('Crystal mini dress', 'Dresses', 'Couture', 'Y2K', 39_000, 'dress.bodycon', '#c9ccd6', 'white', 'stars'),
  W.one('Couture tea dress', 'Dresses', 'Couture', 'vintage', 31_000, 'dress.tea_dress', 'mustard', 'burgundy', 'floral'),
  W.one('Couture tuxedo dress', 'Dresses', 'Couture', 'minimalist', 34_000, 'dress.cocktail', 'white', 'black'),
  W.one('Hand-laced couture corset', 'Tops', 'Couture', 'edgy', 27_000, 'top.corset', 'black', '#e8c04a'),
  W.one('Embroidered couture blouse', 'Tops', 'Couture', 'cottagecore', 21_000, 'top.victorian', 'cream', '#e8c98a'),
  W.one('Feather ball skirt', 'Bottoms', 'Couture', 'formal', 29_000, 'bottom.tutu', 'white', 'light pink'),
  W.one('Opera coat', 'Outerwear', 'Couture', 'formal', 52_000, 'outer.long_cardigan', 'burgundy', '#e8c04a'),
  W.one('Crystal heels', 'Shoes', 'Couture', 'formal', 23_000, 'shoes.heels', '#dff1ff', '#8fc4f0'),
  W.one('Diamond clutch', 'Accessories', 'Couture', 'formal', 36_000, 'bag.clutch', '#dff1ff', '#c9ccd6'),
  // Pinafores, rompers, tights (Jan 1)
  ...W.colors('Pleated pinafore', 'Dresses', 'Basic', 'preppy', 38, 'dress.pleated_pinafore', ['navy', 'light pink', 'charcoal']),
  ...W.colors('Midi pinafore', 'Dresses', 'Basic', 'cottagecore', 40, 'dress.midi_pinafore', ['sage', 'tan', 'light blue']),
  ...W.colors('Button romper', 'Dresses', 'Basic', 'casual', 36, 'dress.romper', ['light pink', 'sky blue', 'black']),
  ...W.colors('Soft tights', 'Legwear', 'Basic', 'casual', 18, 'socks.tights', ['white', 'burgundy', 'navy', 'brown', 'lilac']),
  ...['black', 'white', 'light pink', 'burgundy'].map((c) => W.one(`Plain thigh-high socks, ${c}`, 'Legwear', 'Basic', 'Y2K', 22, 'socks.striped', c, c)),
  W.one('Heart pinafore', 'Dresses', 'Trendy', 'Y2K', 110, 'dress.pleated_pinafore', 'hot pink', 'white', 'hearts'),
  W.one('Plaid midi pinafore', 'Dresses', 'Trendy', 'vintage', 125, 'dress.midi_pinafore', 'forest green', 'mustard', 'plaid'),
  W.one('Floral romper', 'Dresses', 'Trendy', 'cottagecore', 95, 'dress.romper', 'cream', 'red', 'floral'),
  W.one('Polka-dot tights', 'Legwear', 'Trendy', 'vintage', 60, 'socks.tights', 'black', 'grey', 'dots'),
  W.one('Heart tights', 'Legwear', 'Trendy', 'Y2K', 65, 'socks.tights', 'light pink', 'hot pink', 'heart'),
  W.one('Starry tights', 'Legwear', 'Trendy', 'edgy', 65, 'socks.tights', 'purple', 'white', 'star'),
  W.one('Pink-striped thigh-high socks', 'Legwear', 'Trendy', 'edgy', 70, 'socks.striped', 'black', 'hot pink'),
  W.one('Hot pink fishnet tights', 'Legwear', 'Trendy', 'Y2K', 60, 'socks.fishnet', 'hot pink'),
  W.one('Velvet midi pinafore', 'Dresses', 'Premium', 'vintage', 320, 'dress.midi_pinafore', 'burgundy', 'black'),
  W.one('Silk tights', 'Legwear', 'Premium', 'formal', 190, 'socks.tights', 'charcoal', 'black'),
  W.one('Pearl fishnet tights', 'Legwear', 'Premium', 'edgy', 240, 'socks.fishnet', 'cream'),
  W.one('Designer tweed pinafore', 'Dresses', 'Designer', 'preppy', 2_600, 'dress.pleated_pinafore', 'light pink', 'black', 'checker'),
  W.one('Designer logo tights', 'Legwear', 'Designer', 'streetwear', 1_100, 'socks.tights', 'black', '#e8c98a', 'argyle'),
  W.one('Couture tiered pinafore', 'Dresses', 'Couture', 'cottagecore', 33_000, 'dress.tiered_pinafore', 'cream', '#e8c98a', 'floral'),
  W.one('Embroidered couture tights', 'Legwear', 'Couture', 'artsy', 21_000, 'socks.tights', 'white', '#e8c04a', 'floral'),
];
