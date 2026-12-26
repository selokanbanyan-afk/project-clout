// ─────────────────────────────────────────────────────────────
// DOWNLOADS THAT DON'T GIVE UP (v0.9, ADR-091).
//
// A phone's connection drops or stalls for a moment all the time. The
// browser asks for a picture or a script once: if that one request
// fails, or hangs, the picture stays missing until the page is
// reloaded. Everything the loading screen waits for comes through here
// instead:
//   - a request with no new bytes for STALL_MS is dropped and asked again
//   - a failed one is asked again, a little later each time, and at once
//     when the phone is back online
//   - what arrived is kept in memory (a blob: address), so nothing has to
//     be asked for again in the middle of the game
// Only a file that doesn't exist (404) fails for good.
// ─────────────────────────────────────────────────────────────

import { DOWNLOAD } from '../config/loadingConfig';

/** The file isn't there: asking again won't help. */
class Missing extends Error {}

const files = new Map<string, Promise<string>>();
const arrived = new Map<string, number>();
const done = new Map<string, string>();
/** Files being asked for again right now, and when that last happened. */
const again = new Set<string>();
let lastRetry = -Infinity;

/** Bytes of a file so far (unpacked), for the loader's bar. */
export const bytesOf = (url: string): number => arrived.get(url) ?? 0;
/** The file's size as the host gives it (packed files give none). */
const sizes = new Map<string, number>();
/** How much of a file is here (0 to 1; 0 while its size isn't known). */
export const partOf = (url: string): number => (done.has(url) ? 1 : sizes.get(url) ? Math.min(1, bytesOf(url) / sizes.get(url)!) : 0);
/** A download failed or stalled and is being asked for again (or was a moment ago, so a message doesn't flicker). */
export const retrying = (): boolean => again.size > 0 || performance.now() - lastRetry < DOWNLOAD.retryShownMs;
/** The file's address in memory, once it is here. */
export const inMemory = (url: string): string | undefined => done.get(url);

/** Waits, but not past the moment the phone is online again. */
function pause(ms: number): Promise<void> {
  return new Promise((ok) => {
    const go = () => { clearTimeout(t); window.removeEventListener('online', go); ok(); };
    const t = setTimeout(go, ms);
    window.addEventListener('online', go);
  });
}

/** How long to wait before try n (0 = the first repeat). */
export const waitBefore = (n: number): number => DOWNLOAD.waitMs[Math.min(n, DOWNLOAD.waitMs.length - 1)];

async function fetchOnce(url: string, repeat: boolean): Promise<Blob> {
  const stop = new AbortController();
  let timer = 0;
  const alive = () => { window.clearTimeout(timer); timer = window.setTimeout(() => stop.abort(), DOWNLOAD.stallMs); };
  alive();
  try {
    // A repeat goes past the browser's own copy, in case that one is the broken half of a file.
    const r = await fetch(url, { signal: stop.signal, cache: repeat ? 'reload' : 'default' });
    const type = r.headers.get('content-type') ?? '';
    // The host answers a missing file with the game's page.
    if (r.status === 404 || r.status === 410 || type.startsWith('text/html')) throw new Missing(`No such file: ${url}`);
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    if (!r.body) return await r.blob();
    sizes.set(url, r.headers.get('content-encoding') ? 0 : Number(r.headers.get('content-length')) || 0);
    const reader = r.body.getReader();
    const parts: BlobPart[] = [];
    let got = 0;
    for (;;) {
      const { done: end, value } = await reader.read();
      if (end) break;
      alive();
      parts.push(value as BlobPart);
      arrived.set(url, got += value.length);
    }
    return new Blob(parts, { type });
  } finally { window.clearTimeout(timer); }
}

// A few at a time, so the big files aren't starved by many small ones.
let running = 0;
const queue: (() => void)[] = [];
const turn = (): Promise<void> => (running < DOWNLOAD.atOnce ? (running++, Promise.resolve()) : new Promise((ok) => queue.push(ok)));
const next = (): void => { const go = queue.shift(); if (go) go(); else running--; };

/** Downloads a file, however many tries it takes, and keeps it. Resolves to its address in memory. */
export function download(url: string): Promise<string> {
  let p = files.get(url);
  if (!p) {
    p = (async () => {
      for (let n = 0; ; n++) {
        await turn();
        try {
          const address = URL.createObjectURL(await fetchOnce(url, n > 0));
          done.set(url, address);
          again.delete(url);
          return address;
        } catch (e) {
          if (e instanceof Missing) { files.delete(url); again.delete(url); throw e; }
          again.add(url); lastRetry = performance.now();
        } finally { next(); }
        await pause(waitBefore(n));
      }
    })();
    files.set(url, p);
  }
  return p;
}

/** Keeps a file that came inside another one (utils/picturePack.ts), as if it had been downloaded by its own address. */
export function keep(url: string, file: Blob): void {
  if (done.has(url)) return;
  const address = URL.createObjectURL(file);
  done.set(url, address);
  files.set(url, Promise.resolve(address));
}

/** Lets go of a file's memory (a big script that has run). */
export function forget(url: string): void {
  const address = done.get(url);
  if (address) URL.revokeObjectURL(address);
  done.delete(url); files.delete(url);
}

/** Downloads a classic script and runs it. */
export async function runScript(url: string): Promise<void> {
  const src = await download(url);
  await new Promise<void>((ok, fail) => {
    const tag = document.createElement('script');
    tag.src = src;
    tag.onload = () => ok();
    tag.onerror = () => { tag.remove(); fail(new Error(`Could not run ${url}`)); };
    document.head.append(tag);
  });
}

/** A picture, downloaded and decoded. */
export async function downloadPicture(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = /^(data|blob):/.test(url) ? url : await download(url);
  await img.decode().catch(() => { if (!img.naturalWidth) throw new Error(`Not a picture: ${url}`); });
  return img;
}

/**
 * Every other picture on the page (<img>: the shops, the feed…) comes when it is first shown. One that fails is asked
 * for again a few times, and again when the phone is back online, instead of staying broken until a reload.
 */
export function mendPictures(): void {
  const tries = new WeakMap<HTMLImageElement, number>();
  window.addEventListener('error', (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !/^https?:/.test(img.src)) return;
    const n = tries.get(img) ?? 0;
    if (n >= DOWNLOAD.pictureTries) return;
    tries.set(img, n + 1);
    const src = img.src;
    void pause(waitBefore(n)).then(() => { if (img.isConnected && img.src === src) img.src = src; });
  }, true);
}
