// CLOTHING STORES (SD 6.5): four grades (Basic, Trendy, Designer
// from Influencer, Couture from Celebrity). Locked grades show a
// lock. Cards: picture, name, price; a ★ marks today's trending
// style. Buying puts the piece in the wardrobe; wearing it is
// separate (click your character → Style).
// Milestone 7: Trendy follows a weekly "New in" rail; brand pieces are
// always in stock; Mega Sale Day takes 30% off.

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { Open } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Facts, ItemCard, ItemGrid } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { CLOTHING, GRADES, WARDROBE_SLOTS, inStock, type ClothingGrade, type ClothingItem } from '../../data/clothing';
import { findBrand } from '../../data/creators';
import { hasReachedTier } from '../../game/selectors';
import { buyClothing, storePrice } from '../../game/shopping';
import { SaleNote } from './SaleNote';
import { formatMoney } from '../../utils/format';

export function ClothingStore() {
  const state = useGameState();
  const [grade, setGrade] = useState<ClothingGrade>('Basic');
  const [slot, setSlot] = useState<string>('All');
  const [detail, setDetail] = useState<ClothingItem | null>(null);
  const gradeInfo = GRADES.find((g) => g.grade === grade)!;
  const unlocked = hasReachedTier(state.player, gradeInfo.minTier);
  const items = CLOTHING.filter((c) => inStock(c, state.player.day) && c.grade === grade && (slot === 'All' || c.slot === slot));
  const price = (c: ClothingItem) => storePrice(state, 'clothing', c.price);
  const daysLeft = 7 - ((state.player.day - 1) % 7);
  const trending = (c: ClothingItem) => c.style === state.trend.tag.toLowerCase();

  return (
    <>
      <SaleNote store="clothing" />
      <div className="store__cats" role="tablist" aria-label="Grades">
        {GRADES.map((g) => {
          const open = hasReachedTier(state.player, g.minTier);
          return (
            <button key={g.grade} type="button" role="tab" aria-selected={g.grade === grade} className={`store__cat ${g.grade === grade ? 'is-active' : ''} ${open ? '' : 'is-locked'}`} onClick={() => setGrade(g.grade)} title={open ? g.priceRange : `Opens at ${g.minTier}`}>
              {!open && <Icon name="lock" size={11} />} {g.grade}
            </button>
          );
        })}
      </div>
      <div className="store__cats" aria-label="Slot">
        {['All', ...WARDROBE_SLOTS].map((s) => (
          <button key={s} type="button" className={`store__cat store__cat--small ${s === slot ? 'is-active' : ''}`} onClick={() => setSlot(s)}>{s}</button>
        ))}
      </div>

      {grade === 'Trendy' && <span className="small muted">New in this week · the rail changes in {daysLeft} {daysLeft === 1 ? 'day' : 'days'}.</span>}
      <ItemGrid>
        {items.map((c) => {
          const owned = state.wardrobe.owned.includes(c.id);
          return (
            <ItemCard
              key={c.id}
              name={c.name}
              price={price(c)}
              badge={trending(c) ? <span className="trend-tag">#{state.trend.tag}</span> : c.brandId ? findBrand(c.brandId)?.name : `#${c.style}`}
              state={!unlocked ? 'locked' : owned ? 'owned' : 'buy'}
              why={gradeInfo.minTier}
              canAfford={state.player.money >= price(c)}
              onOpen={() => setDetail(c)}
              onBuy={() => buyClothing(c.id)}
            />
          );
        })}
      </ItemGrid>
      {items.length === 0 && <p className="small muted">Nothing here yet.</p>}
      <Open>Whether Clothing Stores is one shop or several; the names of six more wardrobe slots.</Open>

      {detail && (
        <Modal title={detail.name} onClose={() => setDetail(null)}>
          <div className="detail-pic" />
          <Facts
            rows={[
              ['Price', formatMoney(price(detail))],
              ['Slot', detail.slot],
              ['Grade', detail.grade],
              ['Style', `#${detail.style}${trending(detail) ? ' ★ trending today' : ''}`],
              ...(detail.brandId ? [['Brand', `${findBrand(detail.brandId)?.name}: a little extra pay when worn in their posts`] as [string, string]] : []),
            ]}
          />
          {state.wardrobe.owned.includes(detail.id) ? (
            <p className="small">In your wardrobe. Wear it: click your character.</p>
          ) : (
            <Button variant="primary" disabled={!unlocked || state.player.money < price(detail)} onClick={() => buyClothing(detail.id)}>
              {unlocked ? 'Buy → wardrobe' : `Opens at ${gradeInfo.minTier}`}
            </Button>
          )}
        </Modal>
      )}
    </>
  );
}
