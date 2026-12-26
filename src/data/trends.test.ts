import { describe, expect, it } from 'vitest';
import { POSE_FAMILIES, postPose } from './look';
import { TRENDS } from './trends';

describe('trend poses', () => {
  it('every trend can be matched with a pose the composer offers', () => {
    const offered = new Set(POSE_FAMILIES.map((f) => f.trend));
    for (const t of TRENDS) {
      expect(t.poses.length, t.tag).toBeGreaterThan(0);
      for (const p of t.poses) expect(offered.has(p), `${t.tag}: ${p}`).toBe(true);
    }
  });
  it('older posts that sat are drawn standing', () => {
    expect(postPose('sit_phone')).toBe('stand');
    expect(postPose(undefined)).toBe('stand');
    expect(postPose('hips')).toBe('hips');
  });
});
