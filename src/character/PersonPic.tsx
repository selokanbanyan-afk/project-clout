// ─────────────────────────────────────────────────────────────
// PERSON PICTURES (M11 S2): stills of the named people, drawn once
// by the Neon rig (M12-1) and kept as images.
//   PersonPic   a face still, centred on the nose (HEAD_VIEW),
//               40 px (1×) or 80 px (2×): profile pictures
//   PersonShot  the whole character in a pose on a soft background:
//               the picture on their posts
//   PersonFigure the whole character standing (Team: staff in the
//               detail view and ui-lab/team.html)
// Besides the network's people, it draws the story cast and the staff
// roster (data/staffRoster.ts) by their ids.
// Pixel art is shown at whole-number scales only.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { STORY_CAST, findPerson, personCharacter } from '../data/people';
import { STAFF_ROSTER } from '../data/staffRoster';
import { TIER_STAR_LIST } from '../data/tierStars';
import { findClothing, wearKey } from '../data/clothing';
import { kitWardrobe, rigCharacter, type CharacterLook } from '../data/character';
import { CharacterView } from './CharacterView';
import { FULL_VIEW, HEAD_VIEW, TALK_VIEW, paint, ready, renderCharacter } from './characterAssets';

const cache = new Map<string, string>();

/** Someone drawn from a look and a wear list: the story's cast (Royale) and the staff roster. */
const DRAWN: { id: string; name: string; look: CharacterLook; wear: string[] }[] = [...STORY_CAST, ...STAFF_ROSTER, ...TIER_STAR_LIST];

/** A drawn person's kit pieces worn as a wardrobe. */
export function storyCharacter(id: string) {
  const story = DRAWN.find((p) => p.id === id);
  if (!story) return null;
  const worn: Record<string, string> = {};
  for (const itemId of story.wear) { const item = findClothing(itemId); if (item) worn[wearKey(item)] = itemId; }
  return { ...rigCharacter(story.look, kitWardrobe(worn)), dressed: true };
}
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
    const character = person ? personCharacter(person) : storyCharacter(id);
    if (!character) return '';
    const canvas = document.createElement('canvas');
    paint(canvas, renderCharacter(character, pose, expression, view));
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
  const name = findPerson(id)?.account.handle ?? STORY_CAST.find((p) => p.id === id)?.handle ?? DRAWN.find((p) => p.id === id)?.name ?? '';
  return url ? <img className={`pic ${large ? 'pic--lg' : ''} ${className}`} src={url} alt={name} width={large ? 80 : 40} height={large ? 80 : 40} /> : <span className={`pic ${large ? 'pic--lg' : ''} ${className}`} aria-label={name} />;
}

/**
 * M13: a person's face still with a chosen expression (Brian in the tutorial's pop-ups),
 * the same 36 px still as the profile picture, shown at a whole-number scale (decision 10).
 */
export function PersonFace({ id, expression = 'smile', scale = 2, className = '' }: { id: string; expression?: string; scale?: number; className?: string }) {
  const url = useStill(id, 'stand', expression, TALK_VIEW);
  const size = TALK_VIEW[2] * scale;
  return url ? <img className={`pic pic--face ${className}`} src={url} alt="" width={size} height={size} style={{ imageRendering: 'pixelated' }} /> : <span className={`pic pic--face ${className}`} style={{ width: size, height: size }} />;
}

/** A person standing, whole (FULL_VIEW, 112 × 170), at a whole-number scale. */
export function PersonFigure({ id, scale = 1, expression = 'happy', className = '' }: { id: string; scale?: number; expression?: string; className?: string }) {
  const url = useStill(id, 'stand', expression, FULL_VIEW);
  const [, , w, h] = FULL_VIEW;
  const style = { width: w * scale, height: h * scale, imageRendering: 'pixelated' as const };
  return url ? <img className={`pic--figure ${className}`} src={url} alt="" width={w * scale} height={h * scale} style={style} /> : <span className={`pic--figure ${className}`} style={{ ...style, display: 'inline-block' }} />;
}

/** Poses that suit each kind of post. */
const SHOT_POSES: Record<string, string[]> = {
  photo: ['hips', 'model_stand', 'over_shoulder', 'peace', 'hair_flip', 'runway', 'lean', 'heart_hands'],
  video: ['wave', 'point', 'vlog', 'show_product', 'clap', 'shrug', 'jump', 'finger_guns'],
  stream: ['hold', 'phone', 'think', 'arms_crossed', 'fist_pump', 'peace'],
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

