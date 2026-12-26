// ─────────────────────────────────────────────────────────────
// BURST (v0.9, ADR-096): the small celebration when something good
// happens: hearts for likes, confetti for a goal or a viral post,
// followers for growth. Decoration only: it takes no space, can't be
// clicked, and is gone after a second or two. Full motion only
// (Reduced and Off show nothing; Burst.css).
//
//   <Burst kind="hearts" n={12} delay={600} />   inside a parent with position: relative
// ─────────────────────────────────────────────────────────────

import { useMemo, type CSSProperties } from 'react';
import { Icon } from './Icon';
import './Burst.css';

export type BurstKind = 'hearts' | 'confetti' | 'fans';

export function Burst({ kind, n = 14, delay = 0 }: { kind: BurstKind; n?: number; delay?: number }) {
  // Where each piece goes is picked once per burst (looks only: the game's own dice are not touched).
  const pieces = useMemo(() => Array.from({ length: n }, (_, i) => {
    const r = Math.random;
    return kind === 'confetti'
      ? { x: (r() - 0.5) * 320, y: -60 - r() * 130, turn: (r() - 0.5) * 720, left: 50, wait: r() * 120, tint: i % 4 }
      : { x: (r() - 0.5) * 60, y: -90 - r() * 90, turn: (r() - 0.5) * 40, left: 8 + (84 * (i + r())) / n, wait: r() * 900, tint: 0 };
  }), [kind, n]);
  return (
    <span className={`burst burst--${kind}`} aria-hidden="true">
      {pieces.map((p, i) => (
        <i key={i} data-tint={p.tint} style={{ left: `${p.left}%`, '--x': `${p.x}px`, '--y': `${p.y}px`, '--turn': `${p.turn}deg`, animationDelay: `${delay + p.wait}ms` } as CSSProperties}>
          {kind !== 'confetti' && <Icon name={kind === 'hearts' ? 'heart' : 'fan'} size={16} />}
        </i>
      ))}
    </span>
  );
}
