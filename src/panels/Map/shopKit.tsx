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

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CharacterView } from '../../character/CharacterView';
import { Icon } from '../../components/Icon';
import { SHOP_SCENE, type ShopStageSpec } from '../../data/shopStages';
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

/** The character's canvas (FULL_VIEW, 112 × 170): the feet sit on row 165. */
const CANVAS = { w: 112, h: 170, feet: 165 };

/**
 * A shop's picture with things standing in it (v0.8 shop fixes). The stage has one fixed shape
 * (SHOP_STAGE_RATIO, in the CSS), the picture covers it, and the character is placed in the
 * picture's own pixels (data/shopStages.ts), so the feet stay on the floor at every size.
 */
export function ShopStage({ src, spec, actor, className = '', children }: {
  src: string;
  spec: ShopStageSpec;
  actor?: { look: Parameters<typeof CharacterView>[0]['look']; wardrobe: Parameters<typeof CharacterView>[0]['wardrobe']; label: string };
  className?: string;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number] | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize([el.clientWidth, el.clientHeight]);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  let picture = null, figure = null;
  if (size && size[0] > 0 && size[1] > 0) {
    const [w, h] = size;
    // Cover: the larger of the two scales; the picture's bottom (the floor) always shows.
    const k = Math.max(w / SHOP_SCENE.width, h / SHOP_SCENE.height);
    const left = (w - SHOP_SCENE.width * k) * spec.focus;
    const top = h - SHOP_SCENE.height * k;
    picture = <img className="cs-backdrop-fit" alt="" src={src} draggable={false} style={{ left, top, width: SHOP_SCENE.width * k, height: SHOP_SCENE.height * k }} />;
    const a = spec.actor;
    if (a && actor) {
      const scale = (a.height * k) / CANVAS.h;
      figure = (
        <div className="cs-actor" style={{ left: left + a.x * k - (CANVAS.w * scale) / 2, top: top + a.feet * k - CANVAS.feet * scale }}>
          <CharacterView look={actor.look} wardrobe={actor.wardrobe} activity={{ kind: 'idle' }} scale={scale} label={actor.label} />
        </div>
      );
    }
  }
  return <div ref={box} className={`cs-stage cs-fixed ${className}`}>{picture}{figure}{children}</div>;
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
export const money = (n: number): string => (n === 0 ? 'Free' : formatMoney(n));
