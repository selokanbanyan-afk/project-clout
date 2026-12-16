// ─────────────────────────────────────────────────────────────
// CHARACTER VIEW (M10; animated in the M10 expansion, ADR-033): the
// player's character on a canvas, drawn by the Character v0.6 rig.
// It draws at 1× (the art's own pixels) and the stylesheet scales it
// by a whole number with crisp pixels, so nothing is ever stretched.
//
// What the character is doing (`activity`):
//   idle   the Studio idle clip, looping (the default)
//   phone  the Action phone-use clip, looping
//   pose   a pose and expression held, with a blink every few seconds
//          (the composer's preview)
//   still  one picture, no motion (thumbnails, the profile still)
//
// Switching between idle, phone and pose runs a short bridge: about
// 4 frames at the clips' 12 frames a second, the bones moving from
// where they are to the next activity's first frame in whole-pixel
// steps; hands and props change halfway. (v0.6 has no blend between
// clips, so the game makes this one, decision B13.)
//
// The background-motion setting does not affect the character (lead,
// Dec 16). A hidden tab stops it, as the browser stops frames.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, type CSSProperties } from 'react';
import { rigCharacter, type CharacterLook } from '../data/character';
import { FULL_VIEW, HEAD_VIEW, clipPlayer, paint, ready, renderCharacter, unknownPieces, type Clip, type ClipId, type RigCharacter } from './characterAssets';
import type { ClipPlayer, Rig } from './rig6';

export type Activity =
  | { kind: 'idle' }
  | { kind: 'phone' }
  | { kind: 'pose'; pose: string; expression: string }
  | { kind: 'still'; pose?: string; expression?: string };

type Props = {
  look: CharacterLook;
  wardrobe: string[];
  activity?: Activity;
  view?: 'full' | 'head';
  scale?: number;
  className?: string;
  label?: string;
};

const FPS = 12;
const BRIDGE_FRAMES = 4;
const BLINK_EVERY = 4.2;
const BLINK = ['half', 'closed', 'half'];

type PoseData = { bones: Record<string, { rot?: number; x?: number; y?: number }>; hands?: unknown; props?: unknown; face?: Record<string, unknown>; draw_order?: unknown };
type Bridge = { from: PoseData; to: PoseData; expression: string; frame: number; next: Activity };

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const clipOf = (a: Activity): ClipId | null => (a.kind === 'idle' ? 'studio_idle' : a.kind === 'phone' ? 'action_phone' : null);
const sameActivity = (a: Activity, b: Activity) => JSON.stringify(a) === JSON.stringify(b);

/** A pose between two poses: rotations eased, offsets rounded to whole pixels; hands, props and draw order switch halfway. */
function between(from: PoseData, to: PoseData, k: number): PoseData {
  const ease = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
  const bones: PoseData['bones'] = {};
  for (const name of new Set([...Object.keys(from.bones ?? {}), ...Object.keys(to.bones ?? {})])) {
    const a = from.bones?.[name] ?? {};
    const b = to.bones?.[name] ?? {};
    const lerp = (x = 0, y = 0) => x + (y - x) * ease;
    bones[name] = { rot: lerp(a.rot, b.rot), x: Math.round(lerp(a.x, b.x)), y: Math.round(lerp(a.y, b.y)) };
  }
  const late = k >= 0.5 ? to : from;
  return { bones, hands: late.hands, props: late.props, draw_order: late.draw_order, face: {} };
}

