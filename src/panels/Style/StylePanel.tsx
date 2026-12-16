// ─────────────────────────────────────────────────────────────
// STYLE (GDD 7.1–7.4, SD 6.5): opened by clicking the character.
// A preview of the character, then three tabs:
//   Outfit  the wardrobe slots; wear or take off what you OWN
//   Looks   hair, face and makeup (M10: body and tone are fixed; the expression is picked per post)
//   Saved   saved outfits to swap in one click
// Buying clothes is separate: Map → Clothing Stores.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip, Open } from '../../components/Bits';
import { Tabs } from '../../components/Tabs';
import { WARDROBE_SLOTS, findClothing, type WardrobeSlot } from '../../data/clothing';
import { kitWardrobe } from '../../data/character';
import { CharacterView } from '../../character/CharacterView';
import { FaceFields, HairFields } from '../Creator/LookFields';
import '../Creator/CharacterCreator.css';
import { itemRidesTrend, outfitStyle, wearsTrend } from '../../game/selectors';
import { equip, saveOutfit, setLook, wearOutfit } from '../../game/style';
import './StylePanel.css';

type Tab = 'outfit' | 'looks' | 'saved';

export function StylePanel({ onOpen }: PanelProps) {
  const state = useGameState();
  const [tab, setTab] = useState<Tab>('outfit');
  const [slot, setSlot] = useState<WardrobeSlot>('Tops');
  const { look, wardrobe } = state;
  const style = outfitStyle(state);
  const trending = wearsTrend(state);
  const ownedInSlot = wardrobe.owned.map(findClothing).filter((c) => c && c.slot === slot);

  return (
    <div className="style">
      {/* Character preview */}
      <div className="style__preview">
        <div className="style__figure" aria-label="Character preview">
          <CharacterView look={look} wardrobe={kitWardrobe(wardrobe.equipped)} activity={{ kind: 'pose', pose: 'stand', expression: 'calm' }} scale={2} label="Your character in this outfit" />
        </div>
        <div className="stack" style={{ gap: 'var(--space-2)' }}>
          <span className="section-title">Style</span>
          <strong>#{style ?? 'none'}</strong>
          {state.trend.tag && (
            <span title={trending ? `Your outfit rides today's #${state.trend.tag}` : `Today's trend is #${state.trend.tag}`}>
              {trending ? <Chip tone="dark">★ Trending</Chip> : <Chip>#{state.trend.tag} today</Chip>}
            </span>
          )}
        </div>
      </div>

      <Tabs
        tabs={[{ key: 'outfit', label: 'Outfit' }, { key: 'looks', label: 'Looks' }, { key: 'saved', label: 'Saved outfits' }]}
        active={tab}
        onChange={(k) => setTab(k as Tab)}
      />

      {tab === 'outfit' && (
        <>
          <div className="style__slots" role="tablist" aria-label="Wardrobe slots">
            {WARDROBE_SLOTS.map((s) => (
              <button key={s} type="button" role="tab" aria-selected={s === slot} className={`style__slot ${s === slot ? 'is-active' : ''} ${wardrobe.equipped[s] ? 'is-filled' : ''}`} onClick={() => setSlot(s)}>
                {s}
              </button>
            ))}
          </div>
          <div className="style__items">
            {ownedInSlot.length === 0 && <p className="small muted">Empty</p>}
            {ownedInSlot.map((c) => {
              const worn = wardrobe.equipped[slot] === c!.id;
              return (
                <button key={c!.id} type="button" className={`style__item ${worn ? 'is-worn' : ''}`} onClick={() => equip(slot, worn ? null : c!.id)} aria-pressed={worn} title={worn ? 'Take off' : 'Wear'}>
                  <span className="style__swatch" aria-hidden="true" />
                  <strong className="small">{c!.name}</strong>
                  {itemRidesTrend(state, c!) ? <span className="trend-tag">#{state.trend.tag}</span> : <span className="small muted">#{c!.style}</span>}
                </button>
              );
            })}
          </div>
          <button type="button" className="pill" onClick={() => onOpen({ id: 'map', store: 'clothing' })}>+ Shop</button>
          <Open>The names of six more wardrobe slots (fifteen in total; nine named).</Open>
        </>
      )}

      {tab === 'looks' && (
        <div className="stack creator">
          <p className="small muted">Body and skin tone are set when the character is created. Hair, face and makeup can change any time.</p>
          <HairFields look={look} onLook={(next) => setLook({ hair: next.hair, face: next.face })} />
          <FaceFields look={look} onFace={(face) => setLook({ face: { ...look.face, ...face } })} />
        </div>
      )}

      {tab === 'saved' && (
        <div className="stack">
          {wardrobe.outfits.map((o, i) => (
            <div key={i} className="style__saved">
              <strong>Outfit {i + 1}</strong>
              <span className="small muted" title={o ? Object.values(o).map((id) => findClothing(id!)?.name).join(', ') : ''}>{o ? `${Object.keys(o).length} pieces` : 'Empty'}</span>
              <div className="pills">
                <button type="button" className="pill" disabled={!o} onClick={() => wearOutfit(i)}>Wear</button>
                <button type="button" className="pill" onClick={() => saveOutfit(i)}>Save current</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
