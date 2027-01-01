// ─────────────────────────────────────────────────────────────
// STYLE (GDD 7.1–7.4, SD 6.5): opened by clicking the character.
// A preview of the character, then three tabs:
//   Outfit  the wardrobe slots; wear or take off what you OWN
//   Looks   hair, face and makeup (M10: body and tone are fixed; the expression is picked per post)
//   Saved   saved outfits to swap in one click
// Buying clothes is separate: Map → Clothing Stores.
// ─────────────────────────────────────────────────────────────

import { useHelpTopic } from '../../components/partTopic';
import { activeTrends } from '../../game/trendsNow';
import { useState } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip } from '../../components/Bits';
import { TabBody, Tabs } from '../../components/Tabs';
import { PART_NAMES, WARDROBE_SLOTS, findClothing, fitsBody, wearKey, type WardrobeSlot } from '../../data/clothing';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { CharacterView } from '../../character/CharacterView';
import { LookThumb } from '../../character/LookThumb';
import type { RigCharacter } from '../../character/characterAssets';
import { ItemPic, bodyFor } from '../../character/ItemPic';
import { FaceFields, HairFields } from '../Creator/LookFields';
import '../Creator/CharacterCreator.css';
import { trendOfItem, outfitStyle, undressed, wearsTrend } from '../../game/selectors';
import { Icon } from '../../components/Icon';
import { equip, saveOutfit, setLook, wearOutfit } from '../../game/style';
import { TUTORIAL_GIFT } from '../../data/story/tutorial';
import './StylePanel.css';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

type Tab = 'outfit' | 'looks' | 'saved';
const STYLE_TABS: Tab[] = ['outfit', 'looks', 'saved'];

