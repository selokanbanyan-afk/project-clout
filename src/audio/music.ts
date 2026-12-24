// ─────────────────────────────────────────────────────────────
// MUSIC PLAYER (v0.9 step 2, ADR-068): one looping track at a time
// on the Music bus (audio/engine.ts), cross-faded when it changes.
//
//   setMusic('town')   → the town track fades in, the last one out
//   setMusic(null)     → silence (fades out)
//   setMusicDuck(true) → quieter, for mini-games, the tally, cutscenes
//   playSting('celebration') → a one-shot over the ducked music
//
// Files are fetched the first time a track is wanted, or ahead of time by
// the loading screens (ADR-081): prefetchMusic(id) fetches the file's
// bytes (no AudioContext needed, so it can run before the first tap) and
// primeMusic(id) also decodes them, so the track starts the moment it is
// wanted. The other tracks' bytes download in the background once the
// game is in (prefetchRestOfMusic). Decoded tracks are large (about
// 35 MB each), so only the current and the next track stay decoded, plus
// the celebration sting (musicCache.ts); the bytes stay, and a dropped
// track decodes again from them. Each track remembers where it was, so
// coming back to the Studio from the town carries on instead of starting
// over. It never throws: a file that fails to load just means no music.
// ─────────────────────────────────────────────────────────────

import { MUSIC, MUSIC_DUCK, MUSIC_DUCK_GLIDE_S, MUSIC_FADE_MS, MUSIC_RETRY_MS, type MusicId } from '../config/audioConfig';
import { getAudioSettings, subscribeAudioSettings } from './audioSettings';
import { musicBus, onAudioState, prepareAudio } from './engine';
import { keepDecoded, touchRecent } from './musicCache';

const BASE = `${import.meta.env.BASE_URL}audio/music/`;
/** A track never starts closer than this to its file's end (seconds). */
const END_MARGIN_S = 0.5;

type Playing = { id: MusicId; src: AudioBufferSourceNode; gain: GainNode; startedAt: number; offset: number };

const buffers = new Map<MusicId, Promise<AudioBuffer | null>>();
/** Tracks already decoded and ready to start at once (the sting needs this). */
const ready = new Map<MusicId, AudioBuffer>();
/** The files' bytes, fetched once and kept (small: 1 to 2 MB each), so a dropped decode needs no download. */
const bytes = new Map<MusicId, Promise<ArrayBuffer | null>>();
/** How much of each file has arrived (0 to 1), for the loading screens' bar. */
const arrived = new Map<MusicId, number>();
/** Tracks used most recently first (the sting is never in it): the first two stay decoded. */
let recent: MusicId[] = [];
/** Failed loads so far, per track (for the retry waits). */
const failures = new Map<MusicId, number>();
/** Tracks fading out: if one is wanted again before it's gone, it comes back up instead of starting a second copy. */
const fading = new Map<MusicId, { p: Playing; timer: number }>();
/** Where each track was when it last stopped (seconds into the file). */
const resumeAt = new Map<MusicId, number>();
let wanted: MusicId | null = null;
let playing: Playing | null = null;
let ducked = false;
let stingUntil = 0;
/** One knob between every track and the Music bus, for ducking. */
let duckNode: GainNode | null = null;

/** Reads a response's body in pieces, so the loading bar can follow it. */
async function readAll(r: Response, id: MusicId): Promise<ArrayBuffer> {
  const total = Number(r.headers.get('content-length')) || 0;
  if (!r.body || !total) { const all = await r.arrayBuffer(); arrived.set(id, 1); return all; }
  const reader = r.body.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    arrived.set(id, Math.min(1, got / total));
  }
  const out = new Uint8Array(got);
  let at = 0;
  for (const part of parts) { out.set(part, at); at += part.length; }
  arrived.set(id, 1);
  return out.buffer;
}

