// CLOTHING STORES (SD 6.5; v0.8 shops package, ADR-064): the boutique
// with you in it on the left, the rails on the right. Click a piece to
// try it on (click again to take it off); the left side adds up what
// the outfit costs and buys every piece you don't own in one go, then
// you wear it. Four grades: Basic, Trendy (a weekly "New in" rail),
// Designer from Influencer, Couture from Celebrity; locked grades show
// a lock. ★ marks a piece that rides today's trend. Mega Sale Day takes
// 30% off. Pictures: public/shops/clothes (data/shopPictures.js).

import { activeTrends } from '../../game/trendsNow';
import { tx } from '../../text/language';
import { term } from '../../text/terms';
import { useMemo, useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { ItemPic, bodyFor } from '../../character/ItemPic';
import { Icon } from '../../components/Icon';
import { ACCESSORY_PARTS, CLOTHING, GRADES, PART_NAMES, WARDROBE_SLOTS, findClothing, inStock, putOn, soldFor, wearKey, type ClothingItem } from '../../data/clothing';
import { hasReachedTier, trendOfItem } from '../../game/selectors';
import { buyClothing, storePrice } from '../../game/shopping';
import { equip } from '../../game/style';
import { SaleNote } from './SaleNote';
import { TRY_ON } from '../../data/shopStages';
import { Gel, Glass, Pill, ShopHeader, ShopScene, Price } from './shopKit';
import { STORE_SCENE } from '../../data/sceneMap';

type Filter = 'All' | 'Basic' | 'New in' | 'Trendy' | 'Premium' | 'Designer' | 'Couture' | 'Owned';
const FILTERS: Filter[] = ['All', 'Basic', 'New in', 'Trendy', 'Premium', 'Designer', 'Couture', 'Owned'];
const GRADE_ORDER: Record<string, number> = { Basic: 0, Trendy: 1, Premium: 2, Designer: 3, Couture: 4 };
/** The picture on each category tab. */
const TAB_PIC: Record<string, string> = { Tops: 'striped-tee', Bottoms: 'denim-mini', Dresses: 'sundress', Outerwear: 'leather-jacket', Legwear: 'k-stockings-striped', Shoes: 'combat-boots', Headwear: 'beanie', Accessories: 'baguette-bag' };
/** The same for the masculine body, where the picture above is a piece its store doesn't sell (ADR-111). */
const TAB_PIC_M: Record<string, string> = { Bottoms: 'cargo-pants', Dresses: 'k-overalls-denim', Accessories: 'tote-bag' };

export function ClothingStore({ onBack }: { onBack: () => void }) {
  const state = useGameState();
  const day = state.player.day;
  const owned = state.wardrobe.owned;
  const [cat, setCat] = useState<string>('Tops');
  const [filter, setFilter] = useState<Filter>('All');
  const [part, setPart] = useState<string>('All');
  const [trendOnly, setTrendOnly] = useState(false);
  const [everything, setEverything] = useState(false);
  const [find, setFind] = useState('');
  /** What is being tried on (a full outfit by wear place), or null: what you wear. */
  const [tryOn, setTryOn] = useState<Partial<Record<string, string>> | null>(null);

  const masc = state.look.body === 'masculine';
  /** The masculine store sells overalls and coveralls under Dresses, and calls them that. */
  const slotName = (s: string) => (masc && s === 'Dresses' ? tx('Overalls', 'Overall') : term(s));
  // Everything the shops sell for your body (data/menswear.ts; Van finds are the Van's).
  const forSale = useMemo(() => CLOTHING.filter((c) => !c.notForSale && !c.rarity && soldFor(c, state.look.body)), [state.look.body]);
  const locked = (c: ClothingItem) => !hasReachedTier(state.player, GRADES.find((g) => g.grade === c.grade)!.minTier);
  const stocked = (c: ClothingItem) => inStock(c, day, state.look.body);
  const isNew = (c: ClothingItem) => c.grade === 'Trendy' && !c.brandId && stocked(c);
  const hot = (c: ClothingItem) => Boolean(trendOfItem(state, c));
  const price = (c: ClothingItem) => storePrice(state, 'clothing', c.price);
  const own = (c: ClothingItem) => owned.includes(c.id);

  const worn = tryOn ?? state.wardrobe.equipped;
  const wornItems = Object.values(worn).map((id) => CLOTHING.find((c) => c.id === id)).filter((c): c is ClothingItem => !!c);
  const toBuy = wornItems.filter((c) => !own(c));
  const total = toBuy.reduce((a, c) => a + price(c), 0);
  const shut = toBuy.find(locked);
  const away = toBuy.find((c) => !stocked(c));

  /** Try a piece on, or take it off if it's already on. */
  const tryPiece = (c: ClothingItem) => {
    const key = wearKey(c);
    const next = putOn(worn, key, worn[key] === c.id ? null : c.id);
    setTryOn(JSON.stringify(next) === JSON.stringify(state.wardrobe.equipped) ? null : next);
  };

  /** Wear the outfit on the left (buying what you don't own first). */
  const wear = () => {
    if (!tryOn) return;
    for (const c of toBuy) buyClothing(c.id);
    // First what comes off, then what goes on (a dress and a top take each other off).
    for (const key of Object.keys(state.wardrobe.equipped)) if (!tryOn[key]) equip(key, null);
    for (const [key, id] of Object.entries(tryOn)) if (id && state.wardrobe.equipped[key] !== id) equip(key, id);
    setTryOn(null);
  };

  const f = find.trim().toLowerCase();
  const base = everything ? forSale : forSale.filter(stocked);
  const source = filter === 'Owned' ? CLOTHING.filter(own) : f ? forSale : base;
  const list = source
    .filter((c) => f || filter === 'New in' || c.slot === cat)
    .filter((c) => f || cat !== 'Accessories' || part === 'All' || filter === 'New in' || c.part === part)
    .filter((c) => filter === 'All' || filter === 'Owned' || (filter === 'New in' ? isNew(c) : c.grade === filter))
    .filter((c) => !trendOnly || hot(c))
    .filter((c) => !f || c.name.toLowerCase().includes(f) || [c.style, ...(c.styles ?? [])].some((s) => s.toLowerCase().includes(f) || term(s.toLowerCase()).includes(f)))
    .sort((a, b) => GRADE_ORDER[a.grade] - GRADE_ORDER[b.grade] || a.price - b.price);
  const newCount = forSale.filter(isNew).length;

  return (
    <>
      <ShopHeader title={tx('Clothing store', 'Toko baju')} onBack={onBack}>
        <SaleNote store="clothing" />
        {state.trend.tag && <Glass icon="star">{tx('Trending', 'Sedang tren')} <span className="cs-tag cs-hot">{activeTrends(state).map((t) => `#${t.tag}`).join(' ')}</span></Glass>}
      </ShopHeader>
      <div className="cs-main">
        <div className="cs-win cs-left" data-tut="store.look">
          <ShopScene place={STORE_SCENE.clothing} label={tryOn ? tx('You, trying this on in the boutique', 'Kamu sedang mencoba baju ini di toko baju') : tx('You in the clothing store', 'Kamu di toko baju')} pose={TRY_ON.pose} offset={TRY_ON.offset} wardrobe={worn}>
            <div className="cs-over" style={{ left: 12, top: 12 }}><Glass icon="star">{tryOn ? tx('Trying on', 'Sedang dicoba') : tx('Your outfit', 'Bajumu')}</Glass></div>
          </ShopScene>
          <div className="cs-body">
            <div className="cs-fit">
              {wornItems.length ? wornItems.map((c) => (
                <button key={c.id} type="button" className={`cs-it cs-g-${c.grade} ${own(c) ? 'cs-own' : ''}`} onClick={() => tryPiece(c)} title={tx(`Take off ${c.name}`, `Lepas ${c.name}`)}>
                  <div className="cs-pic" style={{ ['--pic' as string]: '52px' }}><Picture c={c} body={state.look.body} /></div>
                  <div className="cs-nm">{c.name}</div>
                  <div className="cs-ft">{own(c) ? <span className="cs-pr"><Icon name="check" size={12} /><span>{tx('Owned', 'Punya')}</span></span> : <Price n={price(c)} />}</div>
                </button>
              )) : <p className="cs-mu">{tx('Pick something to try on.', 'Pilih baju untuk dicoba.')}</p>}
            </div>
            {shut ? <div className="cs-row cs-sm"><Icon name="lock" size={16} />{tx(`${shut.grade} clothes unlock at ${GRADES.find((g) => g.grade === shut.grade)!.minTier}`, `Baju ${term(shut.grade)} terbuka di tier ${term(GRADES.find((g) => g.grade === shut.grade)!.minTier)}`)}</div>
              : away ? <div className="cs-row cs-sm">{tx(`${away.name} isn't in stock this week`, `${away.name} sedang kosong minggu ini`)}</div> : null}
            <div className="cs-row cs-actions">
              <Pill big onClick={() => setTryOn(null)} disabled={!tryOn}>{tx('Reset', 'Reset')}</Pill>
              {toBuy.length
                ? <Gel onClick={wear} disabled={!!shut || !!away || total > state.player.money} price={total}>{tx(`Buy ${toBuy.length} ${toBuy.length > 1 ? 'pieces' : 'piece'}`, `Beli ${toBuy.length} barang`)}</Gel>
                : <Gel onClick={wear} disabled={!tryOn}>{tryOn ? tx('Wear this', 'Pakai ini') : tx('Wearing this', 'Sedang dipakai')}</Gel>}
            </div>
          </div>
        </div>

        <div className="cs-win cs-right">
          <div className="cs-body">
            <div className="cs-tabs" data-tut="store.kinds" role="tablist" aria-label={tx('Categories', 'Kategori')}>
              {WARDROBE_SLOTS.map((s) => (
                <button key={s} type="button" role="tab" aria-selected={cat === s && filter !== 'New in' && !f} className={`cs-it cs-tab ${cat === s && filter !== 'New in' && !f ? 'cs-sel' : ''}`} onClick={() => { setCat(s); setPart('All'); setFind(''); if (filter === 'New in') setFilter('All'); }}>
                  <span className="cs-tp"><TabPic id={(masc && TAB_PIC_M[s]) || TAB_PIC[s]} body={state.look.body} /></span>
                  <span>{slotName(s)} <span className="cs-cnt">{base.filter((c) => c.slot === s).length}</span></span>
                </button>
              ))}
            </div>
            <div className="cs-row cs-filters" data-tut="store.grades">
              {FILTERS.map((g) => {
                const lock = GRADES.find((x) => x.grade === g);
                const shutG = lock && !hasReachedTier(state.player, lock.minTier);
                return <Pill key={g} on={filter === g} onClick={() => setFilter(g)} count={g === 'New in' ? newCount : g === 'Owned' ? owned.length : undefined} label={shutG ? tx(`${g}: opens at ${lock.minTier}`, `${term(g)}: terbuka di tier ${term(lock.minTier)}`) : undefined}>{shutG && <Icon name="lock" size={12} />}{term(g)}</Pill>;
              })}
              <span className="cs-sp" />
              <Pill on={trendOnly} onClick={() => setTrendOnly(!trendOnly)}><Icon name="star" size={16} />{tx('On trend', 'Sedang tren')}</Pill>
              <label className="cs-pill cs-search"><Icon name="search" size={15} /><input type="search" aria-label={tx('Search clothes', 'Cari baju')} placeholder={tx('Search', 'Cari')} value={find} onChange={(e) => setFind(e.target.value)} /></label>
            </div>
            <div className="cs-row cs-filters">
              {cat === 'Accessories' && !f && filter !== 'New in'
                ? <div className="cs-row cs-wrap" style={{ gap: 5 }}>{['All', ...ACCESSORY_PARTS].map((p) => <Pill key={p} on={part === p} onClick={() => setPart(p)}>{PART_NAMES[p] ?? term('All')}</Pill>)}</div>
                : <><h3>{f ? tx('Results', 'Hasil') : filter === 'New in' ? tx('New in this week', 'Baru minggu ini') : slotName(cat)}</h3><span className="cs-mu cs-sm">{tx(`${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`, `${list.length} barang`)}</span></>}
              <span className="cs-sp" />
              <Pill on={everything} onClick={() => setEverything(!everything)} count={everything ? forSale.length : undefined}>{everything ? tx('Showing every piece', 'Semua baju') : tx('In stock this week', 'Stok minggu ini')}</Pill>
            </div>
            <div className="cs-scr" data-tut="store.items">
              <div className="cs-grid cs-auto">
                {list.map((c) => {
                  const on = Object.values(worn).includes(c.id);
                  return (
                    <button key={c.id} type="button" className={`cs-it cs-g-${c.grade} ${on ? 'cs-sel' : ''} ${own(c) ? 'cs-own' : ''}`} aria-pressed={on} onClick={() => tryPiece(c)}>
                      <div className="cs-pic">
                        <Picture c={c} body={state.look.body} />
                        {hot(c) && <div className="cs-corner"><Icon name="star" size={18} /></div>}
                        {locked(c) && !own(c) && <span className="cs-lkb"><Icon name="lock" size={15} /></span>}
                      </div>
                      <div className="cs-nm">{c.name}</div>
                      <div className={`cs-stl ${hot(c) ? 'cs-hot' : ''}`}>#{hot(c) ? trendOfItem(state, c) : term(c.style.toLowerCase())}</div>
                      <div className="cs-ft">
                        {own(c) ? <span className="cs-pr"><Icon name="check" size={13} />{tx('Owned', 'Punya')}</span> : <Price n={price(c)} />}
                        <span className="cs-sp" />
                        {!stocked(c) && !own(c) && <span className="cs-mu" style={{ fontSize: 11 }}>{tx('Not this week', 'Minggu ini kosong')}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
              {list.length === 0 && <p className="cs-mu">{tx('Nothing here. Try another filter.', 'Tidak ada. Coba filter lain.')}</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function TabPic({ id, body }: { id: string; body: Parameters<typeof bodyFor>[1] }) {
  const c = findClothing(id);
  return c ? <Picture c={c} body={body} /> : null;
}

/**
 * A piece on YOUR body, drawn by the rig (ADR-112). The package's pictures were all drawn on a feminine figure, so they
 * showed the masculine store the wrong cut, and at another size than the pieces that have none.
 */
function Picture({ c, body }: { c: ClothingItem; body: Parameters<typeof bodyFor>[1] }) {
  return <ItemPic item={c} body={bodyFor(c, body)} />;
}
