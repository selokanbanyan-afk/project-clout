// ─────────────────────────────────────────────────────────────
// SPECIAL ACTIONS (SD 1.7): opened by events, use slots, always a
// mini-game (Manual only). Locked ones stay visible, greyed, with
// what opens them on hover.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { NICHES, nicheLabel } from '../../data/niches';
import { REBRAND } from '../../config/contentConfig';
import { AD_CONTRACTS, findAdContract, type AdContractId } from '../../data/adContracts';
import { AD_CONTRACT } from '../../config/economyConfig';
import { formatCompact, formatMoney } from '../../utils/format';
import { DEFAULT_OPTIONS } from '../../game/commands';
import { rivalFor } from '../../game/feed';
import type { GameState } from '../../game/types';
import { Icon } from '../../components/Icon';
import { NICHE_ICON, SPECIAL_ICON } from './actionIcons';
import './shoot.css';
import { useFirstTime } from '../../components/FirstTime';
import { ActionButtons } from '../../components/ActionButtons';
import { LockOverlay, Stat } from '../../components/Bits';
import { SPECIALS } from '../../data/actions';
import { startAction } from '../../game/commands';
import { askConfirm } from '../../components/ConfirmDialog';
import { adContractNow, adContractPay, slotsLeft } from '../../game/selectors';
import { tx } from '../../text/language';

/** Expansion and Rebrand need a niche chosen first (Milestone 6). */
function nicheOptions(state: GameState, id: string): string[] {
  if (id === 'expansion') return NICHES.map((n) => n.id).filter((n) => n !== state.player.niche);
  if (id === 'rebrand-reveal') return NICHES.map((n) => n.id).filter((n) => n !== state.player.niche);
  return [];
}

/** v0.9 (ADR-104): pick a sponsor and sign: one slot, no mini-game. What each pays is shown as real amounts. */
function SignContract({ onCommitted }: { onCommitted: () => void }) {
  const state = useGameState();
  const [pick, setPick] = useState<AdContractId>('steady');
  const pay = (id: AdContractId, reach: 'ordinary' | 'popular' | 'viral') => formatMoney(adContractPay(state, id, 1, reach));
  return (
    <div className="reward sign" data-tut="special.contract">
      <span className="row" style={{ justifyContent: 'space-between' }}>
        <strong className="special-name"><Icon name="money" size={32} />{tx('Sign an ad contract', 'Tanda tangani kontrak iklan')}</strong>
        <Stat icon="slot" value={1} label={tx('Slots', 'Slot')} tone="muted" />
      </span>
      <span className="small">{tx(`Pick a sponsor. For ${AD_CONTRACT.days} days, every post you make pays extra.`, `Pilih sponsor. Selama ${AD_CONTRACT.days} hari, tiap post-mu dibayar tambahan.`)}</span>
      <div className="sign__list" role="radiogroup" aria-label={tx('Sponsor', 'Sponsor')}>
        {AD_CONTRACTS.map((c) => (
          <button key={c.id} type="button" role="radio" aria-checked={pick === c.id} className={`sign__one ${pick === c.id ? 'is-on' : ''}`} onClick={() => setPick(c.id)}>
            <Icon name={c.icon} size={32} />
            <span className="sign__body"><b>{c.brand}</b><span className="small">{c.what}</span><span className="small muted">{c.good}</span></span>
            <span className="sign__pay"><b>+{pay(c.id, 'ordinary')}</b><span className="small muted">{tx('a post', 'per post')}</span>{c.id === 'reach' && <span className="small">Viral: +{pay(c.id, 'viral')}</span>}</span>
          </button>
        ))}
      </div>
      <button type="button" className="action-button action-button--manual" disabled={slotsLeft(state) < 1} onClick={() => { onCommitted(); startAction('ad-contract', 'auto', { ...DEFAULT_OPTIONS, adContract: pick }); }}>
        <span className="action-button__title">{tx(`Sign with ${findAdContract(pick)!.brand}`, `Tanda tangan dengan ${findAdContract(pick)!.brand}`)}</span>
      </button>
    </div>
  );
}

function RunningContract({ id, until }: { id: AdContractId; until: number }) {
  const state = useGameState();
  const deal = findAdContract(id)!;
  const left = until - state.player.day + 1;
  return (
    <div className="reward">
      <strong className="special-name"><Icon name={deal.icon} size={32} />{deal.brand}</strong>
      <span className="small">{tx(`Your ad contract: about +${formatMoney(adContractPay(state, id))} for every post. ${left} day${left === 1 ? '' : 's'} left.`, `Kontrak iklanmu: sekitar +${formatMoney(adContractPay(state, id))} tiap post. Sisa ${left} hari.`)}</span>
    </div>
  );
}

