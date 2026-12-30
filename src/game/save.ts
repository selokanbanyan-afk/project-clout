// ─────────────────────────────────────────────────────────────
// SAVES (Milestone 6, v0.5; replaces T-07). Adopted from the
// two-shot build:
//   - Autosave: the game is written to the browser after every
//     change, so closing the tab never loses more than a click.
//   - Not in the middle of an activity (ADR-089): while a mini-game, a
//     hangout or an outing is being played, the save stays as it was
//     before it, so Continue goes back to the start of the slot.
//   - Morning backup: when a new day starts, the previous save is
//     kept as a backup ("Load this morning's backup" undoes a day).
//   - Save codes: the whole game as one line of text to copy and
//     paste, to move a game between browsers or keep it safe.
//
// Saves carry a version number. `migrate` brings older saves up
// to date and `withDefaults` fills in fields added since.
// Nothing here knows about React.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { MAYA_LOOK, lookFromLegacy, lookFromV06, normalizeLook } from '../data/character';
import { DEMO_CREATOR } from '../config/gameConfig';
import { createInitialState, getState, initialSocial, subscribe, updateState, withDefaults } from './store';
import { loadGame, resetGame, stepBack } from './commands';
import { hangoutWaits } from './hangouts';
import { grantPull } from './shopping';
import { VAN_POOL } from '../data/vanPool.js';
import { firstSkin, poolItem, vanItemId } from '../data/vanItems';
import { BOX_TIERS } from '../data/van';
import { NICHE_TRENDS, findTrend } from '../data/trends';
import { freshWords } from './oldWords';
import { inPlayersLanguage } from './savedLanguage';
import type { GameState } from './types';
import { findHome } from '../data/homes';
import { findFurniture } from '../data/furniture';
import { findClothing, wearKey } from '../data/clothing';
import { fitPieces } from './home';
import { STAFF_ROSTER } from '../data/staffRoster';
import type { StaffMember } from '../data/team';
import { staffTonight } from './team';
import { staffInRole } from './staff';

/** Bump this when the shape of the saved state changes, and add a step to `migrate`. */
export const SAVE_VERSION = 18;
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

