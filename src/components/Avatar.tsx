// ─────────────────────────────────────────────────────────────
// AVATAR: the player's profile picture, at any size.
//   character → a still of the character's face (M10), taken at creation
//   preset    → a placeholder tile
//   upload    → the picture the player chose
// ─────────────────────────────────────────────────────────────

import { findAvatarPreset } from '../data/avatars';
import type { Avatar as AvatarValue } from '../game/types';
import { useGameState } from '../app/useGameState';
import { CharacterView } from '../character/CharacterView';
import { kitWardrobe } from '../data/character';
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

  // The character (M10): the still taken at creation or when the player last re-picked it.
  if (avatar.src) {
    return <img className="avatar avatar--character" style={style} src={avatar.src} alt="Profile picture: your character" />;
  }
  // No still yet (it is taken a moment after a new game or an older save loads): draw the character live meanwhile.
  return <CharacterAvatar size={size} />;
}
function CharacterAvatar({ size }: { size: number }) {
  const { look, wardrobe } = useGameState();
  const scale = Math.max(1, Math.round(size / 40));
  return (
    <span className="avatar avatar--character" style={{ width: size, height: size, display: 'inline-grid', placeItems: 'center', overflow: 'hidden' }} role="img" aria-label="Profile picture: your character">
      <CharacterView look={look} wardrobe={kitWardrobe(wardrobe.equipped)} view="head" scale={scale} label="" />
    </span>
  );
}
