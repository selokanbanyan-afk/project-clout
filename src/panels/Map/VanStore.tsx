// ─────────────────────────────────────────────────────────────
// YIN AND YANG VAN (SD 6.8–6.15). Run by twin cats.
// Main view: the odds bar (always visible, SD 6.10) and the tabs.
//   Boxes          a card per tier: name, price, who it's priced for,
//                  unopened count. Click for the details: example
//                  pulls, the exclusive pet, bad-luck counters,
//                  open now or save to film.
//   Van Specials   three fixed-price oddities a week; the catch in details
//   Back of the Van  tokens → a chosen item (catalogue OPEN)
//   Collection     everything pulled
// The unboxing reveal is a placeholder card, not an animation.
// ─────────────────────────────────────────────────────────────

import { useRef, useState } from 'react';
import { useScrollTopOn } from '../../utils/scrollTop';
import { useGameState } from '../../app/useGameState';
import { Open, Stat } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Facts, ItemCard, ItemGrid } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { BACK_OF_VAN_COST, BOX_TIERS, CONTENTS_SPLIT, GUARANTEE, ODDS, TWINS, VAN_SPECIALS, type BoxTier } from '../../data/van';
import { buyBox, buyVanSpecial, clearLastPull, filmBox, openBox } from '../../game/shopping';
import { formatMoney, formatPercent } from '../../utils/format';

type Tab = 'boxes' | 'specials' | 'back' | 'log';
type Special = (typeof VAN_SPECIALS)[number];

