// ─────────────────────────────────────────────────────────────
// SIDE COLUMN (v0.6, ADR-027): the Today card and, under it, the
// notification cards. It sits to the right of the Studio on wide
// screens; styles/e2.css and e2-build.css arrange it for each size.
//
// Today card: the boards' list stepper (four slots, one primary).
// The primary changes when the answer to "what now?" does:
//   a slot is free      → Next action (opens the Action list)
//   the night slot      → Moderate comments · Auto-moderate · Skip tonight
//   every slot used     → Sleep
// tx('Sleep early', 'Tidur lebih awal') is a text link until the day is done. Skipping moderation
// before the night stays in Action → Moderation.
//
// Notification cards: one small window each. They only show state the
// game already has and open the panel that owns it:
//   events waiting · a special action open · a brand deal to deliver ·
//   today's trend · the next goal · brand offers open to you
//
// Presentation only: every button calls the command the day track called.
// ─────────────────────────────────────────────────────────────

import { activeTrends } from '../game/trendsNow';
import { useGameState } from '../app/useGameState';
import { Button } from '../components/Button';
import { askConfirm } from '../components/ConfirmDialog';
import { FavourWindow } from '../components/FavourCard';
import { Icon, type IconName } from '../components/Icon';
import { DAY_SLOTS } from '../config/gameConfig';
import type { PanelRequest } from '../app/panelTypes';
import { SPECIALS, actionName } from '../data/actions';
import { jobTitle } from '../data/jobGrades';
import { OFFERS, findBrand } from '../data/creators';
import { nicheLabel } from '../data/niches';
import { findTrend } from '../data/trends';
import { commentsToModerate, goToSleep, moderateAutomatically, moderateManually, skipTonightsModeration } from '../game/commands';
import { goalReward, useGoalDone } from '../components/GoalPop';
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
import { coverFriend, favourGot } from '../game/favours';
import '../components/SlotChips.css';
import { CARRIES, SLOT_MOODS } from '../data/slots';
import { carryName, carryNow, slotsMatter } from '../game/slots';
import { liveFavour, rivalPerson } from '../game/social';
import { rivalHere, rivalPlan, rivalWhen } from '../game/rivalMove';
import { findLocation } from '../data/locations';
import { NIGHT_INDEX, comingTrendDay, getTier, hasReachedTier, slotsLeft, tierProgress, nextTrendDay } from '../game/selectors';
import type { GameState } from '../game/types';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { formatMoney, formatNumber } from '../utils/format';
import { showPart } from '../components/partTopic';
import { findPart } from '../data/features';
import { goalClosedBy, lockLine, nextParts, openedToday, partLock, partOpen, trendFrom } from '../game/features';
import { tx } from '../text/language';
import { term } from '../text/terms';

type Status = 'done' | 'now' | '';

const SLOT_ICON: IconName[] = ['morning', 'afternoon', 'evening', 'night'];

function slotView(state: GameState, index: number): { note: string; status: Status } {
  const slot = DAY_SLOTS[index];
  const entry = state.day.log.find((e) => e.slots.includes(slot));
  if (entry) return { note: jobTitle(entry.actionId, getTier(state.player), actionName(entry.actionId)), status: 'done' };
  const taken = state.day.takenBy?.[slot];
  if (taken) return { note: taken, status: 'done' };
  const current = index === state.day.slotIndex;
  const past = index < state.day.slotIndex;
  if (index === NIGHT_INDEX) {
    if (state.day.moderation === 'done') return { note: tx('Moderated', 'Dimoderasi'), status: 'done' };
    if (current) return { note: '', status: 'now' };
    if (past) return { note: tx('Unused', 'Terlewat'), status: 'done' };
    return { note: state.day.moderation === 'scheduled' ? tx('Moderation', 'Moderasi') : state.day.moderation === 'staff' ? tx('Moderator', 'Moderator') : state.day.moderation === 'friend' ? coverFriend(state).name : tx('Free', 'Bebas'), status: '' };
  }
  if (current) return { note: '', status: 'now' };
  return past ? { note: tx('Unused', 'Terlewat'), status: 'done' } : { note: tx('Free', 'Bebas'), status: '' };
}

