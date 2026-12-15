// EQUIPMENT ELECTRONIC STORE (SD 8.3): four lines, eight tiers each,
// bought one step at a time; every line and tier has its own price
// (Milestone 5). Each card shows the line, a tier ladder, the next
// piece and its price. Quality and daily upkeep
// open on click. New gear appears at the filming spot.
// Milestone 7: Studio sets are sold here too (data/studioSets.ts), and
// Mega Sale Day takes 30% off.

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { Button } from '../../components/Button';
import { Facts, ItemCard, ItemGrid } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { EQUIPMENT_LINES, EQUIPMENT_QUALITY, type EquipmentLine } from '../../data/equipment';
import { HOMES, findHome } from '../../data/homes';
import { STUDIO_SETS, STUDIO_SET_MIN_HOME_TIER, type StudioSet } from '../../data/studioSets';
import { putUpStudioSet } from '../../game/home';
import { buyEquipment, buyStudioSet, storePrice } from '../../game/shopping';
import { SaleNote } from './SaleNote';
import { formatMoney } from '../../utils/format';

export function ElectronicStore() {
  const state = useGameState();
  const [detail, setDetail] = useState<EquipmentLine | null>(null);
  const [setDetail_, setSetDetail] = useState<StudioSet | null>(null);
  const roomy = findHome(state.owned.homeId).tier >= STUDIO_SET_MIN_HOME_TIER;
  const owns = (id: string) => (state.owned.sets ?? []).includes(id);

  return (
    <>
      <SaleNote store="equipment" />
      <ItemGrid wide>
        {EQUIPMENT_LINES.map((line) => {
          const current = state.owned.equipment[line.id];
          const next = line.tiers[current + 1];
          return (
            <ItemCard
              key={line.id}
              wide
              name={next ? next.name : line.tiers[current].name}
              badge={`${line.name} · tier ${next ? current + 2 : current + 1}/8`}
              price={next ? storePrice(state, 'equipment', next.price) : undefined}
              state={next ? 'buy' : 'max'}
              canAfford={!!next && state.player.money >= storePrice(state, 'equipment', next.price)}
              picture={<TierLadder current={current} />}
              onOpen={() => setDetail(line)}
              onBuy={() => buyEquipment(line.id)}
            />
          );
        })}
      </ItemGrid>

      <span className="section-title">Studio sets</span>
      <span className="small muted">
        A set behind the filming spot lets a home shoot count as another place for trends. No extra reach, no Heat.
        {!roomy && ` Sets go up from the ${HOMES[STUDIO_SET_MIN_HOME_TIER - 1]?.name} on.`}
      </span>
      <ItemGrid>
        {STUDIO_SETS.map((set) => {
          const up = state.owned.setUp === set.id;
          return owns(set.id) ? (
            <ItemCard
              key={set.id}
              name={set.name}
              badge={up && roomy ? 'Up' : 'Owned'}
              priceLabel="Owned"
              state={roomy ? 'buy' : 'owned'}
              buyLabel={up ? 'Take down' : 'Put up'}
              onOpen={() => setSetDetail(set)}
              onBuy={() => putUpStudioSet(up ? null : set.id)}
            />
          ) : (
            <ItemCard
              key={set.id}
              name={set.name}
              price={storePrice(state, 'equipment', set.price)}
              state="buy"
              canAfford={state.player.money >= storePrice(state, 'equipment', set.price)}
              onOpen={() => setSetDetail(set)}
              onBuy={() => buyStudioSet(set.id)}
            />
          );
        })}
      </ItemGrid>

      {detail && <EquipmentDetail line={detail} onClose={() => setDetail(null)} />}
      {setDetail_ && (
        <Modal title={setDetail_.name} onClose={() => setSetDetail(null)}>
          <div className="detail-pic" />
          <p className="small">{setDetail_.blurb}</p>
          <Facts
            rows={[
              ['Price', formatMoney(storePrice(state, 'equipment', setDetail_.price))],
              ['Counts as', setDetail_.standsFor.map((p) => p[0].toUpperCase() + p.slice(1)).join(', ')],
              ['Needs', `The ${HOMES[STUDIO_SET_MIN_HOME_TIER - 1]?.name} or bigger`],
              ['Upkeep', 'None'],
            ]}
          />
          {!owns(setDetail_.id) && (
            <Button variant="primary" disabled={state.player.money < storePrice(state, 'equipment', setDetail_.price)} onClick={() => buyStudioSet(setDetail_.id)}>
              Buy · {formatMoney(storePrice(state, 'equipment', setDetail_.price))}
            </Button>
          )}
        </Modal>
      )}
    </>
  );
}

function TierLadder({ current }: { current: number }) {
  return (
    <span className="tier-ladder" aria-label={`Tier ${current + 1} of 8`}>
      {EQUIPMENT_QUALITY.map((_q, i) => (
        <span key={i} className={`tier-ladder__step ${i <= current ? 'is-owned' : ''} ${i === current + 1 ? 'is-next' : ''}`} />
      ))}
    </span>
  );
}

function EquipmentDetail({ line, onClose }: { line: EquipmentLine; onClose: () => void }) {
  const state = useGameState();
  const current = state.owned.equipment[line.id];
  const now = line.tiers[current];
  const next = line.tiers[current + 1];
  return (
    <Modal title={line.name} onClose={onClose}>
      <TierLadder current={current} />
      <Facts
        rows={[
          ['Helps', line.helps],
          ['Now', `${now.name} · ×${EQUIPMENT_QUALITY[current].toFixed(2)} · ${formatMoney(now.upkeep)}/day`],
          ...(next
            ? ([
                ['Next', `${next.name} · ×${EQUIPMENT_QUALITY[current + 1].toFixed(2)} · ${formatMoney(next.upkeep)}/day`],
              ] as [string, string][])
            : ([['Next', 'Top tier']] as [string, string][])),
        ]}
      />
      {next && (
        <Button variant="primary" disabled={state.player.money < storePrice(state, 'equipment', next.price)} onClick={() => buyEquipment(line.id)}>
          Buy · {formatMoney(storePrice(state, 'equipment', next.price))}
        </Button>
      )}
    </Modal>
  );
}
