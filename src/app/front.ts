// ─────────────────────────────────────────────────────────────
// THE FRONT (M13): what is shown in front of the game screen.
//
//   'title'    – the title screen: Continue, New Game, Settings. Shown every time the game opens.
//   'coldOpen' – the story before the creator ("Overboard"); then the creator opens.
//   'bridge'   – after the creator's Start Day 1: "You wake up in Brian's spare room…"
//   null       – the game itself.
//
// Interface state only (like which panel is open): it is never saved.
// App reads it with useFront(); anything can call the functions below.
//
// v0.9 transitions: every change of front screen is a FADE-THROUGH, never a
// hard cut. The old screen fades away (the "cover", --motion-scene-out),
// then the switch happens (and the caller's `then`, e.g. opening the
// creator), then the new screen fades in (the "reveal", --motion-scene).
// The curtain's tone depends on where we go:
//   'night' – into or out of the story screens: a dip to the story's night;
//   'dawn'  – the bridge into the game: the screen blooms to warm light and
//             the room appears through it ("eyes open");
//   'clear' – title ↔ game and the creator: the old screen fades out over
//             the theme's own background; the new one has its own entrance.
// The game gets a staggered entrance when it appears (`data-enter` on
// <html>, styles/motion-front.css). Background motion Off: instant switch,
// no timers to wait for.
// ─────────────────────────────────────────────────────────────

import { useSyncExternalStore } from 'react';
import MOTION from '../assets/ui/motion.json';

export type Front = 'title' | 'coldOpen' | 'bridge' | null;
export type CurtainTone = 'night' | 'dawn' | 'clear';
export type Curtain = { tone: CurtainTone; phase: 'cover' | 'reveal' } | null;

const T = MOTION.transitions_v09;
/** How long the game's staggered entrance runs (five parts, 50 ms apart, then one scene fade). */
const ENTER_MS = T.scene_ms + 5 * 50 + 200;

let front: Front = 'title';
let curtain: Curtain = null;
/** How the last cold open ended, for the creator's Start Day 1 (Brian recaps if it was skipped). */
let coldOpen: 'seen' | 'skipped' = 'seen';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

const root = (): HTMLElement | null => (typeof document === 'undefined' ? null : document.documentElement);
const motionOff = () => root()?.getAttribute('data-motion') === 'off';

/** The curtain as attributes on <html>, so stylesheets can fade the leaving screen. */
function paintCurtain(): void {
  const r = root();
  if (!r) return;
  if (curtain) { r.setAttribute('data-curtain', curtain.phase); r.setAttribute('data-curtain-tone', curtain.tone); }
  else { r.removeAttribute('data-curtain'); r.removeAttribute('data-curtain-tone'); }
}

/** One-shot: the game screen just appeared from a front screen; its parts come in one after another. */
let enterTimer = 0;
function markEntering(): void {
  const r = root();
  if (!r || motionOff()) return;
  window.clearTimeout(enterTimer);
  r.setAttribute('data-enter', 'front');
  enterTimer = window.setTimeout(() => r.removeAttribute('data-enter'), ENTER_MS);
}

function setNow(next: Front): void {
  if (next === front) return;
  if (next === null) markEntering();
  front = next;
  emit();
}

function toneFor(from: Front, to: Front): CurtainTone {
  if (from === 'bridge' && to === null) return 'dawn';
  if (from === 'coldOpen' || from === 'bridge' || to === 'coldOpen' || to === 'bridge') return 'night';
  return 'clear';
}

let busy = false;
/**
 * Go to another front screen with a fade-through. `then` runs at the switch, hidden by
 * the curtain (open or close a panel there, so nothing changes in view).
 * Already there: `then` runs at once. A second call during a fade is ignored.
 */
function goTo(next: Front, then?: () => void): void {
  if (next === front) { then?.(); return; }
  if (busy) return;
  if (motionOff() || typeof window === 'undefined') { setNow(next); then?.(); return; }
  busy = true;
  const tone = toneFor(front, next);
  curtain = { tone, phase: 'cover' };
  paintCurtain(); emit();
  window.setTimeout(() => {
    setNow(next);
    then?.();
    curtain = { tone, phase: 'reveal' };
    paintCurtain(); emit();
    // The dawn bloom lifts slowly (twice the scene time); a little slack so the fade has ended.
    window.setTimeout(() => { curtain = null; busy = false; paintCurtain(); emit(); }, (tone === 'dawn' ? 2 : 1) * T.scene_ms + 40);
  }, T.scene_out_ms);
}

export const showTitle = (then?: () => void): void => goTo('title', then);
export const hideTitle = (then?: () => void): void => goTo(null, then);
export const showColdOpen = (then?: () => void): void => goTo('coldOpen', then);
export const showBridge = (then?: () => void): void => goTo('bridge', then);

export function setColdOpenResult(result: 'seen' | 'skipped'): void {
  coldOpen = result;
}
export function coldOpenResult(): 'seen' | 'skipped' {
  return coldOpen;
}

/** The front screen now, outside React (audio/director.ts). */
export function getFront(): Front {
  return front;
}

/** Hear front-screen changes outside React (audio/director.ts). */
export const subscribeFront = subscribe;

export function useFront(): Front {
  return useSyncExternalStore(subscribe, () => front);
}

/** The fade-through curtain in progress, or null (story/FrontCurtain.tsx draws it). */
export function useCurtain(): Curtain {
  return useSyncExternalStore(subscribe, () => curtain);
}
