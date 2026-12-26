// ─────────────────────────────────────────────────────────────
// HOME (GDD 6.11, SD chapter 7): the housing system. Not the Studio
// (the main screen) and not the Map's Home furniture store.
// Tabs:
//   Furnish      the home's scene and its fixed slots (M12-3: the
//                engine's furniture slots, plus niche and signature
//                slots); place from storage or take back (Bible 7.3)
//   Real estate  the eight tiers; pick one to compare with yours
//   Pets         found in the Yin and Yang Van; as many at home as the home has pet places, the rest at daycare
//   Customize    what this tier lets you change
// Opened from the Studio: Home opens Furnish with a slot selected;
// a pet spot opens Pets.
// ─────────────────────────────────────────────────────────────

import { useMemo, useState, type ReactNode } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip, LockOverlay, Stat } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { Button } from '../../components/Button';
import { Facts, ItemCard, ItemGrid } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { TabBody, Tabs } from '../../components/Tabs';
import { findFurniture, furnitureBonus } from '../../data/furniture';
import { TAX_RATE_BY_HOME_TIER } from '../../config/economyConfig';
import { HOMES, HOME_CUSTOMISE, HOME_FINISHES, HOME_FLOOR_TYPES, HOME_MATERIALS, HOME_MOODS, HOME_VIEWS, canCustomise, findHome, type HomeDef, type HomeLookKey } from '../../data/homes';
import { useSceneApi } from '../../world/scene';
import { HomeScene } from '../../world/HomeScene';
import { PetPic } from '../../character/PetPic';
import { PETS, PET_TIER_RULES, findPet, type PetDef } from '../../data/pets';
import { fitsSlot, homeLookOf, placeItem, removeItem, rehomePet, setHomeLook, whyNot } from '../../game/home';
import { furnitureBonusOf } from '../../game/performance';
import { ShopPic, furniturePic } from '../Map/shopKit';
import { formatMoney } from '../../utils/format';
import './HomePanel.css';
import { LANGUAGE, tx } from '../../text/language';
import { term } from '../../text/terms';

/** A slot's name on screen (the names come generated from the scene engine; one is spelled the British way). */
const slotLabel = (label: string) => (LANGUAGE === 'id' ? term(label) : label.replace('Centrepiece', 'Centerpiece'));

type HomeTab = 'furnish' | 'estate' | 'pets' | 'customise';
const HOME_TABS: HomeTab[] = ['furnish', 'estate', 'pets', 'customise'];
const KIND_LABEL = { furniture: tx('Furniture', 'Furnitur'), niche: 'Niche', signature: tx('Signature', 'Andalan') } as const;

