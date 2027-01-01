// ─────────────────────────────────────────────────────────────
// YIN AND YANG VAN (SD 6.8–6.15; v0.8 shops package, ADR-064). Run
// by twin cats. Four tabs:
//   Boxes          the van with the twins on the left and the chosen
//                  box: its odds (always visible), the guarantees
//                  counted for this box, the last finds. Buy puts the box in
//                  storage; there it can be opened now, or filmed as
//                  Unboxing content (lead, Dec 23, ADR-079). On the
//                  right the seven boxes, shiny odds and the four groups.
//   Van Specials   three fixed-price oddities a week.
//   Collection     everything there is to find, by group; tokens swap
//                  for anything not found yet.
//   Pets           every Van pet, its skins and shinies, where to find
//                  it; for your own pets, the skin they wear and up to
//                  two accessories.
// Rules: game/vanRules.js (odds, guarantees, skins, tokens) through
// game/shopping.ts. Pictures: public/shops/van and pets.
// ─────────────────────────────────────────────────────────────

import { VAN_SHAKE_MS } from '../../config/audioConfig';
import { tx } from '../../text/language';
import { term } from '../../text/terms';
import { itemName, skinName } from '../../text/items';
import { useEffect, useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { storiesWith } from '../../game/characterStories';
import { useUiSettings } from '../../app/uiSettings';
import { PetPic } from '../../character/PetPic';
import { Icon } from '../../components/Icon';
import { kitWardrobe } from '../../data/character';
import { BOX_STEPS, TWINS, TWIN_SAYS, VAN_SPECIALS } from '../../data/van';
import { VAN_POOL, type VanGroup, type VanPoolItem, type VanRarity } from '../../data/vanPool.js';
import { SHOP_PICTURES } from '../../data/shopPictures.js';
import { buyBox, buyVanSpecial, clearLastPull, keptBoxes, openBox, PET_ACCESSORIES_MAX, swapForFind, togglePetAccessory, vanOpen, wearPetSkin } from '../../game/shopping';
import { VAN_GUARANTEE, VAN_SWAP_COST, shinyOneIn } from '../../game/vanRules.js';
import { formatMoney } from '../../utils/format';
import { SHOP_STAGES } from '../../data/shopStages';
import { Gel, Glass, Pill, Seg, ShopHeader, ShopPic, ShopStage, money, shopUrl } from './shopKit';

type Tab = 'Boxes' | 'Van Specials' | 'Collection' | 'Pets';
const RARITIES: VanRarity[] = ['Common', 'Rare', 'Epic', 'Legendary'];
/** Preview 17: the van at the day slot's time: shut with the twins asleep on the roof, open with the seller at night. */
const backdrop = (time: number): string => shopUrl(`scenes/van-${['morning', 'afternoon', 'evening', 'night'][time]}.png`);
const boxOf = (id: string) => VAN_POOL.boxes.find((b) => b.id === id)!;
const boxesFor = (r: VanRarity) => VAN_POOL.boxes.filter((b) => b.odds[r] > 0);
const span = (r: VanRarity) => { const l = boxesFor(r); return l.length ? `${tx('Box', 'Kotak')} ${l[0].index}${l.length > 1 ? `–${l[l.length - 1].index}` : ''}` : ''; };
const tabName = (t: Tab): string => ({ Boxes: tx('Boxes', 'Kotak'), 'Van Specials': tx('Van Specials', 'Spesial'), Collection: tx('Collection', 'Koleksi'), Pets: tx('Pets', 'Peliharaan') })[t];
const PETS = VAN_POOL.items.filter((i) => i.group === 'pet');

export function VanStore({ onBack }: { onBack: () => void }) {
  const state = useGameState();
  const { van, owned } = state;
  const [tab, setTab] = useState<Tab>('Boxes');
  const [boxId, setBoxId] = useState(() => keptBoxes(state)[0] ?? 'trunk'); // one of yours first
  const [group, setGroup] = useState<VanGroup>('furn');
  const [petId, setPetId] = useState(PETS[0].id);
  const [opening, setOpening] = useState<{ box: string; phase: 'shake' | 'open' } | null>(null);
  const calm = useUiSettings().motion === 'off';
  const open = vanOpen(state);

  const has = (it: VanPoolItem) => (it.group === 'pet' ? owned.pets.some((p) => p.species === it.species) || !!owned.petSkins[it.species!]?.length : it.group === 'acc' ? owned.petAccessories.includes(it.accessory!) : van.collection.some((c) => c.id === it.id));

  /** Open one from storage. The box shakes first, then the find shows. */
  const openNow = (id: string) => {
    if (opening?.phase === 'shake') return;
    openBox(id);
    // On a phone the page scrolls: the opening plays at its top, so go there first.
    document.querySelector('.ct-shops.cs-page')?.scrollTo(0, 0);
    setOpening({ box: id, phase: 'shake' });
  };
  useEffect(() => {
    if (opening?.phase !== 'shake') return;
    const t = window.setTimeout(() => setOpening((o) => (o ? { ...o, phase: 'open' } : o)), calm ? VAN_SHAKE_MS.calm : VAN_SHAKE_MS.full);
    return () => window.clearTimeout(t);
  }, [opening, calm]);
  const closeReveal = () => { setOpening(null); clearLastPull(); };

  const header = (
    <ShopHeader title={tx('Yin and Yang Van', 'Van Yin dan Yang')} onBack={onBack}>
      <Seg label="Van" value={tab} onChange={setTab} options={(['Boxes', 'Van Specials', 'Collection', 'Pets'] as Tab[]).map((t) => [t, tabName(t)])} />
      {!open && <span className="cs-shutchip"><Icon name="night" size={16} />{tx('Closed', 'Tutup')}</span>}
      <span className="cs-lcd cs-sm" data-tut="store.tokens" aria-label={tx('Tokens', 'Token')}><Icon name="star" size={20} />{van.tokens.toLocaleString('en-US')} {tx('tokens', 'token')}</span>
    </ShopHeader>
  );

  let body;
  if (tab === 'Van Specials') {
    const week = Math.floor((state.player.day - 1) / 7);
    const now = [0, 1, 2].map((i) => VAN_SPECIALS[(week * 3 + i) % VAN_SPECIALS.length].id);
    body = (
      <div className={`cs-win cs-right ${open ? '' : 'cs-shut'}`}>{!open && <ShutLock />}<div className="cs-body">
        <div className="cs-row"><h2>{tx('Van Specials', 'Spesial Van')}</h2><span className="cs-mu">{tx('Three items each week, at a fixed price', 'Tiga barang tiap minggu, harga tetap')}</span></div>
        <div className="cs-scr"><div className="cs-grid cs-auto" style={{ ['--cell' as string]: '230px' }}>
          {VAN_SPECIALS.map((s) => {
            const on = now.includes(s.id), got = state.wardrobe.owned.includes(s.id) || owned.storage.includes(s.id) || Object.values(owned.placed).includes(s.id);
            return (
              <div key={s.id} className="cs-it">
                <div className="cs-pic cs-dark" style={{ ['--pic' as string]: '150px' }}>
                  <ShopPic path={(SHOP_PICTURES.specials as Record<string, string>)[s.id]} w={220} h={140} size={[36, 28]} cap={6} />
                  <div className="cs-corner"><Glass className={on ? 'cs-onsale' : ''}>{on ? tx('This week', 'Minggu ini') : tx('Another week', 'Minggu lain')}</Glass></div>
                </div>
                <div className="cs-nm" style={{ fontSize: 15 }}>{s.name}</div>
                <div className="cs-nm cs-mu" style={{ fontSize: 13 }}>{s.what}</div>
                <div className="cs-nm cs-catch">{s.catch}</div>
                <div className="cs-ft" style={{ paddingTop: 8 }}>
                  <span className="cs-num" style={{ fontSize: 15 }}>{money(s.price)}</span><span className="cs-sp" />
                  {got ? <span className="cs-gain cs-row"><Icon name="check" size={14} />{tx('Yours', 'Milikmu')}</span> : <Pill big onClick={() => buyVanSpecial(s.id)} disabled={!open || !on || s.price > state.player.money}>{tx('Buy', 'Beli')}</Pill>}
                </div>
              </div>
            );
          })}
        </div></div>
      </div></div>
    );
  } else if (tab === 'Collection') {
    const list = VAN_POOL.items.filter((i) => i.group === group);
    const total = VAN_POOL.items.length, got = VAN_POOL.items.filter(has).length;
    body = (
      <div className={`cs-win cs-right ${open ? '' : 'cs-shut'}`}>{!open && <ShutLock />}<div className="cs-body">
        <div className="cs-row"><h2>{tx('Collection', 'Koleksi')}</h2><span className="cs-num cs-mu">{got} / {total}</span><span className="cs-sp" /><span className="cs-mu cs-sm">{tx('Swap tokens for anything you haven\'t found yet', 'Tukar token dengan yang belum kamu temukan')}</span></div>
        <div className="cs-row cs-filters">{VAN_POOL.groups.map((g) => { const l = VAN_POOL.items.filter((i) => i.group === g.id); return <Pill key={g.id} on={group === g.id} onClick={() => setGroup(g.id)} count={`${l.filter(has).length} / ${l.length}`}>{itemName(g.name)}</Pill>; })}</div>
        <div className="cs-scr"><div className="cs-grid cs-auto" style={{ ['--cell' as string]: '140px' }}>
          {list.map((it) => {
            const mine = has(it), cost = VAN_SWAP_COST[it.rarity];
            return (
              <div key={it.id} className={`cs-it cs-find cs-r-${it.rarity}`}>
                <div className={`cs-pic ${mine ? '' : 'cs-sil'}`} style={{ ['--pic' as string]: '112px' }}><FindPic it={it} w={130} h={100} /></div>
                <div className="cs-row" style={{ padding: '8px 9px 0', gap: 6 }}><span className="cs-rar">{term(it.rarity)}</span><span className="cs-sp" /><span className="cs-mu" style={{ fontSize: 11 }}>{span(it.rarity)}</span></div>
                <div className="cs-nm" style={{ fontSize: 13.5 }}>{itemName(it.name)}</div>
                <div className="cs-ft" style={{ minHeight: 40 }}>
                  {mine && it.group !== 'pet' ? <span className="cs-gain cs-row cs-sm" style={{ gap: 4 }}><Icon name="check" size={13} />{tx('Found', 'Ketemu')}</span>
                    : <Pill onClick={() => swapForFind(it.id)} disabled={!open || van.tokens < cost} label={tx(`Swap ${cost} tokens for ${itemName(it.name)}`, `Tukar ${cost} token dengan ${itemName(it.name)}`)}><Icon name="star" size={14} />{cost.toLocaleString('en-US')}</Pill>}
                  {it.group === 'pet' && <><span className="cs-sp" /><Pill onClick={() => { setPetId(it.id); setTab('Pets'); }}>{tx('Skins', 'Skin')}</Pill></>}
                </div>
              </div>
            );
          })}
        </div></div>
      </div></div>
    );
  } else if (tab === 'Pets') {
    const it = PETS.find((p) => p.id === petId)!;
    const sp = it.species!;
    const found = owned.petSkins[sp] ?? [];
    const mine = owned.pets.find((p) => p.species === sp);
    const boxes = boxesFor(it.rarity);
    const best = boxes.reduce((a, b) => (b.odds[it.rarity] > a.odds[it.rarity] ? b : a), boxes[0]);
    const perPet = best ? (best.odds[it.rarity] / 100) * (VAN_POOL.groups.find((g) => g.id === 'pet')!.chance) / PETS.filter((p) => p.rarity === it.rarity).length : 0;
    const shown = mine ?? { species: sp, coat: it.skins![0].id, accessories: [] };
    body = (
      <>
        <div className="cs-win cs-left">
          <div className="cs-stage cs-fixed cs-vanbg"><div className="cs-showcase"><PetPic species={sp} coat={shown.coat} shiny={shown.shiny} accessories={shown.accessories} className="cs-petbig" /></div></div>
          <div className="cs-body">
            <div className="cs-row"><h2>{itemName(it.name)}</h2><span className="cs-sp" /><span className={`cs-rar cs-r-${it.rarity}`}>{term(it.rarity)}</span></div>
            <div className="cs-fact cs-flat"><small>{tx('Found in', 'Ada di')}</small>{boxes.map((b) => itemName(b.name)).join(', ')}</div>
            <div className="cs-row">
              {best && <div className="cs-fact"><small>{tx('Best chance', 'Peluang terbaik')}, {itemName(best.name)}</small><b>1 {tx('in', 'dari')} {Math.round(1 / perPet).toLocaleString('en-US')}</b></div>}
              <div className="cs-fact" style={{ flex: 0.6 }}><small>Shiny</small><b>1 {tx('in', 'dari')} {shinyOneIn(it.rarity)}</b></div>
            </div>
            {mine ? (
              <>
                <div className="cs-row cs-sm"><span>{tx('Accessories', 'Aksesori')}</span><span className="cs-sp" /><span className="cs-mu">{tx(`Up to ${PET_ACCESSORIES_MAX} on your ${itemName(it.name).toLowerCase()}`, `Maksimal ${PET_ACCESSORIES_MAX} untuk ${itemName(it.name).toLowerCase()}mu`)}</span></div>
                <div className="cs-row cs-wrap cs-accs">
                  {owned.petAccessories.length ? owned.petAccessories.map((a) => {
                    const acc = VAN_POOL.items.find((x) => x.accessory === a);
                    const on = mine.accessories.some((x) => x.id === a);
                    return <button key={a} type="button" className={`cs-mini cs-r-${acc?.rarity ?? 'Common'} ${on ? 'cs-on' : ''}`} aria-pressed={on} title={itemName(acc?.name ?? a)} aria-label={itemName(acc?.name ?? a)} onClick={() => togglePetAccessory(sp, a)} disabled={!on && mine.accessories.length >= PET_ACCESSORIES_MAX}><ShopPic path={acc?.picture} w={40} h={36} /></button>;
                  }) : <span className="cs-mu cs-sm">{tx('Pet accessories come from the boxes too.', 'Aksesori peliharaan juga dari kotak.')}</span>}
                </div>
              </>
            ) : <div className="cs-mu cs-sm">{found.length ? tx('Find this pet again to unlock another skin.', 'Temukan peliharaan ini lagi untuk membuka skin lain.') : tx('Not found yet. Look in the boxes above.', 'Belum ketemu. Cari di kotak-kotak di atas.')}</div>}
            <div className="cs-row cs-actions">{best && <Gel onClick={() => { setBoxId(best.id); setTab('Boxes'); }}>{tx(`See the ${best.name}`, `Lihat ${itemName(best.name)}`)}</Gel>}</div>
          </div>
        </div>
        <div className="cs-win cs-right"><div className="cs-body">
          <div className="cs-pettabs">{PETS.map((p) => <button key={p.id} type="button" className={`cs-it cs-tab cs-ptab cs-r-${p.rarity} ${p.id === petId ? 'cs-sel' : ''}`} aria-pressed={p.id === petId} onClick={() => setPetId(p.id)}><span className="cs-tp"><ShopPic path={p.skins![0].picture} w={56} h={44} /></span><span>{itemName(p.name)}</span></button>)}</div>
          <div className="cs-scr">
            <div className="cs-sec"><h3>{tx('Skins', 'Skin')}</h3><span className="cs-mu cs-sm">{it.skins!.filter((k) => found.includes(k.id)).length} {tx('of', 'dari')} {it.skins!.length} {tx('found', 'ketemu')}{mine ? tx(' · tap one to put it on', ' · ketuk untuk memakaikannya') : ''}</span></div>
            <div className="cs-grid cs-auto" style={{ ['--cell' as string]: '120px' }}>{it.skins!.map((k) => <SkinCard key={k.id} name={skinName(k.name)} picture={k.picture} rarity={it.rarity} got={found.includes(k.id)} wearing={!!mine && !mine.shiny && mine.coat === k.id} onWear={mine && found.includes(k.id) ? () => wearPetSkin(sp, k.id) : undefined} />)}</div>
            <div className="cs-sec"><h3>{tx('Shinies', 'Shiny')}</h3><span className="cs-mu cs-sm">1 {tx('in', 'dari')} {shinyOneIn(it.rarity)} {tx('of this pet', 'peliharaan ini')}</span></div>
            <div className="cs-grid cs-auto" style={{ ['--cell' as string]: '150px' }}>{(it.shinies ?? []).map((k) => <SkinCard key={k.id} name={skinName(k.name)} picture={k.picture} rarity="Legendary" got={found.includes(`*${k.id}`)} wearing={mine?.shiny === k.id} onWear={mine && found.includes(`*${k.id}`) ? () => wearPetSkin(sp, `*${k.id}`) : undefined} />)}</div>
          </div>
        </div></div>
      </>
    );
  } else {
    const t = boxOf(boxId);
    const counter = van.counters[boxId] ?? { sinceEpic: 0, sinceLegendary: 0 };
    const meters = [
      ...(t.odds.Epic > 0 && t.odds.Epic < 50 ? [[tx('Epic or better', 'Epic ke atas'), counter.sinceEpic, VAN_GUARANTEE.epicWithin, 'cs-m-epic'] as const] : []),
      ...(t.odds.Legendary > 0 ? [[term('Legendary'), counter.sinceLegendary, VAN_GUARANTEE.legendaryWithin, 'cs-m-leg'] as const] : []),
    ];
    const kept = van.boxes[boxId] ?? 0;
    const waiting = keptBoxes(state).reduce((n, id) => n + (van.boxes[id] ?? 0), 0);
    const canSwap = van.tokens >= Math.min(...Object.values(VAN_SWAP_COST));
    const twin = waiting || canSwap ? TWINS.yang : TWINS.yin;
    const says = waiting ? TWIN_SAYS.open(waiting) : canSwap ? TWIN_SAYS.swap(van.tokens) : van.collection.length ? TWIN_SAYS.again : TWIN_SAYS.first;
    const slot = Math.min(3, Math.max(0, state.day.slotIndex));
    const last = [...van.collection].reverse().slice(opening?.phase === 'shake' ? 1 : 0).slice(0, 5);
    body = (
      <>
        <div data-tut="store.look" className={`cs-win cs-left ${open ? '' : 'cs-shut'}`}>
          <ShopStage src={backdrop(slot)} spec={SHOP_STAGES.van} actor={{ look: state.look, wardrobe: kitWardrobe(state.wardrobe.equipped), label: tx('You at the van', 'Kamu di depan van') }}>
          </ShopStage>
          {open && (
            <div className="cs-twins" key={says}>
              <span className="cs-twins__face"><PetPic species="cat" coat={twin.coat} /></span>
              <p><b>{twin.name}</b>{says}</p>
            </div>
          )}
          <div className="cs-body" style={{ gap: 8 }}>
            <div className="cs-row"><h2>{itemName(t.name)}</h2><span className="cs-sp" /><span className="cs-num" style={{ fontSize: 18 }}>{money(t.price)}</span></div>
            {kept > 0 && (
              <div className="cs-row cs-kept">
                <span className="cs-sm"><b>{kept}</b> {tx('in storage', 'di gudang')}</span><span className="cs-sp" />
                <Gel onClick={() => openNow(boxId)}>{tx('Open now', 'Buka sekarang')}</Gel>
              </div>
            )}
            <small className="cs-mu">{tx('Chance for what is inside', 'Peluang isinya')}</small>
            <div className="cs-row cs-odds" style={{ gap: 6 }}>{RARITIES.filter((r) => t.odds[r] > 0).map((r) => <div key={r} className={`cs-odd cs-r-${r}`}><span>{term(r)}</span><b>{t.odds[r]}%</b></div>)}</div>
            {meters.map(([n, a, m, cls]) => (
              <div key={n}>
                <div className="cs-row cs-sm" style={{ marginBottom: 3 }}><span>{tx(`${n} guaranteed by box ${m}`, `${n} dijamin, paling lambat kotak ke-${m}`)}</span><span className="cs-sp" /><span className="cs-num">{a} / {m}</span></div>
                <div className="cs-mtr"><i className={cls} style={{ width: `${(a / m) * 100}%` }} /></div>
              </div>
            ))}
            {last.length > 0 && (
              <div className="cs-row" style={{ gap: 7 }}><span style={{ width: 44, fontSize: 12.5, lineHeight: 1.15 }}>{tx('Last finds', 'Terakhir')}</span>
                {last.map((c, i) => { const it = VAN_POOL.items.find((x) => x.id === c.id); return <span key={i} className={`cs-mini cs-r-${c.rarity}`} title={itemName(c.name)}>{it && <FindPic it={it} w={60} h={36} />}</span>; })}
              </div>
            )}
            {open ? (
              <div className="cs-row cs-actions">
                <Gel onClick={() => buyBox(boxId)} disabled={t.price > state.player.money} price={t.price}>{tx('Buy', 'Beli')} {itemName(t.name)}</Gel>
              </div>
            ) : (
              <div className="cs-row cs-actions"><div className="cs-closedbar"><Icon name="night" size={20} />{tx('Closed · opens at night', 'Tutup · buka malam')}</div></div>
            )}
          </div>
        </div>
        <div data-tut="store.items" className={`cs-win cs-right ${open ? '' : 'cs-shut'}`}>{!open && <ShutLock />}<div className="cs-body cs-scr" style={{ gap: 9 }}>
          <ol className="cs-steps" data-tut="store.steps" aria-label={tx('How boxes work', 'Cara kerja kotak')}>
            {BOX_STEPS.map((s, i) => <li key={s.icon} style={{ ['--n' as string]: i }}><Icon name={s.icon} size={28} /><b>{i + 1}. {s.name}</b><span>{s.text}</span></li>)}
          </ol>
          <div className="cs-grid cs-auto" style={{ ['--cell' as string]: '150px', gap: 9 }}>
            {VAN_POOL.boxes.map((b) => (
              <button key={b.id} type="button" className={`cs-it cs-vbox ${b.id === boxId ? 'cs-sel' : ''}`} aria-pressed={b.id === boxId} onClick={() => setBoxId(b.id)}>
                <div className="cs-pic cs-dark" style={{ ['--pic' as string]: '120px' }}><ShopPic path={b.picture} w={170} h={110} size={[36, 28]} cap={6} />{(van.boxes[b.id] ?? 0) > 0 && <span className="cs-corner"><Glass>{van.boxes[b.id]} {tx('yours', 'punyamu')}</Glass></span>}</div>
                <div className="cs-row cs-vname" style={{ padding: '7px 10px 0', gap: 4 }}><span title={itemName(b.name)}>{itemName(b.name)}</span><span className="cs-num">{formatMoney(b.price)}</span></div>
                <div className="cs-row cs-vtags" style={{ padding: '5px 10px 9px', gap: 4 }}>{RARITIES.filter((r) => b.odds[r] > 0).map((r) => <span key={r} className={`cs-rar cs-r-${r}`} style={{ fontSize: 10.5, padding: '3px 7px' }}>{term(r)}</span>)}</div>
              </button>
            ))}
            <div className="cs-it cs-vkey">
              <div className="cs-showcase-sm"><PetPic species="cat" coat="tabby" shiny="aurora" /></div>
              <h3>{tx('Shiny pets', 'Peliharaan shiny')}</h3>
              <div style={{ fontSize: 13, lineHeight: 1.35 }}>{tx('1 pet in 50 is shiny. For Legendary pets, 1 in 100.', '1 dari 50 peliharaan itu shiny. Yang Legendary, 1 dari 100.')}</div>
            </div>
          </div>
          {/* ADR-119: the twins' own story, once it has started. */}
          {storiesWith(state, '').map((s) => <p key={s.id} className="cs-sm" style={{ margin: 0 }}><b>{s.title} {s.done}/{s.parts}</b> · {s.line}</p>)}
          <div className="cs-grid cs-vfind">
            {VAN_POOL.groups.map((g) => {
              const l = VAN_POOL.items.filter((i) => i.group === g.id);
              const top = [...RARITIES].reverse().find((r) => t.odds[r] > 0)!;
              const sample = l.find((i) => i.rarity === top) ?? l[0];
              return (
                <button key={g.id} type="button" className={`cs-it cs-find cs-r-${top}`} onClick={() => { setGroup(g.id); setTab('Collection'); }}>
                  <div className="cs-pic"><FindPic it={sample} w={70} h={58} /></div>
                  <span><span style={{ fontSize: 14 }}>{itemName(g.name)}</span><b className="cs-num">{Math.round(g.chance * 100)}%</b><span className="cs-mu cs-sm">{l.filter(has).length} {tx('of', 'dari')} {l.length} {tx('found', 'ketemu')}</span></span>
                </button>
              );
            })}
          </div>
        </div></div>
      </>
    );
  }

  return (
    <>
      {header}
      <div className="cs-main">{body}</div>
      {opening && <Reveal box={opening.box} phase={opening.phase} onClose={closeReveal} onAgain={() => openNow(opening.box)} canAgain={(van.boxes[opening.box] ?? 0) > 0} />}
    </>
  );
}

/** Laid over a whole window while the van is shut: the window greys out and one lock sits in its middle.
 *  It lets clicks and scrolling through, so the player can still look around (buying stays off). */
function ShutLock() {
  return (
    <div className="cs-shutlock" role="status" aria-label={tx('Closed until night', 'Tutup sampai malam')}>
      <span className="cs-shutlock__badge"><Icon name="lock" size={34} /><b>{tx('Opens at night', 'Buka malam')}</b></span>
    </div>
  );
}

/** A repeat's tokens drop into the pile, and the bar shows how far the next swap is. */
function TokenCount({ from, to }: { from: number; to: number }) {
  const next = Object.values(VAN_SWAP_COST).sort((a, b) => a - b).find((c) => c > from) ?? Math.max(...Object.values(VAN_SWAP_COST));
  const [n, setN] = useState(from);
  const calm = useUiSettings().motion === 'off';
  useEffect(() => {
    if (calm || n >= to) { if (n !== to) setN(to); return; }
    const t = window.setTimeout(() => setN(n + Math.max(1, Math.ceil((to - n) / 8))), 60);
    return () => window.clearTimeout(t);
  }, [n, to, calm]);
  const shown = Math.min(n, to);
  return (
    <div className="cs-tokens">
      <div className="cs-row"><Icon name="star" size={22} /><b className="cs-num">{shown.toLocaleString('en-US')} / {next.toLocaleString('en-US')}</b><span className="cs-sm">{shown >= next ? tx('You can swap for an item now', 'Sudah bisa ditukar barang') : tx('tokens until your next swap', 'token sampai bisa ditukar')}</span></div>
      <div className="cs-mtr"><i className="cs-m-epic" style={{ width: `${Math.min(100, (shown / next) * 100)}%` }} /></div>
    </div>
  );
}

/** A find's picture (a pet in its first skin). */
function FindPic({ it, w, h }: { it: VanPoolItem; w: number; h: number }) {
  return <ShopPic path={it.group === 'pet' ? it.skins![0].picture : it.picture} w={w} h={h} />;
}

function SkinCard({ name, picture, rarity, got, wearing, onWear }: { name: string; picture: string; rarity: VanRarity; got: boolean; wearing: boolean; onWear?: () => void }) {
  return (
    <button type="button" className={`cs-it cs-find cs-r-${rarity} ${wearing ? 'cs-sel' : ''}`} onClick={onWear} disabled={!onWear} aria-pressed={wearing}>
      <div className={`cs-pic ${got ? '' : 'cs-sil'}`} style={{ ['--pic' as string]: '96px' }}><ShopPic path={picture} w={110} h={88} /></div>
      <div className="cs-nm">{name}</div>
      <div className="cs-ft">{wearing ? <span className="cs-gain cs-row cs-sm"><Icon name="check" size={12} />{tx('Wearing', 'Dipakai')}</span> : got ? <span className="cs-gain cs-row cs-sm"><Icon name="check" size={12} />{tx('Yours', 'Milikmu')}</span> : <span className="cs-mu cs-sm">{tx('Not found', 'Belum ketemu')}</span>}</div>
    </button>
  );
}

/** The box shakes, then the find: its picture in rays of its rarity, what it is and where it went. */
function Reveal({ box, phase, onClose, onAgain, canAgain }: { box: string; phase: 'shake' | 'open'; onClose: () => void; onAgain: () => void; canAgain: boolean }) {
  const state = useGameState();
  const t = boxOf(box);
  const f = state.van.lastPull;
  if (phase === 'shake' || !f) {
    // The light through the lid takes the colour of what is inside before the box opens (ADR-104).
    return <div className="cs-veil" role="status"><div className={`cs-shake cs-r-${f?.rarity ?? 'Common'}`}><i className="cs-glow" /><ShopPic path={t.picture} w={300} h={240} size={[36, 28]} cap={8} /></div><p className="cs-opening">{tx(`Opening the ${t.name}`, `Membuka ${itemName(t.name)}`)}</p></div>;
  }
  const it = f.id ? VAN_POOL.items.find((x) => x.id === f.id) : undefined;
  const pet = f.pet;
  const where = f.duplicate ? tx(`You already have this one, so you get ${f.tokens} tokens`, `Yang ini sudah punya, jadi kamu dapat ${f.tokens} token`)
    : pet ? (f.newSkin ? tx('New skin! Put it on in the Pets tab', 'Skin baru! Pakaikan di tab Peliharaan') : tx('New pet! It lives with you now', 'Peliharaan baru! Sekarang tinggal bersamamu'))
      : it?.group === 'acc' ? tx('New! Put it on a pet in the Pets tab', 'Baru! Pakaikan ke peliharaan di tab Peliharaan')
        : it?.group === 'furn' ? tx('New! It\'s in your storage', 'Baru! Ada di gudangmu') : tx('New! It\'s in your wardrobe', 'Baru! Ada di lemarimu');
  const skin = pet ? (pet.shiny ? it?.shinies?.find((s) => s.id === pet.shiny)?.name : it?.skins?.find((s) => s.id === pet.coat)?.name) : undefined;
  return (
    <div className="cs-veil">
      <div className={`cs-reveal cs-r-${f.rarity} ${pet?.shiny ? 'cs-shiny' : ''}`} role="dialog" aria-modal="true" aria-label={tx('Your find', 'Temuanmu')}>
        <div className="cs-rays" />
        <div className="cs-rp">{pet ? <PetPic species={pet.species} coat={pet.coat} shiny={pet.shiny} className="cs-petbig" /> : it && <FindPic it={it} w={260} h={220} />}</div>
        <div className="cs-row" style={{ justifyContent: 'center' }}><span className="cs-rar" style={{ fontSize: 14, padding: '6px 14px' }}>{term(f.rarity)}</span>{pet?.shiny && <span className="cs-rar cs-shin">Shiny</span>}</div>
        <h2 style={{ fontSize: 22 }}>{itemName(f.name)}</h2>
        {skin && <div>{tx(`${skinName(skin)} skin`, `Skin ${skinName(skin)}`)}</div>}
        <div className={f.duplicate ? 'cs-mu' : 'cs-gain'}>{where}</div>
        {f.duplicate && <TokenCount from={state.van.tokens - (f.tokens ?? 0)} to={state.van.tokens} />}
        <div className="cs-row" style={{ justifyContent: 'center', marginTop: 8 }}>
          <Pill big onClick={onClose}>{tx('Done', 'Selesai')}</Pill>
          {canAgain && <Gel onClick={onAgain}>{tx('Open another', 'Buka lagi')}</Gel>}
        </div>
      </div>
    </div>
  );
}