export function SpecialTab({ onCommitted }: { onCommitted: () => void }) {
  const state = useGameState();
  const [choice, setChoice] = useState<Record<string, string>>({});
  const canSign = state.specials.includes('ad-contract');
  const open = SPECIALS.filter((s) => state.specials.includes(s.id) && s.id !== 'ad-contract');
  const running = adContractNow(state);
  useFirstTime(canSign ? 'adContract' : open.length > 0 && 'special');
  const locked = SPECIALS.filter((s) => !state.specials.includes(s.id) && !(s.id === 'ad-contract' && running));
  const slotsOf = (n: number) => (n === 4 ? tx('All day', 'Sehari') : n);

  return (
    <>
      {canSign && <SignContract onCommitted={onCommitted} />}
      {running && <RunningContract id={running.id} until={running.until} />}
      {open.map((s) => (
        <div key={s.id} className="reward" data-tut="special.card">
          <span className="row" style={{ justifyContent: 'space-between' }}>
            <strong className="special-name"><Icon name={SPECIAL_ICON[s.id] ?? 'star'} size={32} />{s.name}</strong>
            <Stat icon="slot" value={slotsOf(s.slots)} label={tx('Slots', 'Slot')} tone="muted" />
          </span>
          {s.id === 'duel' && state.weekly.duel && <span className="small muted">{tx(`This week: score ${state.weekly.duel.target} or more to beat ${rivalFor(state).handle}.`, `Minggu ini: capai ${state.weekly.duel.target} atau lebih untuk mengalahkan ${rivalFor(state).handle}.`)}</span>}
          {nicheOptions(state, s.id).length > 0 && (
            <div className="pick-tiles" role="radiogroup" aria-label={s.id === 'expansion' ? tx('Second niche', 'Niche kedua') : tx('Rebrand to', 'Rebrand ke')}>
              {nicheOptions(state, s.id).map((n) => (
                <button key={n} type="button" role="radio" aria-checked={choice[s.id] === n} className={`pick-tile ${choice[s.id] === n ? 'is-on' : ''}`} onClick={() => setChoice({ ...choice, [s.id]: n })}>
                  <Icon name={NICHE_ICON[n] ?? 'star'} size={32} />{nicheLabel(n)}
                  {n === state.player.niche2 && <span className="small muted">{tx('Swap: costs less', 'Tukar: lebih murah')}</span>}
                </button>
              ))}
            </div>
          )}
          <ActionButtons
            miniGame={s.miniGame ?? null}
            manualOnly
            disabled={s.slots > slotsLeft(state) || (nicheOptions(state, s.id).length > 0 && !choice[s.id])}
            onManual={() => {
              const go = () => { onCommitted(); startAction(s.id, 'manual', { ...DEFAULT_OPTIONS, nicheChoice: choice[s.id] }); };
              // V3 (M9): a rebrand is confirmed, naming the old and the new niche.
              if (s.id !== 'rebrand-reveal') return go();
              const cost = choice[s.id] === state.player.niche2 ? REBRAND.swap : REBRAND.full;
              const to = nicheLabel(choice[s.id]);
              const from = nicheLabel(state.player.niche);
              const leaving = formatCompact(Math.round(state.player.fans * cost.fansLeave));
              askConfirm({
                title: tx(`Rebrand to ${to}?`, `Rebrand ke ${to}?`),
                body: <>{tx(`You leave ${from} behind. About`, `Kamu meninggalkan ${from}. Sekitar`)} <b>{leaving} fans</b> {tx(`will leave, and you grow more slowly for ${cost.rebuildDays} days. It takes ${s.slots === 4 ? 'the whole day' : `${s.slots} slots`}.`, `akan pergi, dan pertumbuhanmu melambat selama ${cost.rebuildDays} hari. Prosesnya memakan ${s.slots === 4 ? 'waktu seharian' : `${s.slots} slot`}.`)}</>,
                confirm: tx(`Rebrand to ${to}`, `Rebrand ke ${to}`),
                keep: tx(`Stay in ${from}`, `Tetap di ${from}`),
                onConfirm: go,
              });
            }}
            onAuto={() => undefined}
          />
        </div>
      ))}
      {open.length === 0 && !canSign && !running && <p className="small muted">{tx('Nothing here right now. Certain events unlock these.', 'Belum ada yang terbuka. Event tertentu akan membukanya.')}</p>}

      <ul className="special-list">
        {locked.map((s) => (
          <li key={s.id} className="special-row lockable">
            <span className="special-name"><Icon name={SPECIAL_ICON[s.id] ?? 'star'} size={16} />{s.name}</span>
            <Stat icon="slot" value={slotsOf(s.slots)} label={tx('Slots', 'Slot')} tone="muted" />
            <LockOverlay compact why={s.openedBy} />
          </li>
        ))}
      </ul>
    </>
  );
}
