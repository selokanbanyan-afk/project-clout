// ─────────────────────────────────────────────────────────────
// TIER AND MILESTONE CUTSCENES as day-flow screens: the cutscene
// (story/MomentPlayer.tsx), then its title card with what the game gives.
// Shown by CelebrationScreen and MilestoneScreen (ADR-066); every one
// can be watched on ui-lab/moments.html.
// ─────────────────────────────────────────────────────────────

import { useMemo } from 'react';
import { useGameState } from '../../app/useGameState';
import { PersonPic } from '../../character/PersonPic';
import { FOLLOWER_TIERS } from '../../config/gameConfig';
import { findCreator } from '../../data/creators';
import { MILESTONES } from '../../data/goals';
import { continueAfterCelebration } from '../../game/commands';
import { milestoneSpeaker } from '../../game/social';
import { MomentPlayer } from '../../story/MomentPlayer';
import { milestoneMoment, tierMoment } from '../../story/moments';
import { formatMoney, formatNumber } from '../../utils/format';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

export function TierMoment({ tier, onDone = continueAfterCelebration }: { tier: string; onDone?: () => void }) {
  const state = useGameState();
  // Made once per showing: the cutscene keeps its cast even if the game's state changes behind it.
  const moment = useMemo(() => tierMoment(state, tier), [tier]); // eslint-disable-line react-hooks/exhaustive-deps
  const info = FOLLOWER_TIERS.find((t) => t.name === tier);
  if (!moment || !info) return null;
  return (
    <MomentPlayer moment={moment} kicker={`${tx('New tier', 'Tier baru')} · ${formatNumber(info.minFollowers)} followers`} title={term(tier)} onDone={onDone}>
      <div className="mo-row"><b>{tx('Now open', 'Sekarang terbuka')}</b>{info.opens.split('; ').map((o) => <span key={o} className="mo-chip">{o}</span>)}</div>
    </MomentPlayer>
  );
}

export function MilestoneMoment({ index, onDone = continueAfterCelebration }: { index: number; onDone?: () => void }) {
  const state = useGameState();
  const m = MILESTONES[index];
  const moment = useMemo(() => (m ? milestoneMoment(state, m.at) : null), [index]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!moment || !m) return null;
  const id = milestoneSpeaker(state, m.who), who = findCreator(id);
  const gift = [m.gift.money && formatMoney(m.gift.money), m.gift.tokens && `${m.gift.tokens} ${tx('tokens', 'token')}`].filter(Boolean) as string[];
  return (
    <MomentPlayer moment={moment} kicker={`${formatNumber(m.at)} followers`} title={m.name} onDone={onDone}>
      <p className="mo-said"><PersonPic id={id} /><span><b>{who?.handle ?? m.who}</b>{m.say}</span></p>
      {m.unlocks.length > 0 && <div className="mo-row"><b>{tx('Now open', 'Sekarang terbuka')}</b>{m.unlocks.map((u) => <span key={u} className="mo-chip">{u}</span>)}</div>}
      {gift.length > 0 && <div className="mo-row"><b>{tx('Gift', 'Hadiah')}</b>{gift.map((g) => <span key={g} className="mo-chip mo-chip--gift">{g}</span>)}</div>}
    </MomentPlayer>
  );
}
