// ─────────────────────────────────────────────────────────────
// UI SETTINGS (M9, S3 + S6): the theme and the background motion.
//
// These belong to the player, not to a game: they are stored in
// their own browser key, OUTSIDE the save (save format v4 is
// unchanged), so every save opens in the player's theme.
//
//   - Theme: twelve (Light and Dark are plain, v0.9; Nebula replaced Netspace, Dec 17), all available from the start (theme acquisition is
//     deferred, S4). Nostalgic is the default (Dec 16). Netspace Classic
//     and Sugar Gloss Classic are the calmer original looks: the same
//     colours with the boards' drifting patterns and no scene.
//   - Motion: full · reduced · off. Until the player picks one, every
//     player starts on Full, whatever the device (lead, Dec 18; it used
//     to follow the device: reduced-motion or a phone → Reduced).
//     Cutscenes (the story, tier and milestone moments, event and
//     hangout scenes) always play in full, on every setting and
//     device (ADR-082). This setting is for the background and the UI.
//
// Both are applied as attributes on <html> (data-theme, data-motion);
// tokens.css and theme-e.css do the rest. A theme can be PREVIEWED
// (Appearance) without being saved: preview, then apply or cancel.
// ─────────────────────────────────────────────────────────────

import { useSyncExternalStore } from 'react';
import { LANGUAGE, tx } from '../text/language';
import { themeOwned } from './themeShop';

export const THEMES = [
  // v0.9: the two plain ones; since ADR-105 with a slow moving pattern behind the game.
  { id: 'light', name: tx('Light', 'Terang'), note: tx('Soft gray with drifting hearts and slow color. Blue buttons.', 'Abu-abu lembut dengan hati dan warna yang bergerak pelan. Tombol biru.') },
  { id: 'dark', name: tx('Dark', 'Gelap'), note: tx('Dark gray with drifting hearts and slow neon color. Easy on the eyes.', 'Abu-abu gelap dengan hati dan warna neon yang bergerak pelan. Nyaman di mata.') },
  // Dec 17: Nebula replaces Netspace (dark theme candidates). Netspace's colours stay as Netspace Classic.
  { id: 'nebula', name: 'Nebula', note: tx('Deep space, a ringed planet and a passing comet. Violet, lime and pink.', 'Luar angkasa, planet bercincin, dan komet lewat. Ungu, lime, dan pink.') },
  { id: 'netspace-classic', name: 'Netspace Classic', note: tx('The original. Sky blue patterns, no scene.', 'Versi asli. Motif biru langit, tanpa latar.') },
  { id: 'cyber-sigil', name: 'Cyber Sigil', note: tx('Black and white sigils, one electric violet.', 'Sigil hitam putih dengan satu ungu elektrik.') },
  { id: 'sugar-gloss', name: 'Sugar Gloss', note: tx('A dancer on a checkered floor. Bubblegum pink, peach and mint.', 'Penari di lantai kotak-kotak. Pink permen karet, peach, dan mint.') },
  { id: 'sugar-gloss-classic', name: 'Sugar Gloss Classic', note: tx('The original. Pink patterns, no scene.', 'Versi asli. Motif pink, tanpa latar.') },
  { id: 'night-terminal', name: 'Night Terminal', note: tx('A green phosphor grid, like an old monitor.', 'Kisi hijau fosfor, seperti monitor jadul.') },
  // UI package v3 (Dec 16): scene themes, a layered pixel picture instead of patterns.
  { id: 'nostalgic', name: 'Nostalgic', note: tx('A green hill under a deep blue sky. Glossy blue.', 'Bukit hijau di bawah langit biru. Biru mengilap.') },
  { id: 'aero', name: 'Aero', note: tx('Glass domes, a meadow and a river. Glossy green.', 'Kubah kaca, padang rumput, dan sungai. Hijau mengilap.') },
  { id: 'metro', name: 'Metro', note: tx('Club lights on black. Hot pink and cyan.', 'Lampu kelab di latar hitam. Pink menyala dan cyan.') },
  // UI package v5 (Dec 16).
  { id: 'crimson', name: 'Crimson', note: tx('An anime dusk over the city. Red and amber.', 'Senja ala anime di atas kota. Merah dan kuning tua.') },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];
/** The theme a new player starts with (Dec 16: Nostalgic). */
export const DEFAULT_THEME: ThemeId = 'nostalgic';

