// ─────────────────────────────────────────────────────────────
// AVATAR: the player's profile picture, at any size.
//   character → a placeholder figure (later: a portrait drawn from
//               the character's current sprite layers)
//   preset    → a placeholder tile
//   upload    → the picture the player chose
// ─────────────────────────────────────────────────────────────

import { findAvatarPreset } from '../data/avatars';
import type { Avatar as AvatarValue } from '../game/types';
import './Avatar.css';

type AvatarProps = {
  avatar: AvatarValue;
  size?: number;
};

export function Avatar({ avatar, size = 40 }: AvatarProps) {
  const style = { width: size, height: size };

  if (avatar.kind === 'upload') {
    return <img className="avatar" style={style} src={avatar.src} alt="Profile picture" />;
  }

  if (avatar.kind === 'preset') {
    return (
      <span className="avatar avatar--preset" style={{ ...style, fontSize: size * 0.4 }} role="img" aria-label="Profile picture">
        {findAvatarPreset(avatar.id)?.label ?? '?'}
      </span>
    );
  }

  // Default: drawn from the character (placeholder head-and-shoulders figure)
  return (
    <span className="avatar avatar--character" style={style} role="img" aria-label="Profile picture: your character">
      <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
        <circle cx="20" cy="15" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M8 38 C9 27 31 27 32 38" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    </span>
  );
}
