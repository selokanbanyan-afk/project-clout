// ─────────────────────────────────────────────────────────────
// FEED (SD 2.6; M11 S2): network moments at the top ("followed you
// back", "followed you"), then the posts, newest first. Posts from
// accounts the player follows fill most of the day's creator posts;
// the rest are Suggested (game/feed.ts). The feed keeps 7 days.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../../app/useGameState';
import { Icon } from '../../components/Icon';
import { PersonPic } from '../../character/PersonPic';
import { findCreator } from '../../data/creators';
import { follows, ME } from '../../game/social';
import { PostCard } from './PostCard';
import { FollowButton } from './socialBits';

type Props = {
  seenAtOpen: number;
  onOpenPost: (id: string) => void;
  onOpenCreator: (id: string) => void;
  onOpenOffers: () => void;
};

export function Feed({ seenAtOpen, onOpenPost, onOpenCreator, onOpenOffers }: Props) {
  const state = useGameState();
  const moments = (state.social.moments ?? []).filter((m) => m.day >= state.player.day - 1);
  const items = state.flaunt.feed
    .map((post, index) => ({ post, isNew: index >= seenAtOpen }))
    .filter(({ post }) => post.day >= state.player.day - 7)
    .reverse();
  const firstOld = items.findIndex((i) => !i.isNew);

  return (
    <>
      {moments.map((m) => {
        const c = findCreator(m.who);
        if (!c) return null;
        const back = m.kind === 'followed' && !follows(state, ME, m.who);
        return (
          <div key={m.id} className="card moment">
            <button type="button" className="who" onClick={() => onOpenCreator(m.who)}>
              <PersonPic id={m.who} />
              <span className="who__lines">
                <span className="moment__text">
                  <b className="handle">{c.handle}</b>{' '}
                  {m.kind === 'followedBack' ? 'followed you back' : m.kind === 'requestYes' ? 'followed you back after your request' : 'followed you'}
                </span>
                <span className="moment__sub">
                  {m.kind !== 'followed' && <><Icon name="mutual" size={16} /> You're mutuals now ·</>} Day {m.day} · {m.slot}
                </span>
              </span>
            </button>
            {back && <FollowButton state={state} id={m.who} />}
          </div>
        );
      })}
      {items.map(({ post }, i) => (
        <div key={post.id} className="feed__item">
          {i === firstOld && i > 0 && <div className="feed__divider">New above · you stopped reading here</div>}
          <PostCard post={post} onOpenPost={onOpenPost} onOpenCreator={onOpenCreator} onOpenOffers={onOpenOffers} />
        </div>
      ))}
      <p className="search-note" style={{ textAlign: 'center' }}>The feed keeps the last 7 days.</p>
    </>
  );
}
