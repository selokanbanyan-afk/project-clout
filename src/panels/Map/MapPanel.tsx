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
import { PlaceScene } from '../../world/PlaceScene';
import { STORE_SCENE } from '../../data/sceneMap';
import { TownMap } from './town-map/TownMap';
import type { TownMapOptions, TownPlaceId, TownSeason, TownTime } from './town-map/town-map';
import './Map.css';

/** `short` is the town's label: the module's own short names, which fit a phone. */
type Destination = { id: StoreId; name: string; short: string; sells: string; town: TownPlaceId };

const DESTINATIONS: Destination[] = [
  { id: 'furniture', name: 'Home furniture store', short: 'Furniture store', sells: 'Furniture, niche items, signature pieces', town: 'furniture-store' },
  { id: 'equipment', name: 'Equipment electronic store', short: 'Equipment store', sells: 'Camera, lighting, audio, editing', town: 'electronics-store' },
  { id: 'van', name: 'Yin and Yang Van', short: 'Yin and Yang Van', sells: 'Mystery boxes, Van Specials', town: 'van' },
  { id: 'clothing', name: 'Clothing Stores', short: 'Clothing store', sells: 'Basic, Trendy, Designer, Couture', town: 'boutique' },
  { id: 'realestate', name: 'Real-Estate Office', short: 'Real-Estate Office', sells: 'Homes: move up, or down', town: 'real-estate-office' },
];

export const STORE_NAMES: Record<StoreId, string> = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d.name])) as Record<StoreId, string>;

/** The game's names on the town's labels and buttons (a constant, so the map never re-reads it). */
const PLACE_OPTIONS: TownMapOptions['places'] = {
  studio: { hidden: true },
  ...Object.fromEntries(DESTINATIONS.map((d) => [d.town, { name: d.short, say: d.sells }])),
};

const storeOf = (id: TownPlaceId): StoreId | null => DESTINATIONS.find((d) => d.town === id)?.id ?? null;
const townOf = (id: StoreId): TownPlaceId => DESTINATIONS.find((d) => d.id === id)?.town ?? 'studio';

export function MapPanel({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const motion = useUiSettings().motion !== 'off';
  const [store, setStore] = useState<StoreId | null>(request.store ?? null);
  // Where the character stands on the town: the last store visited (the Studio at first).
  const [at, setAt] = useState<TownPlaceId>(request.store ? townOf(request.store) : 'studio');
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
    return (
      <div className="store">
        <div className="store__nav">
          <button type="button" className="text-button" onClick={() => setStore(null)}>← Map</button>
          <strong>{STORE_NAMES[store]}</strong>
        </div>
        <div className="store__body">
          <PlaceScene key={store} place={STORE_SCENE[store]} label={`${STORE_NAMES[store]}: your character inside`} className="store__scene" />
          {store === 'furniture' && <FurnitureStore />}
          {store === 'equipment' && <ElectronicStore />}
          {store === 'van' && <VanStore />}
          {store === 'clothing' && <ClothingStore />}
          {store === 'realestate' && <RealEstateOffice />}
        </div>
      </div>
    );
  }

  return (
    <div className="town">
      <div className="town__map" role="group" aria-label="Town map">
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
