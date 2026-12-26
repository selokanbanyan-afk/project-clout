// ─────────────────────────────────────────────────────────────
// PACKAGE MINI-GAMES (v0.8): the twelve games of the Clout Tycoon
// mini-game package, installed unchanged in public/minigames/.
//
// They are plain scripts that attach to window.MiniGames, so they are
// loaded on demand and run as page scripts, in the package's order: core.js,
// props.js, then the game. On the way their words are swapped for ours, in
// the player's language (data/minigameText.ts, ADR-066); if that fails, the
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
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { CT, toNeon, type RigCharacter } from '../../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../../data/character';
import type { LocationId } from '../../data/locations';
import { PACKAGE_ART, PACKAGE_BACKDROP, PACKAGE_GAMES, PACKAGE_PLACE, type GameId } from '../../data/minigames';
import { packageSource } from '../../data/minigameText';
import { findPerson, personCharacter } from '../../data/people';
import type { GameState, OwnedPet } from '../../game/types';
import { capture } from '../../world/capture';
import { playerPlace } from '../../world/PostPicture';
import { tx } from '../../text/language';
import { lightFor, loadScene, type PlaceSpec } from '../../world/scene';
import type { GameContext, GameProps } from './kit';

type PackageResult = { score: number; stars: number; [key: string]: unknown };
type MountedGame = { stop(): void };
type PackageGameApi = {
  id: string; name: string; how: string; tips?: string[];
  mount(host: HTMLElement, options: Record<string, unknown>): MountedGame;
};
type PackageCore = { sound: boolean; pic: (name: string) => Promise<HTMLImageElement>; ctBackdrops?: boolean };
type MiniGamesGlobal = Record<string, PackageGameApi> & { core?: PackageCore };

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
  const at = b.at === 'post' ? ctx.location : b.at;
  if (!at) return null;
  const api = await loadScene();
  const slot = b.slot ?? ctx.slot ?? state.day.slotIndex;
  const place: PlaceSpec = b.at === 'post' || b.at === 'home'
    ? playerPlace(state, at as LocationId, slot, api)
    : { kind: 'location', id: at, light: lightFor(api, { kind: 'location', id: at }, slot), crowd: false };
  const pic = await capture(`minigame|${JSON.stringify(place)}`, () => ({ place, actors: [] }));
  return pic ? { pic: b.pic, url: pic.url } : null;
}

/** The rig's own character (what the package draws) from a look and what is worn. */
const rigLook = (c: RigCharacter) => toNeon(c).character;

const BASE = `${import.meta.env.BASE_URL}minigames/`;
const loaded = new Map<string, Promise<void>>();
const win = globalThis as unknown as { CTRig?: unknown; MiniGames?: MiniGamesGlobal; MG_ART?: Record<string, string> };

/** Runs a package file as it is, with a <script> tag. */
function runOriginal(src: string): Promise<void> {
  return new Promise<void>((ok, fail) => {
    const tag = document.createElement('script');
    tag.src = src;
    tag.async = false;
    tag.onload = () => ok();
    tag.onerror = () => fail(new Error(`Could not load ${src}`));
    document.head.append(tag);
  });
}

/** Reads a package file and swaps its words (data/minigameText.ts); null when that can't be done. */
async function reworded(file: string, src: string): Promise<string | null> {
  try {
    const answer = await fetch(src);
    // A missing file can come back as the app's own page: only a script counts.
    if (!answer.ok || !/javascript/.test(answer.headers.get('content-type') ?? '')) return null;
    const text = packageSource(file, await answer.text());
    // Only checks that it still parses; it runs below, as a page script.
    new Function(text);
    return text;
  } catch {
    return null;
  }
}

/** Loads a package file once (later calls share the same promise), with its words in the player's language. */
function script(file: string): Promise<void> {
  const src = `${BASE}src/${file}.js`;
  let hit = loaded.get(src);
  if (!hit) {
    hit = reworded(file, src).then((text) => {
      if (text === null) return runOriginal(src);
      const tag = document.createElement('script');
      tag.textContent = `${text}\n//# sourceURL=${src}`;
      document.head.append(tag); // an inline script runs as it is added
    });
    hit.catch(() => loaded.delete(src));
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
  const host = document.createElement('div');
  host.className = 'mg-host';
  root.append(link, host);
  // The games take Space and Enter only when the page or their own element has focus. Inside a shadow
  // root a clicked button reports the outer element instead, so a pointer click hands focus back.
  root.addEventListener('pointerup', () => (root.activeElement as HTMLElement | null)?.blur?.());
  return host;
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
  await script(entry.file);
  // Silkscreen is drawn inside some canvases: wait for it (the game already self-hosts it).
  await document.fonts?.load('700 10px Silkscreen').catch(() => undefined);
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
  return function PackageGame({ level, ctx, done }: GameProps) {
    const state = useGameState();
    const host = useRef<HTMLDivElement>(null);
    const finished = useRef(false);
    const doneRef = useRef(done);
    doneRef.current = done;
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      let mounted: MountedGame | null = null;
      let alive = true;
      Promise.all([loadPackageGame(game), drawBackdrop(game, state, ctx).catch(() => null)]).then(([api, backdrop]) => {
        if (!alive || !host.current) return;
        const target = isolate(host.current);
        const partner = ctx.partnerId ? findPerson(ctx.partnerId) : undefined;
        backdrops.clear();
        if (backdrop) backdrops.set(backdrop.pic, image(backdrop.url));
        mounted = api.mount(target, {
          level,
          character: rigLook(rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter),
          pet: petFor(state.owned.pets[0]),
          // The package shows the partner's name, and tells the two dancers apart by it.
          partner: partner ? { ...(rigLook(personCharacter(partner) as RigCharacter) as object), name: partner.name } : undefined,
          // Content games take their picture by name: ours when the engine drew it, else the package's nearest
          // (job games ask for their own picture names and ignore this).
          place: backdrop?.pic ?? (ctx.location ? PACKAGE_PLACE[ctx.location] : undefined),
          onDone: (result: PackageResult) => {
            if (finished.current) return;
            finished.current = true;
            mounted = null;
            doneRef.current(Math.max(0, Math.min(1, Number(result.score) || 0)));
          },
        });
      }).catch((e: Error) => { if (alive) setError(e.message); });
      return () => { alive = false; mounted?.stop(); backdrops.clear(); };
      // Mounted once per round: the package keeps its own state.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (error) {
      return (
        <div className="mg-intro">
          <p>{tx('The mini-game didn’t load', 'Mini-game gagal dimuat')} ({error}).</p>
          <button type="button" className="btn pri" onClick={() => doneRef.current(0.5)}>{tx('Continue with an average result', 'Lanjut dengan hasil rata-rata')}</button>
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
