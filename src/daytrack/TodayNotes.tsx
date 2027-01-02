// ─────────────────────────────────────────────────────────────
// TODAY'S NOTES (v0.6; its own file since ADR-115): the notification
// cards, one small window each. They only show state the game already
// has and open the panel that owns it:
//   events waiting · a special action open · a brand deal to deliver ·
//   today's trend · the next goal · brand offers open to you
//
// Wide screens: a column under the Today card (DayPanel).
// Phones: a small Today button in the Studio. It counts the cards that
// want something, and names a new one for a moment when it arrives; a tap
// shows all of them in a window. The Studio has the height they took.
// ─────────────────────────────────────────────────────────────

import { activeTrends } from '../game/trendsNow';
import { useGameState } from '../app/useGameState';
import { Icon, type IconName } from '../components/Icon';
import type { PanelRequest } from '../app/panelTypes';
import { SPECIALS } from '../data/actions';
import { OFFERS, findBrand } from '../data/creators';
import { nicheLabel } from '../data/niches';
import { findTrend } from '../data/trends';
import { questViews } from '../game/mainStory';
import { useGoalDone } from '../components/GoalPop';
import { openGoals } from '../game/progress';
import { townFind } from '../game/townFinds';
import { STORE_NAMES } from '../panels/Map/MapPanel';
import { savingFor } from '../game/saving';
import { GoalBar } from '../components/GoalBar';
import { threads } from '../game/inbox';
import { useMorning } from './morningState';
import { newsOpen } from '../game/morningNews';
import { tutorialActive } from '../game/tutorial';
import { findCreator } from '../data/creators';
import { findPerson } from '../data/people';
import { findSpot } from '../data/hangouts';
import { openQuest, questTask } from '../game/quests';
import { FAVOURS } from '../data/favours';
import { favourGot } from '../game/favours';
import { CARRIES } from '../data/slots';
import { carryName, carryNow } from '../game/slots';
import { liveFavour, rivalPerson } from '../game/social';
import { rivalHere, rivalPlan, rivalWhen } from '../game/rivalMove';
import { findLocation } from '../data/locations';
import { comingTrendDay, hasReachedTier, slotsLeft, tierProgress, nextTrendDay } from '../game/selectors';
import type { GameState } from '../game/types';
import { Children, cloneElement, useEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { Modal } from '../components/Modal';
import { formatMoney, formatNumber } from '../utils/format';
import { showPart } from '../components/partTopic';
import { findPart } from '../data/features';
import { goalClosedBy, lockLine, nextParts, openedToday, partLock, partOpen, trendFrom } from '../game/features';
import { tx } from '../text/language';
import { term } from '../text/terms';
/** "Fashion posts with a Y2K outfit fit best" (a style trend) or "Posts about … fit best" (a topic). */
function trendLine(state: GameState, tag = state.trend.tag): string {
  const def = findTrend(state.player.niche, tag);
  if (!def) return tx('Matching posts reach more people', 'Post yang cocok menjangkau lebih banyak orang');
  const main = def.main === 'y2k' ? 'Y2K' : term(def.main);
  return def.kind === 'style' ? tx(`${nicheLabel(def.niche)} posts in ${main} outfits do best`, `Post ${nicheLabel(def.niche)} dengan outfit ${main} hasilnya paling bagus`) : tx(`${nicheLabel(def.niche)} posts about ${main} do best`, `Post ${nicheLabel(def.niche)} tentang ${main} hasilnya paling bagus`);
}

type NoteProps = { tone?: 'alert' | 'is-goal-done'; icon: IconName; cap: string; title: ReactNode; children?: ReactNode; onClick?: () => void; /** v0.9: shown after the column's first showing: arrives at once, without the stagger. */ late?: boolean; /** Its place in the list (the stagger). */ index?: number };
export type NoteCard = ReactElement<NoteProps>;

/** One notification card. A card with somewhere to go is a button; the rest are plain. */
function Note({ index = 0, tone, icon, cap, title, children, onClick, late }: NoteProps) {
  const body = (
    <>
      <span className="nic"><Icon name={icon} size={16} /></span>
      <span className="nb"><span className="cap">{cap}</span><b>{title}</b>{children}</span>
      {onClick && <span className="go" aria-hidden="true">›</span>}
    </>
  );
  const style = { ['--i' as string]: index } as CSSProperties;
  return onClick
    ? <button type="button" className={`ncard ${tone ?? ''} ${late ? 'late' : ''}`} style={style} onClick={onClick}>{body}</button>
    : <div className={`ncard ${tone ?? ''} ${late ? 'late' : ''}`} style={style}>{body}</div>;
}

/** Brand deals the player has to deliver (accepted one-offs with a due day, running contracts). */
function dealsToDeliver(state: GameState) {
  return OFFERS.filter((o) => { const s = state.flaunt.offers[o.id]?.status; return s === 'accepted' || s === 'active'; });
}
/** Offers the player could apply to today. */
function offersOpen(state: GameState) {
  return OFFERS.filter((o) => (state.flaunt.offers[o.id]?.status ?? 'open') === 'open' && hasReachedTier(state.player, o.minTier) && (state.flaunt.brandPausedUntil[o.brandId] ?? 0) <= state.player.day);
}


/**
 * Every card there is right now, the most pressing first. Called once (App), for both places. `done` is called when a
 * card is tapped, before it opens its panel.
 */
export function useTodayNotes(open: (request: PanelRequest) => void, done: () => void): NoteCard[] {
  const state = useGameState();
  const { eventQueue, specials, player, trend } = state;
  const left = slotsLeft(state);
  const onOpen = (r: PanelRequest) => { done(); open(r); };
  const explain = (id: Parameters<typeof showPart>[0]) => { done(); showPart(id); };
  const favours = (['raid', 'pass', 'pep'] as const).flatMap((kind) => { const f = liveFavour(state, kind); return f && left > 0 ? [{ kind, ...f }] : []; });
  const carry = carryNow(state);
  // ADR-089: where the rival said they would be, until it has happened.
  const plan = left > 0 ? rivalPlan(state) : undefined;
  const goal = partOpen(state, 'goals') ? openGoals(state).find((g) => !goalClosedBy(state, g)) : undefined;
  // ADR-106: what opened this morning, and what opens next.
  const fresh = openedToday(state).filter((id) => !tutorialActive(state) || id === 'look');
  const coming = nextParts(state)[0], comingLock = coming && partLock(state, coming);
  const home = savingFor(state).find((x) => x.kind === 'home');
  // The goal just reached stays for a moment, all green, before the next one takes its place (ADR-097).
  const reached = useGoalDone();
  const tier = tierProgress(player);
  const openSpecials = SPECIALS.filter((sp) => specials.includes(sp.id));
  const deals = dealsToDeliver(state);
  const quest = openQuest(state);
  const stories = questViews(state).filter((q) => !q.done);
  const find = townFind(state);
  const offers = partOpen(state, 'offers') ? offersOpen(state) : [];
  const plans = left > 0 && !tutorialActive(state) ? (state.social.booked ?? []).filter((b) => b.day === player.day) : [];
  const news = newsOpen(state);
  // While the morning news is up, what it announces waits here and slides in afterwards.
  const { news: newsUp } = useMorning();
  const mail = news && !newsUp ? threads(state).filter((t) => t.unread) : [];
  // The first days (ADR-076): Brian shows the way, so the column stays quiet; without his tips the next goal is the guide.
  const guided = !news && state.tutorial.tips && tutorialActive(state);
  // v0.9: a card that turns up later (a trend starting, a deal accepted) comes in at once, not after the first showing's stagger.
  const shownOnce = useRef(false);
  useEffect(() => { shownOnce.current = true; }, []);
  const late = shownOnce.current;

  return Children.toArray([
    eventQueue.length > 0 && (
      <Note late={late} tone="alert" icon="warning" cap={tx('Waiting', 'Menunggu')} title={tx(`${eventQueue.length} event${eventQueue.length > 1 ? 's' : ''} waiting`, `${eventQueue.length} event menunggu`)}>
        <span className="mu">{tx('Coming up', 'Segera muncul')}</span>
      </Note>
    ),
    !newsUp && openSpecials.length > 0 && (
      <Note late={late} tone="alert" icon="star" cap={tx('Special action open', 'Aksi spesial terbuka')} title={openSpecials[0].name} onClick={() => onOpen({ id: 'action', tab: 'special' })}>
        <span className="mu">{openSpecials.length > 1 ? `${tx(`and ${openSpecials.length - 1} more`, `dan ${openSpecials.length - 1} lainnya`)} · ` : ''}{tx('Action → Special', 'Action → Spesial')}</span>
      </Note>
    ),
    !newsUp && fresh.map((id) => (
      <Note key={id} late={late} tone="alert" icon={findPart(id)!.icon} cap={tx('New today', 'Baru hari ini')} title={findPart(id)!.name} onClick={() => explain(id)}>
        <span className="mu">{tx('Tap to see what it is', 'Ketuk untuk melihatnya')}</span>
      </Note>
    )),
    // v0.9 (ADR-080): what last night's Tomorrow strip promised.
    !newsUp && plans.map((b) => (
      <Note key={b.who} late={late} tone="alert" icon="duo" cap={tx('Hangout today', 'Nongkrong hari ini')} title={`${findPerson(b.who)?.name ?? b.who} · ${findSpot(b.spot)?.name ?? ''}`} onClick={() => onOpen({ id: 'action', tab: 'hangouts', person: b.who })}>
        <span className="mu">{tx('Action → Hangouts', 'Action → Nongkrong')}</span>
      </Note>
    )),
    !newsUp && plan && (
      <Note late={late} tone={plan.beat ? undefined : 'alert'} icon="pin" cap={`${rivalPerson(state).name} · ${rivalWhen(state, plan)}`} title={findLocation(plan.place).name} onClick={() => onOpen({ id: 'action', tab: rivalHere(state) ? 'out' : 'content' })}>
        <span className="mu">{plan.beat ? tx('You got there first', 'Kamu sampai duluan') : rivalHere(state) ? tx('Join in, or skip it', 'Ikut gabung, atau lewati') : tx('Post there first, or join in', 'Posting duluan di sana, atau ikut gabung')}</span>
      </Note>
    ),
    // v0.9 (ADR-087): what the last action left, for this slot only.
    carry && left > 0 && (
      <Note key={carry.kind} late={late} icon={CARRIES[carry.kind].icon} cap={tx('This slot only', 'Slot ini saja')} title={carryName(carry)} onClick={() => onOpen({ id: 'action', tab: CARRIES[carry.kind].helps[0] })}>
        <span className="mu">{CARRIES[carry.kind].next}</span>
      </Note>
    ),
    // v0.9 (ADR-086): a favour done and not used yet.
    favours.map((f) => (
      <Note key={f.kind} late={late} tone="alert" icon={FAVOURS[f.kind].icon} cap={`${findPerson(f.who)?.name ?? ''} · ${FAVOURS[f.kind].name}`} title={favourGot(state, f.kind)} onClick={() => onOpen({ id: 'action', tab: 'content' })}>
        <span className="mu">{tx('Action → Content', 'Action → Konten')}</span>
      </Note>
    )),
    // v0.9 (ADR-104): something waiting in town today.
    !newsUp && find && !tutorialActive(state) && (
      <Note key={find.id} late={late} icon="map" cap={tx('Today in town', 'Hari ini di kota')} title={STORE_NAMES[find.at]} onClick={() => onOpen({ id: 'map' })}>
        <span className="mu">{find.there}</span>
      </Note>
    ),
    // ADR-121: the story's quest with its next task, then the people to help on the side.
    !newsUp && stories.map((q) => {
      const t = q.tasks.find((x) => x.value < x.need) ?? q.tasks[0];
      return (
        <Note key={q.id} late={late} tone={q.side ? undefined : 'alert'} icon={q.side ? 'duo' : 'star'} cap={q.side ? tx('Side quest', 'Quest sampingan') : tx('Your story', 'Ceritamu')} title={q.title} onClick={() => onOpen({ id: 'goals' })}>
          <GoalBar value={t.value} target={t.need} />
          <span className="mu">{t.text} · {formatNumber(t.value)}/{formatNumber(t.need)}</span>
        </Note>
      );
    }),
    // v0.9 (ADR-104): a creator's request the player said yes to.
    quest?.accepted && (
      <Note key={quest.request.id} late={late} tone="alert" icon="trophy" cap={tx(`Quest for ${findPerson(quest.request.who)?.name ?? quest.request.who} · by day ${quest.until}`, `Quest untuk ${findPerson(quest.request.who)?.name ?? quest.request.who} · sampai hari ${quest.until}`)} title={questTask(quest.request)} onClick={() => onOpen({ id: 'action', tab: quest.request.need.job ? 'jobs' : 'content' })}>
        <span className="mu">+{formatMoney(quest.pay)}</span>
      </Note>
    ),
    deals.length > 0 && (
      <Note late={late} tone="alert" icon="mail" cap={tx('Quest: post for a brand', 'Quest: post untuk brand')} title={findBrand(deals[0].brandId)?.name ?? 'Brand deal'} onClick={() => onOpen({ id: 'flaunt', tab: 'offers' })}>
        <span className="mu">{(() => { const e = state.flaunt.offers[deals[0].id]; return e?.dueDay ? tx(`Due by day ${e.dueDay}`, `Paling lambat hari ${e.dueDay}`) : term(deals[0].type); })()}{deals.length > 1 ? ` · ${tx(`and ${deals.length - 1} more`, `dan ${deals.length - 1} lainnya`)}` : ''}</span>
      </Note>
    ),
    mail.length > 0 && (
      <Note late={late} icon="inbox" cap={mail.length > 1 ? tx(`${mail.length} new messages`, `${mail.length} pesan baru`) : tx('New message', 'Pesan baru')} title={findCreator(mail[0].from)?.handle ?? mail[0].from} onClick={() => onOpen({ id: 'flaunt', tab: 'inbox', person: mail.length === 1 ? mail[0].from : undefined })}>
        <span className="mu ncard__line">{([...mail[0].messages].reverse().find((m) => !m.read) ?? mail[0].last).text}</span>
      </Note>
    ),
    !news || !partOpen(state, 'trend') || (newsUp && trend.dayOfTrend === 1) ? null : trend.tag ? (
      <Note late={late} icon="trend" cap={tx('Trending today', 'Tren hari ini')} title={`${activeTrends(state).map((t) => `#${t.tag}`).join(' ')}${trend.dayOfTrend > 1 ? ` · ${tx('day', 'hari')} ${trend.dayOfTrend}` : ''}`} onClick={() => onOpen({ id: 'action', tab: 'content' })}>
        <span className="mu">{trendLine(state)}{trend.next ? tx(` · then #${trend.next}, day ${comingTrendDay(state)}`, ` · lalu #${trend.next}, hari ${comingTrendDay(state)}`) : ''}</span>
      </Note>
    ) : (
      trend.next ? (
      <Note late={late} icon="trend" cap={tx(`Next trend · day ${nextTrendDay(state)}`, `Tren berikutnya · hari ${nextTrendDay(state)}`)} title={`#${trend.next}`}>
        <span className="mu">{trendLine(state, trend.next)}</span>
      </Note>
      ) : <Note late={late} icon="trend" cap={tx('Trending', 'Tren')} title={tx('No trend right now', 'Belum ada tren')}>
        <span className="mu">{player.day < trendFrom(state) ? tx('The first one starts on day', 'Tren pertama mulai hari') : tx('The next one starts on day', 'Tren berikutnya mulai hari')} {nextTrendDay(state)}</span>
      </Note>
    ),
    reached ? (
      <Note key={reached.id} late tone="is-goal-done" icon="check" cap={reached.quest ? tx('Quest done', 'Quest selesai') : tx('Goal reached', 'Target tercapai')} title={reached.text} onClick={() => onOpen({ id: 'goals' })}>
        <GoalBar value={1} target={reached.target} done />
        <span className="mu">+{reached.pay}</span>
      </Note>
    ) : guided || !partOpen(state, 'goals') ? null : goal ? (
      <Note late={late} icon="trophy" cap={tx('Next goal', 'Target berikutnya')} title={goal.text} onClick={() => onOpen({ id: 'goals' })}>
        <GoalBar value={goal.value(state)} target={goal.target} />
        <span className="mu">{goal.hint}{goal.target > 1 ? ` · ${formatNumber(Math.min(goal.target, goal.value(state)))}/${formatNumber(goal.target)}` : ''}</span>
      </Note>
    ) : tier.next ? (
      <Note late={late} icon="trophy" cap={tx('Next goal', 'Target berikutnya')} title={tx(`Reach ${tier.next}`, `Capai ${term(tier.next)}`)} onClick={() => onOpen({ id: 'goals' })}>
        <GoalBar value={tier.fraction * 100} target={100} />
        <span className="mu">{formatNumber(tier.needed)} {tx('followers to go', 'followers lagi')}</span>
      </Note>
    ) : (
      <Note late={late} icon="trophy" cap={tx('Next goal', 'Target berikutnya')} title={tx('Top tier reached', 'Sudah di tier tertinggi')} />
    ),
    !guided && coming && comingLock && (
      <Note late={late} icon="lock" cap={tx('Opening next', 'Berikutnya terbuka')} title={findPart(coming)!.name} onClick={() => explain(coming)}>
        {comingLock.target !== undefined && <GoalBar value={comingLock.value!} target={comingLock.target} />}
        <span className="mu">{lockLine(comingLock)}</span>
      </Note>
    ),
    // ADR-103: what the money is for. Quiet while saving; it lights up when the next home can be paid.
    !guided && home && (
      <Note late={late} tone={home.ready ? 'alert' : undefined} icon="home" cap={home.ready ? tx('You can afford it', 'Uangmu cukup') : tx('Saving for a home', 'Menabung untuk rumah')} title={home.goal?.text ?? home.name} onClick={() => onOpen(home.goesTo)}>
        <GoalBar value={home.have} target={home.price} done={home.ready} />
        <span className="mu">{formatMoney(home.have)} / {formatMoney(home.price)} · {home.name}</span>
      </Note>
    ),
    news && offers.length > 0 && (
      <Note late={late} icon="mail" cap={tx('Brand offers', 'Tawaran brand')} title={tx(`${offers.length} open to you`, `${offers.length} tersedia`)} onClick={() => onOpen({ id: 'flaunt', tab: 'offers' })}>
        <span className="mu">Flaunt → Inbox</span>
      </Note>
    ),
  ]) as NoteCard[];
}

/** The cards as they are laid out, one after another. */
export const noteCards = (cards: NoteCard[]): ReactNode => cards.map((c, index) => cloneElement(c, { index }));

/** A new card names itself on the button for this long (ms). */
const PEEK_MS = 4200;
const nameOf = (c: NoteCard) => `${c.props.cap}|${typeof c.props.title === 'string' ? c.props.title : ''}`;

/** Phones: the cards' button in the Studio (styles: e2-build.css shows it where the column has no room). */
export function TodayButton({ cards, onClick }: { cards: NoteCard[]; onClick: () => void }) {
  const wanting = cards.filter((c) => c.props.tone === 'alert').length;
  const [peek, setPeek] = useState<NoteCard | null>(null);
  const names = cards.map(nameOf).join('\n');
  const seen = useRef(new Set(names.split('\n')));
  useEffect(() => {
    const was = seen.current;
    seen.current = new Set(names.split('\n'));
    // A goal reached has its own card at the top of the screen (GoalPop).
    const fresh = cards.find((c) => c.props.tone !== 'is-goal-done' && !was.has(nameOf(c)));
    if (fresh) setPeek(fresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [names]);
  useEffect(() => {
    if (!peek) return;
    const timer = window.setTimeout(() => setPeek(null), PEEK_MS);
    return () => window.clearTimeout(timer);
  }, [peek]);
  if (!cards.length) return null;
  const top = peek ?? cards[0];
  return (
    <button type="button" className={`today-btn ${wanting ? 'is-wanting' : ''}`} onClick={onClick} aria-haspopup="dialog"
      aria-label={wanting ? tx(`Today: ${wanting} new`, `Hari ini: ${wanting} baru`) : tx('Today', 'Hari ini')}>
      <Icon name={top.props.icon} size={16} />
      <span key={peek ? nameOf(peek) : ''} className="today-btn__text">{peek ? peek.props.cap : tx('Today', 'Hari ini')}</span>
      {wanting > 0 && <b className="today-btn__count">{wanting}</b>}
    </button>
  );
}

/** Phones: all the cards in a window. */
export function TodayWindow({ cards, onClose }: { cards: NoteCard[]; onClose: () => void }) {
  return <Modal title={tx('Today', 'Hari ini')} onClose={onClose}><div className="notes notes--win">{noteCards(cards)}</div></Modal>;
}
