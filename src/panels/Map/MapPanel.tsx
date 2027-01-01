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
//
// v0.9 (transitions): the town stays mounted under an open store (still,
// motion off while covered), so leaving a store never reloads the town
// or moves the character; the store fades in over it and out again.
// Back to the town is the window's own Back ("‹ Map"; App.tsx), and
// Escape goes the same way. The open store is the request's `store`.
//
// v0.9 (mobile): with the town still (motion Off, or under a store), the module draws it once.
// iOS can throw a canvas's pixels away while the page is away, so when the page shows again the
// town is let move for a moment (its own setMotion), which draws it again, then stilled again.
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { useContext, useEffect, useRef, useState } from 'react';
import { Leaving } from '../leaving';
import { NAV_MS, usePresence } from '../../components/navMotion';
import { Icon, type IconName } from '../../components/Icon';
import { tutorialSignal } from '../../game/commands';
import type { PanelProps, StoreId } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { useFirstTime } from '../../components/FirstTime';
import { useUiSettings } from '../../app/uiSettings';
import { DAY_SLOTS } from '../../config/gameConfig';
import { calendar } from '../../game/selectors';
import { findReady, pickUpFind, townFind } from '../../game/townFinds';
import { useHelpTopic } from '../../components/partTopic';
import { closedBy, lockLine, partLock, partOfPlace } from '../../game/features';
import { tutorialActive } from '../../game/tutorial';
import { ClothingStore } from './ClothingStore';
import { ElectronicStore } from './ElectronicStore';
import { FurnitureStore } from './FurnitureStore';
import { RealEstateOffice } from './RealEstateOffice';
import { ShopPin } from './shopKit';
import { VanStore } from './VanStore';
import { TownMap } from './town-map/TownMap';
import type { TownMapOptions, TownPlaceId, TownSeason, TownTime } from './town-map/town-map';
import './Map.css';

/** `short` is the town's label: the module's own short names, which fit a phone. */
type Destination = { id: StoreId; name: string; short: string; sells: string; town: TownPlaceId; /** On the phone's row of shops (ADR-088). */ icon: IconName; chip: string };

const DESTINATIONS: Destination[] = [
  { id: 'furniture', name: tx('Furniture store', 'Toko furnitur'), short: tx('Furniture store', 'Toko furnitur'), sells: tx('Furniture, niche items, signature pieces', 'Furnitur, barang niche, barang andalan'), town: 'furniture-store', icon: 'sofa', chip: tx('Furniture', 'Furnitur') },
  { id: 'equipment', name: tx('Equipment store', 'Toko peralatan'), short: tx('Equipment store', 'Toko peralatan'), sells: tx('Camera, lighting, audio, editing', 'Kamera, lampu, audio, editing'), town: 'electronics-store', icon: 'equipment', chip: tx('Equipment', 'Peralatan') },
  { id: 'van', name: tx('Yin and Yang Van', 'Van Yin dan Yang'), short: tx('Yin and Yang Van', 'Van Yin dan Yang'), sells: tx('Mystery boxes, Van Specials', 'Kotak misteri, Spesial Van'), town: 'van', icon: 'box', chip: 'Van' },
  { id: 'clothing', name: tx('Clothing store', 'Toko baju'), short: tx('Clothing store', 'Toko baju'), sells: tx('Basic, Trendy, Premium, Designer, Couture', 'Basic, Trendy, Premium, Designer, Couture'), town: 'boutique', icon: 'style', chip: tx('Clothes', 'Baju') },
  { id: 'realestate', name: tx('Real-Estate Office', 'Kantor properti'), short: tx('Real-Estate Office', 'Kantor properti'), sells: tx('Homes: bigger or smaller', 'Rumah: lebih besar atau kecil'), town: 'real-estate-office', icon: 'home', chip: tx('Homes', 'Rumah') },
];

export const STORE_NAMES: Record<StoreId, string> = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d.name])) as Record<StoreId, string>;
/** The town labels' short names, also used by the address bar (shell/Shell.tsx). */
export const STORE_SHORT: Record<StoreId, string> = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d.short])) as Record<StoreId, string>;

/** The game's names on the town's labels and buttons (a constant, so the map never re-reads it). */
const PLACE_OPTIONS: TownMapOptions['places'] = {
  ...Object.fromEntries(DESTINATIONS.map((d) => [d.town, { name: d.short, say: d.sells }])),
};

/** v0.9 (mobile): how long a still town moves to draw itself again (a few of its 30-a-second frames). */
const NUDGE_MS = 150;

const storeOf = (id: TownPlaceId): StoreId | null => DESTINATIONS.find((d) => d.town === id)?.id ?? null;
const townOf = (id: StoreId): TownPlaceId | undefined => DESTINATIONS.find((d) => d.id === id)?.town;

