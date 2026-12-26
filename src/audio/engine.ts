// ─────────────────────────────────────────────────────────────
// AUDIO ENGINE (v0.9, ADR-068): one AudioContext for the whole game.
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
// prepareAudio() may make the context earlier (it stays suspended and
// silent): the loading screen decodes the title music into it, so the
// first tap only has to wake it (ADR-081). On iPhones the page asks to
// be a "playback" app (navigator.audioSession, iOS 17+), so the music
// plays even with the ringer switch on silent, like a video would.
//
// Sound is never required: if the browser has no Web Audio, or it
// fails, every function here quietly does nothing.
// ─────────────────────────────────────────────────────────────

import { DEFAULT_CUE_GAP_MS, SFX, VOICES, type CueId, type Note, type Voice, type VoiceId } from '../config/audioConfig';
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

/** iOS 17+ (Safari's Audio Session API): play like media, not like a ringtone that the silent switch mutes. */
function askForPlayback(): void {
  const nav = (typeof navigator === 'undefined' ? undefined : navigator) as (Navigator & { audioSession?: { type: string } }) | undefined;
  try { if (nav?.audioSession && nav.audioSession.type !== 'playback') nav.audioSession.type = 'playback'; } catch { /* not allowed here: the default */ }
}

function build(): Graph | null {
  if (graph || failed) return graph;
  try {
    askForPlayback();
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

/**
 * Make the AudioContext now, before any gesture (it starts suspended: silent, but it can decode music).
 * Returns whether there is one. The first tap's unlockAudio() wakes it.
 */
export function prepareAudio(): boolean {
  return build() !== null;
}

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

function playNote(g: Graph, n: Note, start: number, dest: AudioNode = g.sfx): void {
  const { ctx } = g;
  const t = start + (n.at ?? 0);
  const end = t + n.len;
  const amp = ctx.createGain();
  // A 4 ms fade in, then an exponential fade out: no clicks at either end.
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0001, n.vol), t + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, end);
  amp.connect(dest);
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
 * `ambient`: a cutscene's sound, which never makes a click hold back its tap (cuePlayedWithin).
 */
export function playCue(id: CueId, delayMs = 0, ambient = false): void {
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
  if (!ambient) lastAnyCue = now;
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

/** The blips for one line (pure, tested in voice.test.ts): one every `every` letters, timed to its letter, pitched by it. */
export function voiceBlips(text: string, v: Voice, lettersPerSecond: number): Note[] {
  const out: Note[] = [];
  let letters = 0;
  [...text].forEach((ch, i) => {
    if (!/[\p{L}\p{N}]/u.test(ch)) return;
    if (letters++ % v.every !== 0) return;
    const step = v.steps[ch.toLowerCase().codePointAt(0)! % v.steps.length];
    const f = v.f * 2 ** (step / 12);
    out.push({ f, to: f * 0.94, at: i / lettersPerSecond, len: v.len, wave: v.wave, vol: v.vol });
  });
  return out;
}

/**
 * A character "talks" while their line types itself: one pixel blip every few letters, timed to
 * the letter that appears (letter i shows at i / lettersPerSecond). Everything is scheduled at once
 * on the audio clock, through one volume knob; the returned stop() silences what hasn't played yet
 * (the player clicked to finish the line, or the card closed). Same line, same tune: each blip's
 * pitch comes from its letter.
 */
export function speak(text: string, voiceId: VoiceId, lettersPerSecond: number): () => void {
  const g = graph;
  const s = getAudioSettings();
  if (!g || g.ctx.state !== 'running' || s.muted || s.sfx <= 0 || lettersPerSecond <= 0) return () => undefined;
  const knob = g.ctx.createGain();
  knob.connect(g.sfx);
  const start = g.ctx.currentTime + 0.02;
  try {
    for (const n of voiceBlips(text, VOICES[voiceId], lettersPerSecond)) playNote(g, n, start, knob);
  } catch { /* a voice failing never stops the line */ }
  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    // A short grace, so the last blip of a line that finished on its own isn't clipped.
    const now = g.ctx.currentTime + 0.05;
    knob.gain.setValueAtTime(1, now);
    knob.gain.linearRampToValueAtTime(0, now + 0.03);
    window.setTimeout(() => knob.disconnect(), 200);
  };
}
