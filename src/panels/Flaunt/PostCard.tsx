// ─────────────────────────────────────────────────────────────
// POST CARD (SD 2.6 anatomy; M11 S2 drawn with the Social v1
// package's classes): author picture, handle and tier chip (or
// Brand chip), day and slot; the 4:3 picture; caption with its
// trend tag and #ad / #work; ♥ likes and ▶ views; Popular / Viral /
// Still trending; one comment (handles only, D-11); ONE action:
// Like (creators), Apply (brand offers) or Results (yours).
// A post from someone the player doesn't follow is Suggested, with
// a small Follow button (brief). The rival has no public marker.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../../app/useGameState';
import { Avatar } from '../../components/Avatar';
import { Icon } from '../../components/Icon';
import { PersonPic, PersonShot } from '../../character/PersonPic';
import type { FeedPost } from '../../data/feed';
import { findCreator } from '../../data/creators';
import { toggleLike } from '../../game/flaunt';
import { follows, ME } from '../../game/social';
import { formatCompact } from '../../utils/format';
import { REACH_LABEL, authorOf } from './flauntHelpers';
import { FollowButton } from './socialBits';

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
      <article className="card post post--trend">
        <span className="post__meta">{post.caption}</span>
        <strong className="post__tag">{post.trendTag}{state.trend.tag === post.trendTag?.slice(1) && state.trend.dayOfTrend > 1 && post.day === state.player.day ? ` (day ${state.trend.dayOfTrend})` : ''}</strong>
      </article>
    );
  }

  const offerStatus = post.offerId ? state.flaunt.offers[post.offerId]?.status : undefined;
  const creatorId = author.creatorId;
  const suggested = Boolean(creatorId) && !follows(state, ME, creatorId!) && !author.isRival;

  return (
    <article className={`card post post--${post.kind} ${suggested ? 'post--suggested' : ''}`}>
      <header className="post__head">
        {creatorId ? (
          <button type="button" className="who" onClick={() => onOpenCreator(creatorId)}>
            <PersonPic id={creatorId} />
            <span className="post__who">
              <span className="post__line"><span className="handle">{author.name}</span>{author.tier && <span className="chip chip--tier">{author.tier}</span>}</span>
              <span className="post__line post__meta">Day {post.day} · {post.slot}{suggested && <span className="chip chip--suggested">Suggested</span>}</span>
            </span>
          </button>
        ) : (
          <span className="who">
            {author.isPlayer ? <Avatar avatar={state.player.avatar} size={40} /> : <span className="pic pic--brand" aria-hidden="true" />}
            <span className="post__who">
              <span className="post__line"><span className="handle">{author.name}</span>{author.tier && <span className="chip chip--tier">{author.tier}</span>}{author.isBrand && <span className="chip chip--brand">Brand</span>}</span>
              <span className="post__line post__meta">Day {post.day} · {post.slot}</span>
            </span>
          </span>
        )}
        {suggested && <span className="post__follow"><FollowButton state={state} id={creatorId!} /></span>}
      </header>

      {post.kind === 'headline' ? (
        <div className="post__headline">{post.caption}</div>
      ) : (
        <button type="button" className="post__img" onClick={() => onOpenPost(post.id)} aria-label="Open post">
          {creatorId && findCreator(creatorId) && <PersonShot id={creatorId} postId={post.id} kind={post.kind} />}
          {(post.kind === 'video' || post.kind === 'stream') && <span className="post__play"><Icon name="play" size={32} /></span>}
        </button>
      )}

      {post.kind !== 'headline' && (
        <p className="post__cap">
          {post.caption} {post.trendTag && <span className="post__tag">{post.trendTag}</span>}
          {post.tags?.includes('ad') && <span className="post__tag"> #ad</span>}
          {post.tags?.includes('work') && <span className="post__tag"> #work</span>}
        </p>
      )}

      <div className="post__stats">
        <Icon name="heart" size={16} /> <b>{formatCompact(post.likes)}</b>
        {post.views && <><span>·</span><Icon name="views" size={16} /> <b>{formatCompact(post.views)}</b></>}
        {REACH_LABEL[post.reach] && <span className="chip">{REACH_LABEL[post.reach]}</span>}
        {post.stillTrending && post.day < state.player.day && <span className="chip">Still trending</span>}
        {post.comments.length > 0 && (
          <button type="button" className="post__count" onClick={() => onOpenPost(post.id)} aria-label="Comments">
            <Icon name="comment" size={16} /> <b>{formatCompact(post.commentCount ?? post.comments.length)}</b>
          </button>
        )}
      </div>

      {post.likedBy && post.likedBy.length > 0 && (
        <p className="post__meta">
          liked by {[...new Set(post.likedBy)].map((id) => findCreator(id)?.handle).filter(Boolean).join(', ')}
        </p>
      )}
      {post.comments.slice(0, 1).map((c, i) => (
        <p key={i} className="post__comments"><span><b>{c.author}</b> {c.text}</span></p>
      ))}

      <footer className="post__actions">
        {post.kind === 'offer' && post.offerId ? (
          <button type="button" className="btn btn--sm" onClick={onOpenOffers}>
            {offerStatus ? offerStatus[0].toUpperCase() + offerStatus.slice(1) : 'Apply'}
          </button>
        ) : !author.isPlayer && creatorId ? (
          <button type="button" className={`btn btn--sm ${liked ? 'btn--on' : ''}`} onClick={() => toggleLike(post.id)} aria-pressed={liked}>
            <Icon name="heart" size={16} /> {liked ? 'Liked' : 'Like'}
          </button>
        ) : author.isPlayer ? (
          <button type="button" className="btn btn--sm" onClick={() => onOpenPost(post.id)}>Results</button>
        ) : null}
      </footer>
    </article>
  );
}
