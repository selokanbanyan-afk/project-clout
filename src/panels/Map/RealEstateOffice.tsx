// REAL-ESTATE OFFICE (Milestone 5, decided Dec 14): the Map's fifth
// place. Every home on the market, by tier: price, daily cost,
// household tax, slots, pet slots and any perk. Moving pays the new
// price and sells the current home back for half; furniture that
// doesn't fit goes to storage. Moving down is allowed.

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { Chip } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Facts, ItemCard, ItemGrid } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { TAX_RATE_BY_HOME_TIER } from '../../config/economyConfig';
import { LISTINGS, findHome, type HomeDef } from '../../data/homes';
import { moveCost, moveHome, resaleValue } from '../../game/home';
import { askConfirm } from '../../components/ConfirmDialog';
import { formatMoney } from '../../utils/format';

const TIERS = [...new Set(LISTINGS.map((h) => h.tier))];

function taxRate(h: HomeDef): number {
  return h.taxRate ?? TAX_RATE_BY_HOME_TIER[h.tier - 1] ?? 0;
}

export function RealEstateOffice() {
  const state = useGameState();
  const current = findHome(state.owned.homeId);
  const [tier, setTier] = useState(Math.min(current.tier + 1, TIERS[TIERS.length - 1]));
  const [detail, setDetail] = useState<HomeDef | null>(null);
  const listings = LISTINGS.filter((h) => h.tier === tier);

  /** V3 (M9): moving is confirmed, naming the home and the cost. */
  const confirmMove = (h: HomeDef) => {
    const cost = moveCost(state, h.id);
    askConfirm({
      title: `Move to ${h.name}?`,
      body: <>You sell {current.name} for <strong>{formatMoney(resaleValue(state))}</strong>; the move costs <strong>{formatMoney(cost)}</strong>. Daily cost there: {formatMoney(h.dailyCost)}.</>,
      confirm: cost > 0 ? `Move · ${formatMoney(cost)}` : 'Move',
      keep: 'Stay',
      onConfirm: () => moveHome(h.id),
    });
  };

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        <div className="store__cats" role="tablist" aria-label="Home tier">
          {TIERS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={t === tier} className={`store__cat ${t === tier ? 'is-active' : ''}`} onClick={() => setTier(t)}>
              Tier {t}
            </button>
          ))}
        </div>
        <span className="small muted">You live in: <strong>{current.name}</strong> · sells for {formatMoney(resaleValue(state))}</span>
      </div>

      <ItemGrid wide>
        {listings.map((h) => {
          const here = h.id === current.id;
          const cost = moveCost(state, h.id);
          return (
            <ItemCard
              key={h.id}
              wide
              name={h.name}
              price={h.price}
              badge={h.perk ? h.perk.label : `Tier ${h.tier}`}
              state={here ? 'owned' : 'buy'}
              canAfford={state.player.money >= cost}
              buyLabel={cost > 0 ? `Move · ${formatMoney(cost)}` : 'Move'}
              onOpen={() => setDetail(h)}
              onBuy={() => confirmMove(h)}
            >
              <span className="small muted">{formatMoney(h.dailyCost)}/day · tax {(taxRate(h) * 100).toFixed(1)}%/day · {h.slots.length} slots</span>
            </ItemCard>
          );
        })}
      </ItemGrid>
      <p className="small muted">Tax each night = (home price + all your furniture) × the home's tax rate. Bigger homes and more furniture mean bigger bills.</p>

      {detail && (
        <Modal title={detail.name} onClose={() => setDetail(null)}>
          <div className="detail-pic" />
          <p className="small">{detail.blurb}</p>
          <Facts
            rows={[
              ['Tier', `${detail.tier} of 8`],
              ['Price', detail.price ? formatMoney(detail.price) : 'Free'],
              ['Move cost now', `${formatMoney(moveCost(state, detail.id))} (after selling yours for ${formatMoney(resaleValue(state))})`],
              ['Daily cost', `${formatMoney(detail.dailyCost)}/day`],
              ['Household tax', `${(taxRate(detail) * 100).toFixed(1)}% of home + furniture, each night`],
              ['Slots', `${detail.slots.filter((s) => s.kind === 'furniture').length} furniture · ${detail.slots.filter((s) => s.kind === 'niche').length} niche · ${detail.slots.filter((s) => s.kind === 'signature').length} signature · ${detail.slots.filter((s) => s.size === 'large').length} large`],
              ['Pets', detail.petSlots ? `${detail.petSlots} (pets come later)` : 'None'],
              ['Perk', detail.perk?.label ?? 'None'],
              ['Customise', detail.customisation.join(', ') || 'Nothing'],
            ]}
          />
          {detail.id === current.id ? (
            <Chip tone="dark">You live here</Chip>
          ) : (
            <Button variant="primary" disabled={state.player.money < moveCost(state, detail.id)} onClick={() => { setDetail(null); confirmMove(detail); }}>
              Move here · {formatMoney(moveCost(state, detail.id))}
            </Button>
          )}
        </Modal>
      )}
    </>
  );
}
