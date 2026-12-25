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

export function ModerationTab({ onCommitted }: { onCommitted: () => void }) {
  const state = useGameState();
  const beforeNight = state.day.slotIndex < NIGHT_INDEX;
  const comments = commentsToModerate(state);
  const status = { scheduled: 'Tonight · scheduled', skipped: 'Tonight · skipped', done: 'Tonight · done', staff: 'Tonight · your moderator has it', friend: `Tonight · ${coverFriend(state).name} has it` }[state.day.moderation];

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        <strong>{status}</strong>
        <span className="row" style={{ gap: 'var(--space-3)' }}>
          <Stat icon="comment" value={comments.length} label="Waiting comments" />
          <Stat icon="heat" value="▼" label="Cools Heat" tone="good" />
        </span>
      </div>
      {beforeNight && state.day.moderation === 'scheduled' && (
        <button type="button" className="pill" onClick={skipTonightsModeration} title="Frees the Night slot. Risk: an event at the end of the day that can cost money or fans.">
          Skip tonight
        </button>
      )}
      {beforeNight && state.day.moderation === 'skipped' && (
        <button type="button" className="pill" onClick={restoreTonightsModeration}>Restore tonight</button>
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
        <span className="row" style={{ justifyContent: 'space-between' }}><strong>Moderate now</strong><Stat icon="slot" value={1} label="Slots" tone="muted" /></span>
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
