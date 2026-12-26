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
// "Sleep early" is a text link until the day is done. Skipping moderation
// before the night stays in Action → Moderation.
//
// Notification cards: one small window each. They only show state the
// game already has and open the panel that owns it:
//   events waiting · a special action open · a brand deal to deliver ·
//   today's trend · the next goal · brand offers open to you
//
// Presentation only: every button calls the command the day track called.
// ─────────────────────────────────────────────────────────────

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
import { findTrend } from '../data/trends';
import { commentsToModerate, goToSleep, moderateAutomatically, moderateManually, skipTonightsModeration } from '../game/commands';
import { goalReward, useGoalDone } from '../components/GoalPop';
import { openGoals } from '../game/progress';
import { FIRST_DAYS } from '../config/contentConfig';
import { threads } from '../game/inbox';
import { useMorning } from './morningState';
import { newsOpen } from '../game/morningNews';
import { tutorialActive } from '../game/tutorial';
import { findCreator } from '../data/creators';
import { findPerson } from '../data/people';
import { findSpot } from '../data/hangouts';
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
import { formatNumber } from '../utils/format';

type Status = 'done' | 'now' | '';

const SLOT_ICON: IconName[] = ['morning', 'afternoon', 'evening', 'night'];

function slotView(state: GameState, index: number, nightModeration: boolean): { tx: string; status: Status } {
  const slot = DAY_SLOTS[index];
  const entry = state.day.log.find((e) => e.slots.includes(slot));
  if (entry) return { tx: jobTitle(entry.actionId, getTier(state.player), actionName(entry.actionId)), status: 'done' };
  const current = index === state.day.slotIndex;
  const past = index < state.day.slotIndex;
  if (index === NIGHT_INDEX) {
    if (state.day.moderation === 'done') return { tx: 'Moderated', status: 'done' };
    if (current) return { tx: nightModeration ? '' : '', status: 'now' };
    if (past) return { tx: 'Unused', status: 'done' };
    return { tx: state.day.moderation === 'scheduled' ? 'Moderation' : state.day.moderation === 'staff' ? 'Moderator' : state.day.moderation === 'friend' ? coverFriend(state).name : 'Free', status: '' };
  }
  if (current) return { tx: '', status: 'now' };
  return past ? { tx: 'Unused', status: 'done' } : { tx: 'Free', status: '' };
}

/** "Fashion posts with a Y2K outfit fit best" (a style trend) or "Posts about … fit best" (a topic). */
function trendLine(state: GameState, tag = state.trend.tag): string {
  const def = findTrend(state.player.niche, tag);
  if (!def) return 'Posts that match it reach further';
  return def.kind === 'style' ? `${def.niche} posts with ${/^[aeiou]/i.test(tag) ? 'an' : 'a'} ${tag} outfit fit best` : `${def.niche} posts about ${def.main} fit best`;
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
    title: 'End the day now?',
    body: `You still have ${left} free slot${left > 1 ? 's' : ''}. Tonight's living costs stay the same.`,
    confirm: 'Sleep', keep: 'Keep playing', onConfirm: goToSleep,
  });
}

/**
 * v0.9: the slots used since the last card closed ring once, and the primary button pulses once,
 * when the player is back in the Studio (not under the result card). A new day starts quiet.
 */
