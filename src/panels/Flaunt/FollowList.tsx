// ─────────────────────────────────────────────────────────────
// FOLLOW LIST (M11 S2): one screen, three filters: Followers ·
// Following · Mutuals (people who follow each other). Named
// accounts only: on the player's own list, Followers reads
// "Creators who follow you", and the audience count is never
// pretended to be a list.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../../app/useGameState';
import { Icon } from '../../components/Icon';
import { findCreator } from '../../data/creators';
import { getFollowers } from '../../game/selectors';
import { ME } from '../../game/social';
import { followList } from '../../game/socialView';
import { PersonRow } from './socialBits';

export type FollowFilter = 'followers' | 'following' | 'mutuals';

type Props = { whose: string; filter: FollowFilter; onFilter: (f: FollowFilter) => void; onOpenCreator: (id: string) => void; onDiscover: () => void };

const EMPTY: Record<FollowFilter, { title: string; line: string; find: boolean }> = {
  mutuals: { title: 'No mutuals yet', line: 'Follow creators you like, and some will follow back.', find: true },
  followers: { title: 'No creators follow you yet', line: 'Post often and follow people in your niche. Creators notice.', find: false },
  following: { title: "You don't follow anyone yet", line: 'Followed creators come first in your feed.', find: true },
};

export function FollowList({ whose, filter, onFilter, onOpenCreator, onDiscover }: Props) {
  const state = useGameState();
  const mine = whose === ME;
  const lists = { followers: followList(state, whose, 'followers'), following: followList(state, whose, 'following'), mutuals: followList(state, whose, 'mutuals') };
  const list = lists[filter];
  const empty = EMPTY[filter];
  const audience = getFollowers(state.player);

  return (
    <>
      <div className="filters" role="tablist" aria-label="Show">
        {(['followers', 'following', 'mutuals'] as FollowFilter[]).map((f) => (
          <button key={f} type="button" role="tab" aria-selected={filter === f} className={`filter ${filter === f ? 'is-on' : ''}`} onClick={() => onFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)} <b>{lists[f].length}</b>
          </button>
        ))}
      </div>
      {mine && filter === 'followers' && list.length > 0 && (
        <div className="list-head">
          <h3>Creators who follow you</h3>
          <p>{list.length} of your {audience.toLocaleString('en-US')} followers are creators you know. The rest are your audience.</p>
        </div>
      )}
      {!mine && (
        <div className="list-head"><p>{findCreator(whose)?.handle}: creators you know only.</p></div>
      )}
      {list.length > 0 ? (
        <div className="people">
          {list.map((c) => <PersonRow key={c.id} state={state} id={c.id} onOpen={onOpenCreator} />)}
        </div>
      ) : (
        <div className="card empty">
          <Icon name={filter === 'mutuals' ? 'mutual' : filter === 'following' ? 'following' : 'follow'} size={32} />
          <h3>{empty.title}</h3>
          <p>{empty.line}</p>
          {empty.find && mine && <button type="button" className="btn btn--sm" onClick={onDiscover}><Icon name="discover" size={16} />Find creators</button>}
        </div>
      )}
    </>
  );
}