export function StylePanel({ onOpen }: PanelProps) {
  const state = useGameState();
  const [tab, setTab] = useState<Tab>('outfit');
  const [slot, setSlot] = useState<WardrobeSlot>('Tops');
  const { look, wardrobe } = state;
  // M13 (D2-2): Brian's gift, for the pointer.
  useHelpTopic('look');
  const giftId = state.tutorial.step === 'd2.gift' ? TUTORIAL_GIFT[look.body] ?? '' : '';
  const style = outfitStyle(state);
  const trending = wearsTrend(state);
  const tags = activeTrends(state).map((t) => `#${t.tag}`).join(' ');
  const ownedInSlot = wardrobe.owned.map(findClothing).filter((c) => c && c.slot === slot);

  /** What is worn in a slot (the first of several accessories), for the slot's picture. */
  const wornIn = (s: WardrobeSlot) => findClothing(Object.entries(wardrobe.equipped).find(([k, id]) => id && (k === s || k.startsWith(`${s}:`)))?.[1] ?? '');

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
            <span title={tx('Going out like this brings a lot of Legal Heat', 'Keluar rumah begini membuat Heat Legal naik banyak')}><Chip tone="dark"><Icon name="heat" size={12} /> {undressed(state) === 'topless' ? tx('Topless', 'Tanpa atasan') : tx('In underwear', 'Cuma pakai dalaman')}</Chip></span>
          )}
          {state.trend.tag && (
            <span title={trending ? tx(`Your outfit fits a trend: ${tags}`, `Outfit-mu cocok dengan tren: ${tags}`) : tx(`Trending today: ${tags}`, `Tren hari ini: ${tags}`)}>
              {trending ? <Chip tone="dark">{tx('★ Trending', '★ Sedang tren')}</Chip> : <Chip>{tx('Today:', 'Hari ini:')} {tags}</Chip>}
            </span>
          )}
        </div>
      </div>

      <Tabs
        tabs={[{ key: 'outfit', label: tx('Outfit', 'Outfit'), icon: 'swap' }, { key: 'looks', label: tx('Looks', 'Penampilan'), icon: 'face' }, { key: 'saved', label: tx('Saved', 'Tersimpan'), icon: 'save' }]}
        active={tab}
        onChange={(k) => setTab(k as Tab)}
      />

      <TabBody tab={tab} order={STYLE_TABS}>
      {tab === 'outfit' && (
        <>
          <div className="style__slots" role="tablist" aria-label={tx('Wardrobe slots', 'Bagian lemari')} data-tut="style.wardrobe">
            {WARDROBE_SLOTS.map((s) => (
              <button key={s} type="button" role="tab" aria-selected={s === slot} data-tut={s === findClothing(giftId)?.slot ? 'style.gift.slot' : undefined} className={`style__slot ${s === slot ? 'is-active' : ''} ${Object.keys(wardrobe.equipped).some((k) => k === s || k.startsWith(`${s}:`)) ? 'is-filled' : ''}`} onClick={() => setSlot(s)}>
                <span className="style__slot-pic" aria-hidden="true">{wornIn(s) ? <ItemPic item={wornIn(s)!} body={bodyFor(wornIn(s)!, look.body)} /> : <Icon name="style" size={16} />}</span>
                {look.body === 'masculine' && s === 'Dresses' ? tx('Overalls', 'Overall') : term(s)}
              </button>
            ))}
          </div>
          <div className="style__items">
            {ownedInSlot.length === 0 && <p className="small muted">{tx('Nothing here yet.', 'Belum ada apa-apa.')}</p>}
            {ownedInSlot.map((c) => {
              const key = wearKey(c!);
              const worn = wardrobe.equipped[key] === c!.id;
              return (
                <button key={c!.id} type="button" data-tut={c!.id === giftId && !worn ? 'style.gift' : undefined} disabled={!fitsBody(c!, look.body) && !worn} className={`style__item ${worn ? 'is-worn' : ''}`} onClick={() => equip(key, worn ? null : c!.id)} aria-pressed={worn} title={!fitsBody(c!, look.body) ? tx('Made for another body type', 'Dibuat untuk tipe badan lain') : `${worn ? tx('Take off', 'Lepas') : tx('Wear', 'Pakai')}${c!.part ? ` · ${term(PART_NAMES[c!.part] ?? c!.part)}: ${tx('one at a time', 'satu saja')}` : ''}`}>
                  <span className="style__swatch" aria-hidden="true"><ItemPic item={c!} body={bodyFor(c!, look.body)} /></span>
                  <strong className="small">{c!.name}</strong>
                  {trendOfItem(state, c!) ? <span className="trend-tag">#{trendOfItem(state, c!)}</span> : <span className="small muted">#{c!.style}</span>}
                </button>
              );
            })}
          </div>
          <button type="button" className="pill" onClick={() => onOpen({ id: 'map', store: 'clothing' })}>{tx('+ Shop', '+ Toko')}</button>
        </>
      )}

      {tab === 'looks' && (
        <div className="stack creator">
          <p className="small muted">{tx('You can change your hair, face and makeup any time, but not your body, build or skin tone.', 'Rambut, wajah, dan makeup bisa diganti kapan saja, tapi badan, postur, dan warna kulit tidak.')}</p>
          <HairFields look={look} onLook={(next) => setLook({ hair: next.hair, face: next.face })} />
          <FaceFields look={look} onFace={(face) => setLook({ face: { ...look.face, ...face } })} />
        </div>
      )}

      {tab === 'saved' && (
        <div className="style__outfits">
          {wardrobe.outfits.map((o, i) => (
            <div key={i} className="style__outfit">
              <button type="button" className="style__outfit-pic" disabled={!o} onClick={() => wearOutfit(i)} title={o ? `${tx('Wear', 'Pakai')}: ${Object.values(o).map((id) => findClothing(id!)?.name).filter(Boolean).join(', ')}` : tx('Empty', 'Kosong')}>
                {o ? <LookThumb character={rigCharacter(look, kitWardrobe(o)) as RigCharacter} /> : <Icon name="style" size={32} />}
                <strong>{o ? tx(`Wear outfit ${i + 1}`, `Pakai outfit ${i + 1}`) : tx('Empty', 'Kosong')}</strong>
              </button>
              <button type="button" className="pill" onClick={() => saveOutfit(i)} title={tx('Save what you wear now here', 'Simpan yang kamu pakai sekarang di sini')}><Icon name="save" size={16} /> {tx('Save here', 'Simpan di sini')}</button>
            </div>
          ))}
        </div>
      )}
      </TabBody>
    </div>
  );
}
