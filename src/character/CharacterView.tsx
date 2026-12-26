// ─────────────────────────────────────────────────────────────
// CHARACTER VIEW (M10; Neon Editorial rig since M12-1, ADR-038): the
// player's character on a canvas. It draws at 1× (the art's own
// pixels) and the stylesheet scales it by a whole number with crisp
// pixels, so nothing is ever stretched.
//
// What the character is doing (`activity`):
//   idle   standing and breathing, blinking, now and then a glance to
//          the side or a short idle pose (the default)
//   phone  using the phone (while Action is open)
//   pose   a pose and face held, breathing and blinking (the composer)
//   still  one picture, no motion (thumbnails, the profile still)
//
// Any pose blends into the next in 0.22 s (the rig mixes skeletons, so
// there is no jump). About 20 frames a second: a frame costs a few
// milliseconds. The background-motion setting does not stop the
// character (lead, Dec 16); a hidden tab does, as the browser stops frames.
// Walking needs a floor: it comes with the home scenes (M12-2).
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { useEffect, useRef, type CSSProperties } from 'react';
import { rigCharacter, type CharacterLook, type WornPiece } from '../data/character';
import { CT, FULL_VIEW, HEAD_VIEW, crop, paint, toNeon, type NeonSkeleton, type RigCharacter } from './characterAssets';

export type Activity =
  | { kind: 'idle' }
  | { kind: 'phone' }
  | { kind: 'pose'; pose: string; expression: string }
  | { kind: 'still'; pose?: string; expression?: string };

type Props = {
  look: CharacterLook;
  wardrobe: WornPiece[];
  activity?: Activity;
  view?: 'full' | 'head';
  scale?: number;
  className?: string;
  label?: string;
};

const FRAME_MS = 50;
const BLEND = 0.22;
const BLINK_EVERY = 3.9;
/** Idle: each 12-second loop holds one idle pose from 5 s to 7.6 s and glances aside from 9.4 s to 10.6 s. */
const IDLE_POSE_AT: [number, number] = [5, 7.6];
const GLANCE_AT: [number, number] = [9.4, 10.6];
const IDLE_POSES = ['hips', 'relaxed', 'pockets', 'crossed', 'neck'];
const ease = (k: number) => k * k * (3 - 2 * k);

/** What to draw at time t (seconds since the activity began). */
function frameFor(a: Activity, t: number): { pose: string; expression: string; turn?: 'look'; dir?: 1 | -1; blink: boolean } {
  const blink = a.kind !== 'still' && t % BLINK_EVERY > BLINK_EVERY - 0.14;
  if (a.kind === 'phone') return { pose: 'phone', expression: 'calm', blink };
  if (a.kind === 'pose') return { pose: a.pose, expression: a.expression, blink };
  if (a.kind === 'still') return { pose: a.pose ?? 'stand', expression: a.expression ?? 'calm', blink: false };
  // Idle: a 12-second loop; a different idle pose each loop, and a glance between.
  const loop = Math.floor(t / 12), at = t % 12;
  if (at >= IDLE_POSE_AT[0] && at < IDLE_POSE_AT[1]) return { pose: IDLE_POSES[loop % IDLE_POSES.length], expression: 'calm', blink };
  if (at >= GLANCE_AT[0] && at < GLANCE_AT[1]) return { pose: 'stand', expression: 'calm', turn: 'look', dir: loop % 2 ? 1 : -1, blink };
  return { pose: 'stand', expression: 'calm', blink };
}

export function CharacterView({ look, wardrobe, activity = { kind: 'idle' }, view = 'full', scale, className = '', label }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({
    character: null as RigCharacter | null,
    activity,
    started: performance.now(),
    /** The pose on screen and its skeleton, for blending into the next one. */
    pose: '',
    from: null as NeonSkeleton | null,
    last: null as NeonSkeleton | null,
    blendAt: -9,
    lastDraw: 0,
    drawnStill: false,
    wake: () => {},
  });
  const viewBox = view === 'head' ? HEAD_VIEW : FULL_VIEW;
  const charKey = JSON.stringify([look, wardrobe]);

  // The character (re-made when the look or the outfit changes).
  useEffect(() => {
    const s = live.current;
    s.character = rigCharacter(look, wardrobe) as RigCharacter;
    s.drawnStill = false;
    s.lastDraw = 0;
    s.wake();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charKey]);

  // A new activity: the next frames blend into it.
  useEffect(() => {
    const s = live.current;
    if (JSON.stringify(activity) === JSON.stringify(s.activity)) return;
    s.activity = activity;
    s.started = performance.now();
    s.drawnStill = false;
    s.lastDraw = 0;
    s.wake();
  }, [activity]);

  // The frame loop.
  useEffect(() => {
    let raf = 0;
    const draw = (now: number) => {
      const s = live.current;
      const target = canvas.current;
      if (!s.character || !target) return;
      if (s.activity.kind === 'still' && s.drawnStill) return;
      if (now - s.lastDraw < FRAME_MS) return;
      s.lastDraw = now;
      const t = (now - s.started) / 1000;
      const f = frameFor(s.activity, t);
      const n = toNeon(s.character, f.pose, f.expression);
      const style = CT.styles.neon;
      let skeleton: NeonSkeleton | undefined;
      if (s.activity.kind !== 'still') {
        // Blend from the last pose into a new one.
        if (n.pose !== s.pose) { s.from = s.last; s.blendAt = now; s.pose = n.pose; }
        skeleton = CT.solve(style, n.character, n.pose, t);
        const k = (now - s.blendAt) / 1000 / BLEND;
        if (s.from && k < 1) skeleton = CT.mix(s.from, skeleton, ease(Math.max(0, k)));
        s.last = skeleton;
      }
      const img = CT.render(n.character, { style: 'neon', pose: n.pose, expression: n.expression, t: s.activity.kind === 'still' ? 0 : t, blink: f.blink, turn: f.turn, dir: f.dir, skeleton });
      paint(target, crop(img, viewBox));
      if (s.activity.kind === 'still') s.drawnStill = true;
    };
    const tick = (now: number) => {
      draw(now);
      const s = live.current;
      // A still that has been drawn needs no more frames.
      raf = s.activity.kind === 'still' && s.drawnStill ? 0 : requestAnimationFrame(tick);
    };
    live.current.wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    // A new view is a new canvas size (which clears it): a still draws again.
    live.current.drawnStill = false;
    raf = requestAnimationFrame(tick);
    // v0.9 (mobile): iOS can throw a canvas's pixels away while the page is away (another app, the lock screen):
    // a still draws again when the page shows again (a moving character draws again on its next frame anyway).
    const again = () => {
      if (document.visibilityState === 'hidden') return;
      const s = live.current;
      s.drawnStill = false; s.lastDraw = 0; s.wake();
    };
    const el = canvas.current;
    document.addEventListener('visibilitychange', again);
    window.addEventListener('pageshow', again);
    el?.addEventListener('contextrestored', again);
    return () => {
      cancelAnimationFrame(raf); raf = 0; live.current.wake = () => {};
      document.removeEventListener('visibilitychange', again);
      window.removeEventListener('pageshow', again);
      el?.removeEventListener('contextrestored', again);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const [, , w, h] = viewBox;
  const style = scale ? ({ width: `${w * scale}px`, height: `${h * scale}px` } as CSSProperties) : undefined;
  return <canvas ref={canvas} className={`charview charview--${view} ${className}`} width={w} height={h} style={style} role="img" aria-label={label ?? tx('Your character', 'Karaktermu')} data-activity={activity.kind} />;
}
