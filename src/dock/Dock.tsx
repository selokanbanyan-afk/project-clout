// ─────────────────────────────────────────────────────────────
// DOCK: the bottom-centred main navigation.
//   Studio · Action · Flaunt · Map · Team   (SD "Main navigation")
//
// The dock doesn't know which panels exist. App gives it a list
// of items and tells it which one is active; the dock just draws
// them and reports clicks. An item can carry a badge (Flaunt's
// count of new feed items, SD 2.6).
// ─────────────────────────────────────────────────────────────

import { Icon, type IconName } from '../components/Icon';
import './Dock.css';

export type DockItem = {
  key: string;
  label: string;
  icon: IconName;
  badge?: number;
};

type DockProps = {
  items: DockItem[];
  activeKey: string;
  onSelect: (key: string) => void;
};

export function Dock({ items, activeKey, onSelect }: DockProps) {
  return (
    <nav className="dock" aria-label="Main navigation">
      {items.map((item) => {
        const active = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            className={`dock__button ${active ? 'is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelect(item.key)}
          >
            <span className="dock__icon">
              <Icon name={item.icon} />
              {item.badge ? <span className="dock__badge" aria-label={`${item.badge} new`}>{item.badge > 9 ? '9+' : item.badge}</span> : null}
            </span>
            <span className="dock__label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
