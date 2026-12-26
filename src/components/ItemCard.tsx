// ─────────────────────────────────────────────────────────────
// ITEM CARD: one thing in a shop. Picture, name, price, a small
// badge (tier, rarity, trend) and its state. Clicking the card
// opens its details; the Buy button buys without opening.
//
//   <ItemCard name="Ring light" price={270} badge="Tier 2"
//     state="owned" | "locked" | "buy" onOpen={…} onBuy={…} />
// ─────────────────────────────────────────────────────────────

import type { ReactNode } from 'react';
import { LockOverlay } from './Bits';
import { Icon } from './Icon';
import { formatMoney } from '../utils/format';
import './ItemCard.css';
import { tx } from '../text/language';

type ItemCardProps = {
  name: string;
  price?: number;
  /** Custom price text, e.g. tx('Free', 'Gratis') or "40 tokens". */
  priceLabel?: string;
  badge?: ReactNode;
  state: 'buy' | 'owned' | 'locked' | 'max';
  /** Unlock requirement, shown under the lock when locked. Keep it short. */
  why?: string;
  /** Owned items that can be bought again show a count. */
  count?: number;
  canAfford?: boolean;
  /** Muted without being locked (e.g. doesn't fit your home). */
  muted?: boolean;
  wide?: boolean;
  picture?: ReactNode;
  children?: ReactNode;
  onOpen: () => void;
  onBuy?: () => void;
  buyLabel?: string;
};

export function ItemCard({ name, price, priceLabel, badge, state, why, count, canAfford = true, muted, wide, picture, children, onOpen, onBuy, buyLabel }: ItemCardProps) {
  return (
    <article className={`item lockable ${wide ? 'item--wide' : ''} ${muted ? 'is-unavailable' : ''}`}>
      <button type="button" className="item__open" onClick={onOpen} aria-label={`${name}: ${tx('details', 'detail')}`}>
        <span className="item__pic" aria-hidden="true">
          {picture}
          {state === 'owned' && <span className="item__owned"><Icon name="check" size={14} /></span>}
          {count ? <span className="item__count">×{count}</span> : null}
        </span>
        <span className="item__name">{name}</span>
        {badge && <span className="item__badge">{badge}</span>}
        {children}
      </button>
      <div className="item__foot">
        <strong className="item__price">{priceLabel ?? (price === undefined ? '' : price === 0 ? tx('Free', 'Gratis') : formatMoney(price))}</strong>
        {state === 'owned' && <span className="small muted">{tx('Owned', 'Punya')}</span>}
        {state === 'max' && <span className="small muted">{tx('Max', 'Maks')}</span>}
        {state === 'locked' && <span className="item__buy-spacer" />}
        {state === 'buy' && onBuy && (
          <button type="button" className="item__buy" disabled={!canAfford} onClick={onBuy} title={canAfford ? '' : tx('Not enough money', 'Uangmu kurang')}>
            {buyLabel ?? tx('Buy', 'Beli')}
          </button>
        )}
      </div>
      {state === 'locked' && <LockOverlay why={why} />}
    </article>
  );
}

/** A grid of item cards. */
export function ItemGrid({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return <div className={`item-grid ${wide ? 'item-grid--wide' : ''}`}>{children}</div>;
}

/** Label → value facts for a detail view. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <ul className="facts">
      {rows.map(([label, value]) => (
        <li key={label}><span>{label}</span><span>{value}</span></li>
      ))}
    </ul>
  );
}
