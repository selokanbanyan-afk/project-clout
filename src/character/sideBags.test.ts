import { describe, expect, it } from 'vitest';
import { CT } from './characterAssets';
import { SIDE_BAGS } from './sideBags';

const wear = (body: string, slot: string, id: string) => CT.normalize2({ body, build: 'slim', [slot]: { id, color: '#f2ead8', color2: '#d84f6a', pattern: 'solid' } });
const count = (c: ReturnType<typeof wear>, dir: 1 | -1, slot: string, phase = 0) =>
  CT.renderSide(c, { dir, phase, gait: phase ? 1 : 0 }).slots!.filter((s) => s === slot).length;

describe('bags from the side (ADR-116)', () => {
  it('show whichever way the character faces, standing and walking', () => {
    for (const body of ['masculine', 'feminine']) for (const id of [...SIDE_BAGS, 'backpack']) for (const phase of [0, 0.2]) {
      const c = wear(body, 'bag', id), right = count(c, 1, 'bag', phase), left = count(c, -1, 'bag', phase);
      expect(right, `${body} ${id}`).toBeGreaterThan(20);
      expect(Math.abs(right - left), `${body} ${id}`).toBeLessThan(right * 0.25);
    }
  });
  it('a scarf hangs down in front, not behind', () => {
    const im = CT.renderSide(wear('feminine', 'neck', 'scarf'), { dir: 1, phase: 0, gait: 0 });
    const xs = im.slots!.flatMap((s, i) => (s === 'neck' ? [i % im.width] : []));
    expect(Math.min(...xs)).toBeGreaterThan(64 - 12);
  });
  it('leaves the character and the front view as they were', () => {
    const c = wear('feminine', 'bag', 'tote');
    CT.renderSide(c, { dir: 1, phase: 0, gait: 0 });
    expect((c.bag as { id: string }).id).toBe('tote');
    expect(CT.render(c, { style: 'neon', pose: 'stand', t: 0 }).slots!.includes('bag')).toBe(true);
  });
});
