// ─────────────────────────────────────────────────────────────
// LIKES ON THE PHONE (v0.9, ADR-103, ADR-105): after a post today, the
// phone (or camera) at the bottom left of the Studio shows its likes
// coming in: a heart and a "+12" for each step, a "+1" for every new
// follower they bring, then a heart now and then until the day ends.
//
// The number is the post's own (game/likes.ts), the very one Flaunt shows
// on the same post: your newest one, so the two screens always agree.
// Reduced motion or Off: just the number (PhoneLikes.css).
// It never takes a tap: Equipment and the floor stay under it.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { PHONE_LIKES } from '../config/uiConfig';
import type { GameState } from '../game/types';
import { tx } from '../text/language';
import { formatCompact } from '../utils/format';
import './PhoneLikes.css';

type Pop = { id: number; n: number; x: number; fan?: boolean };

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

  const pop = (n: number, fan = false) => setPops((list) => [...list.slice(-PHONE_LIKES.most), { id: next.current++, n, fan, x: fan ? 14 : Math.round((Math.random() - 0.5) * 36) }]);

  useEffect(() => {
    const was = seen.current;
    seen.current = { id: newest?.id, likes, fans, day };
    if (!idle || was.day !== day) return;
    if (was.id === newest?.id && likes > was.likes) pop(likes - was.likes);
    if (fans > was.fans) pop(fans - was.fans, true);
  }, [newest?.id, likes, fans, day, idle]);

  // Nothing new for a while: a lone heart.
  useEffect(() => {
    if (!newest || !idle) return;
    const timer = window.setInterval(() => { if (document.visibilityState !== 'hidden') pop(0); }, PHONE_LIKES.restMs);
    return () => window.clearInterval(timer);
  }, [newest?.id, likes, idle]);

  if (!likes) return null;
  return (
    <div className="phone-likes" aria-label={tx(`${formatCompact(likes)} likes on your newest post`, `${formatCompact(likes)} likes di post terbarumu`)} role="img">
      {pops.map((p) => (
        <span key={p.id} className={`phone-likes__pop ${p.fan ? 'phone-likes__pop--fan' : ''}`} style={{ ['--x' as string]: `${p.x}px` }} onAnimationEnd={() => setPops((list) => list.filter((q) => q.id !== p.id))}>
          <Icon name={p.fan ? 'followers' : 'heart'} size={p.n ? 24 : 16} />{p.n > 0 && <b>+{formatCompact(p.n)}</b>}
        </span>
      ))}
      <span key={likes} className="phone-likes__count"><Icon name="heart" size={16} />{formatCompact(likes)}</span>
    </div>
  );
}
