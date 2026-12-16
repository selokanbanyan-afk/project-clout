// ─────────────────────────────────────────────────────────────
// FLAUNT (SD chapter 2): the in-game social media app. It opens
// as an app window over the Studio; closing returns to the Studio.
// Four sections, switched from the app's own bottom bar:
//   Feed · My posts · Offers · Stats
// Browsing, liking and applying use no time (SD 2.2).
// Flaunt is fictional: no real platforms, creators or brands.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Icon, type IconName } from '../../components/Icon';
import { markFeedSeen } from '../../game/flaunt';
import { CreatorProfile } from './CreatorProfile';
import { MyPosts } from './MyPosts';
import { Offers } from './Offers';
import { PostCard } from './PostCard';
import { PostDetail } from './PostDetail';
import { Stats } from './Stats';
import './Flaunt.css';

type Section = 'feed' | 'mine' | 'offers' | 'stats';
type Overlay = { type: 'post'; id: string } | { type: 'creator'; id: string } | null;

const SECTIONS: { key: Section; label: string; icon: IconName }[] = [
  { key: 'feed', label: 'Feed', icon: 'studio' },
  { key: 'mine', label: 'My posts', icon: 'profile' },
  { key: 'offers', label: 'Offers', icon: 'box' },
  { key: 'stats', label: 'Stats', icon: 'followers' },
];

export function FlauntApp({ request }: PanelProps) {
  const state = useGameState();
  const [section, setSection] = useState<Section>((request.tab as Section) ?? 'feed');
  const [overlay, setOverlay] = useState<Overlay>(null);
  // Where the player stopped reading, for the "New" divider (SD 2.6).
  const [seenAtOpen] = useState(state.flaunt.seen);

  useEffect(() => {
    markFeedSeen();
  }, [state.flaunt.feed.length]);

  const feedNewestFirst = state.flaunt.feed
    .map((post, index) => ({ post, isNew: index >= seenAtOpen }))
    .filter(({ post }) => post.day >= state.player.day - 7)
    .reverse();
  const firstOldIndex = feedNewestFirst.findIndex((item) => !item.isNew);

  return (
    <div className="flaunt">
      <header className="flaunt__bar">
        {state.trend.tag
          ? <span className="small"><strong>#{state.trend.tag}</strong> trending{state.trend.dayOfTrend > 1 ? ` · day ${state.trend.dayOfTrend}` : ''}</span>
          : <span className="small">No trend right now</span>}
        <span className="small muted">Day {state.player.day}</span>
      </header>

      <div className="flaunt__scroll">
        {overlay?.type === 'post' && <PostDetail postId={overlay.id} onBack={() => setOverlay(null)} />}
        {overlay?.type === 'creator' && <CreatorProfile creatorId={overlay.id} onBack={() => setOverlay(null)} onOpenPost={(id) => setOverlay({ type: 'post', id })} />}

        {!overlay && section === 'feed' && (
          <div className="flaunt__feed">
            {feedNewestFirst.map(({ post }, i) => (
              <div key={post.id}>
                {i === firstOldIndex && i > 0 && <div className="flaunt__divider">New above · you stopped reading here</div>}
                <PostCard
                  post={post}
                  onOpenPost={(id) => setOverlay({ type: 'post', id })}
                  onOpenCreator={(id) => setOverlay({ type: 'creator', id })}
                  onOpenOffers={() => setSection('offers')}
                />
              </div>
            ))}
            <p className="small muted center">The feed keeps the last 7 days.</p>
          </div>
        )}
        {!overlay && section === 'mine' && <MyPosts onOpenPost={(id) => setOverlay({ type: 'post', id })} />}
        {!overlay && section === 'offers' && <Offers />}
        {!overlay && section === 'stats' && <Stats />}
      </div>

      <nav className="flaunt__tabs" aria-label="Flaunt sections">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`flaunt__tab ${section === s.key && !overlay ? 'is-active' : ''}`}
            onClick={() => { setSection(s.key); setOverlay(null); }}
            aria-current={section === s.key ? 'page' : undefined}
          >
            <Icon name={s.icon} size={18} />
            <span>{s.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
