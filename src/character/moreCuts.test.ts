import { expect, it } from 'vitest';
import { CT } from './characterAssets';
import { FOR_ALL, FOR_MEN, FOR_WOMEN } from '../data/moreClothes';

it('every pattern on a new piece can be seen (ADR-113)', () => {
  for (const c of [...FOR_ALL, ...FOR_MEN, ...FOR_WOMEN]) {
    const [slot, id, color, color2, pattern] = c.neon!;
    if (pattern === 'solid' || !['dress', 'bottom', 'outer', 'socks', 'top'].includes(slot)) continue;
    const draw = (p: string) => CT.render(CT.normalize2({ body: 'feminine', top: { id: 'none' }, bottom: { id: slot === 'socks' ? 'mini' : 'none' }, [slot]: { id, color, color2, pattern: p } }), { style: 'neon', pose: 'stand', t: 0 }).data;
    const a = draw(pattern!), b = draw('solid');
    let n = 0;
    for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++;
    expect(n, `${c.name}: ${pattern}`).toBeGreaterThan(8);
  }
});
