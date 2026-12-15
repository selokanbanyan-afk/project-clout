// A single post: the image, all its comments, its likes and views,
// and, for the player's own posts, what it earned (SD 2.6, My posts).

import { useGameState } from '../../app/useGameState';
import { Chip, Open, Stat } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { actionName } from '../../data/actions';
import { toggleLike } from '../../game/flaunt';
import { heatArrows } from '../../game/selectors';
import { formatChange, formatCompact, formatMoneyChange } from '../../utils/format';
import { REACH_LABEL, authorOf } from './flauntHelpers';

export function PostDetail({ postId, onBack }: { postId: string; onBack: () => void }) {
  const state = useGameState();
  const post = state.flaunt.feed.find((p) => p.id === postId);
  if (!post) return null;
  const author = authorOf(state, post);
  const liked = state.flaunt.liked.includes(post.id);

  return (
    <div className="flaunt__detail">
      <button type="button" className="text-button" onClick={onBack}>← Back</button>
      <p>
        <strong>{author.name}</strong> {author.tier && <Chip>{author.tier}</Chip>} <span className="small muted">Day {post.day} · {post.slot}</span>
      </p>
      <div className="post__image is-static">
        {post.pose && <span className="small muted">{post.pose}</span>}
      </div>
      <p>{post.caption} {post.trendTag && <span className="post__tag">{post.trendTag}</span>}</p>
      <div className="post__stats">
        <Stat icon="heart" value={formatCompact(post.likes)} label="Likes" />
        {post.views && <Stat icon="views" value={formatCompact(post.views)} label="Views" />}
        {REACH_LABEL[post.reach] && <Chip tone="dark">{REACH_LABEL[post.reach]}</Chip>}
        {post.likesFinal && post.likes < post.likesFinal && <span className="small muted">▲ climbing</span>}
      </div>

      {author.isPlayer && post.earned && (
        <div className="row" style={{ gap: 'var(--space-3)', flexWrap: 'wrap' }} title={post.actionId ? `${actionName(post.actionId)}${post.tone ? ` · ${post.tone} caption` : ''}` : undefined}>
          <span className="section-title">Earned</span>
          <Stat icon="fan" value={formatChange(post.earned.fans)} label="Fans" tone="good" />
          <Stat icon="hater" value={formatChange(post.earned.haters)} label="Haters" tone="bad" />
          {post.earned.money ? <Stat icon="money" value={formatMoneyChange(post.earned.money)} label="Money" /> : null}
          {post.heat?.map((h, i) => <Stat key={i} icon="heat" value={`${heatArrows(h.points)} ${h.trouble}`} label={`Heat: ${h.label}`} tone="bad" />)}
        </div>
      )}

      {author.isPlayer && post.breakdown && (
        <details className="post__why" open>
          <summary className="section-title">Why it did this</summary>
          <p className="small muted">
            {post.mode === 'auto' ? 'Automatic' : `Perfect Shot ${'★'.repeat(post.stars ?? 3)}`}
            {post.location ? ` · ${post.location}` : ''}
            {post.tone ? ` · ${post.tone} caption` : ''}
            {post.reach !== 'ordinary' ? ` · ${REACH_LABEL[post.reach]}` : ''}
          </p>
          <ul className="list small">
            {post.breakdown.map((f, i) => (
              <li key={i}>
                {f.label} <strong>×{f.value.toFixed(2)}</strong>{' '}
                <span className="muted">{f.acts === 'discovery' ? 'new audience' : f.acts === 'followers' ? 'new followers' : 'whole post'}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {!author.isPlayer && post.kind !== 'trend' && (
        <div>
          <button type="button" className={`post__btn ${liked ? 'is-liked' : ''}`} onClick={() => toggleLike(post.id)} aria-pressed={liked}>
            <Icon name="heart" size={16} filled={liked} /> {liked ? 'Liked' : 'Like'}
          </button>
        </div>
      )}

      <Stat icon="comment" value={formatCompact(post.commentCount ?? post.comments.length)} label="Comments" />
      {post.comments.length > 0 && (
        <ul className="list">
          {post.comments.map((c, i) => (
            <li key={i} className="small">
              <strong>{c.author}</strong> {c.text}
            </li>
          ))}
        </ul>
      )}
      {!author.isPlayer && <Open>Commenting on others' posts (SD 11.4).</Open>}
    </div>
  );
}
