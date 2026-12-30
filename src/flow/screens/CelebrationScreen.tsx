// TIER CELEBRATION (SD 9.7): a short moment when the follower count
// crosses a tier line, with what the new tier opens. The tier's cutscene
// (ADR-066); the plain card is only for a tier that has none.

import { Button } from '../../components/Button';
import { FOLLOWER_TIERS } from '../../config/gameConfig';
import { continueAfterCelebration } from '../../game/commands';
import { TIER_MOMENTS } from '../../story/moments';
import { FlowFrame } from '../FlowFrame';
import { tx } from '../../text/language';
import { term } from '../../text/terms';
import { TierMoment } from './MomentScreens';

export function CelebrationScreen({ tier }: { tier: string }) {
  if (TIER_MOMENTS[tier]) return <TierMoment key={tier} tier={tier} />;
  const info = FOLLOWER_TIERS.find((t) => t.name === tier);
  return (
    <FlowFrame kicker={tx('New tier', 'Tier baru')} title={tx(`You’re ${term(tier)}!`, `Kamu sekarang ${term(tier)}!`)}>
      {info && <p>{tx(`You passed ${info.minFollowers.toLocaleString('en-US')} followers.`, `Followers-mu tembus ${info.minFollowers.toLocaleString('en-US')}.`)} <strong>{tx('Now open:', 'Sekarang terbuka:')}</strong> {info.opens}</p>}
      <p className="small muted">{tx('People on Flaunt are already talking about it.', 'Orang-orang di Flaunt sudah membicarakannya.')}</p>
      <div>
        <Button variant="primary" onClick={continueAfterCelebration}>{tx('Keep going', 'Lanjut')}</Button>
      </div>
    </FlowFrame>
  );
}
