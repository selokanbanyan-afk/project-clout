// ─────────────────────────────────────────────────────────────
// PROFILES (M11 S2). Public: what Flaunt shows everyone.
//   Yours: picture, counts (Followers is your audience), Insights,
//          Creators you know, your posts with the top three pinned.
//   Theirs: picture, tier, niche, archetype, bio, counts, Follows
//          you or Mutual, Followed by, Follow / Following / Follow
//          back, the follow-back request, Relationship (phones), posts.
// Bond, role and stance live only in the relationship panel.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../../app/useGameState';
import { Avatar } from '../../components/Avatar';
import { Icon } from '../../components/Icon';
import { Gender } from '../../components/GenderIcon';
import { personBody } from '../../data/people';
import { PersonPic, PersonShot, PlayerShot } from '../../character/PersonPic';
import { PINNED_POSTS } from '../../config/flauntConfig';
import { requestFollowBack } from '../../game/network';
import { getArchetype, getTier } from '../../game/selectors';
import { ME } from '../../game/social';
import { myCounts, profileOf } from '../../game/socialView';
import { formatCompact } from '../../utils/format';
import { FollowButton } from './socialBits';
import type { FollowFilter } from './FollowList';

/** Numbers below 100,000 in full; shortened from there (M9-16). */
const n = (v: number) => (v < 100_000 ? v.toLocaleString('en-US') : formatCompact(v));

type Props = {
  id: string;
  onOpenPost: (id: string) => void;
  onOpenList: (whose: string, filter: FollowFilter) => void;
  onOpenRelationship: () => void;
  onOpenInsights: () => void;
};

export function ProfileScreen({ id, onOpenPost, onOpenList, onOpenRelationship, onOpenInsights }: Props) {
  const state = useGameState();
  if (id === ME) return <OwnProfile onOpenPost={onOpenPost} onOpenList={onOpenList} onOpenInsights={onOpenInsights} />;

  const p = profileOf(state, id);
  const c = p.creator;
  const posts = state.flaunt.feed.filter((x) => x.author === id && x.kind !== 'trend').reverse();
  const req = p.request;

  return (
    <>
      <section className="profile">
        <div className="profile__top">
          <PersonPic id={id} large />
          <div className="profile__id">
            <h2 className="profile__handle">{c.handle}</h2>
            <div className="profile__line"><span className="chip chip--tier">{p.tier}</span><span>{p.niche}</span></div>
            <span className="profile__arch">{p.archetype}</span>
          </div>
        </div>
        <p className="profile__bio">{c.bio}</p>
        <div className="counts counts--4">
          <button type="button" className="count" onClick={() => onOpenList(id, 'followers')}><b className="num">{n(p.followers)}</b><span>Followers</span></button>
          <button type="button" className="count" onClick={() => onOpenList(id, 'following')}><b className="num">{n(p.following)}</b><span>Following</span></button>
          <div className="count"><b className="num">{n(p.posts)}</b><span>Posts</span></div>
          {personBody(id) && <div className="count count--gender"><Gender body={personBody(id)!} /></div>}
        </div>
        {(p.mutual || p.followsMe || p.followedBy.length > 0) && (
          <div className="profile__social">
            {p.mutual ? <span className="chip chip--mutual"><Icon name="mutual" size={16} />Mutual</span> : p.followsMe ? <span className="chip chip--follows">Follows you</span> : null}
            {p.followedBy.length > 0 && (
              <span className="followed-by">
                <PersonPic id={p.followedBy[0].id} className="pic--xs" />
                <span>Followed by <b>{p.followedBy[0].handle}</b>{p.followedBy.length > 1 ? ` and ${p.followedBy.length - 1} other${p.followedBy.length > 2 ? 's' : ''}` : ''}</span>
              </span>
            )}
          </div>
        )}
        <div className="profile__actions">
          <FollowButton state={state} id={id} size="lg" primary />
          <button type="button" className="btn rel-open" onClick={onOpenRelationship}><Icon name="bond" size={16} />Relationship</button>
        </div>
        {req.kind !== 'none' && (
          <div className="fbr">
            {req.kind === 'available' && (
              <>
                <span className="fbr__why">{c.handle} is a bigger account and doesn't follow you. You can ask once.</span>
                <div className="fbr__row"><button type="button" className="btn btn--sm" onClick={() => requestFollowBack(id)}><Icon name="follow_request" size={16} />Request a follow back</button></div>
              </>
            )}
            {req.kind === 'sent' && (
              <>
                <span className="fbr__state"><Icon name="check" size={16} />Request sent · Day {req.day}</span>
                <span className="fbr__why">They'll answer within a few days. You'll see it in your feed.</span>
              </>
            )}
            {req.kind === 'notNow' && (
              <>
                <div className="fbr__row"><span className="fbr__state">Not now</span><span className="chip chip--req"><Icon name="follow_request" size={16} />Ask again on Day {req.retryDay}</span></div>
                <span className="fbr__why">Grow a little, or get to know them first.</span>
              </>
            )}
          </div>
        )}
      </section>
      <div className="grid-head"><h3>Posts</h3></div>
      <div className="grid">
        {posts.map((x) => (
          <button key={x.id} type="button" className="grid__cell" onClick={() => onOpenPost(x.id)} aria-label="Open post">
            <PersonShot id={id} postId={x.id} kind={x.kind} />
            <span className="grid__likes"><Icon name="heart" size={16} />{formatCompact(x.likes)}</span>
          </button>
        ))}
      </div>
      {!posts.length && <p className="search-note" style={{ padding: '0 12px 12px' }}>No posts in your feed from them this week.</p>}
    </>
  );
}