export const MOTION_OPTIONS = [
  { id: 'full', name: tx('Full', 'Penuh'), note: tx('The background moves, and screens slide in', 'Latar bergerak, dan layar meluncur masuk') },
  { id: 'reduced', name: tx('Reduced', 'Sedikit'), note: tx('Only clouds and light move, slowly. Numbers change at once', 'Cuma awan dan cahaya yang bergerak pelan. Angka langsung berganti') },
  { id: 'off', name: tx('Off', 'Mati'), note: tx('Nothing moves, and screens switch at once. Cutscenes still play', 'Tidak ada yang bergerak, dan layar langsung berganti. Cutscene tetap diputar') },
] as const;
export type MotionSetting = (typeof MOTION_OPTIONS)[number]['id'];

export const UI_SETTINGS_KEY = 'clout-tycoon/ui-settings';

type Stored = { theme?: ThemeId; motion?: MotionSetting };
export type UiSettings = {
  /** The applied theme (what is saved). */
  theme: ThemeId;
  /** A theme being previewed in Appearance, or null. */
  preview: ThemeId | null;
  /** The motion setting the player chose, or null before they pick one. */
  motionChoice: MotionSetting | null;
  /** The motion in effect (the choice, or DEFAULT_MOTION). */
  motion: MotionSetting;
};

const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);
const isMotion = (v: unknown): v is MotionSetting => MOTION_OPTIONS.some((m) => m.id === v);

function readStored(): Stored {
  try {
    const raw = globalThis.localStorage?.getItem(UI_SETTINGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Stored;
    // Netspace left the list (Dec 17): a player who chose it gets Nebula, which took its place.
    if ((parsed.theme as string) === 'netspace') parsed.theme = 'nebula';
    return { theme: isTheme(parsed.theme) ? parsed.theme : undefined, motion: isMotion(parsed.motion) ? parsed.motion : undefined };
  } catch {
    return {};
  }
}

function writeStored(s: Stored): void {
  try { globalThis.localStorage?.setItem(UI_SETTINGS_KEY, JSON.stringify(s)); } catch { /* private mode: the choice lasts this visit */ }
}

/** The motion every player starts with until they pick one (lead, Dec 18: Full for everyone). */
export const DEFAULT_MOTION: MotionSetting = 'full';

const stored = readStored();
let current: UiSettings = {
  theme: stored.theme ?? DEFAULT_THEME,
  preview: null,
  motionChoice: stored.motion ?? null,
  motion: stored.motion ?? DEFAULT_MOTION,
};
const listeners = new Set<() => void>();

function apply(): void {
  const root = globalThis.document?.documentElement;
  if (!root) return;
  root.lang = LANGUAGE;
  const theme: string = current.preview ?? current.theme;
  // A "-classic" theme is its base theme's colours (data-theme) with the original patterns and no
  // scene (data-variant="classic", e2-scenes.css). Netspace is the default token set: no attribute.
  const classic = theme.endsWith('-classic');
  const base = classic ? theme.slice(0, -'-classic'.length) : theme;
  if (base === 'netspace') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', base);
  if (classic) root.setAttribute('data-variant', 'classic');
  else root.removeAttribute('data-variant');
  root.setAttribute('data-motion', current.motion);
}

function set(next: Partial<UiSettings>): void {
  current = { ...current, ...next };
  apply();
  listeners.forEach((l) => l());
}

export function getUiSettings(): UiSettings {
  return current;
}

export function subscribeUiSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useUiSettings(): UiSettings {
  return useSyncExternalStore(subscribeUiSettings, getUiSettings);
}

/** Show a theme everywhere without saving it (Appearance preview). */
export function previewTheme(theme: ThemeId | null): void {
  set({ preview: theme === current.theme ? null : theme });
}

/** Keep the previewed (or given) theme. */
export function applyTheme(theme: ThemeId = current.preview ?? current.theme): void {
  if (!themeOwned(theme)) return; // for sale and not bought (ADR-105)
  writeStored({ theme, motion: current.motionChoice ?? undefined });
  set({ theme, preview: null });
}

/** Drop the preview: the applied theme comes back. */
export function cancelPreview(): void {
  if (current.preview) set({ preview: null });
}

export function setMotion(motion: MotionSetting): void {
  writeStored({ theme: current.theme, motion });
  set({ motionChoice: motion, motion });
}

/** Put the attributes on <html> once at start-up (main.tsx). */
export function startUiSettings(): void {
  apply();
}

/** Tests only: back to defaults. */
export function resetUiSettingsForTests(): void {
  current = { theme: DEFAULT_THEME, preview: null, motionChoice: null, motion: DEFAULT_MOTION };
  listeners.clear();
}
