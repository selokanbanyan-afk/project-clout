// ─────────────────────────────────────────────────────────────
// MORNING NEWS ON SCREEN: after the night, a good-morning strip slides
// down over the top of the Studio and what arrived lands under it, one
// card at a time. A card opens its place; the X, Escape or doing
// something else puts it away. It leaves by itself, but waits
// while the pointer or the keyboard is on it.
//
// What counts as news is game/morningNews.ts. It waits for the night to
// pass, for events and level-ups, and for Brian to finish talking.
// Everything on a card can also be found later (the side column, the
// Inbox, Goals), so nothing is lost when it leaves.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { PanelRequest } from '../app/panelTypes';
import { useGameState } from '../app/useGameState';
import { playCue } from '../audio/engine';
import { PersonPic } from '../character/PersonPic';
import { Icon, type IconName } from '../components/Icon';
import { NAV_MS, motionLevel, usePresence } from '../components/navMotion';
import { morningNews, type NewsItem } from '../game/morningNews';
import { PostPicture, hasPicture } from '../world/PostPicture';
import { brianTalking } from '../game/tutorial';
import type { GameState } from '../game/types';
import { setMorning, useMorning } from './morningState';
import './MorningNews.css';
import { findPart } from '../data/features';
import { showPart } from '../components/partTopic';
import { firstDays } from '../game/features';
import { tx } from '../text/language';

/** Cards on screen at once (fewer on a phone held sideways); "+2 more" shows the rest. */
const SHOWN = 3;
const SHOWN_LOW = 2;
const LOW_SCREEN = '(max-height: 479px)';
/** One card lands this long after the one before. */
const STEP_MS = 420;
/** How long it stays once everything has landed: a base, and more for each card to read. */
const STAY_MS = 4500;
const STAY_PER_CARD_MS = 1500;

const ICON: Record<NewsItem['kind'], IconName> = { part: 'star', message: 'mail', brand: 'mail', trend: 'trend', special: 'star', follow: 'profile', briefs: 'trophy', rival: 'pin', cooked: 'viral' };

function placeOf(item: NewsItem): PanelRequest {
  switch (item.kind) {
    case 'part': { const to = findPart(item.part!)?.goesTo; return to ?? { id: 'guide' }; }
    case 'message': return { id: 'flaunt', tab: 'inbox', person: item.who };
    case 'brand': return { id: 'flaunt', tab: 'offers' };
    case 'trend': return { id: 'action', tab: 'content' };
    case 'special': return { id: 'action', tab: 'special' };
    case 'follow': return { id: 'flaunt', tab: 'feed' };
    case 'rival': return { id: 'flaunt', tab: 'feed' };
    case 'cooked': return { id: 'flaunt', post: item.post };
    case 'briefs': return { id: 'goals' };
  }
}

export function MorningNews({ studio, onOpen }: { studio: boolean; onOpen: (request: PanelRequest) => void }) {
  const state = useGameState();
  const evening = useRef<GameState | null>(null);
  const [news, setNews] = useState<{ day: number; items: NewsItem[] } | null>(null);
  const { night } = useMorning();
  const { day } = state.player;

  // The last state of the evening is kept; the first state of the next morning is compared with it.
  useEffect(() => {
    if (state.flow.phase === 'tally') { evening.current = state; setNews(null); return; }
    const before = evening.current;
    if (!before) return;
    evening.current = null;
    // The first three mornings are Brian's (ADR-091): one thing at a time. The same news waits in the Inbox and Goals.
    if (state.tutorial.tips && firstDays(state)) return;
    const items = morningNews(before, state);
    if (!items.length) return;
    setMorning({ news: true });
    setNews({ day, items });
  }, [state, day]);

  // Once it is gone, the side column brings the same things in.
  useEffect(() => { if (!news) setMorning({ news: false }); }, [news]);
  useEffect(() => () => setMorning({ news: false }), []);

  const free = studio && state.flow.phase === 'idle' && !brianTalking(state);
  const show = Boolean(news && !night && free);
  const wasShown = useRef(false);
  // Going somewhere else, or starting something, puts it away for good.
  useEffect(() => {
    if (show) wasShown.current = true;
    else if (wasShown.current) { wasShown.current = false; setNews(null); }
  }, [show]);

  const kept = usePresence(show ? news : null, NAV_MS.sheetClose);
  if (!kept.value) return null;
  return <Strip key={kept.value.day} day={kept.value.day} items={kept.value.items} leaving={kept.leaving} onOpen={onOpen} close={() => setNews(null)} />;
}

