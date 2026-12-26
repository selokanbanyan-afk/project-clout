// ─────────────────────────────────────────────────────────────
// MAP (GDD 5.2, SD chapter 6): the town, with the five shopping
// destinations. Choosing a place opens that store inside the Map;
// "← Map" returns to the town, with the character standing at the
// store it just left. The Studio's building is scenery only (no label,
// no click): the player moves home, so the town can't show where they
// live. Studio objects can open a store directly (the equipment spot
// opens the Electronic Store), via request.store.
//
// v0.8 (M13, ADR-052): the town is the isometric town module
// (./town-map, from the "clout-town-map" package, never edited, with
// ONE exception the lead approved on Dec 18: in town-map.js's frame(),
// a hidden place gets no yellow outline; search "Clout Tycoon edit" and
// redo it if the package is ever replaced): it
// follows the game's calendar (season and holiday looks), the day
// slot's light, and the Background motion setting. Travel stays
// instant: a store opens on the click (onPlace), while the character
// sets off walking there.
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { useEffect, useRef, useState } from 'react';
import { tutorialSignal } from '../../game/commands';
import type { PanelProps, StoreId } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { useUiSettings } from '../../app/uiSettings';
import { DAY_SLOTS } from '../../config/gameConfig';
import { calendar } from '../../game/selectors';
import { ClothingStore } from './ClothingStore';
import { ElectronicStore } from './ElectronicStore';
import { FurnitureStore } from './FurnitureStore';
import { RealEstateOffice } from './RealEstateOffice';
import { VanStore } from './VanStore';
import { TownMap } from './town-map/TownMap';
import type { TownMapOptions, TownPlaceId, TownSeason, TownTime } from './town-map/town-map';
import './Map.css';

/** `short` is the town's label: the module's own short names, which fit a phone. */
type Destination = { id: StoreId; name: string; short: string; sells: string; town: TownPlaceId };

const DESTINATIONS: Destination[] = [
  { id: 'furniture', name: tx('Home furniture store', 'Toko furnitur'), short: tx('Furniture store', 'Toko furnitur'), sells: tx('Furniture, niche items, signature pieces', 'Furnitur, barang niche, barang andalan'), town: 'furniture-store' },
  { id: 'equipment', name: tx('Equipment store', 'Toko peralatan'), short: tx('Equipment store', 'Toko peralatan'), sells: tx('Camera, lighting, audio, editing', 'Kamera, lampu, audio, editing'), town: 'electronics-store' },
  { id: 'van', name: tx('Yin and Yang Van', 'Van Yin dan Yang'), short: tx('Yin and Yang Van', 'Van Yin dan Yang'), sells: tx('Mystery boxes, Van Specials', 'Kotak misteri, Spesial Van'), town: 'van' },
  { id: 'clothing', name: tx('Clothing Stores', 'Toko baju'), short: tx('Clothing store', 'Toko baju'), sells: tx('Basic, Trendy, Designer, Couture', 'Basic, Trendy, Desainer, Couture'), town: 'boutique' },
  { id: 'realestate', name: tx('Real-Estate Office', 'Kantor properti'), short: tx('Real-Estate Office', 'Kantor properti'), sells: tx('Homes: move up, or down', 'Rumah: naik kelas, atau turun'), town: 'real-estate-office' },
];

export const STORE_NAMES: Record<StoreId, string> = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d.name])) as Record<StoreId, string>;
/** The town labels' short names, also used by the address bar (shell/Shell.tsx). */
export const STORE_SHORT: Record<StoreId, string> = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d.short])) as Record<StoreId, string>;

/** The game's names on the town's labels and buttons (a constant, so the map never re-reads it). */
const PLACE_OPTIONS: TownMapOptions['places'] = {
  ...Object.fromEntries(DESTINATIONS.map((d) => [d.town, { name: d.short, say: d.sells }])),
};

const storeOf = (id: TownPlaceId): StoreId | null => DESTINATIONS.find((d) => d.town === id)?.id ?? null;
const townOf = (id: StoreId): TownPlaceId | undefined => DESTINATIONS.find((d) => d.id === id)?.town;

export function MapPanel({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const motion = useUiSettings().motion !== 'off';
  const [store, setShown] = useState<StoreId | null>(request.store ?? null);
  // The address bar reads the request, so opening or leaving a store updates it too (same panel: no remount).
  const setStore = (next: StoreId | null) => { setShown(next); onOpen(next ? { id: 'map', store: next } : { id: 'map' }); };
  // Where the character stands on the town: the last store visited (at first the town's own start,
  // the furniture store; the Studio is not on the map since town map v1.1).
  const [at, setAt] = useState<TownPlaceId | undefined>(request.store ? townOf(request.store) : undefined);
  // M13: Brian's tutorial notices a store opening and closing (D2-3).
  const shown = useRef<StoreId | null>(null);
  useEffect(() => {
    if (shown.current && shown.current !== store) tutorialSignal(`close:store:${shown.current}`);
    if (store && store !== shown.current) tutorialSignal(`open:store:${store}`);
    shown.current = store;
  }, [store]);
  useEffect(() => () => { if (shown.current) tutorialSignal(`close:store:${shown.current}`); }, []);
  const today = calendar(state.player.day);
  // No New Year on the very first morning (Spring 1, year 1): the town would greet a player who has
  // only just arrived. The module has no switch for it, so that one day shows as Spring 2 (same look).
  const firstDay = today.year === 1 && today.season === 'Spring' && today.dayOfSeason === 1;
  const townDay = { season: today.season.toLowerCase() as TownSeason, day: firstDay ? 2 : today.dayOfSeason };
  const time = (DAY_SLOTS[Math.min(state.day.slotIndex, DAY_SLOTS.length - 1)] ?? 'Morning').toLowerCase() as TownTime;

  if (store) {
    const back = () => setStore(null);
    // v0.8 (shops package, ADR-064): each shop page brings its own header and two windows.
    return (
      <div className="ct-shops cs-page">
        {store === 'clothing' && <ClothingStore onBack={back} />}
        {store === 'furniture' && <FurnitureStore onBack={back} />}
        {store === 'equipment' && <ElectronicStore onBack={back} />}
        {store === 'realestate' && <RealEstateOffice onBack={back} />}
        {store === 'van' && <VanStore onBack={back} />}
      </div>
    );
  }

  return (
    <div className="town">
      <div className="town__map" role="group" aria-label={tx('Town map', 'Peta kota')}>
        <TownMap
          calendar={townDay}
          time={time}
          motion={motion ? undefined : false}
          place={at}
          places={PLACE_OPTIONS}
          footer={false}
          whole
          onPlace={(id) => {
            const next = storeOf(id);
            setAt(id);
            if (next) setStore(next);
            else onOpen(null);
          }}
        />
      </div>
    </div>
  );
}
