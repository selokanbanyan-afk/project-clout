import './Tabs.css';

import { useRef, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { useScrollTopOn } from '../utils/scrollTop';

type TabsProps<T extends string> = {
  /** v0.9: with an icon, the tab stacks icon over label (easier to hit on a phone). */
  tabs: { key: T; label: string; icon?: IconName; count?: number; /** v0.9 (ADR-087): this time of day helps what is in here. */ mark?: string; /** v0.9 (ADR-106): not open yet: dark with a lock; a tap calls `onLocked` instead. */ lock?: string }[];
  active: T;
  onChange: (key: T) => void;
  onLocked?: (key: T) => void;
  /** M13: each tab gets data-tut="<prefix>.<key>" so Brian's pointer can find it. */
  tutPrefix?: string;
};

/**
 * A row of text tabs; the active one is underlined.
 *   <Tabs tabs={[{key:'a', label:'A'}]} active={tab} onChange={setTab} />
 */
export function Tabs<T extends string>({ tabs, active, onChange, onLocked, tutPrefix }: TabsProps<T>) {
  // A new tab starts at the top (utils/scrollTop.ts).
  const bar = useRef<HTMLDivElement>(null);
  useScrollTopOn(bar, active);
  return (
    <div ref={bar} className={`tabs ${tabs.some((t) => t.icon) ? 'tabs--icons' : ''}`} role="tablist" style={{ ['--tab-i' as string]: Math.max(0, tabs.findIndex((t) => t.key === active)), ['--tab-n' as string]: tabs.length }}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={tab.key === active}
          className={`tab ${tab.key === active ? 'on' : ''} ${tab.lock ? 'is-shut-part' : ''}`}
          title={tab.lock}
          data-tut={tutPrefix ? `${tutPrefix}.${tab.key}` : undefined}
          onClick={() => (tab.lock ? onLocked?.(tab.key) : onChange(tab.key))}
        >
          {tab.icon && <Icon name={tab.icon} size={16} />}
          {tab.icon ? <span>{tab.label}</span> : tab.label}
          {tab.lock ? <i className="shut__lock" role="img" aria-label={tab.lock}><Icon name="lock" size={16} /></i> : tab.count ? <b className="tab__count">{tab.count}</b> : tab.mark ? <b className="tab__mark" title={tab.mark} aria-label={tab.mark}>▲</b> : null}
        </button>
      ))}
    </div>
  );
}

/**
 * v0.9: what a tab shows. A new tab's content fades in (--motion-tab), moving a few pixels from the
 * side of the tab it came from (Full motion only; Reduced fades; Off cuts). Content that stays on the
 * same tab never replays it.
 *   <TabBody tab={tab} order={['a', 'b']}>{tab === 'a' && …}</TabBody>
 */
export function TabBody({ tab, order, children, className = '' }: { tab: string; order: readonly string[]; children: ReactNode; className?: string }) {
  const last = useRef({ tab, dir: 'none' as 'none' | 'fwd' | 'back' });
  if (last.current.tab !== tab) {
    last.current = { tab, dir: order.indexOf(tab) >= order.indexOf(last.current.tab) ? 'fwd' : 'back' };
  }
  return (
    <div key={tab} className={`tab-body ${className}`} role="tabpanel" data-dir={last.current.dir}>
      {children}
    </div>
  );
}
