// M10 (v0.6): the character creator's data, assembly rules, starting state and saves.
// M12-4 (Dec 17): looks are in the Neon rig's format; every creator option is checked against what the
// Neon rig draws (data/neonLook.ts, from its catalogue) and drawn with it. v0.6's asset checks retired with rig6.js.
import { describe, expect, it } from 'vitest';
import {
  BODIES, BROW_SHAPES, BUILDS, DEFAULT_LOOK, EXPRESSIONS, EYELINERS, EYESHADOWS, EYE_SHAPES, FACE_SHAPES, FACIAL_HAIR, HAIRSTYLES, HAIR_COLOURS, HAIR_FX, IRIS_COLOURS,
  LIP_COLOURS, LIP_SHAPES, MARKS, MAYA_LOOK, NOSES, SKIN_TONES, STARTER_CHOICES,
  kitWardrobe, lookFromLegacy, type WornPiece, lookFromV06, normalizeLook, randomLook, rigCharacter, type CharacterLook,
} from '../data/character';
import { NEON_OPTIONS } from '../data/neonLook';
import { CT, renderCharacter, toNeon } from '../character/characterAssets';
import { CLOTHING, GRADES, findClothing } from '../data/clothing';
import { KIT_CLOTHING } from '../data/kitClothing';
import { KIT_CLOTHING6 } from '../data/kitCatalog';
import { DEMO_CREATOR } from '../config/gameConfig';
import { deserialize, serialize, exportCode, importCode } from './save';
import { createInitialState, getState, updateState } from './store';
import { setLook } from './style';

/** Draws the look and checks the Neon character carries every choice. */
function draws(look: CharacterLook, wardrobe: WornPiece[] = [], expression = 'calm', pose = 'stand'): void {
  const img = renderCharacter(rigCharacter(look, wardrobe), pose, expression);
  expect(img.data.some((v) => v > 0)).toBe(true);
  const n = toNeon(rigCharacter(look, wardrobe), pose, expression).character as unknown as { body: string; build: string; hair: { id: string }; face: { eyes: string } };
  expect([n.body, n.build, n.hair.id, n.face.eyes]).toEqual([look.body, look.build, look.hair.id, look.face.eyes]);
}

describe('M12-4 · every creator option draws (the Neon rig)', () => {
  it('every option list names only what the rig draws', () => {
    const f = NEON_OPTIONS.face;
    const within = (list: { id: string }[], ids: readonly string[]) => list.forEach((o) => expect(ids, o.id).toContain(o.id));
    within(BODIES, NEON_OPTIONS.bodies); within(BUILDS, NEON_OPTIONS.builds); within(HAIRSTYLES, NEON_OPTIONS.hair); within(HAIR_FX, NEON_OPTIONS.hairFx);
    within(FACE_SHAPES, f.shape); within(EYE_SHAPES, f.eyes); within(BROW_SHAPES, f.brows); within(NOSES, f.nose); within(LIP_SHAPES, f.lips);
    within(EYELINERS, f.liner); within(FACIAL_HAIR, f.beard); within(MARKS, f.marks);
    expect(HAIRSTYLES).toHaveLength(NEON_OPTIONS.hair.length);
    expect(SKIN_TONES).toHaveLength(12);
    for (const e of EXPRESSIONS) expect(toNeon(rigCharacter(DEFAULT_LOOK, []), 'stand', e.id).expression in CT.expressions, e.id).toBe(true);
  });

  it('every body, build and skin, and every face, hair and makeup option draws', () => {
    for (const body of BODIES) for (const build of BUILDS) draws({ ...DEFAULT_LOOK, body: body.id, build: build.id });
    for (const skin of SKIN_TONES) draws({ ...DEFAULT_LOOK, skin: skin.id });
    const face = DEFAULT_LOOK.face;
    const variants: Partial<CharacterLook['face']>[] = [
      ...FACE_SHAPES.map((o) => ({ shape: o.id })), ...EYE_SHAPES.map((o) => ({ eyes: o.id })), ...IRIS_COLOURS.map((o) => ({ iris: o.id })),
      ...BROW_SHAPES.map((o) => ({ brows: o.id })), ...NOSES.map((o) => ({ nose: o.id })), ...LIP_SHAPES.map((o) => ({ lips: o.id })),
      ...LIP_COLOURS.map((o) => ({ lipColor: o.id === 'none' ? null : o.id })), ...EYELINERS.map((o) => ({ liner: o.id })),
      ...EYESHADOWS.map((o) => ({ shadow: o.id === 'none' ? null : o.id })), ...FACIAL_HAIR.map((o) => ({ beard: o.id })), { marks: MARKS.map((m) => m.id) },
    ];
    for (const v of variants) draws({ ...DEFAULT_LOOK, face: { ...face, ...v } }, [], 'happy');
    for (const h of HAIRSTYLES) for (const fx of HAIR_FX) draws({ ...DEFAULT_LOOK, hair: { id: h.id, color: 'black', color2: 'pink', fx: fx.id } });
    for (const c of HAIR_COLOURS) draws({ ...DEFAULT_LOOK, hair: { ...DEFAULT_LOOK.hair, color: c.id } });
  });

  it('clothing still draws on every body', () => {
    for (const body of BODIES) draws({ ...DEFAULT_LOOK, body: body.id }, kitWardrobe({ Tops: 'white-tee', Bottoms: 'jeans', Legwear: 'van-patterned-socks', Shoes: 'canvas-shoes' }));
  });
});

