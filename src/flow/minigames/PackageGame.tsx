// ─────────────────────────────────────────────────────────────
// PACKAGE MINI-GAMES (v0.8): the twelve games of the Clout Tycoon
// mini-game package, installed unchanged in public/minigames/.
//
// They are plain scripts that attach to window.MiniGames, so they are
// loaded on demand and run as page scripts, in the package's order: core.js,
// props.js, then the game. On the way their words are swapped for ours, in
// the player's language (data/minigameText.ts, ADR-102); if that fails, the
// file runs as it is. They draw with the same rig the game uses
// (window.CTRig), so the player, their pet and a collab partner appear
// as themselves. The package reports { score 0..1, stars }; the score
// goes to the same done() as every other mini-game, so rewards,
// mastery and the result screen are unchanged.
//
// Each game runs inside a shadow root with the package's own styles
// (public/minigames/minigames.css), so its CSS and ours never meet.
//
// Backgrounds (lead, Dec 18): the package asks for its pictures by
// name (core.pic). We answer some names with the scene engine's
// drawing of where the player is, in the light of the slot being
// played (PACKAGE_BACKDROP in data/minigames.ts), by wrapping that
// one function at run time; the package's files stay unedited.
//
// Dec 21 (mobile fixes):
// - Fit: the stage (the game's picture) is capped so the whole game fits
//   the flow card's height, on phones too (fitStage, HOST_CSS).
// - Pattern: a game whose backdrop is 'pattern' gets a calm patterned
//   picture in the theme's colours instead of the busy place (draft).
// - Quiet at home: content games played at home have no passers-by or
//   animals crossing (QUIET_AT_HOME): a copy of the game's script is
//   loaded with a small, checked edit that reads options.ctQuiet. If a
//   newer package changes those lines, the game loads unchanged.
// ─────────────────────────────────────────────────────────────

import { dutyKind } from '../../data/comments';
import { sfxAudible } from '../../audio/audioSettings';
import { useEffect, useRef, useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { CT, toNeon, type RigCharacter } from '../../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { jobGrade } from '../../data/jobGrades';
import type { LocationId } from '../../data/locations';
import { getTier } from '../../game/selectors';
import { takesFor } from '../../data/editBayTakes';
import { PACKAGE_BACKDROP, PACKAGE_GAMES, PACKAGE_LEVEL_MAX, PACKAGE_PLACE, QUIET_AT_HOME, type BackdropPattern, type GameId } from '../../data/minigames';
import { findPerson, personCharacter } from '../../data/people';
import type { GameState, OwnedPet } from '../../game/types';
import { capture } from '../../world/capture';
import { settleCard } from '../steadyCard';
import { playerPlace } from '../../world/PostPicture';
import { playerOutfits } from '../../world/VideoPlayer';
import { tx } from '../../text/language';
import { lightFor, loadScene, type PlaceSpec } from '../../world/scene';
import { isTouch } from '../../utils/touch';
import { download, inMemory } from '../../utils/download';
import type { GameContext, GameProps } from './kit';
import { PACKAGE_CSS, packageArt, packageCode, packageScript } from './packageFiles';

type PackageResult = { score: number; stars: number; [key: string]: unknown };
type MountedGame = { stop(): void };
type PackageGameApi = {
  id: string; name: string; how: string; tips?: string[];
  mount(host: HTMLElement, options: Record<string, unknown>): MountedGame;
};
type PackageCore = { sound: boolean; pic: (name: string) => Promise<HTMLImageElement>; ctBackdrops?: boolean };
type MiniGamesGlobal = Record<string, PackageGameApi> & { core?: PackageCore; art?: { shop(): HTMLCanvasElement } };

/** Pictures the scene engine drew for the game being played, by the package's picture name. */
const backdrops = new Map<string, Promise<HTMLImageElement>>();

/** Answers the package's picture requests from `backdrops` first (installed once, after core.js loads). */
function hookPictures(): void {
  const core = win.MiniGames?.core;
  if (!core || core.ctBackdrops) return;
  const own = core.pic.bind(core);
  core.pic = (name) => backdrops.get(name) ?? packageArt(name) ?? own(name);
  core.ctBackdrops = true;
}

const image = (url: string) => new Promise<HTMLImageElement>((ok, fail) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = () => fail(new Error('Missing picture'));
  i.src = url;
});

