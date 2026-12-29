// OFFERS: brand deals, listed in Inbox → Offers. One window (OfferSheet) shows the
// terms and Apply; a brand's post in the feed opens the same window, so applying
// never leaves the feed. The rules are the game's (game/flaunt.ts, selectors.ts).

import { tx } from '../../text/language';
import { term } from '../../text/terms';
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

const STATUS: Record<string, string> = { applied: tx('Applied', 'Terkirim'), accepted: tx('Accepted', 'Diterima'), active: tx('Running', 'Berjalan'), declined: tx('Declined', 'Ditolak'), done: tx('Done', 'Selesai'), missed: tx('Missed', 'Terlewat') };
const FIT: Record<string, string> = { low: tx('Low fit', 'Kurang cocok'), good: tx('Good fit', 'Cocok'), great: tx('Great fit', 'Sangat cocok') };

export const offerStatus = (state: GameState, id: string) => state.flaunt.offers[id]?.status ?? 'open';

/** Why an open offer can't be applied to today, or null. */
function blocked(state: GameState, o: OfferDef): string | null {
  if (!hasReachedTier(state.player, o.minTier)) return `${tx('Needs', 'Butuh')} ${term(o.minTier)}`;
  const paused = state.flaunt.brandPausedUntil[o.brandId] ?? 0;
  if (paused > state.player.day) return `${tx('Paused until Day', 'Jeda sampai Hari')} ${paused}`;
  const pending = OFFERS.filter((x) => x.contract && offerStatus(state, x.id) === 'applied').length;
  if (o.contract && activeContracts(state).length + pending >= contractSlots(state)) return tx('Contracts full', 'Kontrak penuh');
  return null;
}

const pays = (state: GameState, o: OfferDef) => (o.contract ? `${formatMoney(contractFee(state, o))} ${tx('a night', 'per malam')}` : o.pay ? formatMoney(offerPay(state, o)) : tx('Free item', 'Barang gratis'));

export function offerLabel(state: GameState, id: string): string {
  const s = offerStatus(state, id);
  return s === 'open' ? tx('See offer', 'Lihat tawaran') : STATUS[s];
}

export function OfferList({ onSee, onMake }: { onSee: (id: string) => void; onMake: () => void }) {
  const state = useGameState();
  useFirstTime('offers');
  const order = (o: OfferDef) => { const s = offerStatus(state, o.id); return s === 'accepted' || s === 'active' ? 0 : s === 'open' ? (blocked(state, o) ? 3 : 1) : s === 'applied' ? 2 : 4; };
  return (
    <div className="fz-list" data-tut="offers.list">
      {[...OFFERS].sort((a, b) => order(a) - order(b)).map((o) => {
        const entry = state.flaunt.offers[o.id];
        const s = offerStatus(state, o.id);
        const why = s === 'open' ? blocked(state, o) : null;
        const due = s === 'accepted' || s === 'active';
        const sub = s === 'active' ? `${entry?.progress ?? 0}/${o.contract!.posts} ${tx('posts · ends Day', 'post · sampai Hari')} ${entry?.dueDay}`
          : s === 'accepted' ? `${term(o.type)} · ${tx('due Day', 'tenggat Hari')} ${entry?.dueDay}`
          : `${term(o.type)} · ${pays(state, o)}`;
        return (
          <Row key={o.id} tut={s === 'open' && !why ? 'offers.open' : due ? 'offers.due' : undefined} pic={<Badge letter={findBrand(o.brandId)?.name.slice(0, 1)} />} title={findBrand(o.brandId)?.name} sub={sub} tip={FIT[offerFit(state, o)]}
            tone={due ? 'new' : why || (s !== 'open' && s !== 'applied') ? 'quiet' : undefined} onOpen={() => onSee(o.id)}
            end={due ? <Act kind="main" onClick={onMake}>{tx('Make post', 'Buat post')}</Act> : s === 'open' && !why ? <Act onClick={() => onSee(o.id)}>{tx('See offer', 'Lihat tawaran')}</Act> : <span className="fz-state">{why ?? STATUS[s]}</span>} />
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
    <Modal title={findBrand(o.brandId)?.name ?? tx('Offer', 'Tawaran')} onClose={onClose}>
      <Facts rows={[
        [tx('Offer', 'Tawaran'), term(o.type)], [tx('You get', 'Kamu dapat'), o.reward], ...(o.contract || o.pay ? [[tx('Pays', 'Bayaran'), pays(state, o)] as [string, string]] : []),
        ...(o.contract ? [[tx('Goal', 'Target'), tx(`${o.contract.posts} Brand deal posts in ${o.contract.days} days`, `${o.contract.posts} post Brand deal dalam ${o.contract.days} hari`)] as [string, string]] : []),
        [tx('To do', 'Syarat'), o.requirement], [tx('Fit', 'Kecocokan'), FIT[offerFit(state, o)]],
        [tx('Due', 'Tenggat'), due ? `${tx('Day', 'Hari')} ${due}` : o.contract ? tx(`Runs ${o.contract.days} days once accepted`, `Berlaku ${o.contract.days} hari setelah diterima`) : tx(`${o.dueInDays} days after they accept`, `${o.dueInDays} hari setelah diterima`)],
      ]} />
      {s === 'open' ? <Button disabled={!!why} sub={why ?? tx('They answer tomorrow morning', 'Dijawab besok pagi')} onClick={() => { applyToOffer(id); onClose(); }}>{tx('Apply', 'Ajukan')}</Button>
        : s === 'accepted' || s === 'active' ? <Button onClick={() => { onClose(); onMake(); }}>{tx('Make post', 'Buat post')}</Button>
        : <Button variant="secondary" disabled>{STATUS[s]}</Button>}
    </Modal>,
    document.querySelector('.game')!,
  );
}