describe('M10 · clothing catalogue', () => {
  it('adds 106 kit pieces with prices inside their grade, and 39 older items have art', () => {
    expect(KIT_CLOTHING).toHaveLength(106);
    const range: Record<string, [number, number]> = { Basic: [15, 40], Trendy: [60, 200], Designer: [1_000, 5_000], Couture: [20_000, 100_000] };
    for (const c of KIT_CLOTHING) {
      const [lo, hi] = range[c.grade];
      expect(c.price, c.id).toBeGreaterThanOrEqual(lo);
      expect(c.price, c.id).toBeLessThanOrEqual(hi);
    }
    expect(GRADES.map((g) => g.grade)).toEqual(['Basic', 'Trendy', 'Premium', 'Designer', 'Couture']);
    expect(KIT_CLOTHING6).toHaveLength(139);
    expect(CLOTHING.filter((c) => !c.id.startsWith('k-') && c.kit).length).toBeGreaterThanOrEqual(39);
    expect(new Set(CLOTHING.map((c) => c.id)).size).toBe(CLOTHING.length);
  });

  it('the starter offers 3 T-shirts, 3 bottoms and 3 pairs of footwear, all Basic with art', () => {
    expect(STARTER_CHOICES.map((c) => c.items.length)).toEqual([3, 3, 3]);
    for (const c of STARTER_CHOICES) for (const id of c.items) {
      const item = findClothing(id)!;
      expect(item.slot).toBe(c.slot);
      expect(item.grade).toBe('Basic');
      expect(item.kit).toBeTruthy();
    }
  });
});

describe('M10 · layering rules', () => {
  it('the rig adds underwear itself; only pieces with art are listed', () => {
    expect(kitWardrobe({})).toEqual([]);
    expect(kitWardrobe({ Tops: 'white-tee' })).toEqual(['tee_basic_white']);
  });
  it('a dress replaces the top and the bottom', () => {
    expect(kitWardrobe({ Tops: 'white-tee', Bottoms: 'jeans', Dresses: 'tea-dress', Shoes: 'canvas-shoes' })).toEqual(['dress_tea_floral', 'canvas_low_cream']);
  });
});

