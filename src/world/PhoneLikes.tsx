// ─────────────────────────────────────────────────────────────
// LIKES ON THE PHONE (v0.9, ADR-103): after a post today, the phone (or
// camera) at the bottom left of the Studio keeps getting likes: the count
// climbs to what today's posts really have, with a heart and a "+12" for
// each step, then a heart now and then until the day ends.
//
// Looks only: the likes are the feed's own (game/commands climbLikes adds
// more after every slot). Reduced motion or Off: just the number.
// It never takes a tap: Equipment and the floor stay under it.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { PHONE_LIKES } from '../config/uiConfig';
import type { GameState } from '../game/types';
import { tx } from '../text/language';
import { formatCompact } from '../utils/format';
import './PhoneLikes.css';

/** What the number had reached, kept while other screens are open so it never counts the same likes twice. */
let last = { day: 0, first: '', shown: 0 };

type Pop = { id: number; n: number; x: number };

export function PhoneLikes({ state }: { state: GameState }) {
  const { day } = state.player;
  const posts = state.flaunt.feed.filter((p) => p.author === 'player' && p.day === day && p.actionId && p.kind !== 'work');
  const likes = posts.reduce((sum, p) => sum + p.likes, 0);
  const first = posts.at(-1)?.id ?? '';
  const idle = state.flow.phase === 'idle';
  if (last.day !== day || last.first !== first) last = { day, first, shown: 0 };
  const [shown, setShown] = useState(last.shown);
  const [pops, setPops] = useState<Pop[]>([]);
  const next = useRef(0);

  useEffect(() => {
    if (!likes || !idle) return;
    const pop = (n: number) => setPops((list) => [...list.slice(-PHONE_LIKES.most), { id: next.current++, n, x: Math.round((Math.random() - 0.5) * 36) }]);
    const mode = document.documentElement.dataset.motion;
    if (mode === 'off' || mode === 'reduced') { last.shown = likes; setShown(likes); return; }
    let timer = 0;
    const step = () => {
      const left = likes - last.shown;
      if (document.visibilityState !== 'hidden') {
        if (left > 0) {
          const n = Math.max(1, Math.min(left, Math.round((left * PHONE_LIKES.share + likes / PHONE_LIKES.steps) * (0.5 + Math.random()))));
          last.shown += n;
          setShown(last.shown);
          pop(n);
        } else pop(0);
      }
      timer = window.setTimeout(step, left > 0 ? PHONE_LIKES.stepMs * (0.6 + Math.random() * 0.8) : PHONE_LIKES.restMs * (0.6 + Math.random() * 0.8));
    };
    timer = window.setTimeout(step, PHONE_LIKES.stepMs);
    return () => window.clearTimeout(timer);
  }, [likes, idle]);

  if (!likes || !shown) return null;
  return (
    <div className="phone-likes" aria-label={tx(`${formatCompact(likes)} likes on today's posts`, `${formatCompact(likes)} like di post hari ini`)} role="img">
      {pops.map((p) => (
        <span key={p.id} className="phone-likes__pop" style={{ ['--x' as string]: `${p.x}px` }} onAnimationEnd={() => setPops((list) => list.filter((q) => q.id !== p.id))}>
          <Icon name="heart" size={p.n ? 24 : 16} />{p.n > 0 && <b>+{formatCompact(p.n)}</b>}
        </span>
      ))}
      <span key={shown} className="phone-likes__count"><Icon name="heart" size={16} />{formatCompact(shown)}</span>
    </div>
  );
}
