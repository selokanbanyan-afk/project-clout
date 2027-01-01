// v0.8 (ADR-052): paint the town ahead, so the Map opens at once. Runs a few seconds after the game
// loads and again on each new day (the season or holiday look may change). The town paints itself in
// small steps, so the game never freezes.
import { useEffect } from 'react';
import { calm } from '../../utils/calm';
import { calendar } from '../../game/selectors';
import { preload, type TownSeason } from './town-map/town-map';

/** Paints the town as it looks on a day; done when it is ready to show. */
export async function paintTown(day: number): Promise<void> {
  const c = calendar(day);
  await preload({ calendar: { season: c.season.toLowerCase() as TownSeason, day: c.dayOfSeason } });
}

export function useTownPreload(day: number): void {
  useEffect(() => {
    const t = window.setTimeout(() => {
      void calm().then(() => paintTown(day)).catch(() => {});
    }, 4000);
    return () => window.clearTimeout(t);
  }, [day]);
}
