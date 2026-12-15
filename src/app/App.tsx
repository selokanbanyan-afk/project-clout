// ─────────────────────────────────────────────────────────────
// APP: puts the independent layers on screen, bottom to top:
//
//   1. World     – the Studio, always present         (src/world/)
//   2. Day track – slots, Next action, Sleep          (src/daytrack/)
//   3. Panels    – opened from the dock or the Studio (src/panels/)
//   4. Top bar   – profile badge + HUD                (src/profile/, src/hud/)
//   5. Dock      – Studio · Action · Flaunt · Map · Team (src/dock/)
//   6. Flow      – the day's steps, driven by game state (src/flow/)
//   7. Toast     – short messages, e.g. after buying something
//
// App owns one piece of interface state: which panel is open
// (null = the Studio). The day flow is game state, not navigation.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { Toast } from '../components/Toast';
import { DayTrack } from '../daytrack/DayTrack';
import { Dock, type DockItem } from '../dock/Dock';
import { findHome } from '../data/homes';
import { FlowLayer } from '../flow/FlowLayer';
import { newFeedCount } from '../game/selectors';
import { Hud } from '../hud/Hud';
import { PanelFrame } from '../panels/PanelFrame';
import { ProfileBadge } from '../profile/ProfileBadge';
import { StudioScene, type StudioTarget } from '../world/StudioScene';
import type { PanelRequest } from './panelTypes';
import { PANELS, findPanel } from './panels';
import { useGameState } from './useGameState';
import './App.css';

const STUDIO_KEY = 'studio';

/** Clicking something in the Studio opens the same panel its system uses (Bible 4.7). */
function requestFor(target: StudioTarget): PanelRequest {
  switch (target.kind) {
    case 'character':
      return { id: 'style' };
    case 'equipment':
      return { id: 'map', store: 'equipment' };
    case 'anchor':
      return { id: 'home', tab: 'furnish', anchor: target.anchor };
    case 'pet':
      return { id: 'home', tab: 'pets' };
  }
}

export function App() {
  const state = useGameState();
  const [request, setRequest] = useState<PanelRequest | null>(null);
  const panel = findPanel(request?.id);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setRequest(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const dockItems: DockItem[] = [
    { key: STUDIO_KEY, label: 'Studio', icon: 'studio' },
    ...PANELS.filter((p) => p.placement === 'dock').map((p) => ({
      key: p.id,
      label: p.label,
      icon: p.icon,
      badge: p.id === 'flaunt' ? newFeedCount(state) : undefined,
    })),
  ];
  // Panels opened from the Studio (Style, Home) belong to the Studio for highlighting.
  const activeKey = request && panel?.placement === 'dock' ? request.id : STUDIO_KEY;

  const PanelContent = panel?.component;
  const home = findHome(state.owned.homeId);

  return (
    <div className="game" data-presentation={panel?.presentation ?? 'studio'} data-panel={request?.id ?? 'none'}>
      <div className="game__world">
        <StudioScene state={state} home={home} onSelect={(target) => setRequest(requestFor(target))} />
      </div>

      {(!panel || panel.presentation === 'sheet') && <DayTrack onNextAction={() => setRequest({ id: 'action' })} />}

      {panel && request && PanelContent && (
        <PanelFrame title={panel.label} presentation={panel.presentation} onClose={() => setRequest(null)}>
          <PanelContent key={`${request.id}-${request.store ?? ''}-${request.tab ?? ''}-${request.anchor ?? ''}`} request={request} onOpen={setRequest} />
        </PanelFrame>
      )}

      <div className="game__top">
        <ProfileBadge onOpen={() => setRequest({ id: 'profile' })} active={request?.id === 'profile' || request?.id === 'settings'} />
        <Hud />
        {/* Milestone 6: Goals (wireframe button; where it lives is OPEN). */}
        <button type="button" className="text-button" onClick={() => setRequest({ id: 'goals' })} aria-pressed={request?.id === 'goals'}>
          Goals{state.progress.request ? ' · 1 message' : ''}
        </button>
      </div>
      <Dock items={dockItems} activeKey={activeKey} onSelect={(key) => setRequest(key === STUDIO_KEY ? null : { id: key as PanelRequest['id'] })} />
      <FlowLayer onOpen={setRequest} />
      <Toast />
    </div>
  );
}
