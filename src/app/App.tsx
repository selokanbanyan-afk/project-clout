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
import { TodayButton, TodayWindow, noteCards, useTodayNotes } from '../daytrack/TodayNotes';
import { MorningNews } from '../daytrack/MorningNews';
import { Dock, type DockItem } from '../dock/Dock';
import { findAction } from '../data/actions';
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
import { backLabel, backTarget, withFrom } from './navHistory';
import { NAV_MS, navMs, usePresence } from '../components/navMotion';
import { STORE_NAMES, STORE_SHORT } from '../panels/Map/MapPanel';
import { useGameState } from './useGameState';
import { usePortraitBackfill } from '../character/portrait';
import { useTownPreload } from '../panels/Map/townPreload';
import { useFront } from './front';
import { confirmLeaveCreator } from './newGame';
import { TitleScreen } from '../story/TitleScreen';
import { Bridge, ColdOpen } from '../story/ColdOpen';
import { TutorialLayer } from '../story/TutorialLayer';
import { FrontCurtain } from '../story/FrontCurtain';
import { GameLoader, MenuLoader } from '../story/LoadingScreen';
import { BRIDGE } from '../data/story/coldOpen';
import { hideTitle } from './front';
import { playCue } from '../audio/engine';
import { FirstTimeHost } from '../components/FirstTime';
import { PopTips } from '../components/PopTips';
import { LikesTicker } from './LikesTicker';
import { PlacesWatch } from './PlacesWatch';
import { GoalPop } from '../components/GoalPop';
import { setOpenPanel } from '../audio/director';
import { tutorialSignal } from '../game/commands';
import { tx } from '../text/language';
import { term } from '../text/terms';
import { tutorialActive } from '../game/tutorial';
import { PartHost } from '../components/PartWindow';
import { showPart } from '../components/partTopic';
import { closedBy, lockLine, partLock } from '../game/features';
import { townFind } from '../game/townFinds';
import { keepQuiet } from '../utils/calm';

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
    case 'reputation':
      return { id: 'flaunt', tab: 'stats' };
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

/** Phones and upright tablets: a sheet takes the Studio's place (styles/e2-build.css), it doesn't sit beside it. */
const sheetsCover = () => window.matchMedia?.('(max-width: 839px), (max-height: 479px)').matches ?? false;

const A_OR_AN = (word: string) => (/^[aeiou]/i.test(word) ? 'an' : 'a');

/** The three kinds of view (v0.9): the Studio, a sheet beside it, or a full screen over it. */
type ViewKind = 'studio' | 'sheet' | 'full';
function kindOf(r: PanelRequest | null): ViewKind {
  const presentation = findPanel(r?.id)?.presentation;
  return !presentation ? 'studio' : presentation === 'sheet' ? 'sheet' : 'full';
}
/** A panel on its way out: kept for its fade (navigation v0.9). */
type Leaving = { key: string; request: PanelRequest; mode: 'close' | 'swap' };
/** What a panel is called in its title bar and on a Back button that returns to it. */
function labelOf(r: PanelRequest): string {
  if (r.id === 'map' && r.store) return STORE_SHORT[r.store];
  return findPanel(r.id)?.label ?? '';
}

