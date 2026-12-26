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

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useGameState } from '../../app/useGameState';
import { useUiSettings } from '../../app/uiSettings';
import type { RigCharacter } from '../../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { findHome } from '../../data/homes';
import { SceneView, type ActorSpec } from '../../world/SceneView';
import { usePlace } from '../../world/StudioScene';
import { CharacterView } from '../../character/CharacterView';
import { tx } from '../../text/language';
import { Icon } from '../../components/Icon';
import { SHOP_SCENE, type ShopStageSpec } from '../../data/shopStages';
import type { IconName } from '../../components/Icon';
import { formatMoney } from '../../utils/format';
import { picture } from '../../utils/picturePack';
import { findFurniture } from '../../data/furniture';
import { SHOP_PICTURES } from '../../data/shopPictures.js';
import './shops.css';
import './shops-layout.css';

/** A picture's address (paths in data/shopPictures.js are under public/shops/). */
export const shopUrl = (path: string): string => picture(`${import.meta.env.BASE_URL}shops/${path}`);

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

/** A piece of furniture's picture: by its id, or by the engine piece it draws (older ids such as bean-bag draw seat.bean). */
const FURNITURE_PICS = SHOP_PICTURES.furniture as Record<string, string>;
export function furniturePic(id: string): string | undefined {
  const f = findFurniture(id);
  return FURNITURE_PICS[id] ?? (f ? FURNITURE_PICS[`${f.fits}.${f.piece}`] : undefined);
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

/** The page's header: what the page adds (trend, home, tokens) and the cash.
 *  v0.9: Back ("‹ Map") and the shop's name are in the window's own title bar (PanelFrame), so the
 *  page has one header; the name stays here for screen readers. `onBack` is kept for the shops' calls. */
export function ShopHeader({ title, children }: { title: string; onBack?: () => void; children?: ReactNode }) {
  return (
    <div className="cs-hd">
      <h1 className="cs-sr">{title}</h1>
      <span className="cs-sp" />
      {children}
      <CashChip />
    </div>
  );
}

/** The player's cash, always in a shop's header (the status row is covered while shopping on a big screen).
 *  When it changes, the change floats up beside it for a moment, so a purchase is never missed. */
function CashChip() {
  const cash = useGameState().player.money;
  const was = useRef(cash);
  const [change, setChange] = useState<{ n: number; key: number } | null>(null);
  useEffect(() => {
    if (cash === was.current) return;
    setChange({ n: cash - was.current, key: Date.now() });
    was.current = cash;
    const t = window.setTimeout(() => setChange(null), 2600);
    return () => window.clearTimeout(t);
  }, [cash]);
  return (
    <span className="cs-cash" aria-label={`${tx('Cash', 'Uang')} ${formatMoney(cash)}`}>
      <Icon name="money" size={20} /><b>{formatMoney(cash)}</b>
      {change && <span key={change.key} className={`cs-cashdelta ${change.n < 0 ? 'cs-down' : 'cs-up'}`} aria-live="polite">{change.n < 0 ? '−' : '+'}{formatMoney(Math.abs(change.n))}</span>}
    </span>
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
/** The big buy button. `cost` (by default the price) is what it takes from the player's cash: when they
 *  cannot afford it, a red tag on the button says how much is missing, so a greyed button is never a mystery. */
export function Gel({ onClick, disabled = false, children, price, cost = price }: { onClick: () => void; disabled?: boolean; children: ReactNode; price?: number; cost?: number }) {
  const cash = useGameState().player.money;
  const short = cost !== undefined && cost > cash ? cost - cash : 0;
  return (
    <button type="button" className={`cs-gel ${short ? 'cs-poorgel' : ''}`} onClick={onClick} disabled={disabled}>
      {children}{price !== undefined && <b>{formatMoney(price)}</b>}
      {short > 0 && <span className="cs-short">{tx(`Need ${formatMoney(short)} more`, `Kurang ${formatMoney(short)}`)}</span>}
    </button>
  );
}

/** A card's price: red when the player cannot afford it right now (same size, so nothing moves). */
export function Price({ n, className = '' }: { n: number; className?: string }) {
  const cash = useGameState().player.money;
  return <span className={`cs-pr ${n > cash ? 'cs-poor' : ''} ${className}`}>{money(n)}</span>;
}

/** A small labelled fact (Goes in, Upkeep…). */
export function Fact({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  // The value and its little extras (a change, the current price) share one line, so every fact box has the same two rows.
  return <div className={`cs-fact ${className}`}><small>{label}</small><span className="cs-fval">{children}</span></div>;
}

/** A price, or Free. */
export const money = (n: number): string => (n === 0 ? tx('Free', 'Gratis') : formatMoney(n));

/** A store's own moving place from the scene engine (shoppers, staff, light by day slot), in the same fixed
 *  3 : 2 stage, with the player in it, standing on the floor with their shadow. Without a `pose` the player
 *  wanders (click the floor to walk); with one they stand at `offset` and hold it (the clothing store's try-on).
 *  `wardrobe` dresses them in something else than what they wear (trying clothes on). */
export function ShopScene({ place: id, label, pose, offset, wardrobe, className = '', children }: {
  place: string; label: string; pose?: readonly [string, string]; offset?: number;
  wardrobe?: Parameters<typeof kitWardrobe>[0]; className?: string; children?: ReactNode;
}) {
  const state = useGameState();
  const place = usePlace(state, findHome(state.owned.homeId), id);
  const motion = useUiSettings().motion !== 'off';
  const worn = wardrobe ?? state.wardrobe.equipped;
  const character = useMemo(() => rigCharacter(state.look, kitWardrobe(worn)) as RigCharacter, [state.look, worn]);
  const actors: ActorSpec[] = useMemo(() => [{
    key: 'me', character, offset,
    mode: pose ? { kind: 'pose', pose: pose[0], expression: pose[1] } : { kind: 'wander' },
  }], [character, pose, offset]);
  return (
    <div className={`cs-stage cs-fixed cs-live ${className}`}>
      <SceneView place={place} actors={actors} motion={motion} label={label} fit="cover" walkOnClick={!pose} />
      {children}
    </div>
  );
}

/** How tall the pinned name is (px, .cs-pinned in shops-layout.css). */
const PIN_ROW = 38;

/**
 * Phones, upright (ADR-088): the shelves are below the picked piece, so picking one far down used to show nothing.
 * While the shelves are scrolled to, the piece's name and its buy row stay at the top of the page (the first window
 * is sticky, moved up by the rest of its height: --cs-pin). Tapping the name goes back up to its picture.
 */
export function ShopPin() {
  const ref = useRef<HTMLDivElement>(null);
  const [name, setName] = useState('');
  useEffect(() => {
    const page = ref.current?.parentElement;
    if (!page) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const left = page.querySelector<HTMLElement>('.cs-left');
      const row = left?.querySelector<HTMLElement>('.cs-actions');
      if (!left || !row) { page.classList.remove('is-pinned'); return; }
      // Layout distances (not affected by how far the window is stuck): the buy row's top inside the window.
      const above = row.getBoundingClientRect().top - left.getBoundingClientRect().top - PIN_ROW + 6;
      const top = -Math.max(0, Math.round(above));
      if (page.style.getPropertyValue('--cs-pin') !== `${top}px`) page.style.setProperty('--cs-pin', `${top}px`);
      page.classList.toggle('is-pinned', page.scrollTop > -top);
      setName(left.querySelector('h2')?.textContent ?? tx('Your outfit', 'Bajumu'));
    };
    const soon = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const size = new ResizeObserver(soon);
    size.observe(page);
    const change = new MutationObserver(soon);
    change.observe(page, { subtree: true, childList: true, characterData: true });
    page.addEventListener('scroll', soon, { passive: true });
    soon();
    return () => { size.disconnect(); change.disconnect(); page.removeEventListener('scroll', soon); cancelAnimationFrame(frame); };
  }, []);
  const up = () => ref.current?.parentElement?.scrollTo({ top: 0, behavior: 'smooth' });
  return <div ref={ref} className="cs-pinwrap"><button type="button" className="cs-pinned" onClick={up}><span>{name}</span><em>{tx('See it ↑', 'Lihat ↑')}</em></button></div>;
}

/** Back from an item's preview to the store's own scene (top right of a stage). */
export function StoreViewButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="cs-over" style={{ right: 12, top: 12 }}>
      <button type="button" className="cs-glassp cs-storeview" onClick={onClick}><Icon name="map" size={18} />{tx('Store view', 'Lihat toko')}</button>
    </div>
  );
}
