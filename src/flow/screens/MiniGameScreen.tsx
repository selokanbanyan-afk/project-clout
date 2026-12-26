// ─────────────────────────────────────────────────────────────
// MINI-GAME SCREEN (Milestone 6): every manual action plays its
// own mini-game (data/minigames.ts ACTION_GAME). First an intro:
// how to play, today's difficulty, the mastery rank and any daily
// twist; then the game, which reports a score (0–1). The score
// becomes stars (0–3) in game/commands.ts finishMiniGame.
// "Back out" leaves before starting, without spending a slot.
// ─────────────────────────────────────────────────────────────

import { useMemo } from 'react';
import { Button } from '../../components/Button';
import { findAction } from '../../data/actions';
import { findBrand, findCreator, findOffer } from '../../data/creators';
import { GAMES, PACKAGE_GAMES, TWISTS, type GameId } from '../../data/minigames';
import { findNiche } from '../../data/niches';
import { useGameState } from '../../app/useGameState';
import { beginMiniGame, cancelMiniGame, finishMiniGame, finishModeration } from '../../game/commands';
import { rivalFor } from '../../game/feed';
import { difficulty, gameFor, rankOf, twistFor } from '../../game/minigames';
import { weekOf } from '../../game/progress';
import { updateState } from '../../game/store';
import type { GameState } from '../../game/types';
import { GAME_COMPONENTS } from '../minigames';
import { usePackageTips } from '../minigames/PackageGame';
import type { GameContext } from '../minigames/kit';
import { FlowFrame } from '../FlowFrame';
import '../minigames/minigames.css';
import { tx } from '../../text/language';

/** What the game needs to know about this action. */
function contextFor(state: GameState, actionId: string): GameContext {
  const flow = state.flow;
  const options = flow.phase === 'minigame' ? flow.options : undefined;
  const offer = options?.offerId ? findOffer(options.offerId) : undefined;
  const partner = state.flaunt.collab ? findCreator(state.flaunt.collab.creatorId) : undefined;
  const duel = state.weekly.duel;
  return {
    flavour: findNiche(state.player.niche).miniGameFlavour,
    brand: offer ? findBrand(offer.brandId)?.name : undefined,
    partner: actionId === 'collab' ? partner?.handle : undefined,
    guard: actionId === 'sneak-landmark',
    duel: duel ? { target: duel.target, rival: rivalFor(state).handle, format: weekOf(state.player.day) } : undefined,
    comments: flow.phase === 'moderating' ? flow.comments : undefined,
    location: options?.location,
    slot: state.day.slotIndex,
    partnerId: actionId === 'collab' ? state.flaunt.collab?.creatorId : undefined,
  };
}

/** The intro, then the game. Shared by actions and night moderation. */
function GameRunner({ game, title, started, onStart, onDone, onBack }: { game: GameId; title: string; started: boolean; onStart: () => void; onDone: (score: number) => void; onBack?: () => void }) {
  const state = useGameState();
  const level = difficulty(state, game);
  const twist = twistFor(state, game);
  const mastery = state.progress.mastery[game];
  const actionId = state.flow.phase === 'minigame' ? state.flow.actionId : 'moderation';
  const ctx = useMemo(() => contextFor(state, actionId), [started]);
  const Game = GAME_COMPONENTS[game];
  const tips = usePackageTips(game);

  return (
    <FlowFrame kicker={`${GAMES[game].name}${twist ? ` · ${TWISTS[twist].name}` : ''}`} title={title} size={PACKAGE_GAMES[game] ? 'wide' : 'large'}>
      {!started ? (
        <div className="mg-intro">
          <p>{GAMES[game].how}</p>
          {tips.length > 0 && <ul className="mg-tips small">{tips.map((t) => <li key={t}>{t}</li>)}</ul>}
          <p className="small">
            {tx('Difficulty', 'Kesulitan')} {'◆'.repeat(1 + Math.round(level * 4))}{'◇'.repeat(4 - Math.round(level * 4))} · {rankOf(mastery?.threes ?? 0)}
            {mastery ? tx(` · ${mastery.plays} played, ${mastery.threes} with three stars`, ` · ${mastery.plays} kali main, ${mastery.threes} bintang tiga`) : ''}
          </p>
          {twist && <p className="mg-twist"><strong>{tx('Today’s twist', 'Twist hari ini')}: {TWISTS[twist].name}.</strong> {TWISTS[twist].note}</p>}
          <div className="row" style={{ gap: 'var(--space-2)' }}>
            <Button variant="primary" onClick={onStart}>{tx('Start', 'Mulai')}</Button>
            {onBack && <button type="button" className="text-button" onClick={onBack}>{tx('Go back', 'Kembali')}</button>}
          </div>
        </div>
      ) : (
        <Game level={level} twist={twist} ctx={ctx} done={onDone} />
      )}
    </FlowFrame>
  );
}

export function MiniGameScreen({ actionId }: { actionId: string }) {
  const state = useGameState();
  const action = findAction(actionId);
  const game = gameFor(actionId) ?? 'shot';
  const started = state.flow.phase === 'minigame' && Boolean(state.flow.started);
  return <GameRunner game={game} title={action?.def.name ?? actionId} started={started} onStart={beginMiniGame} onDone={finishMiniGame} onBack={cancelMiniGame} />;
}

/** Night moderation: Comment Duty on tonight's comments. */
export function ModerationScreen() {
  const state = useGameState();
  const started = state.flow.phase === 'moderating' && state.flow.index > 0;
  return <GameRunner game={gameFor('moderation') ?? 'mod'} title={tx('Tonight’s comments', 'Komentar malam ini')} started={started} onStart={beginModeration} onDone={finishModeration} />;
}

/** Marks Comment Duty as started (index 1 = playing; the game keeps its own place). */
function beginModeration() {
  updateState((s) => (s.flow.phase === 'moderating' ? { ...s, flow: { ...s.flow, index: 1 } } : s));
}
