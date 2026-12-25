// NIGHT MODERATION (SD 1.6): the session scheduled every night.
// The standard Manual / Automatic pair, plus skipping, which frees
// the Night slot at a risk.

import { useGameState } from '../../app/useGameState';
import { ActionButtons } from '../../components/ActionButtons';
import { Button } from '../../components/Button';
import { Stat } from '../../components/Bits';
import { MODERATION } from '../../data/actions';
import { askFavour, commentsToModerate, moderateAutomatically, moderateManually, skipTonightsModeration } from '../../game/commands';
import { coverFriend } from '../../game/favours';
import { Icon } from '../../components/Icon';
import { FlowFrame } from '../FlowFrame';

export function ModerationPrompt() {
  const state = useGameState();
  const comments = commentsToModerate(state);
  const tonight = coverFriend(state);
  const counts = { fan: 0, hater: 0, bot: 0 };
  comments.forEach((c) => { counts[c.kind] += 1; });

  return (
    <FlowFrame kicker="Night" title="Tonight's moderation">
      <div className="row" style={{ gap: 'var(--space-4)' }}>
        <Stat icon="comment" value={comments.length} label={`Comments: ${counts.fan} fans, ${counts.hater} haters, ${counts.bot} bots`} />
        <Stat icon="heat" value="▼" label="Cools Heat (more when played well)" tone="good" />
        <Stat icon="fan" value="+" label="Can turn haters into fans" tone="good" />
      </div>
      {comments.length === 0 && <p className="small muted">No posts today, so no comments to moderate by hand. Automatic still cools Heat.</p>}
      <div data-tut="day.moderate"><ActionButtons miniGame={comments.length ? MODERATION.miniGame : null} onManual={moderateManually} onAuto={moderateAutomatically} /></div>
      <div className="row" style={{ gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={skipTonightsModeration} title="Frees the Night slot for one more action. Risk: an event at the end of the day that can cost money or fans.">Skip tonight</Button>
        {tonight.favour.ready || state.tutorial.step === 'done'
          ? <Button variant="secondary" disabled={!tonight.favour.ready} onClick={() => askFavour(tonight.id)} title={tonight.favour.why ?? 'Frees the Night. They will do it badly.'}>{!tonight.favour.ready && <Icon name="lock" size={16} />} Ask {tonight.name}{tonight.favour.why ? ` · ${tonight.favour.why}` : ' · frees the Night'}</Button>
          : null}
      </div>
    </FlowFrame>
  );
}
