// ─────────────────────────────────────────────────────────────
// THE CREATOR'S CAMERA (v0.9, ADR-105): the big picture of the character.
// It moves to what is being chosen (face, hair, top, bottom, shoes) and
// back out to the whole body, and it always fits: nothing of the part in
// focus is ever cut off, on any screen.
//
// FOCUS: which rows (and how wide a part) of the full view to show; the
// full view is 112 × 170, the feet at row 166. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import { useLayoutEffect, useRef, useState } from 'react';
import { CharacterView } from '../../character/CharacterView';
import type { CharacterLook, WornPiece } from '../../data/character';
import { tx } from '../../text/language';

export type Focus = 'full' | 'face' | 'hair' | 'Tops' | 'Bottoms' | 'Shoes';
const FULL = { w: 112, h: 170 };
const FOCUS: Record<Focus, { from: number; to: number; wide: number }> = {
  full: { from: 0, to: 168, wide: 84 },
  face: { from: 9, to: 54, wide: 44 },
  hair: { from: 0, to: 81, wide: 62 },
  Tops: { from: 34, to: 104, wide: 76 },
  Bottoms: { from: 78, to: 168, wide: 70 },
  Shoes: { from: 138, to: 170, wide: 56 },
};

export function CreatorFigure({ look, wardrobe, expression, focus }: { look: CharacterLook; wardrobe: WornPiece[]; expression: string; focus: Focus }) {
  const set = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = set.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const f = FOCUS[focus], rows = f.to - f.from;
  // The largest size at which the part fits, in steps of whole screen pixels so the pixel art stays even (small ones just fit).
  const dots = window.devicePixelRatio || 1;
  const fits = Math.min((size.h - 6) / rows, size.w / f.wide);
  const zoom = fits < 1.5 ? fits : Math.floor(fits * dots) / dots;
  const top = Math.round((size.h - rows * zoom) / 2 - f.from * zoom);
  return (
    <div ref={set} className={`creator__set creator__set--${focus === 'full' ? 'full' : 'near'}`}>
      {size.h > 0 && (
        <div className="creator__cam" style={{ width: FULL.w * zoom, height: FULL.h * zoom, transform: `translate(${Math.round((size.w - FULL.w * zoom) / 2)}px, ${top}px)` }} data-focus={focus}>
          <CharacterView look={look} wardrobe={wardrobe} activity={{ kind: 'pose', pose: 'stand', expression }} className="creator__figure" label={tx('Your character', 'Karaktermu')} />
        </div>
      )}
    </div>
  );
}
