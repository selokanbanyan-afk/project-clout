// ─────────────────────────────────────────────────────────────
// HOW CLOTHES FIT TOGETHER (ADR-113): the rig draws every piece at
// its own width and length, whatever is worn with it. Here the piece
// underneath gives way: a loose top is tucked in under overalls, is
// never wider than the jacket over it, and doesn't hide a short skirt.
// The sleeves stay as loose as they are. Only the drawing changes.
//
// The numbers are the rig's own units: `loose` is how far a piece
// stands off the body, `end` how far down it goes (1 = waist,
// 2 = hips), `skirt` and `t` how much of the leg is covered.
// ─────────────────────────────────────────────────────────────

/** A top, dress top or jacket as the rig describes it. */
export type Cut = { end: number; loose: number; start?: number; sleeve?: number; sw?: number; flare?: number; crop?: number; closed?: number; long?: number; [detail: string]: unknown };
/** Trouser legs or a skirt. */
export type Low = { skirt?: number; flare?: number; r?: number[]; t?: number; over?: number; brief?: unknown; [detail: string]: unknown };
/** What the rig's `worn()` returns: everything worn, and which piece gives the sleeves. */
export type Worn = {
  dress?: { over?: number; top?: Cut; bottom: Low } | undefined;
  top: Cut; topItem?: unknown; topSlot?: string; bare?: boolean;
  outer?: Cut | undefined; low: Low; lowItem?: unknown; lowSlot?: string; peek?: unknown;
  arm: [Cut, unknown, string];
  [rest: string]: unknown;
};

/** The pieces themselves (color, pattern), for a vest. */
export type WornItems = { outer?: unknown; dress?: unknown };

/** Under a vest: a top is this much narrower than it, and shows at most this much below it (a tucked top: not at all). */
const UNDER_VEST = { inside: 0.4, below: 0.4 };
/** Under a bib: the body of a loose top puffs out this much over the waistband, and ends just below it. */
const UNDER_BIB = { puff: 1, end: 1.3 };
/** Under a jacket: this much narrower than it, and showing at most this much below it. */
const UNDER_JACKET = { inside: 0.5, below: 0.45 };
/** A jacket ending above this (bolero, shrug, cropped denim) leaves the top's own shape below it: only its width is held in, to no less than `loose`. */
const SHORT_JACKET = { end: 1.2, loose: 1 };
/** Over a short skirt or very short shorts: a top ends here, so they can be seen. */
const SHORT = { skirt: 0.3, legs: 0.3, end: 1.75 };

/** A top tucked in under overalls or a pinafore. */
function tucked(t: Cut): Cut {
  // `crop` keeps the rig from drawing the sides straight down from the chest (and its long folds).
  return { ...t, loose: Math.min(t.loose, UNDER_BIB.puff), end: Math.min(t.end, UNDER_BIB.end), crop: 1, flare: 0, knot: 0, ruffle: 0, cuff: 0 };
}

/** A top or dress top under a jacket. */
function under(t: Cut, outer: Cut, joined: boolean): Cut {
  const short = outer.end < SHORT_JACKET.end;
  const loose = Math.min(t.loose, short ? Math.max(SHORT_JACKET.loose, outer.loose - UNDER_JACKET.inside) : outer.loose - UNDER_JACKET.inside);
  // A dress top joins its skirt, so its length stays.
  const end = joined || outer.long || short ? t.end : Math.min(t.end, outer.end + (outer.closed ? 0 : UNDER_JACKET.below));
  return { ...t, loose, end, flare: Math.min(t.flare ?? 0, loose) };
}

/**
 * A vest (ADR-114): the rig's outerwear is open at the front, so a vest is drawn the way the rig draws a top over the
 * undergarment (`peek`), with the real top in the undergarment's place. Its neck, buttons and pattern are a top's, and
 * the sleeves are those of the piece underneath. It goes over the bib of overalls.
 */
function withVest(w: Worn, vest: Cut, items: WornItems): Worn {
  const bodied = w.dress && !w.dress.over ? w.dress : undefined; // a dress, jumpsuit or coveralls
  const inner = bodied?.top ?? (w.dress ? tucked(w.top) : w.top), innerItem = bodied ? items.dress : w.topItem;
  const fitted: Cut = {
    ...inner, loose: Math.min(inner.loose, vest.loose - UNDER_VEST.inside), flare: 0, knot: 0,
    end: bodied ? inner.end : Math.min(inner.end, vest.end + (inner.tuck ? 0 : UNDER_VEST.below)),
  };
  return {
    ...w, top: vest, topItem: items.outer, topSlot: 'outer', bare: false, outer: undefined,
    peek: w.bare && !bodied ? null : [fitted, innerItem],
    dress: undefined, // its skirt or legs are in `low`; the vest covers the rest
  };
}

/** What is worn, with each piece fitted to the one over it. */
export function fitLayers(w: Worn, items: WornItems = {}): Worn {
  if (w.outer?.vest) return withVest(w, w.outer, items);
  const { dress, outer, low } = w;
  let top = w.top, dressTop = dress?.top;
  if (dress?.over) top = tucked(top);
  else if (!dress && ((low.skirt && low.skirt <= SHORT.skirt) || (low.t && low.t <= SHORT.legs))) top = { ...top, end: Math.min(top.end, SHORT.end) };
  if (outer) {
    top = under(top, outer, false);
    if (dressTop) dressTop = under(dressTop, outer, true);
  }
  // `arm` keeps the piece as it was: wide sleeves stay wide.
  return { ...w, top, dress: dress && dressTop !== dress.top ? { ...dress, top: dressTop } : dress };
}
