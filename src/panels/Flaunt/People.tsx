// PEOPLE: Discover, follow lists and profiles.
// A profile holds everything about a person on one screen: follow, message,
// hang out and collab are one tap each, and Posts | Relationship switches the
// lower half. (The separate relationship window beside Flaunt is gone.)

import { useState, type ReactNode } from 'react';
import { useGameState } from '../../app/useGameState';
import { isVideoKind } from '../../data/videoClips';
import { Avatar } from '../../components/Avatar';
import { askConfirm } from '../../components/ConfirmDialog';
import { Gender } from '../../components/GenderIcon';
import { FavourWindow } from '../../components/FavourCard';
import { Icon, type IconName } from '../../components/Icon';
import { PersonPic, PersonShot, PlayerShot } from '../../character/PersonPic';
import { PostPicture, hasPicture } from '../../world/PostPicture';
import { PINNED_POSTS } from '../../config/flauntConfig';
import { NICHES } from '../../data/niches';
import { personBody } from '../../data/people';
import { ODDS_LINES, ODDS_WORDS } from '../../data/socialLines';
import { favourOf } from '../../game/favours';
import { requestCollab } from '../../game/flaunt';
import { askOfficial, breakUp, goPublic, hangoutDecline, officialOdds, romanceOf } from '../../game/hangouts';
import { requestFollowBack } from '../../game/network';
import { personalityOf, standsOut } from '../../game/personality';
import { LEANS } from '../../data/personalities';
import { getArchetype, getTier } from '../../game/selectors';
import { levelAtLeast } from '../../game/hangouts';
import { ME } from '../../game/social';
import { creatorsInNiche, followList, myCounts, peopleYouMayKnow, profileOf, relationshipOf, searchKnown } from '../../game/socialView';
import { BondBar, bondTone } from './socialBits';
import { Stats } from './Stats';
import { formatCompact } from '../../utils/format';
import { Act, Empty, Follow, PersonRow, Row, Badge, Switch } from './Rows';

export type FollowFilter = 'followers' | 'following' | 'mutuals';

export function Discover({ onOpenCreator }: { onOpenCreator: (id: string) => void }) {
  const state = useGameState();
  const [q, setQ] = useState('');
  const niches = [state.player.niche, ...NICHES.map((n) => n.id).filter((n) => n !== state.player.niche)].filter((n) => creatorsInNiche(state, n).length);
  const [pick, setPick] = useState('For you');
  const rows: { id: string; why?: string }[] = q.trim() ? searchKnown(state, q) : pick === 'For you' ? peopleYouMayKnow(state) : creatorsInNiche(state, pick);
  return (
    <>
      <label className="fz-search"><Icon name="search" size={16} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search creators you've met" aria-label="Search creators you've met" /></label>
      {!q.trim() && <div className="fz-chips" role="tablist" aria-label="Show">{['For you', ...niches].map((n) => <button key={n} type="button" role="tab" aria-selected={pick === n} className={pick === n ? 'is-on' : ''} onClick={() => setPick(n)}>{n}</button>)}</div>}
      {rows.length ? <div className="fz-list">{rows.map((r) => <PersonRow key={r.id} state={state} id={r.id} why={r.why} onOpen={onOpenCreator} />)}</div>
        : <Empty title={q.trim() ? `No match for “${q}”` : 'Nobody new today'} line={q.trim() ? "Search finds creators you've met." : 'Try a niche above.'} />}
    </>
  );
}

export function FollowList({ whose, filter, onFilter, onOpenCreator, onDiscover }: { whose: string; filter: FollowFilter; onFilter: (f: FollowFilter) => void; onOpenCreator: (id: string) => void; onDiscover: () => void }) {
  const state = useGameState();
  const get = (f: FollowFilter) => followList(state, whose, f);
  const list = get(filter);
  return (
    <>
      <Switch label="Show" value={filter} onChange={onFilter} options={(['followers', 'following', 'mutuals'] as const).map((f) => ({ key: f, label: f[0].toUpperCase() + f.slice(1), count: get(f).length }))} />
      {list.length ? <div className="fz-list">{list.map((c) => <PersonRow key={c.id} state={state} id={c.id} onOpen={onOpenCreator} />)}</div>
        : <Empty title="No creators here yet" line="Follow creators you like, and some will follow back."><Act kind="main" onClick={onDiscover}>Discover</Act></Empty>}
      <p className="fz-note">Only creators you've met are listed. The rest is the audience.</p>
    </>
  );
}