/**
 * The engine's drawing of where this game happens, at the slot's light (no people: the package draws its own).
 * Null when there is nothing to draw (no backdrop for the game, a post with no place) or the engine fails.
 */
async function drawBackdrop(game: GameId, state: GameState, ctx: GameContext): Promise<{ pic: string; url: string } | null> {
  const b = PACKAGE_BACKDROP[game];
  if (!b) return null;
  // Drawn by our own art kit (public/minigames-ct/src/art.js): a calm place with the detail inside each object.
  if (b.backdrop === 'drawn') {
    await loadPackageGame(game);
    const c = win.MiniGames?.art?.shop();
    return c ? { pic: b.pic, url: c.toDataURL() } : null;
  }
  if (b.backdrop === 'pattern') return patternBackdrop(b.pic, b.pattern ?? 'dots');
  // v0.9 (ADR-082): a job's bigger version has a place of its own.
  const jobId = state.flow.phase === 'minigame' ? state.flow.actionId : '';
  const at = b.at === 'post' ? ctx.location : jobGrade(jobId, getTier(state.player))?.scene ?? b.at;
  if (!at) return null;
  const api = await loadScene();
  const slot = b.slot ?? ctx.slot ?? state.day.slotIndex;
  const placed: PlaceSpec = b.at === 'post' || b.at === 'home'
    ? playerPlace(state, at as LocationId, slot, api)
    : { kind: 'location', id: at, light: lightFor(api, { kind: 'location', id: at }, slot), crowd: false };
  // A mini-game at home: no pets in the picture (they distract from play; Going Live draws the player's own).
  const place: PlaceSpec = placed.kind === 'home' ? { ...placed, pets: [] } : placed;
  const pic = await capture(`minigame|${JSON.stringify(place)}`, () => ({ place, actors: [] }));
  return pic ? { pic: b.pic, url: pic.url } : null;
}