/** The file's bytes (fetched once; no AudioContext needed). Null when the download failed (a later call tries again). */
function fetchBytes(id: MusicId): Promise<ArrayBuffer | null> {
  let p = bytes.get(id);
  if (!p) {
    p = fetch(BASE + MUSIC[id].file)
      .then((r) => (r.ok ? readAll(r, id) : Promise.reject(new Error(String(r.status)))))
      .catch(() => { bytes.delete(id); arrived.delete(id); return null; });
    bytes.set(id, p);
  }
  return p;
}

/** Drop the decoded copies nobody needs now (musicCache.ts decides); bytes and resume positions stay. */
function trim(): void {
  const keep = keepDecoded(recent, [wanted, playing?.id ?? null, ...fading.keys()]);
  for (const id of [...buffers.keys()]) if (!keep.has(id)) { buffers.delete(id); ready.delete(id); }
}

function load(id: MusicId): Promise<AudioBuffer | null> {
  let p = buffers.get(id);
  if (!p) {
    const bus = musicBus();
    // No AudioContext yet (before the first tap): fetch the bytes now, decode once there is one.
    if (!bus) { void fetchBytes(id); return Promise.resolve(null); }
    const mine: Promise<AudioBuffer | null> = fetchBytes(id)
      .then((data) => (data ? bus.ctx.decodeAudioData(data.slice(0)) : Promise.reject(new Error('download'))))
      .then((buffer) => {
        // Dropped while it decoded (trim): don't keep it.
        if (buffers.get(id) === mine) ready.set(id, buffer);
        failures.delete(id);
        return buffer;
      })
      .catch(() => {
        // Forget the failure so a later call fetches again; while the track is still wanted, try again soon.
        if (buffers.get(id) === mine) buffers.delete(id);
        const n = failures.get(id) ?? 0;
        failures.set(id, n + 1);
        if (n < MUSIC_RETRY_MS.length) window.setTimeout(() => { if (wanted === id) refresh(); }, MUSIC_RETRY_MS[n]);
        return null;
      });
    p = mine;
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
  node.gain.setTargetAtTime(low ? MUSIC_DUCK : 1, bus.ctx.currentTime, MUSIC_DUCK_GLIDE_S);
}

/** Seconds into the file the playing track is at now (inside its loop once it has looped). */
function position(p: Playing, now: number): number {
  const loop = MUSIC[p.id].loop;
  let t = p.offset + (now - p.startedAt);
  const end = loop && p.src.buffer ? Math.min(loop.end, p.src.buffer.duration) : loop?.end;
  if (loop && end && t > end) t = loop.start + ((t - loop.start) % (end - loop.start));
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
  // Stopped for good only once the fade is over (a timer, so it can still be called back up).
  const timer = window.setTimeout(() => {
    fading.delete(p.id);
    try { p.src.stop(); } catch { /* already stopped */ }
    p.src.disconnect();
    trim();
  }, fadeMs + 100);
  // An older copy of this track still fading: end it now (only one copy fades at a time).
  const older = fading.get(p.id);
  if (older) {
    window.clearTimeout(older.timer);
    try { older.p.src.stop(); } catch { /* already stopped */ }
    older.p.src.disconnect();
  }
  fading.set(p.id, { p, timer });
}

/** The wanted track is still fading out: bring it back up where it is, no second copy. */
function revive(id: MusicId): boolean {
  const bus = musicBus();
  const f = fading.get(id);
  if (!bus || !f) return false;
  window.clearTimeout(f.timer);
  fading.delete(id);
  stop(MUSIC_FADE_MS);
  const now = bus.ctx.currentTime;
  const g = f.p.gain.gain;
  g.cancelScheduledValues(now);
  g.setValueAtTime(g.value, now);
  g.linearRampToValueAtTime(MUSIC[id].gain, now + MUSIC_FADE_MS / 1000);
  playing = f.p;
  return true;
}

async function start(id: MusicId): Promise<void> {
  if (revive(id)) return;
  const buffer = await load(id);
  const bus = musicBus();
  const out = duckOut();
  // Something else was asked for while this loaded, sound was turned off, or audio went away: drop it.
  if (!buffer || !bus || !out || wanted !== id || playing?.id === id || !audible() || bus.ctx.state !== 'running') return;
  if (revive(id)) return;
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
  const offset = Math.max(0, Math.min(resumeAt.get(id) ?? 0, buffer.duration - END_MARGIN_S));
  src.start(now, offset);
  playing = { id, src, gain, startedAt: now, offset };
}

function refresh(): void {
  if (!audible() || !wanted) { if (playing) stop(MUSIC_FADE_MS); return; }
  if (playing?.id !== wanted) void start(wanted);
}

/** The track for what's on screen now, or null for silence. Repeating the same id changes nothing. */
export function setMusic(id: MusicId | null): void {
  if (id === wanted) return;
  wanted = id;
  if (id) recent = touchRecent(recent, id);
  trim();
  refresh();
}

/** Lower the music while something else has the floor. */
export function setMusicDuck(on: boolean): void {
  if (on === ducked) return;
  ducked = on;
  applyDuck();
}

/**
 * Play a one-shot (the celebration) over the ducked music, `delayMs` from now. Only when it is
 * already loaded: returns false otherwise (or with music off), so the caller plays a sound effect
 * instead and a tier is never silent. A miss fetches it for next time.
 */
export function playSting(id: MusicId, delayMs = 0): boolean {
  const bus = musicBus();
  const buffer = ready.get(id);
  if (!bus || !audible() || bus.ctx.state !== 'running') return false;
  if (!buffer) { void load(id); return false; }
  const src = bus.ctx.createBufferSource();
  src.buffer = buffer;
  const gain = bus.ctx.createGain();
  gain.gain.value = MUSIC[id].gain;
  // Straight to the Music bus, past the duck: the sting is the one thing not lowered.
  src.connect(gain).connect(bus.out);
  const at = bus.ctx.currentTime + delayMs / 1000;
  stingUntil = at + buffer.duration;
  window.setTimeout(applyDuck, delayMs);
  src.onended = () => applyDuck();
  src.start(at);
  return true;
}

/** Fetch and decode a track ahead of time (the sting, so it's ready the moment a tier is reached). */
export function preloadMusic(id: MusicId): void {
  if (audible()) void load(id);
}

/** Fetch a track's file now, without decoding it (works before the first tap). Silent music is never downloaded. */
export function prefetchMusic(id: MusicId): void {
  if (audible()) void fetchBytes(id);
}

/**
 * Get a track ready to start at once: downloaded and decoded (the loading screens wait for this).
 * Makes the AudioContext if there is none yet: browsers let a page make one before the first tap (it
 * stays suspended, silent) and decode into it, so the tap that unlocks audio starts the music with no
 * wait. Resolves (never rejects) when the track is ready, failed, or music is off.
 */
export async function primeMusic(id: MusicId): Promise<void> {
  if (!audible()) return;
  if (id !== 'celebration') { recent = touchRecent(recent, id); trim(); }
  if (!musicBus()) prepareAudio();
  if (!musicBus()) { await fetchBytes(id); return; }
  await load(id);
}

/** The track is decoded and ready (or music is off, so there is nothing to wait for). */
export function musicPrimed(id: MusicId): boolean {
  return !audible() || ready.has(id);
}

/** How much of a track's file has arrived (0 to 1; 1 when music is off). */
export function musicArrived(id: MusicId): number {
  return audible() ? arrived.get(id) ?? 0 : 1;
}

let restStarted = false;
/**
 * Once the game is in: fetch the other tracks' files one after another in the background (bytes only,
 * so moving to the town later needs no download). Not before: the loading screens' own files go first.
 */
export function prefetchRestOfMusic(): void {
  if (restStarted || !audible()) return;
  restStarted = true;
  const ids = Object.keys(MUSIC) as MusicId[];
  void ids.reduce<Promise<unknown>>((chain, id) => chain.then(() => fetchBytes(id)), Promise.resolve());
}

// Audio unlocked by the first tap, or the volume came up from zero: start what's wanted.
onAudioState(refresh);
subscribeAudioSettings(refresh);