describe('M10 · new game and saves', () => {
  it('a new creator starts with the chosen look and owns and wears only the chosen pieces', () => {
    const look: CharacterLook = { ...MAYA_LOOK, body: 'masculine', build: 'broad', skin: 'tone2' };
    const s = createInitialState('new', { look, outfit: { Tops: 'k-tee-oversized-sunset', Bottoms: 'cargo-pants', Shoes: 'k-flats-ballet-black' }, handle: '@pixel.kid' });
    expect(s.look.body).toBe('masculine');
    expect(s.look.build).toBe('broad');
    expect(s.look.skin).toBe('tone2');
    expect(s.player.handle).toBe('@pixel.kid');
    expect(s.wardrobe.owned.sort()).toEqual(['cargo-pants', 'k-flats-ballet-black', 'k-tee-oversized-sunset']);
    expect(s.wardrobe.equipped).toEqual({ Tops: 'k-tee-oversized-sunset', Bottoms: 'cargo-pants', Shoes: 'k-flats-ballet-black' });
    const plain = createInitialState('new');
    expect(plain.wardrobe.owned).toEqual(['white-tee', 'jeans', 'canvas-shoes']);
  });

  it('the Day 6 test creator is Maya', () => {
    expect(createInitialState('demo').look).toEqual(MAYA_LOOK);
  });

  it('a created character survives a save file and a save code', () => {
    const look = randomLook(() => 0.37);
    const s = createInitialState('new', { look });
    expect(deserialize(serialize(s))!.look).toEqual(look);
    expect(importCode(exportCode(s)).state!.look).toEqual(look);
  });

  it('a version 4 save becomes a character: the test creator becomes Maya, others keep body and tone', () => {
    const v4 = (handle: string) => JSON.stringify({ v: 4, savedAt: '', state: { ...createInitialState('demo'), player: { ...createInitialState('demo').player, handle }, look: { bodyType: 1, skinTone: 3, hairstyle: 13, hairColour: 2, expression: 'Smug' } } });
    expect(deserialize(v4(DEMO_CREATOR.handle))!.look).toEqual(MAYA_LOOK);
    const other = deserialize(v4('@someone.else'))!.look;
    expect(other).toEqual(lookFromLegacy({ bodyType: 1, skinTone: 3, hairstyle: 13, hairColour: 2 }));
    expect(other.body).toBe('masculine');
    expect(other.skin).toBe('tone7'); // v0.6 tone 4
    expect('expression' in other).toBe(false);
  });

  it('a version 5 save moves socks to Legwear (v6) and its v0.6 look to the Neon format (v10)', () => {
    const s = createInitialState('demo');
    const v06 = { body: 'female', tone: 5, face: { eyes: 'upturned', iris: 'amber', lips: 'berry', blush: true, brow: 'arched' }, hair: { style: 'space_buns', color: 'pink' }, expression: 'Smug' };
    const v5 = { ...s, look: v06, wardrobe: { ...s.wardrobe, owned: [...s.wardrobe.owned, 'van-patterned-socks'], equipped: { ...s.wardrobe.equipped, Shoes: 'van-patterned-socks' } } };
    const back = deserialize(JSON.stringify({ v: 5, savedAt: '', state: v5 }))!;
    expect(back.look).toEqual(lookFromV06(v06));
    expect(back.look).toMatchObject({ body: 'feminine', skin: 'tone10', hair: { id: 'buns', color: 'pink' }, face: { eyes: 'cat', iris: 'amber', lipColor: 'berry', marks: ['blush'] } });
    expect('expression' in back.look).toBe(false);
    expect(back.wardrobe.equipped.Shoes).toBeUndefined();
    expect(back.wardrobe.equipped.Legwear).toBe('van-patterned-socks');
  });

  it('unknown values in a stored look fall back safely', () => {
    const fixed = normalizeLook({ body: 'robot', skin: 'tone99', hair: { id: 'not_a_style', color: 'gold' }, face: { iris: 'red' } });
    expect(fixed.body).toBe(DEFAULT_LOOK.body);
    expect(fixed.skin).toBe(DEFAULT_LOOK.skin);
    expect(fixed.hair).toEqual(DEFAULT_LOOK.hair);
    expect(fixed.face.iris).toBe(DEFAULT_LOOK.face.iris);
  });

  it('after creation, hair and face change but body, build and skin stay (A6; lead, Dec 17)', () => {
    updateState(() => createInitialState('new', { look: { ...DEFAULT_LOOK, body: 'feminine', build: 'curvy', skin: 'tone1' } }));
    setLook({ hair: { id: 'wolf', color: 'cobalt', color2: 'pink', fx: 'tips' }, face: { ...getState().look.face, beard: 'stubble' } });
    const after = getState().look as ReturnType<typeof normalizeLook>;
    setLook({ body: 'masculine', build: 'broad', skin: 'tone12' } as never);
    expect(getState().look.body).toBe('feminine');
    expect(getState().look.build).toBe('curvy');
    expect(getState().look.skin).toBe('tone1');
    expect(after.hair).toEqual({ id: 'wolf', color: 'cobalt', color2: 'pink', fx: 'tips' });
    expect(after.face.beard).toBe('stubble');
  });
});

describe('M10 follow-up · the profile picture is a still', () => {
  it('a still is kept until the player re-picks it, and never replaces a preset', async () => {
    const { setCharacterPortrait, updateProfile } = await import('./commands');
    updateState(() => createInitialState());
    setCharacterPortrait('data:image/png;base64,AAA');
    expect(getState().player.avatar).toEqual({ kind: 'character', src: 'data:image/png;base64,AAA', frame: 3 });
    // A new haircut does not change the picture.
    setLook({ hair: { id: 'buzz', color: 'cobalt', color2: 'pink', fx: 'none' } });
    expect(getState().player.avatar).toEqual({ kind: 'character', src: 'data:image/png;base64,AAA', frame: 3 });
    // A preset is never overwritten by a capture.
    updateProfile(getState().player.handle, { kind: 'preset', id: 'a' });
    setCharacterPortrait('data:image/png;base64,BBB');
    expect(getState().player.avatar.kind).toBe('preset');
    // The still survives a save round trip.
    updateProfile(getState().player.handle, { kind: 'character', src: 'data:image/png;base64,CCC' });
    expect(deserialize(serialize(getState()))?.player.avatar).toEqual({ kind: 'character', src: 'data:image/png;base64,CCC' });
  });
});

describe('Trends run once a week, a few days each (B3, ADR-078)', () => {
  it('a 28-day month has four trends of TREND_TIMING.lastsDays days; the days between are quiet', async () => {
    const { FIRST_DAYS, TREND_TIMING } = await import('../config/contentConfig');
    const { morningOf } = await import('./commands');
    let s = createInitialState('new');
    const tags: string[] = [];
    for (let day = 2; day <= 28; day++) {
      s = morningOf(s, day);
      tags.push(s.trend.tag);
    }
    const running = tags.filter(Boolean).length;
    expect(running).toBe(4 * TREND_TIMING.lastsDays);
    const on = (day: number) => tags[day - 2]; // the list starts on day 2
    expect(on(FIRST_DAYS.trendFrom - 1)).toBe('');
    expect(on(FIRST_DAYS.trendFrom)).not.toBe('');
    expect(on(FIRST_DAYS.trendFrom + TREND_TIMING.everyDays - 1)).toBe('');
    expect(on(FIRST_DAYS.trendFrom + TREND_TIMING.everyDays)).not.toBe('');
  });
});
