// ─────────────────────────────────────────────────────────────
// PACKAGE MINI-GAMES (v0.8): the twelve games of the Clout Tycoon
// mini-game package, installed unchanged in public/minigames/.
//
// They are plain scripts that attach to window.MiniGames, so they are
// loaded on demand with <script> tags, in the package's order: core.js,
// props.js, then the game. They draw with the same rig the game uses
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
import { PACKAGE_ART, PACKAGE_BACKDROP, PACKAGE_GAMES, PACKAGE_LEVEL_MAX, PACKAGE_PLACE, QUIET_AT_HOME, type BackdropPattern, type GameId } from '../../data/minigames';
import { findPerson, personCharacter } from '../../data/people';
import type { GameState, OwnedPet } from '../../game/types';
import { capture } from '../../world/capture';
import { playerPlace } from '../../world/PostPicture';
import { playerOutfits } from '../../world/VideoPlayer';
import { lightFor, loadScene, type PlaceSpec } from '../../world/scene';
import type { GameContext, GameProps } from './kit';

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
  core.pic = (name) => backdrops.get(name) ?? own(name);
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
  const own = await image(win.MG_ART?.[pic] ?? `${BASE}art/${pic}.png`).catch(() => null);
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

const BASE = `${import.meta.env.BASE_URL}minigames/`;
/** Our own games in the package's style (safe to edit): public/minigames-ct/. */
const OWN = `${import.meta.env.BASE_URL}minigames-ct/`;
const loaded = new Map<string, Promise<void>>();
const win = globalThis as unknown as { CTRig?: unknown; MiniGames?: MiniGamesGlobal; MG_ART?: Record<string, string> };

