// ─────────────────────────────────────────────────────────────
// YIN AND YANG VAN (SD 6.8–6.15; v0.8 shops package, ADR-064). Run
// by twin cats. Four tabs:
//   Boxes          the van with the twins on the left and the chosen
//                  box: its odds (always visible), the guarantees
//                  counted for this box, the last finds; Open now, or
//                  Buy and keep (to open later or film as Unboxing
//                  content: lead, Dec 19, "a button for both"). On the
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

import { useEffect, useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { useUiSettings } from '../../app/uiSettings';
import { PetPic } from '../../character/PetPic';
import { Icon } from '../../components/Icon';
import { kitWardrobe } from '../../data/character';
import { TWINS, VAN_SPECIALS } from '../../data/van';
import { VAN_POOL, type VanGroup, type VanPoolItem, type VanRarity } from '../../data/vanPool.js';
import { SHOP_PICTURES } from '../../data/shopPictures.js';
import { buyAndOpenBox, buyBox, buyVanSpecial, clearLastPull, filmBox, openBox, PET_ACCESSORIES_MAX, swapForFind, togglePetAccessory, vanOpen, wearPetSkin } from '../../game/shopping';
import { VAN_GUARANTEE, VAN_SWAP_COST, shinyOneIn } from '../../game/vanRules.js';
import { formatMoney } from '../../utils/format';
import { SHOP_STAGES } from '../../data/shopStages';
import { Gel, Glass, Pill, Seg, ShopHeader, ShopPic, ShopStage, money } from './shopKit';

type Tab = 'Boxes' | 'Van Specials' | 'Collection' | 'Pets';
const RARITIES: VanRarity[] = ['Common', 'Rare', 'Epic', 'Legendary'];
/** Preview 17: the van at the day slot's time: shut with the twins asleep on the roof, open with the seller at night. */
const BACKDROP = ['morning', 'afternoon', 'evening', 'night'].map((t) => `${import.meta.env.BASE_URL}shops/scenes/van-${t}.png`);
const boxOf = (id: string) => VAN_POOL.boxes.find((b) => b.id === id)!;
const boxesFor = (r: VanRarity) => VAN_POOL.boxes.filter((b) => b.odds[r] > 0);
const span = (r: VanRarity) => { const l = boxesFor(r); return l.length ? `Box ${l[0].index}${l.length > 1 ? ` to ${l[l.length - 1].index}` : ''}` : ''; };
const PETS = VAN_POOL.items.filter((i) => i.group === 'pet');

export function VanStore({ onBack }: { onBack: () => void }) {
  const state = useGameState();
  const { van, owned } = state;
  const [tab, setTab] = useState<Tab>('Boxes');
  const [boxId, setBoxId] = useState('trunk');
  const [group, setGroup] = useState<VanGroup>('furn');
  const [petId, setPetId] = useState(PETS[0].id);
  const [opening, setOpening] = useState<{ box: string; phase: 'shake' | 'open' } | null>(null);
  const calm = useUiSettings().motion === 'off';
  const open = vanOpen(state);

  const has = (it: VanPoolItem) => (it.group === 'pet' ? owned.pets.some((p) => p.species === it.species) || !!owned.petSkins[it.species!]?.length : it.group === 'acc' ? owned.petAccessories.includes(it.accessory!) : van.collection.some((c) => c.id === it.id));

  /** Open: buy now, or take one from the unopened. The box shakes first, then the find shows. */
  const openNow = (id: string, fromKept = false) => {
    if (opening?.phase === 'shake') return;
    if (fromKept) openBox(id); else buyAndOpenBox(id);
    setOpening({ box: id, phase: 'shake' });
  };
  useEffect(() => {
    if (opening?.phase !== 'shake') return;
    const t = window.setTimeout(() => setOpening((o) => (o ? { ...o, phase: 'open' } : o)), calm ? 150 : 1100);
    return () => window.clearTimeout(t);
  }, [opening, calm]);
  const closeReveal = () => { setOpening(null); clearLastPull(); };

  const header = (
    <ShopHeader title="Yin and Yang Van" onBack={onBack}>
      <Seg label="Van" value={tab} onChange={setTab} options={(['Boxes', 'Van Specials', 'Collection', 'Pets'] as Tab[]).map((t) => [t, t])} />
      {!open && <span className="cs-shutchip"><Icon name="night" size={16} />Closed</span>}
      <span className="cs-lcd cs-sm" aria-label="Tokens"><Icon name="star" size={20} />{van.tokens.toLocaleString('en-US')} tokens</span>
    </ShopHeader>
  );

  let body;
  if (tab === 'Van Specials') {
    const week = Math.floor((state.player.day - 1) / 7);
    const now = [0, 1, 2].map((i) => VAN_SPECIALS[(week * 3 + i) % VAN_SPECIALS.length].id);
    body = (
      <div className={`cs-win cs-right ${open ? '' : 'cs-shut'}`}><div className="cs-body">
        {!open && <ClosedBanner />}
        <div className="cs-row"><h2>Van Specials</h2><span className="cs-mu">Three on sale each week, at a fixed price</span></div>
        <div className="cs-scr"><div className="cs-grid cs-auto" style={{ ['--cell' as string]: '230px' }}>
          {VAN_SPECIALS.map((s) => {
            const on = now.includes(s.id), got = state.wardrobe.owned.includes(s.id) || owned.storage.includes(s.id) || Object.values(owned.placed).includes(s.id);
            return (
              <div key={s.id} className="cs-it">
                <div className="cs-pic cs-dark" style={{ ['--pic' as string]: '150px' }}>
                  <ShopPic path={(SHOP_PICTURES.specials as Record<string, string>)[s.id]} w={220} h={140} size={[36, 28]} cap={6} />
                  <div className="cs-corner"><Glass className={on ? 'cs-onsale' : ''}>{on ? 'This week' : 'Another week'}</Glass></div>
                </div>
                <div className="cs-nm" style={{ fontSize: 15 }}>{s.name}</div>
                <div className="cs-nm cs-mu" style={{ fontSize: 13 }}>{s.what}</div>
                <div className="cs-nm cs-catch">{s.catch}</div>
                <div className="cs-ft" style={{ paddingTop: 8 }}>
                  <span className="cs-num" style={{ fontSize: 15 }}>{money(s.price)}</span><span className="cs-sp" />
                  {got ? <span className="cs-gain cs-row"><Icon name="check" size={14} />Yours</span> : <Pill big onClick={() => buyVanSpecial(s.id)} disabled={!open || !on || s.price > state.player.money}>Buy</Pill>}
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
      <div className={`cs-win cs-right ${open ? '' : 'cs-shut'}`}><div className="cs-body">
        {!open && <ClosedBanner />}
        <div className="cs-row"><h2>Collection</h2><span className="cs-num cs-mu">{got} / {total}</span><span className="cs-sp" /><span className="cs-mu cs-sm">Swap tokens for anything you haven't found yet</span></div>
        <div className="cs-row cs-filters">{VAN_POOL.groups.map((g) => { const l = VAN_POOL.items.filter((i) => i.group === g.id); return <Pill key={g.id} on={group === g.id} onClick={() => setGroup(g.id)} count={`${l.filter(has).length} / ${l.length}`}>{g.name}</Pill>; })}</div>
        <div className="cs-scr"><div className="cs-grid cs-auto" style={{ ['--cell' as string]: '140px' }}>
          {list.map((it) => {
            const mine = has(it), cost = VAN_SWAP_COST[it.rarity];
            return (
              <div key={it.id} className={`cs-it cs-find cs-r-${it.rarity}`}>
                <div className={`cs-pic ${mine ? '' : 'cs-sil'}`} style={{ ['--pic' as string]: '112px' }}><FindPic it={it} w={130} h={100} /></div>
                <div className="cs-row" style={{ padding: '8px 9px 0', gap: 6 }}><span className="cs-rar">{it.rarity}</span><span className="cs-sp" /><span className="cs-mu" style={{ fontSize: 11 }}>{span(it.rarity)}</span></div>
                <div className="cs-nm" style={{ fontSize: 13.5 }}>{it.name}</div>
                <div className="cs-ft" style={{ minHeight: 40 }}>
                  {mine && it.group !== 'pet' ? <span className="cs-gain cs-row cs-sm" style={{ gap: 4 }}><Icon name="check" size={13} />Found</span>
                    : <Pill onClick={() => swapForFind(it.id)} disabled={!open || van.tokens < cost} label={`Swap ${cost} tokens for ${it.name}`}><Icon name="star" size={14} />{cost.toLocaleString('en-US')}</Pill>}
                  {it.group === 'pet' && <><span className="cs-sp" /><Pill onClick={() => { setPetId(it.id); setTab('Pets'); }}>Skins</Pill></>}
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
            <div className="cs-row"><h2>{it.name}</h2><span className="cs-sp" /><span className={`cs-rar cs-r-${it.rarity}`}>{it.rarity}</span></div>
            <div className="cs-fact cs-flat"><small>Found in</small>{boxes.map((b) => b.name).join(', ')}</div>
            <div className="cs-row">
              {best && <div className="cs-fact"><small>Best chance, {best.name}</small><b>1 in {Math.round(1 / perPet).toLocaleString('en-US')}</b></div>}
              <div className="cs-fact" style={{ flex: 0.6 }}><small>Shiny</small><b>1 in {shinyOneIn(it.rarity)}</b></div>
            </div>
            {mine ? (
              <>
                <div className="cs-row cs-sm"><span>Accessories</span><span className="cs-sp" /><span className="cs-mu">Up to {PET_ACCESSORIES_MAX} on your {it.name.toLowerCase()}</span></div>
                <div className="cs-row cs-wrap cs-accs">
                  {owned.petAccessories.length ? owned.petAccessories.map((a) => {
                    const acc = VAN_POOL.items.find((x) => x.accessory === a);
                    const on = mine.accessories.some((x) => x.id === a);
                    return <button key={a} type="button" className={`cs-mini cs-r-${acc?.rarity ?? 'Common'} ${on ? 'cs-on' : ''}`} aria-pressed={on} title={acc?.name ?? a} aria-label={acc?.name ?? a} onClick={() => togglePetAccessory(sp, a)} disabled={!on && mine.accessories.length >= PET_ACCESSORIES_MAX}><ShopPic path={acc?.picture} w={40} h={36} /></button>;
                  }) : <span className="cs-mu cs-sm">Pet accessories come from the boxes too.</span>}
                </div>
              </>
            ) : <div className="cs-mu cs-sm">{found.length ? 'Find this pet again and you unlock another of its skins.' : 'Not found yet. It comes from the boxes listed above.'}</div>}
            <div className="cs-row cs-actions">{best && <Gel onClick={() => { setBoxId(best.id); setTab('Boxes'); }}>See the {best.name}</Gel>}</div>
          </div>
        </div>
        <div className="cs-win cs-right"><div className="cs-body">
          <div className="cs-pettabs">{PETS.map((p) => <button key={p.id} type="button" className={`cs-it cs-tab cs-ptab cs-r-${p.rarity} ${p.id === petId ? 'cs-sel' : ''}`} aria-pressed={p.id === petId} onClick={() => setPetId(p.id)}><span className="cs-tp"><ShopPic path={p.skins![0].picture} w={56} h={44} /></span><span>{p.name}</span></button>)}</div>
          <div className="cs-scr">
            <div className="cs-sec"><h3>Skins</h3><span className="cs-mu cs-sm">{it.skins!.filter((k) => found.includes(k.id)).length} of {it.skins!.length} found{mine ? ' · click one to wear it' : ''}</span></div>
            <div className="cs-grid cs-auto" style={{ ['--cell' as string]: '120px' }}>{it.skins!.map((k) => <SkinCard key={k.id} name={k.name} picture={k.picture} rarity={it.rarity} got={found.includes(k.id)} wearing={!!mine && !mine.shiny && mine.coat === k.id} onWear={mine && found.includes(k.id) ? () => wearPetSkin(sp, k.id) : undefined} />)}</div>
            <div className="cs-sec"><h3>Shinies</h3><span className="cs-mu cs-sm">1 in {shinyOneIn(it.rarity)} of this pet</span></div>
            <div className="cs-grid cs-auto" style={{ ['--cell' as string]: '150px' }}>{(it.shinies ?? []).map((k) => <SkinCard key={k.id} name={k.name} picture={k.picture} rarity="Legendary" got={found.includes(`*${k.id}`)} wearing={mine?.shiny === k.id} onWear={mine && found.includes(`*${k.id}`) ? () => wearPetSkin(sp, `*${k.id}`) : undefined} />)}</div>
          </div>
        </div></div>
      </>
    );
  } else {
    const t = boxOf(boxId);
    const counter = van.counters[boxId] ?? { sinceEpic: 0, sinceLegendary: 0 };
    const meters = [
      ...(t.odds.Epic > 0 && t.odds.Epic < 50 ? [['Epic or better', counter.sinceEpic, VAN_GUARANTEE.epicWithin, 'cs-m-epic'] as const] : []),
      ...(t.odds.Legendary > 0 ? [['Legendary', counter.sinceLegendary, VAN_GUARANTEE.legendaryWithin, 'cs-m-leg'] as const] : []),
    ];
    const kept = van.boxes[boxId] ?? 0;
    const line = van.tokens % 2 ? TWINS.yang : TWINS.yin;
    const slot = Math.min(3, Math.max(0, state.day.slotIndex));
    const last = [...van.collection].reverse().slice(0, 5);
    body = (
      <>
        <div className={`cs-win cs-left ${open ? '' : 'cs-shut'}`}>
          <ShopStage src={BACKDROP[slot]} spec={SHOP_STAGES.van} actor={{ look: state.look, wardrobe: kitWardrobe(state.wardrobe.equipped), label: 'You at the van' }}>
            {open
              ? <div className="cs-say cs-twins"><span className={`cs-who ${line === TWINS.yin ? 'cs-yin' : 'cs-yang'}`}>{line.name}</span><p>{line.line}</p></div>
              : <div className="cs-say cs-twins cs-asleep"><span className="cs-who">Shut</span><p>The twins are asleep on the roof. The van opens at night.</p></div>}
          </ShopStage>
          <div className="cs-body" style={{ gap: 8 }}>
            <div className="cs-row"><h2>{t.name}</h2><span className="cs-sp" /><span className="cs-num" style={{ fontSize: 18 }}>{money(t.price)}</span></div>
            <div className="cs-row" style={{ gap: 6 }}>{RARITIES.filter((r) => t.odds[r] > 0).map((r) => <div key={r} className={`cs-odd cs-r-${r}`}><span>{r}</span><b>{t.odds[r]}%</b></div>)}</div>
            {meters.map(([n, a, m, cls]) => (
              <div key={n}>
                <div className="cs-row cs-sm" style={{ marginBottom: 3 }}><span>{n} guaranteed by box {m}</span><span className="cs-sp" /><span className="cs-num">{a} / {m}</span></div>
                <div className="cs-mtr"><i className={cls} style={{ width: `${(a / m) * 100}%` }} /></div>
              </div>
            ))}
            {last.length > 0 && (
              <div className="cs-row" style={{ gap: 7 }}><span style={{ width: 44, fontSize: 12.5, lineHeight: 1.15 }}>Last finds</span>
                {last.map((c, i) => { const it = VAN_POOL.items.find((x) => x.id === c.id); return <span key={i} className={`cs-mini cs-r-${c.rarity}`} title={c.name}>{it && <FindPic it={it} w={60} h={36} />}</span>; })}
              </div>
            )}
            <div className="cs-sm cs-mu">A pet you already have unlocks a new skin. Anything else you already have becomes tokens.</div>
            {kept > 0 && (
              <div className="cs-row cs-kept">
                <span className="cs-sm"><b>{kept}</b> unopened</span><span className="cs-sp" />
                <Pill onClick={() => openNow(boxId, true)}>Open one</Pill>
                <Pill onClick={() => filmBox(boxId)} disabled={!!van.toFilm}>{van.toFilm ? 'One is set to film' : 'Save to film'}</Pill>
              </div>
            )}
            {open ? (
              <div className="cs-row cs-actions">
                <Pill big onClick={() => buyBox(boxId)} disabled={t.price > state.player.money}>Buy and keep</Pill>
                <Gel onClick={() => openNow(boxId)} disabled={t.price > state.player.money} price={t.price}>Open {t.name}</Gel>
              </div>
            ) : (
              <div className="cs-row cs-actions"><div className="cs-closedbar"><Icon name="night" size={20} />Closed · opens at night</div></div>
            )}
          </div>
        </div>
        <div className={`cs-win cs-right ${open ? '' : 'cs-shut'}`}><div className="cs-body cs-scr" style={{ gap: 9 }}>
          {!open && <ClosedBanner />}
          <div className="cs-grid cs-auto" style={{ ['--cell' as string]: '150px', gap: 9 }}>
            {VAN_POOL.boxes.map((b) => (
              <button key={b.id} type="button" className={`cs-it cs-vbox ${b.id === boxId ? 'cs-sel' : ''}`} aria-pressed={b.id === boxId} onClick={() => setBoxId(b.id)}>
                <div className="cs-pic cs-dark" style={{ ['--pic' as string]: '120px' }}><ShopPic path={b.picture} w={170} h={110} size={[36, 28]} cap={6} />{(van.boxes[b.id] ?? 0) > 0 && <span className="cs-corner"><Glass>{van.boxes[b.id]} kept</Glass></span>}</div>
                <div className="cs-row cs-vname" style={{ padding: '7px 10px 0', gap: 4 }}><span title={b.name}>{b.name}</span><span className="cs-num">{formatMoney(b.price)}</span></div>
                <div className="cs-row cs-vtags" style={{ padding: '5px 10px 9px', gap: 4 }}>{RARITIES.filter((r) => b.odds[r] > 0).map((r) => <span key={r} className={`cs-rar cs-r-${r}`} style={{ fontSize: 10.5, padding: '3px 7px' }}>{r}</span>)}</div>
              </button>
            ))}
            <div className="cs-it cs-vkey">
              <div className="cs-showcase-sm"><PetPic species="cat" coat="tabby" shiny="aurora" /></div>
              <h3>Shiny pets</h3>
              <div style={{ fontSize: 13, lineHeight: 1.35 }}>1 in 50 pets is a shiny. For Legendary pets it is 1 in 100.</div>
            </div>
          </div>
          <div className="cs-grid cs-vfind">
            {VAN_POOL.groups.map((g) => {
              const l = VAN_POOL.items.filter((i) => i.group === g.id);
              const top = [...RARITIES].reverse().find((r) => t.odds[r] > 0)!;
              const sample = l.find((i) => i.rarity === top) ?? l[0];
              return (
                <button key={g.id} type="button" className={`cs-it cs-find cs-r-${top}`} onClick={() => { setGroup(g.id); setTab('Collection'); }}>
                  <div className="cs-pic"><FindPic it={sample} w={70} h={58} /></div>
                  <span><span style={{ fontSize: 14 }}>{g.name}</span><b className="cs-num">{Math.round(g.chance * 100)}%</b><span className="cs-mu cs-sm">{l.filter(has).length} of {l.length} found</span></span>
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
      {opening && <Reveal box={opening.box} phase={opening.phase} onClose={closeReveal} onAgain={() => openNow(opening.box)} canAgain={open && boxOf(opening.box).price <= state.player.money} />}
    </>
  );
}

/** Shown across a window while the van is shut: one big, clear sign instead of small locks. */
function ClosedBanner() {
  return (
    <div className="cs-closed" role="status">
      <Icon name="night" size={28} />
      <span><b>Closed until night</b><small>The twins only sell in the Night slot. You can still look around.</small></span>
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
      <div className="cs-ft">{wearing ? <span className="cs-gain cs-row cs-sm"><Icon name="check" size={12} />Wearing</span> : got ? <span className="cs-gain cs-row cs-sm"><Icon name="check" size={12} />Yours</span> : <span className="cs-mu cs-sm">Not found</span>}</div>
    </button>
  );
}

/** The box shakes, then the find: its picture in rays of its rarity, what it is and where it went. */
function Reveal({ box, phase, onClose, onAgain, canAgain }: { box: string; phase: 'shake' | 'open'; onClose: () => void; onAgain: () => void; canAgain: boolean }) {
  const state = useGameState();
  const t = boxOf(box);
  const f = state.van.lastPull;
  if (phase === 'shake' || !f) {
    return <div className="cs-veil" role="status"><div className="cs-shake"><ShopPic path={t.picture} w={300} h={240} size={[36, 28]} cap={8} /></div><p className="cs-opening">Opening the {t.name}</p></div>;
  }
  const it = f.id ? VAN_POOL.items.find((x) => x.id === f.id) : undefined;
  const pet = f.pet;
  const where = f.duplicate ? `Already yours, so you get ${f.tokens} tokens`
    : pet ? (f.newSkin ? 'New skin unlocked. Dress your pet on the Pets tab' : 'New pet. It lives with you now')
      : it?.group === 'acc' ? 'New find. Put it on a pet on the Pets tab'
        : it?.group === 'furn' ? 'New find. It is in your storage' : 'New find. It is in your wardrobe';
  const skin = pet ? (pet.shiny ? it?.shinies?.find((s) => s.id === pet.shiny)?.name : it?.skins?.find((s) => s.id === pet.coat)?.name) : undefined;
  return (
    <div className="cs-veil">
      <div className={`cs-reveal cs-r-${f.rarity} ${pet?.shiny ? 'cs-shiny' : ''}`} role="dialog" aria-modal="true" aria-label="Your find">
        <div className="cs-rays" />
        <div className="cs-rp">{pet ? <PetPic species={pet.species} coat={pet.coat} shiny={pet.shiny} className="cs-petbig" /> : it && <FindPic it={it} w={260} h={220} />}</div>
        <div className="cs-row" style={{ justifyContent: 'center' }}><span className="cs-rar" style={{ fontSize: 14, padding: '6px 14px' }}>{f.rarity}</span>{pet?.shiny && <span className="cs-rar cs-shin">Shiny</span>}</div>
        <h2 style={{ fontSize: 22 }}>{f.name}</h2>
        {skin && <div>{skin} skin</div>}
        <div className={f.duplicate ? 'cs-mu' : 'cs-gain'}>{where}</div>
        <div className="cs-row" style={{ justifyContent: 'center', marginTop: 8 }}>
          <Pill big onClick={onClose}>Done</Pill>
          <Gel onClick={onAgain} disabled={!canAgain} price={t.price}>Open another</Gel>
        </div>
      </div>
    </div>
  );
}