function Strip({ day, items, leaving, onOpen, close }: { day: number; items: NewsItem[]; leaving: boolean; onOpen: (request: PanelRequest) => void; close: () => void }) {
  const [first] = useState(() => (window.matchMedia(LOW_SCREEN).matches ? SHOWN_LOW : SHOWN));
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, first);
  const more = items.length - shown.length;
  const still = motionLevel() === 'off';
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLElement>(null);
  /** Show the rest; from the keyboard, focus moves to the first one that was hidden. */
  const showAll = (byKey: boolean) => {
    setAll(true);
    if (byKey) requestAnimationFrame(() => box.current?.querySelectorAll<HTMLElement>('.mnews__card')[first]?.focus());
  };
  const closing = useRef(close);
  closing.current = close;

  useEffect(() => {
    if (still) return;
    const timers = items.slice(0, first).map((_, i) => window.setTimeout(() => playCue('toast'), STEP_MS * (i + 1)));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Escape puts it away, like every other window.
  useEffect(() => {
    if (leaving) return;
    const onKey = (e: KeyboardEvent) => { 
      // A window, a popover or the Menu in front of it closes first.
      if (e.key !== 'Escape' || document.querySelector('.e2 :is(.modal-win, .pop, .menu-sheet):not([data-leaving])')) return;
      e.stopPropagation();
      // The keyboard goes on to the day's main button instead of nowhere.
      if (box.current?.contains(document.activeElement)) document.querySelector<HTMLElement>('.e2 .day .acts button')?.focus();
      closing.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [leaving]);
  useEffect(() => {
    if (held || leaving) return;
    const timer = window.setTimeout(() => closing.current(), STEP_MS * shown.length + STAY_MS + STAY_PER_CARD_MS * shown.length);
    return () => window.clearTimeout(timer);
  }, [held, leaving, shown.length]);

  return (
    <section ref={box} className="mnews" aria-label={tx(`Morning news, day ${day}`, `Kabar pagi, hari ${day}`)} data-leaving={leaving || undefined} inert={leaving || undefined}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHeld(true); }} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <button type="button" className="mnews__head" data-sfx="none" onClick={close} aria-label={tx('Close the morning news', 'Tutup kabar pagi')}>
        <Icon name="morning" size={16} /><b>{tx('Good morning', 'Selamat pagi')}</b><span>{tx('Day', 'Hari')} {day}</span><i aria-hidden="true">×</i>
      </button>
      <ul>
        {shown.map((item, i) => (
          <li key={item.id} style={{ ['--at' as string]: `${i < first ? STEP_MS * (i + 1) : 0}ms` } as CSSProperties}>
            <button type="button" className="mnews__card" onClick={() => { close(); if (item.part) showPart(item.part); else onOpen(placeOf(item)); }}>
              <span className={`mnews__pic mnews__pic--${item.kind}`}>{item.post ? <NewsPost id={item.post} /> : item.who ? <PersonPic id={item.who} /> : <Icon name={ICON[item.kind]} size={16} />}</span>
              <span className="mnews__txt"><small className={item.tone && `is-${item.tone}`}>{item.cap}</small><b>{item.title}</b></span>
              <span className="mnews__go" aria-hidden="true">›</span>
            </button>
          </li>
        ))}
        {more > 0 && <li className="mnews__more" style={{ ['--at' as string]: `${STEP_MS * (first + 1)}ms` } as CSSProperties}><button type="button" onClick={(e) => showAll(e.detail === 0)}>+{more} {tx('more', 'lagi')}</button></li>}
      </ul>
    </section>
  );
}

/** The picture of the post a card is about. */
function NewsPost({ id }: { id: string }) {
  const post = useGameState().flaunt.feed.find((p) => p.id === id);
  return post && hasPicture(post) ? <PostPicture post={post} urgent /> : <Icon name="viral" size={16} />;
}
