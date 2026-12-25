import { describe, expect, it } from 'vitest';
import { OWN_PLACES } from '../../data/sceneMap';
import { OWN_PLACE_IDS, registerOwnPlaces } from '.';

/* eslint-disable @typescript-eslint/no-explicit-any */
describe('our own places (v0.9: the factory)', () => {
  // The engine is a classic script: run it here, as the m12 tests do (it reads globalThis.CTRig).
  const load = async () => {
    const g = globalThis as unknown as { CTRig?: unknown; CTScene?: unknown };
    if (!g.CTScene) {
      g.CTRig ??= (await import('../../character/characterAssets')).CT;
      (0, eval)((await import('../../../public/scene/ct-scene.js?raw')).default);
      (g.CTScene as any).RE.ramps((g.CTScene as any).RAMPS);
    }
    return g.CTScene as any;
  };

  it('are the ones the game lists', () => {
    expect(OWN_PLACE_IDS).toEqual(OWN_PLACES);
  });

  it('join the engine once, with their crowd, and build at every time of day', async () => {
    const api = await load();
    const before = api.LOCATIONS.length;
    registerOwnPlaces(api);
    registerOwnPlaces(api); // a second call changes nothing
    expect(api.LOCATIONS.length).toBe(before + OWN_PLACES.length);
    for (const id of OWN_PLACES) {
      const def = api.LOCATIONS.find((l: { id: string }) => l.id === id);
      expect(def, id).toBeDefined();
      expect(api.CROWD.SCENES[id], id).toBeDefined();
      for (const time of [0, 1, 2, 3]) {
        const set = api.makeLocation(def, time);
        expect(set.live.length, `${id} ${time}`).toBe(def.props.length);
        expect(set.live.every((p: { b: { parts: unknown[] } }) => p.b.parts.length > 0)).toBe(true);
      }
      api.CROWD.open(id);
      expect(api.CROWD.list.filter((p: { staff?: string }) => p.staff).length, id).toBe(api.CROWD.SCENES[id].staff.length);
      api.CROWD.close();
    }
  });
});
