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
import { tutorialActive } from '../game/tutorial';
import type { GameState } from '../game/types';
import { formatCompact, formatMoney, formatMoneyChange, formatNumber, formatPercent } from '../utils/format';
import { dueTonight, livingCostsToday } from './cashLedger';
import { useChangeFeedback, type Chip } from './useChangeFeedback';
import { NAV_MS, usePresence } from '../components/navMotion';

type Open = (request: PanelRequest | null) => void;
export type WellId = 'followers' | 'cash' | 'heat';


/** Goals waiting for the player: today, a creator's request (the build's only waiting item). */
export function goalsWaiting(state: GameState): number {
  return state.progress.request ? 1 : 0;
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
  const path = signUp ? 'sign up' : [handle, `${place}${detail ? ` · ${detail}` : ''}`].filter(Boolean).join(' / ');
  const toggle = (id: 'appearance' | 'settings') => onOpen(request?.id === id ? null : { id });

  return (
    <header className="bar">
      <span className="logo">Clout Tycoon</span>
      <span className="url" aria-label={`Address: ${signUp ? 'sign up' : `${place}${detail ? `, ${detail}` : ''}`}`}>
        <b>flaunt.net</b>
        <span className="mu">/ {path}</span>
      </span>
      <button type="button" className={`tool th ${request?.id === 'appearance' ? 'on' : ''}`} aria-pressed={request?.id === 'appearance'} onClick={() => toggle('appearance')}>
        <span className="knob"><span className="sw" /></span>
        <span className="tl">Theme</span>
      </button>
      <button type="button" className={`tool ${request?.id === 'settings' ? 'on' : ''}`} aria-pressed={request?.id === 'settings'} onClick={() => toggle('settings')}>
        <span className="knob"><Icon name="settings" size={16} /></span>
        <span className="tl">Settings</span>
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
    <button data-tut="status.followers" data-tip="Followers" className={`well big ${ring ? `hit ${ring}` : ''}`} {...wellButton('followers', props, `Followers ${formatNumber(followers)}. Show the detail`)}>
      <WellIcon name="followers" big />
      <span className="cap">Followers</span>
      <span className="val num">{formatCompact(shown)}<Delta chip={chip} /></span>
      <span className="sub">
        <span className="meter"><i style={{ width: `${Math.round((progress.next ? progress.fraction : 1) * 100)}%` }} /></span>
        {progress.next ? `${formatNumber(progress.needed)} to ${progress.next}` : 'Top tier'}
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
    <button data-tut="status.cash" data-tip="Cash" className={`well big ${inDebt ? 'warn' : ''} ${ring ? `hit ${ring}` : ''}`} {...wellButton('cash', props, `Cash ${formatMoney(player.money)}. Show the detail`)}>
      <WellIcon name="money" big />
      <span className="cap">Cash</span>
      <span className="val num">{shown < 0 ? `−$${formatCompact(-shown)}` : `$${formatCompact(shown)}`}<Delta chip={chip} money /></span>
      <span className="sub">
        {inDebt ? `In debt${player.debt.since !== null ? ` · day ${player.day - player.debt.since}` : ''}` : due > 0 ? <span>{formatMoney(due)} <span className="w-opt">living </span>costs due tonight</span> : 'Tonight’s costs are paid'}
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
    <button data-tut="status.heat" data-tip="Heat" className="well mid" {...wellButton('heat', props, `Heat ${band}. Show the detail`)}>
      <WellIcon name="heat" />
      <span className="cap">Heat</span>
      <span className="val num">{band}</span>
      <span className="sub">
        <span className="heat" role="meter" aria-valuemin={0} aria-valuemax={HEAT_MAX} aria-valuenow={heat} aria-label={`Heat ${band}`}>
          {HEAT_BANDS.map((b, i) => <i key={b.name} className={i === index ? 'on' : ''} />)}
          <u style={{ left: `${Math.min(98, (heat / HEAT_MAX) * 100)}%` }} />
        </span>
        <span className="t">band {index + 1} of {HEAT_BANDS.length}</span>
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
    <div data-tut="status.day" className="well min" title={`${date.label} · week day ${date.dayOfWeek} of 7`}>
      <WellIcon name="calendar" />
      <span className="cap"><span className="lg">{date.season} · Year {date.year}</span><span className="sh">{date.season}</span></span>
      <span className="val num"><span key={player.day} className={`lcd ${player.day !== first.current ? 'is-new' : ''}`}>DAY {player.day}</span></span>
      <span className="sub">
        <span className="meter"><i style={{ width: `${Math.round(date.seasonFraction * 100)}%` }} /></span>
        {date.dayOfSeason} of {DAYS_PER_SEASON}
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
        <h3><Icon name="followers" size={16} /> Followers {formatNumber(getFollowers(player))}</h3>
        <div className="popr"><span>Fans {formatNumber(player.fans)} · Haters {formatNumber(player.haters)}</span><span className="mu">{formatPercent(share)} haters</span></div>
        <span className="meter split" style={{ flex: 'none' }}><i className="f" style={{ width: `${(1 - share) * 100}%` }} /><i className="h" style={{ width: `${share * 100}%` }} /></span>
        {p.next ? <div><b className="num">{formatNumber(p.needed)}</b> to {p.next}</div> : <div><b>Top tier</b></div>}
        <span className="meter" style={{ flex: 'none' }}><i style={{ width: `${Math.round((p.next ? p.fraction : 1) * 100)}%` }} /></span>
        <button type="button" className="link" onClick={() => go({ id: 'flaunt', tab: 'stats' })}>Open stats in Flaunt</button>
      </>
    );
  }
  if (id === 'cash') {
    const living = livingCostsToday(state);
    const due = dueTonight(state);
    return (
      <>
        <h3><Icon name="money" size={16} /> Cash {formatMoney(player.money)}</h3>
        <PopRow label="Start of day" value={formatMoney(day.start.money)} />
        <PopRow label="Today so far" value={formatMoneyChange(player.money - day.start.money)} />
        <PopRow label="Living costs" value={`${formatMoney(living.paid)} of ${formatMoney(living.total)}`} />
        <PopRow label="Still due tonight" value={formatMoney(due.total)} />
        {!day.settledCosts && royalties(state) > 0 && <PopRow label="Royalties tonight" value={formatMoneyChange(royalties(state))} />}
        <button type="button" className="link" onClick={() => go({ id: 'cash' })}>See the breakdown</button>
      </>
    );
  }
  return (
    <>
      <h3><Icon name="heat" size={16} /> Heat · {getHeatBand(player)}</h3>
      <PopRow label="Total" value={formatNumber(getHeat(player))} />
      {TROUBLE_TYPES.map((t) => <PopRow key={t} label={t} value={formatNumber(player.trouble[t])} />)}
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
    <div ref={ref} className="pop" role="dialog" aria-label={`${id} detail`} style={place} data-leaving={leaving || undefined} inert={leaving || undefined}>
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
        <button type="button" className="badge" onClick={() => onOpen({ id: 'profile' })} aria-label={`Open profile: ${player.handle}`}>
          <span className="av"><Avatar avatar={player.avatar} size="fill" /></span>
          <span className="who"><b>{player.handle}</b><span><span className="chip tier">{getTier(player)}</span>{player.niche}</span></span>
          <span className="more">Profile</span>
        </button>
        <div className="res">
          <DayWell />
          <FollowersWell {...wells} />
          <CashWell {...wells} />
          <HeatWell {...wells} />
        </div>
        <button type="button" className="goals" data-tut="status.goals" onClick={() => onOpen(request?.id === 'goals' ? null : { id: 'goals' })} aria-pressed={request?.id === 'goals'} aria-label={`Goals${waiting ? `, ${waiting} message waiting` : ''}`}>
          <Icon name="trophy" size={16} />
          <span className="gl">Goals</span>
          {waiting > 0 && <span className="rdy">{waiting} message</span>}
        </button>
        <button type="button" className="menu" data-tut="status.menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={onMenu}>
          <i />Menu{waiting > 0 && <span className="dotg" aria-label="A goal message is waiting" />}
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
        <button type="button" className="x" data-tut="menu.close" onClick={close} aria-label="Close" />
      </header>
      <div className="wb" style={{ gap: 6 }}>
        <button type="button" className="mrow" onClick={() => go({ id: 'profile' })}>
          <span className="mav"><Avatar avatar={player.avatar} size="fill" /></span>
          <span className="grow"><b>{player.handle}</b><small>Profile · {getTier(player)} · {player.niche}</small></span>
          <span className="chev">›</span>
        </button>
        <button type="button" className="mrow" data-tut="status.goals" onClick={() => go({ id: 'goals' })}>
          <Icon name="trophy" size={16} />
          <span className="grow"><b>Goals</b><small>{waiting ? 'A creator sent you a request' : 'Goals, briefs and achievements'}</small></span>
          {waiting > 0 && <span className="rdy">{waiting} message</span>}
          <span className="chev">›</span>
        </button>
        <div className="mrow info">
          <Icon name="calendar" size={16} />
          <span className="grow"><b>Day {player.day} · {date.season}, Year {date.year}</b><small>{date.dayOfSeason} of {DAYS_PER_SEASON} days this season</small></span>
        </div>
        <button type="button" className="mrow" onClick={() => go({ id: 'appearance' })}>
          <span className="msw" />
          <span className="grow"><b>Appearance</b><small>{theme} · motion {motion}</small></span>
          <span className="chev">›</span>
        </button>
        <button type="button" className="mrow" onClick={() => go({ id: 'settings' })}>
          <Icon name="settings" size={16} />
          <span className="grow"><b>Settings</b><small>Saves, new game, background motion</small></span>
          <span className="chev">›</span>
        </button>
      </div>
    </section>
    </>
  );
}
