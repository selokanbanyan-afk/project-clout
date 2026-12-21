import { describe, expect, it } from 'vitest';
import { backLabel, backTarget, withFrom } from './navHistory';
import type { PanelRequest } from './panelTypes';

const label = (r: PanelRequest) => (r.id === 'map' && r.store ? `Map · ${r.store}` : r.id);

describe('navigation history (v0.9 Back)', () => {
  it('a panel opened from another remembers it', () => {
    const style = withFrom({ id: 'action', tab: 'content' }, { id: 'style' });
    expect(style?.from).toEqual({ id: 'action', tab: 'content' });
    expect(backTarget(style)).toEqual({ to: 'panel', request: { id: 'action', tab: 'content' } });
    expect(backLabel(style, label)).toBe('action');
  });

  it('from the Studio, or with nothing behind, Back closes', () => {
    expect(withFrom(null, { id: 'team' })).toEqual({ id: 'team' });
    expect(backTarget({ id: 'team' })).toEqual({ to: 'studio' });
    expect(backLabel({ id: 'team' }, label)).toBeNull();
    expect(withFrom({ id: 'team' }, null)).toBeNull();
  });

  it('an explicit origin wins', () => {
    const r = withFrom({ id: 'action', tab: 'jobs' }, { id: 'style', from: { id: 'action', tab: 'content' } });
    expect(r?.from).toEqual({ id: 'action', tab: 'content' });
  });

  it('the same panel keeps its own origin (Map town → store)', () => {
    const shop = withFrom({ id: 'home', tab: 'furnish' }, { id: 'map', store: 'furniture' });
    expect(backLabel(shop, label)).toBe('home');
    const other = withFrom(shop, { id: 'map', store: 'van' });
    expect(other?.from).toEqual({ id: 'home', tab: 'furnish' });
  });

  it('a store opened without an origin goes back to the town', () => {
    expect(backTarget({ id: 'map', store: 'van' })).toEqual({ to: 'panel', request: { id: 'map' } });
    expect(backTarget({ id: 'map' })).toEqual({ to: 'studio' });
  });

  it('the Menu is an origin', () => {
    expect(backTarget({ id: 'settings', from: 'menu' })).toEqual({ to: 'menu' });
    expect(backLabel({ id: 'settings', from: 'menu' }, label)).toBe('Menu');
  });

  it('opening a panel already in the chain goes back to it, not round a loop', () => {
    const style = withFrom({ id: 'action' }, { id: 'style' });
    const action = withFrom(style, { id: 'action' });
    expect(action?.from).toBeUndefined();
    const profile = withFrom({ id: 'flaunt' }, { id: 'profile' });
    const settings = withFrom(profile, { id: 'settings' });
    expect(backTarget(settings)).toEqual({ to: 'panel', request: { id: 'profile', from: { id: 'flaunt' } } });
  });

  it('drops one-off signals and keeps the chain short', () => {
    const r = withFrom({ id: 'flaunt', reset: 3 }, { id: 'profile' });
    expect(r?.from).toEqual({ id: 'flaunt' });
    let at: PanelRequest | null = { id: 'flaunt' };
    for (const id of ['profile', 'settings', 'appearance', 'goals', 'cash', 'team'] as const) at = withFrom(at, { id });
    let n = 0;
    for (let f = at?.from; f && f !== 'menu'; f = f.from) n++;
    expect(n).toBeLessThanOrEqual(4);
  });
});
