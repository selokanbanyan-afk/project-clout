// TIER CELEBRATION (SD 9.7): a short moment when the follower count
// crosses a tier line, with what the new tier opens.

import { Button } from '../../components/Button';
import { Placeholder } from '../../components/Placeholder';
import { FOLLOWER_TIERS } from '../../config/gameConfig';
import { continueAfterCelebration } from '../../game/commands';
import { FlowFrame } from '../FlowFrame';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

export function CelebrationScreen({ tier }: { tier: string }) {
  const info = FOLLOWER_TIERS.find((t) => t.name === tier);
  return (
    <FlowFrame kicker={tx('New tier', 'Tier baru')} title={tx(`You’re ${term(tier)}!`, `Kamu sekarang ${term(tier)}!`)}>
      <Placeholder label={tx('Celebration animation (confetti, the character cheering)', 'Animasi perayaan (konfeti, karakter bersorak)')} height={140} />
      {info && <p>{tx(`You passed ${info.minFollowers.toLocaleString('en-US')} followers.`, `Followers-mu tembus ${info.minFollowers.toLocaleString('en-US')}.`)} <strong>{tx('Now open:', 'Sekarang terbuka:')}</strong> {info.opens}</p>}
      <p className="small muted">{tx('Flaunt is already talking about it.', 'Di Flaunt udah ramai dibahas.')}</p>
      <div>
        <Button variant="primary" onClick={continueAfterCelebration}>{tx('Keep going', 'Lanjut')}</Button>
      </div>
    </FlowFrame>
  );
}
