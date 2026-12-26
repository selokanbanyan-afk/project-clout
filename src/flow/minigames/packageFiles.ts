// ─────────────────────────────────────────────────────────────
// THE MINI-GAMES' FILES (v0.9, ADR-091): the package's (public/minigames/)
// and our own (public/minigames-ct/). The game loader downloads all of
// them (app/preload.ts), so a mini-game never waits for the network and
// never opens blank. Played before they are here ("Play anyway"), a game
// waits for its own files, which keep being asked for.
// ─────────────────────────────────────────────────────────────

import { PACKAGE_ART, PACKAGE_GAMES } from '../../data/minigames';
import { download, downloadPicture, inMemory, runScript } from '../../utils/download';

const BASE = `${import.meta.env.BASE_URL}minigames/`;
/** Our own games in the package's style (safe to edit): public/minigames-ct/. */
const OWN = `${import.meta.env.BASE_URL}minigames-ct/`;

export const PACKAGE_CSS = [`${BASE}minigames.css`, `${OWN}minigames-ct.css`] as const;
export const codeUrl = (file: string, own = false): string => `${own ? OWN : BASE}src/${file}.js`;
const artUrl = (name: string): string => `${BASE}art/${name}.png`;

const all = (): string[] => [
  codeUrl('core'), codeUrl('props'), codeUrl('art', true), codeUrl('kit', true), ...PACKAGE_CSS,
  ...Object.values(PACKAGE_GAMES).map((g) => codeUrl(g.file, g.own)),
  ...PACKAGE_ART.map(artUrl),
];

/** Downloads everything; done when all of it is in memory. */
export const preloadPackage = (): Promise<unknown> => Promise.all([...new Set(all())].map(download));
/** How much of it is here (0 to 1). */
export const packageArrived = (): number => { const urls = all(); return urls.filter(inMemory).length / urls.length; };

const ran = new Map<string, Promise<void>>();
/** Runs one of the package's scripts once (later calls share the same promise). */
export function packageScript(file: string, own = false): Promise<void> {
  const url = codeUrl(file, own);
  let p = ran.get(url);
  if (!p) {
    p = runScript(url).catch((e) => { ran.delete(url); throw e; });
    ran.set(url, p);
  }
  return p;
}

const art = new Map<string, Promise<HTMLImageElement>>();
/** One of the package's own pictures, or null when it has none by that name. */
export function packageArt(name: string): Promise<HTMLImageElement> | null {
  if (!(PACKAGE_ART as readonly string[]).includes(name)) return null;
  let p = art.get(name);
  if (!p) {
    p = downloadPicture(artUrl(name));
    p.catch(() => art.delete(name));
    art.set(name, p);
  }
  return p;
}
