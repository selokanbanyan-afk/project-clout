// NIGHT MODERATION (SD 1.6): the session scheduled every night.
// The standard Manual / Automatic pair, plus skipping, which frees
// the Night slot at a risk.

import { useGameState } from '../../app/useGameState';
import { ActionButtons } from '../../components/ActionButtons';
import { Button } from '../../components/Button';
import { Stat } from '../../components/Bits';
import { MODERATION } from '../../data/actions';
import { commentsToModerate, moderateAutomatically, moderateManually, skipTonightsModeration } from '../../game/commands';
import { FlowFrame } from '../FlowFrame';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

export function ModerationPrompt() {
  const state = useGameState();
  const comments = commentsToModerate(state);
  const counts = { fan: 0, hater: 0, bot: 0 };
  comments.forEach((c) => { counts[c.kind] += 1; });

  return (
    <FlowFrame kicker={term('Night')} title={tx('Your comments are waiting', 'Komentarmu sudah menunggu')}>
      <div className="row" style={{ gap: 'var(--space-4)' }}>
        <Stat icon="comment" value={comments.length} label={tx(`Comments: ${counts.fan} fans, ${counts.hater} haters, ${counts.bot} bots`, `Komentar: ${counts.fan} fans, ${counts.hater} haters, ${counts.bot} bot`)} />
        <Stat icon="heat" value="▼" label={tx('Lowers Heat, more if you play well', 'Menurunkan Heat, makin banyak kalau mainmu bagus')} tone="good" />
        <Stat icon="fan" value="+" label={tx('Can turn haters into fans', 'Bisa mengubah haters jadi fans')} tone="good" />
      </div>
      {comments.length === 0 && <p className="small muted">{tx('You didn’t post today, so there’s nothing to answer by hand. Automatic still lowers Heat.', 'Hari ini kamu tidak posting, jadi tidak ada yang perlu dibalas. Otomatis tetap menurunkan Heat.')}</p>}
      <div data-tut="day.moderate"><ActionButtons miniGame={comments.length ? MODERATION.miniGame : null} onManual={moderateManually} onAuto={moderateAutomatically} /></div>
      <div className="row" style={{ gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={skipTonightsModeration} title={tx('Gives you the Night slot for one more action. The risk: something can go wrong tonight and cost you money or fans.', 'Slot Malam bisa dipakai untuk satu aksi lagi. Risikonya: malam ini bisa ada masalah yang bikin rugi uang atau fans.')}>{tx('Skip tonight', 'Lewati malam ini')}</Button>

      </div>
    </FlowFrame>
  );
}
