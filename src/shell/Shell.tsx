// ─────────────────────────────────────────────────────────────
// SHELL (v0.6): the top of the game screen, built one to one from the
// UI Design chat's boards ("E refined", rounds 1 and 2; markup and
// class names are the boards' own, styled by styles/e2.css).
//
//   BrowserBar – header.bar: logo, the address (where you are),
//                Theme and Settings
//   Hud        – section.hud: the profile badge, the four resource
//                wells (Followers and Cash large, Heat, the day),
//                Goals, and on phones the Menu button
//   Popover    – the detail behind Followers, Cash and Heat (R3)
//   MenuSheet  – phones: Profile, Goals, the day, Appearance, Settings
//
// One markup for every size: the stylesheet rearranges it for tablets
// and phones. Everything opens panels through the one route
// (onOpen → PanelRequest, ADR-010); nothing here changes the game.
// ─────────────────────────────────────────────────────────────

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { PanelRequest } from '../app/panelTypes';
import { findPanel } from '../app/panels';
import { STORE_SHORT } from '../panels/Map/MapPanel';
import { MOTION_OPTIONS, THEMES, useUiSettings } from '../app/uiSettings';
import { useGameState } from '../app/useGameState';
import { rootZoom } from '../app/viewportFix';
import { Avatar } from '../components/Avatar';
import { GLOSSARY } from '../data/glossary';
import { Icon, type IconName } from '../components/Icon';
import { DAYS_PER_SEASON, HEAT_BANDS, HEAT_MAX, TROUBLE_TYPES } from '../config/gameConfig';
import { findHome } from '../data/homes';
import { calendar, getFollowers, getHeat, getHeatBand, getTier, haterShare, royalties, tierFor, tierProgress } from '../game/selectors';
import { partOpen } from '../game/features';
import { tutorialActive } from '../game/tutorial';
import { nextDate } from '../game/calendarDays';
import { DATE_NAMES } from '../data/calendar';
import { nicheLabel } from '../data/niches';
import type { GameState } from '../game/types';
import { formatCompact, formatMoney, formatMoneyChange, formatNumber, formatPercent } from '../utils/format';
import { dueTonight, livingCostsToday } from './cashLedger';
import { useChangeFeedback, type Chip } from './useChangeFeedback';
import { NAV_MS, usePresence } from '../components/navMotion';
import { tx } from '../text/language';
import { term } from '../text/terms';

type Open = (request: PanelRequest | null) => void;
export type WellId = 'followers' | 'cash' | 'heat';


/** Goals waiting for the player: today, a creator's request (the build's only waiting item). */
export function goalsWaiting(state: GameState): number {
  return state.progress.request && state.progress.requestAccepted !== state.progress.request.id ? 1 : 0;
}

// ── Browser bar ──────────────────────────────────────────────

export function BrowserBar({ request, onOpen }: { request: PanelRequest | null; onOpen: Open }) {
  const state = useGameState();
  const panel = findPanel(request?.id);
  const place = panel ? panel.label : 'Studio';
  const detail = !panel ? findHome(state.owned.homeId).name : request?.store ? STORE_SHORT[request.store] : null;
  // The creator makes a new account: no handle yet (the old game's would show), so the address is the sign-up page.
  const signUp = request?.id === 'creator';
  const handle = state.player.handle.replace(/^@/, '');
  const path = signUp ? tx('sign up', 'daftar') : [handle, `${place}${detail ? ` · ${detail}` : ''}`].filter(Boolean).join(' / ');
  const toggle = (id: 'appearance' | 'settings') => onOpen(request?.id === id ? null : { id });

  return (
    <header className="bar">
      <span className="logo">Clout Tycoon</span>
      <span className="url" aria-label={`${tx('Address', 'Alamat')}: ${signUp ? tx('sign up', 'daftar') : `${place}${detail ? `, ${detail}` : ''}`}`}>
        <b>flaunt.net</b>
        <span className="mu">/ {path}</span>
      </span>
      <button type="button" className={`tool th ${request?.id === 'appearance' ? 'on' : ''}`} aria-pressed={request?.id === 'appearance'} onClick={() => toggle('appearance')}>
        <span className="knob"><span className="sw" /></span>
        <span className="tl">{tx('Theme', 'Tema')}</span>
      </button>
      <button type="button" className={`tool ${request?.id === 'settings' ? 'on' : ''}`} aria-pressed={request?.id === 'settings'} onClick={() => toggle('settings')}>
        <span className="knob"><Icon name="settings" size={16} /></span>
        <span className="tl">{tx('Settings', 'Pengaturan')}</span>
      </button>
    </header>
  );
}

