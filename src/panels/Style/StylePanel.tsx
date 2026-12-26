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
import { Chip } from '../../components/Bits';
import { Tabs } from '../../components/Tabs';
import { PART_NAMES, WARDROBE_SLOTS, findClothing, fitsBody, wearKey, type WardrobeSlot } from '../../data/clothing';
import { kitWardrobe } from '../../data/character';
import { CharacterView } from '../../character/CharacterView';
import { ItemPic, bodyFor } from '../../character/ItemPic';
import { FaceFields, HairFields } from '../Creator/LookFields';
import '../Creator/CharacterCreator.css';
import { itemRidesTrend, outfitStyle, undressed, wearsTrend } from '../../game/selectors';
import { Icon } from '../../components/Icon';
import { equip, saveOutfit, setLook, wearOutfit } from '../../game/style';
import { TUTORIAL_GIFT } from '../../data/story/tutorial';
import './StylePanel.css';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

type Tab = 'outfit' | 'looks' | 'saved';

export function StylePanel({ onOpen }: PanelProps) {
  const state = useGameState();
  const [tab, setTab] = useState<Tab>('outfit');
  const [slot, setSlot] = useState<WardrobeSlot>('Tops');
  const { look, wardrobe } = state;
  // M13 (D2-2): Brian's gift, for the pointer.
  const giftId = state.tutorial.step === 'd2.gift' ? TUTORIAL_GIFT[look.body] ?? '' : '';
  const style = outfitStyle(state);
  const trending = wearsTrend(state);
  const ownedInSlot = wardrobe.owned.map(findClothing).filter((c) => c && c.slot === slot);

  return (
    <div className="style">
      {/* Character preview */}
      <div className="style__preview">
        <div className="style__figure" aria-label={tx('Character preview', 'Pratinjau karakter')}>
          <CharacterView look={look} wardrobe={kitWardrobe(wardrobe.equipped)} activity={{ kind: 'pose', pose: 'stand', expression: 'calm' }} scale={1} label={tx('Your character in this outfit', 'Karaktermu dengan outfit ini')} />
        </div>
        <div className="stack" style={{ gap: 'var(--space-2)' }}>
          <span className="section-title">{tx('Style', 'Gaya')}</span>
          <strong>{style ? `#${style}` : tx('No style', 'Tanpa gaya')}</strong>
          {/* Lead, Dec 17: underwear or topless is fine at home, but any action or post brings a lot of Heat. */}
          {undressed(state) && (
            <span title={tx('Going out like this brings a lot of Legal Heat', 'Keluar rumah begini bikin Heat Hukum naik banyak')}><Chip tone="dark"><Icon name="heat" size={12} /> {undressed(state) === 'topless' ? tx('Topless', 'Tanpa atasan') : tx('In underwear', 'Cuma pakai dalaman')}</Chip></span>
          )}
          {state.trend.tag && (
            <span title={trending ? tx(`Your outfit fits today's trend, #${state.trend.tag}`, `Outfit-mu cocok dengan tren hari ini, #${state.trend.tag}`) : tx(`Today's trend is #${state.trend.tag}`, `Tren hari ini #${state.trend.tag}`)}>
              {trending ? <Chip tone="dark">{tx('★ Trending', '★ Lagi tren')}</Chip> : <Chip>{tx('Today:', 'Hari ini:')} #{state.trend.tag}</Chip>}
            </span>
          )}
        </div>
      </div>

      <Tabs
        tabs={[{ key: 'outfit', label: tx('Outfit', 'Outfit') }, { key: 'looks', label: tx('Looks', 'Penampilan') }, { key: 'saved', label: tx('Saved outfits', 'Outfit tersimpan') }]}
        active={tab}
        onChange={(k) => setTab(k as Tab)}
      />

      {tab === 'outfit' && (
        <>
          <div className="style__slots" role="tablist" aria-label={tx('Wardrobe slots', 'Bagian lemari')} data-tut="style.wardrobe">
            {WARDROBE_SLOTS.map((s) => (
              <button key={s} type="button" role="tab" aria-selected={s === slot} data-tut={s === findClothing(giftId)?.slot ? 'style.gift.slot' : undefined} className={`style__slot ${s === slot ? 'is-active' : ''} ${Object.keys(wardrobe.equipped).some((k) => k === s || k.startsWith(`${s}:`)) ? 'is-filled' : ''}`} onClick={() => setSlot(s)}>
                {term(s)}
              </button>
            ))}
          </div>
          <div className="style__items">
            {ownedInSlot.length === 0 && <p className="small muted">{tx('Nothing here yet.', 'Belum ada apa-apa.')}</p>}
            {ownedInSlot.map((c) => {
              const key = wearKey(c!);
              const worn = wardrobe.equipped[key] === c!.id;
              return (
                <button key={c!.id} type="button" data-tut={c!.id === giftId && !worn ? 'style.gift' : undefined} disabled={!fitsBody(c!, look.body) && !worn} className={`style__item ${worn ? 'is-worn' : ''}`} onClick={() => equip(key, worn ? null : c!.id)} aria-pressed={worn} title={!fitsBody(c!, look.body) ? tx('Doesn\'t fit your body', 'Tidak muat di badanmu') : `${worn ? tx('Take off', 'Lepas') : tx('Wear', 'Pakai')}${c!.part ? ` · ${term(PART_NAMES[c!.part] ?? c!.part)}: ${tx('one at a time', 'satu saja')}` : ''}`}>
                  <span className="style__swatch" aria-hidden="true"><ItemPic item={c!} body={bodyFor(c!, look.body)} /></span>
                  <strong className="small">{c!.name}</strong>
                  {itemRidesTrend(state, c!) ? <span className="trend-tag">#{state.trend.tag}</span> : <span className="small muted">#{c!.style}</span>}
                </button>
              );
            })}
          </div>
          <button type="button" className="pill" onClick={() => onOpen({ id: 'map', store: 'clothing' })}>{tx('+ Shop', '+ Toko')}</button>
        </>
      )}

      {tab === 'looks' && (
        <div className="stack creator">
          <p className="small muted">{tx('You can change your hair, face and makeup any time. Body, build and skin tone are set for good.', 'Rambut, wajah, dan makeup bisa diganti kapan saja. Badan, postur, dan warna kulit tidak bisa diubah lagi.')}</p>
          <HairFields look={look} onLook={(next) => setLook({ hair: next.hair, face: next.face })} />
          <FaceFields look={look} onFace={(face) => setLook({ face: { ...look.face, ...face } })} />
        </div>
      )}

      {tab === 'saved' && (
        <div className="stack">
          {wardrobe.outfits.map((o, i) => (
            <div key={i} className="style__saved">
              <strong>{tx(tx('Outfit', 'Outfit'), tx('Outfit', 'Outfit'))} {i + 1}</strong>
              <span className="small muted" title={o ? Object.values(o).map((id) => findClothing(id!)?.name).join(', ') : ''}>{o ? tx(`${Object.keys(o).length} pieces`, `${Object.keys(o).length} potong`) : tx('Empty', 'Kosong')}</span>
              <div className="pills">
                <button type="button" className="pill" disabled={!o} onClick={() => wearOutfit(i)}>{tx('Wear', 'Pakai')}</button>
                <button type="button" className="pill" onClick={() => saveOutfit(i)}>{tx('Save current', 'Simpan yang sekarang')}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