const n = (v: number) => (v < 100_000 ? v.toLocaleString('en-US') : formatCompact(v));

function Head({ pic, handle, line, end, counts, onOpenList }: { pic: ReactNode; handle: string; line: ReactNode; end: ReactNode; counts: { followers: number; following: number; posts: number }; onOpenList: (f: FollowFilter) => void }) {
  return (
    <>
      <div className="fz-head">{pic}<div className="fz-head__id"><h2>{handle}</h2><span>{line}</span></div>{end}</div>
      <div className="fz-tiles">
        <button type="button" onClick={() => onOpenList('followers')}><b>{n(counts.followers)}</b><span>Followers</span></button>
        <button type="button" onClick={() => onOpenList('following')}><b>{n(counts.following)}</b><span>Following</span></button>
        <div><b>{n(counts.posts)}</b><span>Posts</span></div>
      </div>
    </>
  );
}

const oddsOf = (decline: number) => (decline <= ODDS_LINES.yes ? 'yes' : decline >= ODDS_LINES.no ? 'no' : 'maybe');

/** One thing to do with someone: icon, name, and the odds (or what it needs) underneath. */
function Do({ icon, name, sub, tone, onClick, tip }: { icon: IconName; name: string; sub: string; tone?: string; onClick?: () => void; tip?: string }) {
  return <button type="button" className={`fz-do ${tone ? `is-${tone}` : ''}`} disabled={!onClick} onClick={onClick} title={tip ?? sub}><Icon name={onClick ? icon : 'lock'} size={16} /><b>{name}</b><span>{sub}</span></button>;
}

type ProfileProps = {
  id: string; view: string; onView: (v: string) => void;
  onOpenPost: (id: string) => void; onOpenList: (whose: string, f: FollowFilter) => void; onOpenThread: (id: string) => void;
  onHangout: (id: string) => void; onMake: () => void; onEdit: () => void;
};

export function Profile(p: ProfileProps) { return p.id === ME ? <Mine {...p} /> : <Theirs {...p} />; }

function Mine({ view, onView, onOpenPost, onOpenList, onEdit, onMake }: ProfileProps) {
  const state = useGameState();
  const { player } = state;
  const posts = state.flaunt.feed.filter((x) => x.author === 'player' && x.kind !== 'headline').reverse();
  const pinned = [...posts].sort((a, b) => b.likes - a.likes).slice(0, PINNED_POSTS);
  return (
    <>
      <Head pic={<span className="pic pic--lg pic--avatar"><Avatar avatar={player.avatar} size="fill" /></span>} handle={player.handle} line={`${getTier(player)} · ${player.niche} · ${getArchetype(player)}`} counts={myCounts(state)} onOpenList={(f) => onOpenList(ME, f)} end={<Act onClick={onEdit}>Edit</Act>} />
      <Switch label="Show" value={view === 'insights' ? 'insights' : 'posts'} onChange={onView} options={[{ key: 'posts', label: 'Posts' }, { key: 'insights', label: 'Insights' }]} />
      {view === 'insights' ? <div className="fz-insights"><Stats /></div> : posts.length ? (
        <div className="fz-grid">
          {[...pinned, ...posts.filter((x) => !pinned.includes(x))].map((x) => (
            <button key={x.id} type="button" onClick={() => onOpenPost(x.id)} aria-label="Open post">
              {hasPicture(x) ? <PostPicture post={x} /> : <PlayerShot look={state.look} outfitIds={x.outfitIds} fallback={state.wardrobe.equipped} pose={x.rigPose} expression={x.expression} postId={x.id} />}
              {isVideoKind(x.kind) && <i className="vid__badge" aria-label="Video" />}
              {pinned.includes(x) && <i className="fz-pin" title="Pinned"><Icon name="pinned" size={16} /></i>}<span><Icon name="heart" size={16} />{formatCompact(x.likes)}</span>
            </button>
          ))}
        </div>
      ) : <Empty title="No posts yet" line="Your posts and their results show here."><Act kind="main" onClick={onMake}>Make post</Act></Empty>}
    </>
  );
}