// ── Wells ────────────────────────────────────────────────────

/** Both icon sizes are in the markup; the stylesheet shows the one that fits the size class. */
function WellIcon({ name, big }: { name: IconName; big?: boolean }) {
  if (!big) return <Icon name={name} size={16} className="ic" />;
  return (
    <>
      <Icon name={name} size={32} className="ic x2" />
      <Icon name={name} size={16} className="ic s16" />
    </>
  );
}

function Delta({ chip, money }: { chip: Chip | null; money?: boolean }) {
  if (!chip || chip.delta === 0) return null;
  const gain = chip.delta > 0;
  // Big money changes are shortened like the value itself (+$2.4M), so two chips never run into each other on a phone.
  const text = money && Math.abs(chip.delta) < 100_000 ? formatMoneyChange(chip.delta) : `${gain ? '+' : '−'}${money ? '$' : ''}${formatCompact(Math.abs(chip.delta))}`;
  return <span key={chip.key} className={`delta ${gain ? '' : 'loss'} ${chip.big ? 'bigd' : ''} ${chip.held ? 'held' : ''}`} aria-hidden="true">{gain ? '▲' : '▼'} {text}</span>;
}

type WellProps = { open: WellId | null; onToggle: (id: WellId) => void };

/** A result, event or tally card is up: change chips stay until it closes (useChangeFeedback). */
function useHoldChips(): boolean {
  const { flow } = useGameState();
  return flow.phase !== 'idle' && flow.phase !== 'minigame';
}

function wellButton(id: WellId, { open, onToggle }: WellProps, label: string) {
  return { type: 'button' as const, 'data-well': id, 'aria-expanded': open === id, 'aria-haspopup': 'dialog' as const, 'aria-label': label, onClick: () => onToggle(id) };
}

function FollowersWell(props: WellProps) {
  const { player } = useGameState();
  const followers = getFollowers(player);
  const { shown, chip, ring } = useChangeFeedback(followers, tierFor, useHoldChips());
  const progress = tierProgress(player);
  return (
    <button data-tut="status.followers" data-tip="Followers" className={`well big well--fans ${ring ? `hit ${ring}` : ''}`} {...wellButton('followers', props, `Followers ${formatNumber(followers)}. ${tx('Show the detail', 'Lihat rinciannya')}`)}>
      <WellIcon name="followers" big />
      <span className="cap">{tx('Followers', 'Followers')}</span>
      <span className="val num">{formatCompact(shown)}<Delta chip={chip} /></span>
      <span className="sub">
        <span className="meter"><i style={{ width: `${Math.round((progress.next ? progress.fraction : 1) * 100)}%` }} /></span>
        {progress.next ? `${formatNumber(progress.needed)} ${tx('to', 'lagi ke')} ${term(progress.next)}` : tx('Top tier', 'Tier tertinggi')}
      </span>
    </button>
  );
}

