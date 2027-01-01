import { describe, expect, it } from 'vitest';
import { CUTS } from '../character/moreCuts';
import { OVER_TOP } from './clothingCuts';
import { CLOTHING, WARDROBE_SLOTS, findClothing, fitsBody, inStock, neonPieceOf, putOn, soldFor, tidyOutfit, wornOverTop } from './clothing';
import { kitWardrobe } from './character';
import { FOR_ALL, FOR_MEN, FOR_WOMEN } from './moreClothes';
import { NEON_PIECES } from './neonLook';

const RANGE = { Basic: [15, 60], Trendy: [60, 200], Premium: [150, 900], Designer: [1_000, 5_000], Couture: [20_000, 100_000] } as const;
const sold = (body: string, grade: string) => CLOTHING.filter((c) => c.grade === grade && !c.notForSale && !c.rarity && soldFor(c, body));

describe('more clothes (ADR-112)', () => {
  it('every piece exists in the rig, fits who it is sold to, and its price is in its grade', () => {
    const lists = [[FOR_ALL, ['masculine', 'feminine', 'neutral']], [FOR_MEN, ['masculine', 'neutral']], [FOR_WOMEN, ['feminine', 'neutral']]] as const;
    for (const [list, bodies] of lists) for (const row of list) {
      const c = findClothing(row.id)!, [slot, piece] = neonPieceOf(c)!;
      if (!(slot === 'dress' && piece in CUTS)) expect(NEON_PIECES[slot], c.name).toContain(piece);
      for (const body of ['masculine', 'feminine', 'neutral']) expect(soldFor(c, body), `${c.name} ${body}`).toBe((bodies as readonly string[]).includes(body));
      for (const body of bodies) expect(fitsBody(c, body), c.name).toBe(true);
      expect(c.price, c.name).toBeGreaterThanOrEqual(RANGE[c.grade][0]);
      expect(c.price, c.name).toBeLessThanOrEqual(RANGE[c.grade][1]);
    }
    expect(new Set(CLOTHING.map((c) => c.id)).size).toBe(CLOTHING.length);
    expect(new Set(CLOTHING.map((c) => c.name)).size).toBe(CLOTHING.length);
  });
  it('every body can spend hundreds of dollars from the start, and has real choice in Designer and Couture', () => {
    for (const body of ['masculine', 'feminine']) {
      const premium = sold(body, 'Premium');
      for (const slot of WARDROBE_SLOTS) expect(premium.filter((c) => c.slot === slot).length, `${body} ${slot}`).toBeGreaterThan(0);
      expect(premium.every((c) => inStock(c, 1, body))).toBe(true);
      expect(sold(body, 'Designer').length, body).toBeGreaterThanOrEqual(35);
      expect(sold(body, 'Couture').length, body).toBeGreaterThanOrEqual(14);
    }
  });
});

describe('overalls go over a top (ADR-112)', () => {
  const tee = 'white-tee', jeans = 'jeans', overalls = 'm-denim-work-overalls';
  it('overalls and pinafores take off the bottom only; a top goes under them', () => {
    for (const id of [overalls, 'k-overalls-denim', 'k-overalls-cord-pinafore', 'k-dress-pinafore-plaid'].filter((x) => findClothing(x))) {
      expect(wornOverTop(findClothing(id)), id).toBe(true);
      expect(putOn({ Tops: tee, Bottoms: jeans }, 'Dresses', id)).toEqual({ Tops: tee, Dresses: id });
      expect(putOn({ Dresses: id }, 'Tops', tee)).toEqual({ Tops: tee, Dresses: id });
      expect(putOn({ Tops: tee, Dresses: id }, 'Bottoms', jeans)).toEqual({ Tops: tee, Bottoms: jeans });
      expect(tidyOutfit({ Tops: tee, Dresses: id })).toEqual({ Tops: tee, Dresses: id });
      expect(kitWardrobe({ Tops: tee, Dresses: id })).toHaveLength(2);
    }
  });
  it('the added cuts with a bib do the same, and a romper replaces both', () => {
    for (const [id, cut] of Object.entries(CUTS)) expect(OVER_TOP.includes(id), id).toBe(Boolean(cut.over));
  });
  it('a sundress still takes off both, and so do coveralls', () => {
    for (const id of ['sundress', 'm-garage-coveralls']) {
      expect(putOn({ Tops: tee, Bottoms: jeans }, 'Dresses', id)).toEqual({ Dresses: id });
      expect(putOn({ Dresses: id }, 'Tops', tee)).toEqual({ Tops: tee });
    }
  });
});
