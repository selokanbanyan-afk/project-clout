// ─────────────────────────────────────────────────────────────
// SHORT SAVE CODES (v0.9, ADR-105): 8 letters and numbers. A whole game
// can't fit in 8 characters, so the game is packed and kept on the game's
// own server (server/worker.js) for 90 days, and the code is its name.
// With no connection the long code still works (save.ts exportCode).
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { deserialize, serialize } from './save';
import type { GameState } from './types';

const CODE = /^[A-HJKMNP-Z2-9]{8}$/;
const TIMEOUT_MS = 12_000;
const MAX_TEXT = 8_000_000;

/** What was typed, as a code: capitals, no spaces or dashes. Null when it can't be a short code. */
export function tidyCode(text: string): string | null {
  const code = text.toUpperCase().replace(/[\s-]/g, '');
  return CODE.test(code) ? code : null;
}

const through = async (bytes: BlobPart, stream: GenericTransformStream) => new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer();
export const packSave = (state: GameState): Promise<ArrayBuffer> => through(serialize(state), new CompressionStream('gzip'));
/** Unpacks a save. One that grows past MAX_TEXT is no game (a long one is about 300 KB): it is dropped before it fills the memory. */
export async function unpackSave(bytes: ArrayBuffer): Promise<GameState | null> {
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  for (let size = 0; ;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_TEXT) { await reader.cancel(); return null; }
    parts.push(value);
  }
  return deserialize(await new Blob(parts).text());
}

/** Keeps the game online and returns its code, or null when that didn't work (no connection, or a build without the server). */
export async function makeShortCode(state: GameState): Promise<string | null> {
  try {
    const answer = await fetch('/api/save', { method: 'POST', body: await packSave(state), signal: AbortSignal.timeout(TIMEOUT_MS) });
    const { code } = answer.ok ? (await answer.json() as { code?: string }) : {};
    return code ? tidyCode(code) : null;
  } catch {
    return null;
  }
}

/** The game behind a code, or what went wrong. */
export async function loadShortCode(code: string): Promise<{ state: GameState | null; error: string | null }> {
  const fail = (error: string) => ({ state: null, error });
  try {
    const answer = await fetch(`/api/save/${code}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (answer.status === 429) return fail(tx('Too many tries. Wait a minute, then try again.', 'Terlalu sering mencoba. Tunggu semenit, lalu coba lagi.'));
    if (!answer.ok || answer.headers.get('Content-Type') !== 'application/x-clout-save') return fail(tx('No game found for this code. Check the letters. Codes last 90 days.', 'Tidak ada simpanan dengan kode ini. Periksa lagi hurufnya. Kode berlaku 90 hari.'));
    const state = await unpackSave(await answer.arrayBuffer());
    return state ? { state, error: null } : fail(tx('This code can\'t be loaded. It may be from a newer version of the game.', 'Kode ini tidak bisa dimuat. Mungkin dari versi game yang lebih baru.'));
  } catch {
    return fail(tx('Could not reach the server. Check your connection and try again.', 'Server tidak bisa dihubungi. Periksa koneksimu dan coba lagi.'));
  }
}
