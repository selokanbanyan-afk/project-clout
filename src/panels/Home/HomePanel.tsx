// ─────────────────────────────────────────────────────────────
// HOME (GDD 6.11, SD chapter 7): the housing system. Not the Studio
// (the main screen) and not the Map's Home furniture store.
// Tabs:
//   Furnish      the home's scene and its fixed slots (M12-3: the
//                engine's furniture slots, plus niche and signature
//                slots); place from storage or take back (Bible 7.3)
//   Real estate  the eight tiers; pick one to compare with yours
//   Pets         unlock on Summer 1; up to two at home, rest at daycare
//   Customise    what this tier lets you change
// Opened from the Studio: Home opens Furnish with a slot selected;
// a pet spot opens Pets.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip, LockOverlay, Open, Stat } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { Button } from '../../components/Button';
import { Facts, ItemCard, ItemGrid } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { Tabs } from '../../components/Tabs';
import { findFurniture } from '../../data/furniture';
import { TAX_RATE_BY_HOME_TIER } from '../../config/economyConfig';
import { HOMES, findHome, type HomeDef } from '../../data/homes';
import { HomeScene } from '../../world/HomeScene';
import { PETS, findPet, type PetDef } from '../../data/pets';
import { adoptPet, fitsSlot, minHomeTier, placeItem, removeItem, rehomePet } from '../../game/home';
import { petsUnlocked } from '../../game/selectors';
import { formatMoney } from '../../utils/format';
import './HomePanel.css';

type HomeTab = 'furnish' | 'estate' | 'pets' | 'customise';
const KIND_LABEL = { furniture: 'Furniture', niche: 'Niche', signature: 'Signature' } as const;

