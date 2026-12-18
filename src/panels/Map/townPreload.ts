// v0.8 (ADR-052): paint the town ahead, so the Map opens at once. Runs a few seconds after the game
// loads and again on each new day (the season or holiday look may change). The town paints itself in
// small steps, so the game never freezes.
import { useEffect } from 'react';
import { calendar } from '../../game/selectors';
import { preload, type TownSeason } from './town-map/town-map';

export function useTownPreload(day: number): void {
  useEffect(() => {
    const t = window.setTimeout(() => {
      const c = calendar(day);
      void preload({ calendar: { season: c.season.toLowerCase() as TownSeason, day: c.dayOfSeason } }).catch(() => {});
    }, 4000);
    return () => window.clearTimeout(t);
  }, [day]);
}