function CashWell(props: WellProps) {
  const state = useGameState();
  const { player } = state;
  const { shown, chip, ring } = useChangeFeedback(player.money, undefined, useHoldChips());
  const inDebt = player.debt.since !== null || player.money < 0;
  const due = dueTonight(state).total;
  return (
    <button data-tut="status.cash" data-tip={tx('Cash', 'Uang')} className={`well big ${inDebt ? 'warn' : ''} ${ring ? `hit ${ring}` : ''}`} {...wellButton('cash', props, `${tx('Cash', 'Uang')} ${formatMoney(player.money)}. ${tx('Show the detail', 'Lihat rinciannya')}`)}>
      <WellIcon name="money" big />
      <span className="cap">{tx('Cash', 'Uang')}</span>
      <span className="val num">{shown < 0 ? `−$${formatCompact(-shown)}` : `$${formatCompact(shown)}`}<Delta chip={chip} money /></span>
      <span className="sub">
        {inDebt ? `${tx('In debt', 'Berutang')}${player.debt.since !== null ? ` · ${tx('day', 'hari')} ${player.day - player.debt.since}` : ''}` : due > 0 ? <span>{tx('Due tonight:', 'Biaya malam ini:')} {formatMoney(due)}</span> : tx('Tonight\'s costs are paid', 'Biaya malam ini lunas')}
      </span>
    </button>
  );
}

function HeatWell(props: WellProps) {
  const { player } = useGameState();
  const band = getHeatBand(player);
  const heat = getHeat(player);
  const index = HEAT_BANDS.findIndex((b) => b.name === band);
  return (
    <button data-tut="status.heat" data-tip="Heat" className="well mid" {...wellButton('heat', props, `Heat: ${term(band)}. ${tx('Show the detail', 'Lihat rinciannya')}`)}>
      <WellIcon name="heat" />
      <span className="cap">{tx('Heat', 'Heat')}</span>
      <span className="val num">{term(band)}</span>
      <span className="sub">
        <span className="heat" role="meter" aria-valuemin={0} aria-valuemax={HEAT_MAX} aria-valuenow={heat} aria-label={`Heat: ${term(band)}`}>
          {HEAT_BANDS.map((b, i) => <i key={b.name} className={i === index ? 'on' : ''} />)}
          <u style={{ left: `${Math.min(98, (heat / HEAT_MAX) * 100)}%` }} />
        </span>
        <span className="t">{index + 1} / {HEAT_BANDS.length}</span>
      </span>
    </button>
  );
}

function DayWell() {
  const { player } = useGameState();
  const date = calendar(player.day);
  // v0.9: a new day's number rises into place (after the night wipe); the first one shown just sits there.
  const first = useRef(player.day);
  return (
    <div data-tut="status.day" className="well min" title={`${term(date.season)} ${date.dayOfSeason}, ${tx('year', 'tahun')} ${date.year} · ${tx(`day ${date.dayOfWeek} of the week`, `hari ke-${date.dayOfWeek} minggu ini`)}`}>
      <WellIcon name="calendar" />
      <span className="cap"><span className="lg">{term(date.season)} · {tx('Year', 'Tahun')} {date.year}</span><span className="sh">{term(date.season)}</span></span>
      <span className="val num"><span key={player.day} className={`lcd ${player.day !== first.current ? 'is-new' : ''}`}>{tx('DAY', 'HARI')} {player.day}</span></span>
      <span className="sub">
        <span className="meter"><i style={{ width: `${Math.round(date.seasonFraction * 100)}%` }} /></span>
        {date.dayOfSeason} / {DAYS_PER_SEASON}
      </span>
    </div>
  );
}

// ── Popovers (R3) ────────────────────────────────────────────

function PopRow({ label, value }: { label: ReactNode; value: ReactNode }) {
  return <div className="popr"><span className="mu">{label}</span><b className="num">{value}</b></div>;
}

