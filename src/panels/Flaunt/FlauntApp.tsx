// ─────────────────────────────────────────────────────────────
// FLAUNT (reworked in ADR-048): the same app with a shorter path to everything.
//
//   Four tabs: Feed · Discover · Inbox (Messages | Offers) · Profile (Posts | Insights).
//   One bar at the top: the tabs, or Back and where you are. Never both.
//   Nothing is more than two screens from a tab, and Back returns to the same
//   scroll position. Escape goes back one screen before it closes Flaunt.
//
// It only changes what is drawn: every action is the game's own command.
// ─────────────────────────────────────────────────────────────

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Icon, type IconName } from '../../components/Icon';
import { BackButton } from '../../components/BackButton';
import { PersonPic } from '../../character/PersonPic';
import { findCreator } from '../../data/creators';
import { findTrend } from '../../data/trends';
import { markFeedSeen } from '../../game/flaunt';
import { threads, unreadThreads } from '../../game/inbox';
import { acceptedOffers } from '../../game/selectors';
import { follows, ME } from '../../game/social';
import { Conversation, Replies } from './Inbox';
import './Flaunt.css';
import './social.css';
import './social-build.css';
import './flaunt-app.css';
import { OfferList, OfferSheet } from './Offers';
import { Discover, FollowList, Profile, type FollowFilter } from './People';
import { PostCard, PostScreen } from './Posts';
import { Act, Badge, Empty, Follow, PersonRow, Row, Switch } from './Rows';

type Tab = 'feed' | 'discover' | 'inbox' | 'profile';
type Screen = { type: 'post'; id: string } | { type: 'person'; id: string; view: string } | { type: 'list'; whose: string; filter: FollowFilter } | { type: 'thread'; from: string };

const TABS: { key: Tab; label: string; icon: IconName }[] = [
  { key: 'feed', label: 'Feed', icon: 'comment' }, { key: 'discover', label: 'Discover', icon: 'discover' },
  { key: 'inbox', label: 'Inbox', icon: 'inbox' }, { key: 'profile', label: 'Profile', icon: 'profile' },
];
/** Cards and buttons elsewhere still ask for the old places by name. */
const PLACES: Record<string, Tab> = { feed: 'feed', discover: 'discover', inbox: 'inbox', offers: 'inbox', profile: 'profile', mine: 'profile', stats: 'profile' };

