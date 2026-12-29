// POSTS: the feed's card, and a post on its own. Every card in the feed has the
// same parts at the same height: who, picture (16:9), one caption line, one bar.
// Tags and reach sit on the picture. The heart in the bar is the like button.
// Who liked it, the comments and your results are in the post itself.

import { tx } from '../../text/language';
import { term } from '../../text/terms';
import type { ReactNode } from 'react';
import { useGameState } from '../../app/useGameState';
import { Avatar } from '../../components/Avatar';
import { Stat } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { PersonPic, PersonShot, PlayerShot } from '../../character/PersonPic';
import { PostPicture, hasPicture, placeTags, postPlace } from '../../world/PostPicture';
import { VideoPlayer, playable, setPlaying, usePlaying } from '../../world/VideoPlayer';
import { isVideoKind } from '../../data/videoClips';
import { findCreator } from '../../data/creators';
import { findOffer } from '../../data/creators';
import type { FeedPost } from '../../data/feed';
import { toggleLike } from '../../game/flaunt';
import { heatArrows } from '../../game/selectors';
import { follows, ME } from '../../game/social';
import { REACH_LABEL, authorOf } from './flauntHelpers';
import { formatChange, formatCompact, formatMoneyChange } from '../../utils/format';
import { CinemaPic } from '../../story/cinema/CinemaPic';
import { Act, Badge, Follow, Row } from './Rows';
import { offerLabel, offerStatus } from './Offers';

type Props = { post: FeedPost; onOpenPost: (id: string) => void; onOpenCreator: (id: string) => void; onSeeOffer: (id: string) => void; full?: boolean };

/** The white play button over a video (outside the card's open-post button: a button can't hold a button). */
export function PlayButton({ post }: { post: FeedPost }) {
  const on = usePlaying(post.id);
  return (
    <button type="button" className={`vid__play ${on ? 'is-on' : ''}`} aria-label={on ? tx('Pause video', 'Jeda video') : tx('Play video', 'Putar video')} aria-pressed={on} onClick={() => setPlaying(on ? null : post.id)}>
      <i className={on ? 'vid__pause' : 'vid__tri'} />
    </button>
  );
}

function Shot({ post }: { post: FeedPost }) {
  const state = useGameState();
  const on = usePlaying(post.id);
  if (post.kind === 'headline') return <span className="fz-headline">{post.caption}</span>;
  // The story's posts: a still from the cold open.
  if (post.cinema) return <CinemaPic which={post.cinema} />;
  // v0.8 (M13-4): player and creator posts show their captured picture (the place, the light, the pose).
  if (on && playable(post)) return <VideoPlayer post={post} />;
  if (hasPicture(post)) return <PostPicture post={post} />;
  if (post.author === 'player') return <PlayerShot look={state.look} outfitIds={post.outfitIds} fallback={state.wardrobe.equipped} pose={post.rigPose} expression={post.expression} postId={post.id} />;
  if (findCreator(post.author)) return <PersonShot id={post.author} postId={post.id} kind={post.kind} />;
  const offer = post.offerId ? findOffer(post.offerId) : undefined;
  return <span className="fz-brandshot"><b>{offer ? term(offer.type) : authorOf(state, post).name}</b>{offer && <span>{offer.reward}</span>}</span>;
}

