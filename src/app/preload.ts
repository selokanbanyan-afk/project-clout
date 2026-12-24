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
//     scenes – the scene engine (world/scene.ts sceneReady)
//     story  – New Game only: the cold open's pictures (cinema/cards.ts)
//     room   – the player's home unpacked for the time of day
//              (prepareHome) and the theme's background pictures. The
//              characters are drawn by code (the rig): nothing to load.
//
// Every job runs once and is remembered, so a second Continue finds it
// all ready and skips the loader. Nothing here ever blocks for good: a
// failed job counts as finished (the game copes: plain stages, no music)
// and is tried again next time.
// ─────────────────────────────────────────────────────────────

import { getAudioSettings } from '../audio/audioSettings';
import { musicArrived, musicPrimed, primeMusic } from '../audio/music';
import { musicFor } from '../audio/musicContext';
import type { MusicId } from '../config/audioConfig';
import type { LoadStepId } from '../config/loadingConfig';
import { findHome } from '../data/homes';
import { createInitialState, getState } from '../game/store';
import type { GameState } from '../game/types';
import { allSets, makeCards } from '../story/cinema/cards';
import { prepareHome, sceneReady } from '../world/scene';
import { homePlace } from '../world/StudioScene';
import { getFront, hideTitle, showColdOpen, showLoading } from './front';
import { gameSteps, menuSteps, type StepStatus } from './loadProgress';

// ── Jobs: each runs once; `done` once it has settled (a failure is forgotten, so the next run tries again) ──

const jobs = new Map<string, { p: Promise<void>; done: boolean }>();
function job(key: string, run: () => Promise<unknown>): Promise<void> {
  const had = jobs.get(key);
  if (had) return had.p;
  const entry = { p: Promise.resolve(), done: false };
  entry.p = Promise.resolve().then(run).then(
    () => { entry.done = true; },
    () => { entry.done = true; jobs.delete(key); },
  );
  jobs.set(key, entry);
  return entry.p;
}
const jobDone = (key: string): boolean => jobs.get(key)?.done ?? false;

// ── Pictures ──

/** Pictures kept referenced, so the browser keeps them decoded. */
const pictures = new Map<string, HTMLImageElement>();
function loadPicture(url: string): Promise<void> {
  return new Promise((ok) => {
    if (pictures.get(url)?.complete) { ok(); return; }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { (img.decode ? img.decode() : Promise.resolve()).then(() => ok(), () => ok()); };
    img.onerror = () => ok();
    img.src = url;
    pictures.set(url, img);
  });
}
const loadPictures = (urls: string[]) => Promise.all(urls.map(loadPicture));

/** The theme's background pictures as the stylesheet has them now (the scene layers and the backdrop). */
function themePictures(): string[] {
  if (typeof document === 'undefined') return [];
  const urls = new Set<string>();
  for (const el of document.querySelectorAll<HTMLElement>('.e2, .e2 > .scene > .scene__layer, .e2 > .bg > i')) {
    const cs = getComputedStyle(el);
    for (const value of [cs.backgroundImage, cs.getPropertyValue('mask-image'), cs.getPropertyValue('-webkit-mask-image')]) {
      for (const m of (value ?? '').matchAll(/url\(["']?([^"')]+)["']?\)/g)) if (!m[1].startsWith('data:')) urls.add(m[1]);
    }
  }
  return [...urls];
}
const themeJob = (): Promise<void> => { const urls = themePictures(); return job(`look|${urls.join('|')}`, () => loadPictures(urls)); };
const themeReady = (): boolean => jobDone(`look|${themePictures().join('|')}`);

/** The fonts the title and the loaders use (the wordmark, the text, the pixel labels). */
function fontsJob(): Promise<void> {
  return job('fonts', async () => {
    const f = typeof document === 'undefined' ? undefined : document.fonts;
    if (!f) return;
    await Promise.all(['400 1em Michroma', "400 1em 'Varela Round'", '400 1em Silkscreen'].map((font) => f.load(font).catch(() => [])));
    await f.ready;
  });
}

// ── Steps ──

type Step = { id: LoadStepId; key: string; run: () => Promise<void>; ready: () => boolean; part?: () => number; after?: LoadStepId };

const musicOn = (): boolean => { const s = getAudioSettings(); return !s.muted && s.music > 0; };

function musicStep(id: MusicId): Step {
  return { id: 'music', key: `music|${id}`, run: () => job(`music|${id}`, () => primeMusic(id)), ready: () => musicPrimed(id), part: () => musicArrived(id) * 0.8 };
}

const scenesStep = (): Step => ({ id: 'scenes', key: 'scenes', run: () => job('scenes', sceneReady), ready: () => jobDone('scenes') });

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
      place.kind === 'home' ? prepareHome(place.home, place.light, place.look) : Promise.resolve(),
      themeJob(),
    ])),
    ready: () => jobDone(key) && themeReady(),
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
  return gameSteps(kind, musicOn()).map((id) => (id === 'music' ? musicStep(track) : id === 'scenes' ? scenesStep() : id === 'story' ? storyStep() : roomStep(landing)));
}

/**
 * New Game or Continue from the title: the game loader first, unless everything is already there (a second
 * Continue), then the cold open (New Game) or the game, with `then` at that switch. `state`: the game that
 * will be played (a save being loaded), when it isn't the current one. Not from the title (Settings in the
 * game): straight on, as before.
 */
export function enterGame(kind: 'new' | 'continue', then?: () => void, state: GameState = getState()): void {
  const go = () => (kind === 'new' ? showColdOpen(then) : hideTitle(then));
  if (getFront() !== 'title') { go(); return; }
  const steps = gamePlanSteps(kind, state);
  if (steps.every((s) => s.ready())) { go(); return; }
  gameRun = begin(steps);
  showLoading(kind === 'new' ? 'coldOpen' : null, then);
}
