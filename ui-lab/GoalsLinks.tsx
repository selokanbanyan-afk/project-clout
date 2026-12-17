// GOALS, WITH LINKS (UI lab): the game's Goals panel, where a goal that names a place
// ("Action → Jobs") opens it. In the game this would be a `to` request beside each
// goal's hint in data/goals.ts, and a button in GoalsPanel.tsx.

import { useEffect, useRef } from 'react';
import type { PanelProps, PanelRequest } from '../src/app/panelTypes';
import { GoalsPanel } from '../src/panels/Goals/GoalsPanel';

const PLACES: [RegExp, PanelRequest][] = [
  [/Action → Content/, { id: 'action', tab: 'content' }], [/Action → Jobs/, { id: 'action', tab: 'jobs' }], [/Night → Moderate/, { id: 'action', tab: 'moderation' }],
  [/Clothing store/, { id: 'map', store: 'clothing' }], [/Map → Equipment/, { id: 'map', store: 'equipment' }], [/Real-Estate Office/, { id: 'map', store: 'realestate' }],
  [/· Team$/, { id: 'team' }], [/in Flaunt$/, { id: 'flaunt', tab: 'discover' }],
];
const placeOf = (card: Element | null) => PLACES.find(([hint]) => hint.test(card?.querySelector('.small.muted')?.textContent ?? ''))?.[1];

export function GoalsLinks(props: PanelProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    for (const card of box.current?.querySelectorAll<HTMLElement>('.reward') ?? []) if (placeOf(card)) { card.classList.add('goes'); card.tabIndex = 0; card.setAttribute('role', 'button'); }
  });
  const go = (target: EventTarget) => { const to = placeOf((target as Element).closest('.reward.goes')); if (to) props.onOpen(to); };
  return <div ref={box} style={{ display: 'contents' }} onClick={(e) => go(e.target)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') go(e.target); }}><GoalsPanel {...props} /></div>;
}
