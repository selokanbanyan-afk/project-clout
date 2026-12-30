// ─────────────────────────────────────────────────────────────
// LIKES ON THE PHONE (v0.9, ADR-103, ADR-105): after a post today, the
// phone (or camera) at the bottom left of the Studio shows its likes
// coming in: hearts stream out of the screen, like in a live video,
// more of them when likes arrive, and a green arrow for every new follower.
//
// The number is the post's own (game/likes.ts), the very one Flaunt shows
// on the same post: your newest one, so the two screens always agree.
// Reduced motion or Off: just the number (PhoneLikes.css).
// It never takes a tap: Equipment and the floor stay under it.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { PHONE_LIKES } from '../config/uiConfig';
import type { GameState } from '../game/types';
import { tx } from '../text/language';
import { formatCompact } from '../utils/format';
import './PhoneLikes.css';

/** One heart on its way up (its path is rolled once), or a new follower. */
type Pop = { id: number; fan?: number; style?: CSSProperties };

/** Every heart its own: where it leaves, how far it drifts, how it sways, its size, colour and speed. */
function heartPath(order: number): CSSProperties {
  const r = (from: number, to: number) => from + Math.random() * (to - from);
  return {
    '--from': `${r(-9, 9).toFixed(0)}px`, '--x': `${r(-16, 40).toFixed(0)}px`, '--sway': `${(r(5, 12) * (Math.random() < 0.5 ? -1 : 1)).toFixed(0)}px`,
    '--rise': r(0.75, 1.15).toFixed(2), '--size': [0.8, 1, 1, 1.35][Math.floor(r(0, 4))], '--hue': `${[0, 0, -25, 28, 60, 170][Math.floor(r(0, 6))]}deg`,
    '--time': `${r(2.1, 3.3).toFixed(2)}s`, '--wait': `${(order * r(0.09, 0.17)).toFixed(2)}s`,
  } as CSSProperties;
}

export function PhoneLikes({ state }: { state: GameState }) {
  const { day } = state.player;
  const posts = state.flaunt.feed.filter((p) => p.author === 'player' && p.day === day && p.kind !== 'work' && p.kind !== 'headline');
  const newest = posts.at(-1);
  const likes = newest?.likes ?? 0;
  // Followers from all of today's posts: an earlier one still brings some.
  const fans = posts.reduce((sum, p) => sum + (p.likeFans ?? 0), 0);
  const [pops, setPops] = useState<Pop[]>([]);
  const next = useRef(0);
  const seen = useRef({ id: newest?.id, likes, fans, day });
  const idle = state.flow.phase === 'idle';

  const add = (hearts: number, fan = 0) => setPops((list) => [
    ...list, ...Array.from({ length: hearts }, (_, i): Pop => ({ id: next.current++, style: heartPath(i) })), ...(fan ? [{ id: next.current++, fan }] : []),
  ].slice(-PHONE_LIKES.most));

  useEffect(() => {
    const was = seen.current;
    seen.current = { id: newest?.id, likes, fans, day };
    if (!idle || was.day !== day) return;
    if (was.id === newest?.id && likes > was.likes) add(Math.min(PHONE_LIKES.burst, likes - was.likes));
    if (fans > was.fans) add(PHONE_LIKES.fanBurst, fans - was.fans);
  }, [newest?.id, likes, fans, day, idle]);

  // Between two steps the stream goes on, one heart at a time.
  useEffect(() => {
    if (!newest || !idle) return;
    const timer = window.setInterval(() => { if (document.visibilityState !== 'hidden') add(1); }, PHONE_LIKES.restMs);
    return () => window.clearInterval(timer);
  }, [newest?.id, idle]);

  if (!likes) return null;
  return (
    <div className="phone-likes" aria-label={tx(`${formatCompact(likes)} likes on your newest post`, `${formatCompact(likes)} likes di post terbarumu`)} role="img">
      {pops.map((p) => (
        <span key={p.id} className={`phone-likes__pop ${p.fan ? 'phone-likes__pop--fan' : ''}`} style={p.style} onAnimationEnd={(e) => { if (e.target === e.currentTarget) setPops((list) => list.filter((q) => q.id !== p.id)); }}>
          {p.fan ? <b>▲ +{formatCompact(p.fan)}</b> : <i><Icon name="heart" size={16} /></i>}
        </span>
      ))}
      <span key={likes} className="phone-likes__count"><Icon name="heart" size={16} />{formatCompact(likes)}</span>
    </div>
  );
}
