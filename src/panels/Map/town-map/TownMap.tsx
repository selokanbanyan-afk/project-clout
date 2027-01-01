import { useEffect, useRef } from 'react';
import { mount, type TownDay, type TownMapHandle, type TownMapOptions, type TownPlaceId, type TownTime } from './town-map';

export interface TownMapProps {
  /** Today in the game's calendar, for example { season: 'autumn', day: 28 }. */
  calendar: TownDay;
  /** The current day slot: 'morning', 'afternoon', 'evening' or 'night'. */
  time: TownTime;
  /** Where the character is now. */
  place?: TownPlaceId;
  /** The game's background motion setting. false = still picture. */
  motion?: boolean;
  /** Names and locks. Keep this object the same between renders (useMemo or a constant). */
  places?: TownMapOptions['places'];
  onPlace?: (id: TownPlaceId) => void;
  onArrive?: (id: TownPlaceId) => void;
  onLocked?: (id: TownPlaceId) => void;
  /** Clout Tycoon (v0.8): false hides the strip of place buttons under the map; the labels on the map take the keyboard. */
  footer?: boolean;
  /** Clout Tycoon (v0.8): always the whole town (still scrollable where it doesn't fit), without the "Whole town" button. */
  whole?: boolean;
}

/**
 * Clout Tycoon addition (the module itself stays unchanged): the module has no option for its zoom
 * button, so this switches it to the whole town once and hides the button with a style in its shadow root.
 */
function showWholeTown(host: HTMLElement | null) {
  const root = host?.querySelector(':scope > div')?.shadowRoot;
  if (!root) return;
  if (!root.querySelector('style[data-ct-whole]')) {
    const style = document.createElement('style');
    style.dataset.ctWhole = '';
    style.textContent = '.zoom{display:none!important}';
    root.append(style);
  }
  const zoom = root.querySelector<HTMLButtonElement>('.zoom');
  if (zoom && zoom.textContent === 'Whole town') zoom.click();
}

/** A town that took longer than this (ms) fades in by itself; a faster one comes in with its panel. */
const SLOW = 150;

/**
 * Clout Tycoon addition (ADR-116; the module itself stays unchanged): the module waits in a dark box and fades the
 * town in over it, so the screen went dark for a moment whenever the Map opened. The box stays unseen until the
 * town is ready (the panel's own color shows), and the town is there at once, without the fade.
 */
function showTown(host: HTMLElement, since: number) {
  const root = host.querySelector(':scope > div')?.shadowRoot;
  if (root && !root.querySelector('style[data-ct-show]')) {
    const style = document.createElement('style');
    style.dataset.ctShow = '';
    style.textContent = '.root.wait{background:none}.root>*{transition:none}';
    root.append(style);
  }
  const slow = performance.now() - since > SLOW && !['off', 'reduced'].includes(document.documentElement.dataset.motion ?? '');
  host.style.transition = slow ? 'opacity 250ms ease-out' : 'none';
  host.style.opacity = '1';
}

/** How far (px) the pointer may travel between press and release on the map and still count as a click on a building. */
const CLICK_SLOP = 16;

/**
 * Clout Tycoon addition (the module itself stays unchanged): makes choosing a place dependable.
 * - Until the town is painted, its hidden labels must not answer: a click there broke the module's drawing,
 *   and the error took the whole game down with it.
 * - The module takes any press that moves more than 5 px for a drag and drops the click. A press and release on
 *   the same label is always a click, and on a building a small slip (CLICK_SLOP) is allowed.
 * Listens on the host in the capture phase, so it hears events before the module does.
 */
function guardClicks(host: HTMLElement, isReady: () => boolean): () => void {
  let from: [number, number] | null = null;
  const early = (e: Event) => { if (!isReady()) { e.stopPropagation(); e.preventDefault(); } };
  const down = (e: PointerEvent) => { from = [e.clientX, e.clientY]; };
  const click = (e: MouseEvent) => {
    if (!isReady() || !from) return;
    const moved = Math.hypot(e.clientX - from[0], e.clientY - from[1]);
    from = null;
    if (moved <= 5) return; // the module's own click
    const el = e.composedPath()[0];
    if (!(el instanceof HTMLElement) || !el.onclick) return;
    if (el.tagName !== 'BUTTON' && moved > CLICK_SLOP) return;
    e.stopPropagation();
    el.onclick(e as PointerEvent);
  };
  const EARLY = ['click', 'pointerdown', 'pointermove', 'pointerenter', 'pointerleave'] as const;
  EARLY.forEach((t) => host.addEventListener(t, early, true));
  host.addEventListener('pointerdown', down, true);
  host.addEventListener('click', click, true);
  return () => {
    EARLY.forEach((t) => host.removeEventListener(t, early, true));
    host.removeEventListener('pointerdown', down, true);
    host.removeEventListener('click', click, true);
  };
}

/** Fills its parent, so the parent needs a height. */
export function TownMap(props: TownMapProps) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<TownMapHandle | null>(null);
  const latest = useRef(props);
  latest.current = props;
  const { calendar, time, place, motion, places } = props;

  useEffect(() => {
    if (!host.current) return;
    const p = latest.current, since = performance.now(), box = host.current;
    box.style.opacity = '0';
    const handle = mount(host.current, {
      calendar: p.calendar, time: p.time, motion: p.motion,
      // Left out when unset: the module reads an explicit undefined as a place name (v1.1 starts at the furniture store).
      ...(p.place ? { place: p.place } : {}), places: p.places, footer: p.footer,
      onPlace: id => latest.current.onPlace?.(id),
      onArrive: id => latest.current.onArrive?.(id),
      onLocked: id => latest.current.onLocked?.(id),
    });
    map.current = handle;
    let ready = false;
    const unguard = guardClicks(host.current, () => ready);
    handle.ready.then(() => { ready = true; if (latest.current.whole) showWholeTown(host.current); showTown(box, since); }).catch(error => console.error('Town map failed to open', error));
    return () => { unguard(); handle.unmount(); map.current = null; };
  }, []);

  useEffect(() => { map.current?.setCalendar(calendar.season, calendar.day); }, [calendar.season, calendar.day]);
  useEffect(() => { map.current?.setTime(time); }, [time]);
  useEffect(() => { map.current?.setMotion(motion); }, [motion]);
  useEffect(() => { map.current?.setPlaces(places); }, [places]);
  useEffect(() => { if (place && map.current && map.current.place !== place) map.current.go(place); }, [place]);

  return <div ref={host} data-tut-shadow="map" style={{ width: '100%', height: '100%' }} />;
}