function PopoverBody({ id, go }: { id: WellId; go: (r: PanelRequest) => void }) {
  const state = useGameState();
  const { player, day } = state;
  if (id === 'followers') {
    const p = tierProgress(player);
    const share = haterShare(player);
    return (
      <>
        <h3><Icon name="followers" size={16} /> {tx('Followers', 'Followers')} {formatNumber(getFollowers(player))}</h3>
        <div className="popr"><span>Fans {formatNumber(player.fans)} · Haters {formatNumber(player.haters)}</span><span className="mu">{formatPercent(share)} haters</span></div>
        <span className="meter split" style={{ flex: 'none' }}><i className="f" style={{ width: `${(1 - share) * 100}%` }} /><i className="h" style={{ width: `${share * 100}%` }} /></span>
        {p.next ? <div><b className="num">{formatNumber(p.needed)}</b> {tx('to', 'lagi ke')} {term(p.next)}</div> : <div><b>{tx('Top tier', 'Tier tertinggi')}</b></div>}
        <span className="meter" style={{ flex: 'none' }}><i style={{ width: `${Math.round((p.next ? p.fraction : 1) * 100)}%` }} /></span>
        <button type="button" className="link" onClick={() => go({ id: 'tiers' })}>{tx('See all tiers and who to beat', 'Lihat semua tier dan siapa saingannya')}</button>
        <button type="button" className="link" onClick={() => go({ id: 'flaunt', tab: 'stats' })}>{tx('See your stats in Flaunt', 'Lihat statistik di Flaunt')}</button>
      </>
    );
  }
  if (id === 'cash') {
    const living = livingCostsToday(state);
    const due = dueTonight(state);
    return (
      <>
        <h3><Icon name="money" size={16} /> {tx('Cash', 'Uang')} {formatMoney(player.money)}</h3>
        <PopRow label={tx('Start of day', 'Awal hari')} value={formatMoney(day.start.money)} />
        <PopRow label={tx('Today so far', 'Hari ini')} value={formatMoneyChange(player.money - day.start.money)} />
        <PopRow label={tx('Living costs', 'Biaya hidup')} value={`${formatMoney(living.paid)} / ${formatMoney(living.total)}`} />
        <PopRow label={tx('Still due tonight', 'Sisa biaya malam ini')} value={formatMoney(due.total)} />
        {!day.settledCosts && royalties(state) > 0 && <PopRow label={tx('Royalties tonight', 'Royalti malam ini')} value={formatMoneyChange(royalties(state))} />}
        <button type="button" className="link" onClick={() => go({ id: 'cash' })}>{tx('See the breakdown', 'Lihat rinciannya')}</button>
      </>
    );
  }
  return (
    <>
      <h3><Icon name="heat" size={16} /> Heat · {term(getHeatBand(player))}</h3>
      <PopRow label={tx('Total', 'Total')} value={formatNumber(getHeat(player))} />
      {TROUBLE_TYPES.map((t) => <PopRow key={t} label={term(t)} value={formatNumber(player.trouble[t])} />)}
      <div className="mu">{GLOSSARY.Heat}</div>
    </>
  );
}

/** Opens under its well; closes on Escape, a click outside, or a second click on the well.
 *  v0.9: it fades in from its well and fades out (--motion-popover-close) when it closes. */
function Popover({ id, hud, onOpen, close, leaving }: { id: WellId; hud: HTMLElement | null; onOpen: Open; close: () => void; leaving?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<CSSProperties>({});
  useLayoutEffect(() => {
    const well = hud?.querySelector<HTMLElement>(`[data-well="${id}"]`);
    const app = hud?.parentElement;
    if (!well || !app) return;
    // In CSS pixels: under the Desktop-site fix's page zoom, measured boxes are in screen pixels (app/viewportFix.ts).
    const z = rootZoom();
    const scale = (r: DOMRect) => ({ left: r.left / z, right: r.right / z, top: r.top / z, bottom: r.bottom / z, width: r.width / z });
    const w = scale(well.getBoundingClientRect());
    const a = scale(app.getBoundingClientRect());
    const width = 280;
    const left = Math.max(8, Math.min(w.left - a.left, scale(hud.getBoundingClientRect()).right - a.left - width));
    setPlace({ ['--pop-left' as string]: `${left}px`, ['--pop-top' as string]: `${w.bottom - a.top + 10}px`, ['--pop-arrow' as string]: `${Math.max(14, Math.min(width - 28, w.left - a.left - left + 30))}px` });
  }, [id, hud]);
  useEffect(() => {
    if (leaving) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (ref.current?.contains(t) || t.closest?.(`[data-well="${id}"]`)) return;
      close();
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('pointerdown', onDown); };
  }, [close, id, leaving]);
  return (
    <div ref={ref} className="pop" role="dialog" aria-label={{ followers: 'Followers', cash: tx('Cash', 'Uang'), heat: 'Heat' }[id]} style={place} data-leaving={leaving || undefined} inert={leaving || undefined}>
      <PopoverBody id={id} go={(r) => { close(); onOpen(r); }} />
    </div>
  );
}

