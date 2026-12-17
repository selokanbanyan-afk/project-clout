// M12-1 (v0.7): the Neon Editorial rig draws every look, piece, pose and face the game uses.
import { describe, expect, it } from 'vitest';
import { CT, FULL_VIEW, HEAD_VIEW, renderCharacter, toNeon, unknownPieces, type RigCharacter } from '../character/characterAssets';
import { CLOTHING } from '../data/clothing';
import { PEOPLE, personCharacter } from '../data/people';
import { rigCharacter, DEFAULT_LOOK, EXPRESSIONS } from '../data/character';
import { POSE_FAMILIES } from '../data/look';

describe('M12-1 · the Neon rig', () => {
  it('every named person converts with nothing unknown and draws a 128 × 192 frame', () => {
    for (const p of PEOPLE) {
      expect(unknownPieces(personCharacter(p)), p.id).toEqual([]);
      const img = CT.render(toNeon(personCharacter(p)).character, { style: 'neon', pose: 'stand', expression: 'calm', t: 0 });
      expect([img.width, img.height]).toEqual([128, 192]);
    }
  });

  it('every clothing piece in the game converts', () => {
    for (const c of CLOTHING) expect(unknownPieces(rigCharacter(DEFAULT_LOOK, [c.kit!]) as RigCharacter), c.id).toEqual([]);
  });

  it('every composer pose and face maps to a Neon pose and face; views crop to their size', () => {
    const look = rigCharacter(DEFAULT_LOOK, []) as RigCharacter;
    for (const fam of POSE_FAMILIES) for (const pose of fam.poses) expect(toNeon(look, pose).pose in CT.poses, pose).toBe(true);
    for (const e of EXPRESSIONS) expect(typeof toNeon(look, 'stand', e.id).expression).toBe('string');
    const full = renderCharacter(look, 'wave', 'happy', FULL_VIEW);
    expect([full.width, full.height]).toEqual([FULL_VIEW[2], FULL_VIEW[3]]);
    const head = renderCharacter(look, 'stand', 'happy', HEAD_VIEW);
    expect(head.data.some((v, i) => i % 4 === 3 && v > 0)).toBe(true);
  });
});

describe('M12 · pieces with no exact Neon match', () => {
  it('are left undrawn (lead, Dec 17), and are exactly the converter\'s 16 close pieces', async () => {
    const { artMissing } = await import('../character/characterAssets');
    const missing = [...new Set(CLOTHING.filter((c) => c.kit).map((c) => c.kit!))].filter(artMissing);
    expect(missing.length).toBe(16);
    const look = rigCharacter(DEFAULT_LOOK, ['jacket_racer_red']) as RigCharacter;
    const plain = rigCharacter(DEFAULT_LOOK, []) as RigCharacter;
    expect(toNeon(look).character).toEqual(toNeon(plain).character);
  });
});

