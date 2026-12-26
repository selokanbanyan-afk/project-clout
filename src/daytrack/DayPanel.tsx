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

import { useGameState } from '../app/useGameState';
import { Button } from '../components/Button';
import { askConfirm } from '../components/ConfirmDialog';
import { Icon, type IconName } from '../components/Icon';
import { DAY_SLOTS } from '../config/gameConfig';
import type { PanelRequest } from '../app/panelTypes';
import { SPECIALS, actionName } from '../data/actions';
import { OFFERS, findBrand } from '../data/creators';
import { nicheLabel } from '../data/niches';
import { findTrend } from '../data/trends';
import { commentsToModerate, goToSleep, moderateAutomatically, moderateManually, skipTonightsModeration } from '../game/commands';
import { openGoals } from '../game/progress';
import { NIGHT_INDEX, hasReachedTier, slotsLeft, tierProgress, nextTrendDay } from '../game/selectors';
import type { GameState } from '../game/types';
import type { CSSProperties, ReactNode } from 'react';
import { formatNumber } from '../utils/format';
import { tx } from '../text/language';
import { term } from '../text/terms';

type Status = 'done' | 'now' | '';

const SLOT_ICON: IconName[] = ['morning', 'afternoon', 'evening', 'night'];

function slotView(state: GameState, index: number): { note: string; status: Status } {
  const slot = DAY_SLOTS[index];
  const entry = state.day.log.find((e) => e.slots.includes(slot));
  if (entry) return { note: `${actionName(entry.actionId)}`, status: 'done' };
  const current = index === state.day.slotIndex;
  const past = index < state.day.slotIndex;
  if (index === NIGHT_INDEX) {
    if (state.day.moderation === 'done') return { note: tx('Moderated', 'Dimoderasi'), status: 'done' };
    if (current) return { note: '', status: 'now' };
    if (past) return { note: tx('Unused', 'Kosong'), status: 'done' };
    return { note: state.day.moderation === 'scheduled' ? tx('Moderation', 'Moderasi') : state.day.moderation === 'staff' ? tx('Moderator', 'Moderator') : tx('Free', 'Bebas'), status: '' };
  }
  if (current) return { note: '', status: 'now' };
  return past ? { note: tx('Unused', 'Kosong'), status: 'done' } : { note: tx('Free', 'Bebas'), status: '' };
}

/** "Fashion posts with a Y2K outfit fit best" (a style trend) or "Posts about … fit best" (a topic). */
function trendLine(state: GameState): string {
  const def = findTrend(state.player.niche, state.trend.tag);
  if (!def) return tx('Posts that match it reach further', 'Post yang cocok menjangkau lebih banyak orang');
  const main = def.main === 'y2k' ? 'Y2K' : term(def.main);
  return def.kind === 'style' ? tx(`${nicheLabel(def.niche)} posts in ${main} outfits do best`, `Post ${nicheLabel(def.niche)} dengan outfit ${main} paling cocok`)
    : tx(`${nicheLabel(def.niche)} posts about ${main} do best`, `Post ${nicheLabel(def.niche)} tentang ${main} paling cocok`);
}

type NoteProps = { index: number; tone?: 'alert'; icon: IconName; cap: string; title: ReactNode; children?: ReactNode; onClick?: () => void };

