// TIER CELEBRATION (SD 9.7): a short moment when the follower count
// crosses a tier line, with what the new tier opens. The tier's cutscene
// (ADR-066); the plain card is only for a tier that has none.

import { Button } from '../../components/Button';
import { FOLLOWER_TIERS } from '../../config/gameConfig';
import { continueAfterCelebration } from '../../game/commands';
import { TIER_MOMENTS } from '../../story/moments';
import { FlowFrame } from '../FlowFrame';
import { TierMoment } from './MomentScreens';

export function CelebrationScreen({ tier }: { tier: string }) {
  if (TIER_MOMENTS[tier]) return <TierMoment key={tier} tier={tier} />;
  const info = FOLLOWER_TIERS.find((t) => t.name === tier);
  return (
    <FlowFrame kicker="New tier" title={`You're ${tier}!`}>
      {info && <p>From {info.minFollowers.toLocaleString('en-US')} followers. <strong>Opens:</strong> {info.opens}</p>}
      <p className="small muted">A headline post went up in Flaunt.</p>
      <div>
        <Button variant="primary" onClick={continueAfterCelebration}>Keep going</Button>
      </div>
    </FlowFrame>
  );
}
