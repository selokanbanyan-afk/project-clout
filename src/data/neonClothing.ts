// ─────────────────────────────────────────────────────────────
// NEON CLOTHING (M12-4, decision M12-D9): every wearable piece the
// Neon rig draws that no older item uses, sold in two fixed
// colourways: a Basic one in a quiet colour and a Trendy one in a
// bold colour (with a pattern on clothes). Drawn straight from the
// rig (`neon`), no converter.
// PLACEHOLDERS (OPEN): names, colourways, styles, grades and prices.
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { ClothingItem, WardrobeSlot } from './clothing';
import { KIT_NEON, NEON_PIECES } from './neonLook';

const QUIET: [string, string][] = [['Black', '#2b2433'], ['Cream', '#f4efe8'], ['Navy', '#2f3a6b'], ['Grey', '#8a8796'], ['Brown', '#7a4a35'], ['Olive', '#6b7a3f']];
const BOLD: [string, string][] = [['Hot pink', '#f2487a'], ['Cobalt', '#3f6fd8'], ['Lime', '#9ad04a'], ['Lilac', '#b48ae0'], ['Tangerine', '#ff8a3d'], ['Teal', '#2f9a94'], ['Cherry', '#d6334a']];
const PATTERNS = ['stripes', 'plaid', 'dots', 'checker', 'floral', 'leopard', 'gingham', 'tiedye', 'star', 'heart'];
const PATTERNED = new Set(['top', 'outer', 'bottom', 'dress']);

const ACCESSORY = new Set(['bag', 'neck', 'ears', 'wrist', 'rings', 'glasses', 'hairacc', 'piercing', 'pin', 'belt', 'gloves', 'warmers', 'wings']);
const CATEGORY: Record<string, WardrobeSlot> = { top: 'Tops', outer: 'Outerwear', bottom: 'Bottoms', dress: 'Dresses', socks: 'Legwear', shoes: 'Shoes', hat: 'Headwear' };
const BASIC_PRICE: Record<string, number> = { top: 22, outer: 45, bottom: 32, dress: 42, socks: 10, shoes: 35, hat: 22 };
const SLOT_STYLE: Record<string, string> = { top: 'casual', outer: 'streetwear', bottom: 'casual', dress: 'cottagecore', socks: 'casual', shoes: 'casual', hat: 'streetwear', glasses: 'artsy', wings: 'Y2K' };
/** A style by a word in the piece's id, else by slot. */
const WORD_STYLE: [RegExp, string][] = [
  // Preview 8: swimwear and revealing pieces.
  [/bikini|swim|trunks|rash_guard|spring_suit|stringer/, 'sporty'], [/plunge_gown/, 'formal'], [/plunge|mesh|cutout|bodysuit/, 'edgy'], [/micro|hot_pants|tie_crop/, 'Y2K'], [/open_shirt/, 'casual'],
  [/corset|biker|spiked|studded|fishnet|creeper|skull|chain|leather|combat/, 'edgy'], [/hoodie|cargo|baggy|parachute|track|puffer|cap|hightop|bomber|windbreaker/, 'streetwear'],
  [/blazer|shirt|oxford|loafer|tie|pleated|polo|cardigan|argyle/, 'preppy'], [/gown|cocktail|silk|heel|clutch|pearl|suit|tux/, 'formal'],
  [/jersey|joggers|legging|sneaker|tank|tennis|sport/, 'sporty'], [/maxi|midi|floral|sunhat|knit|sweater|mary/, 'cottagecore'],
  [/crop|platform|butterfl|baby|halter|heart|star|kandi|bow/, 'Y2K'], [/ringer|flare|vest|denim|bucket|beret/, 'vintage'], [/grunge|ripped|flannel|beanie|band/, 'grunge'],
];
const title = (id: string) => (id.charAt(0).toUpperCase() + id.slice(1)).replace(/_/g, ' ');

function styleOf(slot: string, piece: string): string {
  return WORD_STYLE.find(([re]) => re.test(piece))?.[1] ?? SLOT_STYLE[slot] ?? 'casual';
}

/** The new items, given the v0.6 pieces the game already sells (their Neon pieces are skipped). */
export function neonClothing(soldKits: string[]): ClothingItem[] {
  const used = new Set(soldKits.map((k) => KIT_NEON[k]).filter(Boolean).map(([slot, piece]) => `${slot}.${piece}`));
  return Object.entries(NEON_PIECES).flatMap(([slot, list]) => list
  .filter((piece) => !used.has(`${slot}.${piece}`))
  .flatMap((piece, i): ClothingItem[] => {
    const accessory = ACCESSORY.has(slot);
    const where = accessory ? { slot: 'Accessories' as const, part: slot } : { slot: CATEGORY[slot] };
    const basic = accessory ? 15 : BASIC_PRICE[slot] ?? 20;
    const style = styleOf(slot, piece);
    const [qn, qc] = QUIET[(i + slot.length) % QUIET.length];
    const [bn, bc] = BOLD[(i + slot.length) % BOLD.length];
    const pattern = PATTERNED.has(slot) ? PATTERNS[(i + slot.length) % PATTERNS.length] : 'solid';
    return [
      { id: `n-${slot}-${piece}-${qn.toLowerCase().replace(/ /g, '-')}`.replace(/_/g, '-'), name: `${title(piece)}, ${qn.toLowerCase()}`, ...where, grade: 'Basic', style, price: basic, neon: [slot, piece, qc, '#f4efe8', 'solid'] },
      { id: `n-${slot}-${piece}-${bn.toLowerCase().replace(/ /g, '-')}`.replace(/_/g, '-'), name: `${title(piece)}, ${bn.toLowerCase()}`, ...where, grade: 'Trendy', style, price: basic * 4, neon: [slot, piece, bc, '#f4efe8', pattern] },
    ];
  }));
}
