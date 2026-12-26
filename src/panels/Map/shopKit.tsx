// ─────────────────────────────────────────────────────────────
// SHOP KIT (v0.8, shops package, ADR-064): the small parts every
// shop page is built from, in the package's design (shops.css, all
// classes cs-, everything inside .ct-shops). The pages are
// ClothingStore, FurnitureStore, ElectronicStore, RealEstateOffice
// and VanStore.
//
// Pictures are the package's small pixel art in public/shops/
// (data/shopPictures.js, by the game's own ids). They are shown at a
// whole-number scale where they fit, so the pixels stay sharp.
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import type { ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import type { IconName } from '../../components/Icon';
import { formatMoney } from '../../utils/format';
import './shops.css';
import './shops-layout.css';

/** A picture's address (paths in data/shopPictures.js are under public/shops/). */
export const shopUrl = (path: string): string => `${import.meta.env.BASE_URL}shops/${path}`;

/**
 * A pixel picture, as large as fits the box at a whole-number scale (up to `cap`), or shrunk if it doesn't fit
 * at 1×. `size` is the picture's own size; without it the browser fits it (still sharp).
 */
export function ShopPic({ path, w, h, cap = 4, size, className = '' }: { path?: string; w: number; h: number; cap?: number; size?: [number, number]; className?: string }) {
  if (!path) return null;
  if (!size) return <img className={`cs-fitpic ${className}`} alt="" src={shopUrl(path)} style={{ maxWidth: w, maxHeight: h }} draggable={false} />;
  let s = Math.min(w / size[0], h / size[1]);
  s = s >= 1 ? Math.min(cap, Math.floor(s)) : s;
  return <img className={className} alt="" src={shopUrl(path)} width={Math.round(size[0] * s)} height={Math.round(size[1] * s)} draggable={false} />;
}

/** The page's header: back to the Map, the shop's name, and what the page adds (trend, home, tokens). */
export function ShopHeader({ title, onBack, children }: { title: string; onBack: () => void; children?: ReactNode }) {
  return (
    <div className="cs-hd">
      <button type="button" className="cs-back" onClick={onBack}>
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2 4 8l6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Map
      </button>
      <h1>{title}</h1>
      <span className="cs-sp" />
      {children}
    </div>
  );
}

/** A dark glass label (over pictures and in the header). */
export function Glass({ icon, children, className = '' }: { icon?: IconName; children: ReactNode; className?: string }) {
  return <span className={`cs-glassp ${className}`}>{icon && <Icon name={icon} size={18} />}{children}</span>;
}

/** A rounded filter button; `count` sits in a little bubble. */
export function Pill({ on, onClick, children, count, big = false, disabled = false, label }: { on?: boolean; onClick: () => void; children: ReactNode; count?: number | string; big?: boolean; disabled?: boolean; label?: string }) {
  return (
    <button type="button" className={`cs-pill ${on ? 'cs-on' : ''} ${big ? 'cs-big' : ''}`} aria-pressed={on} onClick={onClick} disabled={disabled} aria-label={label}>
      {children}{count !== undefined && <span className="cs-cnt">{count}</span>}
    </button>
  );
}

/** Buttons side by side, one chosen. */
export function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: [T, ReactNode][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="cs-seg" role="group" aria-label={label}>
      {options.map(([v, n]) => <button key={String(v)} type="button" className={v === value ? 'cs-on' : ''} aria-pressed={v === value} onClick={() => onChange(v)}>{n}</button>)}
    </div>
  );
}

/** The page's main action: a glossy pink button with its price. */
export function Gel({ onClick, disabled = false, children, price }: { onClick: () => void; disabled?: boolean; children: ReactNode; price?: number }) {
  return (
    <button type="button" className="cs-gel" onClick={onClick} disabled={disabled}>
      {children}{price !== undefined && <b>{formatMoney(price)}</b>}
    </button>
  );
}

/** A small labelled fact (Goes in, Upkeep…). */
export function Fact({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return <div className={`cs-fact ${className}`}><small>{label}</small>{children}</div>;
}

/** A price, or Free. */
export const money = (n: number): string => (n === 0 ? tx('Free', 'Gratis') : formatMoney(n));
