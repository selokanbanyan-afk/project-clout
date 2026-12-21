// ─────────────────────────────────────────────────────────────
// PET PICTURE (v0.8, M13-2): a pet as the rig draws it (preview 12's
// CTRig.renderPet), facing front, sitting idle. Drawn once per look and
// kept as an image. Pixel art at whole-number scales (CSS).
// v0.8 (shops package, save v16): in a chosen skin, shiny (with its
// aura) and accessories; without them, the species' first skin.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { CT } from './characterAssets';

const cache = new Map<string, string>();

type PetLook = { species: string; coat?: string; shiny?: string; accessories?: { id: string; color?: string }[] };

function petUrl(look: PetLook): string {
  const key = JSON.stringify(look);
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const rig = CT as any;
  const pet = rig.pets?.[look.species];
  if (!pet) return '';
  const coat = look.coat && look.coat in pet.coats ? look.coat : Object.keys(pet.coats)[0];
  const r = rig.renderPet({ species: look.species, coat, ...(look.shiny ? { shiny: look.shiny } : {}), accessories: look.accessories ?? [] }, { view: 'front', anim: 'idle', t: 0, mood: 'calm', aura: !!look.shiny });
  const canvas = Object.assign(document.createElement('canvas'), { width: r.width, height: r.height });
  canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(r.data), r.width, r.height), 0, 0);
  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
}

export function PetPic({ species, coat, shiny, accessories, className = '' }: PetLook & { className?: string }) {
  const look: PetLook = { species, coat, shiny, accessories };
  const key = JSON.stringify(look);
  const [url, setUrl] = useState(() => cache.get(key));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setUrl(petUrl(look)); }, [key]);
  return url ? <img className={`pet-pic ${className}`} src={url} alt="" /> : null;
}