export function CharacterView({ look, wardrobe, activity = { kind: 'idle' }, view = 'full', scale, className = '', label }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({
    rig: null as Rig | null,
    clips: null as Record<ClipId, Clip> | null,
    character: null as RigCharacter | null,
    players: {} as Partial<Record<ClipId, ClipPlayer>>,
    current: activity,
    target: activity,
    started: 0,
    bridge: null as Bridge | null,
    lastFrame: -1,
    lastKey: '',
    /** Starts the frame loop if it has stopped (a still stops it once drawn). */
    wake: () => {},
  });
  const viewBox = view === 'head' ? HEAD_VIEW : FULL_VIEW;
  const charKey = JSON.stringify([look.body, look.tone, look.face, look.hair, wardrobe]);

  // The character (re-made when the look or the outfit changes); kept frames are cleared.
  useEffect(() => {
    const s = live.current;
    let alive = true;
    ready().then(({ rig, clips }) => {
      if (!alive) return;
      const c = rigCharacter(look, wardrobe) as RigCharacter;
      const unknown = new Set(unknownPieces(rig, c));
      if (unknown.size) c.wardrobe = c.wardrobe.filter((w) => !unknown.has(typeof w === 'string' ? w : w.id));
      s.rig = rig; s.clips = clips; s.character = c;
      for (const p of Object.values(s.players)) p?.setCharacter(c);
      s.lastFrame = -1; s.lastKey = '';
      s.wake();
    }).catch((err) => console.warn('character load failed', err));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charKey]);

  // A new activity: bridge to it (or cut, for stills and first draws).
  useEffect(() => {
    const s = live.current;
    if (sameActivity(activity, s.target)) return;
    s.target = activity;
    if (!s.rig || activity.kind === 'still' || s.current.kind === 'still' || s.lastKey === '') { s.current = activity; s.started = performance.now(); s.bridge = null; s.lastKey = ''; s.wake(); return; }
    const from = poseNow(s, performance.now());
    const to = firstPose(s, activity);
    if (!from || !to) { s.current = activity; s.started = performance.now(); return; }
    s.bridge = { from, to: to.pose, expression: to.expression, frame: 0, next: activity };
    s.started = performance.now();
    s.wake();
  }, [activity]);

  // The frame loop.
  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      draw(now);
      const s = live.current;
      // A still that has been drawn needs no more frames.
      raf = s.current.kind === 'still' && !s.bridge && s.lastKey !== '' ? 0 : requestAnimationFrame(tick);
    };
    live.current.wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const draw = (now: number) => {
      const s = live.current;
      const target = canvas.current;
      if (!s.rig || !s.character || !s.clips || !target) return;
      const frame = Math.floor(((now - s.started) / 1000) * FPS);
      if (s.bridge) {
        if (frame === s.lastFrame) return;
        s.lastFrame = frame;
        const b = s.bridge;
        if (frame >= BRIDGE_FRAMES) { s.bridge = null; s.current = b.next; s.started = now; s.lastFrame = -1; return; }
        const k = (frame + 1) / BRIDGE_FRAMES;
        paint(target, s.rig.render(s.character, between(b.from, b.to, k), b.expression, { scale: 1, mode: 'native', view: viewBox }));
        return;
      }
      const a = s.current;
      const clip = clipOf(a);
      if (clip) {
        const player = (s.players[clip] ??= clipPlayer(s.rig, s.character, s.clips[clip]));
        const f = player.at((now - s.started) / 1000);
        if (!f.changed && s.lastKey === clip) return;
        s.lastKey = clip;
        paint(target, f.image, viewBox);
        return;
      }
      const pose = a.kind === 'pose' || a.kind === 'still' ? a.pose ?? 'stand' : 'stand';
      const expression = a.kind === 'pose' || a.kind === 'still' ? a.expression ?? 'calm' : 'calm';
      if (s.lastKey === 'still' && a.kind === 'still') return;
      // A blink every few seconds while posing (three frames: half, closed, half).
      const t = (now - s.started) / 1000;
      const inBlink = a.kind === 'pose' ? Math.floor(((t % BLINK_EVERY) - (BLINK_EVERY - 0.3)) * FPS) : -1;
      const eyes = inBlink >= 0 && inBlink < BLINK.length && expression !== 'asleep' ? BLINK[inBlink] : null;
      const key = a.kind === 'still' ? 'still' : JSON.stringify([pose, expression, eyes]);
      if (key === s.lastKey) return;
      s.lastKey = key;
      let poseData: string | PoseData = pose;
      if (eyes) { poseData = clone(s.rig.resolvePose(pose)) as PoseData; poseData.face = { ...(poseData.face ?? {}), eyes }; }
      paint(target, renderCharacter(s.rig, s.character, poseData, expression, viewBox));
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); raf = 0; live.current.wake = () => {}; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const [, , w, h] = viewBox;
  const style = scale ? ({ width: `${w * scale}px`, height: `${h * scale}px` } as CSSProperties) : undefined;
  return <canvas ref={canvas} className={`charview charview--${view} ${className}`} width={w} height={h} style={style} role="img" aria-label={label ?? 'Your character'} data-activity={activity.kind} />;
}

/** The pose on screen right now (a clip's sample or the held pose). */
function poseNow(s: { rig: Rig | null; clips: Record<ClipId, Clip> | null; current: Activity; started: number }, now: number): PoseData | null {
  if (!s.rig || !s.clips) return null;
  const clip = clipOf(s.current);
  if (clip) return clone(s.rig.sampleClip(s.clips[clip], (now - s.started) / 1000).pose) as PoseData;
  if (s.current.kind === 'pose') return clone(s.rig.resolvePose(s.current.pose)) as PoseData;
  return clone(s.rig.resolvePose('stand')) as PoseData;
}

/** The first frame of an activity: its pose and face. */
function firstPose(s: { rig: Rig | null; clips: Record<ClipId, Clip> | null }, a: Activity): { pose: PoseData; expression: string } | null {
  if (!s.rig || !s.clips) return null;
  const clip = clipOf(a);
  if (clip) {
    const sample = s.rig.sampleClip(s.clips[clip], 0);
    return { pose: clone(sample.pose) as PoseData, expression: sample.expression ?? 'calm' };
  }
  if (a.kind === 'pose') return { pose: clone(s.rig.resolvePose(a.pose)) as PoseData, expression: a.expression };
  return { pose: clone(s.rig.resolvePose('stand')) as PoseData, expression: 'calm' };
}
