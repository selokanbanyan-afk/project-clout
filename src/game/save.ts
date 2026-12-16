// ─────────────────────────────────────────────────────────────
// SAVES (Milestone 6, v0.5; replaces T-07). Adopted from the
// two-shot build:
//   - Autosave: the game is written to the browser after every
//     change, so closing the tab never loses more than a click.
//   - Morning backup: when a new day starts, the previous save is
//     kept as a backup ("Load this morning's backup" undoes a day).
//   - Save codes: the whole game as one line of text to copy and
//     paste, to move a game between browsers or keep it safe.
//
// Saves carry a version number. `migrate` brings older saves up
// to date and `withDefaults` fills in fields added since.
// Nothing here knows about React.
// ─────────────────────────────────────────────────────────────

import { MAYA_LOOK, lookFromLegacy, normalizeLook } from '../data/character';
import { DEMO_CREATOR } from '../config/gameConfig';
import { getState, subscribe, updateState, withDefaults } from './store';
import { resetGame } from './commands';
import { grantPull } from './shopping';
import { BOX_TIERS } from '../data/van';
import { NICHE_TRENDS, findTrend } from '../data/trends';
import type { GameState } from './types';

/** Bump this when the shape of the saved state changes, and add a step to `migrate`. */
export const SAVE_VERSION = 6;
export const SAVE_KEY = 'clout-tycoon/save';
export const BACKUP_KEY = 'clout-tycoon/backup';
const CODE_PREFIX = 'CT';

type SaveFile = { v: number; savedAt: string; state: GameState };

/** localStorage can be missing (tests) or full (private mode): every call is guarded. */
const storage = {
  get(key: string): string | null {
    try { return globalThis.localStorage?.getItem(key) ?? null; } catch { return null; }
  },
  set(key: string, value: string): boolean {
    try { globalThis.localStorage?.setItem(key, value); return !!globalThis.localStorage; } catch { return false; }
  },
  remove(key: string): void {
    try { globalThis.localStorage?.removeItem(key); } catch { /* nothing to do */ }
  },
};

export function serialize(state: GameState): string {
  // A toast is a one-off message: it isn't saved.
  const file: SaveFile = { v: SAVE_VERSION, savedAt: new Date().toISOString(), state: { ...state, toast: null } };
  return JSON.stringify(file);
}

/** Older save files, step by step, up to SAVE_VERSION. Version 1 is the first. */
function migrate(file: SaveFile): SaveFile {
  const next = file;
  if (next.v < 2) {
    // v2 (Dec 15): niches renamed Travel and Sport; trends changed shape; Van pulls became real items.
    const rename: Record<string, string> = { 'Food and Travel': 'Travel', Fitness: 'Sport' };
    const p = next.state.player;
    if (p) {
      p.niche = rename[p.niche] ?? p.niche;
      if (p.niche2) p.niche2 = rename[p.niche2] ?? p.niche2;
      if (!findTrend(p.niche, next.state.trend?.tag ?? '')) next.state.trend = { tag: NICHE_TRENDS[p.niche]?.[0]?.tag ?? 'Y2K', dayOfTrend: 1 };
    }
    let s = next.state;
    for (const c of s.van?.collection ?? []) s = grantPull(s, { name: c.name, rarity: c.rarity, tier: c.tier, duplicate: false, tokens: 0 });
    next.state = s;
    next.v = 2;
  }
  if (next.v < 3) {
    // v3 (Dec 15): Rare and Epic Van pulls got real names; old placeholder entries take them and become items.
    let s = next.state;
    const named = (s.van?.collection ?? []).map((c) => {
      const tier = BOX_TIERS.find((t) => t.name === c.tier);
      if (!tier || !c.name.includes('(placeholder)')) return c;
      return { ...c, name: c.rarity === 'Rare' ? tier.rare : tier.epic };
    });
    if (s.van) s = { ...s, van: { ...s.van, collection: named } };
    for (const c of named) if (c.rarity === 'Rare' || c.rarity === 'Epic') s = grantPull(s, { name: c.name, rarity: c.rarity, tier: c.tier, duplicate: false, tokens: 0 });
    next.state = s;
    next.v = 3;
  }
  if (next.v < 4) {
    // v4 (Dec 15, Milestone 7): Studio sets.
    const o = next.state.owned;
    if (o) next.state = { ...next.state, owned: { ...o, sets: o.sets ?? [], setUp: o.setUp ?? null } };
    next.v = 4;
  }
  if (next.v < 5) {
    // v5 (Dec 16, M10): the look becomes the kit's character format. The Day 6 test creator becomes Maya (A9);
    // any other creator keeps their body and tone and gets the kit style and colour at their old numbers.
    const old = next.state.look as unknown as Parameters<typeof lookFromLegacy>[0] | undefined;
    const isMaya = next.state.player?.handle === DEMO_CREATOR.handle;
    next.state = { ...next.state, look: isMaya ? MAYA_LOOK : lookFromLegacy(old ?? {}) };
    next.v = 5;
  }
  if (next.v < 6) {
    // v6 (Dec 16, M10 expansion): Character v0.6. The look drops its expression (picked per post now) and its
    // hair version; every face value is checked against v0.6. Patterned socks move from Shoes to the new Legwear slot.
    let s = next.state;
    s = { ...s, look: normalizeLook(s.look) };
    const eq = s.wardrobe?.equipped;
    if (eq?.Shoes === 'van-patterned-socks') {
      const { Shoes: _socks, ...rest } = eq;
      s = { ...s, wardrobe: { ...s.wardrobe, equipped: { ...rest, Legwear: 'van-patterned-socks' } } };
    }
    next.state = s;
    next.v = 6;
  }
  return next;
}

