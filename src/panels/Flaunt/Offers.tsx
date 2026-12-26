// OFFERS: brand deals, listed in Inbox → Offers. One window (OfferSheet) shows the
// terms and Apply; a brand's post in the feed opens the same window, so applying
// never leaves the feed. The rules are the game's (game/flaunt.ts, selectors.ts).

import { useFirstTime } from '../../components/FirstTime';
import { createPortal } from 'react-dom';
import { Button } from '../../components/Button';
import { Facts } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { useGameState } from '../../app/useGameState';
import { OFFERS, findBrand, type OfferDef } from '../../data/creators';
import { applyToOffer } from '../../game/flaunt';
import { activeContracts, contractFee, contractSlots, hasReachedTier, offerFit, offerPay } from '../../game/selectors';
import type { GameState } from '../../game/types';
import { formatMoney } from '../../utils/format';
import { Act, Badge, Row } from './Rows';

const STATUS: Record<string, string> = { applied: 'Applied', accepted: 'Accepted', active: 'Running', declined: 'Declined', done: 'Done', missed: 'Missed' };
const FIT: Record<string, string> = { low: 'Low fit', good: 'Good fit', great: 'Great fit' };

export const offerStatus = (state: GameState, id: string) => state.flaunt.offers[id]?.status ?? 'open';

/** Why an open offer can't be applied to today, or null. */
function blocked(state: GameState, o: OfferDef): string | null {
  if (!hasReachedTier(state.player, o.minTier)) return `Needs ${o.minTier}`;
  const paused = state.flaunt.brandPausedUntil[o.brandId] ?? 0;
  if (paused > state.player.day) return `Paused to Day ${paused}`;
  const pending = OFFERS.filter((x) => x.contract && offerStatus(state, x.id) === 'applied').length;
  if (o.contract && activeContracts(state).length + pending >= contractSlots(state)) return 'Contracts full';
  return null;
}

const pays = (state: GameState, o: OfferDef) => (o.contract ? `${formatMoney(contractFee(state, o))} a night` : o.pay ? formatMoney(offerPay(state, o)) : 'Free item');

export function offerLabel(state: GameState, id: string): string {
  const s = offerStatus(state, id);
  return s === 'open' ? 'See offer' : STATUS[s];
}

export function OfferList({ onSee, onMake }: { onSee: (id: string) => void; onMake: () => void }) {
  const state = useGameState();
  useFirstTime('offers');
  const order = (o: OfferDef) => { const s = offerStatus(state, o.id); return s === 'accepted' || s === 'active' ? 0 : s === 'open' ? (blocked(state, o) ? 3 : 1) : s === 'applied' ? 2 : 4; };
  return (
    <div className="fz-list">
      {[...OFFERS].sort((a, b) => order(a) - order(b)).map((o) => {
        const entry = state.flaunt.offers[o.id];
        const s = offerStatus(state, o.id);
        const why = s === 'open' ? blocked(state, o) : null;
        const due = s === 'accepted' || s === 'active';
        const sub = s === 'active' ? `${entry?.progress ?? 0}/${o.contract!.posts} posts · ends Day ${entry?.dueDay}`
          : s === 'accepted' ? `${o.type} · due Day ${entry?.dueDay}`
          : `${o.type} · ${pays(state, o)}`;
        return (
          <Row key={o.id} pic={<Badge letter={findBrand(o.brandId)?.name.slice(0, 1)} />} title={findBrand(o.brandId)?.name} sub={sub} tip={FIT[offerFit(state, o)]}
            tone={due ? 'new' : why || (s !== 'open' && s !== 'applied') ? 'quiet' : undefined} onOpen={() => onSee(o.id)}
            end={due ? <Act kind="main" onClick={onMake}>Make post</Act> : s === 'open' && !why ? <Act onClick={() => onSee(o.id)}>See offer</Act> : <span className="fz-state">{why ?? STATUS[s]}</span>} />
        );
      })}
    </div>
  );
}

export function OfferSheet({ id, onClose, onMake }: { id: string; onClose: () => void; onMake: () => void }) {
  const state = useGameState();
  const o = OFFERS.find((x) => x.id === id);
  if (!o) return null;
  const s = offerStatus(state, id);
  const why = s === 'open' ? blocked(state, o) : null;
  const due = state.flaunt.offers[id]?.dueDay;
  // Drawn over the whole game, like every confirmation, so it isn't squeezed into the phone.
  return createPortal(
    <Modal title={findBrand(o.brandId)?.name ?? 'Offer'} onClose={onClose}>
      <Facts rows={[
        ['Offer', o.type], ['You get', o.reward], ...(o.contract || o.pay ? [['Pays', pays(state, o)] as [string, string]] : []),
        ...(o.contract ? [['Goal', `${o.contract.posts} Brand deal posts in ${o.contract.days} days`] as [string, string]] : []),
        ['To do', o.requirement], ['Fit', FIT[offerFit(state, o)]],
        ['Due', due ? `Day ${due}` : o.contract ? `Runs ${o.contract.days} days once accepted` : `${o.dueInDays} days after they accept`],
      ]} />
      {s === 'open' ? <Button disabled={!!why} sub={why ?? 'They answer next Morning'} onClick={() => { applyToOffer(id); onClose(); }}>Apply</Button>
        : s === 'accepted' || s === 'active' ? <Button onClick={() => { onClose(); onMake(); }}>Make post</Button>
        : <Button variant="secondary" disabled>{STATUS[s]}</Button>}
    </Modal>,
    document.querySelector('.game')!,
  );
}