// ── The HUD row ──────────────────────────────────────────────

/** `onOpenDetail`: a popover's link opens its panel remembering the panel behind it (Back returns there; v0.9). */
export function Hud({ request, onOpen, onOpenDetail = onOpen, menuOpen, onMenu }: { request: PanelRequest | null; onOpen: Open; onOpenDetail?: Open; menuOpen: boolean; onMenu: () => void }) {
  const state = useGameState();
  const { player } = state;
  const [open, setOpen] = useState<WellId | null>(null);
  const hud = useRef<HTMLElement>(null);
  const waiting = goalsWaiting(state);
  const wells: WellProps = { open, onToggle: (id) => setOpen(open === id ? null : id) };
  const pop = usePresence(open, NAV_MS.popoverClose);

  return (
    <>
      <section className="hud" ref={hud}>
        <button type="button" className="badge" onClick={() => onOpen({ id: 'profile' })} aria-label={`${tx('Open profile', 'Buka profil')}: ${player.handle}`}>
          <span className="av"><Avatar avatar={player.avatar} size="fill" /></span>
          <span className="who"><b>{player.handle}</b><span><span className="chip tier">{term(getTier(player))}</span>{nicheLabel(player.niche)}</span></span>
          <span className="more">{tx('Profile', 'Profil')}</span>
        </button>
        <div className="res">
          <DayWell />
          <FollowersWell {...wells} />
          <CashWell {...wells} />
          <HeatWell {...wells} />
        </div>
        <button type="button" className="goals" data-tut="status.goals" onClick={() => onOpen(request?.id === 'goals' ? null : { id: 'goals' })} aria-pressed={request?.id === 'goals'} aria-label={`${tx('Goals', 'Target')}${waiting ? `, ${tx(`${waiting} message waiting`, `${waiting} pesan menunggu`)}` : ''}`}>
          <Icon name="trophy" size={16} />
          <span className="gl">{tx('Goals', 'Target')}</span>
          {waiting > 0 && <span className="rdy">{waiting} {tx('message', 'pesan')}</span>}
        </button>
        <button type="button" className="menu" data-tut="status.menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={onMenu}>
          <i />Menu{waiting > 0 && <span className="dotg" aria-label={tx('A goal message is waiting', 'Ada pesan target menunggu')} />}
        </button>
      </section>
      {pop.value && <Popover key={pop.value} id={pop.value} hud={hud.current} onOpen={onOpenDetail} close={() => setOpen(null)} leaving={pop.leaving} />}
    </>
  );
}

// ── Phones: the Menu ─────────────────────────────────────────