/** Read a save file's text back into a game, or null if it isn't one. */
export function deserialize(text: string): GameState | null {
  try {
    const file = JSON.parse(text) as SaveFile;
    if (!file || typeof file !== 'object' || !file.state || typeof file.v !== 'number') return null;
    if (file.v > SAVE_VERSION) return null;
    const state = migrate(file).state;
    if (!state.player || typeof state.player.day !== 'number') return null;
    return withDefaults(state);
  } catch {
    return null;
  }
}

// ── Autosave and the morning backup ──────────────────────────

let lastDaySaved: number | null = null;
let lastWriteOk = true;

/**
 * Write the game. On the first save of a new day, the save that was
 * there (last night's) becomes the backup first.
 */
export function autosave(state: GameState): boolean {
  const day = state.player.day;
  if (lastDaySaved !== null && day > lastDaySaved) {
    const previous = storage.get(SAVE_KEY);
    if (previous) storage.set(BACKUP_KEY, previous);
  }
  lastDaySaved = day;
  lastWriteOk = storage.set(SAVE_KEY, serialize(state));
  return lastWriteOk;
}

/** False when the browser refused the last write (private mode, storage full). */
export function canSave(): boolean {
  return lastWriteOk;
}

export function loadSave(): GameState | null {
  const text = storage.get(SAVE_KEY);
  const state = text ? deserialize(text) : null;
  if (state) lastDaySaved = state.player.day;
  return state;
}

export function loadBackup(): GameState | null {
  const text = storage.get(BACKUP_KEY);
  return text ? deserialize(text) : null;
}

/** A short description of a save, for the Settings panel. */
export function describeSave(key: 'save' | 'backup'): { handle: string; day: number; savedAt: string } | null {
  const text = storage.get(key === 'save' ? SAVE_KEY : BACKUP_KEY);
  if (!text) return null;
  try {
    const file = JSON.parse(text) as SaveFile;
    return { handle: file.state.player.handle, day: file.state.player.day, savedAt: file.savedAt };
  } catch {
    return null;
  }
}

export function clearSaves(): void {
  storage.remove(SAVE_KEY);
  storage.remove(BACKUP_KEY);
  lastDaySaved = null;
}

// ── Save codes ───────────────────────────────────────────────

/** A short checksum, so a code with a missing character is caught. */
function checksum(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36).slice(0, 5).padStart(5, '0');
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

function fromBase64(code: string): string {
  const binary = atob(code);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** The game as one line: CT1.<checksum>.<base64 save file>. */
export function exportCode(state: GameState): string {
  const body = toBase64(serialize(state));
  return `${CODE_PREFIX}${SAVE_VERSION}.${checksum(body)}.${body}`;
}

/** A pasted code back into a game, or an explanation of what's wrong with it. */
export function importCode(code: string): { state: GameState | null; error: string | null } {
  const trimmed = code.trim().replace(/\s+/g, '');
  const match = /^CT(\d+)\.([0-9a-z]{5})\.(.+)$/.exec(trimmed);
  if (!match) return { state: null, error: 'That is not a Clout Tycoon save code.' };
  const [, , sum, body] = match;
  if (checksum(body) !== sum) return { state: null, error: 'The code is incomplete: part of it is missing or changed.' };
  try {
    const state = deserialize(fromBase64(body));
    return state ? { state, error: null } : { state: null, error: 'The code is from a newer version of the game.' };
  } catch {
    return { state: null, error: 'The code could not be read.' };
  }
}

/**
 * Start saving (called once from main.tsx): load the last game if
 * there is one, then save after every change. Returns whether a
 * saved game was loaded.
 */
export function startSaving(): boolean {
  const saved = loadSave();
  if (saved) updateState(() => saved);
  else resetGame('demo');
  autosave(getState());
  subscribe(() => autosave(getState()));
  return !!saved;
}