/** v12: old engine categories and their new ones; ids that changed outright; what pieces with no slot sold back for. */
const V12_CATEGORY: Record<string, string> = { sofa: 'lounge', chair: 'seat', big: 'shelf', desk: 'desk', setup: 'setup', table: 'table', decor: 'decor' };
const V12_RENAME: Record<string, string> = { 'sofa.bed': 'comfy-bed', 'big.shelf': 'bookcase', 'chair.bean': 'bean-bag', 'chair.arm': 'armchair', 'table.wood': 'coffee-table', 'decor.lamp': 'desk-lamp' };
const V12_REFUND: Record<string, number> = {
  'floor-lamp': 90, 'wall-shelf': 50, poster: 25, lamp: 85, gear: 260, plant: 35, rug: 70, wall: 30, front: 45, big: 650,
  'lamp.ring': 120, 'lamp.softbox': 160, 'lamp.bar': 140, 'gear.scope': 340, 'gear.guitar': 480, 'rug.persian': 240,
  'wall.tv': 520, 'wall.clock': 45, 'wall.heart': 90, 'wall.bolt': 90, 'wall.star': 90, 'wall.live': 120, 'front.camera': 300, 'front.softbox': 160,
};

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
    // (Since v10 the look is checked in the Neon format, at the v10 step below.)
    const eq = s.wardrobe?.equipped;
    if (eq?.Shoes === 'van-patterned-socks') {
      const { Shoes: _socks, ...rest } = eq;
      s = { ...s, wardrobe: { ...s.wardrobe, equipped: { ...rest, Legwear: 'van-patterned-socks' } } };
    }
    next.state = s;
    next.v = 6;
  }
  if (next.v < 7) {
    // v7 (Dec 16, M11 social system): rapport becomes bond, with the same numbers (S-D1).
    // The Best Friend (Beth or Brian) arrives as a Close friend with a mutual follow.
    // A male player's rival is Simon now: Sasha's rapport passes to him (the feud's flags stay as they are).
    const s = next.state;
    const body = (s.look?.body as string | undefined) ?? 'female';
    const social = initialSocial(body, false);
    const old = (s.flaunt ?? {}) as unknown as { rapport?: Record<string, number> };
    for (const [id, score] of Object.entries(old.rapport ?? {})) {
      const to = id === 'sasha' && body === 'male' ? 'simon' : id;
      social.bonds[to] = { score, history: [] };
    }
    const { rapport: _old, ...flaunt } = old as typeof old & GameState['flaunt'];
    next.state = { ...s, flaunt: flaunt as GameState['flaunt'], social };
    next.v = 7;
  }
  if (next.v < 8) {
    // v8 (Dec 17, M12-3, decision M12-D4): furniture moves from the room's anchors to the scene engine's slots.
    // Niche and signature pieces keep their anchors; each piece of furniture takes the first engine slot that
    // fits it (a bed the bed or sofa slot, a lamp the lamp slot…); what doesn't fit goes to storage.
    const s = next.state;
    const owned = s.owned;
    const home = findHome(owned.homeId);
    const old = Object.entries(owned.placed ?? {}).filter((e): e is [string, string] => Boolean(e[1]));
    const keep = old.filter(([, id]) => findFurniture(id)?.kind !== 'furniture');
    const move = old.filter(([, id]) => findFurniture(id)?.kind === 'furniture').map(([, id]): [string, string] => ['', id]);
    const fitted = fitPieces([...keep, ...move], home);
    next.state = { ...s, owned: { ...owned, placed: fitted.placed, storage: [...owned.storage, ...fitted.left] } };
    next.v = 8;
  }
  if (next.v < 9) {
    // v9 (Dec 17, lead): every player has Sasha as rival and Brian as Best Friend. A male player's Simon
    // (bond, follows, messages, dates) becomes Sasha; a female player's Beth becomes Brian.
    const s = next.state;
    let social = JSON.stringify(s.social ?? {});
    for (const [from, to] of [['simon', 'sasha'], ['beth', 'brian']]) social = social.split(`"${from}"`).join(`"${to}"`).split(`bff-stall-${from}`).join(`bff-stall-${to}`);
    const progress = JSON.stringify(s.progress ?? {}).split('bff-stall-beth').join('bff-stall-brian');
    next.state = { ...s, social: JSON.parse(social), progress: JSON.parse(progress) };
    next.v = 9;
  }
  if (next.v < 10) {
    // v10 (Dec 17, M12-4): the look moves to the Neon rig's format (body, build, skin, face, hair), converted
    // with the package's own tables (lookFromV06). A look made by the v5 step is already in the new format.
    const s = next.state;
    const raw = s.look as unknown as Record<string, unknown> | undefined;
    next.state = { ...s, look: raw && 'skin' in raw ? normalizeLook(raw) : lookFromV06(raw) };
    next.v = 10;
  }
  if (next.v < 11) {
    // v11 (Dec 17, M12-4, decision M12-D10): the wardrobe's categories change (Bags, Jewellery and Eyewear
    // fold into Accessories; hair accessories, leg warmers and wings join them). Every worn piece and every
    // saved outfit is filed again where it now goes (wearKey), so several accessories can be worn at once.
    const s = next.state;
    const refile = (worn: Record<string, string | undefined> | null | undefined) => {
      if (!worn) return worn ?? null;
      const out: Record<string, string> = {};
      for (const id of Object.values(worn)) { const item = id ? findClothing(id) : undefined; if (item && id) out[wearKey(item)] = id; }
      return out;
    };
    next.state = { ...s, wardrobe: { ...s.wardrobe, equipped: refile(s.wardrobe?.equipped) ?? {}, outfits: (s.wardrobe?.outfits ?? []).map(refile) } };
    next.v = 11;
  }
  if (next.v < 12) {
    // v12 (Dec 17, M13-2, preview 12): homes take the slots of SD 7.3. Furniture gets its new id
    // (a sofa is lounge.*, a chair seat.*, a big piece shelf.*); pieces with no slot any more (lamps, rugs,
    // wall art, plants, studio gear) are sold back at their price; then every piece takes the slot that
    // fits it (its old one if it still exists) and the rest goes to storage. The "exotic" pet is the axolotl.
    const s = next.state;
    const owned = s.owned;
    let refund = 0;
    const rename = (id: string): string | null => {
      if (findFurniture(id)) return id;
      const [cat, piece] = id.split('.');
      const to = V12_RENAME[id] ?? (piece && V12_CATEGORY[cat] ? `${V12_CATEGORY[cat]}.${piece}` : '');
      if (to && findFurniture(to)) return to;
      refund += V12_REFUND[id] ?? V12_REFUND[cat] ?? 0;
      return null;
    };
    const placed = Object.entries(owned.placed ?? {}).flatMap(([slot, id]): [string, string][] => { const to = id ? rename(id) : null; return to ? [[slot, to]] : []; });
    const stored = (owned.storage ?? []).map(rename).filter((id): id is string => Boolean(id));
    const fitted = fitPieces(placed, findHome(owned.homeId));
    // (Pets were species names until v16.)
    const pets = [...new Set(((owned.pets ?? []) as unknown as string[]).map((id) => (id === 'exotic' ? 'axolotl' : id)))] as unknown as typeof owned.pets;
    next.state = { ...s, player: { ...s.player, money: s.player.money + refund }, owned: { ...owned, placed: fitted.placed, storage: [...stored, ...fitted.left], pets } };
    next.v = 12;
  }
  if (next.v < 13) {
    // v13 (Dec 17, ADR-053): homes keep a look (Home › Customise). Every home starts as built.
    const s = next.state;
    next.state = { ...s, owned: { ...s.owned, homeLook: s.owned.homeLook ?? {} } };
    next.v = 13;
  }
  if (next.v < 14) {
    // v14 (Dec 18, lead): the Room above a bakery (Brian's spare room) is the first home and the Bedroom corner
    // is a tier 2 listing, so a player in one is now in the other at the same tier. Their looks swap too, and
    // placed pieces take the slots that fit in the new drawing (the rest go to storage).
    const s = next.state;
    const swap = (id: string) => (id === 'bedroom-corner' ? 'bakery-room' : id === 'bakery-room' ? 'bedroom-corner' : id);
    const homeId = swap(s.owned.homeId);
    const homeLook = Object.fromEntries(Object.entries(s.owned.homeLook ?? {}).map(([id, look]) => [swap(id), look]));
    const fitted = fitPieces(Object.entries(s.owned.placed ?? {}).flatMap(([slot, id]): [string, string][] => (id ? [[slot, id]] : [])), findHome(homeId));
    next.state = { ...s, owned: { ...s.owned, homeId, homeLook, placed: fitted.placed, storage: [...(s.owned.storage ?? []), ...fitted.left] } };
    next.v = 14;
  }
  if (next.v < 15) {
    // v15 (Dec 18, M13): Brian's tutorial and the story. Games from before never see the tutorial.
    next.state = { ...next.state, tutorial: { step: 'done', tips: false, seen: [] }, story: { coldOpen: 'legacy', flags: [] } };
    next.v = 15;
  }
  if (next.v < 16) {
    // v16 (Dec 19, shops package): pets wear a skin and accessories; each species keeps the skins found; pet
    // accessories are their own list; the Van's collection names its finds by pool id. Old pets wear their
    // species' first skin. Pets found in old boxes (they stayed in the collection) come home now.
    const s = next.state as any;
    const owned = s.owned ?? {};
    const names = new Map(VAN_POOL.items.map((i) => [i.name.toLowerCase(), i]));
    const collection = (s.van?.collection ?? []).map((c: { name: string; rarity: string; tier: string }) => ({ ...c, id: names.get(c.name.toLowerCase())?.id ?? vanItemId(c.name) }));
    const species = new Set<string>((owned.pets ?? []).filter((p: unknown) => typeof p === 'string'));
    for (const c of collection) { const it = poolItem(c.id); if (it?.group === 'pet' && it.species) species.add(it.species); }
    const pets = [...species].map((sp) => ({ species: sp, coat: firstSkin(sp), accessories: [] }));
    next.state = {
      ...s,
      owned: { ...owned, pets, petSkins: Object.fromEntries(pets.map((p) => [p.species, [p.coat]])), petAccessories: [] },
      van: { ...s.van, collection, lastPull: null },
    };
    next.v = 16;
  }
  if (next.v < 17) {
    // v17 (Dec 21, Team roster): staff carry the roster person they are (personId), for their picture.
    // Older hires keep their name, tier and numbers. One whose name, tier and role match a roster person
    // becomes that person (same name, so nothing visibly changes but the face); the rest (and the bots)
    // keep the plain portrait.
    const s = next.state as any;
    const team = (s.owned?.team ?? []).map((m: StaffMember) => {
      if (m.personId) return m;
      const p = STAFF_ROSTER.find((r) => r.name === m.name && r.tier === m.tier && r.roles.includes(m.role));
      return p ? { ...m, personId: p.id } : m;
    });
    next.state = { ...s, owned: { ...s.owned, team } };
    next.v = 17;
  }
  if (next.v < 18) {
    // v18 (Dec 23, ADR-079): no more setting a box aside to film; any box in storage can be filmed. One set aside goes back.
    const s = next.state as any;
    const { toFilm, ...van } = s.van ?? {};
    if (toFilm) van.boxes = { ...van.boxes, [toFilm]: (van.boxes?.[toFilm] ?? 0) + 1 };
    next.state = { ...s, van };
    next.v = 18;
  }
  return next;
}