function Theirs({ id, view, onView, onOpenPost, onOpenList, onOpenThread, onHangout, onMake }: ProfileProps) {
  const state = useGameState();
  const p = profileOf(state, id);
  const r = relationshipOf(state, id);
  const posts = state.flaunt.feed.filter((x) => x.author === id && x.kind !== 'trend').reverse();
  const body = personBody(id);
  const thread = (state.social.inbox ?? []).some((m) => m.from === id);
  const favour = favourOf(state, id);
  const [asking, setAsking] = useState(false);
  const hang = oddsOf(hangoutDecline(state, id));
  const tie = [p.mutual ? 'Mutual' : p.followsMe ? 'Follows you' : null, p.followedBy.length ? `Followed by ${p.followedBy[0].handle}${p.followedBy.length > 1 ? ` +${p.followedBy.length - 1}` : ''}` : null].filter(Boolean).join(' · ');
  return (
    <>
      <Head pic={<PersonPic id={id} large />} handle={p.creator.handle} line={`${p.tier} · ${p.niche} · ${p.archetype}`} counts={p} onOpenList={(f) => onOpenList(id, f)} end={<Follow state={state} id={id} />} />
      <div className="fz-about">
        <p>{p.creator.bio}</p>
        <div className="fz-about__line">
          <button type="button" className={`fz-bond is-${bondTone(r.score)}`} onClick={() => onView('bond')} title={r.next}><Icon name="bond" size={16} />{r.role === 'rival' ? 'Rival' : r.role === 'bestFriend' ? 'Best friend' : r.level} {r.score > 0 ? '+' : ''}{r.score}</button>
          {tie && <span>{tie}</span>}{body && <Gender body={body} />}
        </div>
      </div>
      <div className="fz-dos">
        <Do icon="message" name="Message" sub={thread ? 'Open chat' : 'None yet'} onClick={thread ? () => onOpenThread(id) : undefined} tip={thread ? undefined : 'They write first'} />
        <Do icon="bond" name="Hang out" sub={ODDS_WORDS[hang]} tone={hang} onClick={() => onHangout(id)} />
        {favour && <Do icon={favour.def.icon} name={favour.def.name} sub={favour.why ?? 'Ask a favour'} tone={favour.ready ? 'yes' : undefined} tip={favour.ready ? favour.def.does : `${favour.def.does} · ${favour.why}`} onClick={favour.ready ? () => setAsking(true) : undefined} />}
        {r.readyToCollab ? <Do icon="star" name="Collab" sub={`Agreed · by Day ${state.flaunt.collab!.untilDay}`} tone="yes" onClick={onMake} />
          : r.collab && <Do icon="star" name="Collab" sub={r.collab.words} tone={r.collab.kind} tip={r.collab.reason} onClick={r.collab.kind === 'locked' ? undefined : () => requestCollab(id)} />}
      </div>
      {asking && <FavourWindow id={id} onClose={() => setAsking(false)} />}
      {p.request.kind !== 'none' && (
        <div className="fz-list"><Row pic={<Badge icon="follow_request" />} title="Follow-back request" sub={p.request.kind === 'available' ? 'You can ask once' : p.request.kind === 'sent' ? `Sent Day ${p.request.day}` : 'Not now'}
          end={p.request.kind === 'available' ? <Act onClick={() => requestFollowBack(id)}>Ask</Act> : <span className="fz-state">{p.request.kind === 'sent' ? 'Waiting' : `Day ${p.request.retryDay}`}</span>} /></div>
      )}
      <Switch label="Show" value={view === 'bond' ? 'bond' : 'posts'} onChange={onView} options={[{ key: 'posts', label: 'Posts' }, { key: 'bond', label: 'Relationship' }]} />
      {view === 'bond' ? <Bond id={id} /> : posts.length ? (
        <div className="fz-grid">{posts.map((x) => <button key={x.id} type="button" onClick={() => onOpenPost(x.id)} aria-label="Open post">{hasPicture(x) ? <PostPicture post={x} /> : <PersonShot id={id} postId={x.id} kind={x.kind} />}{isVideoKind(x.kind) && <i className="vid__badge" aria-label="Video" />}<span><Icon name="heart" size={16} />{formatCompact(x.likes)}</span></button>)}</div>
      ) : <Empty title="No posts this week" line="The feed keeps the last 7 days." />}
    </>
  );
}

