import { describe, expect, it } from 'vitest';
import { readList } from './picturePack';

describe('the picture pack', () => {
  it('finds each picture in the file', () => {
    const list = new TextEncoder().encode(JSON.stringify([['shops/a.png', 3], ['places/b.webp', 5]]));
    const file = new Uint8Array(4 + list.length + 8);
    new DataView(file.buffer).setUint32(0, list.length, true);
    file.set(list, 4);
    const at = 4 + list.length;
    expect(readList(file.buffer)).toEqual([{ name: 'shops/a.png', from: at, to: at + 3 }, { name: 'places/b.webp', from: at + 3, to: at + 8 }]);
  });
});
