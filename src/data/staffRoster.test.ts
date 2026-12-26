// Tests for the staff roster (v0.8 Team pass): every look option and every
// clothing piece really exists, ids are stable and unique. Run: npm test

import { describe, expect, it } from 'vitest';
import { ROLE_MIN_STAFF_TIER } from '../config/economyConfig';
import {
  BODIES, BROW_SHAPES, BUILDS, EYELINERS, EYESHADOWS, EYE_SHAPES, FACE_SHAPES, FACIAL_HAIR, HAIRSTYLES, HAIR_COLOURS, HAIR_FX,
  IRIS_COLOURS, LIP_COLOURS, LIP_SHAPES, MARKS, NOSES, SKIN_TONES, kitWardrobe, type Option,
} from './character';
import { findClothing, fitsBody, wearKey } from './clothing';
import { STORY_CAST } from './people';
import { STAFF_ROSTER } from './staffRoster';

const ids = (list: Option<string>[]) => list.map((o) => o.id);

describe('Staff roster', () => {
  it('ids are snake_case, start with staff_, and are unique (also against the story cast)', () => {
    const all = STAFF_ROSTER.map((p) => p.id);
    expect(new Set(all).size).toBe(all.length);
    for (const id of all) expect(id).toMatch(/^staff_[a-z0-9_]+$/);
    for (const s of STORY_CAST) expect(all).not.toContain(s.id);
  });

  it('every tier has people, and every role can be filled at every tier it is hired at', () => {
    for (const tier of [1, 2, 3, 4] as const) {
      const people = STAFF_ROSTER.filter((p) => p.tier === tier);
      expect(people.length).toBeGreaterThanOrEqual(6);
      for (const role of ['Manager', 'Editor', 'Moderator'] as const) {
        const can = people.filter((p) => p.roles.includes(role)).length;
        // Tier-2 Moderators are bots; people are Moderators from tier 3.
        if (role === 'Moderator' && tier <= 2) expect(can).toBe(0);
        else if (tier >= ROLE_MIN_STAFF_TIER[role]) expect(can).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('every look field is an option the creator offers', () => {
    for (const p of STAFF_ROSTER) {
      const { look } = p, f = look.face;
      const where = `${p.id}`;
      expect(ids(BODIES), where).toContain(look.body);
      expect(ids(BUILDS), where).toContain(look.build);
      expect(ids(SKIN_TONES), where).toContain(look.skin);
      expect(ids(FACE_SHAPES), where).toContain(f.shape);
      expect(ids(EYE_SHAPES), where).toContain(f.eyes);
      expect(ids(IRIS_COLOURS), where).toContain(f.iris);
      expect(ids(BROW_SHAPES), where).toContain(f.brows);
      expect(ids(NOSES), where).toContain(f.nose);
      expect(ids(LIP_SHAPES), where).toContain(f.lips);
      if (f.lipColor !== null) expect(ids(LIP_COLOURS), where).toContain(f.lipColor);
      expect(ids(FACIAL_HAIR), where).toContain(f.beard);
      for (const m of f.marks) expect(ids(MARKS), where).toContain(m);
      expect(ids(EYELINERS), where).toContain(f.liner);
      if (f.shadow !== null) expect(ids(EYESHADOWS), where).toContain(f.shadow);
      expect(ids(HAIRSTYLES), where).toContain(look.hair.id);
      expect(ids(HAIR_COLOURS), where).toContain(look.hair.color);
      expect(ids(HAIR_COLOURS), where).toContain(look.hair.color2);
      expect(ids(HAIR_FX), where).toContain(look.hair.fx);
    }
  });

  it('every worn piece exists, fits the body, is drawn, and takes its own slot', () => {
    for (const p of STAFF_ROSTER) {
      const slots = new Set<string>();
      for (const id of p.wear) {
        const item = findClothing(id);
        expect(item, `${p.id}: ${id}`).toBeDefined();
        expect(fitsBody(item!, p.look.body), `${p.id}: ${id} fits ${p.look.body}`).toBe(true);
        expect(kitWardrobe({ [wearKey(item!)]: id }).length, `${p.id}: ${id} has art`).toBe(1);
        expect(slots.has(wearKey(item!)), `${p.id}: two pieces in ${wearKey(item!)}`).toBe(false);
        slots.add(wearKey(item!));
      }
    }
  });

  it('looks get busier with the tier: tier 1 wears no accessories, tier 4 the most', () => {
    const extras = (tier: number) => STAFF_ROSTER.filter((p) => p.tier === tier).map((p) => p.wear.filter((id) => ['Accessories', 'Headwear'].includes(findClothing(id)!.slot)).length);
    expect(Math.max(...extras(1))).toBe(0);
    expect(Math.max(...extras(2))).toBeLessThanOrEqual(1);
    expect(Math.min(...extras(3))).toBeGreaterThanOrEqual(1);
    expect(Math.min(...extras(4))).toBeGreaterThanOrEqual(3);
  });
});
