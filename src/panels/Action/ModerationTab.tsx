// ─────────────────────────────────────────────────────────────
// MODERATION (SD 1.6, 2.12): tonight's session and the comments
// waiting in it, from today's posts. An extra session can be run
// now (1 slot). Comments show only the handle here; fan, hater
// and bot labels appear in the moderation mini-game, where
// choosing Block, Reply or Like depends on them.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../../app/useGameState';
import './shoot.css';
import { ActionButtons } from '../../components/ActionButtons';
import { Stat } from '../../components/Bits';
import { FavourCard } from '../../components/FavourCard';
import { MODERATION } from '../../data/actions';
import { commentsToModerate, moderateManually, restoreTonightsModeration, skipTonightsModeration, startAction } from '../../game/commands';
import { coverFriend } from '../../game/favours';
import { NIGHT_INDEX, slotsLeft } from '../../game/selectors';
import { tx } from '../../text/language';

export function ModerationTab({ onCommitted }: { onCommitted: () => void }) {
  const state = useGameState();
  const beforeNight = state.day.slotIndex < NIGHT_INDEX;
  const comments = commentsToModerate(state);
  const status = { scheduled: tx('Tonight · on the list', 'Malam ini · terjadwal'), skipped: tx('Tonight · skipped', 'Malam ini · dilewati'), done: tx('Tonight · done', 'Malam ini · selesai'), staff: tx('Tonight · your moderator is on it', 'Malam ini · diurus moderatormu'), friend: tx(`Tonight · ${coverFriend(state).name} is on it`, `Malam ini · diurus ${coverFriend(state).name}`) }[state.day.moderation];

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        <strong>{status}</strong>
        <span className="row" style={{ gap: 'var(--space-3)' }}>
          <Stat icon="comment" value={comments.length} label={tx('Waiting comments', 'Komentar menunggu')} />
          <Stat icon="heat" value="▼" label={tx('Cools Heat', 'Heat turun')} tone="good" />
        </span>
      </div>
      {beforeNight && state.day.moderation === 'scheduled' && (
        <button type="button" className="pill" onClick={skipTonightsModeration} title={tx('Frees your Night slot. Risk: something may go wrong overnight and cost you money or fans.', 'Slot Malam jadi bebas. Risikonya: bisa ada kejadian yang bikin kamu rugi uang atau fans.')}>
          {tx('Skip tonight', 'Lewati malam ini')}
        </button>
      )}
      {beforeNight && state.day.moderation === 'skipped' && (
        <button type="button" className="pill" onClick={restoreTonightsModeration}>{tx('Put it back', 'Jadwalkan lagi')}</button>
      )}

      {beforeNight && state.tutorial.step === 'done' && (state.day.moderation === 'scheduled' || state.day.moderation === 'skipped') && <FavourCard id={coverFriend(state).id} />}

      {comments.length > 0 && (
        <ul className="bubbles">
          {comments.map((c, i) => (
            <li key={i}><strong>{c.author}</strong> {c.text}</li>
          ))}
        </ul>
      )}

      <div className="stack" style={{ gap: 'var(--space-2)' }}>
        <span className="row" style={{ justifyContent: 'space-between' }}><strong>{tx('Moderate now', 'Moderasi sekarang')}</strong><Stat icon="slot" value={1} label={tx('Slots', 'Slot')} tone="muted" /></span>
        <ActionButtons
          miniGame={comments.length ? MODERATION.miniGame : null}
          disabled={slotsLeft(state) < 1}
          onManual={() => { onCommitted(); moderateManually(); }}
          onAuto={() => { onCommitted(); startAction(MODERATION.id, 'auto'); }}
        />
      </div>
    </>
  );
}