function OwnProfile({ onOpenPost, onOpenList, onOpenInsights }: Pick<Props, 'onOpenPost' | 'onOpenList' | 'onOpenInsights'>) {
  const state = useGameState();
  const { player } = state;
  const counts = myCounts(state);
  const posts = state.flaunt.feed.filter((p) => p.author === 'player' && p.kind !== 'headline').reverse();
  // The best posts pinned (SD 2.6, O-10): the top three by likes, shown first.
  const pinned = [...posts].sort((a, b) => b.likes - a.likes).slice(0, PINNED_POSTS);
  const rest = posts.filter((p) => !pinned.includes(p));

  return (
    <>
      <section className="profile">
        <div className="profile__top">
          <span className="pic pic--lg pic--avatar"><Avatar avatar={player.avatar} size={80} /></span>
          <div className="profile__id">
            <h2 className="profile__handle">{player.handle}</h2>
            <div className="profile__line"><span className="chip chip--tier">{getTier(player)}</span><span>{player.niche}</span></div>
            <span className="profile__arch">{getArchetype(player)}</span>
          </div>
        </div>
        <div className="counts counts--4">
          <button type="button" className="count" onClick={() => onOpenList(ME, 'followers')}><b className="num">{n(counts.followers)}</b><span>Followers</span></button>
          <button type="button" className="count" onClick={() => onOpenList(ME, 'following')}><b className="num">{n(counts.following)}</b><span>Following</span></button>
          <div className="count"><b className="num">{n(counts.posts)}</b><span>Posts</span></div>
          <div className="count count--gender"><Gender body={state.look.body} /></div>
        </div>
        <div className="profile__actions">
          <button type="button" className="btn" onClick={onOpenInsights}><Icon name="insights" size={16} />Insights</button>
          <button type="button" className="btn" onClick={() => onOpenList(ME, 'followers')}><Icon name="mutual" size={16} />Creators you know</button>
        </div>
      </section>
      <div className="grid-head"><h3>Your posts</h3></div>
      <div className="grid">
        {[...pinned, ...rest].map((x) => (
          <button key={x.id} type="button" className="grid__cell" onClick={() => onOpenPost(x.id)} aria-label="Open post">
            <PlayerShot look={state.look} outfitIds={x.outfitIds} fallback={state.wardrobe.equipped} pose={x.rigPose} expression={x.expression} postId={x.id} />
            {pinned.includes(x) && <span className="grid__pin" title="Pinned"><Icon name="pinned" size={16} /></span>}
            <span className="grid__likes"><Icon name="heart" size={16} />{formatCompact(x.likes)}</span>
          </button>
        ))}
      </div>
      {!posts.length && <p className="search-note" style={{ padding: '0 12px 12px' }}>No posts yet.</p>}
    </>
  );
}
