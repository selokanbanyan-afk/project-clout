// ─────────────────────────────────────────────────────────────
// AUDIO ENGINE (v0.10, ADR-068): one AudioContext for the whole game.
//
//   cue notes ──► Effects bus ──┐
//   (step 2) music ─► Music bus ─┼─► limiter ──► speakers
//
// A "bus" is one volume knob that many sounds go through, so the
// Settings sliders move all of them at once. The limiter (a
// DynamicsCompressor) stops sounds that play together from clipping.
//
// Browsers keep audio locked until the player first taps or presses
// a key: unlockAudio() runs on that first gesture (audio/director.ts).
// Before that, cues are silently skipped; nothing queues up.
//
// Sound is never required: if the browser has no Web Audio, or it
// fails, every function here quietly does nothing.
// ─────────────────────────────────────────────────────────────

import { DEFAULT_CUE_GAP_MS, SFX, type CueId, type Note } from '../config/audioConfig';
import { getAudioSettings, subscribeAudioSettings, type AudioSettings } from './audioSettings';

type Graph = { ctx: AudioContext; sfx: GainNode; music: GainNode; noise: AudioBuffer };

let graph: Graph | null = null;
/** Told when the AudioContext starts, stops or is suspended (music starts once audio runs). */
const stateListeners = new Set<() => void>();
let failed = false;
const lastPlayed = new Map<CueId, number>();
/** When a cue was last triggered (ms, performance.now, the moment of the call, not its delayed start), so a plain tap can step aside for a bigger sound. */
let lastAnyCue = -Infinity;

/** A slider is linear, our ears are not: squaring the value makes the middle of the slider sound like the middle. */
const loudness = (v: number): number => v * v;

function levels(s: AudioSettings): { sfx: number; music: number } {
  return s.muted ? { sfx: 0, music: 0 } : { sfx: loudness(s.sfx), music: loudness(s.music) };
}

function build(): Graph | null {
  if (graph || failed) return graph;
  try {
    const AC = globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) { failed = true; return null; }
    const ctx = new AC();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.15;
    limiter.connect(ctx.destination);
    const sfx = ctx.createGain();
    const music = ctx.createGain();
    sfx.connect(limiter);
    music.connect(limiter);
    // One second of white noise, reused by every 'noise' note.
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    graph = { ctx, sfx, music, noise };
    ctx.addEventListener('statechange', () => stateListeners.forEach((l) => l()));
    // A context made inside a gesture can be running from the start, with no statechange: tell listeners anyway.
    queueMicrotask(() => stateListeners.forEach((l) => l()));
    applyLevels(getAudioSettings(), true);
    return graph;
  } catch {
    failed = true;
    return null;
  }
}

function applyLevels(s: AudioSettings, instant = false): void {
  if (!graph) return;
  const { sfx, music } = levels(s);
  const t = graph.ctx.currentTime;
  // A short glide (not a jump) so moving a slider never clicks.
  for (const [bus, v] of [[graph.sfx, sfx], [graph.music, music]] as const) {
    bus.gain.cancelScheduledValues(t);
    if (instant) bus.gain.setValueAtTime(v, t);
    else bus.gain.setTargetAtTime(v, t, 0.03);
  }
}
subscribeAudioSettings(() => applyLevels(getAudioSettings()));

/** Make (or wake) the AudioContext. Call from inside a tap or key press. */
export function unlockAudio(): void {
  const g = build();
  // Not only 'suspended': iOS can leave it 'interrupted' (a call, another app's audio).
  if (g && g.ctx.state !== 'running') g.ctx.resume().catch(() => undefined);
}

/** Audio is running: unlocked by a gesture and not suspended. */
export function audioReady(): boolean {
  return graph?.ctx.state === 'running';
}

function playNote(g: Graph, n: Note, start: number): void {
  const { ctx } = g;
  const t = start + (n.at ?? 0);
  const end = t + n.len;
  const amp = ctx.createGain();
  // A 4 ms fade in, then an exponential fade out: no clicks at either end.
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0001, n.vol), t + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, end);
  amp.connect(g.sfx);
  if (n.wave === 'noise') {
    const src = ctx.createBufferSource();
    src.buffer = g.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(n.f, t);
    if (n.to) filter.frequency.exponentialRampToValueAtTime(n.to, end);
    src.connect(filter).connect(amp);
    src.start(t, Math.random() * 0.5);
    src.stop(end + 0.01);
  } else {
    const osc = ctx.createOscillator();
    osc.type = n.wave ?? 'triangle';
    osc.frequency.setValueAtTime(n.f, t);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, end);
    osc.connect(amp);
    osc.start(t);
    osc.stop(end + 0.01);
  }
}

/**
 * Play one sound effect now (or `delayMs` from now). Skipped when audio is not unlocked yet,
 * when effects are muted, or when the same cue played less than its `gap` ago.
 */
export function playCue(id: CueId, delayMs = 0): void {
  const g = graph;
  if (!g || g.ctx.state !== 'running') return;
  const s = getAudioSettings();
  if (s.muted || s.sfx <= 0) return;
  const def = SFX[id];
  const now = performance.now();
  // Compare START times (a delayed cue starts later), either way round: two plays of one cue closer than its gap.
  const startsAt = now + delayMs;
  const gap = ('gap' in def ? def.gap : undefined) ?? DEFAULT_CUE_GAP_MS;
  if (Math.abs(startsAt - (lastPlayed.get(id) ?? -Infinity)) < gap) return;
  lastPlayed.set(id, startsAt);
  lastAnyCue = now;
  try {
    const start = g.ctx.currentTime + delayMs / 1000;
    for (const n of def.notes) playNote(g, n, start);
  } catch { /* a sound failing never stops the game */ }
}

/** Some cue played in the last `ms` milliseconds (used so a button's tap doesn't double a bigger sound). */
export function cuePlayedWithin(ms: number): boolean {
  return performance.now() - lastAnyCue < ms;
}

/** The Music bus, for step 2's music player. Null until audio is unlocked. */
export function musicBus(): { ctx: AudioContext; out: GainNode } | null {
  return graph ? { ctx: graph.ctx, out: graph.music } : null;
}

/** Hear when audio starts running or stops (audio/music.ts starts the music once a tap unlocks audio). */
export function onAudioState(listener: () => void): () => void {
  stateListeners.add(listener);
  return () => { stateListeners.delete(listener); };
}

/** Pause everything while the tab is hidden; carry on when it comes back. */
export function setAudioHidden(hidden: boolean): void {
  const g = graph;
  if (!g) return;
  if (hidden && g.ctx.state === 'running') g.ctx.suspend().catch(() => undefined);
  else if (!hidden && g.ctx.state !== 'running') g.ctx.resume().catch(() => undefined);
}
