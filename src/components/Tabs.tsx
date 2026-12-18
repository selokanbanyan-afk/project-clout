import './Tabs.css';

import { useRef } from 'react';
import { useScrollTopOn } from '../utils/scrollTop';

type TabsProps<T extends string> = {
  tabs: { key: T; label: string }[];
  active: T;
  onChange: (key: T) => void;
  /** M13: each tab gets data-tut="<prefix>.<key>" so Brian's pointer can find it. */
  tutPrefix?: string;
};

/**
 * A row of text tabs; the active one is underlined.
 *   <Tabs tabs={[{key:'a', label:'A'}]} active={tab} onChange={setTab} />
 */
export function Tabs<T extends string>({ tabs, active, onChange, tutPrefix }: TabsProps<T>) {
  // A new tab starts at the top (utils/scrollTop.ts).
  const bar = useRef<HTMLDivElement>(null);
  useScrollTopOn(bar, active);
  return (
    <div ref={bar} className="tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={tab.key === active}
          className={`tab ${tab.key === active ? 'on' : ''}`}
          data-tut={tutPrefix ? `${tutPrefix}.${tab.key}` : undefined}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
