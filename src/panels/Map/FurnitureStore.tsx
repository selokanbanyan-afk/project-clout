// HOME STORE (SD 6.6, 7.4; v0.8 shops package, ADR-064): your own room
// on the left, drawn by the scene engine with the chosen piece in the
// slot it would take ("Empty room" or "With my things"); what it adds
// to the home bonus, what it replaces, and what else fits there. The
// shelves on the right, by category; niche items and signature pieces
// grouped by niche. Buy and store, or buy and place it at once.
// Pictures: public/shops/furniture (data/shopPictures.js).

import { tx } from '../../text/language';
import { term } from '../../text/terms';
import { useMemo, useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { useUiSettings } from '../../app/uiSettings';
import type { RigCharacter } from '../../character/characterAssets';
import { Icon } from '../../components/Icon';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { FURNITURE, FURNITURE_CATEGORIES, furnitureBonus, type FurnitureCategory, type FurnitureItem } from '../../data/furniture';
import { findHome, type HomeSlot } from '../../data/homes';
import { homeBonusCap } from '../../config/economyConfig';
import { fitsSlot } from '../../game/home';
import { placeItem } from '../../game/home';
import { furnitureBonusOf } from '../../game/performance';
import { buyFurniture, storePrice } from '../../game/shopping';
import { homeFurniture, useSceneApi } from '../../world/scene';
import { SceneView, type ActorSpec } from '../../world/SceneView';
import { homePlace, scenePiece } from '../../world/StudioScene';
import { SaleNote } from './SaleNote';
import { Fact, Gel, Glass, Pill, Seg, ShopHeader, ShopPic, money, Price, ShopScene, StoreViewButton, furniturePic } from './shopKit';
import { STORE_SCENE } from '../../data/sceneMap';

/** The picture on each category tab. */
const TAB_PIC: Record<string, string> = { Beds: 'bed.bed', Seating: 'lounge.modern', Desks: 'desk.drawers', Tables: 'table.marble', Statement: 'shelf.arcade', Tech: 'setup.single', Decor: 'decor.record', 'Niche items': 'niche.mannequin', 'Signature pieces': 'signature.vanity' };
const pct = (b: number) => Math.round(b * 100);

export function FurnitureStore({ onBack }: { onBack: () => void }) {
  const state = useGameState();
  const api = useSceneApi();
  const motion = useUiSettings().motion !== 'off';
  const home = findHome(state.owned.homeId);
  const [category, setCategory] = useState<FurnitureCategory>('Seating');
  const shelf = FURNITURE.filter((f) => f.category === category);
  const [picked, setPicked] = useState<string>(shelf[0]?.id ?? '');
  const [browsing, setBrowsing] = useState(true);
  const [room, setRoom] = useState<'empty' | 'mine'>('mine');
  const item = FURNITURE.find((f) => f.id === picked) ?? shelf[0];

  const price = (f: FurnitureItem) => storePrice(state, 'furniture', f.price);
  const owns = (id: string) => state.owned.storage.includes(id) || Object.values(state.owned.placed).includes(id);
  const inStorage = state.owned.storage.includes(item.id);
  const here = Object.values(state.owned.placed).includes(item.id);
  const mine = state.player.niche === item.niche || state.player.niche2 === item.niche;

  /** The slot this piece would take: a free one that fits, else the first that fits (what's there goes to storage). */
  const fitting = home.slots.filter((s) => fitsSlot(item, s, home));
  const slot: HomeSlot | undefined = fitting.find((s) => !state.owned.placed[s.id]) ?? fitting[0];
  const replaced = slot && state.owned.placed[slot.id] !== item.id ? FURNITURE.find((f) => f.id === state.owned.placed[slot.id]) : undefined;

  const now = furnitureBonusOf(state, state.owned.placed);
  const next = slot ? furnitureBonusOf(state, { ...state.owned.placed, [slot.id]: item.id }) : now;
  const cap = homeBonusCap(home.tier);
  const others = slot ? FURNITURE.filter((f) => f.id !== item.id && f.category !== 'Van finds' && fitsSlot(f, slot, home)).slice(0, 6) : [];

  // The room: your home in today's light, the piece in its slot.
  const base = room === 'mine' ? state.owned.placed : {};
  const placed = slot ? { ...base, ...(slot.on && !base[slot.on] ? { [slot.on]: state.owned.placed[slot.on] } : {}), [slot.id]: item.id } : base;
  const place = useMemo(() => ({ ...homePlace(api, state, home, state.day.slotIndex), furniture: homeFurniture(placed, scenePiece) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [api, home.tier, state.day.slotIndex, JSON.stringify(placed), state.owned.homeLook]);
  const character = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
  const actors: ActorSpec[] = useMemo(() => [{ key: 'me', character, mode: { kind: 'pose', pose: 'stand', expression: 'calm' } }], [character]);

  const buyAndPlace = () => {
    buyFurniture(item.id);
    if (slot) placeItem(slot.id, item.id);
  };

  const note = item.niche && !mine ? tx(`Only helps ${item.niche} creators. Your niche is ${state.player.niche}.`, `Cuma berguna untuk kreator ${term(item.niche)}. Niche-mu ${term(state.player.niche)}.`)
    : here ? tx('This is in your home now.', 'Ini sudah ada di rumahmu.')
      : replaced ? tx(`Takes the place of your ${replaced.name}, which goes to storage.`, `Menggantikan ${replaced.name}, yang akan masuk gudang.`)
        : slot ? tx('This spot is free.', 'Tempatnya masih kosong.')
          : tx('No room at home yet. It waits in storage until you move.', 'Belum muat di rumahmu. Disimpan di gudang sampai kamu pindah.');

  const card = (f: FurnitureItem) => (
    <button key={f.id} type="button" className={`cs-it ${f.id === item.id ? 'cs-sel' : ''} ${owns(f.id) ? 'cs-own' : ''}`} aria-pressed={f.id === item.id} onClick={() => { setBrowsing(false); setPicked(f.id); }}>
      <div className="cs-pic" style={{ ['--pic' as string]: '100px' }}>
        <ShopPic path={furniturePic(f.id)} w={120} h={90} />
        {f.step && <div className="cs-corner"><span className="cs-tag">{tx('Step', 'Tahap')} {f.step}</span></div>}
      </div>
      <div className="cs-nm">{f.name}</div>
      <div className="cs-stl">{furnitureBonus(f) ? <b className="cs-gain">+{pct(furnitureBonus(f))}%</b> : tx('No bonus', 'Tanpa bonus')}{f.upkeep ? ` · $${f.upkeep}${tx('/day', '/hari')}` : ''}</div>
      <div className="cs-ft">{owns(f.id) ? <span className="cs-pr"><Icon name="check" size={13} />{tx('Owned', 'Punya')}</span> : <Price n={price(f)} />}</div>
    </button>
  );
  const grouped = category === 'Niche items' || category === 'Signature pieces';
  const niches = [...new Set(shelf.map((f) => f.niche).filter((n): n is string => !!n))];

  return (
    <>
      <ShopHeader title={tx('Furniture store', 'Toko furnitur')} onBack={onBack}>
        <SaleNote store="furniture" />
        <Glass icon="home">{home.name}</Glass>
      </ShopHeader>
      <div className="cs-main">
        <div className="cs-win cs-left" data-tut="store.look">
          {/* The store itself until the player picks a piece; then the piece in their own room. */}
          {browsing ? (
            <ShopScene place={STORE_SCENE.furniture} label={tx('You in the furniture store', 'Kamu di toko furnitur')}>
              <div className="cs-over" style={{ left: 12, top: 12 }}><Glass icon="home">{tx('Pick a piece to see it at home', 'Pilih barang untuk melihatnya di rumah')}</Glass></div>
            </ShopScene>
          ) : (
            <div className="cs-stage">
              <SceneView place={place} actors={actors} motion={motion} label={tx(`${item.name} in your ${home.name}`, `${item.name} di ${home.name}`)} fit="cover" className="cs-room" />
              <div className="cs-over" style={{ left: 12, top: 12 }}>
                <Seg label={tx('Room', 'Ruangan')} value={room} onChange={setRoom} options={[['empty', tx('Empty room', 'Kosong')], ['mine', tx('With my things', 'Dengan barangku')]]} />
              </div>
              <StoreViewButton onClick={() => setBrowsing(true)} />
            </div>
          )}
          <div className="cs-body" style={{ gap: 7 }}>
            <div className="cs-row"><h2>{item.name}</h2><span className="cs-sp" /><span className="cs-num" style={{ fontSize: 18 }}>{money(price(item))}</span></div>
            <div className="cs-row">
              <Fact label={tx('Goes in', 'Tempat')}>{slot ? slot.label : tx('No slot in this home', 'Nggak ada slot di rumah ini')}</Fact>
              <Fact label={tx('Post quality', 'Kualitas post')}><b className="cs-gain">+{pct(furnitureBonus(item))}%</b></Fact>
              <Fact label={tx('Upkeep', 'Biaya rawat')}><b>${item.upkeep}{tx('/day', '/hari')}</b></Fact>
            </div>
            <div>
              <div className="cs-row cs-sm" style={{ marginBottom: 5 }}>
                <span>{tx('Home bonus', 'Bonus rumah')}</span><span className="cs-sp" />
                <span className="cs-num">{pct(now)}%{next !== now && <> <span className={next > now ? 'cs-gain' : 'cs-loss'}>{next > now ? '+' : '−'}{Math.abs(pct(next - now))}%</span></>} <span className="cs-mu">/ {pct(cap)}%</span></span>
              </div>
              <div className="cs-mtr"><i style={{ width: `${(Math.min(now, next) / cap) * 100}%` }} /><u style={{ width: `${(Math.max(0, next - now) / cap) * 100}%` }} /></div>
            </div>
            <div className="cs-sm cs-mu">{note}</div>
            {others.length > 0 && (
              <div className="cs-row" style={{ gap: 6 }}>
                <span style={{ width: 64, fontSize: 13, lineHeight: 1.15 }}>{tx('Also fits here', 'Muat juga')}</span>
                {others.map((f) => (
                  <button key={f.id} type="button" className="cs-it" style={{ flex: 1 }} title={f.name} aria-label={f.name} onClick={() => { setBrowsing(false); setCategory(f.category); setPicked(f.id); }}>
                    <div className="cs-pic" style={{ ['--pic' as string]: '40px', padding: 3 }}><ShopPic path={furniturePic(f.id)} w={80} h={36} /></div>
                  </button>
                ))}
              </div>
            )}
            <div className="cs-row cs-actions">
              {inStorage || here
                ? <Gel onClick={() => slot && placeItem(slot.id, item.id)} disabled={here || !slot || !inStorage}>{here ? tx('In your home', 'Sudah di rumah') : tx('Place it', 'Pasang')}</Gel>
                : <>
                  {slot && <Pill big onClick={() => buyFurniture(item.id)} disabled={price(item) > state.player.money}>{tx('Buy and store', 'Beli, simpan')}</Pill>}
                  <Gel onClick={slot ? buyAndPlace : () => buyFurniture(item.id)} disabled={price(item) > state.player.money} price={price(item)}>{slot ? tx('Buy and place', 'Beli dan pasang') : tx('Buy and store', 'Beli dan simpan')}</Gel>
                </>}
            </div>
          </div>
        </div>

        <div className="cs-win cs-right">
          <div className="cs-body">
            <div className="cs-tabs" data-tut="store.kinds" role="tablist" aria-label={tx('Categories', 'Kategori')}>
              {FURNITURE_CATEGORIES.map((c) => (
                <button key={c} type="button" role="tab" aria-selected={category === c} className={`cs-it cs-tab ${category === c ? 'cs-sel' : ''}`} onClick={() => { setCategory(c); setPicked(FURNITURE.find((f) => f.category === c)?.id ?? picked); }}>
                  <span className="cs-tp"><ShopPic path={furniturePic(TAB_PIC[c])} w={70} h={40} /></span>
                  <span style={{ fontSize: 12.5 }}>{term(c.replace(' items', '').replace(' pieces', ''))} <span className="cs-cnt">{FURNITURE.filter((f) => f.category === c).length}</span></span>
                </button>
              ))}
            </div>
            <div className="cs-scr" data-tut="store.items">
              {grouped
                ? niches.map((n) => (
                  <div key={n}>
                    <div className="cs-sec"><h3>{term(n)}</h3>{(n === state.player.niche || n === state.player.niche2) && <span className="cs-tag cs-hot">{tx('Your niche', 'Niche-mu')}</span>}</div>
                    <div className="cs-grid cs-auto">{shelf.filter((f) => f.niche === n).map(card)}</div>
                  </div>
                ))
                : <div className="cs-grid cs-auto">{[...shelf].sort((a, b) => a.price - b.price).map(card)}</div>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