const SCENE_LAYERS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function App() {
  const state = useGameState();
  usePortraitBackfill(state);
  useTownPreload(state.player.day);
  const [request, setRequest] = useState<PanelRequest | null>(null);
  // v0.9 transitions: the open panel's instance (its React key) and how it arrived, and the panels
  // still on screen while they leave (kept for their fade, then removed; at once with motion Off).
  const current = useRef<PanelRequest | null>(null);
  const instance = useRef({ key: 'p0', enter: 'open' as 'open' | 'swap', n: 0 });
  const [leaving, setLeaving] = useState<Leaving[]>([]);
  const [menu, setMenu] = useState(false);
  const menuShown = usePresence(menu, NAV_MS.popoverClose);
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

  /** Every panel change goes through here: it decides how the change looks (navigation v0.9). */
  const showPanel = (next: PanelRequest | null) => {
    const prev = current.current;
    current.current = next;
    if (prev?.id !== next?.id) {
      keepQuiet(600); // ADR-115: pictures and other work that can wait let it open first
      // Same kind of view (sheet → sheet, full → full): the new panel fades in over the old one.
      // Another kind: the old one fades out and the new one unrolls.
      const swap = Boolean(prev && next && kindOf(prev) === kindOf(next));
      // v0.9: its sound (audio/engine.ts; the button's own tap steps aside for it).
      // Back to where it came from sounds like closing; anything new sounds like opening.
      const back = !next || (prev?.from && prev.from !== 'menu' && prev.from.id === next.id);
      playCue(back ? 'close' : swap ? 'swap' : 'open');
      if (prev) {
        const ms = navMs(swap ? (kindOf(next) === 'full' ? NAV_MS.screen : NAV_MS.sheet) : NAV_MS.sheetClose);
        if (ms > 0) {
          const out: Leaving = { key: instance.current.key, request: prev, mode: swap ? 'swap' : 'close' };
          setLeaving((list) => [...list.filter((l) => l.request.id !== next?.id), out]);
          // Removed when its fade ends (PanelFrame onLeft): a heavy panel opening can start the fade late.
          // The timer is only a fallback, so nothing stays if the animation never runs.
          window.setTimeout(() => dropLeaving(out), ms * 2 + 400);
        }
      }
      if (next) {
        const n = instance.current.n + 1;
        instance.current = { key: `p${n}`, enter: swap ? 'swap' : 'open', n };
        setLeaving((list) => (list.some((l) => l.request.id === next.id) ? list.filter((l) => l.request.id !== next.id) : list));
      }
    }
    setRequest(next);
  };
  const dropLeaving = (out: Leaving) => setLeaving((list) => (list.includes(out) ? list.filter((l) => l !== out) : list));
  // ADR-106: a part that isn't open yet has no way in, wherever the button is: its window says what opens it.
  const open = (r: PanelRequest | null) => {
    const shut = r && closedBy(state, r);
    if (shut) { showPart(shut); return; }
    setMenu(false); showPanel(r);
  };
  /** A panel (or a popover over it) opening another: Back returns to the one it came from. */
  const openFrom = (r: PanelRequest | null) => open(withFrom(current.current, r));
  // Closing (X, Back, Escape, the dimmed edge): back to where the panel was opened from (a store goes
  // back to the town; app/navHistory.ts), else the Studio. The Creator asks first.
  const closePanel = () => {
    const r = current.current;
    if (r?.id === 'creator') { confirmLeaveCreator(() => open(null)); return; }
    const target = backTarget(r);
    if (target.to === 'menu') { showPanel(null); setMenu(true); }
    else open(target.to === 'panel' ? target.request : null);
  };
  const close = useRef(closePanel);
  close.current = closePanel;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Escape goes the same way as X. Windows in front (Modal, popovers, the Menu) and a panel's own
      // sub-view Back (BackButton.useBackKey) hear it first. The creator leaves only through Back to title (M13 C4).
      if (event.key !== 'Escape' || !current.current || current.current.id === 'creator') return;
      close.current();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // v0.9: the music follows the open panel (the Map has its own track; audio/director.ts).
  useEffect(() => setOpenPanel(request?.id ?? null), [request?.id]);

  // M13: Brian's tutorial hears which panel opens and closes (open:flaunt, close:goals…).
  const shownPanel = useRef<string | null>(null);
  useEffect(() => {
    const id = request?.id ?? null;
    if (shownPanel.current === id) return;
    if (shownPanel.current) tutorialSignal(`close:${shownPanel.current}`);
    if (id) tutorialSignal(`open:${id}`);
    shownPanel.current = id;
  }, [request?.id]);

  // "Back out" of a mini-game: the Action window comes back as it was (the post's setup is still in its draft).
  const lastFlow = useRef(state.flow);
  useEffect(() => {
    const was = lastFlow.current;
    lastFlow.current = state.flow;
    if (state.flow.phase !== 'idle' || was.phase !== 'minigame' || was.started || request) return;
    const kindOfAction = findAction(was.actionId)?.kind;
    const tab = kindOfAction === 'job' ? 'jobs' : kindOfAction === 'special' ? 'special' : 'content';
    if (state.tutorial.step === 'done') open({ id: 'action', tab });
  }, [state.flow]); // eslint-disable-line react-hooks/exhaustive-deps

  // ADR-115: the notification cards, once for both their places (the side column, or a phone's Today button and window).
  const [today, setToday] = useState(false);
  const notes = useTodayNotes(open, () => setToday(false));

  const dockItems: DockItem[] = [
    { key: STUDIO_KEY, label: 'Studio', icon: 'studio' },
    ...PANELS.filter((p) => p.placement === 'dock').map((p) => ({
      key: p.id,
      label: p.label,
      icon: p.icon,
      // M11 S3: unread Inbox threads, as the Inbox tab shows; new posts when nothing is unread.
      badge: p.id === 'flaunt' ? unreadThreads(state) || newFeedCount(state) : undefined,
      lock: (() => { const part = closedBy(state, { id: p.id }); return part && lockLine(partLock(state, part)!); })(),
      dot: p.id === 'map' && !tutorialActive(state) && Boolean(townFind(state)),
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
  // v0.9: a store inside the Map is titled with its name (the shop page no longer repeats it).
  const titleFor = (r: PanelRequest) => (r.id === 'action' && slot && canAct ? tx(`Choose ${A_OR_AN(slot)} ${slot.toLowerCase()} action`, `Pilih aksi ${term(slot).toLowerCase()}`)
    : r.id === 'map' && r.store ? STORE_NAMES[r.store] : findPanel(r.id)?.label ?? '');
  // The open panel last: it sits over a panel fading out beneath it. A leaving panel keeps its key, so it is the same
  // instance (its step, scroll and draft) while it fades.
  const frames = [
    ...leaving.map((l) => ({ key: l.key, request: l.request, leaving: l.mode as Leaving['mode'] | undefined, out: l as Leaving | undefined })),
    ...(request && panel ? [{ key: instance.current.key, request, leaving: undefined, out: undefined }] : []),
  ];
  const noop = () => {};
  /** Tapping the dock item that is already open takes that panel back to its first screen (v0.9). */
  const reopen = (key: PanelRequest['id']) => (request?.id === key && !request.from
    ? { id: key, tab: key === 'map' ? undefined : request.tab, reset: (request.reset ?? 0) + 1 }
    : { id: key });

  return (
    <div className={`game e2 ${touch ? 'touch' : ''}`} data-presentation={presentation} data-from={from.current.was} data-panel={request?.id ?? 'none'} data-front={front ?? undefined} data-motion-paused={paused ? '' : undefined}>
      {/* UI package v4: the scene themes' layered picture (theme-e.css shows it only for Nostalgic, Aero and Metro). */}
      <div className="scene" aria-hidden="true">{SCENE_LAYERS.map((i) => <i key={i} className="scene__layer" />)}</div>
      <div className="bg" aria-hidden="true"><i className="bg-c" /><i className="bg-a" /><i className="bg-b" /><i className="bg-d" /><i className="bg-g" /><i className="bg-e" /></div>

      {/* While a card of the day flow is up, nothing behind it can be reached (Tab, screen readers). */}
      <div className="app" inert={front === null && state.flow.phase !== 'idle'}>
        <BrowserBar request={request} onOpen={open} />
        {front === null && <MorningNews studio={request === null} onOpen={open} />}
        <Hud request={request} onOpen={open} onOpenDetail={openFrom} menuOpen={menu} onMenu={() => setMenu(!menu)} />
        <DayPanel onNextAction={() => open({ id: 'action' })} notes={noteCards(notes)} />
        <StudioScene state={state} home={home} onSelect={(target) => open(requestFor(target))} activity={request?.id === 'action' ? PHONE : IDLE} preview={request?.id === 'action' ? preview : null} covered={kind === 'full' || (kind === 'sheet' && sheetsCover())}>
          <TodayButton cards={notes} onClick={() => setToday(true)} />
        </StudioScene>
        {today && request === null && front === null && <TodayWindow cards={notes} onClose={() => setToday(false)} />}
        <Dock items={dockItems} activeKey={activeKey} onSelect={(key) => open(key === STUDIO_KEY ? null
          // M13 (D1-6): during "It's up! Go look." Flaunt opens on the first post.
          : key === 'flaunt' && state.tutorial.step === 'd1.flaunt' && state.story.firstPost ? { id: 'flaunt', post: state.story.firstPost }
          : reopen(key as PanelRequest['id']))} />
        {/* Open panels are part of the grid (v0.6, ADR-026): a sheet takes the Today card's place beside the Studio;
            a full screen takes everything between the address bar and the navigation. */}
        {panel && request && PanelContent && panel.presentation !== 'sheet' && <div className="veil" onClick={closePanel} />}
        {frames.map((f) => {
          const entry = findPanel(f.request.id);
          if (!entry) return null;
          const Content = entry.component;
          // The Map keeps its town while a store opens over it, so `store` is not part of its key (v0.9).
          const contentKey = `${f.request.id}-${f.request.id === 'map' ? '' : f.request.store ?? ''}-${f.request.tab ?? ''}-${f.request.slot ?? ''}`;
          return (
            <PanelFrame key={f.key} title={titleFor(f.request)} presentation={entry.presentation} onClose={f.leaving ? noop : closePanel}
              back={backLabel(f.request, labelOf)} enter={instance.current.enter} leaving={f.leaving} onLeft={f.out ? () => dropLeaving(f.out!) : undefined}>
              <Content key={contentKey} request={f.request} onOpen={f.leaving ? noop : openFrom} onClose={f.leaving ? noop : closePanel} />
            </PanelFrame>
          );
        })}
      </div>

      {menuShown.value && <MenuSheet onOpen={open} close={() => setMenu(false)} leaving={menuShown.leaving} />}

      {/* v0.9 (ADR-081): the main-menu loader (once, before the title) and the game loader (New Game, Continue). */}
      <MenuLoader />
      {front === 'loading' && <GameLoader />}
      {/* M13: the title screen, in front of everything but Settings and confirmations. */}
      {front === 'title' && <TitleScreen onOpen={open} />}
      {front === 'coldOpen' && <ColdOpen onOpen={open} />}
      {front === 'bridge' && <Bridge card={BRIDGE} onNext={() => hideTitle()} />}
      <PopTips />
      <LikesTicker />
      <PlacesWatch />
      {/* v0.9: the fade-through between front screens (app/front.ts). */}
      <FrontCurtain />
      {front === null && request?.id !== 'creator' && <GoalPop />}
      {front === null && request?.id !== 'creator' && <FirstTimeHost />}
      {front === null && request?.id !== 'creator' && <TutorialLayer />}

      {/* The day flow waits behind the title and story screens (a reload mid-result opened it over the title). */}
      {front === null && <FlowLayer onOpen={open} />}
      <PartHost here={request} still={front !== null} onOpen={(r) => open(r)} />
      <ConfirmHost />
      <Toast />
    </div>
  );
}