function useJustDone(state: GameState, nightModeration: boolean): { done: Set<number>; pulse: boolean } {
  const idle = state.flow.phase === 'idle';
  const doneNow = DAY_SLOTS.map((_, i) => slotView(state, i, nightModeration).status === 'done');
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
  const goal = openGoals(state)[0];
  // The goal just reached stays for a moment, all green, before the next one takes its place (ADR-097).
  const reached = useGoalDone();
  const tier = tierProgress(player);
  const openSpecials = SPECIALS.filter((sp) => specials.includes(sp.id));
  const deals = dealsToDeliver(state);
  const offers = offersOpen(state);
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
  const just = useJustDone(state, nightModeration);
  // v0.9: a card that turns up later (a trend starting, a deal accepted) comes in at once, not after the first showing's stagger.
  const shownOnce = useRef(false);
  useEffect(() => { shownOnce.current = true; }, []);
  const late = shownOnce.current;

  return (
    <>
    {asking && <FavourWindow id={tonight.id} onClose={() => setAsking(false)} />}
    <aside className="side" aria-label="Today and notifications">
      <section className={`day win ${nightModeration ? 'n2' : ''}`} aria-label="Today">
        <div className="wb">
          <div className="dayh">
            <b>{dayDone ? `Day ${player.day} done` : 'Today'}</b>
            <span className="mu">{dayDone ? 'All slots used' : `Day ${player.day}`}</span>
            <span className="ph">{dayDone ? `Day ${player.day} done` : `Day ${player.day} · ${current}`}</span>
          </div>

          <ol className="slots" aria-label="Today's slots">
            {DAY_SLOTS.map((slot, index) => {
              const { tx, status } = slotView(state, index, nightModeration);
              // ADR-087: a free slot shows what it is good at.
              const mood = slotsMatter(state) && status !== 'done' && !(index === NIGHT_INDEX && day.moderation === 'scheduled') ? SLOT_MOODS[slot] : undefined;
              return (
                <li key={slot} className={`slot ${status} ${just.done.has(index) ? 'just-done' : ''}`} aria-current={status === 'now' ? 'step' : undefined} title={`${slot}${mood ? `: ${mood.does}${tx && tx !== 'Free' ? ` · ${tx}` : ''}` : tx ? `: ${tx}` : ''}`}>
                  <span className="dot" />
                  <Icon name={SLOT_ICON[index]} size={16} />
                  <span className="nm">{slot}</span>
                  <span className="tx">{mood ? <span className="slot__mood"><Icon name={mood.icon} size={16} />{mood.name}</span> : tx}</span>
                </li>
              );
            })}
          </ol>

          <div className={`acts ${just.pulse ? 'is-pulse' : ''}`}>
            {dayDone ? (
              <Button onClick={goToSleep} sub={`End Day ${player.day} · see the tally`}>Sleep</Button>
            ) : nightModeration ? (
              <>
                <Button tut="day.moderate" onClick={commentsToModerate(state).length ? moderateManually : moderateAutomatically} sub="Night slot · cools Heat">Moderate comments</Button>
                <span className="sec2"><Button variant="secondary" onClick={moderateAutomatically} sub="Reduced rewards">Auto-moderate</Button></span>
                <span className="row2"><Button variant="tertiary" onClick={skipTonightsModeration} title="Frees the Night slot for one more action. Risk: an event at the end of the day that can cost money or fans.">Skip tonight</Button>{(tonight.favour.ready || state.tutorial.step === 'done') && <Button variant="tertiary" disabled={!tonight.favour.ready} onClick={() => setAsking(true)} title={tonight.favour.why ?? 'Frees the Night. They will do it badly.'}>{tonight.favour.ready ? `Ask ${tonight.name}` : <><Icon name="lock" size={16} /> {tonight.name} · {tonight.favour.why}</>}</Button>}</span>
              </>
            ) : (
              <>
                <Button onClick={onNextAction} sub={`${current} slot`}>Next action</Button>
                <span className="row2"><Button variant="tertiary" onClick={() => sleepEarly(left)} title="Ends the day now. Sleeping early still pays the full day's living costs.">Sleep early</Button></span>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="notes" ref={row} aria-label="Notifications">
        {eventQueue.length > 0 && (
          <Note late={late} index={n++} tone="alert" icon="warning" cap="Waiting" title={`${eventQueue.length} event${eventQueue.length > 1 ? 's' : ''} waiting`}>
            <span className="mu">Coming up</span>
          </Note>
        )}
        {!newsUp && openSpecials.length > 0 && (
          <Note late={late} index={n++} tone="alert" icon="star" cap="Special action open" title={openSpecials[0].name} onClick={() => onOpen({ id: 'action', tab: 'special' })}>
            <span className="mu">{openSpecials.length > 1 ? `and ${openSpecials.length - 1} more · ` : ''}Action → Special</span>
          </Note>
        )}
        {/* v0.9 (ADR-080): what last night's Tomorrow strip promised. */}
        {!newsUp && plans.map((b) => (
          <Note key={b.who} late={late} index={n++} tone="alert" icon="duo" cap="Hangout today" title={`${findPerson(b.who)?.name ?? b.who} · ${findSpot(b.spot)?.name ?? ''}`} onClick={() => onOpen({ id: 'action', tab: 'hangouts', person: b.who })}>
            <span className="mu">Action → Hangouts</span>
          </Note>
        ))}
        {!newsUp && plan && (
          <Note late={late} index={n++} tone={plan.beat ? undefined : 'alert'} icon="pin" cap={`${rivalPerson(state).name} · ${rivalWhen(state, plan)}`} title={findLocation(plan.place).name} onClick={() => onOpen({ id: 'action', tab: rivalHere(state) ? 'out' : 'content' })}>
            <span className="mu">{plan.beat ? 'You got there first' : rivalHere(state) ? 'Join in, or let it be' : 'Post there first, or join in'}</span>
          </Note>
        )}
        {/* v0.9 (ADR-087): what the last action left, for this slot only. */}
        {carry && left > 0 && (
          <Note key={carry.kind} late={late} index={n++} icon={CARRIES[carry.kind].icon} cap="This slot only" title={carryName(carry)} onClick={() => onOpen({ id: 'action', tab: CARRIES[carry.kind].helps[0] })}>
            <span className="mu">{CARRIES[carry.kind].next}</span>
          </Note>
        )}
        {/* v0.9 (ADR-086): a favour done and not used yet. */}
        {favours.map((f) => (
          <Note key={f.kind} late={late} index={n++} tone="alert" icon={FAVOURS[f.kind].icon} cap={`${findPerson(f.who)?.name ?? ''} · ${FAVOURS[f.kind].name}`} title={favourGot(state, f.kind)} onClick={() => onOpen({ id: 'action', tab: 'content' })}>
            <span className="mu">Action → Content</span>
          </Note>
        ))}
        {deals.length > 0 && (
          <Note late={late} index={n++} tone="alert" icon="mail" cap="Brand deal to deliver" title={findBrand(deals[0].brandId)?.name ?? 'Brand deal'} onClick={() => onOpen({ id: 'flaunt', tab: 'offers' })}>
            <span className="mu">{(() => { const e = state.flaunt.offers[deals[0].id]; return e?.dueDay ? `Due by Day ${e.dueDay}` : deals[0].type; })()}{deals.length > 1 ? ` · and ${deals.length - 1} more` : ''}</span>
          </Note>
        )}
        {mail.length > 0 && (
          <Note late={late} index={n++} icon="inbox" cap={mail.length > 1 ? `${mail.length} new messages` : 'New message'} title={findCreator(mail[0].from)?.handle ?? mail[0].from} onClick={() => onOpen({ id: 'flaunt', tab: 'inbox', person: mail.length === 1 ? mail[0].from : undefined })}>
            <span className="mu ncard__line">{([...mail[0].messages].reverse().find((m) => !m.read) ?? mail[0].last).text}</span>
          </Note>
        )}
        {!news || (newsUp && trend.dayOfTrend === 1) ? null : trend.tag ? (
          <Note late={late} index={n++} icon="trend" cap="Trending today" title={`#${trend.tag}${trend.dayOfTrend > 1 ? ` · day ${trend.dayOfTrend}` : ''}`} onClick={() => onOpen({ id: 'action', tab: 'content' })}>
            <span className="mu">{trendLine(state)}{trend.next ? ` · then #${trend.next}, Day ${comingTrendDay(state)}` : ''}</span>
          </Note>
        ) : (
          trend.next ? (
          <Note late={late} index={n++} icon="trend" cap={`Next trend · Day ${nextTrendDay(state)}`} title={`#${trend.next}`}>
            <span className="mu">{trendLine(state, trend.next)}</span>
          </Note>
          ) : <Note late={late} index={n++} icon="trend" cap="Trending" title="No trend right now">
            <span className="mu">{player.day < FIRST_DAYS.trendFrom ? 'The first' : 'The next'} one starts on Day {nextTrendDay(state)}</span>
          </Note>
        )}
        {reached ? (
          <Note key={reached.id} late index={n++} tone="is-goal-done" icon="check" cap="Goal reached" title={reached.text} onClick={() => onOpen({ id: 'goals' })}>
            <span className="meter"><i style={{ width: '100%' }} /></span>
            <span className="mu">+{goalReward(reached)}</span>
          </Note>
        ) : guided ? null : goal ? (
          <Note late={late} index={n++} icon="trophy" cap="Next goal" title={goal.text} onClick={() => onOpen({ id: 'goals' })}>
            <span className="meter"><i style={{ width: `${Math.min(100, Math.round((goal.value(state) / goal.target) * 100))}%` }} /></span>
            <span className="mu">{goal.hint}</span>
          </Note>
        ) : tier.next ? (
          <Note late={late} index={n++} icon="trophy" cap="Next goal" title={`Reach ${tier.next}`} onClick={() => onOpen({ id: 'goals' })}>
            <span className="meter"><i style={{ width: `${Math.round(tier.fraction * 100)}%` }} /></span>
            <span className="mu">{formatNumber(tier.needed)} followers to go</span>
          </Note>
        ) : (
          <Note late={late} index={n++} icon="trophy" cap="Next goal" title="Top tier reached" />
        )}
        {news && offers.length > 0 && (
          <Note late={late} index={n++} icon="mail" cap="Brand offers" title={`${offers.length} open to you`} onClick={() => onOpen({ id: 'flaunt', tab: 'offers' })}>
            <span className="mu">Flaunt → Inbox</span>
          </Note>
        )}
      </div>
    </aside>
    </>
  );
}
