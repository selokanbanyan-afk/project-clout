// ─────────────────────────────────────────────────────────────
// PERSON PICTURES (M11 S2): stills of the named people, drawn once
// by the Neon rig (M12-1) and kept as images.
//   PersonPic   a face still, centred on the nose (HEAD_VIEW),
//               40 px (1×) or 80 px (2×): profile pictures
//   PersonShot  the whole character in a pose on a soft background:
//               the picture on their posts
// Pixel art is shown at whole-number scales only.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { findPerson, personCharacter } from '../data/people';
import { findClothing, wearKey } from '../data/clothing';
import { kitWardrobe, type CharacterLook } from '../data/character';
import { CharacterView } from './CharacterView';
import { FULL_VIEW, HEAD_VIEW, paint, ready, renderCharacter } from './characterAssets';

const cache = new Map<string, string>();
const waiting = new Map<string, Promise<string>>();

/** A still of a person as a data URL (cached by person, pose, face and view). */
function still(id: string, pose: string, expression: string, view: [number, number, number, number], bg?: string): Promise<string> {
  const key = `${id}|${pose}|${expression}|${view.join(',')}|${bg ?? ''}`;
  const hit = cache.get(key);
  if (hit) return Promise.resolve(hit);
  const pending = waiting.get(key);
  if (pending) return pending;
  const job = ready().then(() => {
    const person = findPerson(id);
    if (!person) return '';
    const canvas = document.createElement('canvas');
    paint(canvas, renderCharacter(personCharacter(person), pose, expression, view));
    let out = canvas;
    if (bg) {
      // A soft backdrop behind the character, for post pictures.
      const framed = document.createElement('canvas');
      framed.width = canvas.width; framed.height = canvas.height;
      const ctx = framed.getContext('2d')!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, framed.width, framed.height);
      ctx.drawImage(canvas, 0, 0);
      out = framed;
    }
    const url = out.toDataURL('image/png');
    cache.set(key, url);
    waiting.delete(key);
    return url;
  });
  waiting.set(key, job);
  return job;
}

function useStill(id: string, pose: string, expression: string, view: [number, number, number, number], bg?: string): string | undefined {
  const key = `${id}|${pose}|${expression}|${view.join(',')}|${bg ?? ''}`;
  const [url, setUrl] = useState(cache.get(key));
  useEffect(() => {
    let alive = true;
    still(id, pose, expression, view, bg).then((u) => alive && setUrl(u)).catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return url;
}

/** A person's profile picture: their face, at 40 px (1×) or 80 px (2×). */
export function PersonPic({ id, large = false, className = '' }: { id: string; large?: boolean; className?: string }) {
  const url = useStill(id, 'stand', 'happy', HEAD_VIEW);
  const name = findPerson(id)?.account.handle ?? '';
  return url ? <img className={`pic ${large ? 'pic--lg' : ''} ${className}`} src={url} alt={name} width={large ? 80 : 40} height={large ? 80 : 40} /> : <span className={`pic ${large ? 'pic--lg' : ''} ${className}`} aria-label={name} />;
}

/** Poses that suit each kind of post. */
const SHOT_POSES: Record<string, string[]> = {
  photo: ['hips', 'model_stand', 'over_shoulder', 'peace', 'hair_flip', 'runway', 'lean', 'heart_hands'],
  video: ['wave', 'point', 'vlog', 'show_product', 'clap', 'shrug', 'jump', 'finger_guns'],
  stream: ['sit_phone', 'phone', 'think', 'arms_crossed', 'fist_pump', 'sit_relaxed'],
};

function hash(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** The picture on a creator's post: them, in a pose that suits the post, on a soft background (4:3 by CSS). */
export function PersonShot({ id, postId, kind, className = '' }: { id: string; postId: string; kind: string; className?: string }) {
  const h = hash(postId);
  const poses = SHOT_POSES[kind] ?? SHOT_POSES.photo;
  const url = useStill(id, poses[h % poses.length], ['happy', 'smug', 'delighted', 'calm'][h % 4], FULL_VIEW);
  // The soft background is drawn by the stylesheet from theme tokens (shot--bg0 … bg3).
  return <span className={`shot shot--bg${h % 4} ${className}`}>{url && <img src={url} alt="" />}</span>;
}

/** The picture on the player's own post: their character in the post's pose and face (M10 expansion), in the outfit they wore. */
export function PlayerShot({ look, outfitIds, fallback, pose, expression, postId }: { look: CharacterLook; outfitIds?: string[]; fallback: Partial<Record<string, string>>; pose?: string; expression?: string; postId: string }) {
  // Older posts didn't record the outfit: show what the player wears now.
  const equipped: Partial<Record<string, string>> = outfitIds?.length ? {} : { ...fallback };
  for (const id of outfitIds ?? []) {
    const item = findClothing(id);
    if (item) equipped[wearKey(item)] = id;
  }
  return (
    <span className={`shot shot--bg${hash(postId) % 4}`}>
      <CharacterView look={look} wardrobe={kitWardrobe(equipped)} activity={{ kind: 'still', pose: pose ?? 'stand', expression: expression ?? 'happy' }} label="" />
    </span>
  );
}

