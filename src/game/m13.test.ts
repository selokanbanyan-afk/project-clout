// v0.8 (M13 follow-up): the town map reads the game's calendar; Home customisation follows SD 7.3.
import { describe, expect, it } from 'vitest';
import { ENGINE_DECO } from '../data/homeSlots';
import { HOMES, HOME_CUSTOMISE, canCustomise } from '../data/homes';
import { SCHEDULE } from '../data/events';
import { calendar } from './selectors';
import { createInitialState } from './store';
import { homeLookOf, moveHomeState, setHomeLookState } from './home';
import { deserialize } from './save';
import { HOLIDAYS, calendarFromDay, lookForCalendar } from '../panels/Map/town-map/town-map';

describe('v0.8 · the town map', () => {
  it('reads the same calendar as the game, and its holidays sit on the game\'s scheduled days', () => {
    for (let day = 1; day <= 112; day++) {
      const c = calendar(day), t = calendarFromDay(day);
      expect([t.season, t.day], String(day)).toEqual([c.season.toLowerCase(), c.dayOfSeason]);
    }
    const look = (season: string, day: number) => lookForCalendar({ season: season.toLowerCase() as 'spring', day }).event;
    for (const s of SCHEDULE) {
      const want = { 'new-year': 'newyear', 'new-years-eve': 'newyear', valentines: 'valentine', halloween: 'halloween', 'gift-season': 'christmas' }[s.id];
      if (want) expect(look(s.season, s.day), s.id).toBe(want);
    }
    expect(look('Autumn', 24)).toBe('none');
    expect(look('Winter', 1)).toBe('none');
    expect(HOLIDAYS.length).toBeGreaterThan(0);
  });
});

