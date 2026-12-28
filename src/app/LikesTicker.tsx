// Lets today's likes climb while the player looks around (game/likes.ts, ADR-105). Draws nothing. It only speeds up
// what the next slot would bring anyway, so a hidden tab or a player who doesn't wait misses nothing.
import { useEffect } from 'react';
import { LIKE_CLIMB } from '../config/contentConfig';
import { likesTick } from '../game/commands';
import { likesMoving } from '../game/likes';
import { useFront } from './front';
import { useGameState } from './useGameState';

export function LikesTicker() {
  const state = useGameState();
  const front = useFront();
  const on = front === null && state.flow.phase === 'idle' && likesMoving(state);
  useEffect(() => {
    if (!on) return;
    const timer = window.setInterval(() => { if (document.visibilityState !== 'hidden') likesTick(); }, LIKE_CLIMB.stepMs);
    return () => window.clearInterval(timer);
  }, [on]);
  return null;
}
