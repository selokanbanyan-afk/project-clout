// M10 (v0.6): the character creator's data, assembly rules, starting state and saves.
// M10 expansion (Dec 16): the asset checks draw with Character v0.6's own runtime (rig6.js) from the
// installed files in public/assets/character/, so every option the creator offers is proven to draw
// for both bodies and all tones, and every clothing item with art draws on both bodies.
import * as rig6 from '../character/rig6.js';
import assetsJson from '../../public/assets/character/assets.json';
import rigJson from '../../public/assets/character/rig.json';
import faceJson from '../../public/assets/character/face.json';
import propsJson from '../../public/assets/character/props.json';
import posesJson from '../../public/assets/character/poses.json';
import palettesJson from '../../public/assets/character/palettes.json';
import { describe, expect, it } from 'vitest';
import {
  BODIES, BROW_COLOURS, BROW_SHAPES, DEFAULT_LOOK, EXPRESSIONS, EYELINERS, EYESHADOWS, EYE_SHAPES, FACIAL_HAIR, HAIRSTYLES, HAIR_COLOURS, IRIS_COLOURS, LASHES, LIP_SETS, MAYA_LOOK, MOLES, SKIN_TONES, STARTER_CHOICES, TWO_TONE,
  kitWardrobe, lookFromLegacy, normalizeLook, randomLook, rigCharacter, type CharacterLook,
} from '../data/character';
import { CLOTHING, GRADES, findClothing } from '../data/clothing';
import { KIT_CLOTHING } from '../data/kitClothing';
import { KIT_CLOTHING6 } from '../data/kitCatalog';
import { DEMO_CREATOR } from '../config/gameConfig';
import { deserialize, serialize, exportCode, importCode } from './save';
import { createInitialState, getState, updateState } from './store';
import { setLook } from './style';

type RigT = { characterAssets(c: unknown, P: unknown, e: string): [string][]; resolvePose(p: string): unknown; assets: Record<string, unknown> };
// In tests rig6.js loads as a CommonJS module; in the browser it sets globalThis.SelokanRig6.
const R6 = ((rig6 as unknown as { default?: unknown }).default ?? (globalThis as unknown as { SelokanRig6: unknown }).SelokanRig6) as { Rig: { fromData(d: unknown): RigT } };
const RIG = R6.Rig.fromData({ rig: rigJson, assets: assetsJson, palettes: palettesJson, face: faceJson, props: propsJson, poses: posesJson, atlases: {} });
const ALIASES = (assetsJson as unknown as { aliases: Record<string, unknown> }).aliases;

/** Every asset the rig asks for to draw this look exists. (The pictures themselves are checked in the browser pass.) */
function draws(look: CharacterLook, wardrobe: string[] = [], expression = 'calm', pose = 'stand'): number {
  const c = rigCharacter(look, wardrobe);
  const list = RIG.characterAssets(c, RIG.resolvePose(pose), expression);
  for (const [aid] of list) expect(RIG.assets[aid.split('|')[0]], aid).toBeTruthy();
  return list.length;
}

