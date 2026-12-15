// ─────────────────────────────────────────────────────────────
// STYLE (GDD 7.1–7.4, SD 6.5): opened by clicking the character.
// A preview of the character, then three tabs:
//   Outfit  the wardrobe slots; wear or take off what you OWN
//   Looks   body type, skin tone, hair, expression
//   Saved   saved outfits to swap in one click
// Buying clothes is separate: Map → Clothing Stores.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip, Open } from '../../components/Bits';
import { Tabs } from '../../components/Tabs';
import { WARDROBE_SLOTS, findClothing, type WardrobeSlot } from '../../data/clothing';
import { BODY_TYPES, EXPRESSIONS, HAIRSTYLES, HAIR_COLOURS, SKIN_TONES } from '../../data/look';
import { outfitStyle, wearsTrend } from '../../game/selectors';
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
          <span className="style__head">{look.expression}</span>
          <span className="style__body small">
            {BODY_TYPES[look.bodyType]} · {SKIN_TONES[look.skinTone]}
            <br />
            {HAIRSTYLES[look.hairstyle]}, {HAIR_COLOURS[look.hairColour]}
          </span>
        </div>
        <div className="stack" style={{ gap: 'var(--space-2)' }}>
          <span className="section-title">Style</span>
          <strong>#{style ?? 'none'}</strong>
          <span title={trending ? `Your outfit rides today's #${state.trend.tag}` : `Today's trend is #${state.trend.tag}`}>
            {trending ? <Chip tone="dark">★ Trending</Chip> : <Chip>#{state.trend.tag} today</Chip>}
          </span>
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
                  {c!.style === state.trend.tag.toLowerCase() ? <span className="trend-tag">#{state.trend.tag}</span> : <span className="small muted">#{c!.style}</span>}
                </button>
              );
            })}
          </div>
          <button type="button" className="pill" onClick={() => onOpen({ id: 'map', store: 'clothing' })}>+ Shop</button>
          <Open>The names of six more wardrobe slots (fifteen in total; nine named).</Open>
        </>
      )}

      {tab === 'looks' && (
        <div className="stack">
          <LookRow label="Body type" options={BODY_TYPES} value={look.bodyType} onChange={(v) => setLook({ bodyType: v })} />
          <LookRow label="Skin tone" options={SKIN_TONES} value={look.skinTone} onChange={(v) => setLook({ skinTone: v })} />
          <LookRow label="Hairstyle" options={HAIRSTYLES} value={look.hairstyle} onChange={(v) => setLook({ hairstyle: v })} />
          <LookRow label="Hair colour" options={HAIR_COLOURS} value={look.hairColour} onChange={(v) => setLook({ hairColour: v })} />
          <LookRow label="Face / expression" options={EXPRESSIONS} value={EXPRESSIONS.indexOf(look.expression)} onChange={(v) => setLook({ expression: EXPRESSIONS[v] })} />
          <Open>Whether looks can change after character creation (SD 6.5).</Open>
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

function LookRow({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (v: number) => void }) {
  return (
    <div className="look-row">
      <span className="section-title">{label}</span>
      <div className="look-row__options">
        {options.map((o, i) => (
          <button key={o} type="button" className={`look-row__opt ${i === value ? 'is-active' : ''}`} onClick={() => onChange(i)} aria-pressed={i === value} title={o}>
            {options.length > 9 ? i + 1 : o}
          </button>
        ))}
      </div>
    </div>
  );
}
