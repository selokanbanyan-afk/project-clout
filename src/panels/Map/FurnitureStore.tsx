// HOME FURNITURE STORE (SD 6.6, 7.4): furniture by category.
// Cards show picture, name, price. Pieces that don't fit any slot
// in your current home are greyed. Details (slot kind, size, daily
// upkeep, bonus) open on click. Purchases go to Home's storage.

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { Open, Stat } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Facts, ItemCard, ItemGrid } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { FURNITURE, FURNITURE_CATEGORIES, type FurnitureCategory, type FurnitureItem } from '../../data/furniture';
import { HOMES, findHome, type HomeDef } from '../../data/homes';
import { fitsSlot, minHomeTier } from '../../game/home';
import { buyFurniture, storePrice } from '../../game/shopping';
import { SaleNote } from './SaleNote';
import { formatMoney } from '../../utils/format';

const KIND_LABEL = { furniture: 'Furniture', niche: 'Niche', signature: 'Signature' } as const;

function fitsHome(f: FurnitureItem, home: HomeDef): boolean {
  return home.slots.some((s) => fitsSlot(f, s, home));
}

export function FurnitureStore() {
  const state = useGameState();
  const [category, setCategory] = useState<FurnitureCategory>('Beds');
  const [detail, setDetail] = useState<FurnitureItem | null>(null);
  const home = findHome(state.owned.homeId);
  const items = FURNITURE.filter((f) => f.category === category);
  const ownedCount = (id: string) => state.owned.storage.filter((x) => x === id).length + Object.values(state.owned.placed).filter((x) => x === id).length;

  const price = (f: FurnitureItem) => storePrice(state, 'furniture', f.price);

  return (
    <>
      <SaleNote store="furniture" />
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        <div className="store__cats" role="tablist">
          {FURNITURE_CATEGORIES.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={c === category} className={`store__cat ${c === category ? 'is-active' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <Stat icon="box" value={state.owned.storage.length} label="In storage" tone="muted" />
      </div>

      <ItemGrid>
        {items.map((f) => (
          <ItemCard
            key={f.id}
            name={f.name}
            price={price(f)}
            badge={f.step ? `Step ${f.step}/4` : undefined}
            state="buy"
            count={ownedCount(f.id)}
            muted={!fitsHome(f, home)}
            canAfford={state.player.money >= price(f)}
            onOpen={() => setDetail(f)}
            onBuy={() => buyFurniture(f.id)}
          >
            {f.kind === 'furniture' && !f.piece && <span className="small muted">Art coming</span>}
          </ItemCard>
        ))}
      </ItemGrid>
      <Open>Where niche items and signature pieces are sold (SD 11.4); sold here for now.</Open>

      {detail && (
        <Modal title={detail.name} onClose={() => setDetail(null)}>
          <div className="detail-pic" />
          <Facts
            rows={[
              ['Price', detail.price ? formatMoney(price(detail)) : 'Free'],
              ['Upkeep', `${formatMoney(detail.upkeep)}/day`],
              ['Slot', detail.kind === 'furniture' ? `${KIND_LABEL[detail.kind]} · ${home.slots.find((s) => s.cat === detail.fits)?.label ?? detail.fits}` : `${KIND_LABEL[detail.kind]} · ${detail.size}`],
              ['Bonus', detail.bonus],
              ['Fits your home', fitsHome(detail, home) ? 'Yes' : `No (${home.name})`],
              ...(minHomeTier(detail) > 1 ? [['Needs', `The ${HOMES[minHomeTier(detail) - 1]?.name} or bigger`] as [string, string]] : []),
              ['Owned', String(ownedCount(detail.id))],
            ]}
          />
          <Button variant="primary" disabled={state.player.money < price(detail)} onClick={() => buyFurniture(detail.id)}>
            Buy → storage
          </Button>
        </Modal>
      )}
    </>
  );
}
