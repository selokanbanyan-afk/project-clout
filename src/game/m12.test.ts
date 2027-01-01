// M12-1 (v0.7): the Neon Editorial rig draws every look, piece, pose and face the game uses.
import { firstSkin } from '../data/vanItems';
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
  it('are the converter\'s 16 close pieces, and since the shops package (v0.8) each draws as a stand-in with painted details', async () => {
    const { artMissing } = await import('../character/characterAssets');
    const { hasStandIn } = await import('../data/clothingArt');
    const close = [...new Set(CLOTHING.filter((c) => c.kit).map((c) => c.kit!))].filter((k) => artMissing(k) || hasStandIn(k));
    expect(close.length).toBe(16);
    expect(close.every(hasStandIn)).toBe(true);
    expect(close.filter(artMissing)).toEqual([]);
    const look = rigCharacter(DEFAULT_LOOK, ['jacket_racer_red']) as RigCharacter;
    const drawn = toNeon(look).character as unknown as { outer: { id: string }; art: Record<string, string> };
    expect(drawn.outer.id).toBe('biker');
    expect(drawn.art).toEqual({ outer: 'jacket_racer_red' });
  });
});

describe('M12-2 · the scene engine and the game', () => {
  // The engine is a classic script: run it in this test's global scope (it reads globalThis.CTRig).
  const CT_PETS = () => (globalThis as unknown as { CTRig: { pets: Record<string, unknown> } }).CTRig.pets;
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
    const { locationScene, STORE_SCENE, HOME_SCENE } = await import('../data/sceneMap');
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
    // v0.8: every pet the game offers is one the rig draws.
    const { PETS } = await import('../data/pets');
    for (const p of PETS) expect(CT_PETS()[p.id], p.id).toBeDefined();
  });

  it('v0.8: placed pieces draw in their own slot, a top on its desk or table; the light follows the slot', async () => {
    const api = await load();
    const { homeFurniture, lightFor } = await import('../world/scene');
    const { scenePiece } = await import('../world/StudioScene');
    const room = homeFurniture({ bed: 'single-bed', niche1: 'mannequin', desk: 'desk.simple', 'desk.top': 'setup.laptop', 'table.top': 'decor.books' }, scenePiece);
    expect(room.bed).toEqual({ v: 'mattress' });
    expect(room.niche1).toEqual({ v: 'mannequin' });
    expect(room.desk).toEqual({ v: 'simple', t: 'laptop' });
    expect(room.table).toBeUndefined(); // a top with no table under it is not drawn
    // Preview 17 (Dec 20): every home and place has four times of day, one per slot.
    expect([0, 1, 2, 3].map((s) => lightFor(api, { kind: 'home' }, s))).toEqual([0, 1, 2, 3]);
    expect([0, 1, 2, 3].map((s) => lightFor(api, { kind: 'location', id: 'park' }, s))).toEqual([0, 1, 2, 3]);
  });

  it('v0.8: the generated slot table matches the engine (SD 7.3 counts); every piece is sold, and every item names a real piece', async () => {
    const api = await load();
    const { ENGINE_HOME_SLOTS, ENGINE_PIECES, ENGINE_TOPS } = await import('../data/homeSlots');
    const { FURNITURE } = await import('../data/furniture');
    const { HOMES } = await import('../data/homes');
    for (const [id, , , slots] of api.PIECES.HOMES) expect(ENGINE_HOME_SLOTS[id].map((s) => s[0]), id).toEqual(slots.map((s: { id: string }) => s.id));
    // SD 7.3: furniture, niche, signature and pet slots per tier.
    const counts = HOMES.map((h) => ['furniture', 'niche', 'signature'].map((k) => h.slots.filter((s) => s.kind === k && !s.on).length).concat(h.petSlots));
    // Dec 20 (preview 17): tier 2 is the lead's redrawn Bedroom corner: bed and desk, a niche, a signature and a pet.
    expect(counts).toEqual([[1, 1, 0, 0], [2, 1, 1, 1], [3, 1, 1, 1], [3, 2, 1, 1], [4, 2, 1, 2], [4, 2, 2, 2], [4, 2, 2, 2], [4, 2, 2, 2]]);
    const all: Record<string, string[]> = { ...Object.fromEntries(Object.entries(ENGINE_PIECES).map(([c, l]) => [c, l.map(([v]) => v)])), setup: ENGINE_TOPS.desk.map(([v]) => v), decor: ENGINE_TOPS.table.map(([v]) => v) };
    for (const item of FURNITURE) expect(all[item.fits!]?.includes(item.piece!), item.id).toBe(true);
    const sold = new Set(FURNITURE.map((f) => `${f.fits}.${f.piece}`));
    for (const [cat, list] of Object.entries(all)) {
      if (cat === 'lounge') continue; // its two beds are the bed slot's
      if (cat.startsWith('equip')) continue; // preview 17: equipment is drawn from what the Equipment store sold, not sold as furniture
      for (const v of list) if (!['unbox', 'dock', 'rchair', 'awards', 'boxes', 'pshelf', 'dwall', 'gallery'].includes(v)) expect(sold.has(`${cat}.${v}`), `${cat}.${v}`).toBe(true);
    }
    const ids = FURNITURE.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('v0.8: placing follows the engine (kinds, large slots, steps, tops); save v12 renames, refunds and refits', async () => {
    const { createInitialState } = await import('./store');
    const { placeItemState, removeItemState } = await import('./home');
    const { deserialize } = await import('./save');
    let s = createInitialState('demo');
    expect(s.owned.placed.bed).toBe('single-bed');
    s = { ...s, owned: { ...s.owned, homeId: 'bakery-room', storage: ['decor.books', 'side-table', 'shoe-wall', 'walk-in-wardrobe'] } };
    expect(placeItemState(s, 'bed', 'side-table').owned.placed.bed).toBe('single-bed');
    expect(placeItemState(s, 'niche1', 'shoe-wall').owned.placed.niche1).toBe('full-length-mirror'); // large piece, small slot: the demo's mirror stays
    expect(placeItemState({ ...s, owned: { ...s.owned, homeId: 'small-apartment' } }, 'sig1', 'walk-in-wardrobe').owned.placed.sig1).toBeUndefined(); // step 3 needs the City apartment
    s = { ...s, owned: { ...s.owned, homeId: 'small-apartment' } };
    expect(placeItemState(s, 'table.top', 'decor.books').toast).toMatch(/first/);
    s = placeItemState(placeItemState(s, 'table', 'side-table'), 'table.top', 'decor.books');
    expect(s.owned.placed['table.top']).toBe('decor.books');
    s = removeItemState(s, 'table');
    expect(s.owned.placed['table.top']).toBeUndefined();
    expect(s.owned.storage).toEqual(expect.arrayContaining(['decor.books', 'side-table']));

    const old = createInitialState('demo');
    const money = old.player.money;
    const v11 = JSON.stringify({ v: 11, savedAt: '', state: { ...old, owned: { ...old.owned, homeId: 'small-apartment', placed: { sofa: 'sofa.tufted', rug: 'rug.persian', chair: 'chair.egg', decor: 'decor.lava', table: 'table.marble', shelf: 'mannequin', wallC: 'clothes-rail' }, storage: ['poster'], pets: ['exotic'] } } });
    const moved = deserialize(v11)!;
    expect(moved.owned.placed).toEqual({ sofa: 'lounge.tufted', chair: 'seat.egg', 'table.top': 'decor.lava', table: 'table.marble', niche1: 'mannequin', sig1: 'clothes-rail' });
    expect(moved.player.money).toBe(money + 240 + 25); // the Persian rug and the poster, sold back
    // v16 (shops package): pets wear their first skin.
    expect(moved.owned.pets).toEqual([{ species: 'axolotl', coat: firstSkin('axolotl'), accessories: [] }]);
  });

  it('M12-3: every standing Neon pose and face is offered, no sitting one; poses with a prop hold it; looping poses have a second key', async () => {
    const { POSE_LOOPS, POSE_PROPS } = await import('../data/look');
    const offered = new Set(POSE_FAMILIES.flatMap((f) => f.poses).map((p) => toNeon(rigCharacter(DEFAULT_LOOK, []), p).pose));
    const seconds = new Set(Object.values(POSE_LOOPS).map(([b]) => b));
    // Sitting poses are not offered for posts (lead, Dec 22): places have no seat under the character.
    const sits = (p: string) => Boolean((CT.poses as Record<string, { sit?: unknown }>)[p].sit) || /^sit/.test(p);
    for (const p of offered) expect(sits(p), p).toBe(false);
    for (const p of Object.keys(CT.poses).filter((q) => !sits(q))) expect(offered.has(p) || seconds.has(p), p).toBe(true);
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
    for (const [slot, list] of Object.entries(NEON_PIECES)) for (const p of list) // A waistcoat or sweater vest is sold as the vest over a top (ADR-114).
      expect(sold.has(`${slot}.${p}`) || (slot === 'top' && sold.has(`outer.${p}`)), `${slot}.${p}`).toBe(true);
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

