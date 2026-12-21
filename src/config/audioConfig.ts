// ─────────────────────────────────────────────────────────────
// AUDIO (v0.10 step 1, ADR-068): every sound effect, as numbers.
//
// SAFE TO EDIT. Each cue is a short list of notes the browser
// synthesises on the spot (no sound files, nothing to download),
// in the same style as the mini-game package's blips.
//
// A note:
//   f     start pitch in Hz (440 = the A above middle C)
//   to    end pitch: the note slides from f to `to` (omit = stays at f)
//   at    when it starts, in seconds after the cue begins (omit = 0)
//   len   how long it lasts, in seconds
//   wave  'sine' (soft), 'triangle' (round), 'square' (buzzy),
//         'sawtooth' (harsh), or 'noise' (a hiss: f is then the
//         brightness, a low-pass filter in Hz)
//   vol   loudness, 0 to 1. Keep most under 0.1: notes add up.
//
// Musical pitches used below: C5 523 · E5 659 · G5 784 · A5 880 ·
// B5 988 · C6 1047 · D6 1175 · E6 1319 · G6 1568 · A6 1760.
//
// `gap` (ms) is the shortest time between two plays of the same
// cue, so a fast double tap never stacks the sound.
// ─────────────────────────────────────────────────────────────

export type Wave = 'sine' | 'triangle' | 'square' | 'sawtooth' | 'noise';
export type Note = { f: number; to?: number; at?: number; len: number; wave?: Wave; vol: number };
export type CueDef = { notes: Note[]; gap?: number };

/** Same pitch, notes one after another `step` seconds apart. */
const arp = (freqs: number[], step: number, len: number, vol: number, wave: Wave = 'triangle', from = 0): Note[] =>
  freqs.map((f, i) => ({ f, at: from + i * step, len, wave, vol }));

export const SFX = {
  // ── Interface ──────────────────────────────────────────────
  /** Any button. Very quiet: it is heard all the time. */
  tap: { notes: [{ f: 1400, to: 1000, len: 0.03, wave: 'triangle', vol: 0.035 }], gap: 40 },
  /** A tab or a segmented choice. */
  tab: { notes: [{ f: 1100, len: 0.035, wave: 'triangle', vol: 0.04 }], gap: 40 },
  /** A panel opens (sheet or full screen). */
  open: { notes: [{ f: 420, to: 700, len: 0.09, wave: 'sine', vol: 0.05 }, { f: 1050, at: 0.05, len: 0.05, wave: 'triangle', vol: 0.025 }], gap: 80 },
  /** A panel closes, or Back. */
  close: { notes: [{ f: 680, to: 400, len: 0.08, wave: 'sine', vol: 0.045 }], gap: 80 },
  /** One panel fades over another of the same kind. */
  swap: { notes: [{ f: 760, len: 0.05, wave: 'sine', vol: 0.04 }, { f: 1010, at: 0.04, len: 0.05, wave: 'sine', vol: 0.03 }], gap: 80 },
  /** A locked or unavailable thing was tapped. */
  locked: { notes: [{ f: 190, len: 0.06, wave: 'square', vol: 0.035 }, { f: 160, at: 0.08, len: 0.08, wave: 'square', vol: 0.035 }], gap: 200 },
  /** A short message (toast). */
  toast: { notes: [{ f: 1175, len: 0.08, wave: 'sine', vol: 0.04 }, { f: 1568, at: 0.06, len: 0.1, wave: 'sine', vol: 0.03 }], gap: 300 },

  // ── Day flow ───────────────────────────────────────────────
  /** CREATE: the camera shutter (matches the Studio's flash). */
  shutter: { notes: [{ f: 3000, len: 0.03, wave: 'noise', vol: 0.06 }, { f: 2400, to: 300, len: 0.04, wave: 'square', vol: 0.04 }, { f: 1500, to: 200, at: 0.07, len: 0.05, wave: 'square', vol: 0.04 }, { f: 2500, at: 0.07, len: 0.03, wave: 'noise', vol: 0.05 }] },
  /** A result card. */
  result: { notes: arp([523, 659, 784], 0.07, 0.14, 0.07) },
  /** A result that went Viral or Mega. */
  viral: { notes: [...arp([659, 784, 988, 1319], 0.06, 0.16, 0.07), ...arp([1568, 1760], 0.05, 0.2, 0.04, 'sine', 0.28)] },
  /** An event card arrives. */
  event: { notes: [{ f: 880, len: 0.1, wave: 'sine', vol: 0.06 }, { f: 1175, at: 0.12, len: 0.16, wave: 'sine', vol: 0.06 }] },
  /** An event choice turned out well / badly. */
  good: { notes: arp([660, 880, 1320], 0.07, 0.12, 0.07) },
  bad: { notes: [{ f: 220, to: 110, len: 0.25, wave: 'sawtooth', vol: 0.04 }] },
  /** Night: the moderation prompt. */
  night: { notes: [{ f: 392, to: 330, len: 0.3, wave: 'sine', vol: 0.06 }, { f: 494, at: 0.18, len: 0.35, wave: 'sine', vol: 0.04 }] },
  /** Moderating: one comment sorted right / wrong. */
  right: { notes: arp([880, 1175], 0.05, 0.08, 0.05), gap: 60 },
  wrong: { notes: [{ f: 196, len: 0.12, wave: 'square', vol: 0.035 }], gap: 60 },
  /** The end-of-day tally: a small lullaby. */
  tally: { notes: [...arp([784, 659, 523], 0.12, 0.2, 0.05, 'sine'), { f: 392, at: 0.36, len: 0.5, wave: 'sine', vol: 0.05 }] },
  /** A new day begins. */
  morning: { notes: arp([523, 659, 784, 1047], 0.09, 0.22, 0.05, 'sine') },
  /** A follower tier was reached. */
  fanfare: { notes: [...arp([523, 659, 784], 0.1, 0.16, 0.08), { f: 1047, at: 0.3, len: 0.5, vol: 0.08, wave: 'triangle' }, { f: 1319, at: 0.3, len: 0.5, vol: 0.05, wave: 'triangle' }, { f: 1568, at: 0.3, len: 0.5, vol: 0.04, wave: 'sine' }] },
  /** A follower milestone. */
  milestone: { notes: [...arp([784, 988, 1175, 1568], 0.08, 0.18, 0.07), { f: 2093, at: 0.34, len: 0.3, wave: 'sine', vol: 0.03 }] },

  // ── Money, Heat, the Van ───────────────────────────────────
  /** Money in (outside the day-flow cards). */
  coin: { notes: [{ f: 1319, len: 0.06, wave: 'square', vol: 0.03 }, { f: 1760, at: 0.06, len: 0.14, wave: 'square', vol: 0.03 }], gap: 120 },
  /** Money out: a purchase. */
  buy: { notes: [{ f: 4000, len: 0.025, wave: 'noise', vol: 0.05 }, { f: 1047, at: 0.04, len: 0.08, vol: 0.06 }, { f: 1319, at: 0.11, len: 0.16, vol: 0.06 }], gap: 120 },
  /** Heat climbed into a hotter band. */
  heat: { notes: [{ f: 440, to: 470, len: 0.12, wave: 'sawtooth', vol: 0.035 }, { f: 440, to: 470, at: 0.18, len: 0.12, wave: 'sawtooth', vol: 0.035 }], gap: 500 },
  /** A Van box shaking before it opens. */
  boxShake: { notes: [0, 0.18, 0.36, 0.54, 0.72].map((at) => ({ f: 600, at, len: 0.09, wave: 'noise' as const, vol: 0.06 })) },
  /** What came out of the box, by rarity. */
  revealCommon: { notes: arp([784, 988], 0.07, 0.14, 0.06) },
  revealRare: { notes: arp([659, 784, 988, 1319], 0.06, 0.15, 0.065) },
  revealEpic: { notes: [...arp([659, 784, 988, 1319], 0.06, 0.15, 0.07), ...arp([1568, 1976, 2349], 0.05, 0.18, 0.035, 'sine', 0.26)] },
  revealLegendary: { notes: [...arp([523, 659, 784, 1047], 0.08, 0.2, 0.08), { f: 1319, at: 0.32, len: 0.6, vol: 0.06 }, { f: 1568, at: 0.32, len: 0.6, vol: 0.05 }, ...arp([2093, 2349, 2637, 3136], 0.06, 0.2, 0.03, 'sine', 0.4)] },
} satisfies Record<string, CueDef>;

