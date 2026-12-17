// ─────────────────────────────────────────────────────────────
// MAP (GDD 5.2, SD chapter 6): the town, drawn as a map, with the
// four shopping destinations. Clicking a pin opens that store
// inside the Map; "← Map" returns to the town.
// Studio objects can open a store directly (the equipment spot
// opens the Electronic Store), via request.store.
// Travel is instant, so there's no player marker. The map's look
// and layout are OPEN: this is a block diagram.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import type { PanelProps, StoreId } from '../../app/panelTypes';
import { Open } from '../../components/Bits';
import { ClothingStore } from './ClothingStore';
import { ElectronicStore } from './ElectronicStore';
import { FurnitureStore } from './FurnitureStore';
import { RealEstateOffice } from './RealEstateOffice';
import { VanStore } from './VanStore';
import { PlaceScene } from '../../world/PlaceScene';
import { STORE_SCENE } from '../../data/sceneMap';
import './Map.css';

type Destination = { id: StoreId; name: string; sells: string; x: number; y: number };

// Positions are % of the map. Layout is a placeholder (OPEN).
const DESTINATIONS: Destination[] = [
  { id: 'furniture', name: 'Home furniture store', sells: 'Furniture, niche items, signature pieces', x: 22, y: 28 },
  { id: 'equipment', name: 'Equipment electronic store', sells: 'Camera, lighting, audio, editing', x: 76, y: 24 },
  { id: 'van', name: 'Yin and Yang Van', sells: 'Mystery boxes, Van Specials', x: 70, y: 74 },
  { id: 'clothing', name: 'Clothing Stores', sells: 'Basic, Trendy, Designer, Couture', x: 26, y: 72 },
  { id: 'realestate', name: 'Real-Estate Office', sells: 'Homes: move up, or down', x: 48, y: 46 },
];

export const STORE_NAMES: Record<StoreId, string> = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d.name])) as Record<StoreId, string>;

export function MapPanel({ request }: PanelProps) {
  const [store, setStore] = useState<StoreId | null>(request.store ?? null);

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
        {/* Streets: a cross and a ring road, all placeholder shapes */}
        <span className="town__street town__street--h" />
        <span className="town__street town__street--v" />
        <span className="town__block" style={{ left: '6%', top: '8%', width: '30%', height: '34%' }} />
        <span className="town__block" style={{ left: '60%', top: '6%', width: '34%', height: '36%' }} />
        <span className="town__block" style={{ left: '8%', top: '58%', width: '32%', height: '34%' }} />
        <span className="town__block town__block--park" style={{ left: '58%', top: '58%', width: '34%', height: '34%' }}>
          <span className="small muted">park</span>
        </span>

        {DESTINATIONS.map((d) => (
          <button key={d.id} type="button" className="town__pin" style={{ left: `${d.x}%`, top: `${d.y}%` }} onClick={() => setStore(d.id)} title={d.sells}>
            <span className="town__pin-mark" aria-hidden="true" />
            <span className="town__callout">
              <strong>{d.name}</strong>
            </span>
          </button>
        ))}
      </div>
      <Open>The map's look and layout. Five destinations (GDD 5.2 plus the Real-Estate Office); travel is instant.</Open>
    </div>
  );
}