export function HomePanel({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const [tab, setTab] = useState<HomeTab>((request.tab as HomeTab) ?? 'furnish');
  const home = findHome(state.owned.homeId);

  return (
    <div className="home">
      <div className="row" style={{ gap: 'var(--space-3)', alignItems: 'baseline' }}>
        <strong>{home.name}</strong>
        <span className="small muted">Tier {home.tier}/8</span>
        <Stat icon="money" value={`${formatMoney(home.dailyCost)}${tx('/night', '/malam')}`} label={tx('Daily cost', 'Biaya harian')} tone="muted" />
      </div>
      <Tabs
        tabs={[{ key: 'furnish', label: tx('Furnish', 'Tata') }, { key: 'estate', label: tx('Real estate', 'Properti') }, { key: 'pets', label: tx('Pets', 'Peliharaan') }, { key: 'customise', label: tx('Customize', 'Ubah tampilan') }]}
        active={tab}
        onChange={(k) => setTab(k as HomeTab)}
      />
      <TabBody tab={tab} order={HOME_TABS}>
        {tab === 'furnish' && <Furnish home={home} initialSlot={request.slot} onShop={() => onOpen({ id: 'map', store: 'furniture' })} />}
        {tab === 'estate' && <RealEstate current={home} onVisit={() => onOpen({ id: 'map', store: 'realestate' })} />}
        {tab === 'pets' && <Pets home={home} />}
        {tab === 'customise' && <Customize home={home} />}
      </TabBody>
    </div>
  );
}

// ── Furnish ──

/**
 * M12-3: the home as its moving scene, then every slot as a tile. Pick a slot to place from storage or take back.
 * v0.9 (ADR-082): try before you place, like the Home Store: tapping a stored piece shows it standing in the
 * room (nothing changes yet) with what it does to the home bonus and what it replaces; Place it keeps it.
 */
function Furnish({ home, initialSlot, onShop }: { home: HomeDef; initialSlot?: string; onShop: () => void }) {
  const state = useGameState();
  const [selected, setSelected] = useState<string | null>(initialSlot && home.slots.some((s) => s.id === initialSlot) ? initialSlot : home.slots[0]?.id ?? null);
  const [trying, setTrying] = useState<string | null>(null);
  const slot = home.slots.find((s) => s.id === selected);
  const { placed } = state.owned;
  const placedId = selected ? placed[selected] : undefined;
  const current = placedId ? findFurniture(placedId) : undefined;
  const storage = [...new Set(state.owned.storage)];
  // The piece being tried: still in storage, and it fits the chosen slot.
  const piece = trying && storage.includes(trying) ? findFurniture(trying) : undefined;
  const tried = piece && slot && fitsSlot(piece, slot, home) ? piece : undefined;
  const preview = useMemo(() => (tried && selected ? { ...placed, [selected]: tried.id } : undefined), [tried, selected, placed]);
  const now = furnitureBonusOf(state, placed);
  const next = preview ? furnitureBonusOf(state, preview) : now;
  const diff = Math.round(next * 100) - Math.round(now * 100);
  // Fitting pieces first; the rest stay in sight, locked with the reason.
  const shelf = slot ? [...storage].sort((a, b) => Number(fitsSlot(findFurniture(b), slot, home)) - Number(fitsSlot(findFurniture(a), slot, home))) : storage;

  return (
    <div className="furnish">
      <div className="furnish__view">
        <HomeScene home={home} placed={preview} className="furnish__scene" />
        {tried && slot && (
          <div className="furnish__try" role="status">
            <span className="furnish__trying">
              <b>{tried.name}</b>
              <span className={diff > 0 ? 'is-gain' : diff < 0 ? 'is-loss' : 'muted'}>{diff ? `${diff > 0 ? '+' : '−'}${Math.abs(diff)}% ${tx('home bonus', 'bonus rumah')}` : tx('Same home bonus', 'Bonus rumah sama')}</span>
              {current && <span className="muted">{tx('Replaces', 'Menggantikan')} {current.name}</span>}
            </span>
            <Button onClick={() => { placeItem(slot.id, tried.id); setTrying(null); }}>{tx('Place it', 'Taruh')}</Button>
            <Button variant="secondary" onClick={() => setTrying(null)}>{tx('Cancel', 'Batal')}</Button>
          </div>
        )}
      </div>
      <div className="furnish__list">
      <div className="slot-grid" role="radiogroup" aria-label={tx('Home slots', 'Slot rumah')}>
        {home.slots.map((s) => {
          const item = placed[s.id];
          const needs = s.on && !placed[s.on] ? home.slots.find((x) => x.id === s.on)?.label : undefined;
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={selected === s.id}
              className={`slot-tile lockable is-${s.kind} ${selected === s.id ? 'is-selected' : ''} ${item ? 'is-filled' : ''}`}
              onClick={() => { setSelected(s.id); setTrying(null); }}
              title={slotLabel(s.label)}
            >
              <span className="slot-tile__label">{slotLabel(s.label)}</span>
              <strong className="slot-tile__item">{(item && findFurniture(item)?.name) ?? '+'}</strong>
              {needs && <LockOverlay why={slotLabel(needs)} />}
            </button>
          );
        })}
      </div>

      {slot && (
        <div className="reward">
          <span className="section-title">{slotLabel(slot.label)}</span>
          <span className="small">
            <Chip>{KIND_LABEL[slot.kind]}</Chip> {slot.size === 'large' && <Chip>{tx('Large', 'Besar')}</Chip>}
          </span>
          {current && (
            <span className="row" style={{ gap: 'var(--space-2)' }}>
              <strong>{current.name}</strong>
              <button type="button" className="text-button small" onClick={() => removeItem(slot.id)}>{tx('Remove', 'Lepas')}</button>
            </span>
          )}
          <span className="section-title">{tx('Storage', 'Gudang')}</span>
          <div className="stored">
            {shelf.map((id) => {
              const item = findFurniture(id);
              const fits = fitsSlot(item, slot, home);
              const bonus = item ? Math.round(furnitureBonus(item) * 100) : 0;
              return (
                <button key={id} type="button" className={`stored__item lockable ${tried?.id === id ? 'is-on' : ''}`} aria-pressed={tried?.id === id} disabled={!fits}
                  onClick={() => setTrying(tried?.id === id ? null : id)} title={fits ? tx('See it in the room', 'Lihat di ruangan') : whyNot(item, slot, home)}>
                  <span className="stored__pic"><ShopPic path={furniturePic(id)} w={80} h={56} /></span>
                  <b>{item?.name}</b>
                  {bonus > 0 && <span className="is-gain">+{bonus}%</span>}
                  {!fits && <LockOverlay why={whyNot(item, slot, home)} compact />}
                </button>
              );
            })}
            <button type="button" className="stored__item stored__item--shop" onClick={onShop}><span className="stored__pic"><Icon name="map" size={32} /></span><b>{tx('Shop', 'Toko')}</b></button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

// ── Real estate ──

function RealEstate({ current, onVisit }: { current: HomeDef; onVisit: () => void }) {
  const [compareId, setCompareId] = useState(HOMES[current.tier]?.id ?? current.id);
  const other = findHome(compareId);
  const count = (h: HomeDef, kind: string) => h.slots.filter((s) => s.kind === kind).length;

  const rows: [string, (h: HomeDef) => string][] = [
    [tx('Price', 'Harga'), (h) => (h.price ? formatMoney(h.price) : tx('Free', 'Gratis'))],
    [tx('Daily cost', 'Biaya harian'), (h) => `${formatMoney(h.dailyCost)}${tx('/night', '/malam')}`],
    [tx('Household tax', 'Pajak rumah tangga'), (h) => `${(((h.taxRate ?? TAX_RATE_BY_HOME_TIER[h.tier - 1]) ?? 0) * 100).toFixed(1)}%${tx(' a night', ' per malam')}`],
    [tx('Furniture slots', 'Slot furnitur'), (h) => String(count(h, 'furniture'))],
    [tx('Niche slots', 'Slot niche'), (h) => String(count(h, 'niche'))],
    [tx('Signature slots', 'Slot andalan'), (h) => String(count(h, 'signature'))],
    [tx('Pets at home', 'Peliharaan di rumah'), (h) => String(h.petSlots)],
    [tx('Customize', 'Bisa diubah'), (h) => h.customisation.join(', ') || tx('Nothing', 'Tidak ada')],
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
          <tr><th /><th>{current.name} {tx('(now)', '(sekarang)')}</th><th>{other.name}</th></tr>
        </thead>
        <tbody>
          {rows.map(([label, get]) => (
            <tr key={label}><td className="muted">{label}</td><td>{get(current)}</td><td><strong>{get(other)}</strong></td></tr>
          ))}
        </tbody>
      </table>
      <Button variant="primary" onClick={onVisit}>{tx('Go to the Real Estate Office', 'Ke Kantor Properti')}</Button>
      <p className="small muted">{tx('There are more homes to pick from at the office. When you move, your current home sells for half its price.', 'Di kantornya ada lebih banyak pilihan rumah. Kalau pindah, rumahmu sekarang terjual setengah harga.')}</p>
    </>
  );
}

// ── Pets ──

function Pets({ home }: { home: HomeDef }) {
  const state = useGameState();
  const [detail, setDetail] = useState<PetDef | null>(null);
  const atHome = state.owned.pets.slice(0, home.petSlots);
  const daycare = state.owned.pets.slice(home.petSlots);

  return (
    <>
      <div className="row" style={{ gap: 'var(--space-3)', flexWrap: 'wrap' }}>
        {/* v0.8 (shops package): pets come from the Van's boxes at any time, so the Summer 1 lock is gone. */}
        <Stat icon="home" value={`${atHome.length}/${home.petSlots}`} label={tx('Pets at home', 'Peliharaan di rumah')} />
        {daycare.length > 0 && <span className="small muted">{tx('Daycare', 'Penitipan')}: {daycare.map((p) => findPet(p.species)?.name).join(', ')}</span>}
      </div>
      <ItemGrid>
        {PETS.map((p) => {
          const mine = state.owned.pets.find((q) => q.species === p.id);
          // v0.8 (shops package): pets come from the Yin and Yang Van; this list shows yours and what's out there.
          return (
            <ItemCard
              key={p.id}
              name={p.name}
              priceLabel={`${formatMoney(p.weeklyFood)}${tx('/wk', '/mgg')}`}
              state={mine ? 'owned' : 'locked'}
              why={tx('Yin and Yang Van', 'Yin and Yang Van')}
              picture={<PetPic species={p.id} coat={mine?.coat} shiny={mine?.shiny} accessories={mine?.accessories} />}
              onOpen={() => setDetail(p)}
            >
              <span className="small muted" title={p.character}>{p.character.split(';')[0]}</span>
            </ItemCard>
          );
        })}
      </ItemGrid>

      {detail && (
        <Modal title={detail.name} onClose={() => setDetail(null)}>
          <div className="detail-pic"><PetPic species={detail.id} /></div>
          <Facts rows={[[tx('Character', 'Sifat'), detail.character], [tx('Food', 'Makanan'), `${formatMoney(detail.weeklyFood)}${tx('/week', '/minggu')}`], [tx('Rarity', 'Kelangkaan'), term(PET_TIER_RULES[detail.tier].label)], [tx('Home', 'Rumah'), `Tier ${detail.fromHome}+`]]} />
          {state.owned.pets.some((q) => q.species === detail.id) ? (
            <Button variant="secondary" onClick={() => { rehomePet(detail.id); setDetail(null); }}>{tx('Rehome', 'Carikan rumah baru')}</Button>
          ) : (
            <p className="small muted">{tx('You can find this one in the Yin and Yang Van\'s boxes.', 'Bisa kamu temukan di kotak Yin and Yang Van.')}</p>
          )}
        </Modal>
      )}
    </>
  );
}

// ── Customize (v0.8, ADR-053) ──

/**
 * The home's look, part by part, as SD 7.3 unlocks it with each tier. The home's scene on top changes as
 * soon as a choice is made. Locked parts stay in place, greyed, with the tier that brings them.
 */
function Customize({ home }: { home: HomeDef }) {
  const state = useGameState();
  const api = useSceneApi();
  const look = homeLookOf(state);
  const colour = (id: number) => (api ? api.RE.css(id, 4) : undefined);
  const up = (s: string) => term(s[0].toUpperCase() + s.slice(1));
  const Choice = ({ on, label, swatch, onPick }: { on: boolean; label: string; swatch?: string; onPick: () => void }) => (
    <button type="button" className={`look-pick ${on ? 'is-on' : ''} ${swatch ? 'look-pick--swatch' : ''}`} aria-pressed={on} title={label} onClick={onPick}>
      {swatch ? <span className="look-pick__swatch" style={{ background: swatch }} /> : label}
    </button>
  );
  const asBuilt = (on: boolean, onPick: () => void) => <Choice on={on} label={tx('As built', 'Bawaan')} onPick={onPick} />;
  const colours = (key: 'wall' | 'floor' | 'accent') => (
    <>
      {asBuilt(look[key] === undefined, () => setHomeLook({ [key]: null }))}
      {HOME_MATERIALS.map((m) => <Choice key={m.id} on={look[key] === m.id} label={m.name} swatch={colour(m.id)} onPick={() => setHomeLook({ [key]: m.id })} />)}
    </>
  );
  const named = (key: 'view' | 'finish' | 'mood', list: { id: string; name: string }[], none = tx('As built', 'Bawaan')) => (
    <>
      <Choice on={look[key] === undefined} label={none} onPick={() => setHomeLook({ [key]: null })} />
      {list.map((o) => <Choice key={o.id} on={look[key] === o.id} label={o.name} onPick={() => setHomeLook({ [key]: o.id })} />)}
    </>
  );
  const rows: Record<HomeLookKey, ReactNode> = {
    wall: colours('wall'),
    floor: (
      <>
        {colours('floor')}
        <span className="look-row__break" />
        {asBuilt(look.lay === undefined, () => setHomeLook({ lay: null }))}
        {HOME_FLOOR_TYPES.map((t) => <Choice key={t} on={look.lay === t} label={up(t)} onPick={() => setHomeLook({ lay: t })} />)}
      </>
    ),
    view: named('view', HOME_VIEWS, tx('Its own view', 'Pemandangan asli')),
    finish: named('finish', HOME_FINISHES.map((f) => ({ id: f, name: up(f) }))),
    mood: named('mood', HOME_MOODS, tx('Normal', 'Normal')),
    layout: (
      <>
        <Choice on={!look.layout} label={tx('Original', 'Asli')} onPick={() => setHomeLook({ layout: null })} />
        <Choice on={look.layout === 1} label={tx('Mirrored', 'Dicerminkan')} onPick={() => setHomeLook({ layout: 1 })} />
      </>
    ),
    accent: colours('accent'),
  };
  return (
    <div className="customise">
      <HomeScene home={home} className="furnish__scene" />
      <div className="look-rows">
        {HOME_CUSTOMISE.map((c) => {
          const open = canCustomise(home, c.key);
          return (
            <div key={c.key} className={`look-row lockable ${open ? '' : 'is-locked is-unavailable'}`}>
              <span className="look-row__label">{c.label}</span>
              <div className="look-row__picks">{rows[c.key]}</div>
              {!open && <LockOverlay compact why={`${HOMES[c.fromTier - 1]?.name ?? `Tier ${c.fromTier}`} ${tx('or bigger', 'atau lebih besar')}`} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
