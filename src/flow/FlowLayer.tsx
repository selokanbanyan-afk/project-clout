// ─────────────────────────────────────────────────────────────
// FLOW LAYER: shows whichever day-flow screen the game is on.
//
// Unlike panels (which the player opens from the dock), these
// appear by themselves as the day unfolds (SD 9.2):
//   action → mini-game or auto → result → (tier celebration)
//   → event check → … → night moderation → daily tally → next day
// Which one shows is decided by `flow.phase` in the game state.
// `onOpen` lets a screen hand off to a panel (e.g. "Open in Flaunt").
// ─────────────────────────────────────────────────────────────

import type { PanelRequest } from '../app/panelTypes';
import { useGameState } from '../app/useGameState';
import { CelebrationScreen } from './screens/CelebrationScreen';
import { EventCard } from './screens/EventCard';
import { MiniGameScreen, ModerationScreen } from './screens/MiniGameScreen';
import { MilestoneScreen } from './screens/MilestoneScreen';
import { ModerationPrompt } from './screens/ModerationPrompt';
import { ResultCard } from './screens/ResultCard';
import { TallyScreen } from './screens/TallyScreen';

export function FlowLayer({ onOpen }: { onOpen: (request: PanelRequest | null) => void }) {
  const { flow } = useGameState();

  switch (flow.phase) {
    case 'minigame':
      return <MiniGameScreen actionId={flow.actionId} />;
    case 'result':
      return <ResultCard result={flow.result} onOpen={onOpen} />;
    case 'celebration':
      return <CelebrationScreen tier={flow.tier} />;
    case 'event':
      return <EventCard eventId={flow.eventId} chosen={flow.chosen} result={flow.result} onOpen={onOpen} />;
    case 'moderation':
      return <ModerationPrompt />;
    case 'moderating':
      return <ModerationScreen />;
    case 'milestone':
      return <MilestoneScreen index={flow.index} />;
    case 'tally':
      return <TallyScreen tally={flow.tally} />;
    case 'idle':
      return null;
  }
}
