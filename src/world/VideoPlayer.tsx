// ─────────────────────────────────────────────────────────────
// VIDEO PLAYER (v0.8, lead, Dec 18): a video or livestream post,
// played. The scene engine draws the post's place in its light (the
// same as its picture: world/capture.ts placeLayers), and the people
// act out the post's clip (data/videoClips.ts) between the place's
// back and front layers: poses blending into each other, faces
// changing, walking, hops, a flash and an outfit change, a VOD badge
// and hearts for streams. It loops. A camera, zoomed in a little,
// follows the creator (VIDEO_CAMERA in data/videoClips.ts).
//
// In Flaunt one video plays at a time (the white play button);
// the result card and the Studio's preview play by themselves.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Scratch } from './scratch';
import './video.css';
import { useGameState } from '../app/useGameState';
import { toNeon, type RigCharacter } from '../character/characterAssets';
import { DAY_SLOTS } from '../config/gameConfig';
import { kitWardrobe, rigCharacter, type WornPiece } from '../data/character';
import { findClothing, wearKey } from '../data/clothing';
import type { FeedPost } from '../data/feed';
import { findPerson, personCharacter } from '../data/people';
import { VIDEO_CAMERA, clipFor, isVideoKind, playerClipSeed, type Beat, type Clip } from '../data/videoClips';
import type { GameState } from '../game/types';
import { Actor } from './actor';
import { persist, placeLayers, type Layers } from './capture';
import { hasPicture, shotFor } from './PostPicture';
import { HEADROOM, SCENE_H, SCENE_W, tintForLight, useSceneApi, type PlaceSpec } from './scene';
import { tx } from '../text/language';

// ── One video at a time (Flaunt) ──
let playing: string | null = null;
const listeners = new Set<() => void>();
export function setPlaying(id: string | null): void {
  playing = id;
  listeners.forEach((l) => l());
}
export function usePlaying(id: string): boolean {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => playing === id);
}

/** Video and stream posts with a place play; the story's posts keep their still. */
export const playable = (post: FeedPost): boolean => isVideoKind(post.kind) && !post.cinema && hasPicture(post);

/** What a video needs: its place, its people and its clip. */
export type VideoSpec = { key: string; place: PlaceSpec; character: RigCharacter; alt: RigCharacter; partner?: RigCharacter; clip: Clip };

const FPS = 15;
const SHADOW: [number, number][] = [[17, -2], [23, -1], [25, 0], [23, 1], [17, 2]];
/** Colourways for the second outfit when there is nothing else to wear (creators, a one-outfit wardrobe). */
const ALT_COLOURS = [['#e0457b', '#f7f1ea'], ['#3f7d78', '#f2c265'], ['#2f7fe0', '#ffffff'], ['#f2c265', '#2d2438'], ['#8a5fc9', '#ff9ac2'], ['#2d2438', '#e8483f']];
const RECOLOUR = ['top', 'outer', 'bottom', 'dress'] as const;

