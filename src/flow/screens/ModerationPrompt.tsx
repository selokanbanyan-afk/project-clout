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
import { tx } from '../../text/language';
import { term } from '../../text/terms';

export function ModerationPrompt() {
  const state = useGameState();
  const comments = commentsToModerate(state);
  const tonight = coverFriend(state);
  const counts = { fan: 0, hater: 0, bot: 0 };
  comments.forEach((c) => { counts[c.kind] += 1; });

  return (
    <FlowFrame kicker={term('Night')} title={tx('Your comments are waiting', 'Komentarmu sudah menunggu')}>
      <div className="row" style={{ gap: 'var(--space-4)' }}>
        <Stat icon="comment" value={comments.length} label={tx(`Comments: ${counts.fan} fans, ${counts.hater} haters, ${counts.bot} bots`, `Komentar: ${counts.fan} fans, ${counts.hater} haters, ${counts.bot} bot`)} />
      </div>
      {comments.length === 0 && <p className="small muted">{tx('You didn’t post today, so there’s nothing to answer by hand. You can still run it automatically.', 'Hari ini kamu tidak posting, jadi tidak ada yang perlu dibalas. Kamu tetap bisa pakai Otomatis.')}</p>}
      <div data-tut="day.moderate"><ActionButtons miniGame={comments.length ? MODERATION.miniGame : null} onManual={moderateManually} onAuto={moderateAutomatically} /></div>
      <div className="row" style={{ gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={skipTonightsModeration} title={tx('Gives you the Night slot for one more action.', 'Slot Malam bisa dipakai untuk satu aksi lagi.')}>{tx('Skip tonight', 'Lewati malam ini')}</Button>
        {tonight.favour.ready || state.tutorial.step === 'done'
          ? <Button variant="secondary" disabled={!tonight.favour.ready} onClick={() => askFavour(tonight.id)} title={tonight.favour.why ?? tx('Frees the Night slot.', 'Slot Malam jadi bebas.')}>{!tonight.favour.ready && <Icon name="lock" size={16} />} {tx('Ask', 'Minta tolong')} {tonight.name} · {tonight.favour.why ?? tx('frees the Night', 'slot Malam bebas')}</Button>
          : null}
      </div>
    </FlowFrame>
  );
}
