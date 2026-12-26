// LEAVE ONE COOKING? (v0.9, ADR-090): today's posts at bedtime. Tap one and it runs overnight;
// what it did is the first card in the morning. The vibe says how wild it can go. Skipping it is fine.

import { useGameState } from '../../app/useGameState';
import { Icon } from '../../components/Icon';
import { OVERNIGHT_RISK } from '../../data/overnight';
import { cookingPost, leaveCooking, overnightPosts, vibeOf } from '../../game/overnight';
import { PostPicture, hasPicture } from '../../world/PostPicture';
import { tx } from '../../text/language';

export function Overnight() {
  const state = useGameState();
  const posts = overnightPosts(state);
  const on = cookingPost(state);
  if (!posts.length) return null;
  return (
    <section className="tomorrow" aria-label={tx('Leave a post running overnight', 'Biarkan satu post jalan semalaman')}>
      <strong className="tomorrow__cap">{tx('Leave one post running overnight? It can gain or lose fans.', 'Biarkan satu post jalan semalaman? Fans bisa nambah, bisa juga berkurang.')}</strong>
      <div className="cook" role="group">
        {posts.map((p) => {
          const risk = OVERNIGHT_RISK[vibeOf(p)];
          return (
            <button key={p.id} type="button" className="cook__post" aria-pressed={on === p.id} onClick={() => leaveCooking(p.id)} title={p.caption}>
              <span className="cook__pic">{hasPicture(p) ? <PostPicture post={p} /> : <Icon name="camera" size={32} />}</span>
              <span className="cook__risk"><Icon name={risk.icon} size={16} />{risk.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