describe('M12-2 · the scene engine and the game', () => {
  // The engine is a classic script: run it in this test's global scope (it reads globalThis.CTRig).
  const load = async () => {
    const g = globalThis as unknown as { CTRig?: unknown; CTScene?: unknown };
    if (!g.CTScene) {
      g.CTRig ??= (await import('../character/characterAssets')).CT;
      const src = (await import('../../public/scene/ct-scene.js?raw')).default;
      (0, eval)(src);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return g.CTScene as any;
  };

  it('every place, hangout spot and furniture piece the game names exists in the engine', async () => {
    const api = await load();
    const { locationScene, STORE_SCENE, FURNITURE_PIECE, HOME_SCENE, PET_SCENE } = await import('../data/sceneMap');
    const { LOCATIONS } = await import('../data/locations');
    const { HANGOUT_SPOTS } = await import('../data/hangouts');
    const places = new Set(api.LOCATIONS.map((l: { id: string }) => l.id));
    for (const l of LOCATIONS) if (l.id !== 'home') expect(places.has(locationScene(l.id)), l.id).toBe(true);
    for (const id of Object.values(STORE_SCENE)) expect(places.has(id), id).toBe(true);
    // Every engine place is a shooting location (M12-3).
    for (const id of places as Set<string>) expect(LOCATIONS.some((l) => locationScene(l.id) === id), id).toBe(true);
    for (const s of HANGOUT_SPOTS) expect(places.has(s.scene), s.id).toBe(true);
    expect(api.PIECES.HOMES.map((h: unknown[]) => h[0])).toEqual(HOME_SCENE);
    const { SCENE_W, SCENE_H } = await import('../world/scene');
    expect([api.RE.W, api.RE.H]).toEqual([SCENE_W, SCENE_H]); // preview 7: 440 × 216
    const slots = api.PIECES.HOMES.flatMap((h: unknown[]) => h[3]);
    for (const [id, [cat, v]] of Object.entries(FURNITURE_PIECE)) expect(slots.some((s: { cat: string }) => s.cat === cat && api.PIECES.item(s, v)), id).toBe(true);
    for (const v of Object.values(PET_SCENE)) expect(slots.some((s: { cat: string }) => s.cat === 'pet' && api.PIECES.item(s, v)), v).toBe(true);
  });

  it('furniture draws in its own slot, niche pieces in a free one; pieces with no art are left out; the light follows the slot', async () => {
    const api = await load();
    const { homeFurniture, lightFor } = await import('../world/scene');
    const { scenePiece } = await import('../world/StudioScene');
    const { PET_SCENE } = await import('../data/sceneMap');
    const room = homeFurniture(api, 0, [['bed', 'single-bed'], ['shelf', 'mannequin'], ['chair', 'bean-bag'], ['wall1', 'wall-shelf'], ['setup', 'setup.laptop'], ['cornerR', 'gaming-chair']], ['cat', 'hamster'], scenePiece, PET_SCENE);
    expect(room.bed).toEqual({ v: 'bed' });
    expect(room.chair).toEqual({ v: 'bean' });
    expect(room.wall1).toBeUndefined(); // the wall shelf has no art yet
    expect(room.setup).toBeUndefined(); // no desk to sit on
    expect(room.pet).toEqual({ v: 'cat' });
    expect(Object.keys(room)).toHaveLength(3); // the gaming chair finds no free chair slot
    expect([0, 1, 2, 3].map((s) => lightFor(api, { kind: 'home' }, s))).toEqual([0, 0, 1, 1]);
    expect(lightFor(api, { kind: 'location', id: 'rooftop' }, 2)).toBe(0); // its first light is evening
    expect(lightFor(api, { kind: 'location', id: 'park' }, 3)).toBe(1);
  });

  it('M12-3: the generated slot table matches the engine; every piece is sold or drawn, and every item names a real piece', async () => {
    const api = await load();
    const { ENGINE_HOME_SLOTS, ENGINE_PIECES } = await import('../data/homeSlots');
    const { FURNITURE } = await import('../data/furniture');
    const { FURNITURE_PIECE } = await import('../data/sceneMap');
    for (const [id, , , slots] of api.PIECES.HOMES) expect(ENGINE_HOME_SLOTS[id].map((s) => s[0]), id).toEqual(slots.map((s: { id: string }) => s.id));
    for (const item of FURNITURE.filter((f) => f.kind === 'furniture')) {
      expect(ENGINE_PIECES[item.fits!], item.id).toBeDefined();
      if (item.piece) expect(ENGINE_PIECES[item.fits!].some(([v]) => v === item.piece), item.id).toBe(true);
    }
    const drawn = new Set([...FURNITURE.filter((f) => f.piece).map((f) => `${f.fits}.${f.piece}`), ...Object.values(FURNITURE_PIECE).map(([c, v]) => `${c}.${v}`)]);
    for (const [cat, list] of Object.entries(ENGINE_PIECES)) if (cat !== 'pet') for (const [v] of list) expect(drawn.has(`${cat}.${v}`), `${cat}.${v}`).toBe(true);
    const ids = FURNITURE.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('M12-3: placing respects slot kinds and pieces on top; save v8 moves furniture to engine slots', async () => {
    const { createInitialState } = await import('./store');
    const { placeItemState, removeItemState } = await import('./home');
    const { deserialize } = await import('./save');
    let s = createInitialState('demo');
    expect(s.owned.placed.bed).toBe('single-bed');
    s = { ...s, owned: { ...s.owned, storage: ['setup.laptop', 'desk.simple', 'bean-bag'] } };
    expect(placeItemState(s, 'chair', 'desk.simple').owned.placed.chair).toBeUndefined();
    expect(placeItemState(s, 'setup', 'setup.laptop').toast).toMatch(/first/);
    s = placeItemState(placeItemState(s, 'desk', 'desk.simple'), 'setup', 'setup.laptop');
    expect(s.owned.placed.setup).toBe('setup.laptop');
    s = removeItemState(s, 'desk');
    expect(s.owned.placed.setup).toBeUndefined();
    expect(s.owned.storage).toEqual(expect.arrayContaining(['setup.laptop', 'desk.simple']));

    const old = createInitialState('demo');
    const v7 = JSON.stringify({ v: 7, savedAt: '', state: { ...old, owned: { ...old.owned, homeId: 'rented-room', placed: { floorR: 'single-bed', wallL: 'poster', floorL: 'armchair', shelf: 'mannequin', wallC: 'clothes-rail' }, storage: [] } } });
    const moved = deserialize(v7)!.owned;
    expect(moved.placed).toEqual({ wall1: 'poster', chair: 'armchair', shelf: 'mannequin', wallC: 'clothes-rail' });
    expect(moved.storage).toEqual(['single-bed']); // the rented room has no bed or sofa slot
  });

  it('M12-3: every Neon pose and face is offered; poses with a prop hold it; looping poses have a second key', async () => {
    const { POSE_LOOPS, POSE_PROPS } = await import('../data/look');
    const offered = new Set(POSE_FAMILIES.flatMap((f) => f.poses).map((p) => toNeon(rigCharacter(DEFAULT_LOOK, []), p).pose));
    const seconds = new Set(Object.values(POSE_LOOPS).map(([b]) => b));
    for (const p of Object.keys(CT.poses)) expect(offered.has(p) || seconds.has(p), p).toBe(true);
    for (const [, [b]] of Object.entries(POSE_LOOPS)) expect(b in CT.poses, b).toBe(true);
    const faces = new Set(EXPRESSIONS.map((e) => toNeon(rigCharacter(DEFAULT_LOOK, []), 'stand', e.id).expression));
    for (const e of Object.keys(CT.expressions)) expect(faces.has(e), e).toBe(true);
    const held = toNeon(rigCharacter(DEFAULT_LOOK, []), 'hold').character as { hand?: { id: string } };
    expect(held.hand?.id).toBe(POSE_PROPS.hold);
  });

  it('M12-4: accessories are one category, several worn at once; every wearable Neon piece is sold; save v11 refiles the wardrobe', async () => {
    const { WARDROBE_SLOTS, wearKey, findClothing } = await import('../data/clothing');
    const { NEON_PIECES, KIT_NEON } = await import('../data/neonLook');
    const { kitWardrobe: worn } = await import('../data/character');
    const { createInitialState, getState, updateState } = await import('./store');
    const { equip } = await import('./style');
    const { deserialize } = await import('./save');
    expect([...WARDROBE_SLOTS]).toEqual(['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Legwear', 'Shoes', 'Headwear', 'Accessories']);
    const sold = new Set([...CLOTHING.filter((c) => c.neon).map((c) => `${c.neon![0]}.${c.neon![1]}`), ...CLOTHING.filter((c) => c.kit && KIT_NEON[c.kit]).map((c) => `${KIT_NEON[c.kit!][0]}.${KIT_NEON[c.kit!][1]}`)]);
    for (const [slot, list] of Object.entries(NEON_PIECES)) for (const p of list) expect(sold.has(`${slot}.${p}`), `${slot}.${p}`).toBe(true);
    for (const c of CLOTHING.filter((x) => x.slot === 'Accessories')) expect(c.part, c.id).toBeTruthy();
    // Two accessories on different parts are worn together; a second one on the same part replaces the first.
    const neck = CLOTHING.find((c) => c.part === 'neck')!, ears = CLOTHING.find((c) => c.part === 'ears')!, neck2 = CLOTHING.filter((c) => c.part === 'neck')[1];
    updateState(() => { const st = createInitialState('new'); return { ...st, wardrobe: { ...st.wardrobe, owned: [...st.wardrobe.owned, neck.id, ears.id, neck2.id] } }; });
    equip(wearKey(neck), neck.id); equip(wearKey(ears), ears.id); equip(wearKey(neck2), neck2.id);
    const eq = getState().wardrobe.equipped;
    expect(eq['Accessories:neck']).toBe(neck2.id);
    expect(eq['Accessories:ears']).toBe(ears.id);
    // A Neon piece draws straight from the rig in its colourway.
    const item = CLOTHING.find((c) => c.neon && c.slot === 'Tops')!;
    const n = toNeon(rigCharacter(DEFAULT_LOOK, worn({ Tops: item.id }))).character as unknown as Record<string, { id: string; color: string }>;
    expect([n.top.id, n.top.color]).toEqual([item.neon![1], item.neon![2]]);
    // v10 → v11: Jewellery, Bags and hair clips in Headwear move to their accessory parts.
    const old = createInitialState('demo');
    const v10 = JSON.stringify({ v: 10, savedAt: '', state: { ...old, wardrobe: { ...old.wardrobe, equipped: { Tops: 'baby-tee', Headwear: 'butterfly-clips', Jewellery: 'hoop-earrings', Bags: 'tote-bag' }, outfits: [{ Jewellery: 'chain-necklace' }] } } });
    const back = deserialize(v10)!.wardrobe;
    expect(back.equipped).toEqual({ Tops: 'baby-tee', [wearKey(findClothing('butterfly-clips')!)]: 'butterfly-clips', [wearKey(findClothing('hoop-earrings')!)]: 'hoop-earrings', [wearKey(findClothing('tote-bag')!)]: 'tote-bag' });
    expect(Object.keys(back.equipped).every((k) => k === 'Tops' || k.startsWith('Accessories:'))).toBe(true);
    expect(Object.keys(back.outfits[0]!)[0]).toMatch(/^Accessories:/);
  });

  it('preview 8: underwear or topless brings Heat; pieces fit their bodies; the body gives the player\'s pronouns', async () => {
    const { createInitialState, getState, updateState } = await import('./store');
    const { assessPost } = await import('./performance');
    const { undressed } = await import('./selectors');
    const { UNDRESSED_HEAT } = await import('../config/contentConfig');
    const { equip } = await import('./style');
    const { castText } = await import('./social');
    const { fitsBody, wearKey } = await import('../data/clothing');
    const { BODIES } = await import('../data/character');
    const base = createInitialState('new');
    const opts = { tone: 'neutral', pose: 'Stand', location: 'home', music: false } as const;
    expect(undressed(base)).toBeNull();
    const shoesOnly = { ...base, wardrobe: { ...base.wardrobe, equipped: { Shoes: base.wardrobe.equipped.Shoes } } };
    expect(undressed(shoesOnly)).toBe('both');
    expect(undressed({ ...base, wardrobe: { ...base.wardrobe, equipped: { ...base.wardrobe.equipped, Tops: undefined } } })).toBe('topless');
    const bare = assessPost(shoesOnly, 'photo', opts as never, { kind: 'auto' }).heat;
    expect(bare.some((h) => h.points === UNDRESSED_HEAT.both && h.trouble === 'Legal')).toBe(true);
    expect(assessPost(base, 'photo', opts as never, { kind: 'auto' }).heat.some((h) => h.trouble === 'Legal' && h.points === UNDRESSED_HEAT.both)).toBe(false);
    // Bodies are named, and pieces made for one body can't be worn on another.
    expect(BODIES.map((b) => b.name)).toEqual(['Neutral', 'Feminine', 'Masculine']);
    const bikini = CLOTHING.find((c) => c.neon?.[1] === 'bikini')!;
    expect([fitsBody(bikini, 'feminine'), fitsBody(bikini, 'masculine'), fitsBody(bikini, 'neutral')]).toEqual([true, false, false]);
    updateState(() => ({ ...base, look: { ...base.look, body: 'masculine' }, wardrobe: { ...base.wardrobe, owned: [...base.wardrobe.owned, bikini.id] } }));
    equip(wearKey(bikini), bikini.id);
    expect(getState().wardrobe.equipped.Tops).not.toBe(bikini.id);
    // Pronouns for NPC text.
    const t = '{player.She} said {player.her} name';
    expect(castText({ ...base, look: { ...base.look, body: 'neutral' } }, t)).toBe('They said them name');
    expect(castText({ ...base, look: { ...base.look, body: 'masculine' } }, t)).toBe('He said him name');
  });

  it('preview 9: only people who know you write first; everyone shows their body type', async () => {
    const { createInitialState } = await import('./store');
    const { morningProgress } = await import('./progress');
    const { knowsYou, milestoneSpeaker, setFollow, bestFriendPerson } = await import('./social');
    const { personBody } = await import('../data/people');
    // A new player: no requests from strangers, however many mornings pass.
    let s = createInitialState('new');
    const bf = bestFriendPerson(s).id;
    for (let d = 1; d <= 20; d++) s = morningProgress({ ...s, player: { ...s.player, day: d } });
    expect(s.progress.request).toBeNull();
    expect((s.social.inbox ?? []).every((m) => m.from === bf)).toBe(true);
    // A mutual follow lets June write; the milestone line falls to the Best Friend until then.
    expect(knowsYou(s, 'june')).toBe(false);
    expect(milestoneSpeaker(s, 'june')).toBe(bf);
    s = setFollow(setFollow(s, 'me', 'june', true), 'june', 'me', true);
    expect(knowsYou(s, 'june')).toBe(true);
    expect(milestoneSpeaker(s, 'june')).toBe('june');
    for (let d = 21; d <= 40 && !s.progress.request; d++) s = morningProgress({ ...s, player: { ...s.player, day: d } });
    expect(s.progress.request?.id.startsWith('june-')).toBe(true);
    // Body types for the profile icons.
    expect(personBody('june')).toBe('feminine');
    expect(personBody('theo')).toBe('masculine');
    expect(personBody('nobody-at-all')).toBeUndefined();
  });
});

