// ─────────────────────────────────────────────────────────────
// ACTION BUTTONS: the standard Manual / Automatic pair, used by
// every action (content, jobs, moderation, special).
//
//   [        Manual         ]   ← primary (mini-game name on hover)
//   [ Automatic · Reduced rewards ]   ← secondary, directly underneath
//
// Change the arrangement here and it changes everywhere.
// ─────────────────────────────────────────────────────────────

import { miniGameName } from '../data/minigames';
import './ActionButtons.css';
import { tx } from '../text/language';

type ActionButtonsProps = {
  /** Mini-game name for the manual version; null = no manual version. */
  miniGame: string | null;
  /** Special actions have no automatic version. */
  manualOnly?: boolean;
  disabled?: boolean;
  onManual: () => void;
  onAuto: () => void;
};

export function ActionButtons({ miniGame, manualOnly = false, disabled = false, onManual, onAuto }: ActionButtonsProps) {
  return (
    <div className="action-buttons">
      {miniGame && (
        <button type="button" className="action-button action-button--manual" disabled={disabled} onClick={onManual} title={`Mini-game: ${miniGameName(miniGame)}`}>
          <span className="action-button__title">{tx('Manual', 'Manual')}</span>
        </button>
      )}
      {!manualOnly && (
        <button type="button" className="action-button action-button--auto" disabled={disabled} onClick={onAuto}>
          <span className="action-button__title">{tx('Automatic', 'Otomatis')}</span>
          <span className="action-button__sub">{tx('Reduced rewards', 'Hasil berkurang')}</span>
        </button>
      )}
    </div>
  );
}
