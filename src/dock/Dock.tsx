// ─────────────────────────────────────────────────────────────
// DOCK: the bottom-centred main navigation.
//   Studio · Action · Flaunt · Map · Team   (SD tx('Main navigation', 'Navigasi utama'))
//
// The dock doesn't know which panels exist. App gives it a list
// of items and tells it which one is active; the dock just draws
// them and reports clicks. An item can carry a badge (Flaunt's
// count of new feed items, SD 2.6).
// ─────────────────────────────────────────────────────────────

import { Icon, type IconName } from '../components/Icon';
import { tx } from '../text/language';

export type DockItem = {
  key: string;
  label: string;
  icon: IconName;
  badge?: number;
  /** v0.9 (ADR-104): something new there today, without a count (the Map's town find). */
  dot?: boolean;
  /** v0.9 (ADR-106): not open yet: dark with a lock; a tap says what opens it. */
  lock?: string;
};

type DockProps = {
  items: DockItem[];
  activeKey: string;
  onSelect: (key: string) => void;
};

export function Dock({ items, activeKey, onSelect }: DockProps) {
  // E navigation (styles/e2.css): a taskbar across the whole bottom on wide screens, a bottom bar on
  // phones, a rail on a phone held sideways. Five items, always labelled, always in the same order.
  return (
    <nav className="nav" aria-label={tx('Main navigation', 'Navigasi utama')} style={{ ['--i' as string]: Math.max(0, items.findIndex((item) => item.key === activeKey)) }}>
      {/* The selection is one plate that slides between the five items */}
      <span className="ind" aria-hidden="true" />
      {items.map((item) => {
        const active = item.key === activeKey;
        return (
          <button key={item.key} type="button" className={`navi ${active ? 'on' : ''} ${item.lock ? 'is-shut-part' : ''}`} title={item.lock} data-tut={`nav.${item.key}`} aria-current={active ? 'page' : undefined} onClick={() => onSelect(item.key)}>
            <Icon name={item.icon} size={32} />
            <span>{item.label}</span>
            {item.lock ? <i className="shut__lock" role="img" aria-label={`${tx('Locked', 'Terkunci')}: ${item.lock}`}><Icon name="lock" size={16} /></i> : item.badge ? <span className="cnt" aria-label={`${item.badge} ${tx('new', 'baru')}`}>{item.badge > 9 ? '9+' : item.badge}</span> : item.dot ? <span className="cnt" aria-label={tx('Something new today', 'Ada yang baru hari ini')}>!</span> : null}
          </button>
        );
      })}
    </nav>
  );
}
