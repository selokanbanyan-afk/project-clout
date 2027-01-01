// PEOPLE: Discover, follow lists and profiles.
// A profile holds everything about a person on one screen: follow, message,
// hang out and collab are one tap each, and Posts | Relationship switches the
// lower half. (The separate relationship window beside Flaunt is gone.)

import { tx } from '../../text/language';
import { term } from '../../text/terms';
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
import { playerBio } from '../../game/mainStory';
import { storiesWith } from '../../game/characterStories';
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
      <label className="fz-search"><Icon name="search" size={16} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx('Search creators you\'ve met', 'Cari kreator yang pernah kamu temui')} aria-label={tx('Search creators you\'ve met', 'Cari kreator yang pernah kamu temui')} /></label>
      {!q.trim() && <div className="fz-chips" role="tablist" aria-label={tx('Show', 'Tampilkan')}>{['For you', ...niches].map((n) => <button key={n} type="button" role="tab" aria-selected={pick === n} className={pick === n ? 'is-on' : ''} onClick={() => setPick(n)}>{n === 'For you' ? tx('For you', 'Untukmu') : term(n)}</button>)}</div>}
      {rows.length ? <div className="fz-list">{rows.map((r) => <PersonRow key={r.id} state={state} id={r.id} why={r.why} onOpen={onOpenCreator} />)}</div>
        : <Empty title={q.trim() ? `${tx('No match for', 'Tidak ketemu:')} “${q}”` : tx('Nobody new today', 'Belum ada orang baru hari ini')} line={q.trim() ? tx('Search only finds creators you\'ve met.', 'Cuma kreator yang pernah kamu temui yang bisa dicari.') : tx('Try a niche above.', 'Coba pilih niche di atas.')} />}
    </>
  );
}

