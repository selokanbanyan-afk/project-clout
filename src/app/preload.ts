// ─────────────────────────────────────────────────────────────
// PRELOAD (v0.9, ADR-081): what the two loading screens wait for.
//
//   Menu loader (once, before the title; story/LoadingScreen.tsx):
//     look  – the fonts and the theme's background pictures
//     music – the title track's file, downloaded and decoded before the
//             tap (audio/music.ts primeMusic), so the tap starts it at once
//   Game loader (New Game, Continue, a loaded save, from the title):
//     music  – the track where the player lands (the Studio by day or
//              night, or an event), decoded. New Game: the Studio's day
//              track, for after the story (the cold open is silent).
//     scenes – the scene engine (world/scene.ts sceneReady) and the
//              small pictures of the places (in the picture pack)
//     story  – New Game only: the cold open's pictures (cinema/cards.ts)
//     games  – every mini-game's files (flow/minigames/packageFiles.ts)
//     shops  – every shop's pictures in one file (utils/picturePack.ts),
//              the shops' insides for the time of day, the town map
//     room   – the player's home unpacked for the whole day
//              (prepareHome) and the theme's background pictures. The
//              characters are drawn by code (the rig): nothing to load.
//
// Every job runs once and is remembered, so a second Continue finds it
// all ready and skips the loader. A failed or stalled download is asked
// for again until it is here (utils/download.ts): it never counts as
// finished (ADR-091). The game never opens before everything is here,
// however long it takes (ADR-093).
// ─────────────────────────────────────────────────────────────

import { getAudioSettings } from '../audio/audioSettings';
import { musicArrived, musicHere, musicPrimed, primeMusic } from '../audio/music';
import { musicFor } from '../audio/musicContext';
import type { MusicId } from '../config/audioConfig';
import { LOADING, type LoadStepId } from '../config/loadingConfig';
import { findHome } from '../data/homes';
import { createInitialState, getState } from '../game/store';
import type { GameState } from '../game/types';
import { allSets, makeCards } from '../story/cinema/cards';
import { packageArrived, preloadPackage } from '../flow/minigames/packageFiles';
import { bytesOf, download, downloadPicture, inMemory, waitBefore } from '../utils/download';
import { openPicturePack, packArrived } from '../utils/picturePack';
import { ENGINE_URL, lightFor, prepareHome, preparePlace, sceneReady } from '../world/scene';
import { STORE_SCENE } from '../data/sceneMap';
import { paintTown } from '../panels/Map/townPreload';
import { homePlace } from '../world/StudioScene';
import { hideTitle, showColdOpen, showLoading } from './front';
import { gameSteps, menuSteps, type StepStatus } from './loadProgress';

// ── Jobs: each runs once; `done` once it has settled (a failure is forgotten, so the next run tries again) ──

const jobs = new Map<string, { p: Promise<void>; done: boolean }>();
/** Runs a job once. One that fails is run again until it works (its downloads already repeat by themselves). */
function job(key: string, run: () => Promise<unknown>): Promise<void> {
  const had = jobs.get(key);
  if (had) return had.p;
  const entry = { p: Promise.resolve(), done: false };
  entry.p = (async () => {
    for (let n = 0; ; n++) {
      try { await run(); entry.done = true; return; } catch (e) { console.warn(`Loading ${key} failed, trying again`, e); }
      await new Promise((ok) => setTimeout(ok, waitBefore(n)));
    }
  })();
  jobs.set(key, entry);
  return entry.p;
}
const jobDone = (key: string): boolean => jobs.get(key)?.done ?? false;

// ── Pictures ──

/** Pictures kept referenced, so the browser keeps them decoded. */
const pictures = new Map<string, HTMLImageElement>();
/** Downloads and decodes a picture, however many tries it takes (utils/download.ts). A missing file is let go. */
async function loadPicture(url: string): Promise<void> {
  if (pictures.has(url)) return;
  try { pictures.set(url, await downloadPicture(url)); } catch (e) { console.warn('Picture left out', e); }
}
const loadPictures = (urls: string[]) => Promise.all(urls.map(loadPicture));

// ── The theme's background ──

const BG = ['backgroundImage', 'maskImage', 'webkitMaskImage'] as const;
const FILE = /url\(["']?([^"')]+)["']?\)/g;
const layers = () => (typeof document === 'undefined' ? [] : [...document.querySelectorAll<HTMLElement>('.e2, .e2 > .scene > .scene__layer, .e2 > .bg > i')]);
/** A layer's pictures as the stylesheet has them (our own copies taken off first). */
function sheetValues(el: HTMLElement): [(typeof BG)[number], string][] {
  for (const k of BG) if (el.style[k]) el.style[k] = '';
  const cs = getComputedStyle(el);
  return BG.map((k) => [k, cs[k] ?? '']);
}
const filesIn = (value: string): string[] => [...value.matchAll(FILE)].map((m) => m[1]).filter((u) => !/^(data|blob):/.test(u));