export function HomePanel({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const [tab, setTab] = useState<HomeTab>((request.tab as HomeTab) ?? 'furnish');
  const home = findHome(state.owned.homeId);

  return (
    <div className="home">
      <div className="row" style={{ gap: 'var(--space-3)', alignItems: 'baseline' }}>
        <strong>{home.name}</strong>
        <span className="small muted">Tier {home.tier}/8</span>
        <Stat icon="money" value={`${formatMoney(home.dailyCost)}/night`} label="Daily cost" tone="muted" />
      </div>
      <Tabs
        tabs={[{ key: 'furnish', label: 'Furnish' }, { key: 'estate', label: 'Real estate' }, { key: 'pets', label: 'Pets' }, { key: 'customise', label: 'Customise' }]}
        active={tab}
        onChange={(k) => setTab(k as HomeTab)}
      />
      {tab === 'furnish' && <Furnish home={home} initialSlot={request.slot} onShop={() => onOpen({ id: 'map', store: 'furniture' })} />}
      {tab === 'estate' && <RealEstate current={home} onVisit={() => onOpen({ id: 'map', store: 'realestate' })} />}
      {tab === 'pets' && <Pets home={home} />}
      {tab === 'customise' && <Customise home={home} />}
    </div>
  );
}

// ── Furnish ──

/**
 * M12-3: the home as its moving scene (what is placed is drawn; pieces with
 * no art yet are placed but not drawn), then every slot as a tile. Pick a
 * slot to place from storage or take back.
 */
function Furnish({ home, initialSlot, onShop }: { home: HomeDef; initialSlot?: string; onShop: () => void }) {
  const state = useGameState();
  const [selected, setSelected] = useState<string | null>(initialSlot && home.slots.some((s) => s.id === initialSlot) ? initialSlot : home.slots[0]?.id ?? null);
  const slot = home.slots.find((s) => s.id === selected);
  const placedId = selected ? state.owned.placed[selected] : undefined;
  const storage = [...new Set(state.owned.storage)];

  return (
    <div className="furnish">
      <HomeScene home={home} className="furnish__scene" />
      <div className="slot-grid" role="radiogroup" aria-label="Home slots">
        {home.slots.map((s) => {
          const item = state.owned.placed[s.id];
          const piece = item ? findFurniture(item) : undefined;
          const needs = s.on && !state.owned.placed[s.on] ? home.slots.find((x) => x.id === s.on)?.label : undefined;
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={selected === s.id}
              className={`slot-tile lockable is-${s.kind} ${selected === s.id ? 'is-selected' : ''} ${item ? 'is-filled' : ''}`}
              onClick={() => setSelected(s.id)}
              title={piece && piece.kind === 'furniture' && !piece.piece ? `${piece.name}: art coming` : s.label}
            >
              <span className="slot-tile__label">{s.label}</span>
              <strong className="slot-tile__item">{piece?.name ?? '+'}</strong>
              {needs && <LockOverlay why={needs} />}
            </button>
          );
        })}
      </div>

      {slot && (
        <div className="reward">
          <span className="section-title">{slot.label}</span>
          <span className="small">
            <Chip>{KIND_LABEL[slot.kind]}</Chip> {slot.kind !== 'furniture' && <Chip>{slot.size}</Chip>}
          </span>
          {placedId && (
            <span className="row" style={{ gap: 'var(--space-2)' }}>
              <strong>{findFurniture(placedId)?.name}</strong>
              <button type="button" className="text-button small" onClick={() => removeItem(slot.id)}>Remove</button>
            </span>
          )}
          <span className="section-title">Storage</span>
          <div className="pills">
            {storage.map((id) => {
              const item = findFurniture(id);
              const fits = fitsSlot(item, slot, home);
              return (
                <button key={id} type="button" className="pill" disabled={!fits} onClick={() => placeItem(slot.id, id)} title={fits ? 'Place here' : item && home.tier < minHomeTier(item) ? `Needs the ${HOMES[minHomeTier(item) - 1]?.name} or bigger` : 'Doesn’t fit this slot'}>
                  {item?.name}
                </button>
              );
            })}
            <button type="button" className="pill" onClick={onShop}>+ Shop</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Real estate ──

function RealEstate({ current, onVisit }: { current: HomeDef; onVisit: () => void }) {
  const [compareId, setCompareId] = useState(HOMES[current.tier]?.id ?? current.id);
  const other = findHome(compareId);
  const count = (h: HomeDef, kind: string) => h.slots.filter((s) => s.kind === kind).length;

  const rows: [string, (h: HomeDef) => string][] = [
    ['Price', (h) => (h.price ? formatMoney(h.price) : 'Free')],
    ['Daily cost', (h) => `${formatMoney(h.dailyCost)}/night`],
    ['Household tax', (h) => `${(((h.taxRate ?? TAX_RATE_BY_HOME_TIER[h.tier - 1]) ?? 0) * 100).toFixed(1)}% a night`],
    ['Furniture slots', (h) => String(count(h, 'furniture'))],
    ['Niche slots', (h) => String(count(h, 'niche'))],
    ['Signature slots', (h) => String(count(h, 'signature'))],
    ['Pets at home', (h) => String(h.petSlots)],
    ['Customise', (h) => h.customisation.join(', ') || 'Nothing'],
  ];

  return (
    <>
      <div className="estate">
        {HOMES.map((h) => (
          <button key={h.id} type="button" className={`estate__tier ${h.id === current.id ? 'is-current' : ''} ${h.id === compareId ? 'is-selected' : ''}`} onClick={() => setCompareId(h.id)}>
            <span className="small muted">Tier {h.tier}</span>
            <strong className="small">{h.name}</strong>
            {h.id === current.id && <Icon name="check" size={14} />}
          </button>
        ))}
      </div>
      <table className="compare-table">
        <thead>
          <tr><th /><th>{current.name} (now)</th><th>{other.name}</th></tr>
        </thead>
        <tbody>
          {rows.map(([label, get]) => (
            <tr key={label}><td className="muted">{label}</td><td>{get(current)}</td><td><strong>{get(other)}</strong></td></tr>
          ))}
        </tbody>
      </table>
      <Button variant="primary" onClick={onVisit}>Visit the Real-Estate Office</Button>
      <p className="small muted">Every home is listed at the Real-Estate Office on the Map, with more choices per tier. Moving sells your current home back for half its price.</p>
    </>
  );
}

// ── Pets ──

function Pets({ home }: { home: HomeDef }) {
  const state = useGameState();
  const unlocked = petsUnlocked(state);
  const [detail, setDetail] = useState<PetDef | null>(null);
  const atHome = state.owned.pets.slice(0, home.petSlots);
  const daycare = state.owned.pets.slice(home.petSlots);

  return (
    <>
      <div className="row" style={{ gap: 'var(--space-3)', flexWrap: 'wrap' }}>
        {unlocked ? (
          <>
            <Stat icon="home" value={`${atHome.length}/${home.petSlots}`} label="Pets at home" />
            {daycare.length > 0 && <span className="small muted">Daycare: {daycare.map((id) => findPet(id)?.name).join(', ')}</span>}
          </>
        ) : (
          <span className="row small" style={{ gap: 'var(--space-1)' }}><Icon name="lock" size={14} /> Summer 1 (Day 29)</span>
        )}
      </div>
      <ItemGrid>
        {PETS.map((p) => {
          const allowed = home.petOptions.includes(p.id);
          const owned = state.owned.pets.includes(p.id);
          return (
            <ItemCard
              key={p.id}
              name={p.name}
              priceLabel={`${formatMoney(p.weeklyFood)}/wk`}
              state={!unlocked || !allowed ? 'locked' : owned ? 'owned' : 'buy'}
              why={!unlocked ? 'Summer 1' : `Tier ${p.fromHome} home`}
              buyLabel="Adopt"
              onOpen={() => setDetail(p)}
              onBuy={() => adoptPet(p.id)}
            >
              <span className="small muted" title={p.character}>{p.character.split(';')[0]}</span>
            </ItemCard>
          );
        })}
      </ItemGrid>
      <Open>Where pets are bought (SD 11.4). "Adopt" is a placeholder that skips the shop.</Open>

      {detail && (
        <Modal title={detail.name} onClose={() => setDetail(null)}>
          <Facts rows={[['Character', detail.character], ['Food', `${formatMoney(detail.weeklyFood)}/week`], ['Home', `Tier ${detail.fromHome}+`]]} />
          {state.owned.pets.includes(detail.id) ? (
            <Button variant="secondary" onClick={() => { rehomePet(detail.id); setDetail(null); }}>Rehome</Button>
          ) : (
            <Button variant="primary" disabled={!unlocked || !home.petOptions.includes(detail.id)} onClick={() => { adoptPet(detail.id); setDetail(null); }}>Adopt</Button>
          )}
        </Modal>
      )}
    </>
  );
}

// ── Customise ──

function Customise({ home }: { home: HomeDef }) {
  const next = HOMES[home.tier];
  return (
    <>
      {home.customisation.length === 0 ? (
        <p className="small row" style={{ gap: 'var(--space-1)' }}><Icon name="lock" size={14} /> Nothing to customise yet</p>
      ) : (
        <div className="stack">
          {home.customisation.map((c) => (
            <div key={c} className="row" style={{ justifyContent: 'space-between' }}>
              <span>{c}</span>
              <div className="row" style={{ gap: 4 }}>
                {[1, 2, 3, 4].map((i) => <span key={i} className="swatch" aria-hidden="true" />)}
              </div>
            </div>
          ))}
        </div>
      )}
      {next && next.customisation.filter((c) => !home.customisation.includes(c)).map((c) => (
        <div key={c} className="row is-unavailable" style={{ justifyContent: 'space-between' }} title={`Comes with the ${next.name}`}>
          <span><Icon name="lock" size={12} /> {c}</span>
        </div>
      ))}
      <Open>Customisation options and what they change.</Open>
    </>
  );
}