export function MapPanel({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const motion = useUiSettings().motion !== 'off';
  // The store comes from the request (the address bar, Back and Escape read it too; same panel: no remount).
  const store = request.store ?? null;
  useFirstTime(store && `store:${store}`);
  useHelpTopic(store ? partOfPlace({ id: 'map', store }) ?? 'map' : 'map');
  // ADR-106: a shop that isn't open yet says what opens it (App keeps every other way in shut too).
  const setStore = (next: StoreId | null) => onOpen(next ? { id: 'map', store: next } : { id: 'map' });
  const shut = (id: StoreId) => { const part = closedBy(state, { id: 'map', store: id }); return part && partLock(state, part); };
  const shop = usePresence(store, NAV_MS.sheetClose);
  // Where the character stands on the town: the last store visited (at first the town's own start,
  // the furniture store; the Studio is not on the map since town map v1.1).
  const [at, setAt] = useState<TownPlaceId | undefined>(request.store ? townOf(request.store) : undefined);
  // M13: Brian's tutorial notices a store opening and closing (D2-3).
  const shown = useRef<StoreId | null>(null);
  useEffect(() => {
    if (shown.current && shown.current !== store) tutorialSignal(`close:store:${shown.current}`);
    if (store && store !== shown.current) { tutorialSignal(`open:store:${store}`); pickUpFind(store); }
    shown.current = store;
  }, [store]);
  useEffect(() => () => { if (shown.current) tutorialSignal(`close:store:${shown.current}`); }, []);
  const today = calendar(state.player.day);
  // No New Year on the very first morning (Spring 1, year 1): the town would greet a player who has
  // only just arrived. The module has no switch for it, so that one day shows as Spring 2 (same look).
  const firstDay = today.year === 1 && today.season === 'Spring' && today.dayOfSeason === 1;
  const townDay = { season: today.season.toLowerCase() as TownSeason, day: firstDay ? 2 : today.dayOfSeason };
  const time = (DAY_SLOTS[Math.min(state.day.slotIndex, DAY_SLOTS.length - 1)] ?? 'Morning').toLowerCase() as TownTime;

  // v0.9 (mobile): redraw a still town when the page shows again (see the header).
  const still = !(motion && !store);
  const leaving = useContext(Leaving);
  const [nudge, setNudge] = useState(false);
  useEffect(() => {
    if (!still) return;
    let t = 0;
    const again = () => {
      if (document.visibilityState === 'hidden') return;
      setNudge(true);
      window.clearTimeout(t);
      t = window.setTimeout(() => setNudge(false), NUDGE_MS);
    };
    document.addEventListener('visibilitychange', again);
    window.addEventListener('pageshow', again);
    return () => { document.removeEventListener('visibilitychange', again); window.removeEventListener('pageshow', again); window.clearTimeout(t); setNudge(false); };
  }, [still]);

  const find = townFind(state);
  const findAt = find && DESTINATIONS.find((d) => d.id === find.at);
  const back = () => setStore(null);
  const open = shop.value;
  return (
    <div className="map-stack">
      <div className="town" inert={store ? true : undefined} aria-hidden={store ? true : undefined}>
        <div className="town__map" role="group" aria-label={tx('Town map', 'Peta kota')}>
          <TownMap
            calendar={townDay}
            time={time}
            motion={leaving ? false : nudge ? true : motion && !store ? undefined : false}
            place={at}
            places={PLACE_OPTIONS}
            footer={false}
            whole
            onPlace={(id) => {
              const next = storeOf(id);
              if (!next || !shut(next)) setAt(id);
              if (next) setStore(next);
              else onOpen(null);
            }}
          />
        </div>
        {/* v0.9 (ADR-104): what is waiting in town today; the button goes there. */}
        {find && findAt && !tutorialActive(state) && (
          <button type="button" className="town__find" disabled={!findReady(state, find)} onClick={() => { setAt(findAt.town); setStore(findAt.id); }}>
            <Icon name="star" size={24} />
            <span><b>{tx('Today in town', 'Hari ini di kota')}: {findAt.short}</b><span>{find.there}</span></span>
            <i>{findReady(state, find) ? tx('Go', 'Ke sana') : tx('Opens at night', 'Buka malam')}</i>
          </button>
        )}
        {/* Phones, upright (ADR-088): the town is wider than the screen, so every shop is also one tap away here. */}
        <nav className="town__shops" aria-label={tx('Shops', 'Toko')}>
          {DESTINATIONS.map((d) => (
            <button key={d.id} type="button" data-tut={`map.chip.${d.id}`} className={shut(d.id) ? 'is-shut-part' : undefined} title={shut(d.id) ? lockLine(shut(d.id)!) : undefined} onClick={() => { if (!shut(d.id)) setAt(d.town); setStore(d.id); }}>{shut(d.id) && <i className="shut__lock" role="img" aria-label={lockLine(shut(d.id)!)}><Icon name="lock" size={16} /></i>}<Icon name={d.icon} size={24} /><span>{d.chip}</span>{find?.at === d.id && <i className="town__dot" aria-label={tx('Something new today', 'Ada yang baru hari ini')} />}</button>
          ))}
        </nav>
      </div>
      {/* v0.8 (shops package, ADR-064): each shop page brings its own header and two windows. */}
      {open && (
        <div key={open} className="ct-shops cs-page map-shop" data-leaving={shop.leaving || undefined} inert={shop.leaving || undefined}>
          <ShopPin />
          {open === 'clothing' && <ClothingStore onBack={back} />}
          {open === 'furniture' && <FurnitureStore onBack={back} />}
          {open === 'equipment' && <ElectronicStore onBack={back} />}
          {open === 'realestate' && <RealEstateOffice onBack={back} />}
          {open === 'van' && <VanStore onBack={back} />}
        </div>
      )}
    </div>
  );
}