/** v0.9 (ADR-083): a Moderator covers tonight from the moment they are hired; saves from before that get tonight covered too. */
function withTonightStaffed(state: GameState): GameState {
  return staffInRole(state, 'Moderator') && state.flow.phase === 'idle' ? { ...state, day: staffTonight(state.day) } : state;
}

/** Read a save file's text back into a game, or null if it isn't one. */
export function deserialize(text: string): GameState | null {
  try {
    const file = JSON.parse(text) as SaveFile;
    if (!file || typeof file !== 'object' || !file.state || typeof file.v !== 'number') return null;
    if (file.v > SAVE_VERSION) return null;
    const state = migrate(file).state;
    // A code can come from anyone: the numbers everything is counted from must be numbers.
    if (!state.player || ![state.player.day, state.player.fans, state.player.haters, state.player.money].every(Number.isFinite)) return null;
    // A save from before ADR-089, or a save code, can be from the middle of a mini-game: back to the start of its slot.
    return withTonightStaffed(stepBack(inPlayersLanguage(freshWords(withDefaults(state)))));
  } catch {
    return null;
  }
}

// ── Autosave and the morning backup ──────────────────────────

let lastDaySaved: number | null = null;
let lastWriteOk = true;

/**
 * Is an activity being played right now: a mini-game, moderating by hand, an outing's or a hangout's choice?
 * Once it is over and paid (the result card), it counts.
 */