const at = <T,>(v: T | T[] | undefined, k: number): T | undefined => (Array.isArray(v) ? v[k % v.length] : v);

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** The same clothes in another colourway (the engine's pieces, worn over the outfit). */
function recoloured(c: RigCharacter, seed: string): RigCharacter {
  const n = toNeon(c).character as unknown as Record<string, { id?: string; pattern?: string } | undefined>;
  const [color, color2] = ALT_COLOURS[hash(seed) % ALT_COLOURS.length];
  const pieces: WornPiece[] = RECOLOUR.filter((slot) => n[slot]?.id && n[slot]!.id !== 'none')
    .map((slot): WornPiece => ({ neon: [slot, n[slot]!.id!, color, color2, n[slot]!.pattern ?? 'solid'] }));
  return { ...c, wardrobe: [...c.wardrobe, ...pieces] };
}

/**
 * The player's second outfit: a saved outfit that differs from what is worn, else other owned pieces for the
 * same places, else the same clothes in another colourway.
 */
function playerAlt(state: GameState, worn: Partial<Record<string, string>>, seed: string): RigCharacter {
  const same = (o: Partial<Record<string, string>>) => JSON.stringify(Object.entries(o).filter(([, v]) => v).sort()) === JSON.stringify(Object.entries(worn).filter(([, v]) => v).sort());
  const saved = state.wardrobe.outfits.find((o) => o && Object.values(o).some(Boolean) && !same(o));
  let other: Partial<Record<string, string>> | undefined = saved ?? undefined;
  if (!other) {
    const swapped: Partial<Record<string, string>> = { ...worn };
    let changed = false;
    for (const [key, id] of Object.entries(worn)) {
      if (!id) continue;
      const choices = state.wardrobe.owned.filter((o) => o !== id && (() => { const item = findClothing(o); return item ? wearKey(item) === key : false; })());
      if (choices.length) { swapped[key] = choices[hash(seed + key) % choices.length]; changed = true; }
    }
    if (changed) other = swapped;
  }
  const base = rigCharacter(state.look, kitWardrobe(worn)) as RigCharacter;
  return other ? (rigCharacter(state.look, kitWardrobe(other)) as RigCharacter) : recoloured(base, seed);
}

/**
 * The player's outfits for Quick Change (v0.8): what is worn first, then saved outfits that differ, then other
 * owned pieces or colourways (playerAlt with other seeds) until there are `n`.
 */
export function playerOutfits(state: GameState, n: number): RigCharacter[] {
  const worn = { ...state.wardrobe.equipped };
  const key = (o: Partial<Record<string, string>>) => JSON.stringify(Object.entries(o).filter(([, v]) => v).sort());
  const looks = [rigCharacter(state.look, kitWardrobe(worn)) as RigCharacter];
  const seen = new Set([key(worn)]);
  for (const o of state.wardrobe.outfits) {
    if (looks.length >= n) break;
    if (!o || !Object.values(o).some(Boolean) || seen.has(key(o))) continue;
    seen.add(key(o));
    looks.push(rigCharacter(state.look, kitWardrobe(o)) as RigCharacter);
  }
  const drawn = new Set(looks.map((l) => JSON.stringify(l)));
  for (let i = 0; looks.length < n && i < n * 4; i++) {
    const alt = playerAlt(state, worn, `quick-change-${state.player.day}-${i}`);
    const k = JSON.stringify(alt);
    if (drawn.has(k)) continue;
    drawn.add(k);
    looks.push(alt);
  }
  return looks;
}

/** A post's video: its place and person from its picture, its clip from its context. */
export function videoFor(state: GameState, post: FeedPost, api: Parameters<typeof shotFor>[2]): VideoSpec | null {
  const made = shotFor(state, post, api);
  if (!made) return null;
  const character = made.shot.actors[0].character;
  const player = post.author === 'player';
  const niche = player ? state.player.niche : findPerson(post.author)?.account.niche;
  const slot = Math.max(0, DAY_SLOTS.indexOf(post.slot));
  const seed = player ? playerClipSeed(post.day, slot) : post.id;
  const clip = clipFor({ kind: post.kind, actionId: post.actionId, niche, at: post.shot?.at, seed, move: post.move });
  let alt = character;
  if (clip.beats.some((b) => b.swap)) {
    if (player) {
      const worn: Partial<Record<string, string>> = post.outfitIds?.length ? {} : { ...state.wardrobe.equipped };
      for (const id of post.outfitIds ?? []) { const item = findClothing(id); if (item) worn[wearKey(item)] = id; }
      alt = playerAlt(state, worn, post.id);
    } else alt = recoloured(character, post.id);
  }
  const mate = post.partner ? findPerson(post.partner) : undefined;
  return { key: made.key, place: made.shot.place, character, alt, partner: mate ? (personCharacter(mate) as RigCharacter) : undefined, clip };
}

type Overlay = { flash: number };

/** Plays a video spec on a loop (`running` false: the first frame, held). */
export function ClipCanvas({ spec, running = true, className = '', urgent = false, fallback }: { spec: VideoSpec; running?: boolean; className?: string; urgent?: boolean; fallback?: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [layers, setLayers] = useState<Layers | null>(null);
  const [overlay, setOverlay] = useState<Overlay>({ flash: 0 });
  const { clip } = spec;
  const total = clip.beats.reduce((s, b) => s + b.s, 0);

  useEffect(() => {
    return persist(() => placeLayers(spec.place, urgent), setLayers);
  }, [spec.place, urgent]);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !layers) return;
    // The scene is drawn whole off screen; the camera then frames part of it on the visible canvas.
    const scene = Object.assign(document.createElement('canvas'), { width: SCENE_W, height: SCENE_H });
    const g = scene.getContext('2d')!;
    const out = cv.getContext('2d')!;
    // Where the creator starts: the clip's own start, else where the post's picture puts them (the place's
    // entry), kept to the middle band so the camera can centre them.
    const [lo, hi] = VIDEO_CAMERA.startBand;
    const startX = Math.round(clip.from !== undefined ? clip.from * SCENE_W : Math.min(hi * SCENE_W, Math.max(lo * SCENE_W, layers.entry)));
    const mine = new Scratch(), theirs = new Scratch(); // one canvas each (scratch.ts)
    const me = new Actor(spec.character, { kind: 'pose', pose: 'stand', expression: 'calm' }, startX);
    const mate = spec.partner && clip.beats.some((b) => b.partner) ? new Actor(spec.partner, { kind: 'pose', pose: 'stand', expression: 'happy' }, Math.min(SCENE_W - 40, startX + 92), undefined, -1) : null;
    let t = 0, beat = -1, raf = 0, last = performance.now(), acc = 0;

    const enter = (i: number, b: Beat) => {
      if (i === 0) { me.character = spec.character; me.place(startX); me.dir = 1; }
      if (b.swap) me.character = spec.alt;
      if (b.go !== undefined) me.goTo(Math.round(b.go * SCENE_W));
      if (b.flash) setOverlay((o) => ({ flash: o.flash + 1 }));
    };

    const draw = (who: Actor, lift: number) => {
      const r = who.render(!running);
      tintForLight(r.data, r.width, layers.mode);
      const x = Math.round(who.x), y = Math.round(who.y);
      g.fillStyle = 'rgba(22,10,48,.38)';
      for (const [w, j] of SHADOW) g.fillRect(x - w + 3, y + j, 2 * w - 6, 1);
      const img = new ImageData(r.data as Uint8ClampedArray<ArrayBuffer>, r.width, r.height);
      g.drawImage((who === me ? mine : theirs).put(img), x - 64, y - 186 - lift);
    };

    const frame = (dt: number) => {
      t += dt;
      if (t >= total) { t %= total; beat = -1; }
      let i = 0, start = 0;
      while (i < clip.beats.length - 1 && t >= start + clip.beats[i].s) { start += clip.beats[i].s; i++; }
      const b = clip.beats[i], local = t - start;
      if (i !== beat) { beat = i; enter(i, b); }
      const k = Math.floor(local / (b.every ?? 0.4));
      const pose = at(b.pose, k) ?? 'stand', face = at(b.face, k) ?? 'calm';
      const mode = b.go !== undefined ? 'go' : 'pose';
      const now = me.mode as { kind: string; pose?: string; expression?: string };
      if (now.kind !== mode || now.pose !== pose || now.expression !== face) me.mode = { kind: mode, pose, expression: face };
      me.step(dt);
      if (mate) {
        const mp = at(b.partner, k) ?? 'stand';
        if (mate.mode.kind !== 'pose' || mate.mode.pose !== mp) mate.mode = { kind: 'pose', pose: mp, expression: face };
        mate.step(dt);
      }
      // Hops: a bounce with each change of pose, or one jump across a single-pose beat.
      const hop = b.hop ? Math.round(b.hop * Math.abs(Math.sin(Array.isArray(b.pose) ? (local / (b.every ?? 0.4)) * Math.PI : (local / b.s) * Math.PI))) : 0;
      g.clearRect(0, 0, SCENE_W, SCENE_H);
      g.drawImage(layers.back, 0, 0);
      const people = [{ who: me, lift: hop }, ...(mate ? [{ who: mate, lift: Math.round(hop * 0.6) }] : [])].sort((a, b2) => a.who.y - b2.who.y);
      for (const p of people) draw(p.who, p.lift);
      g.drawImage(layers.front, 0, 0);
      if (bar.current) bar.current.style.width = `${(t / total) * 100}%`;
      aim(dt);
    };

    // The camera follows the creator (both people in a collab): a window a little smaller than the scene
    // (VIDEO_CAMERA.zoom), as wide as the frame on screen allows, its bottom on the floor, easing after them.
    let cam = -1;
    const aim = (dt: number) => {
      const target = mate ? (me.x + mate.x) / 2 : me.x;
      cam = cam < 0 || dt === 0 ? target : cam + (target - cam) * Math.min(1, dt * VIDEO_CAMERA.follow);
      const box = cv.parentElement?.getBoundingClientRect();
      const aspect = box && box.width && box.height ? box.width / box.height : 16 / 9;
      // A frame wider than the scene (an ultrawide Studio) zooms in further instead of leaving bars.
      const h = Math.round(Math.min(SCENE_H / VIDEO_CAMERA.zoom, SCENE_W / aspect)), w = Math.min(SCENE_W, Math.round(h * aspect));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const x = Math.round(Math.min(SCENE_W - w, Math.max(0, cam - w / 2)));
      out.imageSmoothingEnabled = false;
      out.clearRect(0, 0, w, h);
      out.drawImage(scene, x, Math.min(SCENE_H - h, HEADROOM), w, h, 0, 0, w, h);
    };

    frame(0);
    if (running) {
      const loop = (now: number) => {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        acc += dt;
        if (acc >= 1 / FPS) { frame(acc); acc = 0; }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(raf);
  }, [layers, spec, running, clip, total]);

  if (!layers && fallback) return <>{fallback}</>;
  return (
    <span className={`shot shot--scene shot--video ${className}`}>
      <canvas ref={canvas} width={SCENE_W} height={SCENE_H} aria-label={`${tx('Video', 'Video')}: ${clip.name}`} />
      {running && overlay.flash > 0 && <i key={overlay.flash} className="vid__flash" />}
      {/* A stream in the feed is over: it plays as a replay (lead, Dec 18: "VOD", not LIVE). */}
      {clip.live && <span className="vid__vod">VOD</span>}
      {clip.live && running && <span className="vid__hearts" aria-hidden="true">{[0, 1, 2, 3, 4].map((n) => <i key={n} style={{ animationDelay: `${n * 0.55}s`, left: `${64 + (n % 3) * 9}%` }}>♥</i>)}</span>}
      {running && <span className="vid__bar"><span ref={bar} /></span>}
    </span>
  );
}

/** A post's video, playing (or its first frame when `running` is false). `urgent` and `fallback`: as PostPicture. */
export function VideoPlayer({ post, running = true, className = '', urgent, fallback }: { post: FeedPost; running?: boolean; className?: string; urgent?: boolean; fallback?: ReactNode }) {
  const state = useGameState();
  const api = useSceneApi();
  const deps = post.author === 'player' ? JSON.stringify([state.look, state.wardrobe, state.owned.placed, state.owned.pets, state.owned.homeId, state.owned.homeLook]) : String(state.flaunt.creators[post.author]?.followers ?? 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const spec = useMemo(() => (api ? videoFor(state, post, api) : null), [api, post, deps]);
  if (!spec) return fallback ? <>{fallback}</> : <span className={`shot shot--scene ${className}`} />;
  return <ClipCanvas spec={spec} running={running} className={className} urgent={urgent} fallback={fallback} />;
}
