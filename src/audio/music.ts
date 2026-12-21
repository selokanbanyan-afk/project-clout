// ─────────────────────────────────────────────────────────────
// MUSIC PLAYER (v0.10 step 2, ADR-068): one looping track at a time
// on the Music bus (audio/engine.ts), cross-faded when it changes.
//
//   setMusic('town')   → the town track fades in, the last one out
//   setMusic(null)     → silence (fades out)
//   setMusicDuck(true) → quieter, for mini-games, the tally, cutscenes
//   playSting('celebration') → a one-shot over the ducked music
//
// Files are fetched the first time a track is wanted (not at start-up)
// and decoded once. Each track remembers where it was, so coming back
// to the Studio from the town carries on instead of starting over.
// It never throws: a file that fails to load just means no music.
// ─────────────────────────────────────────────────────────────

import { MUSIC, MUSIC_DUCK, MUSIC_FADE_MS, type MusicId } from '../config/audioConfig';
import { getAudioSettings, subscribeAudioSettings } from './audioSettings';
import { musicBus, onAudioState } from './engine';

const BASE = `${import.meta.env.BASE_URL}audio/music/`;

type Playing = { id: MusicId; src: AudioBufferSourceNode; gain: GainNode; startedAt: number; offset: number };

const buffers = new Map<MusicId, Promise<AudioBuffer | null>>();
/** Where each track was when it last stopped (seconds into the file). */
const resumeAt = new Map<MusicId, number>();
let wanted: MusicId | null = null;
let playing: Playing | null = null;
let ducked = false;
let stingUntil = 0;
/** One knob between every track and the Music bus, for ducking. */
let duckNode: GainNode | null = null;

function load(id: MusicId): Promise<AudioBuffer | null> {
  let p = buffers.get(id);
  if (!p) {
    const bus = musicBus();
    if (!bus) return Promise.resolve(null);
    p = fetch(BASE + MUSIC[id].file)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => bus.ctx.decodeAudioData(data))
      .catch(() => { buffers.delete(id); return null; });
    buffers.set(id, p);
  }
  return p;
}

/** Music can be heard at all: not muted, the slider above zero. Silent music isn't even downloaded. */
const audible = (): boolean => { const s = getAudioSettings(); return !s.muted && s.music > 0; };

function duckOut(): GainNode | null {
  const bus = musicBus();
  if (!bus) return null;
  if (!duckNode) {
    duckNode = bus.ctx.createGain();
    duckNode.connect(bus.out);
  }
  return duckNode;
}

function applyDuck(): void {
  const bus = musicBus();
  const node = duckOut();
  if (!bus || !node) return;
  const low = ducked || bus.ctx.currentTime < stingUntil;
  node.gain.setTargetAtTime(low ? MUSIC_DUCK : 1, bus.ctx.currentTime, 0.25);
}

/** Seconds into the file the playing track is at now (inside its loop once it has looped). */
function position(p: Playing, now: number): number {
  const loop = MUSIC[p.id].loop;
  let t = p.offset + (now - p.startedAt);
  if (loop && t > loop.end) t = loop.start + ((t - loop.start) % (loop.end - loop.start));
  return t;
}

function stop(fadeMs: number): void {
  const bus = musicBus();
  const p = playing;
  playing = null;
  if (!p || !bus) return;
  const now = bus.ctx.currentTime;
  resumeAt.set(p.id, position(p, now));
  p.gain.gain.cancelScheduledValues(now);
  p.gain.gain.setValueAtTime(p.gain.gain.value, now);
  p.gain.gain.linearRampToValueAtTime(0, now + fadeMs / 1000);
  try { p.src.stop(now + fadeMs / 1000 + 0.05); } catch { /* already stopped */ }
}

async function start(id: MusicId): Promise<void> {
  const buffer = await load(id);
  const bus = musicBus();
  const out = duckOut();
  // Something else was asked for while this loaded, or audio went away: drop it.
  if (!buffer || !bus || !out || wanted !== id || playing?.id === id || bus.ctx.state !== 'running') return;
  stop(MUSIC_FADE_MS);
  const def = MUSIC[id];
  const src = bus.ctx.createBufferSource();
  src.buffer = buffer;
  if (def.loop) {
    src.loop = true;
    src.loopStart = def.loop.start;
    src.loopEnd = Math.min(def.loop.end, buffer.duration);
  }
  const gain = bus.ctx.createGain();
  const now = bus.ctx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(def.gain, now + MUSIC_FADE_MS / 1000);
  src.connect(gain).connect(out);
  const offset = Math.min(resumeAt.get(id) ?? 0, buffer.duration - 0.5);
  src.start(now, Math.max(0, offset));
  playing = { id, src, gain, startedAt: now, offset: Math.max(0, offset) };
}

function refresh(): void {
  if (!audible() || !wanted) { if (playing) stop(MUSIC_FADE_MS); return; }
  if (playing?.id !== wanted) void start(wanted);
}

/** The track for what's on screen now, or null for silence. Repeating the same id changes nothing. */
export function setMusic(id: MusicId | null): void {
  if (id === wanted) return;
  wanted = id;
  refresh();
}

/** Lower the music while something else has the floor. */
export function setMusicDuck(on: boolean): void {
  if (on === ducked) return;
  ducked = on;
  applyDuck();
}

/** Play a one-shot (the celebration) over the ducked music. Returns false when it can't (no music), so the caller can use a sound effect instead. */
export function playSting(id: MusicId): boolean {
  const bus = musicBus();
  const out = duckOut();
  if (!bus || !out || !audible() || bus.ctx.state !== 'running') return false;
  void load(id).then((buffer) => {
    if (!buffer) return;
    const src = bus.ctx.createBufferSource();
    src.buffer = buffer;
    const gain = bus.ctx.createGain();
    gain.gain.value = MUSIC[id].gain;
    // Straight to the Music bus, past the duck: the sting is the one thing not lowered.
    src.connect(gain).connect(bus.out);
    stingUntil = bus.ctx.currentTime + buffer.duration;
    applyDuck();
    src.start();
    src.onended = () => applyDuck();
  });
  return true;
}

/** Fetch a track ahead of time (the sting, so it's ready the moment a tier is reached). */
export function preloadMusic(id: MusicId): void {
  if (audible()) void load(id);
}

// Audio unlocked by the first tap, or the volume came up from zero: start what's wanted.
onAudioState(refresh);
subscribeAudioSettings(refresh);