export function FlauntApp({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const [tab, setTab] = useState<Tab>(PLACES[request.tab ?? 'feed'] ?? 'feed');
  const [inbox, setInbox] = useState<'messages' | 'offers'>(request.tab === 'offers' ? 'offers' : 'messages');
  const [mine, setMine] = useState(request.tab === 'stats' ? 'insights' : 'posts');
  // M13 (D1-6): Flaunt can open straight on a post.
  const [stack, setStack] = useState<Screen[]>(request.post ? [{ type: 'post', id: request.post }] : request.tab === 'inbox' && request.person ? [{ type: 'thread', from: request.person }] : []);
  const [offer, setOffer] = useState<string | null>(null);
  const [seenAtOpen] = useState(state.flaunt.seen);
  const body = useRef<HTMLDivElement>(null);
  const places = useRef<Record<string, number>>({});
  useEffect(() => { if (tab === 'feed') markFeedSeen(); }, [tab, state.flaunt.feed.length]);

  const top = stack[stack.length - 1];
  const key = top ? `${stack.length}:${top.type}:${'id' in top ? top.id : 'from' in top ? top.from : top.whose}` : `tab:${tab}`;
  // Every screen keeps its place: Back to the feed lands on the post you left.
  useLayoutEffect(() => { if (body.current && top?.type !== 'thread') body.current.scrollTop = places.current[key] ?? 0; }, [key]);
  const keep = () => { if (body.current) places.current[key] = body.current.scrollTop; };
  // v0.9: the new screen fades in from the side it comes from (forward from the right, Back from the left).
  const dir = useRef<'fwd' | 'back'>('fwd');
  const push = (s: Screen) => { dir.current = 'fwd'; keep(); places.current[`${stack.length + 1}:${s.type}:${'id' in s ? s.id : 'from' in s ? s.from : s.whose}`] = 0; setStack((x) => [...x, s]); };
  const back = () => { dir.current = 'back'; setStack((x) => x.slice(0, -1)); };
  const goTab = (t: Tab) => { dir.current = TABS.findIndex((x) => x.key === t) >= TABS.findIndex((x) => x.key === tab) && !top ? 'fwd' : 'back'; keep(); places.current[`tab:${t}`] = t === tab && !top ? 0 : places.current[`tab:${t}`] ?? 0; if (t === tab && !top && body.current) body.current.scrollTop = 0; setTab(t); setStack([]); };
  const swap = (s: Screen) => setStack((x) => [...x.slice(0, -1), s]);

  // v0.9: tapping Flaunt on the dock again goes back to the tab's first screen, or to its top.
  useEffect(() => {
    if (!request.reset) return;
    if (stack.length) { dir.current = 'back'; setStack([]); } else if (body.current) body.current.scrollTop = 0;
  }, [request.reset]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!stack.length) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); back(); } };
    // On document: a window in front (Modal) listens on window, so it gets the key first.
    document.addEventListener('keydown', esc, true);
    return () => document.removeEventListener('keydown', esc, true);
  }, [stack.length]);

  const openCreator = (id: string) => (id === ME ? goTab('profile') : push({ type: 'person', id, view: 'posts' }));
  const make = () => onOpen({ id: 'action', tab: 'content' });
  const post = { onOpenPost: (id: string) => push({ type: 'post', id }), onOpenCreator: openCreator, onSeeOffer: setOffer };
  const profile = { ...post, onOpenList: (whose: string, filter: FollowFilter) => push({ type: 'list', whose, filter }), onOpenThread: (from: string) => push({ type: 'thread', from }), onHangout: (id: string) => onOpen({ id: 'action', tab: 'hangouts', person: id }), onMake: make, onEdit: () => onOpen({ id: 'profile' }) };
  const unread = unreadThreads(state);
  const due = acceptedOffers(state).length;
  // Back names where it goes: the screen before, or the tab.
  const under = stack[stack.length - 2];
  const backTo = !under ? TABS.find((t) => t.key === tab)?.label ?? 'Back'
    : under.type === 'post' ? 'Post' : under.type === 'list' ? 'People' : findCreator(under.type === 'thread' ? under.from : under.id)?.handle ?? 'Back';
  const who = top?.type === 'person' ? top.id : top?.type === 'thread' ? top.from : null;

  return (
    <div className="flaunt sx fz">
      {top ? (
        <div className="fz-top fz-top--back">
          <BackButton className="fz-back" to={backTo} onBack={back} />
          {top.type === 'thread' ? <button type="button" className="fz-where" onClick={() => push({ type: 'person', id: top.from, view: 'posts' })} title="Open profile"><PersonPic id={top.from} /><b>{findCreator(top.from)?.handle}</b></button>
            : <b className="fz-where">{who ? findCreator(who)?.handle : top.type === 'list' ? (top.whose === ME ? 'Your people' : findCreator(top.whose)?.handle) : 'Post'}</b>}
        </div>
      ) : (
        <nav className="fz-top" aria-label="Flaunt sections">
          {TABS.map((t) => <button key={t.key} type="button" className={tab === t.key ? 'is-on' : ''} data-tut={`flaunt.tab.${t.key}`} aria-current={tab === t.key ? 'page' : undefined} onClick={() => goTab(t.key)}><Icon name={t.icon} size={16} /><span>{t.label}</span>{t.key === 'inbox' && unread + due > 0 && <i aria-label={`${unread + due} waiting`}>{unread + due}</i>}</button>)}
        </nav>
      )}
      <div ref={body} key={key} className="fz-body" data-dir={dir.current} onScroll={(e) => { places.current[key] = e.currentTarget.scrollTop; }}>
        {top?.type === 'post' ? <PostScreen id={top.id} {...post} />
          : top?.type === 'person' ? <Profile id={top.id} view={top.view} onView={(view) => swap({ ...top, view })} {...profile} />
          : top?.type === 'list' ? <FollowList whose={top.whose} filter={top.filter} onFilter={(filter) => swap({ ...top, filter })} onOpenCreator={openCreator} onDiscover={() => goTab('discover')} />
          : top?.type === 'thread' ? <Conversation from={top.from} />
          : tab === 'feed' ? <Feed seenAtOpen={seenAtOpen} onMake={make} {...post} />
          : tab === 'discover' ? <Discover onOpenCreator={openCreator} />
          : tab === 'profile' ? <Profile id={ME} view={mine} onView={setMine} {...profile} />
          : (
            <>
              <Switch label="Show" value={inbox} onChange={setInbox} options={[{ key: 'messages', label: 'Messages', count: unread }, { key: 'offers', label: 'Offers', count: due }]} />
              {inbox === 'offers' ? <OfferList onSee={setOffer} onMake={make} /> : <Messages onOpenThread={profile.onOpenThread} />}
            </>
          )}
      </div>
      {top?.type === 'thread' && <Replies from={top.from} />}
      {offer && <OfferSheet id={offer} onClose={() => setOffer(null)} onMake={make} />}
    </div>
  );
}

