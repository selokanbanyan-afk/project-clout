// ─────────────────────────────────────────────────────────────
// PROFILE BADGE: the top-left shortcut, as in the initial draft:
// profile picture, handle, tier, niche and the niche × reputation
// archetype (SD 4.7). Clicking it opens the
// Profile (App decides that; the badge just calls onOpen).
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../app/useGameState';
import { Avatar } from '../components/Avatar';
import { getArchetype, getTier } from '../game/selectors';
import './ProfileBadge.css';

type ProfileBadgeProps = {
  onOpen: () => void;
  active: boolean;
};

export function ProfileBadge({ onOpen, active }: ProfileBadgeProps) {
  const { player } = useGameState();

  return (
    <button
      type="button"
      className={`profile-badge ${active ? 'is-active' : ''}`}
      onClick={onOpen}
      aria-label={`Open profile: ${player.handle}`}
    >
      <Avatar avatar={player.avatar} size={40} />
      <span className="profile-badge__text">
        <strong className="profile-badge__handle">{player.handle}</strong>
        <span className="profile-badge__meta">
          <span className="profile-badge__tier">{getTier(player)}</span>
          <span>{player.niche}</span>
          <span className="profile-badge__archetype">{getArchetype(player)}</span>
        </span>
      </span>
    </button>
  );
}
