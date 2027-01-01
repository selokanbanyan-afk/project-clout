import { FOR_ALL } from './moreClothes';
import { describe, expect, it } from 'vitest';
import { TRENDY_RAIL } from '../config/contentConfig';
import { MENSWEAR, WOMENS } from './menswear';
import { CLOTHING, WARDROBE_SLOTS, findClothing, inStock, itemStyles, neonPieceOf, soldFor, trendyRail } from './clothing';
import { starterChoices, starterFor, randomStarter, DEFAULT_STARTER } from './character';

const TRENDS_STYLES = ['casual', 'vintage', 'streetwear', 'cottagecore', 'grunge', 'sporty', 'y2k', 'minimalist', 'preppy', 'artsy', 'edgy', 'formal'];
const men = CLOTHING.filter((c) => soldFor(c, 'masculine') && !c.notForSale && !c.rarity);

describe('clothes by body (ADR-111)', () => {
  it('every menswear piece is in the lists once, drawn by the rig, and never sold to the feminine body', () => {
    for (const m of MENSWEAR) {
      expect(CLOTHING.filter((c) => c.id === m.id), m.name).toHaveLength(1);
      const c = findClothing(m.id)!;
      expect(neonPieceOf(c), m.name).toBeTruthy();
      expect(soldFor(c, 'masculine') && soldFor(c, 'neutral') && !soldFor(c, 'feminine'), m.name).toBe(true);
    }
    expect(new Set(CLOTHING.map((c) => c.name)).size).toBe(CLOTHING.length);
  });
  it('the masculine store has no skirts, dresses or other pieces in a feminine cut', () => {
    for (const c of men.filter((c) => !FOR_ALL.some((x) => x.id === c.id))) { const p = neonPieceOf(c); if (p) expect(WOMENS[p[0]] ?? [], c.name).not.toContain(p[1]); }
    expect(men.some((c) => /skirt|dress$|gown|heels|crop top|\bbra\b/i.test(c.name))).toBe(false);
  });
  it('has something in every category, and a Basic piece for every style, always in stock', () => {
    for (const slot of WARDROBE_SLOTS) expect(men.filter((c) => c.slot === slot && c.grade === 'Basic').length, slot).toBeGreaterThan(1);
    for (const style of TRENDS_STYLES) expect(men.filter((c) => c.grade === 'Basic' && ['Tops', 'Bottoms'].includes(c.slot) && itemStyles(c).includes(style)).length, style).toBeGreaterThan(1);
  });
  it('the weekly rail holds only what that body is sold', () => {
    for (let d = 1; d < 80; d += 7) for (const body of ['masculine', 'feminine', 'neutral']) {
      const rail = trendyRail(d, body);
      expect(rail).toHaveLength(TRENDY_RAIL.size);
      for (const id of rail) { expect(soldFor(findClothing(id)!, body), id).toBe(true); expect(inStock(findClothing(id)!, d, body)).toBe(true); }
    }
  });
  it('the starter outfit follows the body', () => {
    for (const c of starterChoices('masculine')) for (const id of c.items) expect(soldFor(findClothing(id)!, 'masculine'), id).toBe(true);
    expect(starterFor(DEFAULT_STARTER, 'masculine')).toEqual(DEFAULT_STARTER);
    expect(starterFor({ ...DEFAULT_STARTER, Shoes: 'k-flats-ballet-black' }, 'masculine').Shoes).toBe('m-suede-desert-boots');
    expect(starterFor({ ...DEFAULT_STARTER, Shoes: 'm-suede-desert-boots' }, 'feminine').Shoes).toBe('k-flats-ballet-black');
    expect(starterChoices('masculine').map((c) => c.slot)).toEqual(Object.keys(randomStarter(Math.random, 'masculine')));
  });
});
