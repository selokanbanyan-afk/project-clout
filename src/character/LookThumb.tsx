// ─────────────────────────────────────────────────────────────
// LOOK THUMBNAILS (v0.9): a still of a character in a pose and face,
// for picture buttons (poses and faces in the composer, face parts in
// the creator and Style, saved outfits). Each picture is drawn once,
// a few per frame so a tray of them never stalls, and kept in memory.
// Pixel art: `scale` is a whole number of screen pixels per art pixel.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { FULL_VIEW, paint, renderCharacter, type RigCharacter } from './characterAssets';

export type View = [number, number, number, number];
/** Head to knees (96 × 132): enough of a pose to read it, at 1×. */
export const POSE_VIEW: View = [16, 24, 96, 132];
/** The face alone (36 × 34). */
export const FACE_VIEW: View = [46, 36, 36, 34];
/** Eyes and brows (30 × 18) and nose to chin (30 × 22): the creator's face parts. */
export const EYES_VIEW: View = [49, 41, 30, 18];
export const MOUTH_VIEW: View = [49, 48, 30, 22];
export { FULL_VIEW };

const KEEP = 500;
const pics = new Map<string, string>();
const line: { key: string; run: () => void }[] = [];
let busy = false;

/** Draws what is waiting, up to about 8 ms per frame. */
function work(): void {
  const end = performance.now() + 8;
  do line.shift()?.run(); while (line.length && performance.now() < end);
  busy = line.length > 0;
  if (busy) requestAnimationFrame(work);
}

export function LookThumb({ character, pose = 'stand', expression = 'calm', view = POSE_VIEW, scale = 1, className = '' }: { character: RigCharacter; pose?: string; expression?: string; view?: View; scale?: number; className?: string }) {
  const key = JSON.stringify([character, pose, expression, view]);
  const [made, setMade] = useState<{ key: string; url: string } | null>(null);
  const url = pics.get(key) ?? (made?.key === key ? made.url : undefined);
  useEffect(() => {
    if (pics.has(key)) { setMade({ key, url: pics.get(key)! }); return; }
    const task = { key, run: () => {
      if (!pics.has(key)) {
        const canvas = document.createElement('canvas');
        paint(canvas, renderCharacter(character, pose, expression, view));
        if (pics.size >= KEEP) pics.delete(pics.keys().next().value!);
        pics.set(key, canvas.toDataURL('image/png'));
      }
      setMade({ key, url: pics.get(key)! });
    } };
    line.push(task);
    if (!busy) { busy = true; requestAnimationFrame(work); }
    return () => { const i = line.indexOf(task); if (i >= 0) line.splice(i, 1); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const size = { width: view[2] * scale, height: view[3] * scale };
  return url
    ? <img className={`look-thumb ${className}`} src={url} alt="" draggable={false} {...size} />
    : <span className={`look-thumb ${className}`} style={{ ...size, display: 'inline-block' }} />;
}
