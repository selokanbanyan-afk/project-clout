// ─────────────────────────────────────────────────────────────
// APP (v0.6): the game screen, laid out as the UI Design chat's boards
// lay it out (styles/e2.css). One grid, re-flowed for each size:
//
//   bar    – browser bar: address, Theme, Settings      (src/shell/)
//   hud    – profile badge, resource wells, Goals       (src/shell/)
//   day    – the day card: slots, the one primary action (src/daytrack/)
//   stage  – the Studio window, as wide as the room      (src/world/)
//   nav    – Studio · Action · Flaunt · Map · Team       (src/dock/)
//
// Over the grid: the open panel (src/panels/), the phone Menu, the day
// flow (src/flow/), confirmations and the toast.
//
// App owns one piece of interface state: which panel is open (null =
// the Studio). The day flow is game state, not navigation.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Toast } from '../components/Toast';
import { ConfirmHost } from '../components/ConfirmDialog';
import { DayPanel } from '../daytrack/DayPanel';
import { Dock, type DockItem } from '../dock/Dock';
import { findHome } from '../data/homes';
import { FlowLayer } from '../flow/FlowLayer';
import { DAY_SLOTS } from '../config/gameConfig';
import { NIGHT_INDEX, newFeedCount, slotsLeft } from '../game/selectors';
import { unreadThreads } from '../game/inbox';
import { PanelFrame } from '../panels/PanelFrame';
import { BrowserBar, Hud, MenuSheet } from '../shell/Shell';
import { StudioScene, type StudioTarget } from '../world/StudioScene';
import { useStudioPreview } from './studioPreview';
import type { Activity } from '../character/CharacterView';

/** What the Studio character does (M10 expansion): idles, and uses the phone while Action is open. */
const IDLE: Activity = { kind: 'idle' };
const PHONE: Activity = { kind: 'phone' };
import type { PanelRequest } from './panelTypes';
import { PANELS, findPanel } from './panels';
import { useGameState } from './useGameState';
import { usePortraitBackfill } from '../character/portrait';
import { useTownPreload } from '../panels/Map/townPreload';
import { useFront } from './front';
import { confirmLeaveCreator } from './newGame';
import { TitleScreen } from '../story/TitleScreen';
import { Bridge, ColdOpen } from '../story/ColdOpen';
import { TutorialLayer } from '../story/TutorialLayer';
import { BRIDGE } from '../data/story/coldOpen';
import { hideTitle } from './front';
import { tutorialSignal } from '../game/commands';

const STUDIO_KEY = 'studio';

/** Ambient motion pauses during mini-games, events and the tally, and when the tab is hidden (S6). */
const PAUSE_PHASES = new Set(['minigame', 'moderating', 'event', 'tally']);
const subscribeVisibility = (cb: () => void) => { document.addEventListener('visibilitychange', cb); return () => document.removeEventListener('visibilitychange', cb); };
const isHidden = () => document.hidden;

/** Clicking something in the Studio opens the same panel its system uses (Bible 4.7). */
function requestFor(target: StudioTarget): PanelRequest {
  switch (target.kind) {
    case 'character':
      return { id: 'style' };
    case 'equipment':
      return { id: 'map', store: 'equipment' };
    case 'slot':
      return { id: 'home', tab: 'furnish', slot: target.slot };
    case 'pet':
      return { id: 'home', tab: 'pets' };
  }
}