/** A theme colour (a token on <html>), for drawing on a canvas. */
function token(name: string, fallback: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

/**
 * A calm patterned picture in the theme's colours, the size of the package's own picture (draft, Dec 21):
 * a plain wall with small marks and a plain floor, so people stand on something and the game's pieces
 * (shelf, counter, speech bubbles) are the busiest thing on screen.
 */
async function patternBackdrop(pic: string, pattern: BackdropPattern): Promise<{ pic: string; url: string } | null> {
  const own = await packageArt(pic)?.catch(() => null);
  const w = own?.naturalWidth || 440;
  const h = own?.naturalHeight || 216;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return null;
  // Always a light tint of the theme's colour (the package's own cards are light in every theme), so dark
  // hair and outlines stay readable in dark themes too.
  const paper = token('--color-backdrop-paper', '#ffffff');
  const mark = token('--color-plate-light', '#a3b6ff');
  const edge = token('--color-plate', '#4056c6');
  const floorY = Math.round(h * 0.68);
  g.fillStyle = paper;
  g.fillRect(0, 0, w, h);
  g.fillStyle = mark;
  g.globalAlpha = 0.22;
  g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.5;
  const step = 12;
  for (let y = 0; y < floorY; y += step) {
    for (let x = 0; x < w; x += step) {
      const row = Math.floor(y / step);
      if (pattern === 'dots') { if ((row + Math.floor(x / step)) % 2 === 0) g.fillRect(x + 5, y + 5, 2, 2); }
      else if (pattern === 'stripes') { if (Math.floor(x / step) % 2 === 0) g.fillRect(x, y, step / 2, step); }
      else if ((row + Math.floor(x / step)) % 2 === 0) g.fillRect(x, y, step, step);
    }
  }
  // The floor: a soft band with a darker edge, so people don't float.
  g.globalAlpha = 0.55;
  g.fillRect(0, floorY, w, h - floorY);
  g.globalAlpha = 0.6;
  g.fillStyle = edge;
  g.fillRect(0, floorY, w, 2);
  g.globalAlpha = 1;
  return { pic, url: c.toDataURL() };
}

/** The rig's own character (what the package draws) from a look and what is worn. */
const rigLook = (c: RigCharacter) => toNeon(c).character;

const win = globalThis as unknown as { CTRig?: unknown; MiniGames?: MiniGamesGlobal; MG_ART?: Record<string, string> };
/** How long a game may take to appear before it says the connection is slow (ms). */
const SLOW_MS = 9000;


/**
 * The package's styles go inside a shadow root with the game, not on the page: its class names (.game,
 * .btn, .stage, .slot, .tabs…) are also ours, and our rules would otherwise reach into it (and its into
 * ours). The page's fonts still apply inside.
 */
function isolate(outer: HTMLElement): HTMLElement {
  const root = outer.shadowRoot ?? outer.attachShadow({ mode: 'open' });
  root.replaceChildren();
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = inMemory(PACKAGE_CSS[0]) ?? PACKAGE_CSS[0];
  // Our own games' few extra rules, all under .mg-host .ct-… (nothing the package uses).
  const own = document.createElement('link');
  own.rel = 'stylesheet';
  own.href = inMemory(PACKAGE_CSS[1]) ?? PACKAGE_CSS[1];
  const host = document.createElement('div');
  host.className = 'mg-host';
  root.append(link, own, host);
  // The games take Space and Enter only when the page or their own element has focus. Inside a shadow
  // root a clicked button reports the outer element instead, so a pointer click hands focus back.
  root.addEventListener('pointerup', () => (root.activeElement as HTMLElement | null)?.blur?.());
  const fit = document.createElement('style');
  fit.textContent = HOST_CSS;
  root.append(fit);
  return host;
}

/**
 * Our additions to the package's styles, inside the same shadow root (layout only, no colours):
 * - its sheet means to make every box border-box, but a missing semicolon before that rule drops it,
 *   so stages were 12px wider than the card on phones and cut off at the right;
 * - the stage is capped so the game fits the flow card's height (fitStage sets --mg-room and --mg-ar);
 * - v0.9 mobile: on a short screen (a phone held sideways) the game's picture goes on the left and the
 *   brief and controls on the right, so buttons like Take the photo are on screen without scrolling.
 */
const HOST_CSS = `
.mg-host { text-align: left; }
.mg-host *, .mg-host *::before, .mg-host *::after { box-sizing: border-box; min-width: 0; }
/* ADR-111: the words over the picture keep one height (steadyWords), so the picture never moves. */
.mg-host .brief > div { display: flex; flex-direction: column; justify-content: center; overflow: hidden; line-height: 1.2; }
.mg-host .brief > div > * { flex: none; }
.mg-host .brief > div > .film { margin-top: auto; }
.mg-host .brief > .lcd { flex: none; }
.mg-host .game .stage { max-width: min(100%, calc((var(--mg-room, 100vh) - 12px) * var(--mg-ar, 2) + 12px)); }
@container app (max-height: 479px) and (orientation: landscape) {
  .mg-host .game:has(> .stage) { grid-template-columns: minmax(0, 1fr) minmax(180px, 36%); align-items: start; align-content: start; gap: 8px 12px; }
  .mg-host .game:has(> .stage) > .stage { grid-column: 1; grid-row: 1 / span 6; }
  .mg-host .game:has(> .stage) > :not(.stage) { grid-column: 2; }
  .mg-host .game:has(> .stage) .brief { flex-wrap: wrap; gap: 6px 8px; padding: 6px 8px; }
  .mg-host .game:has(> .stage) .brief > canvas { width: 48px; height: 48px; }
  .mg-host .game:has(> .stage) .brief b { font-size: 16px; }
  .mg-host .game:has(> .stage) .under { flex-direction: column; align-items: stretch; gap: 8px; }
  .mg-host .game:has(> .stage) .tray { justify-content: center; gap: 6px; }
  .mg-host .game:has(> .stage) .tray .polaroid { width: 52px; }
  .mg-host .live .stage.shot { width: 236px; align-self: start; }
  /* Livestream: the picture and chat on the left, the brief and the four buttons (2 by 2) on the right. */
  .mg-host .game:has(> .live) { grid-template-columns: minmax(0, 1fr) minmax(180px, 36%); align-items: start; align-content: start; gap: 8px 12px; }
  .mg-host .game:has(> .live) > .live { grid-column: 1; grid-row: 1 / span 6; }
  .mg-host .game:has(> .live) > :not(.live) { grid-column: 2; }
  .mg-host .game:has(> .live) > .live .stage.shot { width: 190px; margin: 0; }
  .mg-host .game:has(> .live) .acts { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
  .mg-host .game:has(> .live) .act canvas { max-width: 52px; }
}
`;

/** The smallest the game's picture gets before the whole game is scaled down (px), and the smallest scale. */
const MIN_PICTURE = 140;
const MIN_SCALE = 0.55;
/** The game's size counts as final once nothing has changed for this many frames in a row, or after SETTLE_MAX ms. */
/** Room kept free when the game is first fitted, for a hint or a second line that comes later (px). */
const RESERVE = 28;
const SETTLE_FRAMES = 4;
const SETTLE_MAX = 900;

/**
 * ADR-111: a game's own words change while it plays ("The foreman nods. It was too dark."), and one line more used to
 * push the picture down. The words' box is given its height once (what it has at the start, or two lines), and words
 * that need more are drawn smaller until they fit, before the frame is drawn. Returns { set, stop }.
 */
function steadyWords(host: HTMLElement): { set(): void; stop(): void } {
  const TEXT = ':scope > b, :scope > .cap, :scope > p';
  const boxes = () => [...host.querySelectorAll<HTMLElement>('.game > .brief > div')];
  const base = new WeakMap<Element, number>();
  const fit = (box: HTMLElement) => {
    if (!box.style.height) return;
    const words = [...box.querySelectorAll<HTMLElement>(TEXT)];
    for (const k of [1, 0.93, 0.86, 0.8, 0.74, 0.68, 0.62]) {
      for (const w of words) w.style.fontSize = k === 1 ? '' : `${Math.max(11, (base.get(w) ?? 16) * k)}px`;
      if (box.scrollHeight <= box.clientHeight + 1) return;
    }
  };
  const set = () => {
    for (const box of boxes()) {
      box.style.height = '';
      let need = 0;
      for (const w of box.querySelectorAll<HTMLElement>(TEXT)) {
        w.style.fontSize = '';
        const size = parseFloat(getComputedStyle(w).fontSize);
        base.set(w, size);
        // The line that talks is the bold one: room for two.
        if (w.tagName === 'B') need = Math.max(0, Math.ceil(size * 1.2 * 2) - w.offsetHeight);
      }
      box.style.height = `${box.offsetHeight + need}px`;
      fit(box);
    }
  };
  const watch = new MutationObserver((all) => {
    const seen = new Set<HTMLElement>();
    for (const m of all) { const box = (m.target instanceof Element ? m.target : m.target.parentElement)?.closest('.brief')?.querySelector<HTMLElement>(':scope > div'); if (box) seen.add(box); }
    seen.forEach(fit);
  });
  watch.observe(host, { subtree: true, childList: true, characterData: true });
  return { set, stop: () => watch.disconnect() };
}

/**
 * Fits the game to the flow card, once, before it is shown (`shown` is called then), and then leaves it alone: the
 * game's own changes (a hint appearing, a score) never resize the picture or the card (ADR-095). It is fitted again
 * only for a new screen size. If the game later needs more height it gets it: first from the room below, and when
 * there is none by drawing the whole game a little smaller, so its buttons are never cut off. It never grows back.
 */
function fitStage(outer: HTMLElement, host: HTMLElement, shown: () => void): () => void {
  const flow = outer.closest<HTMLElement>('.flow');
  const body = outer.closest<HTMLElement>('.wb, .flow__body');
  // The box the card is drawn in (v0.9: FlowLayer wraps cards in boxless `display: contents` elements; skip them).
  let parent = flow?.parentElement ?? null;
  while (parent && getComputedStyle(parent).display === 'contents') parent = parent.parentElement;
  if (!flow || !body || !parent) { shown(); return () => undefined; }
  let frame = 0;
  let scale = 1;
  let box = '';
  let height = 0;
  let settled = false;
  let began = performance.now();
  let calm = 0;
  let last = '';
  let styles = [...(host.parentNode?.querySelectorAll('link') ?? [])].filter((l) => !l.sheet).length;
  const words = steadyWords(host);
  let steady = false;
  const size = () => `${parent.clientWidth}x${parent.clientHeight}`;

  /** Height the card can give the game: the screen less the card's edges, its title bar and its padding. */
  const room = () => {
    const pad = getComputedStyle(body);
    const head = flow.querySelector<HTMLElement>(':scope > .wh')?.offsetHeight ?? 0;
    const rows = [...body.children].filter((c) => c !== outer) as HTMLElement[];
    const others = head + parseFloat(pad.paddingTop) + parseFloat(pad.paddingBottom) + 4
      + rows.reduce((sum, r) => sum + r.offsetHeight + (parseFloat(pad.rowGap) || 0), 0);
    return Math.max(120, parent.clientHeight - 24 - others);
  };
  const draw = () => {
    host.style.transformOrigin = '0 0';
    host.style.transform = scale < 1 ? `scale(${scale})` : '';
    host.style.width = scale < 1 ? `${100 / scale}%` : '';
  };
  /** The picture's height and, if even its smallest is too tall, the whole game's scale. */
  const measure = () => {
    const game = host.querySelector<HTMLElement>('.game') ?? (host.firstElementChild as HTMLElement | null);
    if (!game) return;
    const stage = host.querySelector<HTMLElement>('.stage');
    const canvas = stage?.querySelector('canvas');
    const avail = room() - RESERVE;
    let picture = 0;
    let rest = game.offsetHeight;
    if (stage && canvas?.height) {
      stage.style.setProperty('--mg-ar', String(canvas.width / canvas.height));
      // With the controls beside the picture (a short screen, HOST_CSS) the picture has its own column.
      const beside = getComputedStyle(game).gridTemplateColumns.trim().split(/\s+/).length > 1;
      const top = game.offsetTop;
      rest = beside
        ? Math.max(0, ...[...game.children].filter((c) => c !== stage).map((c) => (c as HTMLElement).offsetTop + (c as HTMLElement).offsetHeight - top))
        : game.offsetHeight - stage.offsetHeight;
      picture = beside ? 0 : MIN_PICTURE;
      // The game box's own edges (padding, gaps) count too.
      const edges = beside ? Math.min(40, Math.max(0, host.offsetHeight - Math.max(rest, stage.offsetHeight))) : 0;
      rest += edges;
      const tall = Math.max(MIN_PICTURE, Math.floor(avail / scale - (beside ? edges : rest) - 4));
      const old = parseFloat(host.style.getPropertyValue('--mg-room')) || 0;
      if (Math.abs(old - tall) > 1) host.style.setProperty('--mg-room', `${tall}px`);
    }
    // ADR-088: still too tall (a phone on its side, a small phone): the whole game is drawn smaller, never cut off.
    const fits = Math.max(MIN_SCALE, Math.min(1, avail / (rest + picture)));
    if (fits < scale - 0.01) scale = fits;
    draw();
  };
  const again = () => { settled = false; steady = false; box = size(); scale = 1; height = 0; calm = 0; last = ''; began = performance.now(); outer.style.height = ''; host.style.removeProperty('--mg-room'); };
  const look = () => {
    frame = 0;
    if (size() !== box) again();
    if (!settled) {
      if (!styles && !steady && host.querySelector('.brief')) { steady = true; words.set(); }
      if (!styles) measure();
      const now = `${host.offsetHeight}|${scale}|${host.style.getPropertyValue('--mg-room')}`;
      calm = !styles && host.offsetHeight && now === last ? calm + 1 : 0;
      last = now;
      if (calm < SETTLE_FRAMES && performance.now() - began < SETTLE_MAX) { soon(); return; }
      settled = true;
      height = Math.ceil(host.offsetHeight * scale);
      outer.style.height = `${height}px`;
      shown();
      return;
    }
    // More than it was given: take what is free below, then draw it smaller.
    const need = host.offsetHeight * scale;
    if (need <= height + 1) return;
    const avail = Math.max(height, room());
    if (need > avail) { scale = Math.max(MIN_SCALE, avail / host.offsetHeight); draw(); }
    height = Math.ceil(Math.min(avail, need));
    outer.style.height = `${height}px`;
  };
  const soon = () => { if (!frame) frame = requestAnimationFrame(look); };
  const watch = new ResizeObserver(soon);
  watch.observe(parent);
  watch.observe(host);
  // The package's stylesheets arrive after the game is drawn: nothing is measured before they are here.
  host.parentNode?.querySelectorAll('link').forEach((l) => { if (!l.sheet) for (const e of ['load', 'error']) l.addEventListener(e, () => { styles = Math.max(0, styles - 1); soon(); }, { once: true }); });
  soon();
  return () => { watch.disconnect(); words.stop(); cancelAnimationFrame(frame); };
}

/**
 * Small edits to a package game's script as it loads, each as [the package's exact code, the same code with a check
 * on an option of ours]. All must be found, or the game runs as the package wrote it.
 * - `ctQuiet`: at home no one and no animal crosses the shot.
 * - `ctComments`: Comment Check shows tonight's own comments first; the package's fill the rest of the round.
 */
const LOAD_EDITS: Partial<Record<GameId, [string, string][]>> = {
  perfectShot: [['function visitor(n, wanted) {', 'function visitor(n, wanted) { if (o.ctQuiet) return;']],
  editBay: [
    ['const bads = shuffle(Object.keys(BAD))', "const bads = shuffle(Object.keys(BAD).filter(k => !o.ctQuiet || (k !== 'passer' && k !== 'pet')))"],
    ['treat = n > 0 ?', 'treat = o.ctQuiet ? -1 : n > 0 ?'],
    // ADR-105: the takes follow what is being filmed (data/editBayTakes.ts).
    ['shuffle(CLIPS).slice(0, 3)', '(o.ctClips || shuffle(CLIPS).slice(0, 3))'],
  ],
  commentCheck: [
    // ADR-105: a reply is the best move for every hater, trolls included; blocking one is second best (orange).
    ["troll: 'block', bot: 'block' }, HALF = { fan: 'reply', ask: 'like', critic: 'block' }", "troll: 'reply', bot: 'block' }, HALF = { fan: 'reply', ask: 'like', critic: 'block', troll: 'block' }"],
    ["(kind === 'critic' ? .25 : .5)", '.5'],
    ["q ? '#ffd858'", "q ? '#ff9a3c'"],
    ["look: kind === 'bot' ? null : crowd[i % crowd.length] }));", "look: kind === 'bot' ? null : crowd[i % crowd.length] })); (o.ctComments || []).slice(0, N).forEach(c => { const q = queue.find(x => !x.own && x.kind === c.kind) || queue.find(x => !x.own && x.kind !== 'bot' && c.kind !== 'bot'); if (q) Object.assign(q, { own: true, kind: c.kind, text: c.text, handle: c.handle }); });"],
  ],
};
const editedGames = new Map<GameId, Promise<PackageGameApi | null>>();

/** Our edited copy of a package game (its script with LOAD_EDITS), or null when the edits no longer fit. */
function editedGame(game: GameId): Promise<PackageGameApi | null> {
  let hit = editedGames.get(game);
  if (!hit) {
    hit = (async () => {
      const entry = PACKAGE_GAMES[game];
      const edits = LOAD_EDITS[game];
      const mg = win.MiniGames;
      if (!entry || !edits || !mg) return null;
      let code = await packageCode(entry.file);
      for (const [from, to] of edits) {
        if (code.split(from).length !== 2) return null;
        code = code.replace(from, to);
      }
      // The copy registers itself under the same name: keep it aside and put the package's own back.
      const own = mg[entry.global];
      const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
      try {
        await new Promise<void>((ok, fail) => {
          const tag = document.createElement('script');
          tag.src = url;
          tag.onload = () => ok();
          tag.onerror = () => fail(new Error('quiet copy failed'));
          document.head.append(tag);
        });
      } finally { URL.revokeObjectURL(url); }
      const quiet = mg[entry.global];
      mg[entry.global] = own;
      return quiet && quiet !== own ? quiet : null;
    })().catch(() => null);
    editedGames.set(game, hit);
  }
  return hit;
}

/** Everything a package game needs, in the package's order; resolves to its API. */
export async function loadPackageGame(game: GameId): Promise<PackageGameApi> {
  const entry = PACKAGE_GAMES[game];
  if (!entry) throw new Error(`${game} is not a package game`);
  // The package draws with window.CTRig: the game's own copy (the same file the package was built with).
  win.CTRig ??= CT;
  await packageScript('core');
  hookPictures();
  await packageScript('props');
  await packageScript('art', true); // our drawing kit, and its small fixes to the package's props (ADR-072)
  if (entry.own) await packageScript('kit', true); // the shared frame of our own games
  await packageScript(entry.file, entry.own);
  await Promise.all(PACKAGE_CSS.map(download));
  // Silkscreen is drawn inside some canvases: wait for it (the game already self-hosts it).
  await Promise.all(['400', '700'].map((w) => document.fonts?.load(`${w} 10px Silkscreen`).catch(() => undefined)));
  const api = win.MiniGames?.[entry.global];
  if (!api) throw new Error(`MiniGames.${entry.global} is missing`);
  return api;
}

/** A pet the package can draw: the player's first pet, in its skin and accessories (v0.8: save v16). */
function petFor(pet: OwnedPet | undefined): unknown {
  const pets = (CT as unknown as { pets?: Record<string, { coats: Record<string, unknown> }> }).pets;
  if (!pet || !pets?.[pet.species]) return undefined;
  return { species: pet.species, coat: pet.coat in pets[pet.species].coats ? pet.coat : Object.keys(pets[pet.species].coats)[0], ...(pet.shiny ? { shiny: pet.shiny } : {}), accessories: pet.accessories };
}

/** Makes the component for one package game (same props as every mini-game). */
export function packageGame(game: GameId) {
  return function PackageGame({ level, twist, ctx, done }: GameProps) {
    const state = useGameState();
    const host = useRef<HTMLDivElement>(null);
    const finished = useRef(false);
    const doneRef = useRef(done);
    doneRef.current = done;
    const [error, setError] = useState<string | null>(null);
    /** "Try again" starts the game over from here. */
    const [attempt, setAttempt] = useState(0);
    const [slow, setSlow] = useState(false);

    useEffect(() => {
      let mounted: MountedGame | null = null;
      let alive = true;
      let unfit = () => {};
      const late = window.setTimeout(() => setSlow(true), SLOW_MS);
      const quiet = ctx.location === 'home' && QUIET_AT_HOME.includes(game);
      const comments = game === 'commentCheck' && ctx.comments?.length ? ctx.comments.map((c) => ({ kind: dutyKind(c), text: c.text, handle: c.author })) : undefined;
      const clips = game === 'editBay' ? takesFor({ move: ctx.move, slot: ctx.slot, at: ctx.location, part: ctx.part }) : undefined;
      const load = loadPackageGame(game).then(async (api) => (quiet || comments || clips || game === 'commentCheck' ? (await editedGame(game)) ?? api : api));
      Promise.all([load, drawBackdrop(game, state, ctx).catch(() => null)]).then(([api, backdrop]) => {
        if (!alive || !host.current) return;
        const target = isolate(host.current);
        const partner = ctx.partnerId ? findPerson(ctx.partnerId) : undefined;
        backdrops.clear();
        if (backdrop) backdrops.set(backdrop.pic, image(backdrop.url));
        // v0.9: the package's own blips follow the game's Effects setting (on/off only: it has its own audio).
        if (win.MiniGames?.core) win.MiniGames.core.sound = sfxAudible();
        mounted = api.mount(target, {
          level: Math.min(level, PACKAGE_LEVEL_MAX[game] ?? 1),
          twist: twist ?? undefined,
          character: rigLook(rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter),
          pet: petFor(state.owned.pets[0]),
          // The package shows the partner's name, and tells the two dancers apart by it.
          partner: partner ? { ...(rigLook(personCharacter(partner) as RigCharacter) as object), name: partner.name } : undefined,
          // Quick Change: the outfits to change between, the worn one first. Mystery Box: the find in the box.
          outfits: game === 'quickChange' ? playerOutfits(state, 6).map(rigLook) : undefined,
          find: ctx.find,
          topic: ctx.topic,
          brand: ctx.brandId ? { id: ctx.brandId, name: ctx.brand } : undefined,
          // Content games take their picture by name: ours when the engine drew it, else the package's nearest
          // (job games ask for their own picture names and ignore this).
          place: backdrop?.pic ?? (ctx.location ? PACKAGE_PLACE[ctx.location] : undefined),
          ctQuiet: quiet,
          ctComments: comments,
          ctClips: clips,
          onDone: (result: PackageResult) => {
            if (finished.current) return;
            finished.current = true;
            mounted = null;
            doneRef.current(Math.max(0, Math.min(1, Number(result.score) || 0)));
          },
        });
        // The game is measured out of sight; then its placeholder gives way, the card is placed for it once, and it fades in.
        const place = host.current;
        target.style.visibility = 'hidden';
        unfit = fitStage(place, target, () => {
          target.style.visibility = '';
          place.dataset.ready = '1';
          settleCard(place);
        });
        window.clearTimeout(late);
        setSlow(false);
      }).catch((e: Error) => { if (alive) setError(e.message); });
      return () => { alive = false; window.clearTimeout(late); mounted?.stop(); unfit(); backdrops.clear(); };
      // Mounted once per round: the package keeps its own state.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [attempt]);

    if (error) {
      return (
        <div className="mg-intro">
          <p title={error}>{tx('The mini-game didn’t load.', 'Mini-game gagal dimuat.')}</p>
          <button type="button" className="btn pri" onClick={() => { setError(null); setAttempt(attempt + 1); }}>{tx('Try again', 'Coba lagi')}</button>
          <button type="button" className="btn" onClick={() => doneRef.current(0.5)}>{tx('Continue with an average result', 'Lanjut dengan hasil rata-rata')}</button>
        </div>
      );
    }
    return (
      <>
        <div ref={host} className="mg-package" />
        {slow && <div className="mg-intro" role="status"><p>{tx('Slow connection. Trying again…', 'Koneksi lambat. Mencoba lagi…')}</p></div>}
      </>
    );
  };
}

/** The package's own tips for a game's start screen, once its script has loaded. */
export function usePackageTips(game: GameId): string[] {
  const [tips, setTips] = useState<string[]>([]);
  useEffect(() => {
    if (!PACKAGE_GAMES[game]) { setTips([]); return; }
    let alive = true;
    loadPackageGame(game).then((api) => { if (alive) setTips((api.tips ?? []).filter((t) => !isTouch() || !/\bkeys?\b|\bkeyboard\b|\btombol (angka|panah|spasi)\b/i.test(t))); }).catch(() => undefined);
    return () => { alive = false; };
  }, [game]);
  return tips;
}
