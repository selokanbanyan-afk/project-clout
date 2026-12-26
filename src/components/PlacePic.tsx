// ─────────────────────────────────────────────────────────────
// PLACE PICTURE (v0.9): a small picture of a place from the scene
// engine, for cards (post places, jobs, hangouts). The files are in
// public/places/, made by scripts/scene/gen_place_pics.cjs.
// ─────────────────────────────────────────────────────────────

import { picture } from '../utils/picturePack';
import './PlacePic.css';

export function PlacePic({ scene, night = false, className = '' }: { /** The engine's place id (data/sceneMap.ts). */ scene: string; /** Shown darker (a spot that stands in for its night self). */ night?: boolean; className?: string }) {
  return <img className={`place-pic ${night ? 'place-pic--night' : ''} ${className}`} src={picture(`${import.meta.env.BASE_URL}places/${scene}.webp`)} alt="" draggable={false} />;
}