export function PostCard({ post, onOpenPost, onOpenCreator, onSeeOffer, full = false }: Props) {
  const state = useGameState();
  const author = authorOf(state, post);
  const { creatorId } = author;
  const liked = state.flaunt.liked.includes(post.id);
  const stranger = !!creatorId && !follows(state, ME, creatorId) && !author.isRival;
  const tags = [...placeTags(postPlace(post)), post.trendTag, post.tags?.includes('ad') && '#ad', post.tags?.includes('work') && '#work', REACH_LABEL[post.reach], post.stillTrending && post.day < state.player.day && tx('Still trending', 'Masih trending')].filter(Boolean) as string[];
  const pic = creatorId || author.castId ? <PersonPic id={(creatorId ?? author.castId)!} /> : author.isPlayer ? <span className="pic"><Avatar avatar={state.player.avatar} size="fill" /></span> : <Badge letter={author.name.slice(0, 1)} />;
  const video = playable(post);
  const media = <><Shot post={post} />{isVideoKind(post.kind) && !video && <span className="post__play"><Icon name="play" size={32} /></span>}{tags.length > 0 && <span className="fz-tags">{tags.map((t) => <i key={t}>{t}</i>)}</span>}</>;
  const box = full ? <div className="fz-media">{media}</div> : <button type="button" className="fz-media" onClick={() => (post.offerId ? onSeeOffer(post.offerId) : onOpenPost(post.id))} aria-label={post.offerId ? tx('See the offer', 'Lihat tawarannya') : tx('Open post', 'Buka post')}>{media}</button>;

  return (
    <article className={`fz-post ${full ? 'fz-post--full' : ''}`}>
      <Row pic={pic} title={author.name} sub={[author.isBrand ? tx('Brand', 'Brand') : author.tier && term(author.tier), `${tx('Day', 'Hari')} ${post.day}`, term(post.slot), stranger && tx('Suggested', 'Disarankan')].filter(Boolean).join(' · ')} onOpen={creatorId ? () => onOpenCreator(creatorId) : undefined} end={stranger && <Follow state={state} id={creatorId} />} />
      {video ? <div className="fz-vid">{box}<PlayButton post={post} /></div> : box}
      <p className="fz-cap" title={full ? undefined : post.caption}>{post.kind === 'headline' ? 'Flaunt News' : post.caption}</p>
      <div className="fz-bar">
        {creatorId ? (
          <button type="button" className={`fz-like ${liked ? 'is-on' : ''}`} aria-pressed={liked} aria-label={liked ? tx('Liked', 'Disukai') : tx('Like', 'Suka')} onClick={() => toggleLike(post.id)}><Icon name="heart" size={16} filled={liked} />{formatCompact(post.likes)}</button>
        ) : <span className="fz-like"><Icon name="heart" size={16} /><span key={post.likes} className={post.likesFinal && post.day === state.player.day ? 'fz-like__up' : undefined}>{formatCompact(post.likes)}</span></span>}
        {full ? <span><Icon name="comment" size={16} />{formatCompact(post.commentCount ?? post.comments.length)}</span>
          : <button type="button" onClick={() => onOpenPost(post.id)} aria-label={tx('Comments', 'Komentar')}><Icon name="comment" size={16} />{formatCompact(post.commentCount ?? post.comments.length)}</button>}
        {!!post.views && <span><Icon name="views" size={16} />{formatCompact(post.views)}</span>}
        <span className="fz-bar__end">
          {post.offerId ? <Act kind={offerStatus(state, post.offerId) === 'open' ? 'main' : 'on'} onClick={() => onSeeOffer(post.offerId!)}>{offerLabel(state, post.offerId)}</Act>
            : author.isPlayer && !full ? <Act onClick={() => onOpenPost(post.id)}>{tx('Results', 'Hasil')}</Act> : null}
        </span>
      </div>
    </article>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return <section className="fz-block"><h3>{title}</h3>{children}</section>;
}

export function PostScreen({ id, ...rest }: { id: string } & Omit<Props, 'post' | 'full'>) {
  const state = useGameState();
  const post = state.flaunt.feed.find((p) => p.id === id);
  if (!post) return <p className="fz-note">{tx('This post is gone. Flaunt keeps the last 7 days.', 'Post ini sudah hilang. Flaunt hanya menyimpan 7 hari terakhir.')}</p>;
  const likedBy = [...new Set(post.likedBy ?? [])].map((x) => findCreator(x)?.handle).filter(Boolean);
  return (
    <>
      <PostCard post={post} {...rest} full />
      {post.author === 'player' && post.earned && (
        <Block title={tx('Results', 'Hasil')}>
          <div className="fz-stats">
            <Stat icon="fan" value={formatChange(post.earned.fans + (post.likeFans ?? 0))} label={post.likeFans ? tx(`Fans, ${post.likeFans} of them since you posted`, `Fans, ${post.likeFans} datang setelah kamu posting`) : 'Fans'} tone="good" />
            <Stat icon="hater" value={formatChange(post.earned.haters)} label="Haters" tone="bad" />
            {post.earned.money ? <Stat icon="money" value={formatMoneyChange(post.earned.money)} label={tx('Money', 'Uang')} /> : null}
            {post.heat?.map((h, i) => <Stat key={i} icon="heat" value={`${heatArrows(h.points)} ${term(h.trouble)}`} label={`Heat: ${h.label}`} tone="bad" />)}
          </div>
          {post.breakdown && <ul className="fz-facts">{post.breakdown.map((f, i) => <li key={i}><span>{f.label}</span><b>×{f.value.toFixed(2)}</b></li>)}</ul>}
        </Block>
      )}
      {(post.comments.length > 0 || likedBy.length > 0) && (
        <Block title={tx('Comments', 'Komentar')}>
          {likedBy.length > 0 && <p className="fz-note"><Icon name="heart" size={16} /> {tx('Liked by', 'Disukai oleh')} {likedBy.join(', ')}</p>}
          <ul className="fz-comments">{post.comments.map((c, i) => <li key={i}><b>{c.author}</b> {c.text}</li>)}</ul>
        </Block>
      )}
    </>
  );
}
