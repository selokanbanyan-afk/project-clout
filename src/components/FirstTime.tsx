// ─────────────────────────────────────────────────────────────
// FIRST TIME (v0.9, ADR-098, ADR-103): the one-time explanation of something new,
// told like Brian's tutorial: the dark, the red ring on the thing itself and his
// bubble, stop by stop (words: data/story/firstTimes.ts). The place where it
// happens asks for it:
//
//   useFirstTime('out');                        the Go out tab
//   useFirstTime(carry && `carry:${carry.kind}`);
//
// <FirstTimeHost /> in App shows them one at a time, over everything,
// only while nothing else is going on. Seen ones are kept in the save.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useGameState } from '../app/useGameState';
import { PersonFace } from '../character/PersonPic';
import { FIRST_TIMES, type FirstTimeCard, type FirstTimeId } from '../data/story/firstTimes';
import { seeFirstTime } from '../game/commands';
import { bestFriendPerson } from '../game/social';
import { tutorialActive } from '../game/tutorial';
import type { GameState } from '../game/types';
import { Icon } from './Icon';
import { Dark, Ring, TIP_H, calloutPlace, placeTip, shakeTip, useBringIntoView, useTick } from '../story/TutorialLayer';
import { lookAt } from '../story/tutorialAim';
import { tx } from '../text/language';
import './FirstTime.css';

/** What is on screen now and hasn't been explained yet. An entry leaves with the place that asked for it. */
let asked: FirstTimeId[] = [];
const listeners = new Set<() => void>();
const set = (next: FirstTimeId[]) => { asked = next; listeners.forEach((l) => l()); };

const seen = (state: GameState, id: FirstTimeId) => state.tutorial.seen.includes(`first:${id}`);

/** The tutorial's steps where the player just plays. */
const FREE = new Set<string>(['d2.free', 'd3.free', 'd4.free']);

export function useFirstTime(id: string | false | null | undefined): void {
  const state = useGameState();
  const card = id && id in FIRST_TIMES ? (id as FirstTimeId) : null;
  // While Brian shows the way he explains (his free steps leave room for it); with his tips off nobody does.
  const wanted = card && state.tutorial.tips && (!tutorialActive(state) || FREE.has(state.tutorial.step)) && !seen(state, card) ? card : null;
  useEffect(() => {
    if (!wanted) return;
    set([...asked, wanted]);
    return () => { const i = asked.indexOf(wanted); if (i >= 0) set(asked.filter((_, n) => n !== i)); };
  }, [wanted]);
}

export function FirstTimeHost() {
  const state = useGameState();
  const list = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => asked);
  const id = list.find((x) => !seen(state, x));
  if (!id || state.flow.phase !== 'idle') return null;
  return <Tour key={id} id={id} brian={bestFriendPerson(state).id} />;
}

/** The stops, one by one: the tutorial's own dark, ring and bubble (story/TutorialLayer.tsx). */
function Tour({ id, brian }: { id: FirstTimeId; brian: string }) {
  useTick();
  const card: FirstTimeCard = FIRST_TIMES[id];
  const stops = [{ at: card.at, text: card.what, icon: undefined }, ...card.how];
  const [n, setN] = useState(0);
  const stop = stops[n];
  const last = n === stops.length - 1;
  const aim = lookAt(stop.at);
  const tip = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useBringIntoView(aim?.el ?? null);
  // Enter goes on; where the keyboard was comes back afterwards.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    return () => before?.focus?.({ preventScroll: true });
  }, []);
  useEffect(() => { button.current?.focus({ preventScroll: true }); }, [n]);
  const place = calloutPlace(aim, tip.current?.offsetHeight ?? TIP_H);
  const done = () => seeFirstTime(id);

  return (
    <>
      <Dark aim={() => lookAt(stop.at)} stay onBlocked={() => shakeTip(tip.current)} follow={(at) => { if (at && tip.current) placeTip(tip.current, at); }} />
      {aim && <Ring key={`ring-${n}`} el={aim.el} />}
      <div ref={tip} key={`tip-${n}`} className={`tl-tip tl-tip--${place.side}`} role="dialog" aria-label={card.title} style={{ ...place.style, ['--tail' as string]: `${place.tail}px` }}>
        <PersonFace id={brian} expression="smile" scale={1} className="tl-tip__face" />
        <span className="tl-tip__text">
          <span className="first__title">{stop.icon && <Icon name={stop.icon} size={16} />}{card.title}</span>
          {stop.text}
          <span className="tl-tip__foot">
            {last ? <span /> : <button type="button" className="tl-skip" onClick={done}>{tx('Skip', 'Lewati')}</button>}
            <button ref={button} type="button" className="tl-tip__next" onClick={() => (last ? done() : setN(n + 1))}>{last ? tx('Got it', 'Oke') : `${tx('Next', 'Lanjut')} ${n + 1}/${stops.length}`}</button>
          </span>
        </span>
      </div>
    </>
  );
}