export function VanStore() {
  const state = useGameState();
  const [tab, setTab] = useState<Tab>('boxes');
  // A new category starts at the top.
  const cats = useRef<HTMLDivElement>(null);
  useScrollTopOn(cats, tab);
  const [boxDetail, setBoxDetail] = useState<BoxTier | null>(null);
  const [specialDetail, setSpecialDetail] = useState<Special | null>(null);
  const { van } = state;
  const week = Math.floor((state.player.day - 1) / 7);
  const specials = [0, 1, 2].map((i) => VAN_SPECIALS[(week * 3 + i) % VAN_SPECIALS.length]);

  return (
    <>
      <div className="twins">
        <span className="twins__cat twins__cat--yin" title={`${TWINS.yin.name}: ${TWINS.yin.line}`}>Yin</span>
        <span className="twins__cat twins__cat--yang" title={`${TWINS.yang.name}: ${TWINS.yang.line}`}>Yang</span>
        <span className="twins__spacer" />
        <Stat icon="star" value={van.tokens} label="Tokens" />
      </div>

      {/* Odds are ALWAYS visible (SD 6.10) */}
      <div className="odds" title={`Same odds in every tier. Epic or better within ${GUARANTEE.epicWithin} boxes, Legendary within ${GUARANTEE.legendaryWithin}.`}>
        {ODDS.map((o) => (
          <span key={o.rarity} className={`odds__cell rarity--${o.rarity.toLowerCase()}`}>
            {o.rarity} <strong>{formatPercent(o.chance)}</strong>
          </span>
        ))}
      </div>

      <div ref={cats} className="store__cats" role="tablist">
        {([['boxes', 'Boxes'], ['specials', 'Van Specials'], ['back', 'Back of the Van'], ['log', `Collection (${van.collection.length})`]] as [Tab, string][]).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={`store__cat ${tab === k ? 'is-active' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {van.lastPull && (
        <div className={`reveal rarity--${van.lastPull.rarity.toLowerCase()}`} role="status">
          <strong className="reveal__name">{van.lastPull.name}</strong>
          <span>{van.lastPull.rarity}{van.lastPull.duplicate ? ` · duplicate +${van.lastPull.tokens} tokens` : ''}</span>
          <button type="button" className="text-button small" onClick={clearLastPull}>OK</button>
        </div>
      )}

      {tab === 'boxes' && (
        <>
          {van.toFilm && <p className="action-notice small">A box is ready to film: Action → Content.</p>}
          <ItemGrid>
            {BOX_TIERS.map((t) => (
              <ItemCard
                key={t.id}
                name={`${t.index} · ${t.name}`}
                price={t.price}
                state="buy"
                count={van.boxes[t.id] ?? 0}
                canAfford={state.player.money >= t.price}
                picture={<Icon name="box" size={32} />}
                onOpen={() => setBoxDetail(t)}
                onBuy={() => buyBox(t.id)}
              />
            ))}
          </ItemGrid>
        </>
      )}

      {tab === 'specials' && (
        <ItemGrid>
          {specials.map((s) => (
            <ItemCard key={s.id} name={s.name} price={s.price} state={s.gives === 'clothing' && state.wardrobe.owned.includes(s.id) ? 'owned' : 'buy'} canAfford={state.player.money >= s.price} onOpen={() => setSpecialDetail(s)} onBuy={() => buyVanSpecial(s.id)} />
          ))}
        </ItemGrid>
      )}

      {tab === 'back' && (
        <>
          <ul className="facts">
            {Object.entries(BACK_OF_VAN_COST).map(([r, cost]) => (
              <li key={r}><span><span className={`rarity-dot rarity--${r.toLowerCase()}`} /> {r}</span><span>{cost} tokens × tier</span></li>
            ))}
          </ul>
          <Open>The Back of the Van catalogue and how picking works.</Open>
        </>
      )}

      {tab === 'log' && (
        van.collection.length === 0 ? (
          <p className="small muted">Nothing yet.</p>
        ) : (
          <ItemGrid>
            {van.collection.map((c, i) => (
              <div key={i} className={`collect rarity--${c.rarity.toLowerCase()}`} title={`${c.rarity} · ${c.tier}`}>
                <span className="small"><strong>{c.name}</strong></span>
                <span className="small">{c.rarity}</span>
              </div>
            ))}
          </ItemGrid>
        )
      )}

      {boxDetail && <BoxDetail tier={boxDetail} onClose={() => setBoxDetail(null)} />}

      {specialDetail && (
        <Modal title={specialDetail.name} onClose={() => setSpecialDetail(null)}>
          <div className="detail-pic" />
          <Facts rows={[['What', specialDetail.what], ['Catch', specialDetail.catch], ['Price', formatMoney(specialDetail.price)]]} />
          <Button variant="primary" disabled={state.player.money < specialDetail.price} onClick={() => buyVanSpecial(specialDetail.id)}>Buy</Button>
        </Modal>
      )}
    </>
  );
}

function BoxDetail({ tier, onClose }: { tier: BoxTier; onClose: () => void }) {
  const state = useGameState();
  const { van } = state;
  const owned = van.boxes[tier.id] ?? 0;
  const counter = van.counters[tier.id] ?? { sinceEpic: 0, sinceLegendary: 0 };

  return (
    <Modal title={`${tier.index} · ${tier.name}`} onClose={onClose}>
      <Facts
        rows={[
          ['Price', formatMoney(tier.price)],
          ['Common, e.g.', tier.common],
          ['Legendary, e.g.', tier.legendary],
          ['Exclusive pet', tier.exclusivePet],
          ['Contents', CONTENTS_SPLIT],
          ['Epic or better', `within ${GUARANTEE.epicWithin - counter.sinceEpic} boxes`],
          ['Legendary', `within ${GUARANTEE.legendaryWithin - counter.sinceLegendary} boxes`],
          ['Unopened', String(owned)],
        ]}
      />
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button variant="primary" disabled={state.player.money < tier.price} onClick={() => buyBox(tier.id)}>Buy · {formatMoney(tier.price)}</Button>
        <Button variant="secondary" disabled={!owned} onClick={() => { openBox(tier.id); onClose(); }}>Open now</Button>
        <Button variant="secondary" disabled={!owned || !!van.toFilm} onClick={() => { filmBox(tier.id); onClose(); }} title="Film it as Unboxing content (1 slot)">Save to film</Button>
      </div>
    </Modal>
  );
}