describe('v0.8 · Home customisation (SD 7.3)', () => {
  it('unlocks one part per tier, as SD 7.3 and the engine say', () => {
    for (const c of HOME_CUSTOMISE) expect(c.fromTier, c.key).toBe(ENGINE_DECO.unlock[c.key] + 1);
    expect(HOMES.map((h) => HOME_CUSTOMISE.filter((c) => canCustomise(h, c.key)).length)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it('a home keeps its own look; locked parts are refused; a new home starts as built; save v13', () => {
    let s = createInitialState('demo');
    expect(setHomeLookState(s, { wall: 32 })).toBe(s); // the Bedroom corner has nothing to change
    s = { ...s, owned: { ...s.owned, homeId: 'small-apartment' } };
    s = setHomeLookState(s, { wall: 32, floor: 25, lay: 'checker' });
    expect(homeLookOf(s)).toEqual({ wall: 32, floor: 25, lay: 'checker' });
    expect(setHomeLookState(s, { view: 'river' })).toBe(s); // window views come with the City apartment
    s = setHomeLookState(s, { wall: null });
    expect(homeLookOf(s)).toEqual({ floor: 25, lay: 'checker' });
    const moved = moveHomeState({ ...s, player: { ...s.player, money: 100_000 } }, 'city-apartment');
    expect(homeLookOf(moved)).toEqual({});
    const old = createInitialState('demo');
    const { homeLook: _gone, ...owned } = old.owned;
    const v12 = JSON.stringify({ v: 12, savedAt: '', state: { ...old, owned } });
    expect(deserialize(v12)!.owned.homeLook).toEqual({});
  });
});

describe('Dec 18 · the Room above a bakery is the first home', () => {
  it("starts in Brian's spare room, drawn with the Rented room's drawing; tier 2 uses the attic; save v14 swaps the two homes", async () => {
    const { HOMES: homes, findHome: find, homeDrawing } = await import('../data/homes');
    expect(homes[0].id).toBe('bakery-room');
    expect(createInitialState('new').owned.homeId).toBe('bakery-room');
    expect(find('bedroom-corner').tier).toBe(2);
    // Preview 17 (Dec 20) put the Rented room first in the engine, so the indexes are in order now.
    expect([homeDrawing(1), homeDrawing(2), homeDrawing(3)]).toEqual([0, 1, 2]);
    expect(homes[0].slots.map((s) => s.id)).toEqual(['bed', 'niche1']);
    const old = createInitialState('demo');
    const v13 = (homeId: string) => JSON.stringify({ v: 13, savedAt: '', state: { ...old, owned: { ...old.owned, homeId, homeLook: { [homeId]: { wall: 32 } } } } });
    const a = deserialize(v13('bedroom-corner'))!;
    expect([a.owned.homeId, a.owned.homeLook]).toEqual(['bakery-room', { 'bakery-room': { wall: 32 } }]);
    expect(a.owned.placed).toEqual({ bed: 'single-bed', niche1: 'full-length-mirror' });
    expect(deserialize(v13('bakery-room'))!.owned.homeId).toBe('bedroom-corner');
  });
});

describe('v0.8 · the mini-game package', () => {
  it('maps the eleven package actions to package games, each installed in public/minigames', async () => {
    const { ACTION_GAME, PACKAGE_GAMES, GAMES, GAME_TWISTS, PACKAGE_ART, PACKAGE_PLACE } = await import('../data/minigames');
    // Vite's glob import reads the package files (no Node types needed in the app's TypeScript).
    const sources = import.meta.glob<string>(['/public/minigames/src/*.js', '/public/minigames-ct/src/*.js'], { query: '?raw', import: 'default', eager: true });
    const art = Object.keys(import.meta.glob('/public/minigames/art/*.png'));
    const expected: Record<string, string> = {
      photo: 'perfectShot', 'short-video': 'editBay', livestream: 'goingLive', collab: 'inSync',
      moderation: 'commentCheck', 'waiting-tables': 'tableService', 'convenience-store': 'shelfMemory', factory: 'qualityControl',
      'boutique-shift': 'returnsRail', 'flyer-promo': 'flyerRun', 'runway-walk': 'styleShowdown',
    };
    for (const [action, game] of Object.entries(expected)) expect(ACTION_GAME[action], action).toBe(game);
    for (const [id, entry] of Object.entries(PACKAGE_GAMES)) {
      expect(GAMES[id as keyof typeof GAMES]?.name, id).toBeTruthy();
      const src = sources[`/public/${entry!.own ? 'minigames-ct' : 'minigames'}/src/${entry!.file}.js`] ?? '';
      // Games built on our kit register through K.game and know Rush hour; the others attach themselves and have no twists.
      const kit = src.includes(`K.game('${entry!.global}'`);
      expect(kit || src.includes(`MG.${entry!.global} =`), id).toBe(true);
      if (!kit) expect(GAME_TWISTS[id as keyof typeof GAME_TWISTS], id).toBeUndefined();
    }
    for (const name of [...PACKAGE_ART, ...Object.values(PACKAGE_PLACE)]) expect(art, name).toContain(`/public/minigames/art/${name}.png`);
  });

  it('draws each game\'s background where the player is: job games ask for the picture the engine replaces', async () => {
    const { PACKAGE_BACKDROP, PACKAGE_GAMES } = await import('../data/minigames');
    const sources = import.meta.glob<string>(['/public/minigames/src/*.js', '/public/minigames-ct/src/*.js'], { query: '?raw', import: 'default', eager: true });
    for (const [id, b] of Object.entries(PACKAGE_BACKDROP)) {
      const entry = PACKAGE_GAMES[id as keyof typeof PACKAGE_GAMES]!;
      const src = sources[`/public/${entry.own ? 'minigames-ct' : 'minigames'}/src/${entry.file}.js`] ?? '';
      // Content games take a place by name (o.place); job games ask for their own fixed picture.
      if (src.includes('K.game(')) continue; // our kit always draws o.place (kit.js)
      if (b!.at === 'post' || b!.at === 'home') expect(src, id).toContain('o.place');
      else expect(src, id).toContain(`C.pic('${b!.pic}')`);
    }
    expect(PACKAGE_BACKDROP.commentCheck?.slot, 'moderation happens at night').toBe(3);
  });
});

describe('v0.8 · our own games in the package style', () => {
  it('Outfit transition and Unboxing play Quick Change and Mystery Box', async () => {
    const { ACTION_GAME, PACKAGE_GAMES } = await import('../data/minigames');
    expect(ACTION_GAME['outfit-transition']).toBe('quickChange');
    expect(ACTION_GAME.unboxing).toBe('mysteryBox');
    const ours = { 'taste-test': 'tasteTest', 'game-clip': 'gameClip', gifted: 'flatLay', 'brand-deal': 'storyboard', 'prank-video': 'gotcha', 'workout-challenge': 'lastRep' } as const;
    for (const [action, game] of Object.entries(ours)) { expect(ACTION_GAME[action], action).toBe(game); expect(PACKAGE_GAMES[game]?.own, game).toBe(true); }
    expect(PACKAGE_GAMES.quickChange?.own && PACKAGE_GAMES.mysteryBox?.own).toBe(true);
  });

  it('every action plays a game of its own, drawn like the rest, and says so', async () => {
    const { ACTION_GAME, PACKAGE_GAMES, GAMES, DUEL_GAMES } = await import('../data/minigames');
    const { findAction } = await import('../data/actions');
    const games = Object.entries(ACTION_GAME).filter(([action]) => action !== 'duel');
    expect(new Set(games.map(([, g]) => g)).size, 'no two actions share a game').toBe(games.length);
    for (const [action, game] of games) {
      expect(PACKAGE_GAMES[game], action).toBeDefined();
      const def = findAction(action)?.def as { miniGame?: string } | undefined;
      if (def?.miniGame) expect(def.miniGame, action).toBe(GAMES[game].name);
    }
    for (const game of DUEL_GAMES) expect(PACKAGE_GAMES[game], game).toBeDefined();
  });

  it('a kit game never runs past the round limit, and explains itself the same way in both places', async () => {
    const { PACKAGE_GAMES, GAMES, ROUND_LIMIT } = await import('../data/minigames');
    const sources = import.meta.glob<string>('/public/minigames-ct/src/*.js', { query: '?raw', import: 'default', eager: true });
    expect(sources['/public/minigames-ct/src/kit.js']).toContain(`K.MAX = ${ROUND_LIMIT};`);
    for (const [id, entry] of Object.entries(PACKAGE_GAMES)) {
      if (!entry!.own) continue;
      const src = sources[`/public/minigames-ct/src/${entry!.file}.js`];
      expect(src.replaceAll("\\'", "'"), id).toContain(GAMES[id as keyof typeof GAMES].how);
      if (!src.includes('K.game(')) continue;
      const time = Number(/name: '[^']+', time: (\d+)/.exec(src)?.[1]);
      expect(time, id).toBeGreaterThan(0);
      expect(time, id).toBeLessThanOrEqual(ROUND_LIMIT);
    }
  });

  it('the duel stands for this week’s contest', async () => {
    const { contestOf, DUEL_GAMES } = await import('../data/minigames');
    expect([0, 1, 2, 3].map((w) => contestOf('duel', w))).toEqual([...DUEL_GAMES, DUEL_GAMES[0]]);
    expect(contestOf('perfectShot', 2)).toBe('perfectShot');
  });

  it('the find the Mystery Box shows is the one filming the box gives', async () => {
    const { filmedFind, filmRng, openFindState } = await import('./shopping');
    for (const box of ['glovebox', 'trunk', 'velvet-case', 'under-the-tarp']) {
      const base = createInitialState('demo');
      const s = { ...base, van: { ...base.van, boxes: { [box]: 1 } } };
      const shown = filmedFind(s)!;
      const opened = openFindState(s, box, filmRng(s, box)).van.lastPull!;
      expect([opened.id, opened.rarity, opened.pet?.coat, opened.pet?.shiny]).toEqual([shown.item.id, shown.rarity, shown.pet?.coat, shown.pet?.shiny]);
      expect(filmedFind(s)!.item.id, 'read only: the same every time').toBe(shown.item.id);
    }
  });
});

describe('Dec 26 · every niche grows (ADR-101)', () => {
  it('has a content type of its own from the start, from Rising and from Influencer, each with its own clip and topics', async () => {
    const { CONTENT } = await import('../data/actions');
    const { NICHES } = await import('../data/niches');
    const { topicsFor } = await import('../data/trends');
    const { clipFor } = await import('../data/videoClips');
    const { movesFor } = await import('../data/contentMoves');
    const { EQUIPMENT_WEIGHTS, TREND_CONTENT } = await import('../config/contentConfig');
    const clips = new Set<string>();
    for (const n of NICHES) {
      const own = CONTENT.filter((c) => c.niche === n.id);
      expect(own.map((c) => c.requires?.tier), n.id).toEqual([undefined, 'Rising', 'Influencer']);
      for (const c of own) {
        clips.add(clipFor({ kind: 'video', actionId: c.id, niche: n.id, at: 'home', seed: 'x' }).id);
        const w = EQUIPMENT_WEIGHTS[c.id];
        expect(w.camera + w.lighting + w.audio + w.editing, c.id).toBeCloseTo(1);
        expect(TREND_CONTENT, c.id).toContain(c.id);
        expect(new Set(movesFor(c.id)?.moves.map((m) => m.trend)).size, c.id).toBe(4);
        for (const t of c.topics ?? []) expect(topicsFor(n.id), `${c.id}: ${t}`).toContain(t);
      }
    }
    expect(clips.size).toBe(NICHES.length * 3);
  });
});
