// TIER CELEBRATION (SD 9.7): a short moment when the follower count
// crosses a tier line, with what the new tier opens.

import { Button } from '../../components/Button';
import { Placeholder } from '../../components/Placeholder';
import { FOLLOWER_TIERS } from '../../config/gameConfig';
import { continueAfterCelebration } from '../../game/commands';
import { FlowFrame } from '../FlowFrame';

export function CelebrationScreen({ tier }: { tier: string }) {
  const info = FOLLOWER_TIERS.find((t) => t.name === tier);
  return (
    <FlowFrame kicker="New tier" title={`You're ${tier}!`}>
      <Placeholder label="Celebration animation (confetti, the character cheering)" height={140} />
      {info && <p>From {info.minFollowers.toLocaleString('en-US')} followers. <strong>Opens:</strong> {info.opens}</p>}
      <p className="small muted">A headline post went up in Flaunt.</p>
      <div>
        <Button variant="primary" onClick={continueAfterCelebration}>Keep going</Button>
      </div>
    </FlowFrame>
  );
}
