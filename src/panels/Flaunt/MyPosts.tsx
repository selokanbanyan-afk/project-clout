// MY POSTS (SD 2.6): the player's profile, a grid of their posts
// with likes, the best one pinned. Opening a post shows its likes,
// views, comments and what it earned. My posts keeps every post.

import { useGameState } from '../../app/useGameState';
import { PINNED_POSTS } from '../../config/flauntConfig';
import { Avatar } from '../../components/Avatar';
import { Chip, Stat } from '../../components/Bits';
import { getArchetype, getFollowers, getTier } from '../../game/selectors';
import { formatCompact } from '../../utils/format';
import { REACH_LABEL } from './flauntHelpers';

export function MyPosts({ onOpenPost }: { onOpenPost: (id: string) => void }) {
  const state = useGameState();
  const { player } = state;
  const posts = state.flaunt.feed.filter((p) => p.author === 'player' && p.kind !== 'headline').reverse();
  // The best posts pinned (SD 2.6): the top three by likes.
  const pinned = new Set([...posts].sort((a, b) => b.likes - a.likes).slice(0, PINNED_POSTS).map((p) => p.id));

  return (
    <div className="flaunt__detail">
      <div className="flaunt__profile-head">
        <Avatar avatar={player.avatar} size={56} />
        <div className="stack" style={{ gap: 2 }}>
          <strong>{player.handle}</strong>
          <span className="small">
            <Chip>{getTier(player)}</Chip> {player.niche} · {getArchetype(player)}
          </span>
          <span className="row" style={{ gap: 'var(--space-3)' }}>
            <Stat icon="followers" value={formatCompact(getFollowers(player))} label="Followers" tone="muted" />
            <Stat icon="flaunt" value={posts.length} label="Posts" tone="muted" />
          </span>
        </div>
      </div>

      <div className="flaunt__grid">
        {posts.map((p) => (
          <button key={p.id} type="button" className="flaunt__tile" onClick={() => onOpenPost(p.id)}>
            {pinned.has(p.id) && <span className="flaunt__pin">Pinned</span>}
            {(p.kind === 'video' || p.kind === 'stream') && <span className="flaunt__play">▶</span>}
            <Stat icon="heart" value={formatCompact(p.likes)} label="Likes" />
            {REACH_LABEL[p.reach] && <span className="flaunt__reach">{REACH_LABEL[p.reach]}</span>}
          </button>
        ))}
      </div>
      {posts.length === 0 && <p className="small muted">No posts yet.</p>}
    </div>
  );
}
