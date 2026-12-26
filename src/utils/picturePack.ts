// ─────────────────────────────────────────────────────────────
// PICTURE PACK (v0.9, ADR-099): the shops' and places' pictures come as
// one file (vite.config.ts makes it from public/), so the loading screen
// brings all of them at once and no shop has to wait for its shelves.
// Each picture is then found in memory under its usual address
// (picture(url)). If the pack isn't there, the address itself still works.
// ─────────────────────────────────────────────────────────────

import { bytesOf, download, forget, inMemory, keep } from './download';

const URL_OF_PACK = `${import.meta.env.BASE_URL}packs/pictures.bin`;
/** About how big the pack is (bytes): only moves the loader's bar. */
const PACK_BYTES = 2_100_000;

/** The pack's list: each picture's address (under public/) with where it starts and ends in the file. */
export function readList(head: ArrayBuffer): { name: string; from: number; to: number }[] {
  const length = new DataView(head).getUint32(0, true);
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(head, 4, length))) as [string, number][];
  let at = 4 + length;
  return list.map(([name, size]) => ({ name, from: at, to: (at += size) }));
}

export async function openPicturePack(): Promise<void> {
  const file = await (await fetch(await download(URL_OF_PACK))).blob();
  for (const { name, from, to } of readList(await file.arrayBuffer())) {
    keep(`${import.meta.env.BASE_URL}${name}`, file.slice(from, to, name.endsWith('.webp') ? 'image/webp' : 'image/png'));
  }
  forget(URL_OF_PACK);
}

/** How much of it is here (0 to 1). */
export const packArrived = (): number => Math.min(1, bytesOf(URL_OF_PACK) / PACK_BYTES);

/** The address to show a picture from: in memory when it is here. */
export const picture = (url: string): string => inMemory(url) ?? url;
