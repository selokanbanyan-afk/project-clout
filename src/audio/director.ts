// ─────────────────────────────────────────────────────────────
// AUDIO DIRECTOR (v0.9, ADR-068): decides WHEN sounds play.
// startAudio() runs once in main.tsx and sets up three listeners:
//
// 1. The first tap or key press unlocks audio (browsers require it),
//    and every later one wakes it if the system paused it.
// 2. The game state: every change goes through game/store's
//    updateState, so one subscriber hears everything that happens
//    and asks audio/cues.ts what it should sound like. Quiet while a
//    front screen (title, cold open, bridge) is up: the demo game
//    behind the title is not the player's.
// 3. The interface: one click listener on the whole page gives
//    buttons, tabs and choices their tap, so no component needs
//    changing. A button can pick its own sound or none:
//      <button data-sfx="none">   (silent)
//      <button data-sfx="coin">   (any cue id from config/audioConfig.ts)
//    Panels opening and closing get their sound from App.showPanel.
// 4. Music (step 2): audio/musicContext.ts picks the track from the
//    front screen, the open panel (App tells us: setOpenPanel), the
//    time of day and the day flow; audio/music.ts plays it. While
//    music is on, a tier or milestone plays the celebration sting
//    instead of the synthesised fanfare. A hidden tab pauses all sound.
//
// Interface code only: src/game never imports this.
// ─────────────────────────────────────────────────────────────

import { REST_OF_MUSIC_AFTER_MS, SFX, TAP_YIELD_MS, type CueId } from '../config/audioConfig';
import { getFront, subscribeFront } from '../app/front';
import { getUiSettings } from '../app/uiSettings';
import { getState, subscribe } from '../game/store';
import { cuesFor } from './cues';
import { cuePlayedWithin, playCue, setAudioHidden, unlockAudio } from './engine';
import { playSting, prefetchRestOfMusic, preloadMusic, setMusic, setMusicDuck } from './music';
import { musicFor } from './musicContext';

let started = false;
let openPanel: string | null = null;

/** Pick the music for what is on screen now. */
function updateMusic(): void {
  const { track, duck } = musicFor(getFront(), openPanel, getState());
  setMusic(track);
  setMusicDuck(duck);
}

/** App tells us which panel is open (null = the Studio): the Map has its own music. */
export function setOpenPanel(id: string | null): void {
  if (id === openPanel) return;
  openPanel = id;
  updateMusic();
}

const isCue = (v: string | undefined): v is CueId => !!v && v in SFX;

/** The element a click was meant for, or null when it isn't something you press. */
function pressable(target: EventTarget | null): HTMLElement | null {
  return target instanceof Element ? (target.closest('button, [role="button"], [role="tab"], [role="radio"], [role="menuitem"], a[href], summary, input[type="checkbox"], select') as HTMLElement | null) : null;
}

function onClick(event: MouseEvent): void {
  const el = pressable(event.target);
  if (!el || el.matches(':disabled, [aria-disabled="true"]')) return;
  const own = el.closest<HTMLElement>('[data-sfx]')?.dataset.sfx;
  if (own === 'none') return;
  if (isCue(own)) { playCue(own); return; }
  // The click already made a bigger sound (a panel opened, a purchase, CREATE…): no tap on top.
  if (cuePlayedWithin(TAP_YIELD_MS)) return;
  const choice = el.matches('[role="tab"], [role="radio"], .segb, .tab');
  playCue(choice ? 'tab' : 'tap');
}

function onPointerDown(event: PointerEvent): void {
  const t = event.target instanceof Element ? event.target : null;
  if (!t) return;
  // Something locked or unavailable: a soft "no".
  // (Not :has(): older Safari and Firefox throw on it.) Best effort: some browsers send no pointer events to disabled buttons.
  const lockable = t.closest('.lockable');
  const locked = t.closest(':disabled, [aria-disabled="true"]') ?? (lockable?.querySelector('.lock-overlay') ? lockable : null);
  if (locked && !locked.closest('[data-sfx="none"]')) playCue('locked');
}

/** Set everything up. Safe to call more than once. */
export function startAudio(): void {
  if (started || typeof window === 'undefined') return;
  started = true;

  // Capture phase: hears the press before any component can stop it.
  window.addEventListener('pointerdown', onPointerDown, true);
  // Unlocking needs a real gesture: a touch counts only when the finger lifts (pointerup / touchend),
  // a mouse on press, a key on press. iOS wants resume() inside that very handler. Cheap once running.
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const) window.addEventListener(ev, unlockAudio, true);
  // Bubble phase on the document: runs AFTER React's handlers, so a bigger sound they caused is already playing.
  document.addEventListener('click', onClick);

  let seen = getState();
  subscribe(() => {
    const next = getState();
    const prev = seen;
    seen = next;
    updateMusic();
    if (getFront() !== null) return;
    for (const cue of cuesFor(prev, next, { calm: getUiSettings().motion === 'off' })) {
      // With music on, a tier or milestone gets the recorded sting instead of the synthesised fanfare.
      if ((cue.id === 'fanfare' || cue.id === 'milestone') && playSting('celebration', cue.delayMs)) continue;
      playCue(cue.id, cue.delayMs);
    }
  });
  subscribeFront(() => {
    updateMusic();
    // In the game: fetch the sting now, so it's ready the moment a tier is reached; a little later the
    // other tracks' files, in the background (ADR-081: not up front, the loaders' own files go first).
    if (getFront() === null) {
      preloadMusic('celebration');
      window.setTimeout(prefetchRestOfMusic, REST_OF_MUSIC_AFTER_MS);
    }
  });
  document.addEventListener('visibilitychange', () => setAudioHidden(document.hidden));
  updateMusic();
}