/** v0.9: a scrim behind it closes it on a click; it fades out when it closes (`leaving`); a panel open behind it stays. */
export function MenuSheet({ onOpen, close, leaving }: { onOpen: Open; close: () => void; leaving?: boolean }) {
  const state = useGameState();
  const ui = useUiSettings();
  const { player } = state;
  const waiting = goalsWaiting(state);
  const date = calendar(player.day);
  const soon = tutorialActive(state) ? undefined : nextDate(state);
  useEffect(() => {
    if (leaving) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [close, leaving]);
  // A page opened from the Menu shows "‹ Menu": Back, X and Escape bring the Menu back.
  // (Not while Brian shows the way: the Menu would only be in front of his next step.)
  const guided = state.tutorial.tips && tutorialActive(state);
  const go = (r: PanelRequest) => { close(); onOpen(guided ? r : { ...r, from: 'menu' }); };
  const theme = THEMES.find((t) => t.id === ui.theme)?.name;
  const motion = MOTION_OPTIONS.find((m) => m.id === ui.motion)?.name;

  return (
    <>
    <div className="menu-scrim" data-leaving={leaving || undefined} onClick={leaving ? undefined : close} aria-hidden="true" />
    <section className="panel win half menu-sheet" aria-label="Menu" data-leaving={leaving || undefined} inert={leaving || undefined}>
      <header className="wh">
        <h2>Menu</h2>
        <button type="button" className="x" data-tut="menu.close" onClick={close} aria-label={tx('Close', 'Tutup')} />
      </header>
      <div className="wb" style={{ gap: 6 }}>
        <button type="button" className="mrow" onClick={() => go({ id: 'profile' })}>
          <span className="mav"><Avatar avatar={player.avatar} size="fill" /></span>
          <span className="grow"><b>{player.handle}</b><small>{tx(tx('Profile', 'Profil'), 'Profil')} · {term(getTier(player))} · {nicheLabel(player.niche)}</small></span>
          <span className="chev">›</span>
        </button>
        <button type="button" className={`mrow ${partOpen(state, 'goals') ? '' : 'is-shut-row'}`} data-tut="status.goals" onClick={() => go({ id: 'goals' })}>
          <Icon name={partOpen(state, 'goals') ? 'trophy' : 'lock'} size={16} />
          <span className="grow"><b>{tx('Goals', 'Target')}</b><small>{waiting ? tx('A creator sent you a request', 'Ada permintaan dari seorang kreator') : tx('Goals, briefs and achievements', 'Target, brief, dan pencapaian')}</small></span>
          {waiting > 0 && <span className="rdy">{waiting} {tx('message', 'pesan')}</span>}
          <span className="chev">›</span>
        </button>
        <button type="button" className="mrow" onClick={() => go({ id: 'guide' })}>
          <Icon name="info" size={16} />
          <span className="grow"><b>{tx('Guide', 'Panduan')}</b><small>{tx('What everything is and how to use it', 'Semua bagian game dan cara memakainya')}</small></span>
          <span className="chev">›</span>
        </button>
        <button type="button" className="mrow" onClick={() => go({ id: 'tiers' })}>
          <Icon name="followers" size={16} />
          <span className="grow"><b>{tx('Tiers', 'Tier')}</b><small>{tx('All six tiers and who to beat', 'Keenam tier dan siapa saingannya')}</small></span>
          <span className="chev">›</span>
        </button>
        <div className="mrow info">
          <Icon name="calendar" size={16} />
          <span className="grow"><b>{tx('Day', 'Hari')} {player.day} · {term(date.season)}, {tx('Year', 'Tahun')} {date.year}</b><small>{tx(`Day ${date.dayOfSeason} of ${DAYS_PER_SEASON} this season`, `Hari ke-${date.dayOfSeason} dari ${DAYS_PER_SEASON} musim ini`)}</small>
            {/* ADR-118: the next date to look forward to. */}
            {soon && <small>{soon.inDays === 1 ? tx(`Tomorrow: ${DATE_NAMES[soon.date.pool]}`, `Besok: ${DATE_NAMES[soon.date.pool]}`) : tx(`In ${soon.inDays} days: ${DATE_NAMES[soon.date.pool]}`, `${soon.inDays} hari lagi: ${DATE_NAMES[soon.date.pool]}`)}</small>}</span>
        </div>
        <button type="button" className="mrow" onClick={() => go({ id: 'appearance' })}>
          <span className="msw" />
          <span className="grow"><b>{tx('Appearance', 'Tampilan')}</b><small>{theme} · {tx('motion', 'gerakan')}: {motion}</small></span>
          <span className="chev">›</span>
        </button>
        <button type="button" className="mrow" onClick={() => go({ id: 'settings' })}>
          <Icon name="settings" size={16} />
          <span className="grow"><b>{tx('Settings', 'Pengaturan')}</b><small>{tx('Saves, new game, language, motion', 'Simpanan, game baru, bahasa, gerakan')}</small></span>
          <span className="chev">›</span>
        </button>
      </div>
    </section>
    </>
  );
}
