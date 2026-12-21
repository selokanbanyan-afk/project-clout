// ─────────────────────────────────────────────────────────────
// AUDIO SETTINGS (v0.10, ADR-068): Music and Effects volume, and
// Mute. Like the theme and motion (app/uiSettings.ts) they belong
// to the player, not to a game: their own browser key, OUTSIDE the
// save, so the save format is unchanged.
//
// A small "store": the current value, a way to change it, and a list
// of listeners told about every change. useAudioSettings() lets a
// React component redraw when it changes (useSyncExternalStore).
// ─────────────────────────────────────────────────────────────

import { useSyncExternalStore } from 'react';
import { AUDIO_DEFAULTS } from '../config/audioConfig';

export const AUDIO_SETTINGS_KEY = 'clout-tycoon/audio-settings';

export type AudioSettings = { music: number; sfx: number; muted: boolean };

const clamp01 = (v: unknown, fallback: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback);

function readStored(): AudioSettings {
  try {
    const raw = globalThis.localStorage?.getItem(AUDIO_SETTINGS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<AudioSettings>) : {};
    return {
      music: clamp01(parsed.music, AUDIO_DEFAULTS.music),
      sfx: clamp01(parsed.sfx, AUDIO_DEFAULTS.sfx),
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : AUDIO_DEFAULTS.muted,
    };
  } catch {
    return { ...AUDIO_DEFAULTS };
  }
}

let current: AudioSettings = readStored();
const listeners = new Set<() => void>();

export function getAudioSettings(): AudioSettings {
  return current;
}

export function subscribeAudioSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useAudioSettings(): AudioSettings {
  return useSyncExternalStore(subscribeAudioSettings, getAudioSettings);
}

/** Change one or more settings and remember them. */
export function setAudioSettings(next: Partial<AudioSettings>): void {
  current = {
    music: clamp01(next.music ?? current.music, current.music),
    sfx: clamp01(next.sfx ?? current.sfx, current.sfx),
    muted: next.muted ?? current.muted,
  };
  try { globalThis.localStorage?.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(current)); } catch { /* private mode: lasts this visit */ }
  listeners.forEach((l) => l());
}

/** Effects can be heard at all (the mini-game package only has on/off). */
export function sfxAudible(s: AudioSettings = current): boolean {
  return !s.muted && s.sfx > 0;
}

/** Tests only: back to defaults. */
export function resetAudioSettingsForTests(): void {
  current = { ...AUDIO_DEFAULTS };
  listeners.clear();
}