/** "Fashion posts with a Y2K outfit fit best" (a style trend) or "Posts about … fit best" (a topic). */
function trendLine(state: GameState, tag = state.trend.tag): string {
  const def = findTrend(state.player.niche, tag);
  if (!def) return tx('Matching posts reach more people', 'Post yang cocok menjangkau lebih banyak orang');
  const main = def.main === 'y2k' ? 'Y2K' : term(def.main);
  return def.kind === 'style' ? tx(`${nicheLabel(def.niche)} posts in ${main} outfits do best`, `Post ${nicheLabel(def.niche)} dengan outfit ${main} hasilnya paling bagus`) : tx(`${nicheLabel(def.niche)} posts about ${main} do best`, `Post ${nicheLabel(def.niche)} tentang ${main} hasilnya paling bagus`);
}

type NoteProps = { index: number; tone?: 'alert' | 'is-goal-done'; icon: IconName; cap: string; title: ReactNode; children?: ReactNode; onClick?: () => void; /** v0.9: shown after the column's first showing: arrives at once, without the stagger. */ late?: boolean };

/** One notification card. A card with somewhere to go is a button; the rest are plain. */
function Note({ index, tone, icon, cap, title, children, onClick, late }: NoteProps) {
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

/** Ending the day with slots left can't be undone, so it asks first. */
function sleepEarly(left: number) {
  askConfirm({
    title: tx('End the day now?', 'Akhiri hari sekarang?'),
    body: tx(`You still have ${left} free slot${left > 1 ? 's' : ''}. Tonight's living costs stay the same.`, `Masih ada ${left} slot kosong. Biaya hidup malam ini tetap sama.`),
    confirm: tx('Sleep', 'Tidur'), keep: tx('Keep playing', 'Lanjut main'), onConfirm: goToSleep,
  });
}

/**
 * v0.9: the slots used since the last card closed ring once, and the primary button pulses once,
 * when the player is back in the Studio (not under the result card). A new day starts quiet.
 */
function useJustDone(state: GameState): { done: Set<number>; pulse: boolean } {
  const idle = state.flow.phase === 'idle';
  const doneNow = DAY_SLOTS.map((_, i) => slotView(state, i).status === 'done');
  const seen = useRef<{ day: number; done: boolean[] }>({ day: state.player.day, done: doneNow });
  const [fresh, setFresh] = useState<Set<number>>(new Set());
  const key = doneNow.map(Number).join('');
  useEffect(() => {
    if (!idle) return;
    const before = seen.current;
    seen.current = { day: state.player.day, done: doneNow };
    if (before.day !== state.player.day) return;
    const added = new Set(doneNow.flatMap((d, i) => (d && !before.done[i] ? [i] : [])));
    if (!added.size) return;
    setFresh(added);
    const timer = window.setTimeout(() => setFresh(new Set()), 900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idle, key, state.player.day]);
  return { done: fresh, pulse: fresh.size > 0 };
}

export function DayPanel({ onNextAction, onOpen }: { onNextAction: () => void; onOpen: (request: PanelRequest) => void }) {
  const state = useGameState();
  const { day, eventQueue, specials, player, trend } = state;
  const left = slotsLeft(state);
  // The night slot with moderation still to do (slotsLeft does not count it as a free slot).
  const nightModeration = day.slotIndex === NIGHT_INDEX && day.moderation === 'scheduled';
  const tonight = coverFriend(state);
  const [asking, setAsking] = useState(false);
  const favours = (['raid', 'pass', 'pep'] as const).flatMap((kind) => { const f = liveFavour(state, kind); return f && left > 0 ? [{ kind, ...f }] : []; });
  const carry = carryNow(state);
  // ADR-089: where the rival said they would be, until it has happened.
  const plan = left > 0 ? rivalPlan(state) : undefined;
  const dayDone = left === 0 && !nightModeration;
  const current = DAY_SLOTS[day.slotIndex];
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
  const find = townFind(state);
  const offers = partOpen(state, 'offers') ? offersOpen(state) : [];
  const plans = left > 0 && !tutorialActive(state) ? (state.social.booked ?? []).filter((b) => b.day === player.day) : [];
  const news = newsOpen(state);
  // While the morning news is up, what it announces waits here and slides in afterwards.
  const { news: newsUp } = useMorning();
  // On a phone the cards are one sideways row: back to its start, where the new ones arrive.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!newsUp) row.current?.scrollTo({ left: 0 }); }, [newsUp, carry?.kind]);
  const mail = news && !newsUp ? threads(state).filter((t) => t.unread) : [];
  // The first days (ADR-076): Brian shows the way, so the column stays quiet; without his tips the next goal is the guide.
  const guided = !news && state.tutorial.tips && tutorialActive(state);
  let n = 0;
  const just = useJustDone(state);
  // v0.9: a card that turns up later (a trend starting, a deal accepted) comes in at once, not after the first showing's stagger.
  const shownOnce = useRef(false);
  useEffect(() => { shownOnce.current = true; }, []);
  const late = shownOnce.current;

  return (
    <>
    {asking && <FavourWindow id={tonight.id} onClose={() => setAsking(false)} />}
    <aside className="side" aria-label={tx('Today and notifications', 'Hari ini dan notifikasi')}>
      <section className={`day win ${nightModeration ? 'n2' : ''}`} aria-label={tx('Today', 'Hari ini')}>
        <div className="wb">
          <div className="dayh">
            <b>{dayDone ? tx(`Day ${player.day} done`, `Hari ${player.day} selesai`) : tx('Today', 'Hari ini')}</b>
            <span className="mu">{dayDone ? tx('All slots used', 'Semua slot terpakai') : `${tx('Day', 'Hari')} ${player.day}`}</span>
            <span className="ph">{dayDone ? tx(`Day ${player.day} done`, `Hari ${player.day} selesai`) : `${tx('Day', 'Hari')} ${player.day} · ${term(current)}`}</span>
          </div>

          <ol className="slots" aria-label={tx('Today\'s slots', 'Slot hari ini')}>
            {DAY_SLOTS.map((slot, index) => {
              const { note, status } = slotView(state, index);
              // ADR-087: a free slot shows what it is good at.
              const mood = slotsMatter(state) && status !== 'done' && !(index === NIGHT_INDEX && day.moderation === 'scheduled') ? SLOT_MOODS[slot] : undefined;
              return (
                <li key={slot} className={`slot ${status} ${just.done.has(index) ? 'just-done' : ''}`} aria-current={status === 'now' ? 'step' : undefined} title={`${term(slot)}${mood ? `: ${mood.does}${note && index === NIGHT_INDEX && day.moderation !== 'skipped' ? ` · ${note}` : ''}` : note ? `: ${note}` : ''}`}>
                  <span className="dot" />
                  <Icon name={SLOT_ICON[index]} size={16} />
                  <span className="nm">{term(slot)}</span>
                  <span className="tx">{mood ? <span className="slot__mood"><Icon name={mood.icon} size={16} />{mood.name}</span> : note}</span>
                </li>
              );
            })}
          </ol>

          <div className={`acts ${just.pulse ? 'is-pulse' : ''}`}>
            {dayDone ? (
              <Button onClick={goToSleep} sub={tx(`End day ${player.day} · see how it went`, `Akhiri hari ${player.day} · lihat rekapnya`)}>{tx('Sleep', 'Tidur')}</Button>
            ) : nightModeration ? (
              <>
                <Button tut="day.moderate" onClick={commentsToModerate(state).length ? moderateManually : moderateAutomatically} sub={tx('Night slot', 'Slot malam')}>{tx('Moderate comments', 'Moderasi komentar')}</Button>
                <span className="sec2"><Button variant="secondary" onClick={moderateAutomatically} sub={tx('Reduced rewards', 'Hasil berkurang')}>{tx('Auto-moderate', 'Moderasi otomatis')}</Button></span>
                <span className="row2"><Button variant="tertiary" onClick={skipTonightsModeration} title={tx('Frees your Night slot.', 'Slot Malam jadi bebas.')}>{tx('Skip tonight', 'Lewati malam ini')}</Button>{(tonight.favour.ready || state.tutorial.step === 'done') && <Button variant="tertiary" disabled={!tonight.favour.ready} onClick={() => setAsking(true)} title={tonight.favour.why ?? tx('Frees your Night slot.', 'Slot Malam jadi bebas.')}>{tonight.favour.ready ? tx(`Ask ${tonight.name}`, `Minta tolong ${tonight.name}`) : <><Icon name="lock" size={16} /> {tonight.name} · {tonight.favour.why}</>}</Button>}</span>
              </>
            ) : (
              <>
                <Button onClick={onNextAction} sub={tx(`${current} slot`, `Slot ${term(current).toLowerCase()}`)}>{tx('Next action', 'Aksi berikutnya')}</Button>
                <span className="row2"><Button variant="tertiary" onClick={() => sleepEarly(left)} title={tx('Ends the day now. You still pay the full day\'s living costs.', 'Mengakhiri hari sekarang. Biaya hidup sehari tetap dibayar penuh.')}>{tx('Sleep early', 'Tidur lebih awal')}</Button></span>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="notes" ref={row} aria-label={tx('Notifications', 'Notifikasi')}>
        {eventQueue.length > 0 && (
          <Note late={late} index={n++} tone="alert" icon="warning" cap={tx('Waiting', 'Menunggu')} title={tx(`${eventQueue.length} event${eventQueue.length > 1 ? 's' : ''} waiting`, `${eventQueue.length} event menunggu`)}>
            <span className="mu">{tx('Coming up', 'Segera muncul')}</span>
          </Note>
        )}
        {!newsUp && openSpecials.length > 0 && (
          <Note late={late} index={n++} tone="alert" icon="star" cap={tx('Special action open', 'Aksi spesial terbuka')} title={openSpecials[0].name} onClick={() => onOpen({ id: 'action', tab: 'special' })}>
            <span className="mu">{openSpecials.length > 1 ? `${tx(`and ${openSpecials.length - 1} more`, `dan ${openSpecials.length - 1} lainnya`)} · ` : ''}{tx('Action → Special', 'Action → Spesial')}</span>
          </Note>
        )}
        {!newsUp && fresh.map((id) => (
          <Note key={id} late={late} index={n++} tone="alert" icon={findPart(id)!.icon} cap={tx('New today', 'Baru hari ini')} title={findPart(id)!.name} onClick={() => showPart(id)}>
            <span className="mu">{tx('Tap to see what it is', 'Ketuk untuk melihatnya')}</span>
          </Note>
        ))}
        {/* v0.9 (ADR-080): what last night's Tomorrow strip promised. */}
        {!newsUp && plans.map((b) => (
          <Note key={b.who} late={late} index={n++} tone="alert" icon="duo" cap={tx('Hangout today', 'Nongkrong hari ini')} title={`${findPerson(b.who)?.name ?? b.who} · ${findSpot(b.spot)?.name ?? ''}`} onClick={() => onOpen({ id: 'action', tab: 'hangouts', person: b.who })}>
            <span className="mu">{tx('Action → Hangouts', 'Action → Nongkrong')}</span>
          </Note>
        ))}
        {!newsUp && plan && (
          <Note late={late} index={n++} tone={plan.beat ? undefined : 'alert'} icon="pin" cap={`${rivalPerson(state).name} · ${rivalWhen(state, plan)}`} title={findLocation(plan.place).name} onClick={() => onOpen({ id: 'action', tab: rivalHere(state) ? 'out' : 'content' })}>
            <span className="mu">{plan.beat ? tx('You got there first', 'Kamu sampai duluan') : rivalHere(state) ? tx('Join in, or skip it', 'Ikut gabung, atau lewati') : tx('Post there first, or join in', 'Posting duluan di sana, atau ikut gabung')}</span>
          </Note>
        )}
        {/* v0.9 (ADR-087): what the last action left, for this slot only. */}
        {carry && left > 0 && (
          <Note key={carry.kind} late={late} index={n++} icon={CARRIES[carry.kind].icon} cap={tx('This slot only', 'Slot ini saja')} title={carryName(carry)} onClick={() => onOpen({ id: 'action', tab: CARRIES[carry.kind].helps[0] })}>
            <span className="mu">{CARRIES[carry.kind].next}</span>
          </Note>
        )}
        {/* v0.9 (ADR-086): a favour done and not used yet. */}
        {favours.map((f) => (
          <Note key={f.kind} late={late} index={n++} tone="alert" icon={FAVOURS[f.kind].icon} cap={`${findPerson(f.who)?.name ?? ''} · ${FAVOURS[f.kind].name}`} title={favourGot(state, f.kind)} onClick={() => onOpen({ id: 'action', tab: 'content' })}>
            <span className="mu">{tx('Action → Content', 'Action → Konten')}</span>
          </Note>
        ))}
        {/* v0.9 (ADR-104): something waiting in town today. */}
        {!newsUp && find && !tutorialActive(state) && (
          <Note key={find.id} late={late} index={n++} icon="map" cap={tx('Today in town', 'Hari ini di kota')} title={STORE_NAMES[find.at]} onClick={() => onOpen({ id: 'map' })}>
            <span className="mu">{find.there}</span>
          </Note>
        )}
        {/* v0.9 (ADR-104): a creator's request the player said yes to. */}
        {quest?.accepted && (
          <Note key={quest.request.id} late={late} index={n++} tone="alert" icon="trophy" cap={tx(`Quest for ${findPerson(quest.request.who)?.name ?? quest.request.who} · by day ${quest.until}`, `Quest untuk ${findPerson(quest.request.who)?.name ?? quest.request.who} · sampai hari ${quest.until}`)} title={questTask(quest.request)} onClick={() => onOpen({ id: 'action', tab: quest.request.need.job ? 'jobs' : 'content' })}>
            <span className="mu">+{formatMoney(quest.pay)}</span>
          </Note>
        )}
        {deals.length > 0 && (
          <Note late={late} index={n++} tone="alert" icon="mail" cap={tx('Quest: post for a brand', 'Quest: post untuk brand')} title={findBrand(deals[0].brandId)?.name ?? 'Brand deal'} onClick={() => onOpen({ id: 'flaunt', tab: 'offers' })}>
            <span className="mu">{(() => { const e = state.flaunt.offers[deals[0].id]; return e?.dueDay ? tx(`Due by day ${e.dueDay}`, `Paling lambat hari ${e.dueDay}`) : term(deals[0].type); })()}{deals.length > 1 ? ` · ${tx(`and ${deals.length - 1} more`, `dan ${deals.length - 1} lainnya`)}` : ''}</span>
          </Note>
        )}
        {mail.length > 0 && (
          <Note late={late} index={n++} icon="inbox" cap={mail.length > 1 ? tx(`${mail.length} new messages`, `${mail.length} pesan baru`) : tx('New message', 'Pesan baru')} title={findCreator(mail[0].from)?.handle ?? mail[0].from} onClick={() => onOpen({ id: 'flaunt', tab: 'inbox', person: mail.length === 1 ? mail[0].from : undefined })}>
            <span className="mu ncard__line">{([...mail[0].messages].reverse().find((m) => !m.read) ?? mail[0].last).text}</span>
          </Note>
        )}
        {!news || !partOpen(state, 'trend') || (newsUp && trend.dayOfTrend === 1) ? null : trend.tag ? (
          <Note late={late} index={n++} icon="trend" cap={tx('Trending today', 'Tren hari ini')} title={`${activeTrends(state).map((t) => `#${t.tag}`).join(' ')}${trend.dayOfTrend > 1 ? ` · ${tx('day', 'hari')} ${trend.dayOfTrend}` : ''}`} onClick={() => onOpen({ id: 'action', tab: 'content' })}>
            <span className="mu">{trendLine(state)}{trend.next ? tx(` · then #${trend.next}, day ${comingTrendDay(state)}`, ` · lalu #${trend.next}, hari ${comingTrendDay(state)}`) : ''}</span>
          </Note>
        ) : (
          trend.next ? (
          <Note late={late} index={n++} icon="trend" cap={tx(`Next trend · day ${nextTrendDay(state)}`, `Tren berikutnya · hari ${nextTrendDay(state)}`)} title={`#${trend.next}`}>
            <span className="mu">{trendLine(state, trend.next)}</span>
          </Note>
          ) : <Note late={late} index={n++} icon="trend" cap={tx('Trending', 'Tren')} title={tx('No trend right now', 'Belum ada tren')}>
            <span className="mu">{player.day < trendFrom(state) ? tx('The first one starts on day', 'Tren pertama mulai hari') : tx('The next one starts on day', 'Tren berikutnya mulai hari')} {nextTrendDay(state)}</span>
          </Note>
        )}
        {reached ? (
          <Note key={reached.id} late index={n++} tone="is-goal-done" icon="check" cap={tx('Goal reached', 'Target tercapai')} title={reached.text} onClick={() => onOpen({ id: 'goals' })}>
            <GoalBar value={1} target={reached.target} done />
            <span className="mu">+{goalReward(reached)}</span>
          </Note>
        ) : guided || !partOpen(state, 'goals') ? null : goal ? (
          <Note late={late} index={n++} icon="trophy" cap={tx('Next goal', 'Target berikutnya')} title={goal.text} onClick={() => onOpen({ id: 'goals' })}>
            <GoalBar value={goal.value(state)} target={goal.target} />
            <span className="mu">{goal.hint}{goal.target > 1 ? ` · ${formatNumber(Math.min(goal.target, goal.value(state)))}/${formatNumber(goal.target)}` : ''}</span>
          </Note>
        ) : tier.next ? (
          <Note late={late} index={n++} icon="trophy" cap={tx('Next goal', 'Target berikutnya')} title={tx(`Reach ${tier.next}`, `Capai ${term(tier.next)}`)} onClick={() => onOpen({ id: 'goals' })}>
            <GoalBar value={tier.fraction * 100} target={100} />
            <span className="mu">{formatNumber(tier.needed)} {tx('followers to go', 'followers lagi')}</span>
          </Note>
        ) : (
          <Note late={late} index={n++} icon="trophy" cap={tx('Next goal', 'Target berikutnya')} title={tx('Top tier reached', 'Sudah di tier tertinggi')} />
        )}
        {!guided && coming && comingLock && (
          <Note late={late} index={n++} icon="lock" cap={tx('Opening next', 'Berikutnya terbuka')} title={findPart(coming)!.name} onClick={() => showPart(coming)}>
            {comingLock.target !== undefined && <GoalBar value={comingLock.value!} target={comingLock.target} />}
            <span className="mu">{lockLine(comingLock)}</span>
          </Note>
        )}
        {/* ADR-103: what the money is for. Quiet while saving; it lights up when the next home can be paid. */}
        {!guided && home && (
          <Note late={late} index={n++} tone={home.ready ? 'alert' : undefined} icon="home" cap={home.ready ? tx('You can afford it', 'Uangmu cukup') : tx('Saving for a home', 'Menabung untuk rumah')} title={home.goal?.text ?? home.name} onClick={() => onOpen(home.goesTo)}>
            <GoalBar value={home.have} target={home.price} done={home.ready} />
            <span className="mu">{formatMoney(home.have)} / {formatMoney(home.price)} · {home.name}</span>
          </Note>
        )}
        {news && offers.length > 0 && (
          <Note late={late} index={n++} icon="mail" cap={tx('Brand offers', 'Tawaran brand')} title={tx(`${offers.length} open to you`, `${offers.length} tersedia`)} onClick={() => onOpen({ id: 'flaunt', tab: 'offers' })}>
            <span className="mu">Flaunt → Inbox</span>
          </Note>
        )}
      </div>
    </aside>
    </>
  );
}
