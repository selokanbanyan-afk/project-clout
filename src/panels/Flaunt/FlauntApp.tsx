// ─────────────────────────────────────────────────────────────
// FLAUNT (SD chapter 2; M11 S2): the in-game social media app.
// Five tabs: Feed · Discover · Offers · Profile · Inbox (S3). Screens opened from a tab (a creator's profile, a follow
// list, a post, Insights) stack inside the phone, with Back.
// A creator's profile also opens the private relationship panel:
// beside the phone on wide screens, a sheet on small ones.
// Browsing, following, liking and applying use no time (SD 2.2;
// brief decision 7). Flaunt is fictional.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState, type CSSProperties } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Icon, type IconName } from '../../components/Icon';
import { findCreator } from '../../data/creators';
import { markFeedSeen } from '../../game/flaunt';
import { ME } from '../../game/social';
import { unreadThreads } from '../../game/inbox';
import { Discover } from './Discover';
import { Feed } from './Feed';
import { Conversation, Inbox, Replies } from './Inbox';
import { FollowList, type FollowFilter } from './FollowList';
import { Offers } from './Offers';
import { PostDetail } from './PostDetail';
import { ProfileScreen } from './ProfileScreen';
import { RelPanel } from './RelPanel';
import { Stats } from './Stats';
import './Flaunt.css';
import './social.css';
import './social-build.css';

type Tab = 'feed' | 'discover' | 'offers' | 'profile' | 'inbox';
type Screen =
  | { type: 'post'; id: string }
  | { type: 'profile'; id: string }
  | { type: 'list'; whose: string; filter: FollowFilter }
  | { type: 'insights' }
  | { type: 'thread'; from: string };

const TABS: { key: Tab; label: string; icon: IconName }[] = [
  { key: 'feed', label: 'Feed', icon: 'comment' },
  { key: 'discover', label: 'Discover', icon: 'discover' },
  { key: 'offers', label: 'Offers', icon: 'box' },
  { key: 'profile', label: 'Profile', icon: 'profile' },
  { key: 'inbox', label: 'Inbox', icon: 'inbox' },
];