/** Loads a classic script once (later calls share the same promise). */
function script(file: string, dir = BASE): Promise<void> {
  const src = `${dir}src/${file}.js`;
  let hit = loaded.get(src);
  if (!hit) {
    hit = new Promise<void>((ok, fail) => {
      const tag = document.createElement('script');
      tag.src = src;
      tag.async = false;
      tag.onload = () => ok();
      tag.onerror = () => { loaded.delete(src); fail(new Error(`Could not load ${src}`)); };
      document.head.append(tag);
    });
    loaded.set(src, hit);
  }
  return hit;
}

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
  link.href = `${BASE}minigames.css`;
  // Our own games' few extra rules, all under .mg-host .ct-… (nothing the package uses).
  const own = document.createElement('link');
  own.rel = 'stylesheet';
  own.href = `${OWN}minigames-ct.css`;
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
.mg-host .game .stage { max-width: min(100%, calc((var(--mg-room, 100vh) - 12px) * var(--mg-ar, 2) + 12px)); }
@container app (max-height: 479px) {
  .mg-host .game:has(> .stage) { grid-template-columns: minmax(0, 1fr) minmax(180px, 36%); align-items: start; align-content: start; gap: 8px 12px; }
  .mg-host .game:has(> .stage) > .stage { grid-column: 1; grid-row: 1 / span 6; }
  .mg-host .game:has(> .stage) > :not(.stage) { grid-column: 2; }
  .mg-host .game:has(> .stage) .brief { flex-wrap: wrap; gap: 6px 8px; padding: 6px 8px; }
  .mg-host .game:has(> .stage) .brief > canvas { width: 48px; height: 48px; }
  .mg-host .game:has(> .stage) .brief b { font-size: 16px; }
  .mg-host .game:has(> .stage) .under { flex-direction: column; align-items: stretch; gap: 8px; }
  .mg-host .game:has(> .stage) .tray { justify-content: center; gap: 6px; }
  .mg-host .game:has(> .stage) .tray .polaroid { width: 52px; }
}
`;

/** How tall the stage may be so that the flow card fits on screen, kept up to date as the card or screen changes. */
function fitStage(outer: HTMLElement, host: HTMLElement): () => void {
  const flow = outer.closest<HTMLElement>('.flow');
  const body = outer.closest<HTMLElement>('.wb, .flow__body');
  // The box the card is drawn in (v0.9: FlowLayer wraps cards in boxless `display: contents` elements; skip them).
  let parent = flow?.parentElement ?? null;
  while (parent && getComputedStyle(parent).display === 'contents') parent = parent.parentElement;
  if (!flow || !body || !parent) return () => undefined;
  let frame = 0;
  const measure = () => {
    frame = 0;
    const stage = host.querySelector<HTMLElement>('.stage');
    const canvas = stage?.querySelector('canvas');
    if (!stage || !canvas || !canvas.height) return;
    stage.style.setProperty('--mg-ar', String(canvas.width / canvas.height));
    // Room for the card: the space it is drawn in, less a small edge (the card's max-height is 100% - 24px).
    const avail = parent.clientHeight - 24;
    // Everything in the card but the stage, including what is scrolled out of sight. With the controls
    // beside the picture (a short screen, HOST_CSS) the whole game box is left out: the picture has its own column.
    const game = stage.parentElement;
    const beside = !!game && getComputedStyle(game).gridTemplateColumns.trim().split(/\s+/).length > 1;
    const rest = flow.offsetHeight - body.clientHeight + body.scrollHeight - (beside ? game.offsetHeight : stage.offsetHeight);
    const room = Math.max(140, Math.floor(avail - rest - 4));
    const old = parseFloat(host.style.getPropertyValue('--mg-room')) || 0;
    if (Math.abs(old - room) > 1) host.style.setProperty('--mg-room', `${room}px`);
  };
  const soon = () => { if (!frame) frame = requestAnimationFrame(measure); };
  const watch = new ResizeObserver(soon);
  watch.observe(parent);
  watch.observe(host);
  soon();
  return () => { watch.disconnect(); cancelAnimationFrame(frame); };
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
  ],
  commentCheck: [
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
      let code = await (await fetch(`${BASE}src/${entry.file}.js`)).text();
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
  // Its pictures are served from public/minigames/art/.
  win.MG_ART ??= Object.fromEntries(PACKAGE_ART.map((name) => [name, `${BASE}art/${name}.png`]));
  await script('core');
  hookPictures();
  await script('props');
  await script('art', OWN); // our drawing kit, and its small fixes to the package's props (ADR-072)
  if (entry.own) await script('kit', OWN); // the shared frame of our own games
  await script(entry.file, entry.own ? OWN : BASE);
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

    useEffect(() => {
      let mounted: MountedGame | null = null;
      let alive = true;
      let unfit = () => {};
      const quiet = ctx.location === 'home' && QUIET_AT_HOME.includes(game);
      const comments = game === 'commentCheck' && ctx.comments?.length ? ctx.comments.map((c) => ({ kind: dutyKind(c), text: c.text, handle: c.author })) : undefined;
      const load = loadPackageGame(game).then(async (api) => (quiet || comments ? (await editedGame(game)) ?? api : api));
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
          partner: partner ? rigLook(personCharacter(partner) as RigCharacter) : undefined,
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
          onDone: (result: PackageResult) => {
            if (finished.current) return;
            finished.current = true;
            mounted = null;
            doneRef.current(Math.max(0, Math.min(1, Number(result.score) || 0)));
          },
        });
        unfit = fitStage(host.current, target);
        // v0.9: the game is drawn: its placeholder gives way and the game fades in (motion-flow.css).
        host.current.dataset.ready = '1';
      }).catch((e: Error) => { if (alive) setError(e.message); });
      return () => { alive = false; mounted?.stop(); unfit(); backdrops.clear(); };
      // Mounted once per round: the package keeps its own state.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (error) {
      return (
        <div className="mg-intro">
          <p>The mini-game could not load ({error}).</p>
          <button type="button" className="btn pri" onClick={() => doneRef.current(0.5)}>Continue with an average result</button>
        </div>
      );
    }
    return <div ref={host} className="mg-package" />;
  };
}

/** The package's own tips for a game's start screen, once its script has loaded. */
export function usePackageTips(game: GameId): string[] {
  const [tips, setTips] = useState<string[]>([]);
  useEffect(() => {
    if (!PACKAGE_GAMES[game]) { setTips([]); return; }
    let alive = true;
    loadPackageGame(game).then((api) => { if (alive) setTips(api.tips ?? []); }).catch(() => undefined);
    return () => { alive = false; };
  }, [game]);
  return tips;
}