export type CueId = keyof typeof SFX;

/** Starting volumes, 0 to 1, until the player changes them in Settings. */
export const AUDIO_DEFAULTS = { music: 0.6, sfx: 0.8, muted: false };

/** How long the Van box shakes before the find shows (panels/Map/VanStore.tsx); `calm` = motion Off. */
export const VAN_SHAKE_MS = { full: 1100, calm: 150 };

/** The shortest time between two plays of one cue when it sets no `gap` (ms). */
export const DEFAULT_CUE_GAP_MS = 60;

/** A button's tap is skipped when its click already made a sound this recently (ms). */
export const TAP_YIELD_MS = 120;

/** A cue that follows another in the same moment waits this long, so the two don't blur together (ms). */
export const CUE_STAGGER_MS = 350;

// ─────────────────────────────────────────────────────────────
// MUSIC (v0.10 step 2, ADR-068; briefs in docs/MUSIC_TRACKS.md).
// Files live in public/audio/music/ and load the first time they
// are needed. A looping track plays from the start once, then
// repeats between loop.start and loop.end (seconds). The files are
// already levelled to the same loudness (about -18 LUFS); `gain` is
// for taste (1 = as the file is, 0.8 = a little quieter).
// ─────────────────────────────────────────────────────────────

export type MusicId = 'title' | 'studio-day' | 'studio-night' | 'town' | 'event' | 'celebration';
export type TrackDef = { file: string; gain: number; loop?: { start: number; end: number } };

export const MUSIC: Record<MusicId, TrackDef> = {
  // Loop points from the audit (bar-aligned at the measured tempo); the files already have the seam
  // baked in by scripts/audio/prepare_music.py, which uses the same numbers: change both together.
  title: { file: 'title.mp3', gain: 1, loop: { start: 19.281, end: 86.478 } },
  'studio-day': { file: 'studio-day.mp3', gain: 1, loop: { start: 1.473, end: 105.109 } },
  'studio-night': { file: 'studio-night.mp3', gain: 1, loop: { start: 4.958, end: 104.17 } },
  town: { file: 'town.mp3', gain: 1, loop: { start: 2.331, end: 81.598 } },
  event: { file: 'event.mp3', gain: 1, loop: { start: 4.378, end: 56.555 } },
  /** One-shot: plays over the ducked music, then the music comes back. */
  celebration: { file: 'celebration.mp3', gain: 1 },
}

/** Cross-fade between two tracks (ms). */
export const MUSIC_FADE_MS = 1500;
/** How quickly the music dips and comes back for ducking (seconds, a time constant). */
export const MUSIC_DUCK_GLIDE_S = 0.25;
/** A track that failed to load is tried again after these waits (ms), then left silent. */
export const MUSIC_RETRY_MS = [3000, 10000, 30000];
/** Music level while something else has the floor: mini-games, the tally, cutscenes, the sting (0 to 1). */
export const MUSIC_DUCK = 0.3;
