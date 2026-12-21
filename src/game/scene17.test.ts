import { describe, expect, it } from 'vitest';
import { ENGINE_HOME_SLOTS } from '../data/homeSlots';
import { EQUIPMENT_LINES } from '../data/equipment';
import { EQUIPMENT_PIECES, equipmentInRoom } from '../data/sceneMap';
import { HOMES } from '../data/homes';

describe('Dec 20 · preview 17 backgrounds', () => {
  it("every home has the engine's four equipment slots, and each Equipment tier names one of its pieces in order", () => {
    for (const [home, slots] of Object.entries(ENGINE_HOME_SLOTS)) {
      for (const line of ['camera', 'lighting', 'audio', 'editing'] as const) {
        const slot = slots.find(([id]) => id === line);
        expect(slot, `${home} ${line}`).toBeDefined();
        // The camera's tiers start at 1; the others start at tier 2 (tier 1 is never drawn).
        expect(EQUIPMENT_PIECES[line].filter(Boolean), `${home} ${line}`).toEqual(slot![5]);
      }
    }
    for (const line of EQUIPMENT_LINES) expect(EQUIPMENT_PIECES[line.id as keyof typeof EQUIPMENT_PIECES]).toHaveLength(line.tiers.length);
    expect(equipmentInRoom({ camera: 0, lighting: 0, audio: 2, editing: 7 })).toEqual({ camera: { v: 'phone1' }, audio: { v: 'clipon' }, editing: { v: 'renderfarm' } });
  });

  it('equipment slots are never furniture slots', () => {
    for (const h of HOMES) for (const s of h.slots) expect(['camera', 'lighting', 'audio', 'editing']).not.toContain(s.id);
  });
});
