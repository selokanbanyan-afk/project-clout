// ─────────────────────────────────────────────────────────────
// FLOW LAYER: shows whichever day-flow screen the game is on.
//
// Unlike panels (which the player opens from the dock), these
// appear by themselves as the day unfolds (SD 9.2):
//   action → mini-game or auto → result → (tier celebration)
//   → event check → … → night moderation → daily tally → next day
// Which one shows is decided by `flow.phase` in the game state.
// `onOpen` lets a screen hand off to a panel (e.g. "Open in Flaunt").
//
// v0.9 transitions:
// - One dim layer (the scrim) stays for the whole run of cards, so
//   going from one card to the next never blinks the room.
// - Each card has a key; a new key is a new card. The old card leaves
//   as a still copy that fades out while the new one rises in (a
//   cross-fade), and the last card fades out with the scrim.
// - A card is placed once and stays there (useSteadyCard, ADR-095).
// - Background motion Off: no copies, no waiting; cards just swap.
// ─────────────────────────────────────────────────────────────

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { PanelRequest } from '../app/panelTypes';
import { useGameState } from '../app/useGameState';
import { useUiSettings } from '../app/uiSettings';
import MOTION from '../assets/ui/motion.json';
import type { FlowState } from '../game/types';
import { ChapterScreen } from './screens/ChapterScreen';
import { CelebrationScreen } from './screens/CelebrationScreen';
import { EventCard } from './screens/EventCard';
import { MiniGameScreen, ModerationScreen } from './screens/MiniGameScreen';
import { MilestoneScreen } from './screens/MilestoneScreen';
import { ModerationPrompt } from './screens/ModerationPrompt';
import { OutingCard } from './screens/OutingCard';
import { ResultCard } from './screens/ResultCard';
import { TallyScreen } from './screens/TallyScreen';
import { setMorning } from '../daytrack/morningState';
import { NightWipe } from './NightWipe';
import { useSteadyCard } from './steadyCard';

const T = MOTION.transitions_v09;

/** Which card a flow state shows: a new key is a new card (it cross-fades in); the same key updates in place. */
export function flowKey(flow: FlowState): string {
  switch (flow.phase) {
    case 'minigame': return `minigame:${flow.actionId}`;
    // Going out: the choice and what came of it are one card.
    case 'outing': return `outing:${flow.outing}`;
    case 'result': return flow.result.outing ? `outing:${flow.result.outing.id}` : `result:${flow.result.actionId}:${flow.result.slots.join('+')}`;
    case 'celebration': return `celebration:${flow.tier}`;
    case 'event': return `event:${flow.eventId}`;
    case 'milestone': return `milestone:${flow.index}`;
    case 'chapter': return `chapter:${flow.id}`;
    case 'tally': return `tally:${flow.tally.day}`;
    default: return flow.phase;
  }
}

function screenFor(flow: FlowState, onOpen: (request: PanelRequest | null) => void): ReactNode {
  switch (flow.phase) {
    case 'minigame':
      return <MiniGameScreen actionId={flow.actionId} />;
    case 'outing':
      return <OutingCard id={flow.outing} />;
    case 'result':
      return flow.result.outing ? <OutingCard id={flow.result.outing.id} result={flow.result} /> : <ResultCard result={flow.result} onOpen={onOpen} />;
    case 'celebration':
      return <CelebrationScreen tier={flow.tier} />;
    case 'event':
      return <EventCard eventId={flow.eventId} chosen={flow.chosen} result={flow.result} onOpen={onOpen} />;
    case 'moderation':
      return <ModerationPrompt />;
    case 'moderating':
      return <ModerationScreen />;
    case 'chapter':
      return <ChapterScreen id={flow.id} />;
    case 'milestone':
      return <MilestoneScreen index={flow.index} />;
    case 'tally':
      return <TallyScreen tally={flow.tally} />;
    case 'idle':
      return null;
  }
}

/** The motion setting in effect right now (read from <html>, so timers never wait in Off). */
export function motionNow(): 'full' | 'reduced' | 'off' {
  const m = document.documentElement.getAttribute('data-motion');
  return m === 'off' || m === 'reduced' ? m : 'full';
}

/**
 * A copy of a card shows its pictures as they last looked: canvases are drawn again, and a mini-game
 * package's shadow root (which cloneNode leaves out) is copied in too.
 */
function copyPictures(from: Element | ShadowRoot, to: Element | ShadowRoot): void {
  const a = from.querySelectorAll('*'), b = to.querySelectorAll('*');
  a.forEach((el, i) => {
    const twin = b[i];
    if (!twin) return;
    if (el instanceof HTMLCanvasElement && twin instanceof HTMLCanvasElement) {
      try { twin.getContext('2d')?.drawImage(el, 0, 0); } catch { /* an empty canvas */ }
    }
    if (el.shadowRoot && !twin.shadowRoot) {
      const root = twin.attachShadow({ mode: 'open' });
      el.shadowRoot.childNodes.forEach((n) => root.append(n.cloneNode(true)));
      copyPictures(el.shadowRoot, root);
    }
  });
}

