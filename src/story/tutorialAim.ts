// ─────────────────────────────────────────────────────────────
// WHERE BRIAN'S TUTORIAL IS AIMING (ADR-091): finds the one thing the
// player should tap next, on the screen as it is now.
//
// A step lists its targets in order (data/story/tutorial.ts `pointer`,
// each a data-tut="…" in the interface). aimAt() takes the deepest one on
// screen. If a menu or panel is in front of it, closing that comes first.
// It gives back:
//   go    – what may be tapped
//   show  – what is lit so it can be read and scrolled, but not tapped
// Nothing to aim at (or only a greyed-out button) = null: the game is not
// darkened, so the player can never be stuck.
// ─────────────────────────────────────────────────────────────

import { rootZoom } from '../app/viewportFix';
import { CLOSE_FIRST, type TutorialStep } from '../data/story/tutorial';

export type Aim = { id: string; el: Element; go: Element[]; show: Element[]; text?: string };

/** Targets inside the town map's own (shadow) page: the module is never edited, so they are found by their text. */
const SHADOW_TARGETS: Record<string, { host: string; selector: string; text: string[] }> = {
  'map.clothing': { host: '[data-tut-shadow="map"] > div', selector: 'button.tag', text: ['Clothing store', 'Toko baju'] },
};
/** Targets that only count while something is open (a shop's own close button; Follow in Discover, not in the feed). */
const WHILE_OPEN: Record<string, { open: string; at: string }> = {
  'store.close': { open: '.map-shop:not([data-leaving])', at: '[data-tut="panel.close"]' },
  'flaunt.follow': { open: '[data-tut="flaunt.tab.discover"].is-on', at: '[data-tut="flaunt.follow"]' },
};

type Spot = {
  /** Only this part of the target may be tapped. */
  part?: string;
  /** Every target with this name may be tapped, not just the first. */
  all?: boolean;
  /** Lit as well, to read. */
  show?: string;
  /** Lit as well, and may be tapped, once the target is the selected one. */
  open?: string;
};
const PANEL_BODY = '.app > .panel:not([data-leaving]) > .wb';
const TOOL: Spot = { open: '.shoot-tray' };
const SPOTS: Record<string, Spot> = {
  'action.content.photo': { part: '.arow__open' },
  'action.job.go': { show: '.job-detail' },
  'panel.close': { show: PANEL_BODY },
  'store.close': { show: PANEL_BODY },
  'flaunt.follow': { all: true, show: '.fz-body' },
  'inbox.reply': { all: true, show: '.convo' },
  'composer.place': TOOL, 'composer.pose': TOOL, 'composer.face': TOOL, 'composer.tone': TOOL,
  'day.moderate': { all: true },
};

// ── Boxes ──

/** A box in CSS pixels. Under the Desktop-site fix's page zoom (app/viewportFix.ts) measured boxes are in
 *  screen pixels, and the pop-ups' left/top would be multiplied by the zoom again. */
export function cssBox(r: DOMRect): DOMRect {
  const z = rootZoom();
  return z === 1 ? r : new DOMRect(r.x / z, r.y / z, r.width / z, r.height / z);
}

/** A target's box on screen, or null when it isn't showing (a wrapper's first child stands in for it). */
function boxOf(el: Element): DOMRect | null {
  let r = el.getBoundingClientRect();
  if ((!r.width || !r.height) && el.firstElementChild) r = el.firstElementChild.getBoundingClientRect();
  return r.width && r.height ? cssBox(r) : null;
}

/** The part of a target that its scroll boxes actually show (null when it is scrolled out of sight). */
export function visibleBox(el: Element): DOMRect | null {
  const r = boxOf(el);
  if (!r) return null;
  let { left, top, right, bottom } = r;
  for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    const o = getComputedStyle(a);
    if (!/(auto|scroll|hidden)/.test(o.overflowY + o.overflowX)) continue;
    const c = cssBox(a.getBoundingClientRect());
    left = Math.max(left, c.left); top = Math.max(top, c.top); right = Math.min(right, c.right); bottom = Math.min(bottom, c.bottom);
  }
  return right - left > 2 && bottom - top > 2 ? new DOMRect(left, top, right - left, bottom - top) : null;
}

// ── Finding ──

