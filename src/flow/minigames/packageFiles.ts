// ─────────────────────────────────────────────────────────────
// THE MINI-GAMES' FILES (v0.9, ADR-091): the package's (public/minigames/)
// and our own (public/minigames-ct/). The game loader downloads all of
// them (app/preload.ts), so a mini-game never waits for the network and
// never opens blank. If one were ever missing, the game
// waits for its own files, which keep being asked for.
//
// Their words (ADR-102): the package's files are never edited, so the
// texts in them are swapped for ours, in the player's language, as each
// one runs (data/minigameText.ts). Our own games hold both languages
// and ask for the right one with window.CT_TX('English', 'Indonesian').
// ─────────────────────────────────────────────────────────────

import { packageSource } from '../../data/minigameText';
import { PACKAGE_ART, PACKAGE_GAMES } from '../../data/minigames';
import { tx } from '../../text/language';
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

/** Our own games' texts: CT_TX('English', 'Indonesian') gives the player's language. Set before any game's script runs. */
(globalThis as unknown as { CT_TX?: typeof tx }).CT_TX = tx;

/** A package file's code with its words swapped; the file as it is when a swap would break it. */
export async function packageCode(file: string): Promise<string> {
  const source = await (await fetch(await download(codeUrl(file)))).text();
  try {
    const text = packageSource(file, source);
    new Function(text); // only checks that it still parses
    return text;
  } catch {
    return source;
  }
}

/** Runs a package file with our words in it (from memory: it has been downloaded). */
async function runReworded(file: string, url: string): Promise<void> {
  const address = URL.createObjectURL(new Blob([await packageCode(file)], { type: 'text/javascript' }));
  try {
    await new Promise<void>((ok, fail) => {
      const tag = document.createElement('script');
      tag.src = address;
      tag.onload = () => ok();
      tag.onerror = () => { tag.remove(); fail(new Error(`Could not run ${url}`)); };
      document.head.append(tag);
    });
  } finally { URL.revokeObjectURL(address); }
}

const ran = new Map<string, Promise<void>>();
/** Runs one of the package's scripts once (later calls share the same promise). */
export function packageScript(file: string, own = false): Promise<void> {
  const url = codeUrl(file, own);
  let p = ran.get(url);
  if (!p) {
    p = (own ? runScript(url) : runReworded(file, url)).catch((e) => { ran.delete(url); throw e; });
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