export function FollowList({ whose, filter, onFilter, onOpenCreator, onDiscover }: { whose: string; filter: FollowFilter; onFilter: (f: FollowFilter) => void; onOpenCreator: (id: string) => void; onDiscover: () => void }) {
  const state = useGameState();
  const get = (f: FollowFilter) => followList(state, whose, f);
  const list = get(filter);
  return (
    <>
      <Switch label={tx('Show', 'Tampilkan')} value={filter} onChange={onFilter} options={(['followers', 'following', 'mutuals'] as const).map((f) => ({ key: f, label: { followers: tx('Followers', 'Followers'), following: tx('Following', 'Following'), mutuals: tx('Mutuals', 'Mutual') }[f], count: get(f).length }))} />
      {list.length ? <div className="fz-list">{list.map((c) => <PersonRow key={c.id} state={state} id={c.id} onOpen={onOpenCreator} />)}</div>
        : <Empty title={tx('No creators here yet', 'Belum ada kreator di sini')} line={tx('Follow a few you like. Some will follow you back.', 'Follow yang kamu suka. Beberapa akan follow balik.')}><Act kind="main" onClick={onDiscover}>{tx('Discover', 'Jelajahi')}</Act></Empty>}
      <p className="fz-note">{tx('These are the creators you\'ve met. Everyone else is your audience.', 'Ini kreator yang pernah kamu temui. Sisanya penontonmu.')}</p>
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
        <div><b>{n(counts.posts)}</b><span>{tx('Posts', 'Post')}</span></div>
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
  const bio = playerBio(state); // ADR-120: Chapter 2's last choice
  const posts = state.flaunt.feed.filter((x) => x.author === 'player' && x.kind !== 'headline').reverse();
  const pinned = [...posts].sort((a, b) => b.likes - a.likes).slice(0, PINNED_POSTS);
  return (
    <>
      <Head pic={<span className="pic pic--lg pic--avatar"><Avatar avatar={player.avatar} size="fill" /></span>} handle={player.handle} line={`${term(getTier(player))} · ${term(player.niche)} · ${getArchetype(player)}`} counts={myCounts(state)} onOpenList={(f) => onOpenList(ME, f)} end={<Act onClick={onEdit}>{tx('Edit', 'Edit')}</Act>} />
      {bio && <div className="fz-about"><p>{bio}</p></div>}
      <Switch label={tx('Show', 'Tampilkan')} value={view === 'insights' ? 'insights' : 'posts'} onChange={onView} options={[{ key: 'posts', label: tx('Posts', 'Post') }, { key: 'insights', label: tx('Stats', 'Statistik') }]} />
      {view === 'insights' ? <div className="fz-insights"><Stats /></div> : posts.length ? (
        <div className="fz-grid">
          {[...pinned, ...posts.filter((x) => !pinned.includes(x))].map((x) => (
            <button key={x.id} type="button" onClick={() => onOpenPost(x.id)} aria-label={tx('Open post', 'Buka post')}>
              {hasPicture(x) ? <PostPicture post={x} /> : <PlayerShot look={state.look} outfitIds={x.outfitIds} fallback={state.wardrobe.equipped} pose={x.rigPose} expression={x.expression} postId={x.id} />}
              {isVideoKind(x.kind) && <i className="vid__badge" aria-label="Video" />}
              {pinned.includes(x) && <i className="fz-pin" title={tx('Pinned', 'Disematkan')}><Icon name="pinned" size={16} /></i>}<span><Icon name="heart" size={16} />{formatCompact(x.likes)}</span>
            </button>
          ))}
        </div>
      ) : <Empty title={tx('No posts yet', 'Belum ada post')} line={tx('Your posts and how they did will show here.', 'Post-mu dan hasilnya akan muncul di sini.')}><Act kind="main" onClick={onMake}>{tx('Make post', 'Buat post')}</Act></Empty>}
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
  const tie = [p.mutual ? tx('Mutual', 'Mutual') : p.followsMe ? tx('Follows you', 'Follow kamu') : null, p.followedBy.length ? `${tx('Followed by', 'Di-follow')} ${p.followedBy[0].handle}${p.followedBy.length > 1 ? ` +${p.followedBy.length - 1}` : ''}` : null].filter(Boolean).join(' · ');
  return (
    <>
      <Head pic={<PersonPic id={id} large />} handle={p.creator.handle} line={`${p.tier} · ${p.niche} · ${p.archetype}`} counts={p} onOpenList={(f) => onOpenList(id, f)} end={<Follow state={state} id={id} />} />
      <div className="fz-about">
        <p>{p.creator.bio}</p>
        <div className="fz-about__line">
          <button type="button" className={`fz-bond is-${bondTone(r.score)}`} onClick={() => onView('bond')} title={r.next}><Icon name="bond" size={16} />{r.role === 'rival' ? tx('Rival', 'Rival') : r.role === 'bestFriend' ? tx('Best friend', 'Sahabat') : term(r.level)} {r.score > 0 ? '+' : ''}{r.score}</button>
          {tie && <span>{tie}</span>}{body && <Gender body={body} />}
        </div>
      </div>
      <div className="fz-dos">
        <Do icon="message" name={tx('Message', 'Pesan')} sub={thread ? tx('Open chat', 'Buka chat') : tx('None yet', 'Belum ada')} onClick={thread ? () => onOpenThread(id) : undefined} tip={thread ? undefined : tx('They have to write first', 'Tunggu pesannya dulu')} />
        <Do icon="bond" name={tx('Hang out', 'Nongkrong')} sub={ODDS_WORDS[hang]} tone={hang} onClick={() => onHangout(id)} />
        {favour && <Do icon={favour.def.icon} name={favour.def.name} sub={favour.why ?? tx('Ask a favor', 'Minta tolong')} tone={favour.ready ? 'yes' : undefined} tip={favour.ready ? favour.def.does : `${favour.def.does} · ${favour.why}`} onClick={favour.ready ? () => setAsking(true) : undefined} />}
        {r.readyToCollab ? <Do icon="star" name="Collab" sub={`${tx('Agreed · by day', 'Setuju · paling lambat hari ')} ${state.flaunt.collab!.untilDay}`} tone="yes" onClick={onMake} />
          : r.collab && <Do icon="star" name="Collab" sub={r.collab.words} tone={r.collab.kind} tip={r.collab.reason} onClick={r.collab.kind === 'locked' ? undefined : () => requestCollab(id)} />}
      </div>
      {asking && <FavourWindow id={id} onClose={() => setAsking(false)} />}
      {p.request.kind !== 'none' && (
        <div className="fz-list"><Row pic={<Badge icon="follow_request" />} title={tx('Ask for a follow back', 'Minta follow balik')} sub={p.request.kind === 'available' ? tx('You can ask once', 'Cuma bisa minta sekali') : p.request.kind === 'sent' ? `${tx('Sent Day', 'Terkirim Hari')} ${p.request.day}` : tx('Not now', 'Belum bisa')}
          end={p.request.kind === 'available' ? <Act onClick={() => requestFollowBack(id)}>{tx('Ask', 'Minta')}</Act> : <span className="fz-state">{p.request.kind === 'sent' ? tx('Waiting', 'Menunggu') : `${tx('Day', 'Hari')} ${p.request.retryDay}`}</span>} /></div>
      )}
      <Switch label={tx('Show', 'Tampilkan')} value={view === 'bond' ? 'bond' : 'posts'} onChange={onView} options={[{ key: 'posts', label: tx('Posts', 'Post') }, { key: 'bond', label: tx('Relationship', 'Hubungan') }]} />
      {view === 'bond' ? <Bond id={id} /> : posts.length ? (
        <div className="fz-grid">{posts.map((x) => <button key={x.id} type="button" onClick={() => onOpenPost(x.id)} aria-label={tx('Open post', 'Buka post')}>{hasPicture(x) ? <PostPicture post={x} /> : <PersonShot id={id} postId={x.id} kind={x.kind} />}{isVideoKind(x.kind) && <i className="vid__badge" aria-label="Video" />}<span><Icon name="heart" size={16} />{formatCompact(x.likes)}</span></button>)}</div>
      ) : <Empty title={tx('No posts this week', 'Tidak ada post minggu ini')} line={tx('Flaunt keeps the last 7 days.', 'Flaunt hanya menyimpan 7 hari terakhir.')} />}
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
          <Row pic={<Badge icon="heart" />} title={tx('Together', 'Pacaran')} sub={`${tx('Since Day', 'Sejak Hari')} ${rom.since} · ${rom.public ? tx('public', 'sudah go public') : tx('private', 'diam-diam')}`} end={!rom.public && <Act kind="main" onClick={() => askConfirm({ title: tx('Go public?', 'Go public?'), body: tx('You post a photo of the two of you. It brings fans, some haters, and Obsession Heat.', 'Kamu posting foto kalian berdua. Fans bertambah, haters juga, dan Heat Obsession naik.'), confirm: tx('Post it', 'Posting'), keep: tx('Not yet', 'Nanti dulu'), onConfirm: goPublic })}>{tx('Go public', 'Go public')}</Act>} />
          <Row pic={<Badge icon="close" />} title={tx('Break up', 'Putus')} sub={tx('Your bond drops', 'Kedekatan turun')} end={<Act onClick={() => askConfirm({ title: tx('Break up?', 'Yakin putus?'), body: tx('Your bond drops, and they will message you about it.', 'Kedekatan turun, dan dia akan mengirimimu pesan soal ini.'), confirm: tx('Break up', 'Putus'), keep: tx('Stay together', 'Tetap bersama'), onConfirm: breakUp })}>{tx('Break up', 'Putus')}</Act>} />
        </div>
      ) : rom.sparks[id] !== undefined && (
        <div className="fz-list"><Row pic={<Badge icon="heart" />} title={tx('Ask to be a couple', 'Ajak jadian')} sub={official.allowed ? ODDS_WORDS[oddsOf(official.decline)] : official.why} end={official.allowed ? <Act kind="main" onClick={() => askOfficial(id)}>{tx('Ask', 'Ajak')}</Act> : <span className="fz-state">{tx('Not yet', 'Belum')}</span>} /></div>
      )}
      {who && (
        <section className="fz-block fz-who"><h3><Icon name={who.icon} size={20} />{term(who.id)}</h3><p>{who.line}</p>
          <ul>{standsOut(id).map((x) => <li key={x.id} className={x.good ? 'is-up' : 'is-down'} title={`${LEANS[x.id].name}: ${x.up ? tx('more than most', 'lebih dari kebanyakan orang') : tx('less than most', 'kurang dari kebanyakan orang')}`}><Icon name={LEANS[x.id].icon} size={16} />{LEANS[x.id].name}<b>{x.up ? '▲' : '▼'}</b><span className="visually-hidden">{x.up ? tx('more than most', 'lebih dari kebanyakan orang') : tx('less than most', 'kurang dari kebanyakan orang')}</span></li>)}</ul>
        </section>
      )}
      <section className="fz-block"><h3>{tx('Right now', 'Saat ini')}</h3><p className="fz-quote">{r.rightNow}</p></section>
      {storiesWith(state, id).map((s) => (
        <section key={s.id} className="fz-block"><h3>{s.title}</h3>
          <ul className="fz-facts"><li><span>{s.line}</span><b>{s.done}/{s.parts}</b></li></ul>
        </section>
      ))}
      <section className="fz-block"><h3>{tx('Shared history', 'Riwayat kalian')}</h3>
        {r.history.length ? <ul className="fz-facts">{r.history.map((h, i) => <li key={i}><span>{tx('Day', 'Hari')} {h.day} · {h.text}</span>{h.delta !== 0 && <b className={h.delta >= 0 ? 'is-up' : 'is-down'}>{h.delta >= 0 ? '+' : '−'}{Math.abs(h.delta)}</b>}</li>)}</ul> : <p>{tx('Nothing yet. Collabs, hangouts and replies count the most.', 'Belum ada. Collab, nongkrong, dan balasan paling berpengaruh.')}</p>}
      </section>
    </div>
  );
}
