import { describe, expect, it } from 'vitest';
import { EVENTS } from './events';
import { CARD_FACE, CHOICE_VERBS, EVENT_STAGING, EXTRA_ROLES, JOB_POSE, JOB_SCENE, castOf, choiceBeats, extraFor, openingBeats } from './eventStaging';
import { KIT_NEON } from './neonLook';
import { JOBS } from './actions';
import { OWN_PLACES } from './sceneMap';

import catalogText from '../character/neon/catalog.json?raw';
import engine from '../../public/scene/ct-scene.js?raw';

const catalog = JSON.parse(catalogText) as { poses: string[]; expressions: string[] };

describe('event staging', () => {
  it('sends every job to a place the scene engine draws', () => {
    // the engine's own places, or one of ours that is added to it as it loads (world/places/)
    const drawn = (place: string) => engine.includes(`P.set('${place}'`) || engine.includes(`L('${place}'`) || OWN_PLACES.includes(place);
    for (const [job, place] of Object.entries(JOB_SCENE)) {
      expect(JOBS.some((a) => a.id === job), job).toBe(true);
      expect(drawn(place), place).toBe(true);
    }
    for (const o of Object.values(EVENT_STAGING)) if (o.place && o.place !== 'home') expect(engine.includes(`'${o.place}'`) || OWN_PLACES.includes(o.place), o.place).toBe(true);
  });

  it('dresses extras only in pieces the rig has', () => {
    for (const role of EXTRA_ROLES) for (const set of role.wear) for (const id of set) expect(KIT_NEON[id], id).toBeDefined();
    for (const e of EVENTS.slice(0, 60)) for (const id of extraFor(e.id, e.cast, 0).wear) expect(KIT_NEON[id], id).toBeDefined();
  });

  it('draws the same extra for the same card', () => {
    expect(extraFor('store-3am-philosopher', 'A man holding one banana', 0)).toEqual(extraFor('store-3am-philosopher', 'A man holding one banana', 0));
  });

  it('uses only poses and faces the rig has, for every card and choice', () => {
    const poses = new Set(catalog.poses), faces = new Set(catalog.expressions);
    const check = (b: { me?: [string, string]; them?: [string, string] }) => {
      for (const p of [b.me, b.them]) if (p) { expect(poses.has(p[0]), p[0]).toBe(true); expect(faces.has(p[1]), p[1]).toBe(true); }
    };
    for (const p of Object.values(JOB_POSE)) expect(poses.has(p), p).toBe(true);
    for (const v of CHOICE_VERBS) { expect(poses.has(v.me), v.me).toBe(true); if (v.them) expect(poses.has(v.them), v.them).toBe(true); }
    for (const f of Object.values(CARD_FACE)) expect(faces.has(f), f).toBe(true);
    for (const e of EVENTS) {
      const { kind } = castOf(e);
      openingBeats(e, kind).forEach(check);
      e.choices.forEach((_, i) => (['good', 'bad', 'unique'] as const).forEach((v) => choiceBeats(e, i, v, kind).forEach(check)));
    }
  });

  it('reads the cast lines sensibly', () => {
    const kind = (id: string) => castOf(EVENTS.find((e) => e.id === id)!).kind;
    expect(kind('yacht-receipt')).toBe('person');
    expect(kind('store-3am-philosopher')).toBe('person');
    expect(kind('store-slushie')).toBe('thing');
    expect(kind('store-famous-customer')).toBe('person');
  });
});
