import { describe, expect, it } from 'vitest';
import { CT } from './characterAssets';
import type { Cut, Worn } from './layering';
import { VEST_CUTS } from '../data/clothingCuts';

type Kit = { TOPS: Record<string, Cut>; OUTER: Record<string, Cut>; DRESSES: Record<string, { over?: number; top?: Cut }> };
const rig = CT as unknown as { kit: Kit; worn: (c: unknown) => Worn };
const wear = (body: string, w: Record<string, string>) => {
  const c: Record<string, unknown> = { body, build: 'slim' };
  for (const s of ['top', 'outer', 'bottom', 'dress']) c[s] = { id: w[s] ?? 'none', color: '#e4572e', color2: '#ffd34d', pattern: 'solid' };
  return CT.normalize2(c);
};
const TOPS = Object.keys(rig.kit.TOPS), OUTER = Object.keys(rig.kit.OUTER), BODIES = ['masculine', 'feminine'], VESTS: string[] = [...VEST_CUTS];

/** Rows below the chest where the top shows outside everything worn over it, arms left out. */
function spills(c: ReturnType<typeof wear>, over: string, side: boolean): number {
  const worn = rig.worn;
  rig.worn = (x) => { const w = worn(x); return { ...w, arm: [{ end: 1, loose: 0, sleeve: 0, sw: 0 }, w.arm[1], w.arm[2]], outer: w.outer && { ...w.outer, sw: 0 } }; };
  try {
    const im = side ? CT.renderSide(c, { dir: 1, phase: 0, gait: 0 }) : CT.render(c, { style: 'neon', pose: 'stand', t: 0 });
    let rows = 0;
    for (let y = 92; y < 130; y++) {
      const row = im.slots!.slice(y * im.width, (y + 1) * im.width);
      const a = row.indexOf(over), b = row.lastIndexOf(over);
      if (a >= 0 && row.some((s, x) => s === 'top' && (x < a - 1 || x > b + 1))) rows++;
    }
    return rows;
  } finally { rig.worn = worn; }
}

describe('clothes fit together (ADR-113)', () => {
  it('no top hangs out from under overalls or a pinafore, from the front or the side', () => {
    for (const body of BODIES) for (const dress of ['overalls', 'pinafore']) for (const top of TOPS) for (const side of [false, true]) {
      // From the front the bib is narrower than the chest: only from the waist down must everything be inside.
      const w = rig.worn(wear(body, { top, dress }));
      expect(w.top.end, top).toBeLessThanOrEqual(1.3);
      if (side) expect(spills(wear(body, { top, dress }), 'dress', side), `${body} ${top} under ${dress}`).toBe(0);
    }
  });
  it('a top is never wider than the jacket over it', () => {
    for (const outer of OUTER.filter((o) => !VESTS.includes(o))) for (const top of TOPS) {
      const w = rig.worn(wear('masculine', { top, outer, bottom: 'straight' }));
      expect(w.top.loose, `${top} under ${outer}`).toBeLessThanOrEqual(Math.max(1, w.outer!.loose));
    }
  });
  it('keeps the sleeves as they are, and a top worn on its own', () => {
    for (const top of TOPS) {
      const alone = rig.worn(wear('feminine', { top, bottom: 'straight' }));
      expect(alone.top).toEqual(rig.kit.TOPS[top]);
      expect(rig.worn(wear('feminine', { top, dress: 'overalls' })).arm[0]).toEqual(rig.kit.TOPS[top]);
    }
  });
  it('a long top leaves a short skirt or very short shorts in view', () => {
    for (const bottom of ['mini', 'micro_skirt', 'hot_pants', 'cutoffs']) expect(rig.worn(wear('feminine', { top: 'big_tee', bottom })).top.end).toBeLessThan(2);
    expect(rig.worn(wear('feminine', { top: 'big_tee', bottom: 'maxi' })).top.end).toBe(rig.kit.TOPS.big_tee.end);
  });
  it('a vest goes over every top, one-piece and overalls: both can be seen, and the sleeves are the top\'s (ADR-114)', () => {
    for (const body of BODIES) for (const outer of VESTS) {
      for (const top of TOPS) {
        const c = wear(body, { top, outer, bottom: 'straight' }), w = rig.worn(c), peek = w.peek as [Cut, { id: string }];
        expect(peek[1].id, `${top} under ${outer}`).toBe(top);
        expect(peek[0].loose).toBeLessThan(w.top.loose);
        expect(w.arm[0]).toEqual(rig.kit.TOPS[top]);
      }
      for (const dress of Object.keys(rig.kit.DRESSES)) for (const side of [false, true]) {
        const c = wear(body, { top: 'shirt', outer, dress });
        const slots = (side ? CT.renderSide(c, { dir: 1, phase: 0, gait: 0 }) : CT.render(c, { style: 'neon', pose: 'stand', t: 0 })).slots!;
        expect(slots.filter((s) => s === 'outer').length, `${outer} over ${dress}`).toBeGreaterThan(200);
      }
    }
  });
});