/** The tutorial's own things (never "in front" of a target). */
const OWN = '.tl-dark, .tl-card, .tl-tip';
const leaving = (el: Element) => Boolean(el.closest('[data-leaving]'));

function findAll(id: string): Element[] {
  const shadow = SHADOW_TARGETS[id];
  if (shadow) {
    const root = document.querySelector(shadow.host)?.shadowRoot;
    return [...(root?.querySelectorAll(shadow.selector) ?? [])].filter((el) => shadow.text.includes(el.textContent?.trim() ?? ''));
  }
  const alias = WHILE_OPEN[id];
  if (alias && !document.querySelector(alias.open)) return [];
  return [...document.querySelectorAll(alias?.at ?? `[data-tut="${id}"]`)].filter((el) => boxOf(el) && !leaving(el));
}

/** Is something else in front of the target's middle? (Unknown while it is scrolled out of sight: no.) */
function covered(el: Element): boolean {
  const r = visibleBox(el);
  if (!r) return false;
  const z = rootZoom();
  const top = document.elementsFromPoint((r.left + r.width / 2) * z, (r.top + r.height / 2) * z).find((x) => !x.closest(OWN));
  if (!top) return false;
  const root = el.getRootNode();
  const seen = root instanceof ShadowRoot ? root.host : el;
  return !(seen.contains(top) || top.contains(seen));
}

const greyedOut = (els: Element[]) => els.every((el) => {
  const buttons = el.matches('button') ? [el] : [...el.querySelectorAll('button')];
  return buttons.length > 0 && buttons.every((b) => (b as HTMLButtonElement).disabled);
});

function build(id: string, found: Element[], text?: string): Aim | null {
  const spot = SPOTS[id] ?? {};
  const part = (el: Element) => (spot.part && el.querySelector(spot.part)) || el;
  const go = (spot.all ? found : found.slice(0, 1)).map(part);
  if (greyedOut(go)) return null;
  const el = go.find((x) => visibleBox(x)) ?? go[0];
  if (spot.open && el.getAttribute('aria-selected') === 'true') go.push(...document.querySelectorAll(spot.open));
  const show = spot.show ? [...document.querySelectorAll(spot.show)].filter((x) => !leaving(x)) : [];
  return { id, el, go, show, text };
}

/** What an explanation outside the tutorial points at (components/FirstTime.tsx): lit to look at, never tapped. */
export function lookAt(id: string): Aim | null {
  const el = findAll(id).find((x) => visibleBox(x) && !covered(x)) ?? findAll(id)[0];
  return el ? { id, el, go: [], show: [el] } : null;
}

/** The composer's tools and the tally's parts are taken one by one, with the bubble's Next. */
export function stopsOf(step: TutorialStep): string[] {
  if (step.id === 'd1.composer') return (step.pointer ?? []).filter((id) => id.startsWith('composer.'));
  // Only the wells this screen shows.
  if (step.id === 'd1.bar') return (step.pointer ?? []).filter((id) => findAll(id).some((el) => visibleBox(el)));
  if (step.id === 'd1.tally') return (step.tips ?? []).map((t) => t.at!).filter(Boolean);
  return [];
}

export function aimAt(step: TutorialStep, stop: number): Aim | null {
  const stops = stopsOf(step);
  if (step.id === 'd1.tally' || step.id === 'd1.bar') {
    const id = stops[stop], el = id ? findAll(id)[0] : undefined;
    return el ? { id, el, go: [], show: [el] } : null;
  }
  const inStops = stops.length > 0 && findAll(stops[stops.length - 1]).length > 0;
  const ids = inStops ? [stops[Math.min(stop, stops.length - 1)]] : [...(step.pointer ?? [])].reverse();
  let behind = false;
  for (const id of ids) {
    const found = findAll(id);
    if (!found.length) continue;
    // The same target can be there twice (the Today card's, and the night's window in front of it).
    const front = found.filter((el) => !covered(el));
    if (front.length) return build(id, front);
    behind = true;
  }
  if (!behind) return null;
  // Something is in front: closing it is the next step.
  for (const id of ['menu.close', 'panel.close']) {
    const found = findAll(id).filter((el) => !covered(el));
    if (found.length) return build(id, found, CLOSE_FIRST);
  }
  return null;
}