/** The private side: bond, romance, what they think, and shared history. */
function Bond({ id }: { id: string }) {
  const state = useGameState();
  const r = relationshipOf(state, id);
  const rom = romanceOf(state);
  const official = officialOdds(state, id);
  // ADR-090: who they are shows once the two of you have met properly.
  const who = r.role || levelAtLeast(r.score, 'Acquainted') ? personalityOf(id) : undefined;
  return (
    <div className="fz-bondview">
      <section className="fz-block"><h3>{r.level}</h3><BondBar score={r.score} /><p>{r.next}</p>{r.stance && <p><b>{r.stance[0].toUpperCase() + r.stance.slice(1)}</b> · {r.stanceLine}</p>}</section>
      {rom.partner === id ? (
        <div className="fz-list">
          <Row pic={<Badge icon="heart" />} title="Together" sub={`Since Day ${rom.since} · ${rom.public ? 'public' : 'private'}`} end={!rom.public && <Act kind="main" onClick={() => askConfirm({ title: 'Go public?', body: 'A couple post. Shippers bring fans and Obsession Heat; some people bring haters.', confirm: 'Post it', keep: 'Not yet', onConfirm: goPublic })}>Go public</Act>} />
          <Row pic={<Badge icon="close" />} title="End it" sub="Your bond drops" end={<Act onClick={() => askConfirm({ title: 'End it?', body: 'Your bond drops and they write to you.', confirm: 'End it', keep: 'Stay together', onConfirm: breakUp })}>End it</Act>} />
        </div>
      ) : rom.sparks[id] !== undefined && (
        <div className="fz-list"><Row pic={<Badge icon="heart" />} title="Ask to be official" sub={official.allowed ? ODDS_WORDS[oddsOf(official.decline)] : official.why} end={official.allowed ? <Act kind="main" onClick={() => askOfficial(id)}>Ask</Act> : <span className="fz-state">Not yet</span>} /></div>
      )}
      {who && (
        <section className="fz-block fz-who"><h3><Icon name={who.icon} size={20} />{who.id}</h3><p>{who.line}</p>
          <ul>{standsOut(id).map((x) => <li key={x.id} className={x.good ? 'is-up' : 'is-down'} title={`${LEANS[x.id].name}: ${x.up ? 'more' : 'less'} than most`}><Icon name={LEANS[x.id].icon} size={16} />{LEANS[x.id].name}<b>{x.up ? '▲' : '▼'}</b><span className="visually-hidden">{x.up ? 'more than most' : 'less than most'}</span></li>)}</ul>
        </section>
      )}
      <section className="fz-block"><h3>Right now</h3><p className="fz-quote">{r.rightNow}</p></section>
      <section className="fz-block"><h3>Shared history</h3>
        {r.history.length ? <ul className="fz-facts">{r.history.map((h, i) => <li key={i}><span>Day {h.day} · {h.text}</span><b className={h.delta >= 0 ? 'is-up' : 'is-down'}>{h.delta >= 0 ? '+' : '−'}{Math.abs(h.delta)}</b></li>)}</ul> : <p>Nothing yet. Collabs, hangouts and replies count most.</p>}
      </section>
    </div>
  );
}
