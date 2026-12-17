// POSTS: the feed's card, and a post on its own. Every card in the feed has the
// same parts at the same height: who, picture (16:9), one caption line, one bar.
// Tags and reach sit on the picture. The heart in the bar is the like button.
// Who liked it, the comments and your results are in the post itself.

import type { ReactNode } from 'react';
import { useGameState } from '../../src/app/useGameState';
import { Avatar } from '../../src/components/Avatar';
import { Stat } from '../../src/components/Bits';
import { Icon } from '../../src/components/Icon';
import { PersonPic, PersonShot, PlayerShot } from '../../src/character/PersonPic';
import { findCreator } from '../../src/data/creators';
import { findOffer } from '../../src/data/creators';
import type { FeedPost } from '../../src/data/feed';
import { toggleLike } from '../../src/game/flaunt';
import { heatArrows } from '../../src/game/selectors';
import { follows, ME } from '../../src/game/social';
import { REACH_LABEL, authorOf } from '../../src/panels/Flaunt/flauntHelpers';
import { formatChange, formatCompact, formatMoneyChange } from '../../src/utils/format';
import { Act, Badge, Follow, Row } from './rows';
import { offerLabel, offerStatus } from './offers';

type Props = { post: FeedPost; onOpenPost: (id: string) => void; onOpenCreator: (id: string) => void; onSeeOffer: (id: string) => void; full?: boolean };

function Shot({ post }: { post: FeedPost }) {
  const state = useGameState();
  if (post.kind === 'headline') return <span className="fz-headline">{post.caption}</span>;
  if (post.author === 'player') return <PlayerShot look={state.look} outfitIds={post.outfitIds} fallback={state.wardrobe.equipped} pose={post.rigPose} expression={post.expression} postId={post.id} />;
  if (findCreator(post.author)) return <PersonShot id={post.author} postId={post.id} kind={post.kind} />;
  const offer = post.offerId ? findOffer(post.offerId) : undefined;
  return <span className="fz-brandshot"><b>{offer?.type ?? authorOf(state, post).name}</b>{offer && <span>{offer.reward}</span>}</span>;
}

export function PostCard({ post, onOpenPost, onOpenCreator, onSeeOffer, full = false }: Props) {
  const state = useGameState();
  const author = authorOf(state, post);
  const { creatorId } = author;
  const liked = state.flaunt.liked.includes(post.id);
  const stranger = !!creatorId && !follows(state, ME, creatorId) && !author.isRival;
  const tags = [post.trendTag, post.tags?.includes('ad') && '#ad', post.tags?.includes('work') && '#work', REACH_LABEL[post.reach], post.stillTrending && post.day < state.player.day && 'Still trending'].filter(Boolean) as string[];
  const pic = creatorId ? <PersonPic id={creatorId} /> : author.isPlayer ? <span className="pic"><Avatar avatar={state.player.avatar} size={40} /></span> : <Badge letter={author.name.slice(0, 1)} />;
  const media = <><Shot post={post} />{(post.kind === 'video' || post.kind === 'stream') && <span className="post__play"><Icon name="play" size={32} /></span>}{tags.length > 0 && <span className="fz-tags">{tags.map((t) => <i key={t}>{t}</i>)}</span>}</>;

  return (
    <article className={`fz-post ${full ? 'fz-post--full' : ''}`}>
      <Row pic={pic} title={author.name} sub={[author.isBrand ? 'Brand' : author.tier, `Day ${post.day}`, post.slot, stranger && 'Suggested'].filter(Boolean).join(' · ')} onOpen={creatorId ? () => onOpenCreator(creatorId) : undefined} end={stranger && <Follow state={state} id={creatorId} />} />
      {full ? <div className="fz-media">{media}</div> : <button type="button" className="fz-media" onClick={() => (post.offerId ? onSeeOffer(post.offerId) : onOpenPost(post.id))} aria-label={post.offerId ? 'See the offer' : 'Open post'}>{media}</button>}
      <p className="fz-cap" title={full ? undefined : post.caption}>{post.kind === 'headline' ? 'Flaunt News' : post.caption}</p>
      <div className="fz-bar">
        {creatorId ? (
          <button type="button" className={`fz-like ${liked ? 'is-on' : ''}`} aria-pressed={liked} aria-label={liked ? 'Liked' : 'Like'} onClick={() => toggleLike(post.id)}><Icon name="heart" size={16} filled={liked} />{formatCompact(post.likes)}</button>
        ) : <span className="fz-like"><Icon name="heart" size={16} />{formatCompact(post.likes)}</span>}
        {full ? <span><Icon name="comment" size={16} />{formatCompact(post.commentCount ?? post.comments.length)}</span>
          : <button type="button" onClick={() => onOpenPost(post.id)} aria-label="Comments"><Icon name="comment" size={16} />{formatCompact(post.commentCount ?? post.comments.length)}</button>}
        {!!post.views && <span><Icon name="views" size={16} />{formatCompact(post.views)}</span>}
        <span className="fz-bar__end">
          {post.offerId ? <Act kind={offerStatus(state, post.offerId) === 'open' ? 'main' : 'on'} onClick={() => onSeeOffer(post.offerId!)}>{offerLabel(state, post.offerId)}</Act>
            : author.isPlayer && !full ? <Act onClick={() => onOpenPost(post.id)}>Results</Act> : null}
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
  if (!post) return <p className="fz-note">This post is gone: the feed keeps the last 7 days.</p>;
  const likedBy = [...new Set(post.likedBy ?? [])].map((x) => findCreator(x)?.handle).filter(Boolean);
  return (
    <>
      <PostCard post={post} {...rest} full />
      {post.author === 'player' && post.earned && (
        <Block title="Results">
          <div className="fz-stats">
            <Stat icon="fan" value={formatChange(post.earned.fans)} label="Fans" tone="good" />
            <Stat icon="hater" value={formatChange(post.earned.haters)} label="Haters" tone="bad" />
            {post.earned.money ? <Stat icon="money" value={formatMoneyChange(post.earned.money)} label="Money" /> : null}
            {post.heat?.map((h, i) => <Stat key={i} icon="heat" value={`${heatArrows(h.points)} ${h.trouble}`} label={`Heat: ${h.label}`} tone="bad" />)}
          </div>
          {post.breakdown && <ul className="fz-facts">{post.breakdown.map((f, i) => <li key={i}><span>{f.label}</span><b>×{f.value.toFixed(2)}</b></li>)}</ul>}
        </Block>
      )}
      {(post.comments.length > 0 || likedBy.length > 0) && (
        <Block title="Comments">
          {likedBy.length > 0 && <p className="fz-note"><Icon name="heart" size={16} /> Liked by {likedBy.join(', ')}</p>}
          <ul className="fz-comments">{post.comments.map((c, i) => <li key={i}><b>{c.author}</b> {c.text}</li>)}</ul>
        </Block>
      )}
    </>
  );
}
