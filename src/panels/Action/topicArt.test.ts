import { describe, expect, it } from 'vitest';
import { topicsFor } from '../../data/trends';
import { TOPIC_ART } from './topicArt';

describe('the gaming topics as tiny game screens', () => {
  it('every gaming topic has one', () => {
    for (const t of topicsFor('Gaming')) expect(TOPIC_ART[t], t).toBeDefined();
  });
  it('every picture is 20 by 15 and uses only its own colours', () => {
    for (const [id, art] of Object.entries(TOPIC_ART)) {
      expect(art.rows.length, id).toBe(15);
      for (const row of art.rows) { expect(row.length, `${id}: ${row}`).toBe(20); for (const c of row) expect(art.colors[c], `${id}: ${c}`).toBeDefined(); }
    }
  });
});