/** v0.9 (mobile): a leaving copy goes, and its canvases give their memory back now (iOS counts it until they are collected). */
function dropCopy(copy: Element): void {
  const free = (root: Element | ShadowRoot) => root.querySelectorAll('*').forEach((el) => {
    if (el instanceof HTMLCanvasElement) el.width = el.height = 0;
    if (el.shadowRoot) free(el.shadowRoot);
  });
  copy.remove();
  free(copy);
}

export function FlowLayer({ onOpen }: { onOpen: (request: PanelRequest | null) => void }) {
  const { flow, player } = useGameState();
  const { motion } = useUiSettings();
  const open = flow.phase !== 'idle';
  const ghosts = useRef<HTMLDivElement>(null);
  // The scrim stays a moment after the last card, while it fades out.
  const [closing, setClosing] = useState(false);
  const wasOpen = useRef(open);
  // Sleep on the tally: the night passes (a short dark wipe) before the morning shows.
  const [night, setNight] = useState<number | null>(null);
  const lastTallyDay = useRef<number | null>(null);
  // The phase a run of cards started with (the scrim waits for CREATE's flash before a mini-game).
  const first = useRef<string | null>(null);
  if (!open) first.current = null;
  else if (first.current === null) first.current = flow.phase;
  if (flow.phase === 'tally') lastTallyDay.current = flow.tally.day;
  // The night comes straight after the tally: a morning's event or milestone waits until it is over (ADR-076).
  const nightFalls = flow.phase !== 'tally' && lastTallyDay.current !== null && player.day > lastTallyDay.current && motionNow() !== 'off';
  const dark = nightFalls || night !== null;

  useLayoutEffect(() => {
    if (flow.phase === 'tally') return;
    if (nightFalls) { setNight(player.day); setMorning({ night: true }); }
    lastTallyDay.current = null;
  }, [flow.phase, player.day]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => setMorning({ night: false }), []);
  const nightOver = () => { setNight(null); setMorning({ night: false }); };

  useLayoutEffect(() => {
    if (wasOpen.current && !open) {
      const off = motionNow() === 'off';
      if (!off) setClosing(true);
    }
    if (open) setClosing(false);
    wasOpen.current = open;
  }, [open, player.day]);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => setClosing(false), T.flow_close_ms);
    return () => window.clearTimeout(timer);
  }, [closing]);

  // Off: drop any leaving copies at once.
  useEffect(() => { if (motion === 'off') [...(ghosts.current?.children ?? [])].forEach(dropCopy); }, [motion]);

  /** A card left: a still copy of it fades out where it was (pictures included), then goes. */
  const leave = (card: HTMLElement) => {
    const host = ghosts.current;
    if (!host || motionNow() === 'off' || !card.isConnected) return;
    const copy = card.cloneNode(true) as HTMLElement;
    copyPictures(card, copy);
    copy.removeAttribute('role');
    copy.removeAttribute('aria-label');
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('inert', '');
    copy.setAttribute('data-leaving', '');
    copy.style.height = `${card.offsetHeight}px`;
    copy.scrollTop = card.scrollTop;
    host.append(copy);
    // StrictMode (development) runs this cleanup once on a card that stays: then there is nothing to fade.
    queueMicrotask(() => { if (card.isConnected) dropCopy(copy); });
    window.setTimeout(() => dropCopy(copy), T.flow_close_ms + 40);
  };

  const key = open ? flowKey(flow) : null;
  return (
    <>
      {(open || closing) && <div className={`scrim flow-scrim ${open ? '' : 'is-leaving'}`} data-flow={first.current ?? undefined} />}
      {night !== null && <NightWipe key={night} day={night} onDone={nightOver} />}
      <div ref={ghosts} className="flow-ghosts" aria-hidden="true" />
      {open && key && !dark && (
        <FlowCard key={key} phase={flow.phase} onLeave={leave}>
          {screenFor(flow, onOpen)}
        </FlowCard>
      )}
    </>
  );
}

/**
 * One card. Hands a copy of itself to the layer when it goes (its layout effect's cleanup runs
 * before React takes its elements off the page), and stays where it first appeared.
 */
function FlowCard({ phase, onLeave, children }: { phase: string; onLeave: (card: HTMLElement) => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const leave = useRef(onLeave);
  leave.current = onLeave;
  useLayoutEffect(() => {
    const el = box.current;
    return () => {
      const card = el?.firstElementChild as HTMLElement | null;
      if (card) leave.current(card);
    };
  }, []);
  useSteadyCard(box);
  return <div ref={box} className="flow-card" data-flow={phase}>{children}</div>;
}
