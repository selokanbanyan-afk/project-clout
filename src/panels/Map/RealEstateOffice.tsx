// REAL-ESTATE OFFICE (Milestone 5; v0.8 shops package, ADR-064): every
// home on the market on the right, filtered by perk. The left shows the
// chosen one drawn by the scene engine, its slots, home bonus cap, daily
// cost and tax against where you live now, others of its tier, and the
// move: its price minus what yours sells for (half its price). Moving is
// confirmed (askConfirm); furniture that doesn't fit goes to storage.
// Moving down is allowed. Pictures: public/shops/homes.

import { LANGUAGE, tx } from '../../text/language';
import { useMemo, useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { useUiSettings } from '../../app/uiSettings';
import type { RigCharacter } from '../../character/characterAssets';
import { askConfirm } from '../../components/ConfirmDialog';
import { Icon, type IconName } from '../../components/Icon';
import { TAX_RATE_BY_HOME_TIER, homeBonusCap } from '../../config/economyConfig';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { LISTINGS, findHome, homeDrawing, type HomeDef } from '../../data/homes';
import { SHOP_PICTURES } from '../../data/shopPictures.js';
import { moveCost, moveHome, resaleValue } from '../../game/home';
import { lightFor, useSceneApi, type PlaceSpec } from '../../world/scene';
import { SceneView, type ActorSpec } from '../../world/SceneView';
import { formatMoney } from '../../utils/format';
import { Fact, Gel, Glass, Pill, ShopHeader, shopUrl, money, ShopScene, StoreViewButton } from './shopKit';
import { STORE_SCENE } from '../../data/sceneMap';

const homePic = (id: string): string | undefined => (SHOP_PICTURES.homes as Record<string, string>)[id];
const PERK_ICON: Record<string, IconName> = { photo: 'style', video: 'play', quiet: 'sleep' };
const tax = (h: HomeDef) => +(((h.taxRate ?? TAX_RATE_BY_HOME_TIER[h.tier - 1] ?? 0) * 100).toFixed(1));
const perkShort = (h: HomeDef) => (h.perk ? (h.perk.kind === 'quiet' ? `Heat −${h.perk.value}` : `+${Math.round(h.perk.value * 100)}%`) : '');
const counts = (h: HomeDef) => ({
  furniture: h.slots.filter((s) => s.kind === 'furniture' && !s.on).length,
  niche: h.slots.filter((s) => s.kind === 'niche').length,
  signature: h.slots.filter((s) => s.kind === 'signature').length,
  pet: h.petSlots,
});

export function RealEstateOffice({ onBack }: { onBack: () => void }) {
  const state = useGameState();
  const api = useSceneApi();
  const motion = useUiSettings().motion !== 'off';
  const current = findHome(state.owned.homeId);
  const [picked, setPicked] = useState<string>(() => (LISTINGS.find((h) => h.tier === current.tier + 1) ?? current).id);
  const [browsing, setBrowsing] = useState(true);
  const [perk, setPerk] = useState<'all' | 'photo' | 'video' | 'quiet'>('all');
  const h = LISTINGS.find((x) => x.id === picked) ?? current;
  const live = h.id === current.id;
  const back = resaleValue(state);
  const cost = moveCost(state, h.id);
  const s = counts(h), now = counts(current);
  const same = LISTINGS.filter((q) => q.tier === h.tier && q.id !== h.id).slice(0, 3);
  const list = LISTINGS.filter((q) => perk === 'all' || q.perk?.kind === perk);

  // The home as it comes: its own room in today's light, nothing of yours in it.
  const place: PlaceSpec = useMemo(() => ({ kind: 'home', home: homeDrawing(h.tier), light: lightFor(api, { kind: 'home' }, state.day.slotIndex), furniture: {}, pets: [] }), [api, h.tier, state.day.slotIndex]);
  const character = useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
  const actors: ActorSpec[] = useMemo(() => [{ key: 'me', character, mode: { kind: 'wander' } }], [character]);

  const confirmMove = () => askConfirm({
    title: tx(`Move to the ${h.name}?`, `Pindah ke ${h.name}?`),
    body: LANGUAGE === 'id'
      ? <>{current.name} kamu jual seharga <strong>{formatMoney(back)}</strong>. Biaya pindahnya <strong>{formatMoney(cost)}</strong>, lalu {formatMoney(h.dailyCost)} per hari. Furnitur yang nggak muat masuk gudang.</>
      : <>You sell the {current.name} for <strong>{formatMoney(back)}</strong>. The move costs <strong>{formatMoney(cost)}</strong>, then {formatMoney(h.dailyCost)} a day. Furniture that doesn't fit goes to storage.</>,
    confirm: cost > 0 ? tx(`Move in · ${formatMoney(cost)}`, `Pindah · ${formatMoney(cost)}`) : tx('Move in', 'Pindah'),
    keep: tx('Stay', 'Tetap di sini'),
    onConfirm: () => moveHome(h.id),
  });

  const diff = (a: number, b: number, unit = '') => (a === b ? null : <span className={`${a > b ? 'cs-gain' : 'cs-loss'} cs-sm`}> {a > b ? '+' : '−'}{Math.abs(a - b)}{unit}</span>);
  const slotFact = (n: number, icon: IconName, label: string, was: number) => (
    <div className="cs-fact cs-slotfact"><small>{label}</small><div className="cs-row"><Icon name={icon} size={18} /><b>{n}</b>{diff(n, was)}</div></div>
  );
  const capPct = (t: number) => Math.round(homeBonusCap(t) * 100);

  return (
    <>
      <ShopHeader title={tx('Real-Estate Office', 'Kantor properti')} onBack={onBack}>
        <Glass icon="home">{tx('You live in', 'Tempat tinggalmu')}: {current.name}</Glass>
      </ShopHeader>
      <div className="cs-main">
        <div className="cs-win cs-left cs-wide" data-tut="store.look">
          {/* The office itself until the player picks a home; then a walk around that home. */}
          {browsing ? (
            <ShopScene place={STORE_SCENE.realestate} label={tx('You in the real-estate office', 'Kamu di kantor properti')}>
              <div className="cs-over" style={{ left: 12, top: 12 }}><Glass icon="home">{tx('Pick a home to look around', 'Pilih rumah untuk melihat isinya')}</Glass></div>
            </ShopScene>
          ) : (
            <div className="cs-stage">
              <SceneView place={place} actors={actors} motion={motion} label={h.name} fit="cover" />
              <div className="cs-over" style={{ left: 12, top: 12 }}><Glass>Tier {h.tier}</Glass></div>
              <StoreViewButton onClick={() => setBrowsing(true)} />
            </div>
          )}
          <div className="cs-body" style={{ gap: 8 }}>
            <div className="cs-row">
              <h2>{h.name}</h2>
              {h.perk && <Glass icon={PERK_ICON[h.perk.kind]} className="cs-perk">{h.perk.label}</Glass>}
              <span className="cs-sp" /><span className="cs-num" style={{ fontSize: 19 }}>{money(h.price)}</span>
            </div>
            {h.blurb && <div className="cs-mu cs-sm">{h.blurb}</div>}
            {/* One grid: four slot counts on the first row, three money facts on the second, every box the same height. */}
            <div className="cs-facts">
              {slotFact(s.furniture, 'home', tx('Furniture', 'Furnitur'), now.furniture)}
              {slotFact(s.niche, 'star', 'Niche', now.niche)}
              {slotFact(s.signature, 'upgrades', tx('Signature', 'Andalan'), now.signature)}
              {slotFact(s.pet, 'heart', tx('Pets', 'Peliharaan'), now.pet)}
              <Fact label={tx('Bonus cap', 'Bonus maks.')}><b>{capPct(h.tier)}%</b>{diff(capPct(h.tier), capPct(current.tier), '%')}</Fact>
              <Fact label={tx('Cost a day', 'Biaya per hari')}><b>{money(h.dailyCost)}</b>{!live && <span className="cs-mu cs-sm"> {tx('now', 'kini')} {money(current.dailyCost)}</span>}</Fact>
              <Fact label={tx('Property tax', 'Pajak properti')}><b>{tax(h)}%</b></Fact>
            </div>
            {same.length > 0 && (
              <div className="cs-row" style={{ gap: 8, alignItems: 'stretch' }}>
                <div className="cs-sm" style={{ width: 70, display: 'flex', alignItems: 'center', lineHeight: 1.15 }}>{tx('Same tier', 'Tier yang sama')}</div>
                {same.map((q) => (
                  <button key={q.id} type="button" className="cs-it cs-samecard" onClick={() => { setBrowsing(false); setPicked(q.id); }}>
                    <span className="cs-crop"><img alt="" src={shopUrl(homePic(q.id) ?? '')} /></span>
                    <span>{q.name}<br /><span className="cs-num" style={{ fontSize: 12 }}>{money(q.price)}</span></span>
                  </button>
                ))}
              </div>
            )}
            <div className="cs-row cs-actions" data-tut="store.pay" style={{ gap: 10 }}>
              {live ? <><span className="cs-mu">{tx('This is your home.', 'Ini rumahmu.')}</span><span className="cs-sp" /></> : (
                <div className="cs-row cs-sum">
                  <div>{tx('New home', 'Rumah baru')}<br /><span className="cs-num">{money(h.price)}</span></div>
                  <span className="cs-num">−</span>
                  <div title={`${tx('Sell', 'Jual')} ${current.name}`}>{tx('Sell yours', 'Jual rumahmu')}<br /><span className="cs-num">{formatMoney(back)}</span></div>
                  <span className="cs-num">=</span>
                  <div>{cost >= 0 ? tx('You pay', 'Kamu bayar') : tx('You get back', 'Kamu dapat')}<br /><span className="cs-num" style={{ fontSize: 16 }}>{formatMoney(Math.abs(cost))}</span></div>
                </div>
              )}
              <Gel onClick={confirmMove} disabled={live || cost > state.player.money} cost={live ? undefined : cost}>{live ? tx('You live here', 'Rumahmu') : cost > 0 ? <>{tx('Move in', 'Pindah')} <b>{formatMoney(cost)}</b></> : tx('Move in', 'Pindah')}</Gel>
            </div>
          </div>
        </div>
        <div className="cs-win cs-right">
          <div className="cs-body">
            <div className="cs-row cs-filters">
              <Pill on={perk === 'all'} onClick={() => setPerk('all')} count={LISTINGS.length}>{tx('All homes', 'Semua rumah')}</Pill>
              {([['photo', tx('Photos', 'Foto')], ['video', 'Video'], ['quiet', tx('Quiet', 'Tenang')]] as const).map(([k, n]) => <Pill key={k} on={perk === k} onClick={() => setPerk(k)}><Icon name={PERK_ICON[k]} size={15} />{n}</Pill>)}
            </div>
            <div className="cs-scr" data-tut="store.items">
              <div className="cs-grid cs-auto" style={{ ['--cell' as string]: '150px' }}>
                {list.map((q) => (
                  <button key={q.id} type="button" className={`cs-it ${q.id === h.id ? 'cs-sel' : ''}`} aria-pressed={q.id === h.id} onClick={() => { setBrowsing(false); setPicked(q.id); }}>
                    <span className="cs-crop cs-homepic">
                      <img alt="" src={shopUrl(homePic(q.id) ?? '')} />
                      {q.perk && <span className="cs-corner"><Glass icon={PERK_ICON[q.perk.kind]} className="cs-perk">{perkShort(q)}</Glass></span>}
                    </span>
                    <div className="cs-nm">{q.name}</div>
                    <div className="cs-ft">
                      {q.id === current.id ? <span className="cs-pr cs-inuse">{tx(tx('You live here', 'Rumahmu'), 'Rumahmu')}</span> : <span className="cs-pr">{money(q.price)}</span>}
                      <span className="cs-sp" /><span className="cs-mu" style={{ fontSize: 10.5 }}>${q.dailyCost.toLocaleString('en-US')}{tx('/day', '/hari')}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
