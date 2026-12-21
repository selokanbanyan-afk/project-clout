// EQUIPMENT STORE (SD 8.3; v0.8 shops package, ADR-064): four lines of
// eight tiers on the right, with the quality each tier gives across the
// top, and the Studio sets below them. The left shows the chosen piece:
// what you have now against it, what it helps and its upkeep. Gear is
// bought one tier at a time (the next one up); later tiers show what
// comes. Studio sets go up from STUDIO_SET_MIN_HOME_TIER. Mega Sale Day
// takes 30% off. Pictures: public/shops/equipment and studio-sets.

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { Icon } from '../../components/Icon';
import { EQUIPMENT_LINES, EQUIPMENT_QUALITY, type EquipmentLineId } from '../../data/equipment';
import { HOMES, findHome } from '../../data/homes';
import { SHOP_PICTURES } from '../../data/shopPictures.js';
import { STUDIO_SETS, STUDIO_SET_MIN_HOME_TIER } from '../../data/studioSets';
import { putUpStudioSet } from '../../game/home';
import { buyEquipment, buyStudioSet, storePrice } from '../../game/shopping';
import { SaleNote } from './SaleNote';
import { STORE_SCENE } from '../../data/sceneMap';
import { Fact, Gel, Glass, ShopHeader, ShopPic, ShopScene, StoreViewButton, money, Price } from './shopKit';

const gearPic = (line: string, tier: number): string | undefined => (SHOP_PICTURES.equipment as Record<string, string[]>)[line]?.[tier];
const setPic = (id: string): string | undefined => (SHOP_PICTURES.studioSets as Record<string, string>)[id];