/** Touch sizing (44 px controls): a coarse pointer, or a box small enough to be a tablet or phone. */
function useTouchSizing(): boolean {
  const read = () => window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 840 || window.innerHeight < 480;
  const [touch, setTouch] = useState(read);
  useEffect(() => {
    const on = () => setTouch(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return touch;
}

const A_OR_AN = (word: string) => (/^[aeiou]/i.test(word) ? 'an' : 'a');

const SCENE_LAYERS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function App() {
  const state = useGameState();
  usePortraitBackfill(state);
  useTownPreload(state.player.day);
  const [request, setRequest] = useState<PanelRequest | null>(null);
  const [menu, setMenu] = useState(false);
  const preview = useStudioPreview();
  const panel = findPanel(request?.id);
  // What kind of view is open, and what was open before it: the stylesheet animates the change
  // (a full screen unrolls from the address bar; the Studio and the side column settle back in).
  const presentation = panel?.presentation ?? 'studio';
  const kind = presentation === 'studio' || presentation === 'sheet' ? presentation : 'full';
  const from = useRef({ now: kind, was: 'none' });
  if (from.current.now !== kind) from.current = { now: kind, was: from.current.now };
  const touch = useTouchSizing();
  const front = useFront();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // The creator leaves only through Back to title (it asks first; M13 C4).
      if (event.key === 'Escape') setRequest((r) => (r?.id === 'creator' ? r : null));
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const open = (r: PanelRequest | null) => { setMenu(false); setRequest(r); };
  // Closing: a store goes back to the town map (not the Studio); the Creator asks first; anything else closes.
  const closePanel = () => {
    if (request?.id === 'map' && request.store) open({ id: 'map' });
    else if (request?.id === 'creator') confirmLeaveCreator(() => open(null));
    else open(null);
  };

  // M13: Brian's tutorial hears which panel opens and closes (open:flaunt, close:goals…).
  const shownPanel = useRef<string | null>(null);
  useEffect(() => {
    const id = request?.id ?? null;
    if (shownPanel.current === id) return;
    if (shownPanel.current) tutorialSignal(`close:${shownPanel.current}`);
    if (id) tutorialSignal(`open:${id}`);
    shownPanel.current = id;
  }, [request?.id]);

  const dockItems: DockItem[] = [
    { key: STUDIO_KEY, label: 'Studio', icon: 'studio' },
    ...PANELS.filter((p) => p.placement === 'dock').map((p) => ({
      key: p.id,
      label: p.label,
      icon: p.icon,
      // M11 S3: unread Inbox threads, as the Inbox tab shows; new posts when nothing is unread.
      badge: p.id === 'flaunt' ? unreadThreads(state) || newFeedCount(state) : undefined,
    })),
  ];
  // Panels opened from the Studio (Style, Home) belong to the Studio for highlighting.
  const activeKey = request && panel?.placement === 'dock' ? request.id : STUDIO_KEY;

  const hidden = useSyncExternalStore(subscribeVisibility, isHidden, () => false);
  const paused = hidden || PAUSE_PHASES.has(state.flow.phase);
  const PanelContent = panel?.component;
  const home = findHome(state.owned.homeId);

  // The Action window names the slot it fills ("Choose a morning action"), as on the boards.
  const slot = DAY_SLOTS[state.day.slotIndex];
  const canAct = slotsLeft(state) > 0 && !(state.day.slotIndex === NIGHT_INDEX && state.day.moderation === 'scheduled');
  const title = panel?.id === 'action' && slot && canAct ? `Choose ${A_OR_AN(slot)} ${slot.toLowerCase()} action` : panel?.label ?? '';

  return (
    <div className={`game e2 ${touch ? 'touch' : ''}`} data-presentation={presentation} data-from={from.current.was} data-panel={request?.id ?? 'none'} data-front={front ?? undefined} data-motion-paused={paused ? '' : undefined}>
      {/* UI package v4: the scene themes' layered picture (theme-e.css shows it only for Nostalgic, Aero and Metro). */}
      <div className="scene" aria-hidden="true">{SCENE_LAYERS.map((i) => <i key={i} className="scene__layer" />)}</div>
      <div className="bg" aria-hidden="true"><i className="bg-c" /><i className="bg-a" /><i className="bg-b" /><i className="bg-d" /><i className="bg-g" /><i className="bg-e" /></div>

      <div className="app">
        <BrowserBar request={request} onOpen={open} />
        <Hud request={request} onOpen={open} menuOpen={menu} onMenu={() => { setRequest(null); setMenu(!menu); }} />
        <DayPanel onNextAction={() => open({ id: 'action' })} onOpen={open} />
        <StudioScene state={state} home={home} onSelect={(target) => open(requestFor(target))} activity={request?.id === 'action' ? PHONE : IDLE} preview={request?.id === 'action' ? preview : null} />
        <Dock items={dockItems} activeKey={activeKey} onSelect={(key) => open(key === STUDIO_KEY ? null
          // M13 (D1-6): during "It's up! Go look." Flaunt opens on the first post.
          : key === 'flaunt' && state.tutorial.step === 'd1.flaunt' && state.story.firstPost ? { id: 'flaunt', post: state.story.firstPost }
          : { id: key as PanelRequest['id'] })} />
        {/* Open panels are part of the grid (v0.6, ADR-026): a sheet takes the Today card's place beside the Studio;
            a full screen takes everything between the address bar and the navigation. */}
        {panel && request && PanelContent && (
          <>
            {panel.presentation !== 'sheet' && <div className="veil" onClick={closePanel} />}
            <PanelFrame key={request.id} title={title} presentation={panel.presentation} onClose={closePanel}>
              <PanelContent key={`${request.id}-${request.store ?? ''}-${request.tab ?? ''}-${request.slot ?? ''}`} request={request} onOpen={open} />
            </PanelFrame>
          </>
        )}
      </div>

      {menu && <MenuSheet onOpen={open} close={() => setMenu(false)} />}

      {/* M13: the title screen, in front of everything but Settings and confirmations. */}
      {front === 'title' && <TitleScreen onOpen={open} />}
      {front === 'coldOpen' && <ColdOpen onOpen={open} />}
      {front === 'bridge' && <Bridge card={BRIDGE} onNext={hideTitle} />}
      {front === null && request?.id !== 'creator' && <TutorialLayer />}

      {/* The day flow waits behind the title and story screens (a reload mid-result opened it over the title). */}
      {front === null && <FlowLayer onOpen={open} />}
      <ConfirmHost />
      <Toast />
    </div>
  );
}