export function midActivity(state: GameState): boolean {
  const { flow } = state;
  return flow.phase === 'minigame' || flow.phase === 'moderating' || flow.phase === 'outing'
    || (flow.phase === 'result' && Boolean(flow.result.hangout && hangoutWaits(flow.result.hangout)));
}

/** The title screen's Continue: a game left in the middle of an activity goes back to the start of that slot. */
export function resumeGame(): void {
  if (!midActivity(getState())) return;
  loadGame(loadSave() ?? stepBack(getState()));
}

/**
 * Write the game. On the first save of a new day, the save that was
 * there (last night's) becomes the backup first.
 */
export function autosave(state: GameState): boolean {
  // The last save is the start of this slot: leave it (ADR-089).
  if (midActivity(state)) return lastWriteOk;
  const day = state.player.day;
  if (lastDaySaved !== null && day > lastDaySaved) {
    const previous = storage.get(SAVE_KEY);
    if (previous) storage.set(BACKUP_KEY, previous);
  }
  lastDaySaved = day;
  const text = serialize(state);
  lastWriteOk = storage.set(SAVE_KEY, text);
  // Storage full (ADR-104): the old save would stay and come back at the next visit. Give up the morning backup to make room.
  if (!lastWriteOk) {
    storage.remove(BACKUP_KEY);
    lastWriteOk = storage.set(SAVE_KEY, text);
  }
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
  if (!match) return { state: null, error: tx('That isn\'t a Clout Tycoon save code.', 'Itu bukan kode simpanan Clout Tycoon.') };
  const [, , sum, body] = match;
  if (checksum(body) !== sum) return { state: null, error: tx('Part of the code is missing or changed. Copy it again.', 'Ada bagian kode yang hilang atau berubah. Salin ulang, ya.') };
  try {
    const state = deserialize(fromBase64(body));
    return state ? { state, error: null } : { state: null, error: tx('This code is from a newer version of the game.', 'Kode ini dari versi game yang lebih baru.') };
  } catch {
    return { state: null, error: tx('This code can\'t be read. Copy it again.', 'Kode ini tidak bisa dibaca. Salin ulang, ya.') };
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
  // M13-D23: with no save the title screen offers New Game only. The Day 6 demo waits behind it,
  // unsaved, until a game is started (beginSaving).
  saving = !!saved;
  if (saving) autosave(getState());
  subscribe(() => { if (saving) autosave(getState()); });
  // The game went on in another tab: take that game, or this tab would write its old one over it (ADR-104).
  globalThis.addEventListener?.('storage', (e) => {
    if (!saving || (e as StorageEvent).key !== SAVE_KEY) return;
    const other = loadSave();
    if (!other) return;
    saving = false;
    updateState(() => other);
    saving = true;
  });
  return saving;
}

let saving = false;

/** True once there is a game worth keeping: a save was loaded, or a game was started or loaded since. */
export function hasSave(): boolean {
  return saving;
}

/**
 * New Game was confirmed (ADR-104): the old game leaves the screen at once, so nothing of it shows behind the story or
 * the creator. It stays saved until Start Day 1.
 */
export function setAsideGame(): void {
  saving = false;
  // Only a blank state to stand behind the story and the creator: no first day yet (its events would open over the creator).
  updateState(() => ({ ...createInitialState('new'), flow: { phase: 'idle' }, eventQueue: [] }));
}

/** New Game was given up: the saved game comes back. */
export function bringBackGame(): void {
  const saved = loadSave();
  if (!saved) return;
  updateState(() => saved);
  saving = true;
}

/** A game was started or loaded: save it from now on (the creator's Start Day 1, a save code, the demo). */
export function beginSaving(): void {
  saving = true;
  // The first save of another game: what is stored now is the old game, not this one's last night.
  lastDaySaved = getState().player.day;
  autosave(getState());
}
