// Flaunt Duel: this week's contest (DUEL_GAMES in data/minigames.ts) with the score to beat above it.
import { contestOf } from '../../data/minigames';
import { GAME_COMPONENTS } from './index';
import type { GameProps } from './kit';

export function Duel(props: GameProps) {
  const duel = props.ctx.duel ?? { target: 50, rival: 'your rival', format: 0 };
  const Game = GAME_COMPONENTS[contestOf('duel', duel.format)];
  return (
    <div className="mg">
      <div className="mg-vs"><strong>You</strong><span>beat {duel.target}</span><strong>{duel.rival}</strong></div>
      <Game {...props} />
    </div>
  );
}