describe('M10 · every creator option draws (Character v0.6)', () => {
  it('every body and tone, with every face option and all 13 expressions', () => {
    const face = DEFAULT_LOOK.face;
    for (const body of BODIES) for (const tone of SKIN_TONES) {
      const base: CharacterLook = { ...DEFAULT_LOOK, body: body.id, tone: tone.id };
      for (const e of EXPRESSIONS) expect(draws(base, [], e.id)).toBeGreaterThan(5);
      const variants: Partial<CharacterLook['face']>[] = [
        ...EYE_SHAPES.map((o) => ({ eyes: o.id })), ...IRIS_COLOURS.map((o) => ({ iris: o.id })), ...LASHES.map((o) => ({ lash: o.id })),
        ...BROW_SHAPES.map((o) => ({ brow: o.id })), ...LIP_SETS.map((o) => ({ lips: o.id })),
        ...EYELINERS.map((o) => ({ makeup: { ...face.makeup, liner: o.id === 'none' ? null : o.id } })),
        ...EYESHADOWS.map((o) => ({ makeup: { ...face.makeup, shadow: o.id === 'none' ? null : o.id } })),
        ...MOLES.map((o) => ({ mole: o.id === 'none' ? null : (o.id as 'cheek') })),
        ...FACIAL_HAIR.map((o) => ({ beard: o.id === 'none' ? null : (o.id as 'beard') })),
        { blush: true, freckles: true },
      ];
      if (tone.id === 3) for (const v of variants) draws({ ...base, face: { ...face, ...v } }, [], 'happy');
    }
    for (const bc of BROW_COLOURS) draws({ ...DEFAULT_LOOK, face: { ...face, brow_color: bc.id, beard: 'beard' } });
  });

  it('all 34 hairstyles have art, 18 colours, and two-tone', () => {
    expect(HAIRSTYLES).toHaveLength(34);
    expect(HAIR_COLOURS).toHaveLength(18);
    for (const h of HAIRSTYLES) {
      expect(RIG.assets[`hair/${h.id}__front`] ?? RIG.assets[`hair/${h.id}__back`], h.id).toBeTruthy();
      draws({ ...DEFAULT_LOOK, hair: { style: h.id, color: 'black' } });
    }
    expect(TWO_TONE.map((t) => t.id)).toEqual(['none', 'split', 'tips', 'streak']);
    for (const t of TWO_TONE.slice(1)) draws({ ...DEFAULT_LOOK, hair: { style: 'long_sleek', color: 'pink', color2: 'cobalt', two_tone: t.id as 'tips' } });
  });

  it('every clothing item with art draws on both bodies', () => {
    for (const item of CLOTHING.filter((c) => c.kit)) for (const body of BODIES)
      expect(RIG.assets[`${body.id}/${item.kit}`] ?? ALIASES[`${body.id}/${item.kit}`], `${item.id} on ${body.id}`).toBeTruthy();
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
    expect(GRADES.map((g) => g.grade)).toEqual(['Basic', 'Trendy', 'Designer', 'Couture']);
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
    const look = { ...MAYA_LOOK, body: 'male' as const, tone: 2 as const };
    const s = createInitialState('new', { look, outfit: { Tops: 'k-tee-oversized-sunset', Bottoms: 'cargo-pants', Shoes: 'k-flats-ballet-black' }, handle: '@pixel.kid' });
    expect(s.look.body).toBe('male');
    expect(s.look.tone).toBe(2);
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
    expect(other.body).toBe('male');
    expect(other.tone).toBe(4);
    expect('expression' in other).toBe(false);
  });

  it('a version 5 save drops the look’s expression and hair version, and moves socks to Legwear (v6)', () => {
    const s = createInitialState('demo');
    const v5 = { ...s, look: { ...s.look, expression: 'Smug', hair: { ...s.look.hair, version: 1 } }, wardrobe: { ...s.wardrobe, owned: [...s.wardrobe.owned, 'van-patterned-socks'], equipped: { ...s.wardrobe.equipped, Shoes: 'van-patterned-socks' } } };
    const back = deserialize(JSON.stringify({ v: 5, savedAt: '', state: v5 }))!;
    expect(back.look).toEqual(normalizeLook(s.look));
    expect('expression' in back.look).toBe(false);
    expect(back.wardrobe.equipped.Shoes).toBeUndefined();
    expect(back.wardrobe.equipped.Legwear).toBe('van-patterned-socks');
  });

  it('unknown values in a stored look fall back safely', () => {
    const fixed = normalizeLook({ body: 'robot', tone: 9, hair: { style: 'not_a_style', color: 'gold' }, face: { iris: 'red' } });
    expect(fixed.body).toBe(DEFAULT_LOOK.body);
    expect(fixed.tone).toBe(DEFAULT_LOOK.tone);
    expect(fixed.hair).toEqual(DEFAULT_LOOK.hair);
    expect(fixed.face.iris).toBe(DEFAULT_LOOK.face.iris);
  });

  it('after creation, hair and face change but body and skin tone stay (A6)', () => {
    updateState(() => createInitialState('new', { look: { ...DEFAULT_LOOK, body: 'female', tone: 1 } }));
    setLook({ hair: { style: 'wolf_cut', color: 'cobalt' }, face: { ...getState().look.face, beard: 'stubble' } });
    const after = getState().look as ReturnType<typeof normalizeLook>;
    setLook({ body: 'male', tone: 5 } as never);
    expect(getState().look.body).toBe('female');
    expect(getState().look.tone).toBe(1);
    expect(after.hair).toEqual({ style: 'wolf_cut', color: 'cobalt' });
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
    setLook({ hair: { style: 'buzz', color: 'cobalt' } });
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

describe('M10 expansion · trends about twice a month, a few days each (B3)', () => {
  it('a 28-day month has two trends of TREND_TIMING.lastsDays days; the days between are quiet', async () => {
    const { TREND_TIMING } = await import('../config/contentConfig');
    const { morningOf } = await import('./commands');
    let s = createInitialState('new');
    const tags: string[] = [];
    for (let day = 2; day <= 28; day++) {
      s = morningOf(s, day);
      tags.push(s.trend.tag);
    }
    const running = tags.filter(Boolean).length;
    expect(running).toBe(2 * TREND_TIMING.lastsDays - 1); // day 1's trend runs days 1–4; the list starts on day 2
    expect(tags[13]).not.toBe(''); // day 15 starts the second trend
    expect(tags[12]).toBe('');
  });
});
