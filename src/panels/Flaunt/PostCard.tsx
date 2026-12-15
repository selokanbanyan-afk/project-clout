// ─────────────────────────────────────────────────────────────
// POST CARD (SD 2.6 anatomy): author picture, handle and tier
// chip (or Brand chip); day and slot; the 4:3 image (▶ for video);
// caption with its trend tag and #ad / #work; ♥ likes and ▶ views;
// Popular / Viral / Still trending; one or two comments coloured
// handles only (D-11); ONE action: Like (creators), Apply (brand
// offers) or Results (yours). Respond waits (decided Dec 14).
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../../app/useGameState';
import { Avatar } from '../../components/Avatar';
import { Chip, Stat } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import type { FeedPost } from '../../data/feed';
import { findCreator } from '../../data/creators';
import { toggleLike } from '../../game/flaunt';
import { formatCompact } from '../../utils/format';
import { REACH_LABEL, authorOf } from './flauntHelpers';

type PostCardProps = {
  post: FeedPost;
  onOpenPost: (id: string) => void;
  onOpenCreator: (id: string) => void;
  onOpenOffers: () => void;
};

export function PostCard({ post, onOpenPost, onOpenCreator, onOpenOffers }: PostCardProps) {
  const state = useGameState();
  const author = authorOf(state, post);
  const liked = state.flaunt.liked.includes(post.id);

  // Trend card: the trend of the day, at the top of each Morning (SD 2.5)
  if (post.kind === 'trend') {
    return (
      <article className="post post--trend">
        <span className="section-title">{post.caption}</span>
        <strong className="post__trend-tag">{post.trendTag}{state.trend.tag === post.trendTag?.slice(1) && state.trend.dayOfTrend > 1 && post.day === state.player.day ? ` (day ${state.trend.dayOfTrend})` : ''}</strong>
      </article>
    );
  }

  const offerStatus = post.offerId ? state.flaunt.offers[post.offerId]?.status : undefined;

  return (
    <article className={`post post--${post.kind}`}>
      <header className="post__head">
        {author.isPlayer ? (
          <Avatar avatar={state.player.avatar} size={32} />
        ) : (
          <span className="post__avatar" aria-hidden="true">{author.name.replace('@', '').slice(0, 1).toUpperCase()}</span>
        )}
        <span className="post__who">
          {author.creatorId ? (
            <button type="button" className="text-button post__handle" onClick={() => onOpenCreator(author.creatorId!)}>{author.name}</button>
          ) : (
            <strong className="post__handle">{author.name}</strong>
          )}
          {author.tier && <Chip>{author.tier}</Chip>}
          {author.isBrand && <Chip tone="dark">Brand</Chip>}
          {author.isRival && <Chip tone="warn">Rival</Chip>}
        </span>
        <span className="small muted">Day {post.day} · {post.slot}</span>
      </header>

      {post.kind === 'headline' ? (
        <div className="post__headline">{post.caption}</div>
      ) : (
        <button type="button" className="post__image" onClick={() => onOpenPost(post.id)} aria-label="Open post">
          {(post.kind === 'video' || post.kind === 'stream') && <Icon name="play" size={28} />}
        </button>
      )}

      {post.kind !== 'headline' && (
        <p className="post__caption">
          {post.caption} {post.trendTag && <span className="post__tag">{post.trendTag}</span>}
          {post.tags?.includes('ad') && <span className="post__tag"> #ad</span>}
          {post.tags?.includes('work') && <span className="post__tag"> #work</span>}
        </p>
      )}

      <div className="post__stats">
        <Stat icon="heart" value={formatCompact(post.likes)} label="Likes" />
        {post.views && <Stat icon="views" value={formatCompact(post.views)} label="Views" />}
        {REACH_LABEL[post.reach] && <Chip tone="dark">{REACH_LABEL[post.reach]}</Chip>}
        {post.stillTrending && post.day < state.player.day && <Chip>Still trending</Chip>}
        {post.comments.length > 0 && (
          <button type="button" className="text-button small" onClick={() => onOpenPost(post.id)} aria-label="Comments">
            <Stat icon="comment" value={formatCompact(post.commentCount ?? post.comments.length)} label="Comments" />
          </button>
        )}
      </div>

      {post.likedBy && post.likedBy.length > 0 && (
        <p className="small muted post__liked-by">
          <Icon name="heart" size={12} filled /> liked by {post.likedBy.map((id) => findCreator(id)?.handle).filter(Boolean).join(', ')}
        </p>
      )}
      {post.comments.slice(0, 1).map((c, i) => (
        <p key={i} className="post__comment small">
          <strong>{c.author}</strong> {c.text}
        </p>
      ))}

      <footer className="post__action">
        {post.kind === 'offer' && post.offerId ? (
          <button type="button" className="post__btn post__btn--primary" onClick={onOpenOffers}>
            {offerStatus ? offerStatus[0].toUpperCase() + offerStatus.slice(1) : 'Apply'}
          </button>
        ) : !author.isPlayer && author.creatorId ? (
          <button type="button" className={`post__btn ${liked ? 'is-liked' : ''}`} onClick={() => toggleLike(post.id)} aria-pressed={liked}>
            <Icon name="heart" size={16} filled={liked} /> {liked ? 'Liked' : 'Like'}
          </button>
        ) : author.isPlayer ? (
          <button type="button" className="post__btn" onClick={() => onOpenPost(post.id)}>Results</button>
        ) : null}
      </footer>
    </article>
  );
}