export function ElectronicStore({ onBack }: { onBack: () => void }) {
  const state = useGameState();
  const home = findHome(state.owned.homeId);
  const gear = state.owned.equipment;
  const [browsing, setBrowsing] = useState(true);
  const [pick, setPick] = useState<{ line: EquipmentLineId; tier: number } | { set: string }>(() => {
    const line = EQUIPMENT_LINES[0];
    return { line: line.id, tier: Math.min(gear[line.id] + 1, line.tiers.length - 1) };
  });
  const roomy = home.tier >= STUDIO_SET_MIN_HOME_TIER;
  const ownsSet = (id: string) => (state.owned.sets ?? []).includes(id);
  const price = (p: number) => storePrice(state, 'equipment', p);

  let left;
  if ('set' in pick) {
    const set = STUDIO_SETS.find((s) => s.id === pick.set)!;
    const up = state.owned.setUp === set.id;
    left = (
      <>
        <div className="cs-stage cs-setst"><ShopPic path={setPic(set.id)} w={440} h={300} cap={5} /></div>
        <div className="cs-body">
          <div className="cs-row"><h2>{set.name}</h2><span className="cs-sp" /><span className="cs-num" style={{ fontSize: 18 }}>{money(price(set.price))}</span></div>
          <div className="cs-mu cs-sm">{set.blurb}</div>
          <Fact label="Film as if you were at" className="cs-flat">{set.standsFor.map((p) => p[0].toUpperCase() + p.slice(1)).join(', ')}</Fact>
          {!roomy && <div className="cs-row cs-sm"><Icon name="lock" size={16} />Sets go up from the {HOMES[STUDIO_SET_MIN_HOME_TIER - 1]?.name} on</div>}
          <div className="cs-row cs-actions">
            {ownsSet(set.id)
              ? <Gel onClick={() => putUpStudioSet(up ? null : set.id)} disabled={!roomy}>{up ? 'Take down' : 'Put up'}</Gel>
              : <Gel onClick={() => buyStudioSet(set.id)} disabled={price(set.price) > state.player.money} price={price(set.price)}>Buy set</Gel>}
          </div>
        </div>
      </>
    );
  } else {
    const line = EQUIPMENT_LINES.find((l) => l.id === pick.line)!;
    const t = line.tiers[pick.tier], have = gear[line.id], cur = line.tiers[have];
    const next = pick.tier === have + 1;
    left = (
      <>
        {/* The store itself until the player picks something; then the piece is lit in front of the store, dimmed. */}
        <ShopScene place={STORE_SCENE.equipment} label={browsing ? 'You in the equipment store' : `${t.name}, in the store`} className={browsing ? '' : 'cs-previewing'}>
          {!browsing && <div className="cs-spot"><div className="cs-showcase"><ShopPic path={gearPic(line.id, pick.tier)} w={200} h={170} cap={5} /></div></div>}
          <div className="cs-over" style={{ left: 12, top: 12 }}>{browsing ? <Glass icon="equipment">Pick a piece to see it</Glass> : <Glass icon="equipment">{line.name}</Glass>}</div>
          {!browsing && <StoreViewButton onClick={() => setBrowsing(true)} />}
        </ShopScene>
        <div className="cs-body">
          <div className="cs-row"><h2>{t.name}</h2><span className="cs-sp" /><span className="cs-num" style={{ fontSize: 18 }}>{money(price(t.price))}</span></div>
          <div className="cs-row">
            <div className="cs-it cs-cmp"><span><ShopPic path={gearPic(line.id, have)} w={56} h={56} /></span><div className="cs-sm">Now<br /><span className="cs-num" style={{ fontSize: 15 }}>×{EQUIPMENT_QUALITY[have].toFixed(2)}</span></div></div>
            <svg width="22" height="22" viewBox="0 0 16 16" aria-hidden="true" className="cs-gain"><path d="M3 8h9M8 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div className="cs-it cs-cmp cs-sel"><span><ShopPic path={gearPic(line.id, pick.tier)} w={56} h={56} /></span><div className="cs-sm">{pick.tier > have ? 'New' : 'This one'}<br /><span className={`cs-num ${pick.tier > have ? 'cs-gain' : ''}`} style={{ fontSize: 15 }}>×{EQUIPMENT_QUALITY[pick.tier].toFixed(2)}</span></div></div>
          </div>
          <div className="cs-row">
            <Fact label="Helps most">{line.helps}</Fact>
            <Fact label="Upkeep"><b>${t.upkeep}/day</b> <span className="cs-mu cs-sm">now ${cur.upkeep}</span></Fact>
          </div>
          <div className="cs-row cs-actions">
            {next ? <Gel onClick={() => buyEquipment(line.id)} disabled={price(t.price) > state.player.money} price={price(t.price)}>Upgrade {line.name.toLowerCase()}</Gel>
              : <Gel onClick={() => undefined} disabled>{pick.tier === have ? 'In use' : pick.tier < have ? 'You have better' : `Buy the ${line.tiers[have + 1].name} first`}</Gel>}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <ShopHeader title="Equipment Store" onBack={onBack}>
        <SaleNote store="equipment" />
        <Glass icon="home">Studio in {home.name}</Glass>
      </ShopHeader>
      <div className="cs-main">
        <div className="cs-win cs-left">{left}</div>
        <div className="cs-win cs-right">
          <div className="cs-body cs-gear">
            <div className="cs-row cs-gearrow"><div className="cs-lh cs-mu cs-sm">Quality</div>{EQUIPMENT_QUALITY.map((q, i) => <div key={i} className="cs-qh">×{q.toFixed(2)}</div>)}</div>
            {EQUIPMENT_LINES.map((l) => (
              <div key={l.id} className="cs-row cs-gearrow">
                <div className="cs-lh"><h3>{l.name}</h3><span className="cs-mu">{l.helps}</span></div>
                {l.tiers.map((q, i) => {
                  const have = gear[l.id], sel = !('set' in pick) && pick.line === l.id && pick.tier === i;
                  return (
                    <button key={i} type="button" className={`cs-it ${sel ? 'cs-sel' : ''} ${i <= have ? 'cs-own' : ''} ${i === have && !sel ? 'cs-use' : ''}`} aria-pressed={sel} onClick={() => { setPick({ line: l.id, tier: i }); setBrowsing(false); }} title={`${q.name} · upkeep $${q.upkeep.toLocaleString('en-US')}/day`}>
                      <div className={`cs-pic cs-q${i > 6 ? 4 : i > 5 ? 3 : i > 3 ? 2 : 1}`} style={{ ['--pic' as string]: '56px', opacity: i < have ? 0.55 : 1 }}><ShopPic path={gearPic(l.id, i)} w={80} h={50} /></div>
                      <div className="cs-nm">{q.name}</div>
                      <div className="cs-ft">
                        {i === have ? <span className="cs-pr cs-inuse"><Icon name="check" size={12} />In use</span>
                          : i < have ? <span className="cs-pr"><Icon name="check" size={12} /></span>
                            : <Price n={price(q.price)} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
            <div className="cs-rule" />
            <div className="cs-row cs-gearrow">
              <div className="cs-lh"><h3>Studio sets</h3><span className="cs-mu">Film as if elsewhere</span></div>
              {STUDIO_SETS.map((s) => {
                const sel = 'set' in pick && pick.set === s.id;
                return (
                  <button key={s.id} type="button" className={`cs-it cs-setcard ${sel ? 'cs-sel' : ''} ${ownsSet(s.id) ? 'cs-own' : ''}`} aria-pressed={sel} onClick={() => { setBrowsing(false); setPick({ set: s.id }); }}>
                    <span className="cs-setpic"><ShopPic path={setPic(s.id)} w={70} h={56} /></span>
                    <span><span className="cs-setname">{s.name}</span><span className="cs-pr">{ownsSet(s.id) ? <><Icon name="check" size={12} />{state.owned.setUp === s.id ? 'Up' : 'Owned'}</> : money(price(s.price))}</span></span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
