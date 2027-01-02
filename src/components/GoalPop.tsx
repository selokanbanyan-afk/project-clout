// ─────────────────────────────────────────────────────────────
// GOAL REACHED (v0.9, ADR-097): the moment a goal is done, a green card
// drops in at the top with a check, what it paid and the next goal.
// It never blocks anything: it leaves by itself, or on a tap.
//
// useGoalDone is the same moment for other places (the Studio's "Next
// goal" card turns green for a few seconds, then shows the next one).
// Goals finished by an action are on that action's result card already.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import { useGameState } from '../app/useGameState';
import { playCue } from '../audio/engine';
import { GOAL_POP_MS } from '../config/uiConfig';
import { GOALS } from '../data/goals';
import { questPay, questsJustDone } from '../game/mainStory';
import { openGoals } from '../game/progress';
import { isReplacement } from '../shell/useChangeFeedback';
import type { GameState } from '../game/types';
import { formatMoney } from '../utils/format';
import { Burst } from './Burst';
import { Icon } from './Icon';
import { tx } from '../text/language';
import './GoalPop.css';

/** A goal or a story quest that was just reached: what the card shows. */
type Done = { id: string; text: string; target: number; pay: string; quest?: boolean };

export const goalReward = (g: (typeof GOALS)[number]) => [g.reward.money && formatMoney(g.reward.money), g.reward.tokens && `${g.reward.tokens} ${tx('tokens', 'token')}`].filter(Boolean).join(' + ');

/** The goal just reached, for a few seconds once the player is back in the game. `quiet`: without those an action's result showed. */
export function useGoalDone(quiet = false): Done | null {
  const state = useGameState();
  const [now, setNow] = useState<Done | null>(null);
  const seen = useRef<GameState>(state);
  const fromCard = useRef(false);
  const idle = state.flow.phase === 'idle';
  useEffect(() => {
    if (!idle) { fromCard.current = true; return; }
    const before = seen.current;
    seen.current = state;
    const card = fromCard.current;
    fromCard.current = false;
    if (before === state || isReplacement(before, state)) return;
    const added: Done[] = [
      ...GOALS.filter((g) => state.progress.goalsDone[g.id] && !before.progress.goalsDone[g.id]).map((g) => ({ id: g.id, text: g.text, target: g.target, pay: goalReward(g) })),
      // ADR-121: the story's quests, which come last so they are the one shown.
      ...questsJustDone(before, state).map((q) => ({ id: q.id, text: q.title, target: 1, pay: questPay(q.reward), quest: true })),
    ];
    if (added.length && !(quiet && card)) setNow(added[added.length - 1]);
  }, [state, idle, quiet]);
  useEffect(() => {
    if (!now) return;
    const timer = window.setTimeout(() => setNow(null), GOAL_POP_MS);
    return () => window.clearTimeout(timer);
  }, [now]);
  return now;
}

export function GoalPop() {
  const state = useGameState();
  const done = useGoalDone(true);
  const [hidden, setHidden] = useState<string | null>(null);
  useEffect(() => { if (done) { setHidden(null); playCue('milestone'); } }, [done]);
  if (!done || hidden === done.id || state.flow.phase !== 'idle') return null;
  const next = openGoals(state)[0];
  return (
    <button key={done.id} type="button" className="goal-pop" onClick={() => setHidden(done.id)} data-sfx="none">
      <Burst kind="confetti" n={26} delay={200} />
      <span className="goal-pop__check"><Icon name="check" size={32} /></span>
      <span className="goal-pop__text" role="status">
        <span className="goal-pop__cap">{done.quest ? tx('Quest done', 'Quest selesai') : tx('Goal reached', 'Target tercapai')}</span>
        <b>{done.text}</b>
        {next && !done.quest && <span className="goal-pop__next">{tx('Next', 'Berikutnya')}: {next.text}</span>}
      </span>
      <b className="goal-pop__pay">+{done.pay}</b>
    </button>
  );
}