/** The background pictures of the theme that is on (with the sizes and masks of its layers). */
let themeFiles: { theme: string; urls: string[] } | null = null;
const themeName = () => document.documentElement.getAttribute('data-theme') ?? '';
function themePictures(): string[] {
  if (typeof document === 'undefined') return [];
  // Before the page has drawn its layers there is nothing to read yet: don't remember that as "no pictures".
  if (!layers().length) return [];
  if (themeFiles?.theme !== themeName()) themeFiles = { theme: themeName(), urls: [...new Set(layers().flatMap((el) => sheetValues(el).flatMap(([, v]) => filesIn(v))))] };
  return themeFiles.urls;
}

/**
 * The stylesheet asks for a background picture once, and one that failed stays blank until the page is reloaded. So
 * each layer is given our own copy, which is certainly here.
 */
function paintTheme(): void {
  for (const el of layers()) {
    for (const [k, value] of sheetValues(el)) {
      const urls = filesIn(value);
      if (urls.length && urls.every(inMemory)) el.style[k] = value.replace(FILE, (all, u: string) => (inMemory(u) ? `url("${inMemory(u)}")` : all));
    }
  }
}
async function themeJob(): Promise<void> {
  // The menu loader starts while the page is still being drawn: wait for the background's layers.
  while (typeof document !== 'undefined' && !layers().length) await new Promise((ok) => setTimeout(ok, LOADING.tickMs));
  const theme = themeName(), urls = themePictures();
  return job(`look|${urls.join('|')}`, () => loadPictures(urls)).then(() => { if (themeName() === theme) paintTheme(); });
}
const themeReady = (): boolean => layers().length > 0 && jobDone(`look|${themePictures().join('|')}`);
/** Another theme picked in the game: its background is looked after in the same way. */
if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
  new MutationObserver(() => { if (themeFiles) { for (const el of layers()) sheetValues(el); void themeJob(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/** The fonts the title and the loaders use (the wordmark, the text, the pixel labels): theme-e.css has the same files. */
const FONTS = { Michroma: 'michroma_400', 'Varela Round': 'varela-round_400', Silkscreen: 'silkscreen_400' };
function fontsJob(): Promise<void> {
  return job('fonts', async () => {
    const f = typeof document === 'undefined' ? undefined : document.fonts;
    if (!f) return;
    await Promise.all(Object.entries(FONTS).map(async ([name, file]) => {
      if ((await f.load(`400 1em '${name}'`).catch(() => [])).length) return;
      // The browser asks for a font once; after a failure we bring it ourselves.
      const face = new FontFace(name, `url(${await download(`${import.meta.env.BASE_URL}assets/ui/fonts/${file}.woff2`)})`, { weight: '400' });
      f.add(await face.load());
    }));
  });
}

// ── Steps ──

type Step = { id: LoadStepId; key: string; run: () => Promise<void>; ready: () => boolean; part?: () => number; after?: LoadStepId };

const musicOn = (): boolean => { const s = getAudioSettings(); return !s.muted && s.music > 0; };

/** The track's file is really here; unpacking it gets musicUnpackMs (a phone that can't isn't kept waiting for ever). */
async function waitForMusic(id: MusicId): Promise<void> {
  await musicHere(id);
  await Promise.race([primeMusic(id), new Promise((ok) => setTimeout(ok, LOADING.musicUnpackMs))]);
}

function musicStep(id: MusicId): Step {
  return { id: 'music', key: `music|${id}`, run: () => job(`music|${id}`, () => waitForMusic(id)), ready: () => musicPrimed(id), part: () => musicArrived(id) * 0.8 };
}

/** The scene engine (it draws every place). */
const scenesStep = (): Step => ({
  id: 'scenes', key: 'scenes',
  run: () => job('scenes', async () => {
    await sceneReady();
  }),
  ready: () => jobDone('scenes'), part: () => bytesOf(ENGINE_URL) / LOADING.engineBytes,
});

/** Every mini-game's files (about 0.9 MB): they used to be asked for when a game was first played. */
const gamesStep = (): Step => ({ id: 'games', key: 'games', run: () => job('games', () => preloadPackage()), ready: () => jobDone('games'), part: packageArrived });

/** The shops: all their pictures (and the places' small ones), their insides as they are now, and the town map (ADR-100). */
function shopsStep(state: GameState): Step {
  const time = Math.min(3, state.day.slotIndex);
  const key = `shops|${time}`;
  return {
    id: 'shops', key, part: () => packArrived() * 0.6, ready: () => jobDone(key),
    run: () => job(key, async () => {
      await job('pictures', () => openPicturePack().catch((e) => { console.warn('No picture pack: pictures come one by one', e); }));
      for (const id of Object.values(STORE_SCENE)) await preparePlace(id, lightFor(null, { kind: 'location', id }, time));
      await paintTown(state.player.day).catch(() => {});
    }),
  };
}

/** The story's pictures: every layer of every set the cold open's cards use. */
let storyUrls: string[] | null = null;
const storyStep = (): Step => ({
  id: 'story', key: 'story',
  run: () => job('story', () => {
    storyUrls ??= [...new Set(allSets(makeCards().cards).flatMap((s) => s.layers.map((l) => l.src)).filter((u): u is string => !!u))];
    return loadPictures(storyUrls);
  }),
  ready: () => jobDone('story'),
});

/** The player's home as the Studio will draw it (StudioScene's homePlace), unpacked for its time of day. */
function roomStep(state: GameState): Step {
  const place = homePlace(null, state, findHome(state.owned.homeId), state.day.slotIndex);
  const key = place.kind === 'home' ? `room|${place.home}|${place.light}|${JSON.stringify(place.look ?? {})}` : 'room';
  return {
    id: 'room', key, after: 'scenes',
    run: () => job(key, () => Promise.all([
      // The time of day it is now first, then the rest of the day, so no slot opens on an empty room.
      ...(place.kind === 'home' ? [0, 1, 2, 3].map((n) => prepareHome(place.home, (place.light + n) % 4, place.look)) : []),
      themeJob(),
      fontsJob(),
    ])),
    ready: () => jobDone(key) && themeReady() && jobDone('fonts'),
  };
}

// ── Runs ──

export type LoadRun = { startedAt: number; ids: LoadStepId[]; status: () => StepStatus[]; ready: () => boolean };

function begin(steps: Step[]): LoadRun {
  const startedAt = performance.now();
  const since = new Map<LoadStepId, number>();
  for (const s of steps) {
    if (!s.after) since.set(s.id, startedAt);
    void s.run().then(() => {
      // A step that waits for another starts its creep once that one is done.
      for (const t of steps) if (t.after === s.id) since.set(t.id, performance.now());
    });
  }
  const status = (): StepStatus[] => steps.map((s) => ({ id: s.id, done: s.ready() || jobDone(s.key), since: since.get(s.id) ?? null, part: s.part?.() }));
  return { startedAt, ids: steps.map((s) => s.id), status, ready: () => steps.every((s) => s.ready()) };
}

/** The menu loader's run: fonts and pictures, and the title music when it can be heard. */
export function startMenuLoad(): LoadRun {
  const look: Step = { id: 'look', key: 'menu-look', run: () => job('menu-look', () => Promise.all([fontsJob(), themeJob()])), ready: () => jobDone('menu-look') };
  return begin(menuSteps(musicOn()).map((id) => (id === 'look' ? look : musicStep('title'))));
}

let gameRun: LoadRun | null = null;
/** The game loader's run in progress (LoadingScreen reads it). */
export const currentGameLoad = (): LoadRun | null => gameRun;

function gamePlanSteps(kind: 'new' | 'continue', state: GameState): Step[] {
  // Where the player lands: a new game wakes up in the Studio on a fresh Day 1 morning after the story.
  const landing = kind === 'new' ? createInitialState('new') : state;
  const track = musicFor(null, null, landing).track ?? 'studio-day';
  return gameSteps(kind, musicOn()).map((id) => (id === 'music' ? musicStep(track) : id === 'scenes' ? scenesStep() : id === 'story' ? storyStep() : id === 'games' ? gamesStep() : id === 'shops' ? shopsStep(landing) : roomStep(landing)));
}

/**
 * New Game or Continue from the title: the game loader first, unless everything is already there (a second
 * Continue), then the cold open (New Game) or the game, with `then` at that switch. `state`: the game that
 * will be played (a save being loaded), when it isn't the current one. The same from Settings in the game: a
 * New Game there still needs the story's pictures.
 */
export function enterGame(kind: 'new' | 'continue', then?: () => void, state: GameState = getState()): void {
  const go = () => (kind === 'new' ? showColdOpen(then) : hideTitle(then));
  const steps = gamePlanSteps(kind, state);
  if (steps.every((s) => s.ready())) { go(); return; }
  gameRun = begin(steps);
  showLoading(kind === 'new' ? 'coldOpen' : null, then);
}
