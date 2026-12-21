// ─────────────────────────────────────────────────────────────
// MILESTONE (Milestone 6): a follower count between the tiers.
// Shows who noticed, what is now open and the gift. The gift was
// already paid when the milestone was reached (game/progress.ts). The
// milestone's cutscene (ADR-066); the plain card is only for one without.
// ─────────────────────────────────────────────────────────────

import { Button } from '../../components/Button';
import { findCreator } from '../../data/creators';
import { MILESTONES } from '../../data/goals';
import { useGameState } from '../../app/useGameState';
import { continueAfterCelebration } from '../../game/commands';
import { milestoneSpeaker } from '../../game/social';
import { formatMoney, formatNumber } from '../../utils/format';
import { MILESTONE_MOMENTS } from '../../story/moments';
import { FlowFrame } from '../FlowFrame';
import { MilestoneMoment } from './MomentScreens';

export function MilestoneScreen({ index }: { index: number }) {
  const state = useGameState();
  const m = MILESTONES[index];
  if (!m) return null;
  if (MILESTONE_MOMENTS[m.at]) return <MilestoneMoment key={index} index={index} />;
  const id = milestoneSpeaker(state, m.who);
  const who = findCreator(id);
  const gift = [m.gift.money && formatMoney(m.gift.money), m.gift.tokens && `${m.gift.tokens} tokens`].filter(Boolean).join(' and ');

  return (
    <FlowFrame kicker={`${formatNumber(m.at)} followers`} title={m.name}>
      <p><strong>{who?.handle ?? m.who}:</strong> “{m.say}”</p>
      {m.unlocks.length > 0 && (
        <>
          <h3 className="section-title">Now open</h3>
          <ul>{m.unlocks.map((u) => <li key={u}>{u}</li>)}</ul>
        </>
      )}
      {gift && <p className="small">Gift: {gift}</p>}
      <div><Button variant="primary" onClick={continueAfterCelebration}>Keep going</Button></div>
    </FlowFrame>
  );
}
