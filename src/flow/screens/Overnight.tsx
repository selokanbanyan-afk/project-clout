// LEAVE ONE COOKING? (v0.9, ADR-090): today's posts at bedtime. Tap one and it runs overnight;
// what it did is the first card in the morning. How wild it goes follows the vibe, which is not said here (ADR-105). Skipping it is fine.

import { useGameState } from '../../app/useGameState';
import { Icon } from '../../components/Icon';
import { cookingPost, leaveCooking, overnightPosts } from '../../game/overnight';
import { PostPicture, hasPicture } from '../../world/PostPicture';
import { tx } from '../../text/language';

export function Overnight() {
  const state = useGameState();
  const posts = overnightPosts(state);
  const on = cookingPost(state);
  if (!posts.length) return null;
  return (
    <section className="tomorrow" aria-label={tx('Leave a post running overnight', 'Biarkan satu post berjalan semalaman')}>
      <strong className="tomorrow__cap">{tx('Leave one post running overnight?', 'Biarkan satu post berjalan semalaman?')}</strong>
      <div className="cook" role="group">
        {posts.map((p) => (
            <button key={p.id} type="button" className="cook__post" aria-pressed={on === p.id} onClick={() => leaveCooking(p.id)} title={p.caption} aria-label={p.caption}>
              <span className="cook__pic">{hasPicture(p) ? <PostPicture post={p} /> : <Icon name="camera" size={32} />}</span>
            </button>
        ))}
      </div>
    </section>
  );
}
