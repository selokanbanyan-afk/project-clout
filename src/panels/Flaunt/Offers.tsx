// OFFERS (SD 2.10): brand offers to apply to, and accepted ones
// waiting to be posted. Brand contracts (Milestone 5) pay a fee every
// night while they run, if the posting goal is met by the last day. Cards show the brand, the offer type, the
// fit and Apply. The reward, brief and due window open on click.
// Applying uses no slot; the answer comes next Morning.

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { Chip, LockOverlay } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Facts } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { OFFERS, findBrand, type OfferDef } from '../../data/creators';
import { applyToOffer } from '../../game/flaunt';
import { activeContracts, contractFee, contractSlots, hasReachedTier, offerFit, offerPay } from '../../game/selectors';
import { formatMoney } from '../../utils/format';

const STATUS_LABEL = { open: '', applied: 'Applied', accepted: 'Accepted', active: 'Running', declined: 'Declined', done: 'Done', missed: 'Missed' } as const;
const FIT_DOTS = { low: 1, good: 2, great: 3 } as const;

export function Offers() {
  const state = useGameState();
  const [detail, setDetail] = useState<OfferDef | null>(null);
  const accepted = OFFERS.filter((o) => state.flaunt.offers[o.id]?.status === 'accepted');
  const running = activeContracts(state);
  const pendingContracts = OFFERS.filter((o) => o.contract && state.flaunt.offers[o.id]?.status === 'applied').length;
  const contractsFull = running.length + pendingContracts >= contractSlots(state);

  return (
    <div className="flaunt__detail">
      {accepted.length > 0 && (
        <div className="reward">
          <span className="section-title">To post</span>
          {accepted.map((o) => (
            <span key={o.id} className="small row" style={{ justifyContent: 'space-between' }}>
              <strong>{findBrand(o.brandId)?.name}</strong>
              <span><Icon name="calendar" size={12} /> Day {state.flaunt.offers[o.id]?.dueDay}</span>
            </span>
          ))}
        </div>
      )}

      {running.length > 0 && (
        <div className="reward">
          <span className="section-title">Contracts running · {running.length}/{contractSlots(state)}</span>
          {running.map((o) => {
            const e = state.flaunt.offers[o.id];
            return (
              <span key={o.id} className="small row" style={{ justifyContent: 'space-between' }}>
                <strong>{findBrand(o.brandId)?.name}</strong>
                <span>{e?.progress ?? 0}/{o.contract!.posts} posts · {formatMoney(contractFee(state, o))}/night · ends day {e?.dueDay}</span>
              </span>
            );
          })}
        </div>
      )}

      {OFFERS.map((o) => {
        const brand = findBrand(o.brandId);
        const status = state.flaunt.offers[o.id]?.status ?? 'open';
        const fit = offerFit(state, o);
        const tierOk = hasReachedTier(state.player, o.minTier);
        return (
          <article key={o.id} className="offer lockable">
            <button type="button" className="offer__head" onClick={() => setDetail(o)}>
              <span className="post__avatar" aria-hidden="true">{brand?.name.slice(0, 1)}</span>
              <span className="stack" style={{ gap: 0, flex: 1 }}>
                <strong>{brand?.name}</strong>
                <span className="small muted">{o.type}</span>
              </span>
              <span className="offer__fit" title={`Fit: ${fit}`}>
                {'●'.repeat(FIT_DOTS[fit])}<span className="affinity__empty">{'●'.repeat(3 - FIT_DOTS[fit])}</span>
              </span>
            </button>
            {status === 'open' && (state.flaunt.brandPausedUntil[o.brandId] ?? 0) > state.player.day ? (
              <Chip tone="plain">Paused until Day {state.flaunt.brandPausedUntil[o.brandId]}</Chip>
            ) : status === 'open' ? (
              <button type="button" className="post__btn post__btn--primary" onClick={() => applyToOffer(o.id)} disabled={!tierOk || (!!o.contract && contractsFull)} title={o.contract && contractsFull ? 'All contract slots are taken (a Manager adds one)' : undefined}>
                Apply
              </button>
            ) : (
              <Chip tone={status === 'accepted' ? 'dark' : 'plain'}>{STATUS_LABEL[status]}</Chip>
            )}
            {!tierOk && <LockOverlay compact why={o.minTier} />}
          </article>
        );
      })}

      {detail && (
        <Modal title={findBrand(detail.brandId)?.name ?? ''} onClose={() => setDetail(null)}>
          <Facts
            rows={[
              ['Offer', detail.type],
              ['Reward', detail.reward],
              ...(detail.contract ? ([['Pays', `${formatMoney(contractFee(state, detail))} a night at your size`], ['Goal', `${detail.contract.posts} Brand deal posts in ${detail.contract.days} days`]] as [string, string][]) : []),
              ...(detail.pay ? ([['Pays', formatMoney(offerPay(state, detail))]] as [string, string][]) : []),
              ['Brief', detail.requirement],
              ['Fit', offerFit(state, detail)],
              ['From tier', detail.minTier],
              ['Due', detail.contract ? `Runs ${detail.contract.days} days from acceptance` : `${detail.dueInDays} days after acceptance`],
              ['Wants', findBrand(detail.brandId)?.wants ?? ''],
            ]}
          />
          {(state.flaunt.offers[detail.id]?.status ?? 'open') === 'open' && (
            <Button variant="primary" disabled={!hasReachedTier(state.player, detail.minTier)} onClick={() => { applyToOffer(detail.id); setDetail(null); }}>Apply</Button>
          )}
        </Modal>
      )}
    </div>
  );
}