function Messages({ onOpenThread }: { onOpenThread: (from: string) => void }) {
  const list = threads(useGameState());
  if (!list.length) return <Empty title="No messages yet" line="Creators write to you here. You answer by picking a reply." />;
  return (
    <div className="fz-list">
      {list.map((t) => <Row key={t.from} tut={t.last.kind === 'tutorialInvite' && !t.last.picked ? 'inbox.thread' : undefined} pic={<PersonPic id={t.from} />} title={findCreator(t.from)?.handle ?? t.from} sub={t.last.answer ?? t.last.text} tone={t.unread ? 'new' : undefined} onOpen={() => onOpenThread(t.from)} end={<span className="fz-state">{t.unread && <i aria-label="Unread" />}Day {t.last.day}</span>} />)}
    </div>
  );
}

type FeedProps = { seenAtOpen: number; onMake: () => void; onOpenPost: (id: string) => void; onOpenCreator: (id: string) => void; onSeeOffer: (id: string) => void };

function Feed({ seenAtOpen, onMake, ...post }: FeedProps) {
  const state = useGameState();
  const [all, setAll] = useState(false);
  const { trend, player } = state;
  const def = trend.tag ? findTrend(player.niche, trend.tag) : undefined;
  const moments = (state.social.moments ?? []).filter((m) => m.day >= player.day - 1 && findCreator(m.who));
  const items = state.flaunt.feed.map((p, i) => ({ p, isNew: i >= seenAtOpen })).filter(({ p }) => p.day >= player.day - 7 && p.kind !== 'trend').reverse();
  const firstOld = items.findIndex((i) => !i.isNew);
  const latest = moments[0];
  const verb = latest && (latest.kind === 'followed' ? 'followed you' : 'followed you back');
  return (
    <>
      {(trend.tag || latest) && (
        <div className="fz-list">
          {trend.tag && <Row pic={<Badge icon="trend" />} title={`#${trend.tag} is trending`} sub={def?.kind === 'style' ? `Wear a ${trend.tag} outfit to reach further` : def ? `Post about ${def.main}` : 'Match it to reach further'} end={<Act kind="main" onClick={onMake}>Make post</Act>} />}
          {latest && <Row pic={<PersonPic id={latest.who} />} title={findCreator(latest.who)?.handle} sub={moments.length > 1 ? `${verb} · and ${moments.length - 1} more` : verb} onOpen={() => (moments.length > 1 ? setAll(!all) : post.onOpenCreator(latest.who))}
            end={moments.length > 1 ? <Act onClick={() => setAll(!all)}>{all ? 'Hide' : 'Show all'}</Act> : !follows(state, ME, latest.who) && <Follow state={state} id={latest.who} />} />}
          {all && moments.map((m) => <PersonRow key={m.id} state={state} id={m.who} why={`${m.kind === 'followed' ? 'Followed you' : 'Followed you back'} · Day ${m.day}`} onOpen={post.onOpenCreator} />)}
        </div>
      )}
      {items.map(({ p }, i) => <div key={p.id} className="fz-item">{i === firstOld && i > 0 && <p className="fz-note">You're up to date. Older posts below</p>}<PostCard post={p} {...post} /></div>)}
    </>
  );
}