/** How long the relationship panel takes to slide away: the motion setting decides (Off, or the device asking for less motion: none). */
function exitMs(): number {
  const m = document.documentElement.dataset.motion;
  if (m === 'off' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 0;
  return m === 'reduced' ? 120 : 220;
}

/** Older requests (a notification card, an event) may still ask for the v0.6 tab names. */
function tabFor(requested?: string): Tab {
  if (requested === 'mine' || requested === 'stats') return 'profile';
  return (['feed', 'discover', 'offers', 'profile', 'inbox'] as Tab[]).includes(requested as Tab) ? (requested as Tab) : 'feed';
}

export function FlauntApp({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const [tab, setTab] = useState<Tab>(tabFor(request.tab));
  const [stack, setStack] = useState<Screen[]>(request.tab === 'stats' ? [{ type: 'insights' }] : []);
  // The relationship sheet on small screens opens from the profile's Relationship button.
  const [relOpen, setRelOpen] = useState(false);
  // On wide screens the panel opens with every profile; closing it hides it until the next profile.
  const [relHidden, setRelHidden] = useState(false);
  // Where the player stopped reading, for the "New" divider (SD 2.6).
  const [seenAtOpen] = useState(state.flaunt.seen);

  useEffect(() => { markFeedSeen(); }, [state.flaunt.feed.length]);

  // Screen motion (Dec 17): which way the next screen slides in. Forward and back for the stack, left or right between tabs.
  const [dir, setDir] = useState<'fwd' | 'back' | 'left' | 'right'>('fwd');
  // The relationship panel plays its way out before it goes (or before Back leaves the profile).
  const [relClosing, setRelClosing] = useState(false);

  const top = stack[stack.length - 1];
  const push = (s: Screen) => { setDir('fwd'); setStack((x) => [...x, s]); setRelOpen(false); setRelHidden(false); };
  const pop = () => { setDir('back'); setStack((x) => x.slice(0, -1)); setRelOpen(false); };
  const closeRel = (then?: () => void) => {
    const wait = relShowing() ? exitMs() : 0;
    if (!wait) { setRelOpen(false); setRelHidden(true); then?.(); return; }
    setRelClosing(true);
    window.setTimeout(() => { setRelClosing(false); setRelOpen(false); setRelHidden(true); then?.(); }, wait);
  };
  // Leaving a profile while its panel shows: the panel slides back under the phone first.
  const back = () => (top?.type === 'profile' && !relHidden && relShowing() ? closeRel(pop) : pop());
  const goTab = (t: Tab) => {
    const from = top ? -1 : TABS.findIndex((x) => x.key === tab);
    const to = TABS.findIndex((x) => x.key === t);
    setDir(top ? 'back' : to >= from ? 'right' : 'left');
    setTab(t); setStack([]); setRelOpen(false);
  };
  const openCreator = (id: string) => (id === ME ? goTab('profile') : push({ type: 'profile', id }));
  const openPost = (id: string) => push({ type: 'post', id });
  const openList = (whose: string, filter: FollowFilter) => push({ type: 'list', whose, filter });
  // A thread opens from the Inbox tab, or from Reply in the relationship panel (then Back returns to the profile).
  const openThread = (from: string) => { if (!top) setTab('inbox'); push({ type: 'thread', from }); };
  // The panel is on screen when its host isn't display: none (wide screens, or the open sheet).
  function relShowing(): boolean {
    const el = document.querySelector('.rel-host');
    return !!el && getComputedStyle(el).display !== 'none' && !el.classList.contains('is-hidden');
  }
  const screenKey = top ? `${stack.length}:${top.type}:${'id' in top ? top.id : 'from' in top ? top.from : 'whose' in top ? top.whose : ''}` : `tab:${tab}`;
  const unread = unreadThreads(state);
  const profileId = top?.type === 'profile' ? top.id : null;

  const title = !top ? null
    : top.type === 'profile' ? findCreator(top.id)?.handle
    : top.type === 'list' ? 'Creators you know'
    : top.type === 'insights' ? 'Insights'
    : top.type === 'thread' ? findCreator(top.from)?.handle
    : 'Post';

  return (
    <div className="flaunt fl2">
      <header className="flaunt__bar">
        {state.trend.tag
          ? <span className="small"><strong>#{state.trend.tag}</strong> trending{state.trend.dayOfTrend > 1 ? ` · day ${state.trend.dayOfTrend}` : ''}</span>
          : <span className="small">No trend right now</span>}
        <span className="small muted">Day {state.player.day}</span>
      </header>

      <div className="sx fl2__main">
        <nav className={`fx__tabs ${top ? 'is-stacked' : ''}`} aria-label="Flaunt sections" style={{ '--i': TABS.findIndex((x) => x.key === tab) } as CSSProperties}>
          <span className="fx__ind" aria-hidden="true" />
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`fx__tab ${tab === t.key && !top ? 'is-active' : ''}`}
              onClick={() => goTab(t.key)}
              aria-current={tab === t.key ? 'page' : undefined}
            >
              <Icon name={t.icon} size={16} />
              <span>{t.label}</span>
              {t.key === 'inbox' && unread > 0 && <span className="fx__count num" aria-label={`${unread} unread`}>{unread > 9 ? '9+' : unread}</span>}
            </button>
          ))}
        </nav>

        {top && (
          <div className="subbar" key={`bar:${screenKey}`}>
            <button type="button" className="btn btn--ghost" onClick={back}><Icon name="back" size={16} />Back</button>
            <span className="subbar__title">{title}</span>
          </div>
        )}

        <div key={`body:${screenKey}`} className={`fx__body fx-in fx-in--${dir} ${top?.type === 'profile' || top?.type === 'list' || top?.type === 'thread' || (!top && (tab === 'profile' || tab === 'inbox')) ? 'fx__body--flush' : ''}`}>
          {top?.type === 'post' && <div className="fl2__old"><PostDetail postId={top.id} onBack={back} /></div>}
          {top?.type === 'profile' && <ProfileScreen id={top.id} onOpenPost={openPost} onOpenList={openList} onOpenRelationship={() => { setRelOpen(true); setRelHidden(false); }} onOpenInsights={() => push({ type: 'insights' })} />}
          {top?.type === 'list' && (
            <FollowList
              whose={top.whose}
              filter={top.filter}
              onFilter={(f) => setStack((x) => [...x.slice(0, -1), { ...top, filter: f }])}
              onOpenCreator={openCreator}
              onDiscover={() => goTab('discover')}
            />
          )}
          {top?.type === 'insights' && <div className="fl2__old"><Stats /></div>}
          {top?.type === 'thread' && <Conversation from={top.from} />}

          {!top && tab === 'feed' && <Feed seenAtOpen={seenAtOpen} onOpenPost={openPost} onOpenCreator={openCreator} onOpenOffers={() => goTab('offers')} />}
          {!top && tab === 'discover' && <Discover onOpenCreator={openCreator} />}
          {!top && tab === 'offers' && <div className="fl2__old"><Offers /></div>}
          {!top && tab === 'inbox' && <Inbox onOpenThread={openThread} />}
          {!top && tab === 'profile' && <ProfileScreen id={ME} onOpenPost={openPost} onOpenList={openList} onOpenRelationship={() => {}} onOpenInsights={() => push({ type: 'insights' })} />}
        </div>
        {top?.type === 'thread' && <Replies from={top.from} />}
      </div>

      {profileId && <RelPanel id={profileId} open={relOpen} hidden={relHidden} closing={relClosing} onClose={() => closeRel()} onOpenThread={openThread} onHangout={(id) => onOpen({ id: 'action', tab: 'hangouts', person: id })} />}
    </div>
  );
}