/** One notification card. A card with somewhere to go is a button; the rest are plain. */
function Note({ index, tone, icon, cap, title, children, onClick }: NoteProps) {
  const body = (
    <>
      <span className="nic"><Icon name={icon} size={16} /></span>
      <span className="nb"><span className="cap">{cap}</span><b>{title}</b>{children}</span>
      {onClick && <span className="go" aria-hidden="true">›</span>}
    </>
  );
  const style = { ['--i' as string]: index } as CSSProperties;
  return onClick
    ? <button type="button" className={`ncard ${tone ?? ''}`} style={style} onClick={onClick}>{body}</button>
    : <div className={`ncard ${tone ?? ''}`} style={style}>{body}</div>;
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

export function DayPanel({ onNextAction, onOpen }: { onNextAction: () => void; onOpen: (request: PanelRequest) => void }) {
  const state = useGameState();
  const { day, eventQueue, specials, player, trend } = state;
  const left = slotsLeft(state);
  // The night slot with moderation still to do (slotsLeft does not count it as a free slot).
  const nightModeration = day.slotIndex === NIGHT_INDEX && day.moderation === 'scheduled';
  const dayDone = left === 0 && !nightModeration;
  const current = DAY_SLOTS[day.slotIndex];
  const goal = openGoals(state)[0];
  const tier = tierProgress(player);
  const openSpecials = SPECIALS.filter((sp) => specials.includes(sp.id));
  const deals = dealsToDeliver(state);
  const offers = offersOpen(state);
  let n = 0;

  return (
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
              return (
                <li key={slot} className={`slot ${status}`} aria-current={status === 'now' ? 'step' : undefined} title={`${term(slot)}${note ? `: ${note}` : ''}`}>
                  <span className="dot" />
                  <Icon name={SLOT_ICON[index]} size={16} />
                  <span className="nm">{term(slot)}</span>
                  <span className="tx">{note}</span>
                </li>
              );
            })}
          </ol>

          <div className="acts">
            {dayDone ? (
              <Button onClick={goToSleep} sub={tx(`End day ${player.day} · see how it went`, `Akhiri hari ${player.day} · lihat rekapnya`)}>{tx('Sleep', 'Tidur')}</Button>
            ) : nightModeration ? (
              <>
                <Button tut="day.moderate" onClick={commentsToModerate(state).length ? moderateManually : moderateAutomatically} sub={tx('Night slot · cools Heat', 'Slot malam · Heat turun')}>{tx('Moderate comments', 'Moderasi komentar')}</Button>
                <span className="sec2"><Button variant="secondary" onClick={moderateAutomatically} sub={tx('Reduced rewards', 'Hasil berkurang')}>{tx('Auto-moderate', 'Moderasi otomatis')}</Button></span>
                <span className="row2"><Button variant="tertiary" onClick={skipTonightsModeration} title={tx('Frees your Night slot. Risk: something may go wrong overnight and cost you money or fans.', 'Slot Malam jadi bebas. Risikonya: bisa ada kejadian yang bikin kamu rugi uang atau fans.')}>{tx('Skip tonight', 'Lewati malam ini')}</Button></span>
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

      <div className="notes" aria-label={tx('Notifications', 'Notifikasi')}>
        {eventQueue.length > 0 && (
          <Note index={n++} tone="alert" icon="warning" cap={tx('Waiting', 'Menunggu')} title={tx(`${eventQueue.length} event${eventQueue.length > 1 ? 's' : ''} waiting`, `${eventQueue.length} event menunggu`)}>
            <span className="mu">{tx('Coming up', 'Segera muncul')}</span>
          </Note>
        )}
        {openSpecials.length > 0 && (
          <Note index={n++} tone="alert" icon="star" cap={tx('Special action unlocked', 'Aksi spesial terbuka')} title={openSpecials[0].name} onClick={() => onOpen({ id: 'action', tab: 'special' })}>
            <span className="mu">{openSpecials.length > 1 ? `${tx(`and ${openSpecials.length - 1} more`, `dan ${openSpecials.length - 1} lagi`)} · ` : ''}{tx('Action → Special', 'Action → Spesial')}</span>
          </Note>
        )}
        {deals.length > 0 && (
          <Note index={n++} tone="alert" icon="mail" cap={tx('Brand deal to deliver', 'Utang post ke brand')} title={findBrand(deals[0].brandId)?.name ?? tx('Brand deal', 'Brand deal')} onClick={() => onOpen({ id: 'flaunt', tab: 'offers' })}>
            <span className="mu">{(() => { const e = state.flaunt.offers[deals[0].id]; return e?.dueDay ? tx(`Due by day ${e.dueDay}`, `Paling lambat hari ${e.dueDay}`) : term(deals[0].type); })()}{deals.length > 1 ? ` · ${tx(`and ${deals.length - 1} more`, `dan ${deals.length - 1} lagi`)}` : ''}</span>
          </Note>
        )}
        {trend.tag ? (
          <Note index={n++} icon="trend" cap={tx('Trending today', 'Tren hari ini')} title={`#${trend.tag}${trend.dayOfTrend > 1 ? ` · ${tx('day', 'hari')} ${trend.dayOfTrend}` : ''}`} onClick={() => onOpen({ id: 'action', tab: 'content' })}>
            <span className="mu">{trendLine(state)}</span>
          </Note>
        ) : (
          <Note index={n++} icon="trend" cap={tx('Trending', 'Tren')} title={tx('No trend right now', 'Belum ada tren')}>
            <span className="mu">{tx('The next one starts on day', 'Tren berikutnya mulai hari')} {nextTrendDay(state)}</span>
          </Note>
        )}
        {goal ? (
          <Note index={n++} icon="trophy" cap={tx('Next goal', 'Target berikutnya')} title={goal.text} onClick={() => onOpen({ id: 'goals' })}>
            <span className="meter"><i style={{ width: `${Math.min(100, Math.round((goal.value(state) / goal.target) * 100))}%` }} /></span>
            <span className="mu">{goal.hint}</span>
          </Note>
        ) : tier.next ? (
          <Note index={n++} icon="trophy" cap={tx('Next goal', 'Target berikutnya')} title={tx(`Reach ${tier.next}`, `Capai ${term(tier.next)}`)} onClick={() => onOpen({ id: 'goals' })}>
            <span className="meter"><i style={{ width: `${Math.round(tier.fraction * 100)}%` }} /></span>
            <span className="mu">{formatNumber(tier.needed)} {tx('followers to go', 'followers lagi')}</span>
          </Note>
        ) : (
          <Note index={n++} icon="trophy" cap={tx('Next goal', 'Target berikutnya')} title={tx('Top tier reached', 'Sudah di tier tertinggi')} />
        )}
        {offers.length > 0 && (
          <Note index={n++} icon="mail" cap={tx('Brand offers', 'Tawaran brand')} title={tx(`${offers.length} open to you`, `${offers.length} tersedia`)} onClick={() => onOpen({ id: 'flaunt', tab: 'offers' })}>
            <span className="mu">{tx('Flaunt → Inbox', 'Flaunt → Inbox')}</span>
          </Note>
        )}
      </div>
    </aside>
  );
}
