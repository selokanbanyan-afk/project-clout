// ─────────────────────────────────────────────────────────────
// PET PICTURE (v0.8, M13-2): a pet as the rig draws it (preview 12's
// CTRig.renderPet), facing front, sitting idle. Drawn once per pet and
// kept as an image. Pixel art at whole-number scales (CSS).
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { CT } from './characterAssets';

const cache = new Map<string, string>();

function petUrl(species: string): string {
  const hit = cache.get(species);
  if (hit !== undefined) return hit;
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const rig = CT as any;
  const pet = rig.pets?.[species];
  if (!pet) return '';
  const r = rig.renderPet({ species, coat: Object.keys(pet.coats)[0], accessories: [] }, { view: 'front', anim: 'idle', t: 0, mood: 'calm' });
  const canvas = Object.assign(document.createElement('canvas'), { width: r.width, height: r.height });
  canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(r.data), r.width, r.height), 0, 0);
  const url = canvas.toDataURL('image/png');
  cache.set(species, url);
  return url;
}

export function PetPic({ species, className = '' }: { species: string; className?: string }) {
  const [url, setUrl] = useState(() => cache.get(species));
  useEffect(() => { if (!url) setUrl(petUrl(species)); }, [species, url]);
  return url ? <img className={`pet-pic ${className}`} src={url} alt="" /> : null;
}
