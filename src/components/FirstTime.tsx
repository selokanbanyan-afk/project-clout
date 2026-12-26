// ─────────────────────────────────────────────────────────────
// FIRST TIME (v0.9, ADR-098): the one-time explanation of something new
// (words: data/story/firstTimes.ts). The place where it happens asks for it:
//
//   useFirstTime('out');                        the Go out tab
//   useFirstTime(carry && `carry:${carry.kind}`);
//
// <FirstTimeHost /> in App shows them one at a time, over everything,
// only while nothing else is going on. Seen ones are kept in the save.
// ─────────────────────────────────────────────────────────────

import { useEffect, useSyncExternalStore } from 'react';
import { useGameState } from '../app/useGameState';
import { PersonFace } from '../character/PersonPic';
import { FIRST_TIMES, type FirstTimeCard, type FirstTimeId } from '../data/story/firstTimes';
import { seeFirstTime } from '../game/commands';
import { bestFriendPerson } from '../game/social';
import { tutorialActive } from '../game/tutorial';
import type { GameState } from '../game/types';
import { Button } from './Button';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { tx } from '../text/language';
import './FirstTime.css';

/** What is on screen now and hasn't been explained yet. An entry leaves with the place that asked for it. */
let asked: FirstTimeId[] = [];
const listeners = new Set<() => void>();
const set = (next: FirstTimeId[]) => { asked = next; listeners.forEach((l) => l()); };

const seen = (state: GameState, id: FirstTimeId) => state.tutorial.seen.includes(`first:${id}`);

export function useFirstTime(id: string | false | null | undefined): void {
  const state = useGameState();
  const card = id && id in FIRST_TIMES ? (id as FirstTimeId) : null;
  // During Brian's three days he explains; with his tips off nobody does.
  const wanted = card && state.tutorial.tips && !tutorialActive(state) && !seen(state, card) ? card : null;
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
  const card: FirstTimeCard = FIRST_TIMES[id];
  const close = () => seeFirstTime(id);
  return (
    <Modal key={id} title={card.title} onClose={close}>
      <div className="first">
        <PersonFace id={bestFriendPerson(state).id} expression="smile" scale={2} className="first__face" />
        <p className="first__what">{card.what}</p>
        <ul className="first__how">
          {card.how.map((h) => <li key={h.text}><span className="first__icon"><Icon name={h.icon} size={24} /></span>{h.text}</li>)}
        </ul>
      </div>
      <div className="sheet-actions"><Button onClick={close}>{card.button ?? tx('Got it', 'Oke')}</Button></div>
    </Modal>
  );
}
